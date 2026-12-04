#!/bin/sh
# Upload a city's crashes.json beside its street data, named by the last day it covers.
#   scripts/publish_crashes.sh <slug> <street data date> [folder]     e.g. scripts/publish_crashes.sh chicago 2026-10-15
# The block counts inside match one street network build, so the file lives in that build's folder. The date in the
# name lets a refresh publish a new file (the bucket's files are cached as immutable); then set `asOf` in lib/cities.ts.
set -eu
slug=$1; ver=$2; src=${3:-out/$slug}/crashes.json
asof=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['to'])" "$src")
dst=gs://bikesim-data/$slug/$ver/crashes-$asof.json
gcloud storage cp --gzip-local-all --content-type=application/json --cache-control="public, max-age=31536000, immutable" "$src" "$dst"
gcloud storage cp "$src" gs://bikesim-archive/builds/$slug/$ver/crashes-$asof.json
echo "published $dst"
