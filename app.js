(() => {
const M = window.MARKS, C = window.chalk, {el, svg, stroke, path, box, shade, ring} = C, $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const redraws = []; const onWidth = fn => { redraws.push(fn); fn(); };
let lastW = innerWidth; addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; redraws.forEach(f => f()); } });

/* chalk lines between parts of the board, and round the corner box */
onWidth(() => document.querySelectorAll('[data-line]').forEach((n, i) => { C.start(40 + i); const w = n.clientWidth, s = svg('svg', {width: w, height: 14, class: 'chalky', 'aria-hidden': 'true'}); s.append(path(stroke(0, 7, w, 7, 2.6), 'w', 3, {opacity: .8})); n.replaceChildren(s); }));
onWidth(() => document.querySelectorAll('[data-divide]').forEach(n => { n.replaceChildren(); const h = n.clientHeight; if (!h) return; C.start(9); const s = svg('svg', {width: 14, height: h, class: 'chalky', 'aria-hidden': 'true'}); s.append(path(stroke(7, 0, 7, h, 2.4), 'w', 3, {opacity: .8})); n.append(s); }));
const corner = document.querySelector('.corner');
onWidth(() => { corner.querySelector('svg')?.remove(); C.start(3); const w = corner.clientWidth, h = corner.clientHeight, s = svg('svg', {class: 'chalky', 'aria-hidden': 'true'}); s.append(path(stroke(2, -4, 2, h, 2) + stroke(0, h - 1, w + 6, h - 2, 2), 'w', 3)); corner.append(s); });

