/* A small set of tools that draw like a hand holding chalk. */
window.chalk = (() => {
  let seed = 7;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const j = a => (rnd() - .5) * 2 * a, f = n => n.toFixed(1);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const svg = (tag, at = {}, text) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) n.setAttribute(k, at[k]); if (text != null) n.textContent = text; return n; };
  // one stroke from a to b, a little unsteady
  const stroke = (x1, y1, x2, y2, a = 1.2) => {
    const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(L / 130)), nx = -(y2 - y1) / (L || 1), ny = (x2 - x1) / (L || 1);
    let d = `M${f(x1 + j(a * .6))} ${f(y1 + j(a * .6))}`;
    for (let i = 1; i <= n; i++) { const t = i / n, m = (i - .5) / n, k = j(a), e = i === n ? j(a * .6) : j(a * .5);
      d += `Q${f(x1 + (x2 - x1) * m + nx * k)} ${f(y1 + (y2 - y1) * m + ny * k)} ${f(x1 + (x2 - x1) * t + nx * e)} ${f(y1 + (y2 - y1) * t + ny * e)}`; }
    return d;
  };
  const path = (d, cls = 'w', w = 2.6, more = {}) => svg('path', {d, class: cls, 'stroke-width': w, ...more});
  const box = (x, y, w, h, a = 1.3) => stroke(x - 1, y, x + w + 1, y, a) + stroke(x + w, y - 1, x + w, y + h + 1, a) + stroke(x + w + 1, y + h, x - 1, y + h, a) + stroke(x, y + h + 1, x, y - 1, a);
  // slanted shading that fills a box
  const shade = (x, y, w, h, gap = 6) => { let d = ''; for (let s = gap * .6; s < w + h; s += gap + j(.8)) { const x1 = x + Math.min(s, w), y1 = y + Math.max(0, s - w), x2 = x + Math.max(0, s - h), y2 = y + Math.min(s, h); d += stroke(x1, y1, x2, y2, .7); } return d; };
  const ring = (cx, cy, rx, ry, over = .35) => { const n = 14, a0 = -1.9, pts = []; for (let i = 0; i <= n + 2; i++) { const t = a0 + (i / n) * Math.PI * 2, k = 1 + j(.025) + (i > n ? over * .12 : 0); pts.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]); }
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`; for (let i = 1; i < pts.length - 1; i++) d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f((pts[i][0] + pts[i + 1][0]) / 2)} ${f((pts[i][1] + pts[i + 1][1]) / 2)}`; return d; };
  // counting strokes: four upright, the fifth across
  const tally = (n, room, h = 21) => {
    const s = svg('svg', {height: h + 4, width: room, class: 'chalky fine', 'aria-hidden': 'true'}); if (!n) return s;
    const groups = Math.ceil(n / 5), g = Math.min(43, room / Math.max(groups, 1)), step = g * .175; let d = '';
    for (let i = 0; i < n; i++) { const x = Math.floor(i / 5) * g + g * .16, k = i % 5; d += k < 4 ? stroke(x + k * step + 1, 3, x + k * step - .5, h, 1.1) : stroke(x - g * .11, h - 3.5, x + 3 * step + g * .13, 6, 1.1); }
    s.append(path(d, 'w', Math.min(2.7, Math.max(1.35, g * .068)))); return s;
  };
  const start = n => { seed = n; };
  return {el, svg, stroke, path, box, shade, ring, tally, start, j};
})();
