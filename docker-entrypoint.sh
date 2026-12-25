#!/bin/sh
set -eu

if [ "$#" -eq 2 ] && [ "$1" = "node" ] && [ "$2" = "server.js" ]; then
  echo "Applying database migrations..."
  npm run db:migrate
  node node_modules/tsx/dist/cli.mjs scripts/bootstrap-database.ts
fi

exec "$@"