/* ---- the marks graph ---- */
const labels = ['Under 30', ...Array.from({length: 11}, (_, i) => String(30 + i))];
let branch = 'All', turn = 0;
function graph(host, name) {   // one chalk column for each final mark
  const v = M.spread[name], W = host.clientWidth, small = W < 620, H = small ? 330 : Math.max(300, Math.min(390, innerHeight - 440)), L = 12, B = 58, top = 34, max = Math.max(...v), cw = (W - L - (small ? 10 : 24)) / v.length;
  const s = svg('svg', {width: W, height: H, 'aria-hidden': 'true'}), y0 = H - B, size = small ? 'font-size:14.5px;' : ''; C.start(100);
  v.forEach((n, i) => { const hi = i >= 6 && i <= 9, few = n === null, bw = cw * (small ? .74 : .72), x = L + (small ? 4 : 9) + i * cw, h = few ? 9 : Math.max(5, n / max * (y0 - top)), y = y0 - h, c = hi ? 'y' : 'w', mid = x + bw / 2;
    if (few) s.append(path(box(x, y, bw, h), 'w', 1.8, {opacity: .5, 'stroke-dasharray': '4 5'}));
    else s.append(path(shade(x, y, bw, h, small ? 6 : 7.5), c, small ? 2.1 : 2.8, {opacity: hi ? .95 : .55}), path(box(x, y, bw, h), c, small ? 2.2 : 2.9));
    s.append(svg('text', {x: mid, y: y - 8, 'text-anchor': 'middle', style: size + (few ? 'fill:var(--dim)' : 'font-weight:700;' + (hi ? 'fill:var(--yellow)' : ''))}, few ? '<5' : n));
    s.append(svg('text', {x: mid, y: y0 + 25, 'text-anchor': 'middle', style: size + (hi ? 'fill:var(--yellow);font-weight:700' : '')}, small && !i ? '<30' : labels[i])); });
  s.append(path(stroke(L, y0 + 4, L, 6, 2) + `M${L - 6} 16L${L} 5L${L + 6} 16` + stroke(L - 4, y0, W - 4, y0, 2) + `M${W - 13} ${y0 - 6}L${W - 4} ${y0}L${W - 13} ${y0 + 6}`, 'w', 3), svg('text', {x: W / 2, y: H - 5, 'text-anchor': 'middle', style: 'fill:var(--dim)'}, 'Final mark out of 40'));
  host.replaceChildren(s);
}
function write() {
  const v = M.spread[branch], p = $('says'), t = $('graph-table'); graph($('graph'), branch); p.replaceChildren();
  if (branch === 'All') p.append(el('b', '', 'All 13 branches'), `: ${M.headline.complete.toLocaleString('en-IN')} students, average ${M.headline.avg40} out of 40.`);
  else { const r = M.branches.find(r => r.code === branch); p.append(el('b', '', r.branch), `: ${r.students - r.missing} students, average ${r.avg40.toFixed(1)} out of 40.`); }
  $('few').textContent = v.includes(null) ? '<5 means fewer than five students, or none. Small numbers are hidden so nobody can be picked out.' : 'The number on each column is how many students got that mark.';
  t.replaceChildren(...v.map((n, i) => { const r = el('tr'), h = el('th', '', labels[i]); h.scope = 'row'; r.append(h, el('td', '', n === null ? 'fewer than 5' : n)); return r; }));
}
const wipe = (from, to, ms, ease) => { const s = $('graph').firstChild; return s ? s.animate({clipPath: [from, to]}, {duration: ms, easing: ease, fill: 'forwards'}).finished.catch(() => {}) : Promise.resolve(); };
async function rub() {
  const me = ++turn; if (calm || !document.body.animate) return write();
  const d = $('duster'), w = $('graph').clientWidth;
  d.getAnimations().forEach(a => a.cancel());
  d.animate({transform: [0, .25, .5, .75, 1].map((t, i) => `translate(${w * t - 40}px,${i % 2 ? -60 : 60}px) rotate(${i % 2 ? 5 : -5}deg)`), opacity: [1, 1, 1, 1, 0]}, {duration: 540, easing: 'linear'});
  await wipe('inset(-6px 0 -6px 0)', 'inset(-6px 0 -6px 100%)', 500, 'linear'); if (me !== turn) return;
  write(); await wipe('inset(100% 0 0 0)', 'inset(-6px 0 0 0)', 700, 'cubic-bezier(.2,.7,.2,1)');
}
{
  const add = (code, name, on) => { const l = el('label'), i = el('input'), s = svg('svg', {viewBox: '0 0 60 46', preserveAspectRatio: 'none', 'aria-hidden': 'true'});
    i.type = 'radio'; i.name = 'branch'; i.value = code; i.checked = on; i.setAttribute('aria-label', name); l.title = name;
    s.append(path(ring(30, 23, 27, 19), 'y', 2.6)); i.addEventListener('change', () => { branch = code; rub(); }); l.append(i, el('span', '', code), s); $('pick').append(l); };
  C.start(21); add('All', 'All branches', true); M.branches.forEach(b => add(b.code, b.branch, false));
}
onWidth(write);
const opening = () => { if (!calm && document.body.animate) wipe('inset(100% 0 0 0)', 'inset(-6px 0 0 0)', 1000, 'cubic-bezier(.2,.7,.2,1)'); };

/* ---- pies ---- */
document.querySelectorAll('[data-pie]').forEach((n, i) => {
  const v = +n.dataset.pie / 100, s = svg('svg', {viewBox: '0 0 200 200', role: 'img', 'aria-label': `${n.dataset.pie} out of 100`, class: 'chalky'}), R = 90, a = v * Math.PI * 2, id = 'pie' + i;
  const ex = 100 + R * Math.sin(a), ey = 100 - R * Math.cos(a), clip = svg('clipPath', {id}); C.start(60 + i);
  clip.append(svg('path', {d: `M100 100L100 ${100 - R}A${R} ${R} 0 ${v > .5 ? 1 : 0} 1 ${ex} ${ey}Z`}));
  const g = svg('g', {'clip-path': `url(#${id})`}); g.append(path(shade(6, 6, 188, 188, 7), i ? 'w' : 'y', 3.6));
  s.append(clip, g, path(ring(100, 100, R, R, .2), 'w', 3.2), path(stroke(100, 100, 100, 100 - R, 1.4) + stroke(100, 100, ex, ey, 1.4), 'w', 3)); n.append(s);
});

