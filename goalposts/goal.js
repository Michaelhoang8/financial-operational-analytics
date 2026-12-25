// A plan is published every month: the plan for that month, and the plan for the year so far.
// If the year so far grows by more than the month's own plan, someone has rewritten months that are already over.

/** rows: [{ label, spent, plan, month }] in order. spent and plan are for the year so far, month is that month's own plan. */
export function review(rows, slack = 1) {
  let first = 0;
  const steps = rows.map((r, i) => {
    const moved = i ? r.plan - rows[i - 1].plan - r.month : r.plan - r.month; first += r.month;
    return { ...r, first, moved: Math.abs(moved) > slack ? moved : 0, over: r.spent - r.plan, really: r.spent - first };
  });
  const last = steps.at(-1);
  return { steps, moved: last.plan - last.first, over: last.over, really: last.really, moves: steps.filter((s) => s.moved) };
}

/** Over in October and fine by May: was that slower spending, or a bigger plan? */
export function comeback(rows, from = 3) {
  const { steps, moved, over, really } = review(rows), start = steps[from], slowed = start.really - really;
  return { start: start.really, share: start.really / start.first, moved, slowed, over, really, spent: steps.at(-1).spent, plan: steps.at(-1).plan, first: steps.at(-1).first, verdict: moved > slowed ? 'moved' : 'slowed' };
}

export function read(text) {
  const rows = text.trim().split(/\r?\n/).map((r) => r.split(r.includes('\t') ? '\t' : r.includes(';') ? ';' : ',').map((c) => c.trim())).filter((r) => r.length >= 4), number = (c) => Number(String(c).replace(/[$,\s]/g, ''));
  const good = rows.filter((r) => r.slice(1, 4).every((c) => c !== '' && Number.isFinite(number(c))));
  return good.length < 2 ? null : good.map(([label, spent, plan, month]) => ({ label, spent: number(spent), plan: number(plan), month: number(month) }));
}

export const csv = ({ steps }) => ['month,spent so far,plan so far,plan as it stood,plan moved by,over the plan shown,over the plan as it stood', ...steps.map((s) => [s.label, s.spent, s.plan, s.first, s.moved, s.over, s.really].map((v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : `"${String(v).replaceAll('"', '""')}"`)).join(','))].join('\r\n');
