(() => {
const C = window.chalk, {svg, stroke, path, box, shade} = C, $ = id => document.getElementById(id), wrap = $('poll-box');
const inputs = [...wrap.querySelectorAll('input')], note = $('poll-note'), again = $('poll-again');
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
let live = location.protocol !== 'file:', id = store.get('poll-id'), mine = null, counts = null, retry = null;
if (!/^[a-f0-9]{32}$/.test(id || '')) { id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); store.set('poll-id', id); }
const key = () => live ? 'poll-choice' : 'poll-practice', recall = () => { const c = store.get(key()); mine = c === 'yes' || c === 'no' ? c : null; };
const mark = () => inputs.forEach(i => { i.checked = i.value === mine; });
inputs.forEach((i, n) => { C.start(300 + n); const s = svg('svg', {viewBox: '0 0 52 52', 'aria-hidden': 'true'}); s.append(path(box(5, 8, 38, 38, 1.8), 'w', 3.2), path(stroke(12, 27, 22, 40, 1.4) + stroke(22, 40, 49, 2, 2.4), 'y t', 5)); i.after(s); });

function show() {
  if (!counts) return;
  const total = counts.yes + counts.no, y = total ? Math.round(100 * counts.yes / total) : 0; C.start(320);
  [['yes', y, 'y'], ['no', total ? 100 - y : 0, 'w']].forEach(([c, p, k]) => {
    const n = counts[c], cell = $('poll-' + c + '-bar'), room = cell.clientWidth - 16, s = svg('svg', {width: room, height: 34, 'aria-hidden': 'true'}), w = Math.max(6, room * n / (total || 1) - 4);
    if (n) s.append(path(shade(2, 3, w, 27, 7.5), k, 2.8, {opacity: k === 'y' ? .95 : .6}), path(box(2, 3, w, 27), k, 2.8));
    cell.replaceChildren(s); $('poll-' + c).textContent = `${n} ${n === 1 ? 'vote' : 'votes'}, ${p}%`; });
  $('poll-total').textContent = !total ? 'Nobody has voted yet. Be the first.' : `${total} ${total === 1 ? 'vote' : 'votes'} in all.`;
}
const say = t => { note.textContent = t; };
async function call(choice) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch('/api/poll', choice ? {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({id, choice}), signal: ctl.signal} : {signal: ctl.signal, cache: 'no-store'});
    if (r.status === 503) return null;
    const d = await r.json(); if (!r.ok || !Number.isInteger(d.yes) || !Number.isInteger(d.no)) throw new Error('bad answer'); return {yes: d.yes, no: d.no};
  } finally { clearTimeout(t); }
}
function practice(choice) {
  live = false; recall(); if (choice) { mine = choice; store.set(key(), choice); }
  counts = {yes: +(mine === 'yes'), no: +(mine === 'no')}; mark(); show(); say('The shared poll is not switched on yet, so this shows only your own vote on this device.');
}
async function run(choice) {
  again.hidden = true; inputs.forEach(i => { i.disabled = true; }); say(choice ? 'Saving your vote…' : 'Counting the votes…');
  try {
    const got = await call(choice);
    if (!got) practice(choice);
    else { counts = got; if (choice) { mine = choice; store.set(key(), choice); } show(); say(mine ? 'Your vote is counted. Tick the other box if you change your mind.' : 'No names are collected. Each browser gets one vote.'); }
  } catch { retry = choice; again.hidden = false; say(choice ? "Your vote wasn't saved. Check your internet and try again." : "The votes didn't load. Check your internet and try again."); }
  mark(); inputs.forEach(i => { i.disabled = false; });
}
inputs.forEach(i => i.addEventListener('change', () => live ? run(i.value) : practice(i.value)));
again.addEventListener('click', () => run(retry)); addEventListener('resize', show);
recall(); mark(); live ? run() : practice();
})();