/* ---- five friends holding hands, one column of marks each ---- */
{
  const T = M.example, five = ['A', 'B', 'C', 'D', 'E'], t = $('same'), cg = el('colgroup'), hd = el('thead'), tb = el('tbody'), ft = el('tfoot'), r1 = el('tr'), r2 = el('tr');
  t.append(el('caption', 'sr', 'A made-up example: ten marks for five students, all the same.')); for (let i = 0; i < 6; i++) cg.append(el('col'));
  r1.append(el('td')); const lead = el('th'); lead.append(el('span', 'sr', 'Part')); r2.append(lead);
  five.forEach((b, i) => {
    const d = el('td'), s = svg('svg', {viewBox: '0 0 70 112', 'aria-hidden': 'true', class: 'chalky'}); C.start(80 + i);
    s.append(path(ring(35, 20, 13, 14, .1) + stroke(35, 34, 35, 74, 1.6) + stroke(35, 74, 22, 108, 1.4) + stroke(35, 74, 48, 108, 1.4) + (i ? stroke(35, 46, -1, 62, 1.6) : stroke(35, 46, 12, 28, 1.4)) + (i < 4 ? stroke(35, 46, 71, 62, 1.6) : stroke(35, 46, 58, 28, 1.4)) + `M29 24Q35 30 41 24M30 17v1.5M40 17v1.5`, 'w', 2.8));
    d.append(s); r1.append(d); const h = el('th', '', b); h.scope = 'col'; r2.append(h);
  });
  M.parts.forEach((p, k) => { const r = el('tr'), h = el('th', '', p.part); h.scope = 'row'; r.append(h, ...five.map(() => el('td', '', T.marks[k]))); tb.append(r); });
  const fr = el('tr'), fh = el('th', '', 'Total out of 140'); fh.scope = 'row'; fr.append(fh, ...five.map(() => el('td', '', T.total))); ft.append(fr);
  hd.append(r1, r2); t.append(cg, hd, tb, ft);
}

/* ---- group sizes, on proper axes ---- */
onWidth(() => {
  const n = $('sizes'), W = n.clientWidth, H = 300, L = 14, B = 52, top = 26, S = M.sets, s = svg('svg', {width: W, height: H, role: 'img', 'aria-label': 'Students by size of matching group: ' + S.map(x => `${x.size} people, ${x.students}`).join('; ')}); C.start(120);
  const cw = (W - L - 22) / S.length, max = Math.max(...S.map(x => x.students)), g = svg('g', {class: 'chalky'}); 
  S.forEach((x, i) => { const hi = x.size === '4' || x.size === '5', h = x.students / max * (H - B - top - 12), bx = L + 10 + i * cw, bw = cw * .72, y = H - B - h, c = hi ? 'y' : 'w';
    s.append(path(shade(bx, y, bw, h, 7), c, 2.6, {opacity: hi ? .95 : .55}), path(box(bx, y, bw, h), c, 2.8));
    s.append(svg('text', {x: bx + bw / 2, y: y - 8, 'text-anchor': 'middle', 'font-weight': 700, style: hi ? 'fill:var(--yellow)' : ''}, x.students), svg('text', {x: bx + bw / 2, y: H - B + 24, 'text-anchor': 'middle'}, x.size === '1' ? 'none' : x.size)); });
  const y0 = H - B, xe = W - 4; s.append(path(stroke(L, y0 + 4, L, 4, 2) + `M${L - 6} 13L${L} 3L${L + 6} 13` + stroke(L - 4, y0, xe, y0, 2) + `M${xe - 9} ${y0 - 6}L${xe} ${y0}L${xe - 9} ${y0 + 6}`, 'w', 3), svg('text', {x: W / 2, y: H - 3, 'text-anchor': 'middle', style: 'fill:var(--dim)'}, 'People with the same ten marks'));
  n.replaceChildren(s);
});

