#!/bin/bash
# postinst do .deb do Sentinela Agent.
#
# O electron-builder instala o app em /opt e cria o atalho, mas nao registra
# servico. Sem isto o agente so roda quando o usuario abre a mao — e agente
# de monitoramento parado e buraco na auditoria.
#
# Nao usamos `systemctl enable` aqui: o dpkg roda como root e o servico
# precisa rodar como o usuario do desktop. O script de instalacao
# (scripts/install-systemd.sh) faz esse vinculo porque so ele sabe quem
# chamou o sudo. Aqui apenas deixamos a unit pronta em /etc/systemd/system.
set -e

UNIDADE=/etc/systemd/system/sentinela-agent@.service

if [ ! -f "$UNIDADE" ]; then
    cat > "$UNIDADE" <<'UNIT'
[Unit]
Description=Sentinela Agent - monitoramento de atividade
Documentation=https://sentinela.app/docs/linux
After=network-online.target graphical-session.target
Wants=network-online.target

[Service]
Type=simple
ExecStart=/opt/Sentinela Agent/sentinela-agent --no-sandbox
Restart=always
RestartSec=10
Environment=DISPLAY=:0
User=%i
StandardOutput=journal
StandardError=journal
SyslogIdentifier=sentinela-agent

[Install]
WantedBy=graphical.target
UNIT
    systemctl daemon-reload || true
fi

echo "Sentinela Agent instalado. Para ativar o servico do usuario:"
echo "  sudo /opt/Sentinela\\ Agent/resources/scripts/install-systemd.sh \\\$SUDO_USER"
exit 0