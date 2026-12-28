#!/bin/sh
# Paleidžia visus testus. Naudojimas: sh tests/visi.sh  (iš iq-zaidimai katalogo)
set -e
cd "$(dirname "$0")/.."
node test-compat.js
for t in dvikovos2-gen dvikovos2-telpa pokeris-vertinimas pokeris-tikimybes durnius-tikimybes treniruote-gen treniruote-stair zodziai-dict zodziai-gen zodziai-ws dvikovos-gen dvikovos-split dvikovos-cpu dvikovos-nonet dvikovos-net; do
  echo "== $t"; node tests/$t.js 2>&1 | tail -1
done
echo "== pvp"; node tests/pvp-visi.js | tail -1; node tests/pvp-sachmatai.js 2>&1 | tail -1; node tests/pvp-kita.js 2>&1 | tail -1
echo "== p2p (savarankiška versija, WebRTC)"; for t in p2p-qr p2p-dist p2p-dvikova p2p-pvp-zaisti; do echo "== $t"; node tests/$t.js 2>&1 | tail -1; done
for t in atmintis2-spr atmintis2-ui erdve2-spr erdve2-ui pojuciai2-spr pojuciai2-ui demskai2-spr demskai2-ui pvp2-spr pvp2-ui; do echo "== $t"; node tests/$t.js 2>&1 | tail -1; done
echo "== 7 sričių puslapiai"; node tests/sritys-logika.js | tail -1; node tests/sritys.js | tail -1
echo "== teksto įvestys"; node tests/sritys-tekstas.js | tail -1
echo "== pradžios puslapis"; node tests/sritys-pradzia.js | tail -1
echo "== naujoko kelias"; node tests/sritys-naujokas.js | tail -1
echo "== ribinės įvestys"; node tests/sritys-ribos.js | tail -1
echo "== klaviatūra"; node tests/sritys-klaviatura.js | tail -1
echo "== telpa"; node tests/telpa.js | tail -1
echo "== liecimas"; node tests/liecimas.js | tail -1
echo "== visi žaidimai"; node test.js | grep -v '^ok' || true