/* ---- branches on a number line ---- */
onWidth(() => {
  const n = $('branch-chart'), W = n.clientWidth, wide = W > 640, L = wide ? 268 : 46, Rm = wide ? 74 : 56, rh = 36, top = 6, H = top + rh * M.branches.length + 44, lo = 115, hi = 133, x = v => L + (v - lo) / (hi - lo) * (W - L - Rm);
  const s = svg('svg', {width: W, height: H, role: 'img', 'aria-label': 'Average total by branch: ' + M.branches.map(b => `${b.branch} ${b.avg140}`).join(', ')}); C.start(160);
  let grid = ''; for (let v = 115; v <= 130; v += 5) grid += stroke(x(v), top, x(v), H - 42, 1); s.append(path(grid, 'w', 1.4, {opacity: .28, 'stroke-dasharray': '5 8'}));
  M.branches.forEach((b, i) => { const y = top + rh * i + rh / 2, last = b.code === 'CV', a = x(b.avg140);
    s.append(svg('text', {x: 0, y: y + 7, style: last ? 'fill:var(--yellow);font-weight:700' : ''}, wide ? b.branch : b.code));
    s.append(path(stroke(x(b.q1), y, x(b.q3), y, 1.6), 'w', 7, {opacity: .5}), path(stroke(x(b.q1), y - 8, x(b.q1), y + 8, .8) + stroke(x(b.q3), y - 8, x(b.q3), y + 8, .8), 'w', 2.6), path(stroke(a - 8, y - 8, a + 8, y + 8, 1) + stroke(a + 8, y - 8, a - 8, y + 8, 1), 'y', 3.6));
    s.append(svg('text', {x: W, y: y + 7, 'text-anchor': 'end', style: 'font-weight:700' + (last ? ';fill:var(--yellow)' : '')}, b.avg140.toFixed(1))); });
  const y = H - 38; let ax = stroke(L - 6, y, W - Rm + 14, y, 1.8) + `M${W - Rm + 5} ${y - 6}L${W - Rm + 14} ${y}L${W - Rm + 5} ${y + 6}`; for (let v = 115; v <= 130; v++) ax += stroke(x(v), y - (v % 5 ? 4 : 8), x(v), y + (v % 5 ? 4 : 8), .6); s.append(path(ax, 'w', 2.6));
  for (let v = 115; v <= 130; v += 5) s.append(svg('text', {x: x(v), y: H - 6, 'text-anchor': 'middle'}, v)); n.replaceChildren(s);
});

/* ---- ten parts ---- */
{
  const t = $('parts-table'), H = M.headline, hd = el('thead'), hr = el('tr'), tb = el('tbody'), bars = [];
  ['Part', 'Average', 'Students with full marks', 'Share of the difference between students'].forEach((x, i) => { const h = el('th', i > 1 ? 'b' : '', x); h.scope = 'col'; hr.append(h); }); hd.append(hr); t.append(hd, tb);
  const top = (f, k) => new Set([...M.parts].sort((a, b) => b[f] - a[f]).slice(0, k)), A = top('full_pct', 2), B = top('spread_pct', 3), P = {'Phase I': [H.p1, 40], 'Phase II': [H.p2, 50], 'Phase III': [H.p3, 50]}; let now = '';
  const cell = (v, max, hi, l) => { const d = el('td', 'b'), w = el('div'), c = el('span'); d.dataset.l = l; w.append(c, el('span', hi ? 'top3' : '', v.toFixed(v < 10 ? 1 : 0) + '%')); d.append(w); bars.push([c, v / max, hi]); return d; };
  M.parts.forEach(p => { if (p.phase !== now) { now = p.phase; const r = el('tr', 'phase'), h = el('th', '', `${now}, out of ${P[now][1]}: students average ${Math.round(P[now][0])}%`); h.colSpan = 4; h.scope = 'rowgroup'; r.append(h); tb.append(r); }
    const r = el('tr'), h = el('th', '', p.part), a = el('td', 'avg', `${p.avg.toFixed(1)} out of ${p.out_of}`); h.scope = 'row'; a.dataset.l = 'Average'; r.append(h, a, cell(p.full_pct, 66.3, A.has(p), 'Students with full marks'), cell(p.spread_pct, 18.1, B.has(p), 'Share of the difference between students')); tb.append(r); });
  onWidth(() => { C.start(200); bars.forEach(([c, v, hi]) => { const w = Math.max(5, c.clientWidth * v - 4), s = svg('svg', {width: c.clientWidth, height: 20, 'aria-hidden': 'true'}), k = hi ? 'y' : 'w'; s.append(path(shade(2, 3, w, 14, 6), k, 2.3, {opacity: hi ? .95 : .6}), path(box(2, 3, w, 14, .9), k, 2.2)); c.style.display = 'block'; c.replaceChildren(s); }); });
}

