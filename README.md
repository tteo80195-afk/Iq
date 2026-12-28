# IQ – proto treniruoklis

110 loginių, atminties, erdvinio mąstymo, žodžių, klausos, motorikos ir kortų žaidimų, kiekvienas su 6 lygiais (IQ 90–150) po 10 užduočių. Yra smegenų treniruotė, protų dvikovos, žaidimai dviem žmonėms (PvP, taip pat dviem telefonais per WebRTC) ir vaikų skyrius (5–10 m.).

Žaidimai lavina konkrečius įgūdžius. Jie nežada padidinti IQ ir nieko negydo.

**Svetainė:** https://tteo80195-afk.github.io/iq/

## Struktūra

- `index.html`, `core.js`, `style.css`, `games/*.js` – šaltinis (be kūrimo žingsnio, atsidaro naršyklėje).
- `docs/` – savarankiška statinė kopija, kurią rodo GitHub Pages. Ją sukuria `sh build-dist.sh docs`.
- `tests/` – Playwright testai. Visas rinkinys: `sh tests/visi.sh` (apie 50 min.).
- `PLANAS.md` – darbų planas ir pakeitimų žurnalas.
- `docs/README.md` – kaip veikia ryšys dviem telefonais, tinklo apribojimai ir patikros sąrašas.

Pakeitus šaltinį, perkurk `docs/` (`sh build-dist.sh docs`, tada `touch docs/.nojekyll`) ir įkelk.
