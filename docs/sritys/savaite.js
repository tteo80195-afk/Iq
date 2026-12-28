// Pradžios puslapis: paieška per 42 būdus ir „Mano savaitė“ (po vieną būdą iš kiekvienos srities 7 dienoms).
// Skaito sričių pažangą (iq-sritys-v1), jos nekeičia. Savaitės planą laiko atskirai („iq-savaite-v1“). Jokių taškų.
(function () {
  'use strict';
  const KEY = 'iq-savaite-v1';
  const DAYS = ['Sekmadienis', 'Pirmadienis', 'Antradienis', 'Trečiadienis', 'Ketvirtadienis', 'Penktadienis', 'Šeštadienis'];
  const read = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const daysBetween = (a, b) => Math.round((date(b) - date(a)) / 864e5);
  const times = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'kartas' : n % 10 >= 2 && (n % 100 < 11 || n % 100 > 19) ? 'kartai' : 'kartų');
  const area = id => (window.IQ_SRITYS || []).find(a => a.id === id);
  const find = key => (window.IQ_BUDAI || []).find(m => m[0] + '.' + m[1] === key);
  const link = m => `${m[0]}.html#${m[1]}`;
  // tik tvarkingi įrašai: sugadinta saugykla neturi sulaužyti pradžios puslapio
  const history = () => Object.fromEntries(Object.entries(read('iq-sritys-v1').hist || {}).map(([k, v]) => [k, Array.isArray(v) ? v.filter(r => r && typeof r.d === 'string') : []]));

  // kiekvienai sričiai – seniausiai (arba dar niekada) bandytas būdas; lygiųjų atveju – atsitiktinis
  function makePlan(hist, today, avoid) {
    const items = (window.IQ_SRITYS || []).map(a => {
      const list = (window.IQ_BUDAI || []).filter(m => m[0] === a.id).map(m => {
        const h = hist[a.id + '.' + m[1]] || [];
        return { key: a.id + '.' + m[1], last: h.length ? h[h.length - 1].d : '', r: Math.random() + (avoid.includes(a.id + '.' + m[1]) ? 1 : 0) };
      });
      list.sort((x, y) => x.last.localeCompare(y.last) || x.r - y.r);
      return list[0] && list[0].key;
    }).filter(Boolean);
    return { start: today, items };
  }
  function plan(fresh) {
    const today = iso(new Date());
    let p = read(KEY);
    if (p.items && !Array.isArray(p.items)) p.items = null;
    const ok = p.items && typeof p.start === 'string' && p.items.length === 7 && p.items.every(find) && daysBetween(p.start, today) >= 0 && daysBetween(p.start, today) < 7;
    if (!ok || fresh) {
      p = makePlan(history(), today, fresh ? (p.items || []) : []);
      try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { }
    }
    return p;
  }

  function status(key, start) {
    const h = history()[key] || [];
    if (!h.length) return ['', 'dar nebandyta'];
    return h.some(r => r.d >= start) ? ['done', '✓ šią savaitę bandyta'] : ['', 'bandyta anksčiau (' + times(h.length) + ')'];
  }

  // vienas šiandienos planas: savaitės būdas ir (iš core.js) vienas žaidimas
  let second = '';
  function weekHtml(open, extra) {
    if (extra !== undefined) second = extra;
    const p = plan(), today = iso(new Date()), now = daysBetween(p.start, today);
    const row = (key, i) => {
      const m = find(key), a = area(m[0]), d = date(p.start); d.setDate(d.getDate() + i);
      const [cls, st] = status(key, p.start);
      return `<li class="${cls} ${i === now ? 'today' : ''}"><a href="${link(m)}" style="--zc:${a.c}"><em>${i === now ? 'Šiandien' : DAYS[d.getDay()]}</em><i>${a.k}</i><b>${esc(m[2])}</b><span>${st}</span></a></li>`;
    };
    const m = find(p.items[now]);
    const hist = history();
    const done = (hist[p.items[now]] || []).some(r => r.d === today);
    const tried = (window.IQ_BUDAI || []).filter(m => (hist[m[0] + '.' + m[1]] || []).length);
    return `<section class="week" aria-label="Šiandien">
      <div class="todaycard">
        <h2>Pradėk šiandien · apie 10 min.</h2>
        <p class="todayline"><a class="btn${done ? ' alt' : ''}" href="${link(m)}">${done ? '✓ 1. Atlikta' : '1. Pradėti'}: ${area(m[0]).k} · ${esc(m[2])}</a></p>
        <p class="note">${done ? 'Pratimas šiandien atliktas. Toliau – 2 žingsnis ↓' : 'Pratimas · ' + status(p.items[now], p.start)[1]}</p>
        ${second}
      </div>
      <details class="weekall"${open ? ' open' : ''}><summary>Mano savaitė: visos 7 dienos</summary>
        <p class="note">Po vieną būdą iš kiekvienos srities 7 dienoms. Praleista diena nieko nesugadina.</p>
        <ol class="weeklist">${p.items.map(row).join('')}</ol>
        <button type="button" class="btn alt" id="weeknew">Sudaryti kitą savaitę</button>
      </details>
      <details class="weektried"><summary>Jau bandyta: ${tried.length} iš 42 būdų</summary>
        ${tried.length ? `<ul class="hits">${tried.map(m => { const h = hist[m[0] + '.' + m[1]], d = h[h.length - 1].d; return `<li><a href="${link(m)}"><b>${esc(m[2])}</b><span>${area(m[0]).k} · ${times(h.length)}, paskutinį kartą ${d}</span></a></li>`; }).join('')}</ul>` : '<p class="note">Kol kas nieko. Atlikus pratimą iki galo, būdas atsiras čia.</p>'}
      </details></section>`;
  }

  // paieška nepaiso lietuviškų raidžių ir galūnių
  const plain = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function search(q) {
    const words = plain(q).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w => w.length >= 6 ? w.slice(0, -2) : w.length === 5 ? w.slice(0, -1) : w);
    if (!words.length) return null;
    return (window.IQ_BUDAI || []).map(m => {
      const a = area(m[0]), title = plain(m[2]), all = plain([m[2], m[3], m[4], a.k, a.n].join(' '));
      return words.every(w => all.includes(w)) ? { m, a, rank: words.every(w => title.includes(w)) ? 0 : 1 } : null;
    }).filter(Boolean).sort((x, y) => x.rank - y.rank);
  }
  function gameSearch(q) {
    const words = plain(q).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w => w.length >= 6 ? w.slice(0, -2) : w.length === 5 ? w.slice(0, -1) : w);
    if (!words.length || !window.IQ_SAVAITE.games) return [];
    return window.IQ_SAVAITE.games().map(g => {
      const name = plain(g.name), all = plain(g.name + ' ' + g.text);
      return words.every(w => all.includes(w)) ? { g, rank: words.every(w => name.includes(w)) ? 0 : 1 } : null;
    }).filter(Boolean).sort((x, y) => x.rank - y.rank).map(x => x.g);
  }
  // ieškant pagalbos – pirmiausia numeriai (patikrinti 2026-12-28, žr. pagalba.js)
  const HELP = /savizud|nusizud|zudy|kriz|pagalb|^ *112|116 ?123|depres|noriu mirt|psicholog|terapij/;
  const helpHtml = q => HELP.test(plain(q)) ? '<p class="homehelp">Jei pavojus gyvybei – <a href="tel:112">112</a>. Emocinė parama – <a href="tel:116123">116 123</a> (Vilties linija). Daugiau: <a href="https://pagalbasau.lt/" target="_blank" rel="noopener">pagalbasau.lt</a></p>' : '';
  function hitsHtml(q) {
    const r = search(q), help = helpHtml(q);
    if (!r) return help;
    const games = gameSearch(q);
    if (!r.length && !games.length) return help || '<p class="note">Nieko nerasta. Pabandyk kitą žodį, pvz., „miegas“, „stresas“ ar „ginčas“.</p>';
    const gameList = games.length ? `<p class="note">Žaidimai: ${games.length}${games.length > 8 ? ' (rodomi 8, visi – <a href="#zaidimai">žaidimų sąraše</a>)' : ''}</p><ul class="hits">${games.slice(0, 8).map(g => `<li><a href="${g.href}"><b>${esc(g.name)}</b><span>${esc(g.sub)}</span></a></li>`).join('')}</ul>` : '';
    if (!r.length) return help + gameList;
    return help + `<p class="note">Būdai: ${r.length}</p><ul class="hits">${r.map(({ m, a }) => `<li><a href="${link(m)}"><b>${esc(m[2])}</b><span>${a.k} · ${esc(m[3])}</span></a></li>`).join('')}</ul>` + gameList;
  }

  let query = '';
  window.IQ_SAVAITE = {
    searchHtml: () => `<input class="search areaq" id="budaiq" type="search" placeholder="Ieškoti: miegas, sudoku, stresas…" aria-label="Ieškoti tarp 42 būdų ir žaidimų" value="${esc(query)}"><div id="budaihits" aria-live="polite">${hitsHtml(query)}</div>`,
    weekHtml,
    bind(root) {
      const q = root.querySelector('#budaiq'), out = root.querySelector('#budaihits');
      if (q) q.oninput = () => { query = q.value; out.innerHTML = hitsHtml(query); };
      const again = () => {
        const b = root.querySelector('#weeknew');
        if (b) b.onclick = () => { plan(true); root.querySelector('.week').outerHTML = weekHtml(true); again(); root.querySelector('#weeknew').focus(); };
      };
      again();
    }
  };
})();