/* ---- hands up ---- */
{
  const s = svg('svg', {viewBox: '0 0 310 150', class: 'chalky'}); C.start(280);
  const hand = (x, y, k, c, flip) => { const g = svg('g', {transform: `translate(${x} ${y}) scale(${flip ? -k : k} ${k}) rotate(${flip ? 5 : -4})`});
    g.append(path('M-14 150Q-15 95-12 47C-22 39-30 29-33 20C-34 13-26 12-22 18L-14 27Q-17 9-18-8C-18-16-9-16-8-8L-6 15Q-6 0-5-17C-5-25 4-25 4-17L4 15L8-11C9-19 18-17 17-10L13 18L19 2C22-5 30-2 28 5Q24 22 20 33C18 41 15 44 13 47Q15 95 14 150', c, 3.4 / k), path('M-7 33Q2 27 11 34M-9 41Q0 38 8 42', c, 2.2 / k, {opacity: .7})); s.append(g); };
  hand(52, 52, .95, 'w'); hand(128, 30, 1.1, 'y', true); hand(204, 58, .92, 'w'); hand(270, 40, 1, 'w', true); $('hands').append(s);
}

/* ---- pink crosses ---- */
document.querySelectorAll('.fixes div').forEach((d, i) => { C.start(240 + i); const s = svg('svg', {viewBox: '0 0 30 30', 'aria-hidden': 'true'}); s.append(path(stroke(5, 5, 26, 26, 2) + stroke(26, 4, 5, 26, 2), 'p', 4)); d.prepend(s); });

/* ---- work it out ---- */
{
  const inp = $('raw'), out = $('work'), final = r => Math.ceil(r * 2 / 7 - 1e-9);
  const show = () => {
    const t = inp.value.trim(), r = Number(t); out.replaceChildren();
    if (t === '' || !Number.isInteger(r) || r < 0 || r > 140) { out.append('Write a whole number from 0 to 140.'); return; }
    const x = r * 40 / 140, f = final(r), whole = r % 7 * 2 % 7 === 0;
    out.append(`${r} × 40 ÷ 140 = ${whole ? x : x.toFixed(2)}`, el('br'), whole ? 'No rounding needed: ' : 'Rounded up: ', el('b', '', `${f} out of 40`));
    let k = r; while (k < 140 && final(k) === f) k++;
    out.append(el('small', '', f === 40 ? 'Full marks. Any total from 137 up gets it.' : `${k - r} more ${k - r === 1 ? 'mark' : 'marks'} would make it ${f + 1}.`));
  };
  const by = d => { const r = Math.round(Number(inp.value)) || 0; inp.value = Math.max(0, Math.min(140, r + d)); show(); };
  inp.addEventListener('input', show); $('less').addEventListener('click', () => by(-1)); $('more').addEventListener('click', () => by(1)); show();
}

redraws.forEach(f => f()); opening();
document.fonts?.ready.then(() => redraws.forEach(f => f !== write && f()));

/* ---- where you are ---- */
const links = [...document.querySelectorAll('.rail a')], secs = links.map(a => document.querySelector(a.hash)); let at = -1;
const here = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = i; }); if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = secs.length - 1; if (k === at) return; at = k;
  links.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const u = links[k].closest('ul'), l = links[k]; u.scrollLeft = l.offsetLeft - u.clientWidth / 2 + l.clientWidth / 2; };
addEventListener('scroll', here, {passive: true}); here();
})();
