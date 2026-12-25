// Works out who moved the plan, and packs the page into one file: node goalposts/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { comeback, review } from './goal.js';

const here = (p) => new URL(p, import.meta.url), text = (p) => readFileSync(here(p), 'utf8').replaceAll('\r\n', '\n').replace(/^\ufeff/, '');
const font = (n) => readFileSync(here(`fonts/${n}.woff2`)).toString('base64');
const table = (name) => { const [head, ...rows] = text(`../data/model/${name}.csv`).trim().split('\n').map((r) => r.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, ''))); return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]]))); };
// Lines that hold reserves, adjustments and debt aren't run by anyone who could overspend.
const SKIP = new Set(['Prior Payable Adjustment', 'Capital Stabilization Reserve', 'General Reserve', 'Intra-City Expenses', 'Deposit to the Rainy Day Fund', 'Miscellaneous', 'All Other', 'Pensions', 'Debt Service']);
const NICE = { "Admin. for Children's Services": 'Children’s Services', 'Housing Preservation and Dev.': 'Housing', 'Health and Mental Hygiene': 'Health', 'Citywide Administrative Services': 'City Administration', 'Parks and Recreation': 'Parks', 'Health + Hospitals': 'Hospitals', 'City University': 'City University', 'Homeless Services': 'Homeless Services' };
const MONTHS = ['July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March', 'April', 'May'];

/** Every department and year with all eleven months published. */
export function seasons() {
  const names = Object.fromEntries(table('DimAgency').map((a) => [a.AgencyKey, a.Agency])), year = Object.fromEntries(table('DimPeriod').map((p) => [p.Period, Number(p.FiscalYear)])), month = new Map(table('FactMonthly').map((r) => [r.Period + r.AgencyKey, r])), out = new Map();
  for (const r of table('FactYTD')) {
    const name = names[r.AgencyKey]; if (SKIP.has(name)) continue;
    const key = `${name}|${year[r.Period]}`, at = (Number(r.Period.slice(5)) + 5) % 12; if (!out.has(key)) out.set(key, { name: NICE[name] ?? name, year: year[r.Period], rows: [] });
    out.get(key).rows[at] = { label: MONTHS[at], spent: Number(r.Actual), plan: Number(r.Plan), month: Number(month.get(r.Period + r.AgencyKey).Plan) };
  }
  return [...out.values()].filter((s) => s.rows.filter(Boolean).length === 11).sort((a, b) => a.name.localeCompare(b.name) || a.year - b.year);
}

export function results(all = seasons()) {
  const table = new Map(), when = MONTHS.map(() => 0);
  for (const s of all) {
    const r = review(s.rows, 3), t = table.get(s.name) ?? { name: s.name, spent: 0, over: 0, really: 0 };
    t.spent += s.rows.at(-1).spent; t.over += r.over; t.really += r.really; table.set(s.name, t); r.steps.forEach((x, i) => { when[i] += Math.abs(x.moved); });
  }
  const cases = all.map((s) => ({ ...s, ...comeback(s.rows) })).filter((s) => s.share > 0.05), fine = cases.filter((s) => s.over / s.plan < 0.01);
  return {
    years: [Math.min(...all.map((s) => s.year)), Math.max(...all.map((s) => s.year))], seasons: all.length, table: [...table.values()].sort((a, b) => b.really - b.over - (a.really - a.over)), when: MONTHS.map((m, i) => [m, when[i]]),
    hot: cases.length, fine: fine.length, stillOver: fine.filter((s) => s.really / s.first > 0.01).length,
    game: cases.filter((s) => s.over / s.plan < 0.02 && Math.abs(s.moved - s.slowed) > 0.25 * s.start).map((s) => ({ name: s.name, year: s.year, rows: s.rows })),
  };
}

export function page() {
  const r = results(), police = seasons().find((s) => s.name === 'Police' && s.year === 2024), sum = (k) => r.table.reduce((a, t) => a + t[k], 0), fire = r.table.find((t) => t.name === 'Fire'), n = (x) => Math.round(x).toLocaleString('en-CA');
  const put = {
    TITLE: font('title'), TEXT: font('text600'), BOLD: font('text700'), CODE: (text('goal.js') + text('page/page.js')).replaceAll('export ', ''), DATA: JSON.stringify(r), SAMPLE: ['month,spent so far,plan so far,plan for the month', ...police.rows.map((x) => [x.label, x.spent, x.plan, x.month].join(','))].join('\n'),
    HOT: r.hot, FINE: r.fine, STILL: r.stillOver, FIREOVER: n(fire.over), FIREREAL: n(fire.really), FIRE: String(r.table.length), TOTAL: n(sum('really') - sum('over')),
  };
  return text('page/source.html').replace(/@@([A-Z]+)@@/g, (_, k) => { if (!(k in put)) throw new Error(k); return put[k]; });
}

if (process.argv[1]?.endsWith('build.mjs')) { writeFileSync(here('index.html'), page()); const { game, ...rest } = results(); writeFileSync(here('results.json'), JSON.stringify(rest, null, 1) + '\n'); console.log(rest, game.map((g) => `${g.name} ${g.year} ${comeback(g.rows).verdict} ${JSON.stringify({ ...comeback(g.rows) })}`)); }
