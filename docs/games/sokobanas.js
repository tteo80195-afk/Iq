/* Sokobanas — sandėlininko galvosūkis. 60 lygių sugeneruota atvirkštine paieška ir patikrinta sprendėju (BFS). */
IQ.register({
  id: 'sokobanas',
  name: 'Sokobanas',
  cat: 'logika',
  desc: 'Sustumk visas dėžes į pažymėtas vietas sandėlyje.',
  skill: 'Erdvinis planavimas',
  rules: `<p>Esi sandėlininkas. Sustumk visas dėžes ant pažymėtų vietų (raudoni taškai). Dėžes galima tik stumti (ne traukti) ir tik po vieną; dėžė, įstumta į kampą, ten ir lieka.</p>
  <ul><li>Judėjimas: rodyklės arba WASD, ekrano mygtukai, braukimas pirštu.</li>
  <li>Spustelėjus laisvą langelį sandėlininkas nueina iki jo; spustelėjus gretimą dėžę — ją pastumia.</li>
  <li>„Atšaukti“ (arba Z, Backspace) grąžina ėjimą; „Iš naujo“ — pradeda lygį iš pradžių.</li></ul>
  <p>Kiekviename IQ lygyje — 10 skirtingų sandėlių, nuo 1–2 dėžių (IQ 90) iki 4–5 dėžių ir ilgų sprendimų (IQ 150). Kiekvienas sandėlis patikrintas sprendėju; parodomas mažiausias reikalingas stūmimų skaičius. Rezultatas — ėjimų skaičius.</p>`,
  lowerBetter: true,
  unit: 'ėj.',
  icon: '<rect x="6" y="14" width="16" height="16" rx="2"/><path d="M6 14l16 16M22 14L6 30"/><circle cx="31" cy="12" r="4"/><path d="M31 16v10M27 20h8M31 26l-3 6M31 26l3 6"/>',
  start(root, api) {
    const { h } = IQ;
    // [žemėlapis, optimalus stūmimų sk.]; # siena, - tuščia išorė, ' ' grindys, . vieta, $ dėžė, * dėžė vietoje, @ žaidėjas, + žaidėjas vietoje
    const LV = [
      // IQ 90
      ['-#######|-#     #|-#$.#  #|-#@    #|##     #|#    ###|#     #-|#     #-|#    ##-|######--', 7],
      ['######-|#    ##|#.    #|#     #|#  @  #|#     #|#   $ #|#     #|#######', 7],
      ['--######|--#  . #|###    #|# ## # #|# ##   #|# @#   #|#    $ #|##   ###|-##  #--|--####--', 9],
      ['-####-|## .##|#.   #|#    #|# $$ #|### @#|--####', 8],
      ['---#####--|--##   ###|###      #|#     $# #|#  # #   #|##    #  #|-##@     #|--#     .#|--########', 12],
      ['-####---|-#  #---|##$.####|# $    #|#      #|#   .  #|# #  ###|# @  #--|##   #--|-#####--', 9],
      ['-#####--|-#.  #--|##   ###|#.     #|#    $ #|#   $# #|#  # @ #|########', 11],
      ['--####-|--#  #-|###$ ##|#   $ #|#     #|#    +#|#  .  #|#     #|#######', 11],
      ['--########|###      #|# $$     #|#        #|#  ##    #|# @..  ###|#   ####--|#####-----', 12],
      ['-#####-|##   ##|#.    #|#   # #|#. ##@#|# $   #|##$ ###|-#  #--|-####--', 13],
      // IQ 100
      ['---#####--|---#   #--|--##   ##-|--#  .  ##|###  #   #|# $      #|#  $@  . #|###      #|--########', 13],
      ['########|# .   @#|#     .#|#      #|#   #$##|## $   #|-###   #|---#####', 14],
      ['-#######|## . # #|# .  @ #|#     ##|#      #|#      #|# $  # #|#### $ #|---#   #|---#####', 16],
      ['#####-|#   ##|# $$ #|# $  #|#    #|#  ..#|#  @.#|######', 13],
      ['--####-|--#  ##|### . #|#.@#  #|# $$  #|#   $ #|###   #|--#   #|--#.  #|--#####', 13],
      ['--####-|--#.@#-|###$$##|#   $ #|# .   #|#.   ##|######-', 14],
      ['--#####|--#  .#|###  .#|# @.# #|#     #|# $   #|# $$  #|###  ##|--####-', 17],
      ['######|#    #|#  $ #|###  #|-##  #|-# $$#|-#..+#|-#####', 17],
      ['---#####|--##   #|-##    #|-# $$###|-#    #-|## .# #-|#     ##|#  ##  #|#    @.#|########', 17],
      ['-####--|-# .###|-#$.  #|-# .  #|##   @#|# $   #|#  $###|#   #--|#####--', 17],
      // IQ 110
      ['#######|#     #|# ..  #|# . # #|# #   #|# # # #|# $ $ #|##@$  #|-##  ##|--####-', 20],
      ['--#####|--# ..#|--# . #|### @ #|#  $  #|#  $  #|## $  #|-##   #|--#####', 19],
      ['---####|#### .#|#  $ +#|#   $.#|### $##|--#   #|--#   #|--#####', 19],
      ['--####-|--# @##|###$$ #|# $ # #|#     #|#    .#|##   .#|-##  .#|--#   #|--#####', 19],
      ['#######|#...  #|#   # #|# #   #|#     #|#    ##|#   $ #|#  $$ #|#@    #|#######', 22],
      ['---####|-###  #|-# $$@#|-#    #|-#    #|###   #|#    ##|# ..$#-|#  . #-|######-', 20],
      ['##########|# . $    #|#   @$ $ #|#.  #    #|#.  ######|#  ##-----|####------', 21],
      ['#####--|#...#--|#@  ###|#  $  #|#  $  #|## $###|-#  #--|-####--', 22],
      ['######-|#. . #-|#    #-|#  ###-|#   ###|## .  #|# $   #|#@$ $ #|###  ##|--####-', 24],
      ['--#######-|--#  .  #-|### ..  ##|# $$     #|#   ##   #|#@$#     #|#    #####|######----', 23],
      // IQ 120
      ['--#####|--#  .#|--#$..#|--#  ##|--#$  #|###   #|# @   #|# # $ #|#   ###|#####--', 26],
      ['-####--|##@ #--|# $$#--|# $ #--|#   ###|# # ..#|###  .#|-#    #|-#    #|-######', 26],
      ['----####|-#### .#|## $ $ #|# .#   #|#.     #|## $  .#|-##### #|-#@$   #|-###   #|---#####', 26],
      ['#########|#  #    #|# ##  . #|#   #$ .#|##.     #|#  $#$ ##|###@#  #-|--###$.#-|----#  #-|----####-', 27],
      ['-#####-|-#   #-|##$ $##|#   $ #|# ##  #|# $   #|# @.  #|###.. #|--# . #|--#####', 26],
      ['#####---|#   ##--|#    ###|## $$  #|##   # #|# $##. #|#   .. #|#     ##|### @ #-|--#####-', 27],
      ['######-|#    #-|#  $ ##|#   $@#|#  $# #|#.  ###|#..$#--|#.  #--|#####--', 25],
      ['########|#  .   #|#  . . #|#    # #|#  #   #|#   #$ #|#  $@$ #|#   ####|#####---', 26],
      ['-######|##....#|#@  # #|#     #|#     #|# #  ##|# $$ #-|# $ $#-|##   #-|-#####-', 29],
      ['-########-|##      ##|#@$$$ #  #|# $   #  #|##     . #|-#### ...#|----######', 29],
      // IQ 135
      ['######-|#..  #-|#.. ###|#.  $ #|# $   #|##$ $ #|#  $###|#@  #--|#####--', 32],
      ['#######---|#  #  #---|#+    ####|#..   #  #|# .#$##  #|# $   ## #|# #$  $  #|###     ##|--#######-', 34],
      ['#######|#     #|#$  $ #|# #   #|# # $##|# .$ #-|#.. $#-|#.+  #-|######-', 34],
      ['-######|-# .. #|-# .. #|-# $.##|###   #|#     #|# $ $ #|# $$###|##@ #--|-####--', 32],
      ['#####--|#   ##-|#    #-|# $ ###|# $$@ #|#   $ #|#$  ###|# ..#--|#...#--|#####--', 31],
      ['#####--|#   ###|#  $$ #|#   $ #|##    #|###   #|#..$###|#.    #|#. @  #|#######', 35],
      ['#####--|#...###|#..   #|#     #|##  # #|#   # #|# $ $ #|# $$$##|##@  #-|-#####-', 34],
      ['-######|-#.+. #|## .. #|# $ $##|# ##  #|#     #|# $$$ #|#     #|#######', 32],
      ['######--|#.   #--|# #$$###|#.@$ $ #|## . . #|-#   ###|-#####--', 35],
      ['-######|##    #|# $$$ #|# $ $ #|#     #|# ##  #|# #..##|# ..@ #|#  .  #|#######', 36],
      // IQ 150
      ['########|#      #|# .    #|#...####|#.# $ #-|# #$$ #-|#   $ #-|####$@#-|---#  #-|---####-', 38],
      ['--########|-##   #  #|## $# #  #|#  $ $ $ #|#    $  ##|#  ## .. #|#####  ..#|----##@ .#|-----#####', 39],
      ['--####----|###  ##---|#     ####|#    $   #|#. . $ $ #|#...  #  #|##   $ $##|-####@  #-|----#####-', 37],
      ['-#####----|##.. #----|#.. ##----|#   #-----|#@  ######|#    $   #|##  # $  #|-## #$ $##|--#      #|--########', 40],
      ['#######|# @...#|#.   $#|##$## #|##  # #|#   # #|# $$$ #|#    .#|#     #|#######', 39],
      ['-#########|-#       #|-#     $ #|##$$ #####|#  $$#####|#     +. #|#     .  #|##### ..##|----#####-', 41],
      ['----####-|--###  ##|--#@$   #|###$# $ #|# $   # #|#  #    #|# .  # ##|#.... $#-|###    #-|--######-', 44],
      ['---#####|---#+..#|--## . #|###  . #|#  $   #|#  $#  #|#   #  #|# $$ $ #|#    ###|######--', 43],
      ['######----|#...+#####|#   .##  #|#  ###   #|#  $     #|# $$# $$ #|#   ###  #|#####-####', 53],
      ['#####--|#.. #--|#...###|##  $ #|-#    #|### $ #|# $$$##|#    #-|#@   #-|######-', 48]
    ];
    IQ.css('sokobanas', `.sk-b{position:relative;touch-action:none;user-select:none;-webkit-user-select:none;margin:0 auto}
      .sk-c{position:absolute;box-sizing:border-box}
      .sk-w{background:linear-gradient(#0003 1px,transparent 1px) 0 0/100% 50%,linear-gradient(90deg,#0003 1px,transparent 1px) 0 0/50% 50%,linear-gradient(135deg,#9a6b4f,#7a4c33);border-radius:3px;box-shadow:inset 0 -3px 0 #0003}
      .sk-f{background:#d9cdb6;box-shadow:inset 0 0 0 1px #c7b9a0}
      .sk-g::after{content:'';position:absolute;inset:34%;border-radius:50%;background:#e2483a;box-shadow:0 0 0 3px #e2483a55}
      .sk-x{position:absolute;left:0;top:0;transition:transform .09s linear;pointer-events:none}
      .sk-box{background:#d2913f;border:3px solid #8a5518;border-radius:5px;box-shadow:inset 0 0 0 2px #e9b26a;
        background-image:linear-gradient(45deg,transparent 46%,#8a5518 46% 54%,transparent 54%),linear-gradient(-45deg,transparent 46%,#8a5518 46% 54%,transparent 54%)}
      .sk-box.on{background-color:#4fb47a;border-color:#22704a;box-shadow:inset 0 0 0 2px #8fe0b0;background-image:linear-gradient(45deg,transparent 46%,#22704a 46% 54%,transparent 54%),linear-gradient(-45deg,transparent 46%,#22704a 46% 54%,transparent 54%)}
      .sk-pl{border-radius:50%;background:radial-gradient(circle at 35% 30%,#8fb0ff,#1d3ec7 70%);border:2px solid #0f2477;z-index:2}
      .sk-pl::before,.sk-pl::after{content:'';position:absolute;top:34%;width:16%;height:16%;border-radius:50%;background:#fff}
      .sk-pl::before{left:26%}.sk-pl::after{right:26%}
      .sk-pad{display:grid;grid-template-columns:repeat(3,52px);gap:6px}
      .sk-pad .btn{padding:0;height:48px;font-size:20px}`);
    const idx = Math.min(api.level * 10 + api.task, LV.length - 1);
    const [map, opt] = LV[idx];
    const rows = map.split('|'), H = rows.length, W = Math.max(...rows.map(r => r.length));
    const wall = new Uint8Array(W * H), floor = new Uint8Array(W * H), goal = new Uint8Array(W * H);
    let player = -1; const boxes = [];
    rows.forEach((row, y) => [...row.padEnd(W, '-')].forEach((ch, x) => {
      const i = y * W + x;
      if (ch === '#') wall[i] = 1;
      else if (ch !== '-') floor[i] = 1;
      if ('.*+'.includes(ch)) goal[i] = 1;
      if ('$*'.includes(ch)) boxes.push(i);
      if ('@+'.includes(ch)) player = i;
    }));
    const S = Math.max(26, Math.min(52, Math.floor((Math.min(innerWidth, 1240) - 36) / W)));
    const board = h('div', { class: 'sk-b', style: { width: W * S + 'px', height: H * S + 'px' } });
    const place = (e, i) => { e.style.transform = `translate(${(i % W) * S}px,${((i / W) | 0) * S}px)`; };
    for (let i = 0; i < W * H; i++) {
      if (!wall[i] && !floor[i]) continue;
      const e = h('div', { class: 'sk-c ' + (wall[i] ? 'sk-w' : 'sk-f' + (goal[i] ? ' sk-g' : '')), 'data-i': i, style: { width: S + 'px', height: S + 'px', left: (i % W) * S + 'px', top: ((i / W) | 0) * S + 'px' } });
      board.append(e);
    }
    const bEls = boxes.map(() => { const e = h('div', { class: 'sk-x sk-box', style: { width: S + 'px', height: S + 'px' } }); board.append(e); return e; });
    const pEl = h('div', { class: 'sk-x sk-pl', style: { width: S - 8 + 'px', height: S - 8 + 'px', margin: '4px' } });
    board.append(pEl);
    const undoBtn = h('button', { class: 'btn alt', onclick: undo }, 'Atšaukti');
    const pad = h('div', { class: 'sk-pad' },
      h('span'), h('button', { class: 'btn alt', 'aria-label': 'Aukštyn', onclick: () => step(-W) }, '↑'), h('span'),
      h('button', { class: 'btn alt', 'aria-label': 'Kairėn', onclick: () => step(-1) }, '←'),
      h('button', { class: 'btn alt', 'aria-label': 'Žemyn', onclick: () => step(W) }, '↓'),
      h('button', { class: 'btn alt', 'aria-label': 'Dešinėn', onclick: () => step(1) }, '→'));
    const pl = (m, a, b, c) => m % 10 === 1 && m % 100 !== 11 ? a : m % 10 >= 2 && (m % 100 < 10 || m % 100 > 20) ? b : c;
    root.append(h('p', { class: 'note', style: { margin: 0 } }, `Sandėlis ${api.task + 1}/10 · ${boxes.length} ${pl(boxes.length, 'dėžė', 'dėžės', 'dėžių')} · mažiausiai ${opt} ${pl(opt, 'stūmimas', 'stūmimai', 'stūmimų')}`),
      h('div', { style: { maxWidth: '100%', overflow: 'auto' } }, board), h('div', { class: 'row' }, undoBtn), pad);
    let moves = 0, pushes = 0, done = false;
    const hist = [];
    function draw() {
      place(pEl, player);
      boxes.forEach((b, k) => { place(bEls[k], b); bEls[k].classList.toggle('on', !!goal[b]); });
      undoBtn.disabled = !hist.length || done;
      api.status(`Ėjimai: ${moves} · Stūmimai: ${pushes} · Vietoje: ${boxes.filter(b => goal[b]).length}/${boxes.length}`);
    }
    const open = i => floor[i] && !boxes.includes(i);
    function step(d, quiet) {
      if (api.ended || done) return false;
      const t = player + d;
      if (!floor[t]) return false;
      const bi = boxes.indexOf(t);
      if (bi >= 0) {
        const t2 = t + d;
        if (!open(t2)) return false;
        boxes[bi] = t2; pushes++;
        hist.push([player, bi, t]);
        if (!goal[t2]) { // paprasta aklavietė: dėžė kampe
          const v = wall[t2 - W] || wall[t2 + W], hz = wall[t2 - 1] || wall[t2 + 1];
          if (v && hz) api.toast('Dėžė įstrigo kampe — atšauk ėjimą');
        }
      } else hist.push([player, -1, 0]);
      player = t; moves++;
      if (!quiet) { draw(); check(); }
      return true;
    }
    function undo() {
      if (api.ended || done || !hist.length) return;
      const [p, bi, from] = hist.pop();
      if (bi >= 0) { boxes[bi] = from; pushes--; }
      player = p; moves--; draw();
    }
    function check() {
      if (boxes.every(b => goal[b])) {
        done = true; draw();
        api.after(250, () => api.win(`Visos dėžės vietose! ${moves} ${pl(moves, 'ėjimas', 'ėjimai', 'ėjimų')}, ${pushes} ${pl(pushes, 'stūmimas', 'stūmimai', 'stūmimų')} (mažiausiai galima ${opt}).`, moves));
      }
    }
    function walkTo(target) { // BFS iki tuščio langelio
      const prev = new Map([[player, -1]]), q = [player];
      while (q.length) {
        const j = q.shift();
        if (j === target) break;
        for (const d of [1, -1, W, -W]) { const k = j + d; if (open(k) && !prev.has(k)) { prev.set(k, j); q.push(k); } }
      }
      if (!prev.has(target)) return;
      const path = [];
      for (let x = target; x !== player; x = prev.get(x)) path.unshift(x - prev.get(x));
      let k = 0;
      const tick = () => { if (k < path.length && !api.ended) { step(path[k++]); if (k < path.length) api.after(45, tick); } };
      tick();
    }
    let sx = 0, sy = 0, down = false;
    board.addEventListener('pointerdown', e => { down = true; sx = e.clientX; sy = e.clientY; });
    board.addEventListener('pointerup', e => {
      if (!down) return; down = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) >= 24) { step(Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * W); return; }
      const r = board.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) / S), y = Math.floor((e.clientY - r.top) / S);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x, d = i - player;
      if ([1, -1, W, -W].includes(d) && (d !== 1 || x > 0) && (d !== -1 || x < W - 1)) step(d);
      else if (open(i)) walkTo(i);
    });
    board.addEventListener('pointercancel', () => { down = false; });
    api.key(e => {
      if (e.target.closest && e.target.closest('input,select,textarea')) return;
      const m = { ArrowUp: -W, ArrowDown: W, ArrowLeft: -1, ArrowRight: 1, w: -W, s: W, a: -1, d: 1, W: -W, S: W, A: -1, D: 1 }[e.key];
      if (m) { e.preventDefault(); step(m); }
      else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') { e.preventDefault(); undo(); }
    });
    draw();
  }
});
