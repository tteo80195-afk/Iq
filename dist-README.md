# Proto treniruoklis – savarankiška versija

Šiame aplanke – visa svetainė kaip paprasti statiniai failai (HTML, CSS, JavaScript, šriftai). Serverio programos, duomenų bazės ir paskyrų nereikia. Rekordai saugomi tik naršyklėje (localStorage).

Ši kopija sukurta komanda `sh build-dist.sh` iš pagrindinio projekto. Rankomis jos neredaguokite – pakeitimus darykite projekte ir sukurkite kopiją iš naujo.

## Kaip patalpinti

Tinka bet kuris statinių failų talpinimas: GitHub Pages, GitLab Pages, Netlify, Cloudflare Pages, savo serveris (nginx, Apache) ir pan. Įkelkite **visą aplanko turinį** (kartu su `games/` ir `fonts/`) ir atidarykite `index.html`.

- **Telefonuose būtinas HTTPS.** Kamera, iškarpinė ir dalis WebRTC funkcijų naršyklėse veikia tik saugiame (https://) puslapyje. Išimtis – `http://localhost`.
- Svetainė nesiunčia jokių duomenų į jokį serverį, išskyrus STUN užklausas (žr. žemiau), kai naudojamas dviejų telefonų ryšys.
- Šriftai įdėti į aplanką `fonts/` (Rubik, SIL Open Font License 1.1, žr. `fonts/OFL.txt`), todėl į Google Fonts nesikreipiama.

### Išbandymas savo kompiuteryje

Atidarius `index.html` tiesiog iš failo (`file://`), žaidimai veikia, bet dviejų telefonų ryšys – ne: nuorodos kitame įrenginyje neatsidarys, o kai kurios naršyklės iš failo atidarytame puslapyje riboja kortelių bendravimą (BroadcastChannel) ir WebRTC. Todėl paleiskite paprastą vietinį serverį, pvz.:

```
cd dist
python3 -m http.server 8000
```

ir atidarykite `http://localhost:8000/`. Kad tą patį puslapį atidarytų kitas telefonas tame pačiame „Wi-Fi“, reikia kompiuterio adreso tinkle (pvz., `http://192.168.1.10:8000/`), bet tada tai jau ne `localhost` ir ne HTTPS – kamera telefone gali neveikti. Patikimiausia išbandyti patalpinus per HTTPS.

## Dvikova ir stalo žaidimai dviem telefonais

Protų dvikovose („Dviem įrenginiais“) ir žaidimuose šachmatai, šaškės, barikada („2 telefonai (tiesioginis ryšys)“) du telefonai susijungia **tiesiogiai** (WebRTC duomenų kanalu). Paskyrų nėra, žaidimų serverio nėra.

Kaip susijungti:

1. Pirmas žaidėjas (šachmatuose, šaškėse, barikadoje) pasirenka savo pusę arba „Atsitiktinai“ ir spaudžia „Sukurti kvietimą“ – atsiranda QR kodas ir nuoroda. Antram žaidėjui atitenka kita pusė.
2. Antras žaidėjas nuskaito QR kodą telefono kamera (arba atidaro atsiųstą nuorodą). Jo telefone atsiranda **atsakymo** QR kodas.
3. Pirmas žaidėjas nuskaito atsakymo QR kodą savo telefono kamera. Atsidaro nauja naršyklės kortelė, kuri perduoda atsakymą žaidimo kortelei – tada reikia grįžti į žaidimo kortelę. Arba atsakymo nuorodą galima įklijuoti į laukelį. Kai kurios naršyklės (pvz., „Chrome“ „Android“ telefonuose) leidžia nuskaityti kodą ir tiesiai puslapyje („Skenuoti kamera čia“).
4. Telefonai susijungia ir žaidimas prasideda.

Kvietimas ir atsakymas – tai tik tinklo adresų ir šifravimo raktų aprašas. Žaidimo duomenys keliauja tiesiai tarp telefonų, užšifruoti (DTLS).

**STUN.** Kad telefonai rastų vienas kitą skirtinguose tinkluose, naršyklė paklausia viešo STUN serverio (`stun.l.google.com`, `stun.cloudflare.com`), koks jos viešas adresas. Per STUN neina jokie žaidimo duomenys, bet jis mato telefono IP adresą. Pažymėjus „Tik vietinis tinklas (be jokio serverio)“, STUN nenaudojamas visai – tada abu telefonai turi būti tame pačiame tinkle.

Jei ryšys nutrūksta (pvz., užrakintas ekranas, pasikeitė tinklas), spauskite „Naujas ryšys“ ir susijunkite iš naujo – žaidimo eiga išsaugoma kvietimą sukūrusiame telefone ir persiunčiama.

## Savininko patikra su dviem tikrais telefonais

Prieš patikrą: svetainė patalpinta **HTTPS** adresu (be HTTPS telefonuose neveiks kamera ir gali neveikti WebRTC). Telefonai: **A – iPhone su Safari**, **B – Android su Chrome**. Pirmiausia bandykite abu tame pačiame namų „Wi-Fi“, paskui – mobiliaisiais duomenimis.

**1. Atidarymas (abu telefonai)**
- [ ] Atidarykite adresą. Matote zonas „Galvosūkiai“, „Žmogus prieš žmogų“, „Kortos“.
- [ ] Atidarykite bet kurį žaidimą: viršuje viena juosta (←, pavadinimas, būsena, ☰), lenta matoma be slinkimo; ☰ atidaro lapą iš apačios.

**2. Dvikova: A kviečia, B jungiasi**
- [ ] A: meniu „Dvikovos“ → „Dviem įrenginiais“ → „Sukurti kvietimą“. Matote QR kodą ir nuorodą.
- [ ] B: nuskaitykite A QR kodą Chrome arba telefono kamera. Atsidaro svetainė ir **atsakymo** QR kodas.
- [ ] A: nuskaitykite B atsakymo QR kodą iPhone kamera. Atsidaro nauja Safari kortelė su pranešimu „Atsakymas perduotas“ → grįžkite į žaidimo kortelę. Matote „Prisijungta!“.
  - Jei žaidimas A telefone atidarytas ne Safari (pvz., Chrome iPhone'e), kamera atidarys Safari ir atsakymas nepasieks žaidimo kortelės: tada B telefone spauskite „Kopijuoti“, atsiųskite nuorodą žinute ir įklijuokite ją A telefone į laukelį.
- [ ] Sužaiskite iki pergalės: abiejuose telefonuose rodomas **tas pats** rezultatas ir tie patys uždaviniai.
- [ ] B užrakinkite ekraną ~10 s. A per kelias sekundes rodo „Ryšys nutrūko“ ir mygtuką „Naujas ryšys“. Susijunkite iš naujo – dvikova tęsiasi.

**3. Šachmatai dviem telefonais (B kviečia, A jungiasi – patikrinama kita kryptis)**
- [ ] B: „Žmogus prieš žmogų“ → „Šachmatai“ → ☰ → „2 telefonai (tiesioginis ryšys)“. Pasirinkite „Juodieji“ → „Sukurti kvietimą“.
- [ ] A: nuskaitykite kodą, parodykite atsakymą; B jį nuskaito (Android Chrome gali siūlyti „Skenuoti kamera čia“).
- [ ] Juostoje virš lentos: A – „tu žaidi: Baltieji“, B – „tu žaidi: Juodieji“; B lenta apversta juodųjų pusėn.
- [ ] Pirmą ėjimą gali daryti tik A (baltieji). Ėjimas iš karto matomas B telefone. Sužaiskite kelis ėjimus, įskaitant kirtimą.
- [ ] Lenta abiejuose telefonuose telpa be slinkimo, ryšio juosta – viena eilutė.
- [ ] Pakartokite su „Atsitiktinai“: pusės visada priešingos.

**4. Barikada ir šaškės (trumpai)**
- [ ] Barikada: kauliuką meta tas, kurio eilė; iškritęs skaičius matomas abiejuose telefonuose.
- [ ] Šaškės: privalomas kirtimas veikia abiejuose telefonuose.

**5. Kiti tinklai (užsirašykite rezultatą)**
- [ ] Abu telefonai mobiliaisiais duomenimis (skirtingi operatoriai) – susijungė / nesusijungė per ~20 s.
- [ ] Vienas telefonas prisijungęs prie kito telefono interneto taško (hotspot) – turėtų veikti.
- [ ] Pažymėkite „Tik vietinis tinklas“ tame pačiame „Wi-Fi“ – turėtų veikti be jokio išorinio serverio.

Jei kas nors neveikia, užsirašykite: telefoną, naršyklę, tinklą, ką paspaudėte ir kokį pranešimą matėte.

## Kur ryšys gali neveikti (be tarpinio serverio)

Tiesioginis ryšys **dažniausiai veikia**:

- kai abu telefonai prisijungę prie to paties namų „Wi-Fi“;
- kai vienas telefonas įjungia asmeninį prieigos tašką (hotspot), o kitas prie jo prisijungia;
- dažnai – ir kai telefonai skirtinguose namų tinkluose (su įjungtu STUN).

Ryšys **gali neveikti**:

- **mobiliuosiuose duomenyse**: daugelis operatorių naudoja bendrą adresų vertimą (CGNAT) arba „simetrinį“ NAT, kuris neleidžia tiesioginio ryšio – ypač kai abu telefonai naudoja skirtingų operatorių mobilųjį internetą;
- **įmonių, mokyklų, viešbučių tinkluose**, kurie blokuoja UDP srautą ar tiesioginius ryšius tarp įrenginių;
- **svečių „Wi-Fi“ su klientų izoliacija** – net jei telefonai tame pačiame kambaryje;
- su kai kuriais **VPN** ar „privataus perdavimo“ režimais;
- jei pažymėta „Tik vietinis tinklas“, o telefonai skirtinguose tinkluose.

Tokiais atvejais padėtų tik **tarpinis TURN serveris**, per kurį keliautų duomenys (pvz., savo [coturn](https://github.com/coturn/coturn) serveris arba mokama TURN paslauga). Tačiau tai jau serveris, kurį reikia išlaikyti ir apsaugoti, todėl šioje versijoje jo sąmoningai nėra. Paprasčiausia išeitis – prisijungti prie to paties „Wi-Fi“ ar vieno telefono prieigos taško arba žaisti viename telefone.

## Kas patikrinta ir kas ne

Automatiniais testais patikrinta: dvi atskiros naršyklės sesijos tame pačiame kompiuteryje susijungia per nuorodą, įklijuotą kodą ir per naują kortelę (atsakymo perdavimas), sužaidžiama visa dvikova ir šachmatų, šaškių, barikados partijos, aptinkamas ryšio nutrūkimas. Tikrų telefonų skirtinguose tinkluose (NAT, mobilieji operatoriai) automatiniai testai nepatikrina – tai reikia išbandyti patiems.
