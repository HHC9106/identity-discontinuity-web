#!/bin/sh
# The project's Node is x86-64, so Chrome launched from it runs under Rosetta (about 6x slower JS, 20x slower DOM).
# Point QC_CHROME at this script to launch the native arm64 Chrome instead:
#   QC_CHROME=scripts/qc/perf/chrome-arm64.sh node_modules/.bin/node scripts/qc/perf/frames.mjs
exec arch -arm64 "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "$@"
