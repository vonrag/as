import {project, LL} from './geo';
import {W} from './theme';
// Перелёт камеры: чем дальше цель, тем сильнее камера отъезжает по пути (van Wijk & Nuij). Скорость на экране получается ровной.
const RHO = 1.5, VIEW = W * 0.8 / (W / 1000);     // ширина «окна» в единицах карты при z = 1
export type Pt = {at: LL; z: number};
export function fly(a: Pt, b: Pt) {
  const p0 = project(a.at[0], a.at[1]), p1 = project(b.at[0], b.at[1]), w0 = VIEW / a.z, w1 = VIEW / b.z, dx = p1[0] - p0[0], dy = p1[1] - p0[1], d2 = dx * dx + dy * dy, r2 = RHO * RHO;
  if (d2 < 1e-9 * w0 * w0 || d2 < 1e-12) { const S = Math.abs(Math.log(w1 / w0)) / RHO; return {S, at: (u: number) => ({cx: p0[0] + dx * u, cy: p0[1] + dy * u, lz: Math.log(a.z) + Math.log(b.z / a.z) * u})}; }
  const d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d2) / (2 * w0 * r2 * d1), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d2) / (2 * w1 * r2 * d1), r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (r1 - r0) / RHO, c0 = Math.cosh(r0), s0 = Math.sinh(r0);
  return {S, at: (v: number) => { const s = v * S, u = v >= 1 ? 1 : w0 / (r2 * d1) * (c0 * Math.tanh(RHO * s + r0) - s0) , w = w0 * c0 / Math.cosh(RHO * s + r0); return {cx: p0[0] + dx * u, cy: p0[1] + dy * u, lz: Math.log(VIEW / w)}; }};
}
