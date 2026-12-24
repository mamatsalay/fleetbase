#!/bin/sh
# Starts the API: Octane on FrankenPHP, with any extra arguments (the dev image passes --watch).
#
# Optional, for extensions added to api/extensions:
#   EXTENSIONS_SYNC_ON_START=true  re-resolve api/extensions against this image's core first
#                                  (`php artisan extensions:sync`), for an api/extensions volume kept
#                                  across image upgrades. A failure is reported and the API starts anyway.
#
# An empty api/extensions (a new volume or bind mount, which hides the image's own copy) is seeded from
# the copy the image keeps in api/extensions.dist, so Composer has a manifest to write to.
set -u

if [ ! -f extensions/composer.json ] && [ -f extensions.dist/composer.json ]; then
  cp -a extensions.dist/. extensions/ || echo "[start-api] couldn't seed api/extensions from the image." >&2
fi

if [ "${EXTENSIONS_SYNC_ON_START:-false}" = "true" ] && [ -f extensions/composer.json ]; then
  php artisan extensions:sync --ansi || echo "[start-api] extensions:sync failed; starting the API with the extensions as they are." >&2
fi

exec php artisan octane:frankenphp --max-requests=1000 --port=8000 --host=0.0.0.0 "$@"
