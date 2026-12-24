#!/bin/sh
# Builds the address database on the first start, then serves it. To load other data: put the new
# dump's address in PHOTON_DUMP_URL and remove the photon_data volume.
set -eu

LANGUAGES="${PHOTON_LANGUAGES:-ru,uz,en}"

if [ ! -f imported ]; then
    rm -rf photon_data
    dump="$(ls ./*.jsonl.zst 2>/dev/null | head -n 1 || true)"
    if [ -z "$dump" ]; then
        echo "Downloading $PHOTON_DUMP_URL"
        curl -fL --retry 5 --retry-all-errors -C - -o dump.part "$PHOTON_DUMP_URL"
        mv dump.part dump.jsonl.zst
        dump=dump.jsonl.zst
    fi
    zstd -t -q "$dump"
    echo "Importing $dump"
    zstd -dc "$dump" | java $PHOTON_JAVA_OPTS -jar /photon/photon.jar import -import-file - -languages "$LANGUAGES"
    touch imported
    rm -f "$dump" 2>/dev/null || true
fi

exec java $PHOTON_JAVA_OPTS -jar /photon/photon.jar serve -listen-ip 0.0.0.0 -default-language "${LANGUAGES%%,*}"
