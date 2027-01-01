#!/usr/bin/env bash
# As duas entregas simultaneas do MESMO evento. O `\!` do psql roda num shell
# que nao herda PGHOST/PGPORT/PGDATABASE do psql pai, por isso host, porta e
# banco vem explicitos (PSQL_LOCAL_*), e o binario segue PGBIN para casar com
# o cluster do teste.
HOSTV="$PSQL_LOCAL_HOST"
PORTV="$PSQL_LOCAL_PORT"
DBV="$PSQL_LOCAL_DB"
PGPSQL="${PGBIN:+$PGBIN/psql}"
[ -x "$PGPSQL" ] || PGPSQL="$(command -v psql)"
rm -f /tmp/e302_a.txt /tmp/e302_a.err /tmp/e302_b.txt /tmp/e302_b.err
"$PGPSQL" -h "$HOSTV" -p "$PORTV" -d "$DBV" -Atq -v ON_ERROR_STOP=1 -c "$A_CMD" > /tmp/e302_a.txt 2>/tmp/e302_a.err &
sleep 0.3
"$PGPSQL" -h "$HOSTV" -p "$PORTV" -d "$DBV" -Atq -v ON_ERROR_STOP=1 -c "$B_CMD" > /tmp/e302_b.txt 2>/tmp/e302_b.err &
wait