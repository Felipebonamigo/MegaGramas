#!/usr/bin/env bash
# Publica o site no VPS. Rodar NO SERVIDOR:
#
#   bash /opt/megagramas/deploy/publicar.sh            # publica se houver novidade
#   bash /opt/megagramas/deploy/publicar.sh --forcar   # publica de qualquer jeito
#
# Normalmente quem chama é o timer megagramas-publicar.timer, de 5 em 5
# minutos. Busca a última versão de main, regera as páginas e sincroniza
# apenas os arquivos públicos para /var/www/megagramas.

# As chaves fazem o bash ler o arquivo inteiro antes de executar. Sem isso,
# o `git reset` abaixo trocaria este próprio script no disco no meio da
# execução, e o bash continuaria lendo do ponto onde parou — em outro
# arquivo.
{
set -euo pipefail

REPO="${REPO:-/opt/megagramas}"
DESTINO="${DESTINO:-/var/www/megagramas}"
ESTADO="${ESTADO:-/var/lib/megagramas}"
MARCA="$ESTADO/versao"
# Configuração do site no Caddy. Só é sincronizada se o arquivo já existir
# nesse caminho (instalação via conf.d, como no README). Se o site foi colado
# direto no Caddyfile principal, o script não mexe em nada.
CADDY_ORIGEM_REL="deploy/megagramas.caddy"
CADDY_SITE="${CADDY_SITE:-/etc/caddy/conf.d/megagramas.caddy}"
CADDYFILE="${CADDYFILE:-/etc/caddy/Caddyfile}"
CADDY_FALHOU="$ESTADO/caddy-falhou"

# Há configuração nova do Caddy para aplicar? Uma versão que já falhou na
# validação não é tentada de novo a cada 5 minutos.
caddy_pendente() {
  local origem="$REPO/$CADDY_ORIGEM_REL"
  [ -f "$origem" ] && [ -f "$CADDY_SITE" ] || return 1
  cmp -s "$origem" "$CADDY_SITE" && return 1
  [ "$(sha256sum < "$origem")" != "$(cat "$CADDY_FALHOU" 2>/dev/null)" ]
}

# Instala a configuração do repositório, valida o Caddyfile inteiro e só então
# recarrega. Qualquer falha devolve o arquivo anterior: o Caddy atende outros
# serviços neste VPS e nunca pode receber uma configuração inválida.
sincronizar_caddy() {
  local origem="$REPO/$CADDY_ORIGEM_REL" copia log
  if [ ! -f "$CADDY_SITE" ]; then
    echo "    Caddy: $CADDY_SITE não existe — configuração mantida à mão, nada a fazer"
    return 0
  fi
  cmp -s "$origem" "$CADDY_SITE" && { echo "    Caddy: configuração já em dia"; return 0; }
  if ! command -v caddy >/dev/null || ! command -v systemctl >/dev/null; then
    echo "    Caddy: caddy ou systemctl não encontrado — nada a fazer" >&2
    return 0
  fi
  copia=$(mktemp); log=$(mktemp)
  cp -p "$CADDY_SITE" "$copia"
  cp "$origem" "$CADDY_SITE"
  if caddy validate --config "$CADDYFILE" --adapter caddyfile > "$log" 2>&1 \
     && systemctl reload caddy >> "$log" 2>&1; then
    echo "    Caddy: configuração nova validada e recarregada"
    rm -f "$CADDY_FALHOU"
  else
    cp -p "$copia" "$CADDY_SITE"
    mkdir -p "$ESTADO"
    sha256sum < "$origem" > "$CADDY_FALHOU"
    echo "    Caddy: a configuração nova FALHOU e o arquivo anterior foi restaurado:" >&2
    sed 's/^/      /' "$log" >&2
  fi
  rm -f "$copia" "$log"
}

cd "$REPO"
git fetch --quiet origin main
NOVO=$(git rev-parse origin/main)
PUBLICADO=$(cat "$MARCA" 2>/dev/null || echo "-")

# A comparação é entre o que está PUBLICADO e o que está em origin/main.
# Comparar o HEAD do repositório com origin/main não serve: quem atualiza o
# repositório na mão sem publicar faria o script achar que não há trabalho.
if [ "$PUBLICADO" = "$NOVO" ] && [ -f "$DESTINO/index.html" ] && [ "${1:-}" != "--forcar" ]; then
  if caddy_pendente; then
    echo "==> Site em dia; aplicando configuração nova do Caddy"
    sincronizar_caddy
  else
    echo "nada a publicar — $(git log --oneline -1 origin/main)"
  fi
  exit 0
fi

echo "==> Atualizando o repositório"
git checkout --quiet main
git reset --quiet --hard origin/main
echo "    $(git log --oneline -1)"

echo "==> Regerando as páginas"
python3 build/build.py > /dev/null

echo "==> Sincronizando para $DESTINO"
# As pastas publicadas saem do sitemap que o build acabou de gerar, e não de
# uma lista escrita à mão aqui: em nov/2026 a lista fixa ficou para trás
# quando o catálogo mudou, e as páginas novas foram geradas e não publicadas.
PASTAS=()
while read -r pasta; do
  [ -f "$REPO/$pasta/index.html" ] && PASTAS+=(--include="$pasta/***")
done < <(grep -o '<loc>[^<]*</loc>' "$REPO/sitemap.xml" | sed -E 's#<loc>https?://[^/]+/##; s#/?</loc>##' | grep -v '^$')
if [ "${#PASTAS[@]}" -eq 0 ]; then
  echo "    nenhuma página encontrada no sitemap.xml — abortando sem apagar nada" >&2
  exit 1
fi
echo "    ${#PASTAS[@]} pastas de página"
mkdir -p "$DESTINO"
rsync -a --delete \
  --include='index.html' --include='404.html' --include='og.png' \
  --include='robots.txt' --include='sitemap.xml' \
  --include='assets/***' \
  "${PASTAS[@]}" \
  --exclude='*' \
  "$REPO"/ "$DESTINO"/

echo "==> Configuração do Caddy"
sincronizar_caddy

# A marca fica fora da raiz web: o rsync --delete apagaria um arquivo
# solto dentro de $DESTINO, e não há razão para servi-la.
mkdir -p "$ESTADO"
echo "$NOVO" > "$MARCA"

echo "==> Pronto: $(find "$DESTINO" -type f | wc -l) arquivos publicados em $(git log --oneline -1 --format=%h)"
exit 0
}
