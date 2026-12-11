import pts from './warp.json';
const P = pts as [number, number][];
/** Время реального голоса (с) -> время исходной сетки таймингов. */
export const oldT = (t: number): number => {
  if (t <= 0) return t;
  const L = P[P.length - 1];
  if (t >= L[0]) return L[1] + (t - L[0]);
  let lo = 0, hi = P.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][0] <= t) lo = m; else hi = m; }
  const [a, b] = P[lo], [c, d] = P[hi];
  return b + (d - b) * (t - a) / (c - a);
};
