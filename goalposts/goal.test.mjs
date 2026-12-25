import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { comeback, csv, read, review } from './goal.js';
import { page, results, seasons } from './build.mjs';

const text = (p) => readFileSync(new URL(p, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const rows = [{ label: 'July', spent: 12, plan: 10, month: 10 }, { label: 'August', spent: 24, plan: 20, month: 10 }, { label: 'September', spent: 36, plan: 36, month: 10 }];

test('a plan that grows by more than its month has been moved', () => {
  const r = review(rows); assert.equal(r.over, 0); assert.equal(r.really, 6); assert.equal(r.moved, 6);
  assert.deepEqual(r.moves.map((m) => [m.label, m.moved]), [['September', 6]]);
});

test('rounding is not a move', () => assert.equal(review([{ label: 'a', spent: 1, plan: 10, month: 10 }, { label: 'b', spent: 2, plan: 21, month: 10 }]).moves.length, 0));

test('slower spending and a bigger plan are told apart', () => {
  const slow = [10, 20, 30, 40, 50].map((plan, i) => ({ label: String(i), spent: [14, 28, 42, 48, 50][i], plan, month: 10 })), moved = slow.map((r, i) => ({ ...r, spent: 14 * (i + 1), plan: i < 4 ? r.plan : 70 }));
  assert.equal(comeback(slow, 2).verdict, 'slowed'); assert.equal(comeback(moved, 2).verdict, 'moved');
  for (const s of seasons()) { const c = comeback(s.rows); assert.equal(c.start - c.slowed - c.moved, c.over); }
});

test('every season is whole and in order', () => {
  const all = seasons(); assert.equal(all.length, 80);
  for (const s of all) { assert.equal(s.rows.length, 11); assert.equal(s.rows[0].label, 'July'); assert.equal(s.rows[0].plan, s.rows[0].month); }
});

test('the plan for past months only changes when a new plan comes out', () => {
  const quiet = results().when.filter(([m]) => !['November', 'January', 'February', 'April'].includes(m)); assert.ok(quiet.every(([, v]) => v === 0));
});

test('the game has fair calls both ways', () => { const v = results().game.map((g) => comeback(g.rows).verdict); assert.ok(v.filter((x) => x === 'moved').length > 8 && v.filter((x) => x === 'slowed').length > 5); });

test('pasted rows are read, headings and dollar signs included', () => {
  assert.deepEqual(read('month,spent,plan,month plan\nJan,$5,4,4\nFeb,9,8,4'), [{ label: 'Jan', spent: 5, plan: 4, month: 4 }, { label: 'Feb', spent: 9, plan: 8, month: 4 }]);
  assert.equal(read('Jan\t1,200\t1,000\t1,000\nFeb\t2,000\t2,000\t1,000')[0].spent, 1200); assert.equal(read('hello'), null);
  assert.equal(csv(review(rows)).split('\r\n')[3], '"September",36,36,30,6,0,6');
});

test('the committed page is current', () => { assert.equal(text('index.html'), page()); const { game, ...rest } = results(); assert.deepEqual(JSON.parse(text('results.json')), JSON.parse(JSON.stringify(rest))); assert.ok(game.length); });
