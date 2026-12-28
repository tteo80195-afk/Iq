/* Raidės — lietuviškos abėcėlės žaidimai pagal amžių: raidžių atpažinimas, pirmoji žodžio raidė, trūkstama raidė,
   žodžio dėlionė, rašyba (ė/e, y/i/į, ū/u/ų) ir abėcėlinė tvarka. */
(function () {
  const ABC = 'A Ą B C Č D E Ę Ė F G H I Į Y J K L M N O P R S Š T U Ų Ū V Z Ž'.split(' ');
  const O = '#3d2b1f', SW = 'stroke="' + O + '" stroke-width="3" stroke-linejoin="round"';
  const starPts = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5, q = i % 2 ? r : R; return (cx + q * Math.sin(a)).toFixed(1) + ',' + (cy - q * Math.cos(a)).toFixed(1); }).join(' ');
  /* Paveikslėliai (viewBox 0 0 100 100). Žodžiai parinkti taip, kad vaikas paveikslėlį vadintų vienareikšmiškai. */
  const PICS = {
    'OBUOLYS': `<path d="M50 30C30 17 11 32 16 56C20 80 38 91 50 84C62 91 80 80 84 56C89 32 70 17 50 30Z" fill="#e53935" ${SW}/><path d="M50 30Q50 18 57 9" stroke="${O}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M55 21Q67 7 80 14Q69 27 55 21Z" fill="#43a047" ${SW}/>`,
    'KRIAUŠĖ': `<path d="M50 16C38 16 35 30 37 38C20 48 14 66 22 80C30 94 70 94 78 80C86 66 80 48 63 38C65 30 62 16 50 16Z" fill="#9ccc65" ${SW}/><path d="M50 16Q50 8 55 3" stroke="${O}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M53 12Q64 2 76 8Q65 18 53 12Z" fill="#43a047" ${SW}/>`,
    'BANANAS': `<path d="M16 26C14 64 50 90 88 68L84 58C54 72 30 56 28 24Z" fill="#fdd835" ${SW}/><path d="M16 26L22 18L28 24Z" fill="#6d4c41" ${SW}/>`,
    'VYŠNIOS': `<path d="M34 64Q40 30 58 14M66 62Q64 34 58 14" stroke="#6d4c41" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M58 14Q74 8 82 20Q68 26 58 14Z" fill="#43a047" ${SW}/><circle cx="32" cy="72" r="15" fill="#c62828" ${SW}/><circle cx="68" cy="70" r="15" fill="#e53935" ${SW}/>`,
    'BRAŠKĖ': `<path d="M50 92C22 72 14 46 24 34C34 24 66 24 76 34C86 46 78 72 50 92Z" fill="#e53935" ${SW}/><path d="M28 30L38 18L46 28L50 14L56 28L64 18L72 30Z" fill="#43a047" ${SW}/>` + [[36, 46], [52, 44], [66, 48], [42, 60], [58, 62], [50, 76]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="3" fill="#ffee58"/>`).join(''),
    'VYNUOGĖS': [[38, 30], [62, 30], [50, 46], [26, 46], [74, 46], [38, 62], [62, 62], [50, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y + 6}" r="12" fill="#8e24aa" ${SW}/>`).join('') + `<path d="M50 22V8" stroke="#6d4c41" stroke-width="4" stroke-linecap="round"/>`,
    'CITRINA': `<path d="M8 52L14 50C18 34 34 26 52 26C70 26 84 36 86 50L92 52L86 56C82 68 68 78 50 78C32 78 18 68 14 56Z" fill="#ffee58" ${SW}/><path d="M30 44Q38 38 46 38" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>`,
    'AUTOBUSAS': `<rect x="6" y="24" width="88" height="46" rx="8" fill="#fbc02d" ${SW}/><path d="M14 32H30V46H14ZM36 32H52V46H36ZM58 32H74V46H58ZM80 32H88V58H80Z" fill="#bbdefb" ${SW}/><circle cx="26" cy="72" r="9" fill="#37474f" ${SW}/><circle cx="72" cy="72" r="9" fill="#37474f" ${SW}/>`,
    'TRAUKINYS': `<path d="M8 70V40H44V24H66V70Z" fill="#43a047" ${SW}/><path d="M50 30H60V44H50Z" fill="#bbdefb" ${SW}/><path d="M66 46H90V70H66Z" fill="#e53935" ${SW}/><path d="M18 40V24H30V40" fill="#37474f" ${SW}/><circle cx="22" cy="74" r="9" fill="#37474f" ${SW}/><circle cx="48" cy="74" r="9" fill="#37474f" ${SW}/><circle cx="78" cy="74" r="8" fill="#37474f" ${SW}/>`,
    'LĖKTUVAS': `<path d="M6 52C6 43 14 39 24 39H72L84 18H94L90 42C93 48 91 61 80 61H22C12 61 6 58 6 52Z" fill="#90caf9" ${SW}/><path d="M36 53H62L42 86H30Z" fill="#1e88e5" ${SW}/><path d="M40 45H56L46 28H36Z" fill="#1e88e5" ${SW}/><path d="M6 50H16" stroke="${O}" stroke-width="3"/>` + [30, 42, 54, 66].map(x => `<circle cx="${x}" cy="48" r="3.2" fill="#fff" stroke="${O}" stroke-width="1.5"/>`).join(''),
    'LAIVAS': `<path d="M10 64H90L78 82H22Z" fill="#8d6e63" ${SW}/><path d="M50 64V10" stroke="${O}" stroke-width="4"/><path d="M53 12L84 56H53Z" fill="#fff" ${SW}/><path d="M47 18L22 56H47Z" fill="#e53935" ${SW}/>`,
    'KATĖ': `<path d="M20 42L18 12L42 30ZM80 42L82 12L58 30Z" fill="#fb8c00" ${SW}/><circle cx="50" cy="56" r="34" fill="#fb8c00" ${SW}/><circle cx="38" cy="50" r="5" fill="${O}"/><circle cx="62" cy="50" r="5" fill="${O}"/><path d="M46 62H54L50 67Z" fill="#ec407a" ${SW}/><path d="M50 67Q44 74 38 70M50 67Q56 74 62 70M14 58H32M14 66H32M68 58H86M68 66H86" stroke="${O}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    'ŠUO': `<circle cx="50" cy="54" r="32" fill="#a1887f" ${SW}/><path d="M24 28C10 30 8 56 18 66C26 62 28 44 30 34ZM76 28C90 30 92 56 82 66C74 62 72 44 70 34Z" fill="#6d4c41" ${SW}/><circle cx="39" cy="48" r="5" fill="${O}"/><circle cx="61" cy="48" r="5" fill="${O}"/><ellipse cx="50" cy="62" rx="8" ry="6" fill="${O}"/><path d="M44 72Q50 78 56 72L54 84Q50 88 46 84Z" fill="#ec407a" ${SW}/>`,
    'ŽUVIS': `<path d="M72 50L93 31L93 69Z" fill="#1e88e5" ${SW}/><path d="M10 50C24 24 60 22 76 50C60 78 24 76 10 50Z" fill="#42a5f5" ${SW}/><circle cx="25" cy="46" r="6" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="26" cy="46" r="3" fill="${O}"/>`,
    'ANTIS': `<path d="M14 58C14 44 30 44 46 48C50 40 52 30 62 24C74 18 86 28 84 40C82 48 76 50 70 52C80 60 78 84 50 86C26 86 14 74 14 58Z" fill="#fdd835" ${SW}/><path d="M82 34L96 38L82 44Z" fill="#fb8c00" ${SW}/><circle cx="72" cy="34" r="4" fill="${O}"/><path d="M30 62Q44 72 56 60" stroke="${O}" stroke-width="2.5" fill="none"/>`,
    'PELĖ': `<path d="M14 66C4 70 4 84 16 86" fill="none" stroke="#ec7fa6" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="44" cy="62" rx="30" ry="20" fill="#9ea7b3" ${SW}/><circle cx="62" cy="36" r="11" fill="#f7a8c4" ${SW}/><path d="M56 46C68 36 88 50 90 60C82 66 62 70 56 62Z" fill="#9ea7b3" ${SW}/><circle cx="90" cy="60" r="4" fill="#ec4f86"/><circle cx="74" cy="52" r="3.6" fill="${O}"/>`,
    'KEPURĖ': `<path d="M18 72C18 40 32 26 50 26C68 26 82 40 82 72Z" fill="#e53935" ${SW}/><rect x="12" y="66" width="76" height="16" rx="6" fill="#fff" ${SW}/><circle cx="50" cy="20" r="10" fill="#fff" ${SW}/>`,
    'BATAS': `<path d="M28 12H54V56L82 64C92 67 92 82 84 82H22Z" fill="#8d6e63" ${SW}/><path d="M20 82H88V90H20Z" fill="#4e342e" ${SW}/><path d="M28 24H54" stroke="${O}" stroke-width="3"/>`,
    'KOJINĖ': `<path d="M34 8H66V58L80 68C92 78 84 96 70 92L34 72Z" fill="#1e88e5" ${SW}/><path d="M34 8H66V20H34Z" fill="#fff" ${SW}/><path d="M34 40H66" stroke="#fff" stroke-width="5"/>`,
    'NAMAS': `<path d="M66 30V14H76V38" fill="#8d6e63" ${SW}/><rect x="20" y="44" width="60" height="44" fill="#ffcc80" ${SW}/><path d="M10 48L50 14L90 48Z" fill="#e53935" ${SW}/><rect x="45" y="62" width="16" height="26" fill="#8d6e63" ${SW}/><rect x="26" y="54" width="13" height="13" fill="#bbdefb" ${SW}/>`,
    'SAULĖ': [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return `<path d="M${(50 + 30 * Math.cos(r)).toFixed(1)} ${(50 + 30 * Math.sin(r)).toFixed(1)}L${(50 + 44 * Math.cos(r)).toFixed(1)} ${(50 + 44 * Math.sin(r)).toFixed(1)}" stroke="#fb8c00" stroke-width="7" stroke-linecap="round"/>`; }).join('') + `<circle cx="50" cy="50" r="23" fill="#fdd835" ${SW}/>`,
    'MEDIS': `<rect x="43" y="56" width="14" height="36" fill="#8d6e63" ${SW}/><circle cx="30" cy="50" r="18" fill="#43a047" ${SW}/><circle cx="70" cy="50" r="18" fill="#43a047" ${SW}/><circle cx="50" cy="34" r="26" fill="#66bb6a" ${SW}/>`,
    'EGLĖ': `<rect x="44" y="78" width="12" height="16" fill="#8d6e63" ${SW}/><path d="M50 6L74 36H62L82 60H66L88 82H12L34 60H18L38 36H26Z" fill="#2e7d32" ${SW}/>`,
    'MĖNULIS': `<path d="M58 8A42 42 0 1 0 90 74A34 34 0 1 1 58 8Z" fill="#fdd835" ${SW}/>`,
    'ŽVAIGŽDĖ': `<polygon points="${starPts(50, 54, 44, 19)}" fill="#fdd835" ${SW}/>`,
    'ŠIRDIS': `<path d="M50 88C20 66 6 50 8 32C10 16 30 8 50 26C70 8 90 16 92 32C94 50 80 66 50 88Z" fill="#e53935" ${SW}/>`,
    'BALIONAS': `<path d="M50 72Q44 84 54 98" stroke="${O}" stroke-width="2.5" fill="none"/><path d="M50 6C30 6 18 22 20 40C22 58 40 70 50 72C60 70 78 58 80 40C82 22 70 6 50 6Z" fill="#1e88e5" ${SW}/><ellipse cx="38" cy="28" rx="6" ry="10" fill="#fff" opacity=".4"/>`,
    'GĖLĖ': `<path d="M50 52V94" stroke="#2e7d32" stroke-width="5"/><path d="M50 78Q66 62 80 70Q66 84 50 78Z" fill="#43a047" ${SW}/>` + [0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="20" rx="12" ry="17" transform="rotate(${a} 50 38)" fill="#f06292" ${SW}/>`).join('') + `<circle cx="50" cy="38" r="11" fill="#fdd835" ${SW}/>`,
    'GRYBAS': `<path d="M36 50H64L68 90H32Z" fill="#fff3e0" ${SW}/><path d="M8 56C8 28 28 12 50 12C72 12 92 28 92 56Z" fill="#8d4f2a" ${SW}/><path d="M24 32Q34 22 46 20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".45"/>`,
    'DEBESIS': `<path d="M24 78C10 78 6 60 18 54C14 38 34 30 42 40C46 22 74 22 76 42C92 40 96 62 84 70C84 76 80 78 74 78Z" fill="#e3f2fd" ${SW}/>`,
    'RAKTAS': `<circle cx="28" cy="50" r="18" fill="#ffd54f" ${SW}/><circle cx="28" cy="50" r="7" fill="var(--card)" ${SW}/><path d="M46 44H92V56H84V68H74V56H64V66H54V56H46Z" fill="#ffd54f" ${SW}/>`,
    'KAMUOLYS': `<circle cx="50" cy="50" r="40" fill="#fff" ${SW}/><path d="M50 10C30 30 30 70 50 90C34 86 16 70 12 50C14 30 30 14 50 10Z" fill="#e53935" ${SW}/><path d="M50 10C70 30 70 70 50 90C66 86 84 70 88 50C86 30 70 14 50 10Z" fill="#1e88e5" ${SW}/><path d="M12 50H88" stroke="${O}" stroke-width="3"/>`,
    'AKIS': `<path d="M6 50C26 22 74 22 94 50C74 78 26 78 6 50Z" fill="#fff" ${SW}/><circle cx="50" cy="50" r="17" fill="#1e88e5" ${SW}/><circle cx="50" cy="50" r="7" fill="${O}"/><circle cx="56" cy="44" r="3" fill="#fff"/><path d="M26 30L20 20M42 24L40 13M58 24L60 13M74 30L80 20" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`,
    'LAPAS': `<path d="M16 84C14 44 44 14 86 14C86 56 58 86 16 84Z" fill="#66bb6a" ${SW}/><path d="M16 84L72 28M38 62L36 44M50 50L66 50M30 72L48 72" stroke="${O}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    'MORKA': `<path d="M50 28Q40 8 30 10M50 28Q50 6 56 4M50 28Q62 10 72 14" stroke="#43a047" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M34 30H66L52 94H48Z" fill="#fb8c00" ${SW}/><path d="M40 44H48M44 60H52M46 74H52" stroke="${O}" stroke-width="2.5" stroke-linecap="round"/>`,
    'SKĖTIS': `<path d="M50 50V84Q50 92 42 92Q36 92 36 86" stroke="${O}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M6 52C8 26 28 12 50 12C72 12 92 26 94 52C88 46 80 46 72 52C66 46 58 46 50 52C42 46 34 46 28 52C20 46 12 46 6 52Z" fill="#e53935" ${SW}/><path d="M50 12V6" stroke="${O}" stroke-width="4"/>`,
    'VARPAS': `<path d="M50 6V14" stroke="${O}" stroke-width="5"/><path d="M50 14C30 14 26 34 26 52C26 64 18 70 12 76H88C82 70 74 64 74 52C74 34 70 14 50 14Z" fill="#fdd835" ${SW}/><circle cx="50" cy="84" r="8" fill="#fb8c00" ${SW}/>`,
    'PIEŠTUKAS': `<path d="M20 80L28 60L76 12L88 24L40 72Z" fill="#fdd835" ${SW}/><path d="M28 60L40 72L20 80Z" fill="#ffe0b2" ${SW}/><path d="M24 70L30 72L20 80Z" fill="${O}"/><path d="M70 18L82 30" stroke="${O}" stroke-width="3"/><path d="M76 12L88 24L94 18C96 14 86 4 82 6Z" fill="#f06292" ${SW}/>`,
    'PUODELIS': `<path d="M72 40C90 40 90 70 70 70" stroke="${O}" stroke-width="11" fill="none"/><path d="M72 40C90 40 90 70 70 70" stroke="#1e88e5" stroke-width="5" fill="none"/><path d="M18 28H76V78C76 86 70 90 62 90H32C24 90 18 86 18 78Z" fill="#1e88e5" ${SW}/><path d="M36 20Q30 12 36 4M50 20Q44 12 50 4" stroke="#9e9e9e" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    'KIAUŠINIS': `<path d="M50 8C30 8 18 40 18 60C18 80 32 92 50 92C68 92 82 80 82 60C82 40 70 8 50 8Z" fill="#fff8e1" ${SW}/><ellipse cx="38" cy="40" rx="5" ry="10" fill="#fff"/>`,
    'BITĖ': `<ellipse cx="34" cy="30" rx="14" ry="20" transform="rotate(-25 34 30)" fill="#e3f2fd" ${SW}/><ellipse cx="58" cy="28" rx="14" ry="20" transform="rotate(20 58 28)" fill="#e3f2fd" ${SW}/><ellipse cx="50" cy="60" rx="34" ry="24" fill="#fdd835" ${SW}/><path d="M40 37V83M56 37V83" stroke="${O}" stroke-width="8"/><path d="M84 60L96 60" stroke="${O}" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="54" r="4" fill="${O}"/>`
  };
  // Žodžiai, kurių pirmosios raidės nepaklausime (vaikas paveikslėlį gali pavadinti kitaip)
  const NOFIRST = new Set(['BRAŠKĖ', 'LAIVAS', 'MĖNULIS', 'VYNUOGĖS', 'ANTIS']);
  const WORDS = Object.keys(PICS);
  const pic = w => `<svg viewBox="0 0 100 100" aria-hidden="true">${PICS[w]}</svg>`;
  // Panašios raidės (sunkesnėms užduotims)
  const SIM = { A: 'ĄO', Ą: 'AĘ', B: 'PD', C: 'ČS', Č: 'CŠ', D: 'TB', E: 'ĖĘ', Ę: 'EĖ', Ė: 'EĘ', F: 'VE', G: 'KC', H: 'NK', I: 'ĮY', Į: 'IY', Y: 'IĮ', J: 'IĮ', K: 'GH', L: 'RI', M: 'NV', N: 'MH', O: 'AU', P: 'BR', R: 'LP', S: 'ŠZ', Š: 'SŽ', T: 'DP', U: 'ŲŪ', Ų: 'UŪ', Ū: 'UŲ', V: 'FB', Z: 'ŽS', Ž: 'ZŠ' };
  // Rašybos žodynėlis: [taisyklingas, klaidingas, klaidingas] — klaidos tik žodžio viduryje, ne galūnėse
  const SPELL = [
    ['mėnulis', 'menulis', 'mėnūlis'], ['pyragas', 'piragas', 'pįragas'], ['sūris', 'suris', 'sūrys'], ['dviratis', 'dvyratis', 'dviratys'],
    ['lėktuvas', 'lektuvas', 'lėktūvas'], ['pelėda', 'peleda', 'pėlėda'], ['mėlynas', 'melynas', 'mėlinas'], ['drugelis', 'drūgelis', 'drugėlis'],
    ['kūdikis', 'kudikis', 'kūdykis'], ['knyga', 'kniga', 'knįga'], ['vaivorykštė', 'vaivorikštė', 'vaivorįkštė'], ['žirafa', 'žyrafa', 'žįrafa'],
    ['stiklinė', 'styklinė', 'stįklinė'], ['sriuba', 'sriūba', 'sryuba'], ['gyvūnas', 'givūnas', 'gyvunas'], ['mokykla', 'mokikla', 'mokįkla'],
    ['kiaušinis', 'kiaušynis', 'kiaušinys'], ['telefonas', 'telėfonas', 'tėlefonas'], ['šuniukas', 'šunyukas', 'šūniukas'], ['triušis', 'tryušis', 'triūšis'],
    ['višta', 'vyšta', 'vįšta'], ['šypsena', 'šipsena', 'šypsėna'], ['ryžiai', 'rižiai', 'rįžiai'], ['pirštinė', 'pyrštinė', 'pįrštinė'],
    ['pušis', 'pūšis', 'pųšis'], ['kriaušė', 'kryaušė', 'kriaūšė'], ['sūnus', 'sunus', 'sųnus'], ['smėlis', 'smelis', 'smėlys'],
    ['ruduo', 'rūduo', 'rųduo'], ['žiema', 'žyema', 'žįema'], ['pavasaris', 'pavasarys', 'pavasarįs'], ['pomidoras', 'pomydoras', 'pomįdoras'],
    ['agurkas', 'agūrkas', 'agųrkas'], ['obuolys', 'obūolys', 'obuolįs'], ['mašina', 'mašyna', 'mašįna'], ['autobusas', 'autobūsas', 'autobųsas']];
  const SPELLPIC = { mėnulis: 'MĖNULIS', lėktuvas: 'LĖKTUVAS', kiaušinis: 'KIAUŠINIS', kriaušė: 'KRIAUŠĖ', obuolys: 'OBUOLYS', autobusas: 'AUTOBUSAS' };
  // Abėcėlinei tvarkai — dažni daiktavardžiai
  const ALPHA = ['namas', 'katė', 'medis', 'saulė', 'žuvis', 'šuo', 'antis', 'pelė', 'obuolys', 'bitė', 'gėlė', 'grybas', 'citrina', 'debesis', 'eglė', 'raktas',
    'lapas', 'morka', 'varpas', 'pieštukas', 'kamuolys', 'traukinys', 'lėktuvas', 'batas', 'kepurė', 'kojinė', 'akis', 'mėnulis', 'žvaigždė', 'širdis', 'balionas',
    'skėtis', 'puodelis', 'kiaušinis', 'vyšnia', 'kriaušė', 'bananas', 'upė', 'jūra', 'ežeras', 'laivas', 'stalas', 'kėdė', 'durys', 'langas', 'sniegas', 'lietus',
    'vėjas', 'diena', 'naktis', 'rytas', 'vakaras', 'mama', 'tėtis', 'sesė', 'brolis', 'draugas', 'mokykla', 'knyga', 'sąsiuvinis', 'pienas', 'duona', 'sūris',
    'arklys', 'karvė', 'ožka', 'zuikis', 'vilkas', 'lapė', 'meška', 'varlė', 'gandras', 'genys', 'pelėda', 'tigras', 'liūtas', 'zebras', 'čiužinys',
    'česnakas', 'šaukštas', 'šakutė', 'peilis', 'ratas', 'dviratis', 'gatvė', 'miestas', 'kaimas', 'parkas', 'upelis', 'jūrininkas', 'obelis', 'uoga'];
  // Lietuviška abėcėlinė tvarka. Sprendžiančios raidės turi skirtis „pagrindine“ raide (Ą=A, Ę=Ė=E, Į=Y=I, Ų=Ū=U laikome nesaugiais).
  const CLS = ch => ({ Ą: 'A', Ę: 'E', Ė: 'E', Į: 'I', Y: 'I', Ų: 'U', Ū: 'U' }[ch] || ch);
  function cmpLT(a, b) { // grąžina -1/1, arba 0, jei palyginimas nesaugus
    const A = a.toUpperCase(), B = b.toUpperCase();
    for (let i = 0; i < Math.min(A.length, B.length); i++) {
      if (A[i] === B[i]) continue;
      const ca = CLS(A[i]), cb = CLS(B[i]);
      if (ca === cb) return 0;
      return ABC.indexOf(ca) < ABC.indexOf(cb) ? -1 : 1;
    }
    return A.length === B.length ? 0 : (A.length < B.length ? -1 : 1);
  }

  /* ---------- klausimai ---------- */
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function distract(correct, k, similar, avoid) {
    const out = new Set([correct]);
    if (similar) for (const c of shuffle((SIM[correct] || '').split(''))) if (out.size < 1 + Math.min(2, k) && !(avoid || '').includes(c)) out.add(c);
    let g = 0;
    while (out.size < k + 1 && g++ < 200) { const c = pick(ABC); if (!(avoid || '').includes(c) && (similar || !(SIM[correct] || '').includes(c))) out.add(c); }
    return shuffle([...out]);
  }
  function q5(T) { // rask tokią pačią raidę
    const t = pick(ABC), sim = T >= 5;
    return { k: 'match', p: 'Rask tokią pačią raidę', target: t, opts: distract(t, sim ? 3 : 2, sim), a: t };
  }
  function q6(T) { // kokia raide prasideda žodis
    const w = pick(WORDS.filter(x => !NOFIRST.has(x))), sim = T >= 5;
    return { k: 'first', p: 'Kokia raide prasideda žodis?', word: w, opts: distract(w[0], 2, sim), a: w[0] };
  }
  function q7(T) { // trūkstama raidė (ne paskutinė)
    const pool = WORDS.filter(x => x.length >= (T < 3 ? 3 : 4) && x.length <= (T < 5 ? 5 : 8));
    const w = pick(pool);
    // galūnės (dvi paskutinės raidės) neslepiame: AKIS / AKYS, ŽUVIS / ŽUVYS būtų kitos to paties žodžio formos
    const pos = T < 3 ? 0 : 1 + rnd(w.length - 3);
    const sim = T >= 5;
    return { k: 'miss', p: 'Kokios raidės trūksta žodyje?', word: w, pos, opts: distract(w[pos], sim ? 3 : 2, sim), a: w[pos] };
  }
  function q8(T) { // sudėk žodį iš raidžių
    const pool = WORDS.filter(x => T < 5 ? x.length >= 3 && x.length <= 5 : x.length >= 5 && x.length <= 8);
    const w = pick(pool);
    let tiles; do tiles = shuffle(w.split('')); while (tiles.join('') === w);
    return { k: 'build', p: 'Sudėk žodį iš raidžių', word: w, tiles, a: w };
  }
  function q9(T) { // kuris žodis parašytas teisingai
    const e = pick(SPELL), opts = shuffle(T < 5 ? [e[0], e[1 + rnd(2)]] : e.slice());
    return { k: 'spell', p: 'Kuris žodis parašytas teisingai?', word: SPELLPIC[e[0]], opts, a: e[0] };
  }
  function q10(T) { // abėcėlinė tvarka
    for (let g = 0; g < 500; g++) {
      const ws = new Set();
      if (T >= 5) { // keli žodžiai prasideda ta pačia raide
        const first = pick(ALPHA), same = ALPHA.filter(x => x[0] === first[0] && x !== first);
        if (!same.length) continue;
        ws.add(first); ws.add(pick(same));
      }
      while (ws.size < 4) ws.add(pick(ALPHA));
      const arr = [...ws];
      if (T < 5 && new Set(arr.map(x => CLS(x[0].toUpperCase()))).size < 4) continue;
      let ok = true;
      for (let i = 0; i < 4 && ok; i++) for (let j = i + 1; j < 4; j++) if (cmpLT(arr[i], arr[j]) === 0) { ok = false; break; }
      if (!ok) continue;
      const sorted = arr.slice().sort(cmpLT);
      return { k: 'order', p: 'Spausk žodžius abėcėlės tvarka', opts: shuffle(arr), a: sorted };
    }
  }
  const GEN = [q5, q6, q7, q8, q9, q10];
  const QN = 6, NEED = [4, 4, 5, 4, 5, 5];
  function round(L, T) {
    const out = [], seen = new Set();
    for (let g = 0; out.length < QN && g < 300; g++) {
      const q = GEN[L](T), key = (q.word || q.target || '') + (q.k === 'order' ? q.a.join() : q.k === 'spell' ? q.a : '');
      if (seen.has(key)) continue;
      seen.add(key); out.push(q);
    }
    return out;
  }

  IQ.register({
    id: 'vraides',
    name: 'Raidės',
    cat: 'vaikai',
    kids: true,
    desc: 'Lietuviškos raidės ir žodžiai: atpažink, surask, sudėliok ir rašyk teisingai.',
    skill: 'Raidės ir rašyba',
    rules: `<p>Kiekvienoje užduotyje 6 klausimai. Atsakymą spausk didelius mygtukus. Po klaidos parodomas teisingas atsakymas.</p>
    <ul><li><b>5 m.:</b> rask tokią pačią raidę tarp kelių (vėliau — tarp panašių: E, Ė, Ę; S, Š; U, Ų, Ū…).</li>
    <li><b>6 m.:</b> kokia raide prasideda paveikslėlyje pavaizduotas žodis (namas, katė, obuolys, saulė…). Tėveliai gali paveikslėlį pavadinti garsiai.</li>
    <li><b>7 m.:</b> kokios raidės trūksta žodyje (KA_Ė).</li>
    <li><b>8 m.:</b> sudėk žodį iš sumaišytų raidžių — spausk raides iš eilės.</li>
    <li><b>9 m.:</b> kuris žodis parašytas teisingai (ė ar e, y, i ar į, ū, u ar ų).</li>
    <li><b>10 m.:</b> spausk 4 žodžius abėcėlės tvarka (lietuviška abėcėlė: A Ą B C Č D E Ę Ė F G H I Į Y J K L M N O P R S Š T U Ų Ū V Z Ž).</li></ul>
    <p>Užduotis įveikta, kai teisingi bent 4 (7, 9 ir 10 m. — bent 5) atsakymai iš 6. Sudedant žodį ir dėliojant abėcėlės tvarka atsakymas teisingas, jei nebuvo nė vieno klaidingo paspaudimo. Klaviatūra: skaičiai 1–4 renkasi atsakymą.</p>`,
    brain: {
      r: ['temporal', 'occipital'], a: 'gc',
      about: 'Žaidimas lavina raidžių atpažinimą, garso ir raidės ryšį, rašybą ir abėcėlės žinojimą — pagrindinius skaitymo ir rašymo įgūdžius. Raidžių formų atpažinimas siejamas su pakaušinės ir smilkininės skilčių sandūra (vadinamąja „žodžio formos“ sritimi), o žodžių garsų ir reikšmių siejimas — su kairiąja smilkinine skiltimi. Lietuvių kalbai svarbu skirti panašias raides (E, Ė, Ę; U, Ų, Ū; I, Į, Y), todėl jos atsiranda vėlesnėse užduotyse. Kasdienybėje tai padeda sklandžiau skaityti, rašyti be klaidų ir greičiau rasti žodį žodyne ar sąraše.',
      tip: 'Mažiesiems garsiai ištarkite paveikslėlio pavadinimą, ištęsdami pirmą garsą („sss-aulė“). Vyresniems pasiūlykite rašybos žodį sugalvoti sakinyje.'
    },
    fmt: v => v + ' teis.',
    icon: '<path d="M6 32L14 8h3l8 24M9 24h13"/><path d="M27 8h5a5 5 0 0 1 0 10h-5zM27 18h6a6 6 0 0 1 0 12h-6z" transform="translate(1 2)"/>',
    _round: round, _cmp: cmpLT, _words: WORDS, _pic: pic, _spell: SPELL,
    start(root, api) {
      const { h } = IQ;
      IQ.css('vraides', `
      .vr{display:flex;flex-direction:column;align-items:center;gap:12px;width:min(100%,620px)}
      .vr-dots{display:flex;gap:8px}
      .vr-dot{width:18px;height:18px;border-radius:50%;background:var(--card2);border:2px solid var(--line)}
      .vr-dot.cur{border-color:#ff8a00;box-shadow:0 0 0 3px color-mix(in srgb,#ff8a00 30%,transparent)}
      .vr-dot.ok{background:var(--good);border-color:var(--good)} .vr-dot.no{background:var(--bad);border-color:var(--bad)}
      .vr-p{font-size:clamp(20px,5vw,26px);font-weight:800;text-align:center;margin:0}
      .vr-pic{width:min(40vw,170px);height:min(40vw,170px);background:var(--card);border-radius:28px;border:4px solid #ff8a00;padding:12px}
      .vr-pic svg{width:100%;height:100%;display:block}
      .vr-big{font-size:clamp(80px,24vw,130px);font-weight:800;line-height:1;width:1.5em;height:1.4em;display:grid;place-items:center;border-radius:30px;background:#ff8a00;color:#1f1300}
      .vr-row{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
      .vr-o{min-width:84px;min-height:84px;padding:0 14px;border-radius:24px;border:4px solid var(--line);background:var(--card);color:var(--ink);font-size:46px;font-weight:800;box-shadow:0 5px 0 var(--line);touch-action:manipulation}
      .vr-o.w{font-size:clamp(22px,6vw,30px);min-height:72px;min-width:min(80vw,260px);font-weight:700}
      .vr-row .vr-o:nth-child(4n+1){border-color:#ff8a00}.vr-row .vr-o:nth-child(4n+2){border-color:#1e88e5}.vr-row .vr-o:nth-child(4n+3){border-color:#43a047}.vr-row .vr-o:nth-child(4n+4){border-color:#ab47bc}
      .vr-o:active{transform:translateY(3px);box-shadow:0 2px 0 var(--line)}
      .vr-o.ok{background:color-mix(in srgb,var(--good) 28%,var(--card));border-color:var(--good)!important}
      .vr-o.no{background:color-mix(in srgb,var(--bad) 20%,var(--card));border-color:var(--bad)!important;animation:vr-sh .35s}
      .vr-o.used{opacity:.25;pointer-events:none}
      .vr-word{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}
      .vr-word span{min-width:min(9vw,54px);height:min(12vw,68px);border-bottom:5px solid var(--ink);display:grid;place-items:center;font-size:clamp(24px,7.4vw,46px);font-weight:800}
      .vr-word span.gap{border:4px dashed #ff8a00;border-radius:12px;color:var(--p2l);min-width:min(10vw,58px)}
      .vr-word span.fill{color:var(--good)}
      .vr-ord{display:flex;flex-direction:column;gap:6px;align-items:center;min-height:2em}
      .vr-ord div{font-size:22px;font-weight:700}
      .vr-abc{font-size:15px;letter-spacing:1px;text-align:center;color:var(--muted);max-width:42em;line-height:1.7}
      .vr-fb{min-height:1.5em;font-size:clamp(20px,5vw,26px);font-weight:800;text-align:center}
      .vr-fb.g{color:var(--good)} .vr-fb.r{color:var(--bad)}
      @keyframes vr-sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}`);
      const L = api.level, T = api.task, need = NEED[L];
      const qs = round(L, T);
      const low = L >= 4;
      let qi = 0, right = 0, locked = false, cur, fb, miss = 0, step = 0;
      const dots = h('div', { class: 'vr-dots' }, qs.map(() => h('span', { class: 'vr-dot' })));
      const box = h('div', { class: 'vr' });
      root.append(h('div', { class: 'vr' }, dots, box));
      const okTxt = () => IQ.pick(['Šaunuolis!', 'Puiku!', 'Teisingai!', 'Labai gerai!', 'Nuostabu!']);
      const stat = () => api.status(`Klausimas ${Math.min(qi + 1, QN)} iš ${QN} · Teisingai: ${right}`);
      function picEl(w) { const d = h('div', { class: 'vr-pic', role: 'img', 'aria-label': 'Paveikslėlis' }); d.innerHTML = pic(w); return d; }
      function wordEl(w, gaps) { return h('div', { class: 'vr-word' }, w.split('').map((c, i) => h('span', { class: gaps && gaps.has(i) ? 'gap' : '' }, gaps && gaps.has(i) ? ' ' : c))); }
      function show() {
        cur = qs[qi]; locked = false; miss = 0; step = 0;
        [...dots.children].forEach((d, i) => d.classList.toggle('cur', i === qi));
        box.innerHTML = '';
        box.append(h('p', { class: 'vr-p' }, cur.p));
        if (cur.k === 'match') box.append(h('div', { class: 'vr-big', 'aria-label': 'Raidė ' + cur.target }, cur.target));
        if (cur.word && PICS[cur.word]) box.append(picEl(cur.word));
        if (cur.k === 'miss') box.append(wordEl(cur.word, new Set([cur.pos])));
        if (cur.k === 'build') box.append(wordEl(cur.word, new Set(cur.word.split('').map((_, i) => i))));
        if (cur.k === 'order') { box.append(h('div', { class: 'vr-abc' }, ABC.join(' '))); box.append(h('div', { class: 'vr-ord' })); }
        const row = h('div', { class: 'vr-row' });
        const opts = cur.k === 'build' ? cur.tiles : cur.opts;
        opts.forEach((v, i) => {
          const b = h('button', { class: 'vr-o' + (cur.k === 'spell' || cur.k === 'order' ? ' w' : ''), 'data-i': i, onclick: () => tap(v, b) }, v);
          row.append(b);
        });
        if (cur.k === 'spell' || cur.k === 'order') row.style.flexDirection = 'column';
        box.append(row);
        fb = h('div', { class: 'vr-fb', role: 'status' }, ' ');
        box.append(fb);
        stat();
      }
      function finishQ(good, msg) {
        locked = true;
        if (good) right++;
        dots.children[qi].classList.add(good ? 'ok' : 'no');
        fb.className = 'vr-fb ' + (good ? 'g' : 'r');
        fb.textContent = good ? okTxt() : msg;
        qi++; stat();
        api.after(good ? 1000 : 2300, () => {
          if (qi < QN) return show();
          [...dots.children].forEach(d => d.classList.remove('cur'));
          if (right >= need) api.win(`Teisingai ${right} iš ${QN}. ${right === QN ? 'Viskas teisingai — puiku!' : 'Gerai pasistengei!'}`, right);
          else api.lose(`Teisingai ${right} iš ${QN}, reikėjo bent ${need}. Pabandyk dar kartą — tau pavyks!`, right);
        });
      }
      const allBtns = () => [...box.querySelectorAll('.vr-o')];
      function tap(v, b) {
        if (locked || api.ended) return;
        if (cur.k === 'build') {
          const slots = box.querySelectorAll('.vr-word span');
          if (v === cur.word[step]) {
            slots[step].textContent = v; slots[step].className = 'fill'; b.classList.add('used'); step++;
            if (step === cur.word.length) finishQ(miss === 0, `Beveik! Žodis — ${cur.word}`);
          } else { miss++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); api.after(650, () => b.classList.remove('no')); fb.className = 'vr-fb r'; fb.textContent = 'Ne ta raidė — pabandyk kitą.'; }
          return;
        }
        if (cur.k === 'order') {
          if (v === cur.a[step]) {
            b.classList.add('ok', 'used'); box.querySelector('.vr-ord').append(h('div', null, (step + 1) + '. ' + v)); step++;
            fb.className = 'vr-fb'; fb.textContent = ' ';
            if (step === 4) finishQ(miss === 0, 'Beveik! Tvarka: ' + cur.a.join(', '));
          } else { miss++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); api.after(650, () => b.classList.remove('no')); fb.className = 'vr-fb r'; fb.textContent = 'Ne šis — pažiūrėk į abėcėlę.'; }
          return;
        }
        const good = v === cur.a;
        b.classList.add(good ? 'ok' : 'no');
        if (!good) allBtns().forEach(x => { if (x.textContent === cur.a) x.classList.add('ok'); });
        if (cur.k === 'miss') { const s = box.querySelectorAll('.vr-word span')[cur.pos]; s.textContent = cur.a; s.className = 'fill'; }
        const name = cur.word ? (low ? cur.word.toLowerCase() : cur.word) : '';
        finishQ(good, cur.k === 'first' ? `Beveik! ${name} prasideda raide ${cur.a}.` : cur.k === 'miss' ? `Beveik! Teisingai: ${cur.word}` : cur.k === 'spell' ? `Beveik! Teisingai: ${cur.a}` : `Beveik! Teisinga raidė — ${cur.a}`);
      }
      api.key(e => {
        if (e.target.closest && e.target.closest('input,select,textarea')) return;
        if (locked || !/^[1-9]$/.test(e.key)) return;
        const b = allBtns().filter(x => !x.classList.contains('used'))[+e.key - 1];
        if (b) { e.preventDefault(); b.click(); }
      });
      show();
    }
  });
})();
