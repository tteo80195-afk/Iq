/* Šešėliai — surask paveikslėlio šešėlį (5–10 m.). */
(function () {
  'use strict';
  // Paveikslėliai 100×100, žiūri į dešinę. g – panašių formų grupė, sym – simetriškas kairė/dešinė,
  // <g class="o"> – išsikišusi detalė (be jos šešėlis kitoks).
  const PICS = {
    kate: { n: 'katė', g: 'gyv', s: '<g class="o"><path d="M30 82C12 84 8 64 16 56" fill="none" stroke-width="9"/><path d="M30 82C12 84 8 64 16 56" fill="none" stroke="#f39c34" stroke-width="4.5"/></g><ellipse cx="44" cy="68" rx="22" ry="20" fill="#f39c34"/><path d="M50 31L52 13L63 25ZM64 25L75 13L76 32Z" fill="#f39c34"/><circle cx="63" cy="40" r="16" fill="#f39c34"/><path d="M53 28l2-9 5 6zM67 26l6-7 1 9z" fill="#ffb3a7" stroke="none"/><path d="M33 58q5 6 0 12M40 54q5 6 0 12" fill="none" stroke="#c46a12"/><circle cx="57" cy="39" r="2.6" fill="#222" stroke="none"/><circle cx="69" cy="39" r="2.6" fill="#222" stroke="none"/><path d="M61 45h4l-2 3z" fill="#e8556b" stroke="none"/><path d="M50 46l-9-1M50 49l-9 2M76 46l9-1M76 49l9 2" stroke-width="1.4"/><ellipse cx="38" cy="87" rx="8" ry="4.5" fill="#f39c34"/><ellipse cx="54" cy="87" rx="8" ry="4.5" fill="#f39c34"/>' },
    suo: { n: 'šuo', g: 'gyv', s: '<g class="o"><path d="M22 54L9 36" fill="none" stroke-width="9"/><path d="M22 54L9 36" fill="none" stroke="#c98d55" stroke-width="4.5"/></g><rect x="22" y="64" width="9" height="24" rx="3" fill="#b07842"/><rect x="58" y="64" width="9" height="24" rx="3" fill="#b07842"/><rect x="16" y="46" width="58" height="26" rx="13" fill="#c98d55"/><rect x="31" y="66" width="9" height="23" rx="3" fill="#c98d55"/><rect x="67" y="66" width="9" height="23" rx="3" fill="#c98d55"/><circle cx="74" cy="38" r="15" fill="#c98d55"/><ellipse cx="88" cy="45" rx="10" ry="7.5" fill="#e3b88a"/><ellipse cx="65" cy="40" rx="6" ry="13" transform="rotate(18 65 40)" fill="#7a4b26"/><circle cx="96" cy="42" r="3.6" fill="#222" stroke="none"/><circle cx="78" cy="34" r="2.6" fill="#222" stroke="none"/><path d="M84 50q4 3 8 0" fill="none" stroke-width="1.6"/><ellipse cx="40" cy="54" rx="8" ry="6" fill="#7a4b26" stroke="none"/>' },
    kiskis: { n: 'kiškis', g: 'gyv', s: '<circle cx="21" cy="71" r="8" fill="#ffffff"/><ellipse cx="44" cy="69" rx="24" ry="19" fill="#d8d0e2"/><g class="o"><ellipse cx="59" cy="21" rx="6" ry="17" transform="rotate(-12 59 21)" fill="#d8d0e2"/><ellipse cx="59" cy="22" rx="2.6" ry="11" transform="rotate(-12 59 22)" fill="#f7a6bd" stroke="none"/></g><ellipse cx="73" cy="22" rx="6" ry="17" transform="rotate(14 73 22)" fill="#d8d0e2"/><ellipse cx="73" cy="23" rx="2.6" ry="11" transform="rotate(14 73 23)" fill="#f7a6bd" stroke="none"/><circle cx="66" cy="47" r="15" fill="#d8d0e2"/><circle cx="70" cy="44" r="2.6" fill="#222" stroke="none"/><circle cx="80" cy="50" r="2.6" fill="#f06292" stroke="none"/><path d="M76 55q3 3 6 0" fill="none" stroke-width="1.5"/><ellipse cx="58" cy="87" rx="13" ry="4.5" fill="#d8d0e2"/><ellipse cx="34" cy="87" rx="9" ry="4.5" fill="#d8d0e2"/>' },
    dramblys: { n: 'dramblys', g: 'gyv', s: '<path d="M16 54L9 70" fill="none" stroke-width="3"/><rect x="20" y="62" width="12" height="27" rx="4" fill="#8796ab"/><rect x="50" y="62" width="12" height="27" rx="4" fill="#8796ab"/><ellipse cx="42" cy="56" rx="29" ry="22" fill="#9aa8bb"/><rect x="31" y="66" width="12" height="24" rx="4" fill="#9aa8bb"/><rect x="60" y="64" width="12" height="26" rx="4" fill="#9aa8bb"/><g class="o"><path d="M86 48C97 58 96 76 88 84" fill="none" stroke-width="11"/><path d="M86 48C97 58 96 76 88 84" fill="none" stroke="#9aa8bb" stroke-width="6.5"/></g><circle cx="76" cy="42" r="17" fill="#9aa8bb"/><ellipse cx="66" cy="44" rx="11" ry="15" fill="#8190a6"/><circle cx="83" cy="36" r="2.6" fill="#222" stroke="none"/><path d="M84 52q4 6 10 5" fill="none" stroke="#fff" stroke-width="3"/>' },
    zirafa: { n: 'žirafa', g: 'gyv', s: '<path d="M18 54L12 70" fill="none" stroke-width="3"/><rect x="20" y="62" width="7" height="30" rx="3" fill="#e2ad2f"/><rect x="48" y="62" width="7" height="30" rx="3" fill="#e2ad2f"/><path d="M50 58L60 60L74 20L64 15Z" fill="#f6c344"/><ellipse cx="38" cy="58" rx="22" ry="13" fill="#f6c344"/><rect x="29" y="64" width="7" height="28" rx="3" fill="#f6c344"/><rect x="57" y="62" width="7" height="30" rx="3" fill="#f6c344"/><g class="o"><path d="M65 13L62 4M73 11L74 2" fill="none" stroke-width="5"/><path d="M65 13L62 4M73 11L74 2" fill="none" stroke="#e2ad2f" stroke-width="2"/><circle cx="62" cy="4" r="3.6" fill="#8a5a2b"/><circle cx="74" cy="2.8" r="3.6" fill="#8a5a2b"/></g><ellipse cx="76" cy="17" rx="13" ry="7.5" transform="rotate(18 76 17)" fill="#f6c344"/><circle cx="76" cy="14" r="2.2" fill="#222" stroke="none"/><g fill="#b5762a" stroke="none"><circle cx="30" cy="55" r="4"/><circle cx="42" cy="61" r="4.5"/><circle cx="48" cy="51" r="3.5"/><circle cx="60" cy="44" r="3"/><circle cx="66" cy="30" r="2.6"/><circle cx="22" cy="60" r="3"/></g>' },
    antis: { n: 'antis', g: 'pauk', s: '<path d="M14 52L28 60L24 70Z" fill="#ffd23f"/><ellipse cx="46" cy="66" rx="29" ry="18" fill="#ffd23f"/><path d="M38 84l-5 7h12zM56 84l-5 7h12z" fill="#ff9f1c"/><g class="o"><path d="M78 35L98 40L79 49Z" fill="#ff9f1c"/></g><circle cx="68" cy="38" r="14" fill="#ffd23f"/><ellipse cx="42" cy="64" rx="15" ry="8" fill="#f2bd12"/><circle cx="71" cy="34" r="2.6" fill="#222" stroke="none"/>' },
    viscius: { n: 'viščiukas', g: 'pauk', s: '<path d="M42 86v7M54 86v7M38 93h8M50 93h8" fill="none" stroke="#ff9f1c" stroke-width="3"/><circle cx="46" cy="64" r="24" fill="#ffe14d"/><g class="o"><path d="M73 33L93 40L73 48Z" fill="#ff9f1c"/></g><circle cx="64" cy="38" r="14" fill="#ffe14d"/><path d="M58 24q2-8 6-3q2-7 6 0" fill="#ffe14d"/><path d="M32 62q10 14 22 0" fill="#f7cd1e"/><circle cx="68" cy="35" r="2.6" fill="#222" stroke="none"/>' },
    zuvis: { n: 'žuvis', g: 'van', s: '<path d="M30 52L8 32L12 52L8 72Z" fill="#2e9be0"/><g class="o"><path d="M42 36L54 18L68 36Z" fill="#2e9be0"/></g><ellipse cx="56" cy="52" rx="32" ry="20" fill="#ff8a3d"/><path d="M42 36q-6 16 0 32M56 33q-6 19 0 38" fill="none" stroke="#e8661a" stroke-width="3"/><circle cx="74" cy="47" r="6" fill="#fff"/><circle cx="76" cy="47" r="3" fill="#222" stroke="none"/><path d="M84 58q3 2 5 0" fill="none" stroke-width="1.8"/>' },
    sraige: { n: 'sraigė', g: 'van', s: '<g class="o"><path d="M84 58L80 40M90 58L96 42" fill="none" stroke-width="2.4"/><circle cx="80" cy="39" r="3" fill="#a7cf63"/><circle cx="96" cy="41" r="3" fill="#a7cf63"/></g><path d="M8 86Q10 76 28 76L72 76Q78 58 87 56Q97 58 94 86Z" fill="#a7cf63"/><circle cx="44" cy="54" r="24" fill="#e0894c"/><path d="M44 54m-3 0a3 3 0 1 1 6 0a7 7 0 1 1-14 0a11 11 0 1 1 22 0a15 15 0 1 1-30 0" fill="none" stroke="#a9551e" stroke-width="2.6"/><circle cx="88" cy="64" r="2.2" fill="#222" stroke="none"/>' },
    vezlys: { n: 'vėžlys', g: 'van', s: '<path d="M14 72L4 76L14 79Z" fill="#8bc34a"/><ellipse cx="28" cy="82" rx="8" ry="7" fill="#8bc34a"/><ellipse cx="66" cy="82" rx="8" ry="7" fill="#8bc34a"/><g class="o"><path d="M76 70Q82 58 90 60Q98 62 96 70Q94 76 84 76Z" fill="#8bc34a"/><circle cx="91" cy="65" r="2.2" fill="#222" stroke="none"/></g><path d="M14 74A34 34 0 0 1 82 74Z" fill="#3f9a4a"/><path d="M36 74l4-14h16l4 14M40 60l-6-16M56 60l6-16M40 60h16" fill="none" stroke="#2c6e35" stroke-width="2.4"/><rect x="10" y="70" width="76" height="8" rx="4" fill="#2f7d3a"/>' },
    masina: { n: 'mašina', g: 'tra', sym: true, s: '<g class="o"><path d="M26 54L36 32H62L76 54Z" fill="#e8443a"/><path d="M33 52L40 37H48V52ZM53 52V37H60L69 52Z" fill="#bfe3ff" stroke-width="1.6"/></g><rect x="6" y="50" width="88" height="26" rx="9" fill="#e8443a"/><rect x="84" y="56" width="8" height="6" rx="2" fill="#ffe066" stroke="none"/><circle cx="28" cy="78" r="11" fill="#333"/><circle cx="72" cy="78" r="11" fill="#333"/><circle cx="28" cy="78" r="4" fill="#ccc" stroke="none"/><circle cx="72" cy="78" r="4" fill="#ccc" stroke="none"/>' },
    autobusas: { n: 'autobusas', g: 'tra', sym: true, s: '<rect x="6" y="26" width="88" height="50" rx="9" fill="#ffc107"/><g fill="#bfe3ff" stroke-width="1.6"><rect x="12" y="32" width="14" height="14" rx="2"/><rect x="30" y="32" width="14" height="14" rx="2"/><rect x="48" y="32" width="14" height="14" rx="2"/><rect x="74" y="32" width="15" height="20" rx="2"/></g><rect x="64" y="32" width="8" height="38" rx="2" fill="#f5a300" stroke-width="1.6"/><rect x="6" y="56" width="88" height="5" fill="#e65100" stroke="none"/><circle cx="26" cy="78" r="10" fill="#333"/><circle cx="76" cy="78" r="10" fill="#333"/><circle cx="26" cy="78" r="3.6" fill="#ccc" stroke="none"/><circle cx="76" cy="78" r="3.6" fill="#ccc" stroke="none"/>' },
    lektuvas: { n: 'lėktuvas', g: 'tra', s: '<g class="o"><path d="M14 44L8 18H22L34 44Z" fill="#2f6fe0"/></g><path d="M8 52Q8 42 20 42H78Q97 44 97 52Q97 60 78 62H20Q8 62 8 52Z" fill="#eef3fb"/><path d="M42 54H62L50 84H36Z" fill="#2f6fe0"/><g fill="#7fb6ff" stroke="none"><circle cx="30" cy="50" r="2.6"/><circle cx="40" cy="50" r="2.6"/><circle cx="50" cy="50" r="2.6"/><circle cx="60" cy="50" r="2.6"/><circle cx="70" cy="50" r="2.6"/><path d="M80 46h8l5 5h-13z"/></g>' },
    laivas: { n: 'laivelis', g: 'tra', s: '<g class="o"><path d="M52 14V1L72 7.5Z" fill="#e53935"/></g><rect x="48" y="12" width="5" height="60" fill="#8d5a3b"/><path d="M54 16V64H88Z" fill="#fdfdfd"/><path d="M47 24V64H20Z" fill="#9fd3ff"/><path d="M8 70H92L80 88H20Z" fill="#d9534f"/><path d="M14 76h72" stroke="#fff" stroke-width="2.4"/>' },
    raketa: { n: 'raketa', g: 'tra', sym: true, s: '<path d="M40 74L50 96L60 74Z" fill="#ff9f1c"/><path d="M34 56L18 82L34 76ZM66 56L82 82L66 76Z" fill="#e53935"/><path d="M50 6Q67 20 67 48V76H33V48Q33 20 50 6Z" fill="#eef3fb"/><path d="M50 6Q60 14 64 26H36Q40 14 50 6Z" fill="#e53935"/><circle cx="50" cy="44" r="9" fill="#5ab0ff"/>' },
    namas: { n: 'namas', g: 'daik', s: '<g class="o"><rect x="62" y="16" width="11" height="22" fill="#8d5a3b"/></g><rect x="20" y="46" width="60" height="42" fill="#ffd27a"/><path d="M10 50L50 14L90 50Z" fill="#e8443a"/><rect x="44" y="62" width="14" height="26" rx="2" fill="#8d5a3b"/><rect x="26" y="56" width="13" height="13" fill="#bfe3ff"/><path d="M32.5 56v13M26 62.5h13" stroke-width="1.5"/>' },
    medis: { n: 'medis', g: 'daik', sym: true, s: '<rect x="43" y="56" width="14" height="34" rx="3" fill="#8d5a3b"/><path d="M50 12A22 22 0 0 1 71 34A16 16 0 0 1 66 64H34A16 16 0 0 1 29 34A22 22 0 0 1 50 12Z" fill="#43a047"/><g fill="#e53935" stroke="none"><circle cx="40" cy="38" r="3.5"/><circle cx="60" cy="30" r="3.5"/><circle cx="58" cy="52" r="3.5"/><circle cx="38" cy="54" r="3.5"/></g>' },
    arbatinukas: { n: 'arbatinukas', g: 'daik', s: '<path d="M27 48C8 46 8 74 29 72" fill="none" stroke-width="9"/><path d="M27 48C8 46 8 74 29 72" fill="none" stroke="#5aa9e6" stroke-width="4.5"/><g class="o"><path d="M68 56L90 36L97 40L77 74Z" fill="#5aa9e6"/></g><ellipse cx="50" cy="62" rx="27" ry="23" fill="#5aa9e6"/><ellipse cx="50" cy="40" rx="15" ry="5" fill="#3d8fd1"/><circle cx="50" cy="32" r="4.5" fill="#3d8fd1"/><path d="M30 62q20 8 40 0" fill="none" stroke="#fff" stroke-width="3"/>' },
    sketis: { n: 'skėtis', g: 'daik', s: '<path d="M50 48V82" stroke-width="3"/><g class="o"><path d="M50 80Q50 92 41 92Q33 92 33 84" fill="none" stroke-width="7"/><path d="M50 80Q50 92 41 92Q33 92 33 84" fill="none" stroke="#8d5a3b" stroke-width="3"/></g><path d="M8 50Q12 12 50 10Q88 12 92 50Q82 43 71 50Q61 43 50 50Q39 43 29 50Q18 43 8 50Z" fill="#9b59b6"/><path d="M50 10Q36 24 29 50M50 10Q64 24 71 50" fill="none" stroke-width="1.8"/>' },
    grybas: { n: 'grybas', g: 'daik', sym: true, s: '<path d="M38 50L35 86Q50 92 65 86L62 50Z" fill="#fff3d6"/><path d="M10 54Q12 14 50 12Q88 14 90 54Q50 62 10 54Z" fill="#e53935"/><g fill="#fff" stroke="none"><circle cx="34" cy="32" r="6"/><circle cx="58" cy="26" r="5"/><circle cx="72" cy="42" r="5"/><circle cx="46" cy="46" r="4"/><circle cx="22" cy="46" r="3.5"/></g>' },
    obuolys: { n: 'obuolys', g: 'vais', s: '<path d="M50 32L54 14" stroke="#7a4b26" stroke-width="4"/><g class="o"><path d="M55 20Q66 8 80 14Q70 26 55 20Z" fill="#43a047"/></g><path d="M50 32C30 20 10 34 14 58C18 82 36 94 50 86C64 94 82 82 86 58C90 34 70 20 50 32Z" fill="#e53935"/><path d="M28 44q-6 10 0 20" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>' },
    kriause: { n: 'kriaušė', g: 'vais', s: '<path d="M50 20L53 6" stroke="#7a4b26" stroke-width="4"/><g class="o"><path d="M54 12Q64 2 76 8Q66 18 54 12Z" fill="#43a047"/></g><path d="M50 18C42 18 40 30 40 38C40 46 22 54 22 70C22 86 36 94 50 94C64 94 78 86 78 70C78 54 60 46 60 38C60 30 58 18 50 18Z" fill="#c5d84a"/><path d="M32 64q-4 10 2 18" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>' },
    kiaule: { n: 'kiaulė', g: 'gyv', s: '<g class="o"><path d="M20 56q-10-2-8-10q6-2 6 4q0 6-8 6" fill="none" stroke-width="5"/><path d="M20 56q-10-2-8-10q6-2 6 4q0 6-8 6" fill="none" stroke="#f7a1b5" stroke-width="2"/></g><rect x="26" y="70" width="10" height="18" rx="3" fill="#ea8aa1"/><rect x="54" y="70" width="10" height="18" rx="3" fill="#ea8aa1"/><ellipse cx="46" cy="60" rx="28" ry="20" fill="#f7a1b5"/><rect x="34" y="72" width="10" height="17" rx="3" fill="#f7a1b5"/><rect x="62" y="70" width="10" height="19" rx="3" fill="#f7a1b5"/><path d="M66 38L70 26L78 36Z" fill="#ea8aa1"/><circle cx="74" cy="50" r="15" fill="#f7a1b5"/><ellipse cx="88" cy="54" rx="6.5" ry="8" fill="#ea8aa1"/><circle cx="87" cy="52" r="1.5" fill="#a0405a" stroke="none"/><circle cx="87" cy="57" r="1.5" fill="#a0405a" stroke="none"/><circle cx="76" cy="45" r="2.6" fill="#222" stroke="none"/>' },
    pele: { n: 'pelė', g: 'gyv', s: '<g class="o"><path d="M26 76Q8 80 6 62Q5 52 14 50" fill="none" stroke="#9b8fa8" stroke-width="3"/></g><path d="M22 78Q20 52 48 50Q70 48 90 72Q88 80 70 80H26Q22 80 22 78Z" fill="#b3a8c0"/><circle cx="58" cy="46" r="11" fill="#b3a8c0"/><circle cx="58" cy="46" r="6" fill="#f7a6bd" stroke="none"/><circle cx="91" cy="72" r="3" fill="#f06292" stroke="none"/><circle cx="74" cy="62" r="2.6" fill="#222" stroke="none"/><path d="M36 80v6M60 80v6" stroke-width="3"/>' },
    peleda: { n: 'pelėda', g: 'pauk', sym: true, s: '<path d="M26 26L30 10L42 22ZM74 26L70 10L58 22Z" fill="#a1683a"/><ellipse cx="50" cy="56" rx="28" ry="34" fill="#a1683a"/><ellipse cx="50" cy="66" rx="17" ry="20" fill="#e8c9a0" stroke="none"/><circle cx="38" cy="38" r="11" fill="#fff"/><circle cx="62" cy="38" r="11" fill="#fff"/><circle cx="39" cy="39" r="5" fill="#222" stroke="none"/><circle cx="61" cy="39" r="5" fill="#222" stroke="none"/><path d="M46 48L54 48L50 56Z" fill="#ff9f1c"/><path d="M40 90l-4 6M50 90v6M60 90l4 6" stroke="#ff9f1c" stroke-width="3"/>' }
  };
  const PICSVG = (k, extra) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#3b2f3a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${extra || ''}>${PICS[k].s}</g></svg>`;
  // ---- Vaikų raundas: n klausimų, už teisingą atsakymą iš pirmo karto – žvaigždutė ----
  function kidRound(P, root, api, o) {
    const { h } = IQ;
    IQ.css(P + '-round', `
      .${P}-w{width:min(100%,760px);display:flex;flex-direction:column;align-items:center;gap:12px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
      .${P}-dots{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}
      .${P}-dot{width:28px;height:28px;fill:none;stroke:var(--line);stroke-width:2;stroke-linejoin:round}
      .${P}-dot.c{stroke:var(--c,var(--brand));stroke-width:2.6}
      .${P}-dot.g{fill:#ffc531;stroke:#e09a00}
      .${P}-dot.m{fill:var(--card2);stroke:var(--muted)}
      .${P}-q{font-size:clamp(20px,5vw,26px);font-weight:700;text-align:center;line-height:1.25;max-width:640px}
      .${P}-show{width:100%;display:flex;justify-content:center}
      .${P}-o{display:grid;gap:clamp(8px,2.4vw,14px);width:100%;max-width:680px}
      .${P}-b{min-height:72px;border:3px solid var(--line);background:var(--card);border-radius:18px;padding:6px;display:flex;align-items:center;justify-content:center;font-size:clamp(28px,8vw,40px);font-weight:800;color:var(--ink);box-shadow:0 3px 0 var(--line);transition:transform .12s}
      .${P}-b:active{transform:translateY(2px)}
      .${P}-b svg{display:block;width:100%;height:auto;max-width:150px}
      .${P}-b.ok{border-color:var(--good);background:color-mix(in srgb,var(--good) 18%,var(--card));box-shadow:0 3px 0 var(--good)}
      .${P}-b.no{border-color:var(--bad);opacity:.45;animation:${P}-sh .35s}
      .${P}-b.hint{animation:${P}-pop .5s 2}
      .${P}-fb{min-height:34px;font-size:clamp(20px,5vw,26px);font-weight:800;text-align:center}
      .${P}-fb.g{color:var(--good)}.${P}-fb.b{color:var(--bad)}
      @keyframes ${P}-sh{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
      @keyframes ${P}-pop{50%{transform:scale(1.07)}}`);
    const PRAISE = ['Šaunuolis!', 'Puiku!', 'Teisingai!', 'Valio!', 'Nuostabu!', 'Taip ir yra!'];
    const dots = h('div', { class: P + '-dots', 'aria-hidden': 'true' });
    const txt = h('div', { class: P + '-q' });
    const show = h('div', { class: P + '-show' });
    const grid = h('div', { class: P + '-o' });
    const fb = h('div', { class: P + '-fb', 'aria-live': 'polite' });
    root.append(h('div', { class: P + '-w' }, dots, txt, show, grid, fb));
    let qi = 0, stars = 0, wrong = 0, lock = false, cur = null, btns = [];
    const res = [];
    const STAR = 'M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.1l1.5-7L2 9.3l7-.8z';
    const drawDots = () => { dots.innerHTML = Array.from({ length: o.n }, (_, k) => `<svg class="${P}-dot ${res[k] === 1 ? 'g' : res[k] === 0 ? 'm' : k === qi ? 'c' : ''}" viewBox="0 0 24 24"><path d="${STAR}"/></svg>`).join(''); };
    const stat = () => api.status(`Klausimas ${Math.min(qi + 1, o.n)}/${o.n} · ★ ${stars} · reikia ${o.need}`);
    const say = (t, good) => { fb.textContent = t; fb.className = P + '-fb ' + (good ? 'g' : 'b'); };
    function ask() {
      lock = false; wrong = 0; say('', true);
      const q = cur = o.gen(qi);
      txt.textContent = q.text;
      show.innerHTML = ''; show.style.display = q.show ? '' : 'none';
      if (q.show) show.append(q.show);
      const opts = q.keep ? q.opts.slice() : IQ.shuffle(q.opts.slice());
      grid.innerHTML = '';
      grid.style.gridTemplateColumns = `repeat(${q.cols || (opts.length <= 4 ? opts.length : 3)},minmax(0,1fr))`;
      grid.style.maxWidth = q.maxW || '';
      btns = opts.map((op, k) => {
        const b = h('button', { class: P + '-b', 'aria-label': op.aria || ('Atsakymas ' + (k + 1)), onclick: () => choose(b) }, op.c);
        if (op.style) Object.assign(b.style, op.style);
        b._ok = !!op.ok; grid.append(b); return b;
      });
      drawDots(); stat();
      if (q.onShow) q.onShow(show, () => cur === q && !lock);
    }
    function choose(b) {
      if (lock || api.ended || b.disabled) return;
      if (b._ok) {
        lock = true; b.classList.add('ok');
        if (!wrong) { stars++; res[qi] = 1; say(IQ.pick(PRAISE), true); } else { res[qi] = 0; say('Dabar teisingai!', true); }
        next(cur.after || 1000);
      } else {
        wrong++; b.classList.add('no'); b.disabled = true;
        const left = btns.filter(x => !x.disabled);
        if (wrong >= 2 || left.length <= 1) {
          lock = true; res[qi] = 0;
          btns.filter(x => x._ok).forEach(x => x.classList.add('ok', 'hint'));
          say(cur.explain ? 'Štai: ' + cur.explain : 'Štai teisingas atsakymas.', false);
          next(cur.explain ? 2600 : 1900);
        } else say('Beveik! Pabandyk dar.', false);
      }
      stat();
    }
    function next(ms) {
      drawDots();
      api.after(ms, () => {
        qi++;
        if (qi < o.n) return ask();
        drawDots(); stat();
        if (stars >= o.need) api.win(`Surinkai ${stars} iš ${o.n} žvaigždučių! Šaunuolis!`, stars);
        else api.lose(`Surinkai ${stars} iš ${o.n} žvaigždučių, o reikia bent ${o.need}. Nieko tokio – pabandyk dar kartą!`, stars);
      });
    }
    api.key(e => { const k = +e.key; if (k >= 1 && k <= btns.length) { e.preventDefault(); btns[k - 1].click(); } });
    root._kid = { get q() { return cur; }, get btns() { return btns; }, get qi() { return qi; } };
    ask();
  }
  const KEYS = Object.keys(PICS);
  const TF = { id: '', mir: 'translate(100 0) scale(-1 1)', r90: 'rotate(90 50 50)', r270: 'rotate(-90 50 50)', r180: 'rotate(180 50 50)', wide: 'translate(50 50) scale(1.3 .8) translate(-50 -50)', tall: 'translate(50 50) scale(.75 1.18) translate(-50 -50)' };
  const body = (k, part) => `<g stroke="#3b2f3a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${part ? PICS[k].s.replace(/<g class="o">[\s\S]*?<\/g>/, '') : PICS[k].s}</g>`;
  const hasPart = k => PICS[k].s.includes('<g class="o">');
  const BIGPART = ['kate', 'kiskis', 'dramblys', 'vezlys', 'masina', 'lektuvas', 'arbatinukas', 'sketis']; // detalė ≥ 7 % silueto
  // o: {k, tf (sąrašas), part}
  const draw = (o, sil) => { const d = document.createElement('div'); d.className = sil ? 'vss-s' : 'vss-p'; d.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><g${sil ? ' filter="url(#vss-sil)"' : ''}><g transform="${o.tf.map(t => TF[t]).join(' ')}">${body(o.k, o.part)}</g></g></svg>`; return d; };
  // [klausimų sk., reikia, tipai]; NOPT – šešėlių skaičius pagal amžių ir užduotį
  const LV = [[6, 4, t => ['sh']], [6, 4, t => ['sh']], [7, 5, t => ['sh']], [7, 5, t => ['sh']], [8, 6, t => ['sh']], [8, 6, t => ['sh']]];
  const NOPT = [t => 3, t => t < 5 ? 3 : 4, t => 4, t => t < 5 ? 4 : 5, t => 5, t => t < 5 ? 5 : 6];
  function gen(L, t) {
    const n = NOPT[L](t);
    // 8–10 m.: taikinys dažniau su išsikišusia detale (kad būtų „be detalės“ variantas)
    let pool = KEYS;
    if (L >= 3) pool = KEYS.filter(hasPart);
    if (L === 3 && t < 5) pool = BIGPART; // pradžioje – aiškiai matoma trūkstama detalė
    if (L >= 4) pool = pool.filter(k => !PICS[k].sym);
    const k = IQ.pick(pool), base = L >= 3 && Math.random() < 0.5 ? ['mir'] : [];
    const target = { k, tf: base, part: false };
    const opts = [target], used = new Set([k]);
    const tricks = [];
    if (L >= 3 && hasPart(k)) tricks.push({ k, tf: base, part: true });
    if (L >= 4 && !PICS[k].sym) tricks.push({ k, tf: base.length ? [] : ['mir'], part: false });
    if (L >= 5) tricks.push({ k, tf: base.concat(IQ.pick(['r90', 'r270', 'r180'])), part: false });
    if (L >= 5 && t >= 5) tricks.push({ k, tf: base.concat(IQ.pick(['wide', 'tall'])), part: false });
    for (const x of IQ.shuffle(tricks)) if (opts.length < n) opts.push(x);
    // kiti paveikslėliai: maži vaikai – skirtingų grupių, vyresni – tos pačios grupės (panašios formos)
    const same = IQ.shuffle(KEYS.filter(x => x !== k && PICS[x].g === PICS[k].g));
    const other = IQ.shuffle(KEYS.filter(x => PICS[x].g !== PICS[k].g));
    const nSame = L === 0 ? 0 : L === 1 ? (t < 5 ? 0 : 1) : L === 2 ? 2 : 3;
    const groups = new Set([PICS[k].g]);
    for (const x of same) if (opts.length < n && opts.filter(o => o.k !== k).length < nSame && !used.has(x)) { opts.push({ k: x, tf: base, part: false }); used.add(x); }
    for (const x of other) {
      if (opts.length >= n) break;
      if (L <= 1 && groups.has(PICS[x].g)) continue; // labai skirtingi
      opts.push({ k: x, tf: Math.random() < 0.5 ? ['mir'] : [], part: false }); used.add(x); groups.add(PICS[x].g);
    }
    for (const x of other) if (opts.length < n && !used.has(x)) { opts.push({ k: x, tf: [], part: false }); used.add(x); }
    const show = document.createElement('div'); show.className = 'vss-pic'; show.append(draw(target, false));
    return { text: L < 2 ? `Kur šio paveikslėlio šešėlis?` : `Rask tikslų šio paveikslėlio šešėlį.`, show,
      cols: n === 4 ? 2 : 3, maxW: n === 4 ? '380px' : n === 3 ? '520px' : '540px', after: 1300,
      opts: opts.map((o, i) => ({ c: draw(o, true), ok: i === 0, aria: 'Šešėlis' })) };
  }
  const GENS = { sh: gen };

  IQ.register({
    id: 'vseseliai',
    name: 'Šešėliai',
    cat: 'vaikai',
    kids: true,
    desc: 'Pažiūrėk į paveikslėlį ir surask jo šešėlį.',
    skill: 'Vaizdo suvokimas',
    brain: { r: ['occipital', 'parietal'], a: 'gv',
      about: 'Vaikas lygina spalvotą paveikslėlį su tamsiais siluetais: atpažįsta daikto kontūrą be spalvų ir detalių, o vyresni – pastebi trūkstamą detalę, veidrodinį atspindį ar pasuktą šešėlį. Formų ir kontūrų atpažinimas siejamas su pakaušine skiltimi (regos žieve), o atspindžių ir pasukimų įvertinimas – su momenine skiltimi. Šis gebėjimas padeda skirti panašias raides (b–d, p–q), skaityti, piešti ir dėlioti dėliones.',
      tip: 'Pirmiausia pažiūrėk į išsikišusias dalis – uodegą, ausis, rankeną – ir patikrink, į kurią pusę jos atsuktos. Tada atmesk šešėlius, kurie nesutampa.' },
    rules: '<p>Viršuje matai spalvotą paveikslėlį. Apačioje – keli šešėliai. Paspausk tą šešėlį, kuris tiksliai atitinka paveikslėlį (klaviatūra: skaičiai 1–6). Už teisingą atsakymą iš pirmo karto – žvaigždutė; suklydus galima bandyti dar kartą.</p><p>Amžius: 5 m. – 3 labai skirtingi šešėliai; 6 m. – 3–4 šešėliai; 7 m. – 4 šešėliai, tarp jų panašių formų daiktai; 8 m. – atsiranda šešėlis be vienos detalės (pvz., be uodegos); 9 m. – 5 šešėliai, tarp jų veidrodinis atspindys; 10 m. – 6 šešėliai: pasukti, ištempti, atspindėti ir be detalės.</p>',
    unit: '★',
    icon: '<circle cx="14" cy="15" r="8"/><path d="M8 34c2-6 10-6 12 0z"/><circle cx="28" cy="20" r="7" fill="currentColor"/><path d="M22 35c2-5 10-5 12 0z" fill="currentColor"/>',
    start(root, api) {
      IQ.css('vss', `
        .vss-pic{width:min(42vw,190px);background:light-dark(#fffaf0,#2b3352);border:2px solid var(--line);border-radius:22px;padding:10px}
        .vss-pic svg,.vss-s svg{display:block;width:100%;height:auto}
        .vss-s{width:100%;max-width:150px;--sil:light-dark(#2a2d3e,#0a0c14);background:light-dark(#fff3cf,#59627e);border-radius:12px;padding:4px}
        .vss-defs{position:absolute;width:0;height:0}`);
      const defs = document.createElement('div');
      defs.innerHTML = '<svg class="vss-defs" aria-hidden="true" focusable="false"><filter id="vss-sil" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feFlood class="vss-fl"/><feComposite in2="SourceAlpha" operator="in"/></filter></svg>';
      root.append(defs.firstChild);
      IQ.css('vss2', `.vss-fl{flood-color:light-dark(#2a2d3e,#0a0c14)}`);
      const [n, need] = LV[api.level];
      kidRound('vss', root, api, { n, need, gen: () => gen(api.level, api.task) });
    }
  });
})();
