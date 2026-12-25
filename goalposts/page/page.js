
const $ = (id) => document.getElementById(id), NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = () => innerWidth < 780;
const put = (p, tag, a = {}, t) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; p.append(e); return e; };
const cash = (v, unit = ' million') => `$${Math.abs(Math.round(v)).toLocaleString('en-CA')}${unit}`, side = (v) => (Math.abs(v) < 0.5 ? 'right on plan' : `${cash(v)} ${v > 0 ? 'over' : 'under'}`);
const FULL = { July: 'July', August: 'Aug', September: 'Sept', October: 'Oct', November: 'Nov', December: 'Dec', January: 'Jan', February: 'Feb', March: 'March', April: 'April', May: 'May' };

function goal(g, w, h, depth) { // A goal seen a little from the side, with a net you can see through.
  for (let i = 0; i <= 9; i++) { const x = (i / 9) * w; put(g, 'path', { d: `M${x} 0L${x * 0.86 + w * 0.07 + depth} ${h * 0.2}V${h * 0.93}`, stroke: '#ffffff', 'stroke-opacity': 0.45, 'stroke-width': 1.6, fill: 'none' }); }
  for (let i = 0; i <= 6; i++) { const y = h * 0.2 + (i / 6) * h * 0.73; put(g, 'path', { d: `M${w * 0.07 + depth} ${y}H${w * 0.93 + depth}`, stroke: '#ffffff', 'stroke-opacity': 0.45, 'stroke-width': 1.6 }); }
  put(g, 'path', { d: `M0 ${h}V0H${w}V${h}`, fill: 'none', stroke: '#fff', 'stroke-width': 13, 'stroke-linejoin': 'round' });
}
function ball(p, x, y, r) { const g = put(p, 'g', { transform: `translate(${x} ${y})` }); put(g, 'ellipse', { cx: r * 0.35, cy: r * 0.95, rx: r * 1.05, ry: r * 0.28, fill: '#0004' }); const b = put(g, 'g'); put(b, 'circle', { r, fill: '#fff', stroke: '#10231a', 'stroke-width': r * 0.09 }); const five = (cx, cy, s, a) => Array.from({ length: 5 }, (_, i) => { const t = a + (i * Math.PI * 2) / 5; return `${cx + Math.sin(t) * s},${cy - Math.cos(t) * s}`; }).join(' '); put(b, 'polygon', { points: five(0, 0, r * 0.38, 0), fill: '#10231a' }); for (let i = 0; i < 5; i++) { const t = (i * Math.PI * 2) / 5, cx = Math.sin(t) * r, cy = -Math.cos(t) * r; put(b, 'path', { d: `M${cx * 0.38} ${cy * 0.38}L${cx * 0.72} ${cy * 0.72}`, stroke: '#10231a', 'stroke-width': r * 0.08 }); put(b, 'circle', { cx: cx * 0.8, cy: cy * 0.8, r: r * 0.15, fill: '#10231a' }); } return [g, b]; }
{ const s = $('posts'); put(s, 'path', { d: 'M-600 292H700', stroke: '#fff', 'stroke-width': 9 }); const ghost = put(s, 'g', { transform: 'translate(24 52)', opacity: 0.35 }); put(ghost, 'path', { d: 'M0 240V0H380V240', fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-dasharray': '4 16', 'stroke-linecap': 'round' }); const net = put(put(s, 'g', { transform: 'translate(104 52)' }), 'g', { class: 'net' }); goal(net, 380, 240, 34); ball(s, 60, 252, 34); }

let at = 0, calls = 0, right = 0, run = 0, now, order = DATA.game.map((_, i) => i);
{ const first = DATA.game.findIndex((g) => g.name === 'Police' && g.year === 2024), a = order.filter((i) => i !== first), v = (i) => comeback(DATA.game[i].rows).verdict; const m = a.filter((i) => v(i) === 'moved'), s = a.filter((i) => v(i) === 'slowed'); order = [first]; while (m.length || s.length) { const pick = s.length && (order.length % 3 === 1 || !m.length) ? s : m; order.push(pick.splice((order.length * 5) % pick.length, 1)[0]); } }

/** Draws the season at a moment between two months, so the ball and the posts can slide. */
function draw(t) {
  const { steps } = now.r, i = Math.floor(t), f = t - i, a = steps[i], b = steps[Math.min(steps.length - 1, i + 1)], mix = (k) => k(a) + (k(b) - k(a)) * f, spent = mix((s) => s.really), posts = mix((s) => s.plan - s.first);
  const svg = $('pitch'), sm = small(), w = sm ? 560 : 1090, h = sm ? 330 : 330; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.replaceChildren();
  const all = steps.slice(3).flatMap((s) => [s.really, s.plan - s.first]), lo = Math.min(0, ...all), hi = Math.max(0, ...all), pad = sm ? 95 : 130, X = (v) => pad + ((v - lo) / (hi - lo || 1)) * (w - 2 * pad), base = 236;
  put(svg, 'path', { d: `M-400 ${base}H${w + 400}`, stroke: '#fff', 'stroke-width': 6 });
  put(svg, 'path', { d: `M${X(0)} 70V${base}`, stroke: '#fff', 'stroke-width': 6, 'stroke-dasharray': '3 14', 'stroke-linecap': 'round' });
  const g = put(svg, 'g', { transform: `translate(${X(posts)} 88)` }); put(g, 'path', { d: `M0 ${base - 88}V0`, stroke: '#fff', 'stroke-width': 13, 'stroke-linecap': 'round' }); for (let k = 0; k < 6; k++) put(g, 'path', { d: `M0 ${k * 24}L46 ${26 + k * 24}`, stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 2 }); for (let k = 1; k < 5; k++) put(g, 'path', { d: `M${k * 11.5} ${k * 6.5}V${base - 88}`, stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 2 }); put(g, 'path', { d: `M0 0L46 26V${base - 88}`, fill: 'none', stroke: '#fff', 'stroke-width': 5 });
  const [, roll] = ball(svg, X(spent), base - 26, 24); roll.setAttribute('transform', `rotate(${X(spent) * 2.4})`);
  const anchor = (x) => (x < 120 ? 'start' : x > w - 120 ? 'end' : 'middle'), moved = Math.abs(posts) > 3, fs = sm ? 21 : 21;
  put(svg, 'text', { x: X(0), y: moved ? 32 : 56, 'text-anchor': anchor(X(0)), 'font-size': fs, fill: '#fff' }, moved ? 'the plan as it stood' : 'the plan'); if (moved) put(svg, 'text', { x: X(posts), y: 66, 'text-anchor': anchor(X(posts)), 'font-size': fs, fill: '#ffd60a' }, `the plan now, ${cash(posts, 'M')} ${posts > 0 ? 'more' : 'less'}`);
  put(svg, 'text', { x: X(spent), y: base + 40, 'text-anchor': anchor(X(spent)), 'font-size': fs, fill: '#fff' }, `spent ${cash(a.spent + (b.spent - a.spent) * f, 'M')}`);
  const m = f > 0.5 ? b : a; $('month').textContent = `by the end of ${m.label}`; $('score').textContent = Math.abs(m.over) < 1 ? 'on plan' : `${cash(m.over, 'M')} ${m.over > 0 ? 'over' : 'under'}`;
}
function start() {
  cancelAnimationFrame(run); const g = DATA.game[order[at]]; now = { ...g, r: review(g.rows, 3), c: comeback(g.rows) }; $('team').textContent = g.name; $('when').textContent = `${g.year - 1} to ${g.year}`; $('say').textContent = `${Math.round(now.c.share * 100)}% over plan with seven months to go. It finishes ${side(now.c.over)}. What happened?`;
  for (const k of ['slowed', 'moved']) { $(k).disabled = false; $(k).classList.remove('right'); } $('next').hidden = true; draw(3);
}
function call(k) {
  const c = now.c; calls++; if (k === c.verdict) right++; for (const b of ['slowed', 'moved']) { $(b).disabled = true; $(b).classList.toggle('right', b === c.verdict); } $('tally').textContent = `${right}/${calls}`;
  const say = $('say'), b = document.createElement('b'); b.textContent = k === c.verdict ? 'Good call! ' : 'Wrong call! ';
  const part = c.verdict === 'moved' ? `The plan for months already over ${c.moved > 0 ? 'grew' : 'shrank'} by ${cash(c.moved)}. ${c.slowed > 3 ? `Spending slowed by only ${cash(c.slowed)}` : c.slowed < -3 ? `Spending got ${cash(c.slowed)} further ahead` : 'Spending didn’t slow at all'}. Against the plan as it stood, it finished ${side(c.really)}.` : `Spending really did slow, by ${cash(c.slowed)} against the plan. ${Math.abs(c.moved) < 4 ? 'The plan barely moved.' : c.moved > 0 ? `The plan grew too, but only by ${cash(c.moved)}.` : `The plan even shrank by ${cash(c.moved)}.`}`;
  const done = () => { draw(10); say.replaceChildren(b, part); $('next').hidden = false; $('next').focus({ preventScroll: true, focusVisible: false }); };
  if (calm) return done(); let t0 = 0; const step = (t) => { t0 ||= t; const p = 3 + ((t - t0) / 3600) * 7; if (p >= 10) return done(); draw(p); run = requestAnimationFrame(step); }; say.textContent = 'Rolling the tape…'; run = requestAnimationFrame(step);
}
$('slowed').onclick = () => call('slowed'); $('moved').onclick = () => call('moved'); $('next').onclick = () => { at = (at + 1) % order.length; start(); };

function league() {
  const most = Math.max(...DATA.table.flatMap((t) => [Math.abs(t.over), Math.abs(t.really)])), w = small() ? 540 : 860, X = (v) => w / 2 + (v / most) * (w / 2 - 106);
  $('league').replaceChildren(...DATA.table.map((t) => { const row = document.createElement('div'), name = document.createElement('b'), svg = document.createElementNS(NS, 'svg'); row.className = 'team'; name.textContent = t.name; svg.setAttribute('viewBox', `0 0 ${w} 54`); put(svg, 'path', { d: `M${w / 2} 0V54`, stroke: '#10231a', 'stroke-width': 3 }); [['over', 3, '#1f8a3b'], ['really', 28, '#e01e37']].forEach(([k, y, c]) => { const v = t[k]; put(svg, 'rect', { x: Math.min(X(0), X(v)), y, width: Math.max(2, Math.abs(X(v) - X(0))), height: 22, fill: c }); put(svg, 'text', { x: X(v) + (v < 0 ? -8 : 8), y: y + 18, 'text-anchor': v < 0 ? 'end' : 'start', 'font-size': 19, fill: '#10231a' }, `${v < 0 ? '−' : '+'}${cash(v, 'M')}`); }); row.append(name, svg); return row; }));
}
function windows() { const svg = $('windows'), s = small(), w = s ? 560 : 1090, h = 330, most = Math.max(...DATA.when.map((m) => m[1])), step = w / DATA.when.length; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.replaceChildren(); put(svg, 'path', { d: `M0 ${h - 44}H${w}`, stroke: '#10231a', 'stroke-width': 4 }); DATA.when.forEach(([m, v], i) => { const tall = (v / most) * (h - 100), x = i * step; if (v) { put(svg, 'rect', { x: x + step * 0.1, y: h - 44 - tall, width: step * 0.8, height: tall, fill: '#e01e37' }); put(svg, 'text', { x: x + step / 2, y: h - 54 - tall, 'text-anchor': 'middle', 'font-size': s ? 17 : 22, fill: '#10231a' }, `$${(v / 1000).toFixed(1)}B`); } put(svg, 'text', { x: x + step / 2, y: h - 15, 'text-anchor': 'middle', 'font-size': s ? 17 : 20, fill: '#10231a' }, s ? FULL[m].slice(0, 3) : FULL[m]); }); }

let checked = null;
const plainly = (v) => (Math.abs(v) < 0.005 ? 'on plan' : `${Math.abs(v).toLocaleString('en-CA', { maximumFractionDigits: 2 })} ${v > 0 ? 'over' : 'under'}`);
function mine() {
  const rows = read($('mine').value), list = $('moves'); list.replaceChildren(); checked = null; const add = (t) => { const li = document.createElement('li'); li.textContent = t; list.append(li); }; $('save').disabled = !rows;
  if (!rows) { $('shown').textContent = $('real').textContent = '?'; add('I need at least two rows with a month and three numbers.'); return; }
  checked = review(rows, Math.max(...rows.map((r) => Math.abs(r.plan))) * 0.0006); $('shown').textContent = plainly(checked.over); $('shown').className = `big ${checked.over > 0 ? 'bad' : ''}`; $('real').textContent = plainly(checked.really); $('real').className = `big ${checked.really > 0 ? 'bad' : ''}`;
  for (const m of checked.moves) add(`In ${m.label} the plan for earlier months ${m.moved > 0 ? 'went up' : 'went down'} by ${Math.abs(m.moved).toLocaleString('en-CA', { maximumFractionDigits: 2 })}.`); if (!checked.moves.length) add('Nobody touched the plan for earlier months.');
}
$('mine').oninput = mine; $('save').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv(checked)], { type: 'text/csv' })); a.download = 'plan-check.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
let was = small(); addEventListener('resize', () => { if (small() !== was) { was = small(); league(); windows(); start(); } });
start(); league(); windows(); mine();
