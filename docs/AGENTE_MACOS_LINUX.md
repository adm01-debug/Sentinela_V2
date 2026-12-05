# Agente desktop no macOS e no Linux

O agente nasceu para Windows. Este documento cobre o que muda nos outros dois
sistemas, o que ja esta pronto e o que ainda depende de hardware ou conta que a
Promo/Cliente precisa ter.

## Linux

### Pacotes gerados

| Formato     | Distribuicoes                  | Comando de instalacao                                                                             |
| ----------- | ------------------------------ | ------------------------------------------------------------------------------------------------- |
| `.deb`      | Ubuntu, Debian, Mint, Pop!_OS  | `sudo apt install ./sentinela-agent_<versao>_amd64.deb`                                           |
| `.rpm`      | Fedora, RHEL, AlmaLinux, Rocky | `sudo dnf install ./sentinela-agent-<versao>.x86_64.rpm`                                          |
| `.AppImage` | Qualquer distro x86_64         | `chmod +x Sentinela-Agent-<versao>-x86_64.AppImage && ./Sentinela-Agent-<versao>-x86_64.AppImage` |

O `.deb`/`.rpm` instala em `/opt/Sentinela Agent/` e cria o atalho no menu.

### Servico systemd (inicia junto com o desktop)

O pacote `.deb` deixa a unit pronta em `/etc/systemd/system/sentinela-agent@.service`.
Para ativar para o seu usuario:

```bash
sudo /opt/Sentinela\ Agent/resources/scripts/install-systemd.sh "$USER"
```

Isso habilita `sentinela-agent@<usuario>.service`, que reinicia sozinho quando
cai (`RestartSec=10`). Logs:

```bash
journalctl -u sentinela-agent@$USER -f
```

### X11 vs Wayland

O agente detecta o display server na inicializacao e registra no log.

- **X11**: captura direta, funciona como no Windows.
- **Wayland**: por design um programa comum nao le a tela. A captura precisa
  passar pelo `xdg-desktop-portal`, que abre um dialogo do sistema pedindo
  autorizacao — a cada vez, em algumas distros.

Instale o portal antes de usar o agente numa sessao Wayland:

```bash
# Ubuntu/Debian
sudo apt install xdg-desktop-portal xdg-desktop-portal-gtk

# Fedora
sudo dnf install xdg-desktop-portal xdg-desktop-portal-gtk
```

Sem o portal o log mostra:

> sessao Wayland sem xdg-desktop-portal: a captura de tela nao vai funcionar.
> Instale xdg-desktop-portal e xdg-desktop-portal-gtk.

Se a captura nao funcionar e nao for possivel mudar de sessao, a saida e rodar
numa sessao X11 (no GDM, o icone de engrenagem antes de entrar tem "No Xorg").

### Nao verificado

- Captura real em sessao Wayland (exige desktop grafico Wayland, nao existe no
  ambiente de build).
- Instalacao `.rpm` em Fedora/RHEL real.
- Autostart no login via `~/.config/autostart` (hoje usa `auto-launch`, que no
  Linux escreve o `.desktop` — nao testado).

## macOS

### Pacotes gerados

- **DMG** (`x64` e `arm64`): arrastar para `/Applications`.
- **PKG**: instalacao administrada, util para deploy em frota.

### Permissoes (TCC)

O macOS nao deixa o app ler a tela nem o teclado sem autorizacao explicita. O
agente pede as duas na primeira execucao:

1. **Screen Recording** — sem ela a captura retorna tela preta e **nenhum erro**.
2. **Accessibility** — sem ela clicks e teclas nao sao lidos.

Depois de autorizar, reinicie o agente. Se o pedido nao aparecer:

**Ajustes do Sistema → Privacidade e Seguranca → Gravacao de Tela** e
**Acessibilidade**, adicione o `Sentinela Agent`.

O log confirma o estado:

```
permissoes de tela e acessibilidade concedidas
```

ou

```
permissoes pendentes no macOS (screen=denied, accessibility=denied) — captura
de tela e teclado nao vao funcionar ate o usuario autorizar
```

### Nao verificado

- Build assinado e notarizado (exige conta Apple Developer + certificado
  Developer ID — pendencia de decisao, custo anual).
- Instalacao e captura em Intel Mac e Apple Silicon reais.
- Clipboard e idle detection no macOS.

Sem notarizacao, o macOS bloqueia o app com "nao pode ser aberto porque o
desenvolvedor nao pode ser verificado". Para testar internamente:

```bash
xattr -dr com.apple.quarantine "/Applications/Sentinela Agent.app"
```
