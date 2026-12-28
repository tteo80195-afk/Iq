# IQ – proto treniruoklis

110 loginių, atminties, erdvinio mąstymo, žodžių, klausos, motorikos ir kortų žaidimų, kiekvienas su 6 lygiais (IQ 90–150) po 10 užduočių. Yra smegenų treniruotė, protų dvikovos, žaidimai dviem žmonėms (PvP, taip pat dviem telefonais per WebRTC) ir vaikų skyrius (5–10 m.).

Žaidimai lavina konkrečius įgūdžius. Jie nežada padidinti IQ ir nieko negydo.

**Svetainė:** https://tteo80195-afk.github.io/iq/

## 7 lavinimo puslapiai

`iq.html`, `eq.html`, `sq.html`, `aq.html`, `cq.html`, `pq.html`, `mq.html`: kiekviename 6 treniravimo būdai su pratimu (6 lygiai), 14 dienų planu, įrodymų įvertinimu ir šaltiniais. Turinys – `sritys/<id>.js`, bendras karkasas – `sritys/karkasas.js`, stilius – `sritys/stilius.css`. Pažanga saugoma atskirai (localStorage `iq-sritys-v1`), senų rekordų (`iq-v1`) neliečia. Testai: `node tests/sritys.js [iq eq …]` (`ALL=0` – tik 1 lygis) ir `node tests/sritys-logika.js`.

## Struktūra

- `index.html`, `core.js`, `style.css`, `games/*.js` – šaltinis (be kūrimo žingsnio, atsidaro naršyklėje).
- `docs/` – savarankiška statinė kopija, kurią rodo GitHub Pages. Ją sukuria `sh build-dist.sh docs`.
- `tests/` – Playwright testai. Visas rinkinys: `sh tests/visi.sh` (apie 50 min.).
- `PLANAS.md` – darbų planas ir pakeitimų žurnalas.
- `docs/README.md` – kaip veikia ryšys dviem telefonais, tinklo apribojimai ir patikros sąrašas.

Pakeitus šaltinį, perkurk `docs/` (`sh build-dist.sh docs`, tada `touch docs/.nojekyll`) ir įkelk.
