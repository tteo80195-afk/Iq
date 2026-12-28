// Bendra puslapio patikra: šoninis slinkimas, šriftas ≥ 14 px, kontrastas ≥ 4,5, lietimo plotai ≥ 28 px.
module.exports = root => {
  const W = innerWidth, out = [];
  const vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0 && !e.closest('svg defs'); };
  const rgb = c => { const n = (c.match(/-?[\d.]+(e-?\d+)?/g) || []).map(Number); if (c.startsWith('color(srgb')) return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] == null ? 1 : n[3]]; return [n[0], n[1], n[2], n[3] == null ? 1 : n[3]]; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const bgOf = e => { const stack = []; for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } }
    let base = matchMedia('(prefers-color-scheme: dark)').matches ? [15, 19, 32] : [255, 255, 255];
    while (stack.length) { const c = stack.pop(); base = [0, 1, 2].map(i => c[i] * c[3] + base[i] * (1 - c[3])); } return base; };
  for (const e of document.querySelectorAll((root || 'body') + ' *')) {
    if (!vis(e) || e.closest('svg')) continue;
    const r = e.getBoundingClientRect();
    if (r.right > W + 1 || r.left < -1) out.push('išlenda į šoną: ' + e.tagName + '.' + e.className + ' ' + Math.round(r.right) + '>' + W);
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (own && !e.disabled && !e.closest(':disabled')) {
      const s = getComputedStyle(e), fsz = parseFloat(s.fontSize);
      if (fsz < 14) out.push('šriftas ' + fsz + 'px: ' + e.textContent.trim().slice(0, 40));
      const fg = rgb(s.color), bg = bgOf(e), a = lum(fg), b = lum(bg), con = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      if (con < 4.5) out.push('kontrastas ' + con.toFixed(2) + ': ' + e.textContent.trim().slice(0, 40));
    }
    if (e.matches('button, input, textarea, select, summary, a.sr-link, a.sr-card, a.area, a.logo, .sr-nav a, .nav a, a.sr-back, .sr-help a')) {
      const t = e.matches('input[type=checkbox]') ? e.closest('label') || e : e, q = t.getBoundingClientRect();
      if (Math.min(q.width, q.height) < 28) out.push('mažas lietimo plotas ' + Math.round(q.width) + '×' + Math.round(q.height) + ': ' + e.tagName + ' ' + (e.textContent || e.type || '').slice(0, 30));
    }
  }
  if (document.documentElement.scrollWidth > W + 1) out.push('šoninis slinkimas ' + document.documentElement.scrollWidth);
  return [...new Set(out)].slice(0, 6);
};
