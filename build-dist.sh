#!/bin/sh
# Sukuria savarankišką statinę svetainės kopiją (be Claude, be serverio): sh build-dist.sh [išvesties_katalogas]
# Numatytasis katalogas – dist/. Į kopiją neįtraukiami testai, .md failai, test.js, test-compat.js ir laikinas zurnalas.js.
# Pridedama: window.IQ_STANDALONE=true, qr.js, p2p.js (tiesioginis WebRTC ryšys), vietiniai Rubik šriftai.
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
OUT="${1:-$SRC/dist}"
case "$OUT" in /*) ;; *) OUT="$(pwd)/$OUT" ;; esac
[ "$OUT" = "$SRC" ] && { echo "Išvesties katalogas negali būti šaltinio katalogas" >&2; exit 1; }
rm -rf "$OUT"; mkdir -p "$OUT/games" "$OUT/fonts" "$OUT/sritys/giliai"
cd "$SRC"
for f in *.js; do
  case "$f" in test.js|test-compat.js|zurnalas.js) ;; *) cp "$f" "$OUT/" ;; esac
done
cp style.css "$OUT/"
cp games/*.js "$OUT/games/"
cp sritys/*.js sritys/*.css "$OUT/sritys/"; cp sritys/giliai/*.js "$OUT/sritys/giliai/"
for f in iq eq sq aq cq pq mq; do [ -f "$f.html" ] && cp "$f.html" "$OUT/"; done
cp fonts/*.woff2 fonts/rubik.css fonts/OFL.txt "$OUT/fonts/"
cp dist-README.md "$OUT/README.md"
cp NEPATIKRINTA.md "$OUT/"
# index.html: be zurnalas.js, be Google Fonts; + IQ_STANDALONE, qr.js, p2p.js
awk '
  /fonts\.googleapis\.com|fonts\.gstatic\.com/ { next }
  /<script src="zurnalas\.js"><\/script>/ { next }
  /<link rel="stylesheet" href="style\.css">/ { print "<link rel=\"stylesheet\" href=\"fonts/rubik.css\">"; print; next }
  /<script src="brain\.js"><\/script>/ { print "<script>window.IQ_STANDALONE=true;</script>"; print; next }
  /<\/body>/ { print "<script src=\"qr.js\"></script>"; print "<script src=\"p2p.js\"></script>" }
  { print }
' index.html > "$OUT/index.html"
grep -q 'IQ_STANDALONE' "$OUT/index.html" && grep -q 'p2p.js' "$OUT/index.html" || { echo "index.html nepavyko pakeisti" >&2; exit 1; }
# visi index.html minimi scenarijai turi būti nukopijuoti
for s in $(grep -o 'src="[^"]*\.js"' "$OUT/index.html" | sed 's/src="//;s/"$//'); do
  [ -f "$OUT/$s" ] || { echo "Trūksta $s" >&2; exit 1; }
done
echo "Paruošta: $OUT ($(find "$OUT" -type f | wc -l) failai)"
