// Sričių puslapių karkasas: apžvalga, būdo puslapis, pratimų variklis ir pažanga (localStorage „iq-sritys-v1“).
// Senų žaidimų rekordai (raktas „iq-v1“) čia neskaitomi ir nekeičiami.
(function () {
  'use strict';
  const KEY = 'iq-sritys-v1';
  const SPEED = Number(window.SR_SPEED) || 1;           // testai pagreitina laikmačius
  const EV = {
    s: ['stiprūs', 'Bent dvi nepriklausomos metaanalizės ar sisteminės kontroliuotų tyrimų apžvalgos nuosekliai rodo nemenką poveikį būtent tam, ką būdas žada.'],
    v: ['vidutiniai', 'Bent viena metaanalizė ar keli kontroliuoti tyrimai rodo poveikį, bet jis nedidelis ar nevienodas, tyrimų kokybė ribota arba tirta kiek kitokia forma ar su kitais žmonėmis.'],
    l: ['silpni', 'Tyrimai pavieniai, netiesioginiai, koreliaciniai ar prieštaringi, arba poveikis už pačios užduoties ribų neparodytas. Išbandyk, bet daug nesitikėk.']
  };
  const EVRULE = 'Abejojant parenkama žemesnė žyma. Vertinami tik puslapyje nurodyti šaltiniai ir pats būdas: nė vienas šios svetainės pratimas atskirai netirtas. Žymas priskyrė svetainę kūręs dirbtinis intelektas, žmogus ekspertas jų neperžiūrėjo; tai nėra oficiali klasifikacija.';
  let store = load();
  function obj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  // svetimo ar sugadinto formato laukai išmetami, kad puslapis neliktų tuščias
  function load() {
    let v; try { v = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    if (!obj(v)) return {};
    for (const k of ['lvl', 'plan', 'hist', 'data']) if (k in v && !obj(v[k])) delete v[k];
    for (const k in v.hist || {}) v.hist[k] = Array.isArray(v.hist[k]) ? v.hist[k].filter(r => obj(r) && typeof r.d === 'string') : [];
    return v;
  }
  // kitas skirtukas ar grįžimas „atgal“: perskaitome iš naujo, kad save() neperrašytų naujesnių įrašų sena kopija
  window.addEventListener('pageshow', e => { if (e.persisted) store = load(); });
  window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) store = load(); });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k]; if (v == null || v === false) continue;
      if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'class') e.className = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
    return e;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const sample = (a, n) => shuffle(a).slice(0, n);
  // lietuviškas daiktavardžio derinimas su skaičiumi: form(n, 'idėja', 'idėjos', 'idėjų')
  const form = (n, one, few, many) => { const a = Math.abs(n) % 10, b = Math.abs(n) % 100; return n + ' ' + (a === 1 && b !== 11 ? one : (a >= 2 && (b < 11 || b > 19)) ? few : many); };

  /* ---------- pranešimas ekrano skaitytuvui ---------- */
  let liveEl = null, sayT = 0;
  function say(t) {
    if (!liveEl) { liveEl = el('div', { class: 'vh', role: 'status', 'aria-atomic': 'true' }); document.body.append(liveEl); }
    liveEl.textContent = ''; clearTimeout(sayT); sayT = setTimeout(() => { liveEl.textContent = t; }, 150);
  }

  /* ---------- pratimo vykdymas ---------- */
  let run = null;
  function stopRun() { if (!run) return; run.dead = true; run.timers.forEach(t => { clearTimeout(t); clearInterval(t); }); run.cleanup.forEach(f => f()); run = null; }

  // used – jau išdalytų numerių sąrašas; grąžina naują pasirinkimą ir sąrašą
  function deal(used, size, n, mix) {
    const all = Array.from({ length: size }, (_, i) => i);
    // neimami paskutiniai bent 9 × n, todėl per 10 kartų iš eilės nesikartoja, kai bankas ≥ 10 × n
    const keep = Math.max(0, Math.min(size - n, Math.max(9 * n, Math.floor(size * .7))));
    const recent = keep ? used.filter(i => i < size).slice(-keep) : [];
    const pick = mix(all.filter(i => !recent.includes(i))).slice(0, n);
    return { pick, used: recent.concat(pick) };
  }

  /* Švelni teksto patikra: ar įrašyta panašu į lietuviškus ar angliškus žodžius.
     Grąžina '' arba priežastį: 'empty' (nėra žodžių), 'odd' (raidžių kratinys), 'repeat' (kartojasi), 'dup' (jau rašyta). */
  const SHORT = new Set(['dnr', 'sms', 'pdf', 'pvz', 'gps', 'dvd', 'mrt', 'ekg', 'psl', 'vnt', 'vsd', 'kpi', 'php', 'html']);
  const oddWord = w => w.length >= 3 && !SHORT.has(w) && (!/[aąeęėiįyouųū]/.test(w) || /[^aąeęėiįyouųū]{6}/.test(w) ||
    /(.)\1\1|^(.{2,3})\2{2,}.{0,2}$|^(asd|qwe|zxc|dsa)+$|asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwer|wert|zxcv|xcvb|cvbn|vbnm|fdsa|lkjh|poiu/.test(w));
  function textIssue(values, seen) {
    const norm = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const before = new Set((seen || []).map(norm));
    for (const v of values) {
      const s = norm(v), w = s.match(/\p{L}+/gu) || [];
      if (w.join('').length < 2) return 'empty';
      if (w.filter(oddWord).length * 2 >= w.length) return 'odd';
      if ((w.length > 1 && new Set(w).size === 1) || (w.length >= 5 && new Set(w).size / w.length < .35)) return 'repeat';
      if (before.has(s)) return 'dup';
      before.add(s);
    }
    return '';
  }
  const ASK = { empty: 'Laukelis dar beveik tuščias.', odd: 'Panašu, kad tai dar ne žodžiai.', repeat: 'Panašu, kad kartojasi tas pats žodis.', dup: 'Tą patį jau rašei.' };

  // kai ekranas perpiešiamas, fokusas lieka pratime, o ne dingsta į puslapio pradžią (klaviatūrai)
  const keepFocus = box => { box.setAttribute('tabindex', '-1'); box.focus({ preventScroll: true }); };

  function makeCtx(page, m, level, box) {
    const me = { dead: false, timers: [], cleanup: [], forced: false, touched: false };
    run = me;
    const said = []; let asked = '';
    // ar šiame ekrane žmogus jau ką nors spaudė (tada naujai atsiradusius mygtukus prisukame į matomą vietą)
    // me.kb – ar paskutinį kartą veikta klaviatūra (klaviatūros sukeltas „click“ turi detail = 0)
    // klaviatūra paspaustas mygtukas gali išnykti ar tapti neaktyvus – tada fokusą perkeliame į gretimą
    const controls = () => [...box.querySelectorAll('button, input, textarea, select, a[href]')];
    const restore = t => {
      const at = Math.max(0, controls().indexOf(t));
      setTimeout(() => {
        const a = document.activeElement;
        if (me.dead || (a && a !== document.body && a !== box && !a.disabled)) return;
        const all = controls(), next = all.slice(at).find(e => !e.disabled) || all.find(e => !e.disabled);
        if (next) next.focus({ preventScroll: true }); else keepFocus(box);
      }, 0);
    };
    box.addEventListener('click', e => { me.touched = true; if (e.detail) me.kb = false; else restore(e.target); }, true);
    box.addEventListener('keydown', () => { me.touched = true; me.kb = true; }, true);
    const x = {
      level, box, el, esc, rnd, shuffle, sample, form, speed: SPEED,
      // traukia n užduočių kaip iš kaladės: nesikartoja, kol neišdalytas visas bankas
      draw(name, arr, n) {
        const k = page.id + '.' + m.id + '.deck.' + name, data = (store.data = store.data || {});
        const r = deal(data[k] || [], arr.length, n, shuffle); data[k] = r.used; save();
        (window.SR_DRAWN = window.SR_DRAWN || []).push({ id: page.id + '.' + m.id, name, n, size: arr.length, unique: new Set(arr.map(v => JSON.stringify(v))).size });
        return r.pick.map(i => arr[i]);
      },
      // sugeneruota užduotis, kurios nebuvo tarp paskutinių 120 (10 kartų iš eilės)
      fresh(name, make, key) {
        const k = page.id + '.' + m.id + '.seen.' + name, data = (store.data = store.data || {});
        const seen = data[k] || []; let v, t = 0;
        do v = make(); while (seen.includes(String(key(v))) && ++t < 300);
        data[k] = seen.concat(String(key(v))).slice(-120); save(); return v;
      },
      get dead() { return me.dead; },
      // true – dar nepriimti: parodytas klausimas. Tą patį tekstą pateikus antrą kartą, priimama.
      unsure(values, msg) {
        const list = [].concat(values).map(v => String(v).trim()), issue = textIssue(list, said), sig = list.join('\u0001');
        if (issue && sig !== asked) {
          asked = sig; msg.textContent = ASK[issue] + ' Pataisyk arba spausk dar kartą – priimsiu, kaip yra.';
          msg.classList.add('sr-ask'); msg.setAttribute('role', 'status'); msg.scrollIntoView({ block: 'nearest' }); return true;
        }
        if (issue) me.forced = true;
        asked = ''; said.push(...list); msg.classList.remove('sr-ask'); msg.textContent = ''; return false;
      },
      get forced() { return me.forced; },
      // naujas ekranas: jei pratimo viršus liko aukščiau matomos srities, grąžiname į jį
      clear() {
        const had = me.touched || box.contains(document.activeElement);
        box.textContent = ''; me.touched = false; if (box.getBoundingClientRect().top < 0) box.scrollIntoView();
        if (had) keepFocus(box); return box;
      },
      add(...n) { box.append(...n.flat().filter(Boolean)); return n[0]; },
      p(html, cls) { const n = x.add(el('p', { class: cls, html })); if (cls === 'sr-fb') say(n.textContent); return n; },
      btn(label, fn, cls) { return el('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: fn }, label); },
      row(...b) {
        const d = x.add(el('div', { class: 'sr-row' }, ...b));
        if (me.touched) {
          d.scrollIntoView({ block: 'nearest' });
          // fokusą perkeliame po to, kai baigtas klavišo paspaudimas, kad tas pats „Enter“ nepaspaustų ir naujo mygtuko
          if (me.kb) setTimeout(() => { const first = d.querySelector('button:not(:disabled)'); if (first && !me.dead) first.focus({ preventScroll: true }); }, 0);
        }
        return d;
      },
      after(ms, fn) { const t = setTimeout(() => { if (!me.dead) fn(); }, ms / SPEED); me.timers.push(t); return t; },
      every(ms, fn) { const t = setInterval(() => { if (!me.dead) fn(); else clearInterval(t); }, ms / SPEED); me.timers.push(t); return t; },
      cancel(t) { clearTimeout(t); clearInterval(t); },
      wait(ms) { return new Promise(res => x.after(ms, res)); },
      onStop(fn) { me.cleanup.push(fn); },
      // maža pratimo atmintis (pvz., praėjusio karto spėjimas)
      get(k) { return (store.data || {})[page.id + '.' + m.id + '.' + k]; },
      set(k, v) { (store.data = store.data || {})[page.id + '.' + m.id + '.' + k] = v; save(); },
      // atgalinis laikmatis (sekundėmis); grąžina {stop()}
      countdown(sec, onEnd, label) {
        let left = sec; const out = el('div', { class: 'sr-clock', role: 'timer' });
        const draw = () => { out.textContent = (label ? label + ' ' : '') + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); };
        draw(); x.add(out);
        const t = x.every(1000, () => { left--; draw(); if (left <= 0) { x.cancel(t); say('Laikas baigėsi'); onEnd(); } });
        return { el: out, stop() { x.cancel(t); }, get left() { return left; } };
      },
      // klausimas su variantais; grąžina Promise su pasirinkto varianto numeriu
      ask(q, options, opt) {
        opt = opt || {};
        return new Promise(res => {
          x.clear(); if (opt.head) x.p(opt.head, 'sr-head');
          const qEl = typeof q === 'string' ? el('p', { class: 'sr-q', html: q }) : q; qEl.id = 'sr-q'; x.add(qEl);
          const list = el('div', { class: 'sr-opts' + (opt.grid ? ' grid' : ''), role: 'group', 'aria-labelledby': 'sr-q' });
          const btns = options.map((o, i) => {
            const b = el('button', { type: 'button', class: 'sr-opt' });
            if (typeof o === 'string') b.innerHTML = o; else b.append(o);
            b.onclick = () => {
              btns.forEach(z => z.disabled = true);
              if (opt.correct == null) return res(i);
              if (opt.onPick) opt.onPick(i);
              const right = i === opt.correct;
              b.classList.add(right ? 'ok' : 'no'); btns[opt.correct].classList.add('ok');
              const why = typeof opt.why === 'function' ? opt.why(i) : opt.why;
              // teisingas atsakymas pasakomas ir žodžiais, ne vien spalva
              let said2 = right ? '<b>Taip.</b> ' : '<b>Ne.</b> ';
              if (!right) {
                const t = btns[opt.correct].textContent.trim().replace(/\s+/g, ' ').replace(/^„(.*)“$/, '$1').replace(/\.$/, '');
                said2 += t && t.length <= 160 ? `Teisingas atsakymas: „${esc(t)}“. ` : 'Teisingas atsakymas pažymėtas žaliai. ';
              }
              x.p(said2 + (why || ''), 'sr-fb');
              const next = x.btn('Toliau', () => res(i), 'sr-next'); x.row(next); x.auto(() => next);
            };
            list.append(b); return b;
          });
          x.add(list);
          x.auto(() => btns[opt.correct != null ? opt.correct : (opt.auto || 0)]);
        });
      },
      note(html) { return x.p(html, 'note'); },
      // testų pagalbininkas: fn grąžina elementą, kurį spausti, {fill:el, value}, {hold:el, ms} arba null (laukti)
      auto(fn) { me.auto = fn; },
      done(r) {
        const pct = r.total ? Math.round(100 * r.score / r.total) : null;
        const key = page.id + '.' + m.id;
        const h = (store.hist = store.hist || {}); (h[key] = h[key] || []).push({ d: today(), l: level, p: pct, t: r.label || '' });
        h[key] = h[key].slice(-60); save();
        x.clear(); me.auto = null;
        const res = el('div', { class: 'sr-result', role: 'status' },
          el('h3', null, 'Atlikta · ' + level + ' lygis'),
          r.label ? el('p', { class: 'sr-big' }, r.label) : null,
          r.note ? el('p', { html: r.note }) : null,
          me.forced ? el('p', { class: 'sr-ask' }, 'Dalį atsakymų priėmiau tokius, kokie yra. Jei tai buvo tik bandymas, šis rezultatas nieko nesako – pratimas veikia, kai rašai savais žodžiais.') : null);
        x.add(res); say(res.textContent);
        x.row(x.btn('Dar kartą', () => start(level), 'alt'), level < 6 ? x.btn('Kitas lygis →', () => start(level + 1)) : null);
        x.add(el('p', null, el('a', { class: 'sr-link', href: 'index.html' }, '← Į pradžią: šiandienos planas')));
        const hist = document.querySelector('#sr-hist'); if (hist) drawHist(hist, key);
      }
    };
    function start(l) { openExercise(page, m, l, true); }
    return { x, me };
  }

  let exBox = null;
  function openExercise(page, m, level, autostart) {
    stopRun();
    level = Math.min(6, Math.max(1, Math.round(+level) || 1));
    store.lvl = store.lvl || {}; store.lvl[page.id + '.' + m.id] = level; save();
    const host = exBox, had = host.contains(document.activeElement); host.textContent = '';
    const chips = el('div', { class: 'sr-levels', role: 'group', 'aria-label': 'Lygis' },
      [1, 2, 3, 4, 5, 6].map(n => el('button', { type: 'button', class: 'sr-lv' + (n === level ? ' on' : ''), 'aria-pressed': String(n === level), 'aria-label': n + ' lygis', onclick: () => openExercise(page, m, n) }, String(n))));
    const box = el('div', { class: 'sr-box', role: 'group', 'aria-label': 'Pratimas' });
    host.append(el('p', { class: 'note sr-lvn' }, 'Pasirink lygį (1 – lengviausias):'), chips, box);
    const go = el('button', { type: 'button', class: 'btn sr-start' }, 'Pradėti');
    const begin = () => { const focused = had || box.contains(document.activeElement); const { x } = makeCtx(page, m, level, box); box.textContent = ''; if (focused) keepFocus(box); m.ex.run(x); if (!box.contains(document.activeElement) || document.activeElement === box) box.scrollIntoView({ block: 'nearest' }); };
    go.onclick = begin;
    // lygio aprašas po mygtuko, kad „Pradėti“ tilptų pirmame telefono ekrane
    box.append(el('div', { class: 'sr-row' }, go), el('p', { class: 'sr-lvd' }, el('b', null, level + ' lygis: '), m.ex.levels[level - 1]), el('p', null, m.ex.goal));
    if (autostart) begin();
    else if (had) chips.children[level - 1].focus({ preventScroll: true });
  }

  /* ---------- atvaizdavimas ---------- */
  function badge(e) { return el('span', { class: 'sr-ev ' + e }, 'Įrodymai: ' + EV[e][0]); }
  function drawHist(box, key) {
    const h = ((store.hist || {})[key] || []).slice(-8).reverse();
    box.textContent = '';
    if (!h.length) { box.append(el('p', { class: 'note' }, 'Dar nėra įrašų. Atlikus pratimą, čia atsiras paskutiniai rezultatai.')); return; }
    box.append(el('p', null, el('b', null, 'Tavo paskutiniai rezultatai'), ' (saugomi tik šioje naršyklėje):'),
      el('ul', { class: 'sr-hist' }, h.map(r => el('li', null, r.d + ' · ' + r.l + ' lygis' + (r.t ? ' · ' + r.t : '')))));
  }

  function areaNav(page) {
    return el('nav', { class: 'sr-nav wrap', 'aria-label': 'Sritys' },
      window.IQ_SRITYS.map(a => el('a', { href: a.id + '.html', class: a.id === page.id ? 'on' : '', 'aria-current': a.id === page.id ? 'page' : null }, a.k)));
  }

  function overview(page, root) {
    const a = window.IQ_SRITYS.find(s => s.id === page.id);
    document.title = a.k + ' · ' + a.n + ' · Proto treniruoklis';
    root.append(el('section', { class: 'sr-hero', style: 'background:' + a.c }, el('div', { class: 'wrap' },
      el('h1', null, a.k + ' · ' + a.n), el('p', { html: page.intro }))));
    const w = el('div', { class: 'wrap sr-main' }); root.append(w);
    (page.warnings || []).forEach(n => w.append(el('aside', { class: 'sr-warn', html: n })));
    w.append(el('aside', { class: 'sr-honest', html: page.honest }));
    w.append(el('h2', null, '6 treniravimo būdai'));
    w.append(el('div', { class: 'sr-cards' }, page.methods.map((m, i) => {
      const n = ((store.hist || {})[page.id + '.' + m.id] || []).length;
      return el('a', { class: 'sr-card', href: '#' + m.id, style: '--zc:' + a.c },
        el('span', { class: 'sr-num' }, String(i + 1)), el('b', null, m.title), el('span', null, m.sub), badge(m.evidence),
        el('em', null, n ? 'Atlikta: ' + form(n, 'kartas', 'kartai', 'kartų') : 'Dar nebandyta'));
    })));
    if (page.howto) w.append(el('section', { class: 'sr-sec', html: page.howto }));
    w.append(el('section', { class: 'sr-sec' }, el('h2', null, 'Ką reiškia įrodymų stiprumas'),
      el('ul', null, Object.values(EV).map(v => el('li', null, el('b', null, v[0] + ' – '), v[1]))),
      el('p', { class: 'note' }, EVRULE + ' Šaltiniai dažniausiai skaityti tik santraukomis.')));
    w.append(el('p', null, el('a', { class: 'sr-link', href: 'index.html' }, '← Į pradžią: visos sritys ir žaidimai')));
  }

  function methodView(page, m, i, root) {
    const a = window.IQ_SRITYS.find(s => s.id === page.id);
    document.title = m.title + ' · ' + a.k + ' · Proto treniruoklis';
    const key = page.id + '.' + m.id;
    // „Į pratimą“ matomas pirmame telefono ekrane, net kai virš pratimo yra ilgas saugos ar pagalbos įspėjimas
    const toEx = el('button', { type: 'button', class: 'sr-go', style: 'color:' + a.c, onclick: () => { const s = document.getElementById('s-pratimas'); s.scrollIntoView(); s.querySelector('h2').focus({ preventScroll: true }); } }, 'Į pratimą ↓');
    root.append(el('section', { class: 'sr-hero small', style: 'background:' + a.c }, el('div', { class: 'wrap' },
      el('div', { class: 'sr-top' }, el('a', { class: 'sr-back', href: a.id + '.html#' }, '← ' + a.k + ': visi 6 būdai'), toEx), el('h1', null, m.title), el('p', null, m.sub))));
    const w = el('div', { class: 'wrap sr-main' }); root.append(w);
    (page.warnings || []).forEach(n => w.append(el('aside', { class: 'sr-warn', html: n })));
    const secs = [];
    const sec = (id, title, ...kids) => { const s = el('section', { class: 'sr-sec', id: 's-' + id }, el('h2', { tabindex: '-1' }, title), ...kids); secs.push([id, title, s]); return s; };
    exBox = el('div', { class: 'sr-ex' });
    // dvigubo paspaudimo antras smūgis neturi spausti ką tik toje vietoje atsiradusio mygtuko
    let lastBtn = null;
    exBox.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (e.detail > 1 && b !== lastBtn) { e.preventDefault(); e.stopPropagation(); return; } lastBtn = b; }, true);
    w.append(sec('pratimas', 'Pratimas', exBox));
    w.append(el('p', null, badge(m.evidence), ' ', m.evidenceWhy));
    w.append(el('details', { class: 'sr-evrule' }, el('summary', null, 'Kaip priskiriama įrodymų žyma?'),
      el('ul', null, Object.values(EV).map(v => el('li', null, el('b', null, v[0] + ' – '), v[1]))), el('p', { class: 'note' }, EVRULE)));
    const jump = el('div', { class: 'sr-jump' });
    w.append(el('details', { class: 'sr-toc' }, el('summary', null, 'Turinys: visi šio būdo skyriai'), jump));
    w.append(sec('kas', 'Kas tai ir kodėl', el('div', { html: m.what })));
    const deep = (window.SR_DEEP || {})[key] || {};
    const opened = u => (deep.atversta || {})[u];
    w.append(sec('kaip', 'Kaip daryti: žingsnis po žingsnio', el('ol', { class: 'sr-steps' }, m.steps.map(s => el('li', { html: s }))),
      (m.games || []).length ? el('p', null, 'Papildomai padės šios svetainės žaidimai: ', m.games.map((g, k) => [k ? ', ' : '', el('a', { class: 'sr-link', href: 'index.html#' + g[0] }, g[1])]), '.') : null));
    const done = ((store.plan = store.plan || {})[key] = store.plan[key] || {});
    const counter = el('p', { class: 'note' });
    const count = () => { counter.textContent = 'Pažymėta dienų: ' + Object.values(done).filter(Boolean).length + ' iš 14.'; };
    count();
    w.append(sec('planas', '14 dienų planas', el('ul', { class: 'sr-plan' }, m.plan.map((t, d) => {
      const c = el('input', { type: 'checkbox' }); c.checked = !!done[d];
      c.onchange = () => { const cur = ((store.plan = store.plan || {})[key] = store.plan[key] || {}); done[d] = cur[d] = c.checked; save(); count(); };
      return el('li', null, el('label', null, c, el('span', { html: '<b>' + (d + 1) + ' diena.</b> ' + t })));
    })), counter));
    const hist = el('div', { id: 'sr-hist' }); drawHist(hist, key);
    w.append(sec('pazanga', 'Kaip matuoti pažangą', el('div', { html: m.measure }), hist));
    w.append(sec('klaidos', 'Dažnos klaidos', el('ul', null, m.mistakes.map(s => el('li', { html: s })))));
    w.append(sec('ribos', 'Ko šis būdas nedaro', el('div', { html: m.limits })));
    w.append(sec('saltiniai', 'Įrodymai ir šaltiniai', el('ul', { class: 'sr-src' }, m.sources.map(s => el('li', null,
      el('a', { class: 'sr-link', href: s.url, target: '_blank', rel: 'noopener' }, s.ref), el('div', null, el('i', null, s.title)), el('div', { html: s.says }),
      el('div', { class: 'note' }, 'Atverta ir patikrinta ' + (s.date || '2026-12-28') + ' · skaityta: ' + (opened(s.url) || s.read || 'santrauka (PubMed)'))))),
      el('p', { class: 'note' }, 'Šaltiniai anglų kalba. Jei skaityta tik santrauka, viso straipsnio turinys nepatikrintas.')));
    // ilgi suskleidžiami skyriai
    const more = (id, title, ...kids) => {
      const d = el('details', { class: 'sr-sec sr-more', id: 's-' + id }, el('summary', null, el('h2', { tabindex: '-1' }, title)), ...kids.flat(Infinity));
      secs.push([id, title, d]); w.insertBefore(d, before); return d;
    };
    const before = document.getElementById('s-planas');
    const list = a => el('ul', null, a.map(t => el('li', { html: t })));
    const tip = () => el('p', { class: 'sr-tip' }, 'Praktiniai patarimai, ne tyrimų išvados (atskiro šaltinio nėra, jei nenurodyta).');
    if (deep.veikimas) more('veikimas', 'Kaip tai veikia', el('div', { html: deep.veikimas }));
    if (deep.tyrimai) more('tyrimai', 'Ką iš tikrųjų rado tyrimai', el('div', { html: deep.tyrimai }));
    if (deep.pavyzdys) more('pavyzdys', 'Išspręstas pavyzdys', el('div', { html: deep.pavyzdys }));
    if (deep.amziai) more('amziai', 'Vaikui, suaugusiajam, senjorui', tip(), ['Vaikui', 'Suaugusiajam', 'Senjorui'].map((t, k) => [el('h3', null, t), el('div', { html: deep.amziai[k] })]));
    if (deep.uzduotys) more('uzduotys', 'Kasdienės užduotys', tip(), list(deep.uzduotys));
    if (deep.netinka) more('netinka', 'Kada netinka', list(deep.netinka));
    if (deep.duk) more('duk', 'Dažni klausimai', deep.duk.map(q => [el('h3', null, q[0]), el('div', { html: q[1] })]));
    const SHORT = { kas: 'Kas tai', kaip: 'Žingsniai', planas: '14 dienų', pazanga: 'Pažanga', klaidos: 'Klaidos', ribos: 'Ribos', saltiniai: 'Šaltiniai', veikimas: 'Kaip veikia', tyrimai: 'Tyrimai', pavyzdys: 'Pavyzdys', amziai: 'Pagal amžių', uzduotys: 'Kasdien', netinka: 'Netinka', duk: 'Klausimai' };
    const order = [...w.children].filter(c => c.classList.contains('sr-sec'));
    secs.sort((a, b) => order.indexOf(a[2]) - order.indexOf(b[2]));
    secs.forEach(([id, title]) => jump.append(el('button', { type: 'button', class: 'sr-j', onclick: () => { const s = document.getElementById('s-' + id); if (s.tagName === 'DETAILS') s.open = true; s.scrollIntoView(); s.querySelector('h2').focus({ preventScroll: true }); } }, SHORT[id] || title)));
    const prev = page.methods[i - 1], next = page.methods[i + 1];
    w.append(el('div', { class: 'sr-pn' },
      prev ? el('a', { class: 'sr-link', href: '#' + prev.id }, '← ' + prev.title) : el('span'),
      next ? el('a', { class: 'sr-link', href: '#' + next.id }, next.title + ' →') : el('a', { class: 'sr-link', href: a.id + '.html#' }, 'Visi 6 būdai →')));
    w.append(el('p', null, el('a', { class: 'sr-link', href: 'index.html' }, '← Į pradžią')));
    openExercise(page, m, (store.lvl || {})[key] || 1);
  }

  let PAGE = null, routed = false;
  function route() {
    stopRun();
    const root = document.getElementById('sr'); root.textContent = '';
    let id = location.hash.slice(1); try { id = decodeURIComponent(id); } catch (e) { }
    const i = PAGE.methods.findIndex(m => m.id === id);
    if (i >= 0) methodView(PAGE, PAGE.methods[i], i, root); else overview(PAGE, root);
    window.scrollTo(0, 0);
    const h1 = root.querySelector('h1'); if (routed && h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    routed = true;
  }

  window.SR = {
    textIssue,
    el, esc, rnd, shuffle, sample, form, deal,
    page(cfg) {
      PAGE = cfg;
      const start = () => {
        const main = document.getElementById('sr');
        main.before(areaNav(cfg));
        window.addEventListener('hashchange', route); route();
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    },
    get config() { return PAGE; },
    // testams: kitas veiksmas vykdomame pratime
    step() {
      if (document.querySelector('.sr-result')) return { done: true };
      const a = run && run.auto && run.auto();
      if (!a) return { wait: true };
      document.querySelectorAll('[data-auto]').forEach(e => e.removeAttribute('data-auto'));
      const node = a.fill || a.hold || a;
      if (node.disabled || !node.isConnected) return { wait: true };
      node.setAttribute('data-auto', '1');
      return a.fill ? { fill: a.value } : a.hold ? { hold: a.ms } : { click: true };
    }
  };
})();
