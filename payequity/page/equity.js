// The same steps as equity.py, so the page can answer as the slider moves. A test holds the two together.
export function split(jobs, share) {
  const women = jobs.filter((j) => j.women >= share * j.people - 1e-9);
  const men = jobs.filter((j) => j.people - j.women >= share * j.people - 1e-9);
  return [women, men];
}
export function line(points) {
  const n = points.length, mx = points.reduce((a, p) => a + p[0], 0) / n, my = points.reduce((a, p) => a + p[1], 0) / n;
  const slope = points.reduce((a, [x, y]) => a + (x - mx) * (y - my), 0) / points.reduce((a, [x]) => a + (x - mx) ** 2, 0);
  return [my - slope * mx, slope];
}
export function equalLine(women, men) {
  const menLine = line(men.map((j) => [j.score, j.pay])), womenLine = line(women.map((j) => [j.score, j.pay]));
  const target = women.map((j) => menLine[0] + menLine[1] * j.score), gap = women.map((j, i) => target[i] - j.pay), owed = gap.map((g) => Math.max(g, 0));
  const sum = (f) => women.reduce((a, j, i) => a + f(j, i), 0);
  const a = sum((_, i) => owed[i]), b = sum((_, i) => owed[i] / target[i]), c = sum((j, i) => j.score * owed[i]), d = sum((j, i) => (j.score * owed[i]) / target[i]);
  const need = sum((_, i) => gap[i]), needX = sum((j, i) => j.score * gap[i]), det = a * d - b * c;
  const u = (need * d - b * needX) / det, v = (a * needX - c * need) / det;
  return { menLine, womenLine, raises: women.map((_, i) => (owed[i] > 0 ? (u + v / target[i]) * owed[i] : 0)) };
}
