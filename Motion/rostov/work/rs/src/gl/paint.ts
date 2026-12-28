// Что лежит на земле: маска (R — занято, G — свечение фронта, B — реки и озёра) и наклейки (стрелки, рельсы, кольца, окопы)
import {project, NEUTRAL_D, SOV41_D, LAKES, RIVERS, BIG, LOCAL, ISLES, frontPoly, CITY, LL} from '../geo';
import {frontAt, ISL, PATHS, LINES, RINGS, Path, Line} from '../data';
import {pointAt, ease, sstep} from '../MapLayer';
import {View, toG} from './view';
import {Ground, P2, parseD, bbOf, hitBB} from './ground';

const pre = (d: string) => parseD(d).map(r => ({r, bb: bbOf(r)}));
const NEU = pre(NEUTRAL_D), S41 = parseD(SOV41_D), S41B = bbOf(S41.flat()), LK_ = LAKES.map(l => ({...l, r: parseD(l.d)})), RV_ = RIVERS.map(l => ({...l, r: parseD(l.d)})), BG_ = BIG.map(l => ({...l, r: parseD(l.d)})), LC_ = LOCAL.map(l => ({...l, r: parseD(l.d)}));
const lerpIsl = (i: (typeof ISL)[number], t: number): P2[] => { const T = i.tl; let j = 0; while (j < T.length - 1 && T[j + 1].t <= t) j++; const a = T[j], b = T[Math.min(j + 1, T.length - 1)], u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))), A = ISLES[i.k][a.f], B = ISLES[i.k][b.f]; return A.map((p, q): P2 => [p[0] + (B[q][0] - p[0]) * u, p[1] + (B[q][1] - p[1]) * u]); };
export const enemyPoly = (t: number) => { const f = frontAt(t); return frontPoly(f.a, f.b, f.u); };
const GLOW: [number, string][] = [[54, 18], [42, 34], [32, 56], [23, 86], [16, 124], [10.5, 178], [6.5, 255]].map(([w, g]) => [w, `rgb(0,${g},0)`]);
export function paintMask(cv: HTMLCanvasElement, v: View, en: P2[]) {
  const c = cv.getContext('2d', {willReadFrequently: true})!, G = new Ground(c, v, cv.width, cv.height), z = v.z; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'lighten';
  const neu = NEU.filter(q => hitBB(q.bb, v)); if (neu.length && v.bb[0] < 520) { G.poly(neu.map(q => q.r), '#f00'); if (hitBB(S41B, v)) { c.globalCompositeOperation = 'darken'; G.poly(S41, '#0ff'); c.globalCompositeOperation = 'lighten'; } }
  G.poly([en], '#f00');
  const isl = ISL.filter(i => v.t >= i.on[0] && v.t <= i.on[1]).map(i => lerpIsl(i, v.t)); if (isl.length) { c.globalCompositeOperation = 'darken'; isl.forEach(r => G.poly([r], '#0ff')); c.globalCompositeOperation = 'lighten'; }
  // свечение по самой линии (без замыкающих точек за краем карты)
  G.line(en.slice(0, -3), GLOW, 1.2); isl.forEach(r => G.line([...r, r[0]], GLOW.map(([w, q]) => [w * 0.7, q] as [number, string]), 1));
  const sw = v.s, blue = '#00f';
  LK_.forEach(l => { if (l.diag * sw < 5 || !hitBB(l.bb, v)) return; G.poly(l.r, blue); });
  if (z < 15) { const w = Math.min(4.2, 1.7 + z * 0.22) * (1 - sstep(z, 10, 15)); if (w > 0.3) RV_.forEach(r => { if (r.diag * sw < 40 || !hitBB(r.bb, v)) return; r.r.forEach(q => G.line(q, [[w, blue]])); }); }
  BG_.forEach(r => { if (hitBB(r.bb, v)) r.r.forEach(q => G.line(q, [[Math.max(4.2, 0.13 * sw), blue]], 1.6)); });
  const rW = 4.0 + 2.6 * sstep(z, 5, 24); LC_.forEach(r => { if (!hitBB(r.bb, v)) return; const lo = r.main ? 1 : sstep(z, 7, 11); if (lo < 0.3) return; const w = Math.max(r.main ? Math.max(4.2, rW * r.w * sstep(z, 1.5, 6)) : rW * r.w * lo, r.real * sw * 1.12); r.r.forEach(q => G.line(q, [[w, blue]], r.main ? 1.6 : 1)); });
  c.globalCompositeOperation = 'source-over';
}
const pj = (pts: LL[]) => pts.map(p => project(p[0], p[1]) as P2);
const PJ = new Map<object, P2[]>(); const pjc = (pts: LL[]) => { let r = PJ.get(pts); if (!r) { r = pj(pts); PJ.set(pts, r); } return r; };
const lenG = (v: View, P: P2[]) => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l * v.s; };
const BR = project(CITY.bridge[0], CITY.bridge[1]);
const HALO = 'rgba(5,8,15,.62)';
function arrow(G: Ground, v: View, p: Path) {
  const pr = Math.min(1, (v.t - p.from) / p.dur); if (pr <= 0) return; const P = pjc(p.pts), q = pointAt(p.pts, ease(pr)), tot = lenG(v, P), end = tot * ease(pr), w = (p.w || 5) * 1.22, ah = p.arrow ? Math.max(24, w * 2.05) : 0, dash = p.dash ? p.dash.split(' ').map(x => parseFloat(x) * 1.25) as [number, number] : undefined, body = Math.max(0, end - (p.arrow ? ah * 0.55 : 0));
  // головка — сплющенный треугольник на земле, тело сужается к хвосту
  const head = (k: number): P2[] => [[ah * k, 0], [-ah * 0.78 * k, ah * 0.86 * k], [-ah * 0.42 * k, 0], [-ah * 0.78 * k, -ah * 0.86 * k]];
  G.ribbon(P, w * 1.62, HALO, dash, 0, body, w * (dash ? 1.62 : 0.9)); if (p.arrow) G.shape(q.x, q.y, q.ang, head(1.24), HALO);
  G.ribbon(P, w, p.color, dash, 0, body, w * (dash ? 1 : 0.42)); if (p.arrow) G.shape(q.x, q.y, q.ang, head(1), p.color);
  if (!dash) { G.ribbon(P, w * 0.30, 'rgba(255,255,255,.55)', undefined, end * 0.12, body, w * 0.08); const sp = 74, off = (v.t * 95) % sp; for (let l = off; l < body - ah * 0.7 - 16; l += sp) { const a = pointAt(p.pts, l / tot); G.shape(a.x, a.y, a.ang, [[w * 0.55, 0], [-w * 0.2, w * 0.36], [-w * 0.02, 0], [-w * 0.2, -w * 0.36]], 'rgba(255,255,255,.80)'); } }
}
function lineG(G: Ground, v: View, l: Line) {
  const pr = ease(Math.min(1, (v.t - l.from) / l.dur)), P = pjc(l.pts), tot = lenG(v, P), end = tot * pr, z = v.z, k = 0.8 + 0.5 * sstep(z, 40, 140);
  const R = (w: number, c: string, d?: [number, number]) => G.ribbon(P, w, c, d, 0, end);
  if (l.kind === 'rail') { const real = v.s * 0.085, w = Math.max(9 * k, real); // насыпь, шпалы, рельсы
    R(w * 1.7, 'rgba(20,18,18,.72)'); R(w * 1.05, '#8E8478', [Math.max(3, w * 0.22), Math.max(5, w * 0.36)]); const f = sstep(w, 9, 17); [-1, 1].forEach(q => { const Q = offset(P, q * w * 0.30 * f / v.s); G.ribbon(Q, w * (0.34 - 0.21 * f), '#E9EDF4', undefined, 0, end); }); } // издали одна нитка, вблизи плавно расходится на две
  else if (l.kind === 'cut') { R(15, 'rgba(5,8,15,.7)', [26, 16]); R(8.5, '#FFC531', [26, 16]); }
  else if (l.kind === 'trench') { R(26 * k, 'rgba(5,8,15,.72)'); R(15 * k, '#C9CED8'); R(15 * k, '#2A303C', [4.5, 15]); }
  else { R(18, 'rgba(5,8,15,.7)'); R(10, '#F2DDA4'); }
  if (pr < 1 && pr > 0) { const q = pointAt(l.pts, pr); G.disc(q.x, q.y, 9, '#FFC531'); }
}
const offset = (P: P2[], d: number): P2[] => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return [p[0] - dy / n * d, p[1] + dx / n * d]; });
void BR; void toG;
export function paintDecal(cv: HTMLCanvasElement, v: View): boolean {
  const t = v.t, L = LINES.filter(l => t >= l.from && t <= l.to + 0.5), R = RINGS.filter(r => t >= r.from && t <= r.to), A = PATHS.filter(p => t >= p.from && t <= p.to + 0.6); if (!L.length && !R.length && !A.length) return false;
  const c = cv.getContext('2d', {willReadFrequently: true})!, G = new Ground(c, v, cv.width, cv.height); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height);
  const al = (a: number) => { c.globalAlpha = Math.max(0, Math.min(1, a)); };
  L.forEach(l => { al((l.to + 0.5 - t) / 0.5); lineG(G, v, l); });
  R.forEach(r => { al((r.to - t) / 0.4); const P = pjc(r.pts), e = ease(Math.min(1, (t - r.from) / r.dur)), tot = lenG(v, P); if (e > 0.98 && r.fill) { G.poly([P], r.color); } const d: [number, number] | undefined = r.dash ? [22, 15] : undefined; G.ribbon(P, 17, HALO, d, 0, tot * e); G.ribbon(P, 9, r.color, d, 0, tot * e); if (e < 0.98) { const q = pointAt(r.pts, e); G.disc(q.x, q.y, 13, r.color); } });
  A.forEach(p => { al((p.to + 0.6 - t) / 0.6); arrow(G, v, p); });
  al(1); return true;
}
