#!/bin/bash
# O guard anterior media `du -cb dist/assets/*.js`: somava TODOS os chunks, inclusive os
# lazy (xlsx 420KB, vendor-charts 507KB, vendor-pdf 431KB, html2canvas 199KB) que nunca
# coexistem com o entry. Efeito: qualquer feature nova estourava o teto de 5MB mesmo sem
# aumentar o que o usuário baixa no primeiro acesso — `main` estava a 4KB do limite.
#
# Agora o gate acompanha dois números:
#  1. caminho crítico — os .js citados em dist/index.html (entry + modulepreload).
#     É o que o colaborador baixa para abrir o sistema.
#  2. total — soma de todos os chunks, com teto folgado, só para pegar bloat grosseiro.
#
# Medição de referência (08/12/2026, `main` @ dc0f25a79, bytes exatos):
#   caminho crítico 2.131.560 · total 5.013.474 (du -cb, blocos de 4KB)
MAX_CRITICAL=2400000 # +12,5% sobre o caminho crítico medido no main
MAX_TOTAL=5500000 # +10% sobre o total medido no main

npm run build

if [ ! -f dist/index.html ]; then
  echo "Error: dist/index.html não existe — o build não gerou o entry."
  exit 1
fi

CRITICAL_FILES=$(grep -oE '/assets/[A-Za-z0-9._-]+\.js' dist/index.html | sed 's#^/##' | sort -u)
if [ -z "$CRITICAL_FILES" ]; then
  echo "Error: nenhum .js referenciado em dist/index.html — parser do guard quebrou."
  exit 1
fi

CRITICAL=0
for f in $CRITICAL_FILES; do
  if [ ! -f "dist/$f" ]; then
    echo "Error: dist/index.html cita dist/$f, que não existe."
    exit 1
  fi
  CRITICAL=$((CRITICAL + $(stat -c%s "dist/$f")))
done

TOTAL=0
for f in dist/assets/*.js; do
  TOTAL=$((TOTAL + $(stat -c%s "$f")))
done

echo "Caminho crítico (index.html): $CRITICAL bytes em $(echo "$CRITICAL_FILES" | wc -l) arquivo(s) — limite $MAX_CRITICAL"
echo "Total de todos os chunks:     $TOTAL bytes — limite $MAX_TOTAL"

STATUS=0
if [ "$CRITICAL" -gt "$MAX_CRITICAL" ]; then
  echo "Error: caminho crítico excede $MAX_CRITICAL bytes (é o que o usuário baixa ao abrir o sistema)."
  STATUS=1
fi
if [ "$TOTAL" -gt "$MAX_TOTAL" ]; then
  echo "Error: total de chunks excede $MAX_TOTAL bytes."
  STATUS=1
fi
if [ "$STATUS" -ne 0 ]; then
  echo "Se a mudança é legítima, ajuste MAX_CRITICAL/MAX_TOTAL com a medição na descrição da PR."
  exit 1
fi

echo "Bundle size check passed!"