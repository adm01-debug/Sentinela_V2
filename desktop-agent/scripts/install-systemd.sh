#!/usr/bin/env bash
# Instala o Sentinela-Agent como servico systemd (US-LIN-03).
#
# Uso: sudo ./scripts/install-systemd.sh [usuario]
# Sem argumento, instala para o usuario que chamou o sudo.
set -euo pipefail

UNIDADE_DIR="/etc/systemd/system"
USUARIO="${1:-${SUDO_USER:-$USER}}"

if [[ $EUID -ne 0 ]]; then
  echo "rode com sudo" >&2
  exit 1
fi

if [[ ! -d "/opt/Sentinela-Agent" ]]; then
  echo "instale o pacote .deb/.rpm antes: /opt/Sentinela-Agent nao existe" >&2
  exit 1
fi

sed "s|%i|${USUARIO}|" "$(dirname "$0")/sentinela-agent.service" \
  > "${UNIDADE_DIR}/sentinela-agent@${USUARIO}.service"

systemctl daemon-reload
systemctl enable --now "sentinela-agent@${USUARIO}.service"

echo "servico ativo para ${USUARIO}. Logs: journalctl -u sentinela-agent@${USUARIO} -f"