#!/usr/bin/env bash
# Sobe um Postgres descartavel, aplica as migrations envolvidas e roda as
# asseroes de comportamento. Nunca toca em producao.
set -euo pipefail

PGBIN=${PGBIN:-/usr/lib/postgresql/16/bin}
BASE=${BASE:-$(mktemp -d)}
PGD="$BASE/pgdata"
SOCK="$BASE/sock"
PORT=${PORT:-5433}
REPO=$(cd "$(dirname "$0")/../.." && pwd)

if [ ! -x "$PGBIN/initdb" ]; then
  echo "initdb nao encontrado em $PGBIN — defina PGBIN" >&2
  exit 1
fi

# O servidor nao roda como root; quando este script e executado como root,
# delega ao usuario `postgres`.
RUN_AS=""
if [ "$(id -u)" = "0" ]; then
  id postgres >/dev/null 2>&1 || { echo "usuario postgres ausente" >&2; exit 1; }
  RUN_AS="postgres"
fi

mkdir -p "$PGD" "$SOCK"
chmod o+x "$BASE" 2>/dev/null || true
[ -n "$RUN_AS" ] && chown -R "$RUN_AS" "$PGD" "$SOCK"

as_pg() {
  if [ -n "$RUN_AS" ]; then su "$RUN_AS" -s /bin/bash -c "$1"; else bash -c "$1"; fi
}

cleanup() {
  as_pg "$PGBIN/pg_ctl -D $PGD stop -m immediate" >/dev/null 2>&1 || true
  rm -rf "$BASE"
}
trap cleanup EXIT

as_pg "$PGBIN/initdb -D $PGD -U postgres --auth=trust" >/dev/null
as_pg "$PGBIN/pg_ctl -D $PGD -o '-p $PORT -k $SOCK -c listen_addresses=' -l $PGD/log start" >/dev/null

export PGHOST="$SOCK" PGPORT="$PORT" PGUSER=postgres
for _ in $(seq 1 30); do psql -tAc 'select 1' >/dev/null 2>&1 && break; sleep 1; done

psql -q -c 'create database sqltests;' >/dev/null
export PGDATABASE=sqltests
psql -q -v ON_ERROR_STOP=1 -c 'create role service_role;' -c 'create role authenticated;' -c 'create role anon;' >/dev/null

cd "$REPO"

# Cada arquivo roda em banco PROPRIO: um deixaria o schema sujo para o outro.
falhou=0
for f in scripts/sql-tests/*.sql; do
  db="t$(basename "$f" .sql | tr -cd 'a-z0-9')"
  echo "== $f"
  psql -q -c "create database $db;" >/dev/null
  # Os papeis sao do CLUSTER, criados uma vez antes do laco; aqui so o que e
  # por banco: o schema net e o dublê de pg_net.
  PGDATABASE="$db" psql -q -v ON_ERROR_STOP=1 \
    -c 'create schema if not exists net;' \
    -c 'create or replace function net.http_post(url text, headers jsonb, timeout_milliseconds int, body jsonb) returns bigint language sql as $$ select 1::bigint $$;' >/dev/null
  PGDATABASE="$db" psql -v ON_ERROR_STOP=1 -f "$f" || falhou=1
done
exit $falhou
