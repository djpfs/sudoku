#!/usr/bin/env bash
set -euo pipefail
trap 'echo; echo "Erro na linha $LINENO: $BASH_COMMAND" >&2; echo "Copie a saída acima e envie para análise." >&2' ERR

DOMAIN="${1:-sudoku.mylinks.dev}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SAVED=""
if [ -f "$ROOT/firebase.config.json" ]; then
  SAVED="$(node -e "try{process.stdout.write(require('$ROOT/firebase.config.json').projectId||'')}catch(e){}" 2>/dev/null || true)"
fi
PROJECT_ID="${2:-${SAVED:-sudoku-$(printf '%05d%05d' "$RANDOM" "$RANDOM" | cut -c1-8)}}"

echo "Configurando login com Google para $DOMAIN"

retry() {
  local n=0
  until "$@"; do
    n=$((n + 1))
    if [ "$n" -ge 8 ]; then
      return 1
    fi
    echo "    O Google ainda está concluindo a ativação. Nova tentativa em ${RETRY_DELAY:-20}s ($n/7)..."
    sleep "${RETRY_DELAY:-20}"
  done
}
LOCATION="${FIRESTORE_LOCATION:-southamerica-east1}"

for bin in firebase gcloud curl node; do
  command -v "$bin" >/dev/null || { echo "Falta instalar: $bin"; exit 1; }
done

if ! firebase --version >/dev/null 2>&1; then
  echo
  echo "A CLI do Firebase está instalada mas não funciona (instalação corrompida)."
  echo "Para corrigir, rode:"
  echo "  rm -rf ~/.cache/firebase/tools"
  echo "  firebase --version"
  echo "Se continuar com erro, reinstale com: npm install -g firebase-tools"
  exit 1
fi

if ! PROJECTS_JSON="$(firebase projects:list --json 2>/dev/null)"; then
  echo
  echo "A CLI do Firebase não está logada. Rode: firebase login"
  exit 1
fi

echo "==> Contas"
echo "    firebase: $(firebase login:list 2>/dev/null | grep -Eo '[[:alnum:]._%+-]+@[[:alnum:].-]+' | head -1 || true)"
echo "    gcloud:   $(gcloud config get-value account 2>/dev/null || true)"

echo "==> Projeto: $PROJECT_ID"
if ! printf '%s' "$PROJECTS_JSON" | node -e "const d=JSON.parse(require('fs').readFileSync(0));process.exit((d.result||[]).some(p=>p.projectId==='$PROJECT_ID')?0:1)"; then
  firebase projects:create "$PROJECT_ID" --display-name "Sudoku"
fi

echo "==> Ativando APIs"
gcloud services enable firestore.googleapis.com identitytoolkit.googleapis.com --project "$PROJECT_ID"

echo "==> App Web"
APP_ID="$(firebase apps:list WEB --project "$PROJECT_ID" --json | node -e "const d=JSON.parse(require('fs').readFileSync(0));const a=(d.result||[])[0];process.stdout.write(a?a.appId:'')")"
if [ -z "$APP_ID" ]; then
  firebase apps:create WEB "Sudoku Web" --project "$PROJECT_ID"
  APP_ID="$(firebase apps:list WEB --project "$PROJECT_ID" --json | node -e "const d=JSON.parse(require('fs').readFileSync(0));process.stdout.write(d.result[0].appId)")"
fi
firebase apps:sdkconfig WEB "$APP_ID" --project "$PROJECT_ID" --json \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0));const c=d.result.sdkConfig||d.result;require('fs').writeFileSync('$ROOT/firebase.config.json',JSON.stringify({apiKey:c.apiKey,authDomain:c.authDomain,projectId:c.projectId,appId:c.appId},null,2)+'\n')"
echo "    Configuração salva em firebase.config.json"

echo "==> Firestore ($LOCATION)"
if gcloud firestore databases describe --database="(default)" --project "$PROJECT_ID" >/dev/null 2>&1; then
  echo "    Banco já existe"
else
  retry gcloud firestore databases create --location="$LOCATION" --project "$PROJECT_ID" \
    || retry firebase firestore:databases:create "(default)" --location "$LOCATION" --project "$PROJECT_ID"
fi
(cd "$ROOT" && retry firebase deploy --only firestore:rules --project "$PROJECT_ID" --non-interactive)

echo "==> Authentication"
TOKEN="$(gcloud auth print-access-token)"
API="https://identitytoolkit.googleapis.com/v2/projects/$PROJECT_ID"
curl -sf -X POST -H "Authorization: Bearer $TOKEN" -H "x-goog-user-project: $PROJECT_ID" -H "Content-Type: application/json" \
  "https://identitytoolkit.googleapis.com/v2/projects/$PROJECT_ID/identityPlatform:initializeAuth" -d '{}' >/dev/null || true
retry curl -sf -X PATCH -H "Authorization: Bearer $TOKEN" -H "x-goog-user-project: $PROJECT_ID" -H "Content-Type: application/json" \
  "$API/config?updateMask=authorizedDomains" \
  -d "{\"authorizedDomains\":[\"localhost\",\"$PROJECT_ID.firebaseapp.com\",\"$PROJECT_ID.web.app\",\"$DOMAIN\"]}" >/dev/null
echo "    Domínios autorizados: localhost, $DOMAIN"

echo
echo "Pronto. Falta um passo que o Google só permite pelo console:"
echo "  https://console.firebase.google.com/project/$PROJECT_ID/authentication/providers"
echo "  -> Adicionar novo provedor -> Google -> Ativar -> escolher e-mail de suporte -> Salvar"
echo
echo "Depois, faça commit de firebase.config.json e envie para o GitHub para publicar."
