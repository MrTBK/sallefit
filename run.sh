#!/usr/bin/env bash
# Build and serve the SalleFit production app.
# Usage: ./run.sh            (port 4173)
#        PORT=8080 ./run.sh  (custom port)
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -d node_modules ]; then
  npm install
fi

npm run build

exec npx vite preview --host 0.0.0.0 --port "${PORT:-4173}" --strictPort
