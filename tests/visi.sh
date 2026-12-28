#!/bin/sh
# Paleidžia visus testus. Naudojimas: sh tests/visi.sh  (iš iq-zaidimai katalogo)
# Baigiasi klaida (exit 1) ir išvardija blokus, jei bent vienas nepraėjo.
cd "$(dirname "$0")/.." || exit 1
nepavyko=""
r() { # r pavadinimas komanda... – parodo paskutinę eilutę, o nepavykus ir klaidas
  vardas=$1; shift; kodas=0; out=$("$@" 2>&1) || kodas=$?
  paskutine=$(printf '%s\n' "$out" | tail -1); printf '%s\n' "$paskutine"
  if [ "$kodas" -ne 0 ] || printf '%s' "$paskutine" | grep -q 'NEPRA\|NEPAV'; then
    nepavyko="$nepavyko $vardas"; printf '%s\n' "$out" | grep 'FAIL\|Error' | head -20
  fi
}
r test-compat node test-compat.js
for t in dvikovos2-gen dvikovos2-telpa pokeris-vertinimas pokeris-tikimybes durnius-tikimybes treniruote-gen treniruote-stair zodziai-dict zodziai-gen zodziai-ws dvikovos-gen dvikovos-split dvikovos-cpu dvikovos-nonet dvikovos-net; do
  echo "== $t"; r $t node tests/$t.js
done
echo "== pvp"; for t in pvp-visi pvp-sachmatai pvp-kita; do r $t node tests/$t.js; done
echo "== p2p (savarankiška versija, WebRTC)"; for t in p2p-qr p2p-dist p2p-dvikova p2p-pvp-zaisti; do echo "== $t"; r $t node tests/$t.js; done
for t in atmintis2-spr atmintis2-ui erdve2-spr erdve2-ui pojuciai2-spr pojuciai2-ui demskai2-spr demskai2-ui pvp2-spr pvp2-ui; do echo "== $t"; r $t node tests/$t.js; done
echo "== 7 sričių puslapiai"; r sritys-logika node tests/sritys-logika.js; r sritys node tests/sritys.js
echo "== teksto įvestys"; r sritys-tekstas node tests/sritys-tekstas.js
echo "== pradžios puslapis"; r sritys-pradzia node tests/sritys-pradzia.js
echo "== aiški pradžia telefone"; r aiski node tests/aiski.js
echo "== naujoko kelias"; r sritys-naujokas node tests/sritys-naujokas.js
echo "== ribinės įvestys"; r sritys-ribos node tests/sritys-ribos.js
echo "== klaviatūra"; r sritys-klaviatura node tests/sritys-klaviatura.js
echo "== rastos klaidos"; r sritys-klaidos node tests/sritys-klaidos.js
echo "== pratimų ekranai"; r sritys-ekranai node tests/sritys-ekranai.js
echo "== lygių numeriai"; r lygiai node tests/lygiai.js
echo "== telpa"; r telpa node tests/telpa.js
echo "== liecimas"; r liecimas node tests/liecimas.js
echo "== visi žaidimai"; kodas=0; out=$(node test.js 2>&1) || kodas=$?
printf '%s\n' "$out" | grep -v '^ok'
[ "$kodas" -eq 0 ] || nepavyko="$nepavyko test.js"
if [ -n "$nepavyko" ]; then echo "NEPAVYKO BLOKAI:$nepavyko"; exit 1; fi
echo "VISI BLOKAI PRAĖJO"
