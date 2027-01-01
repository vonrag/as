// Камера объёмной сцены: точка на карте та же, что и у плоской, добавлены наклон, поворот и высоты.
import {camAt, tlAt} from '../MapLayer';
import {CX, CY, W, LOOK} from '../theme';
import {BOX} from '../geo';
import gb from './boxes.json';

export const P0 = 1200;
const st = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const lerpZ = (z: number, K: [number, number][]) => { const l = Math.log(z); let i = 0; while (i < K.length - 2 && Math.log(K[i + 1][0]) < l) i++; const a = K[i], b = K[i + 1], u = Math.min(1, Math.max(0, (l - Math.log(a[0])) / (Math.log(b[0]) - Math.log(a[0])))), v = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * v; };
const TILT: [number, number][] = LOOK === 'relief' ? [[2.2, 30], [3.4, 32], [6, 38], [14, 42], [40, 44], [180, 46]] : [[2.2, 35], [3.4, 36], [6, 46], [14, 52.5], [40, 57], [100, 60], [180, 61.5]];
const EXAG: [number, number][] = [[2.2, 24], [6, 20], [14, 15], [40, 9.5], [100, 7], [200, 5.5]];
const ZOOM: [number, number][] = [[2.2, 1.04], [8, 1.12], [20, 1.2], [80, 1.24], [200, 1.2]];
export type LK = 'ov' | 'ue' | 'rb' | 'rc';
export const LAYERS: LK[] = ['ov', 'ue', 'rb', 'rc'];
export const GB = gb as Record<LK, {x: number; y: number; w: number; h: number; W: number; H: number; q: number}>;
const DET: Record<LK, [number, number]> = {ov: [0, 0], ue: [1.3, 2.3], rb: [5.5, 9], rc: [26, 42]};
void BOX;
// высоты на стороне JS — чтобы значки и подписи стояли на том же рельефе
export const HGT: Partial<Record<LK, {w: number; h: number; d: Float32Array}>> = {};
const hsamp = (k: LK, x: number, y: number) => { const b = GB[k], m = HGT[k]!; const u = Math.min(m.w - 1.001, Math.max(0, (x - b.x) / b.w * m.w - 0.5)), v = Math.min(m.h - 1.001, Math.max(0, (y - b.y) / b.h * m.h - 0.5)), i = u | 0, j = v | 0, a = u - i, c = v - j, o = j * m.w + i; return (m.d[o] * (1 - a) + m.d[o + 1] * a) * (1 - c) + (m.d[o + m.w] * (1 - a) + m.d[o + m.w + 1] * a) * c; };
export type View = {t: number; cx: number; cy: number; z: number; s: number; P: number; ct: number; st: number; yc: number; ys: number; hk: number; bw: number[]; x0: number; x1: number; y0: number; y1: number; hz: number; bb: [number, number, number, number]};
export const yawAt = (t: number) => 9 * Math.sin(t * 0.17 + 0.6) + 4 * Math.sin(t * 0.071 + 2);
export function viewAt(t: number, over?: {cx: number; cy: number; z: number; tilt?: number; yaw?: number}): View {
  const c = over ?? camAt(t), z = c.z, s = W / 1000 * z * lerpZ(z, ZOOM), th = (over?.tilt ?? lerpZ(z, TILT)) * Math.PI / 180, ya = (over?.yaw ?? yawAt(t)) * Math.PI / 180, P = P0;
  const v: View = {t, cx: c.cx, cy: c.cy, z, s, P, ct: Math.cos(th), st: Math.sin(th), yc: Math.cos(ya), ys: Math.sin(ya), hk: s / 1670 * lerpZ(z, EXAG), bw: LAYERS.map(k => k === 'ov' ? 1 : st(z, DET[k][0], DET[k][1])), x0: -36, x1: W + 36, y0: 0, y1: 2130, hz: 0, bb: [0, 0, 0, 0]};
  v.hz = CY - P * v.ct / v.st; v.y0 = Math.max(-40, CY - P * v.ct / v.st * (1 - 1 / 34));
  const q = [[v.x0, v.y0], [v.x1, v.y0], [v.x0, v.y1], [v.x1, v.y1]].map(([x, y]) => unproj(v, x, y)); v.bb = [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))];
  return v;
}
// карта → плоскость земли в осях кадра (вправо, вперёд), px
export const toG = (v: View, x: number, y: number): [number, number] => { const e = (x - v.cx) * v.s, n = -(y - v.cy) * v.s; return [e * v.yc - n * v.ys, e * v.ys + n * v.yc]; };
export const gScr = (v: View, X: number, Y: number, Z = 0) => { const dep = Math.max(v.P * 0.05, Y * v.st - Z * v.ct + v.P), f = v.P / dep; return {X: CX + f * X, Y: CY - f * (Y * v.ct + Z * v.st), f, dep: Y * v.st - Z * v.ct + v.P}; };
export function unproj(v: View, sx: number, sy: number): [number, number] { const a = (sx - CX) / v.P, b = (CY - sy) / v.P, Y = b * v.P / (v.ct - b * v.st), dep = Y * v.st + v.P, X = a * dep, e = X * v.yc + Y * v.ys, n = -X * v.ys + Y * v.yc; return [v.cx + e / v.s, v.cy - n / v.s]; }
const edg = (u: number, w: number) => { const m = Math.min(u, 1 - u, w, 1 - w); return st(m, 0, 0.07); };
export function heightPx(v: View, x: number, y: number) {
  if (!HGT.ov) return 0; let h = hsamp('ov', x, y);
  (['ue', 'rb', 'rc'] as LK[]).forEach((k, i) => { const w = v.bw[i + 1]; if (w < 0.003 || !HGT[k]) return; const b = GB[k], e = edg((x - b.x) / b.w, (y - b.y) / b.h) * w; if (e > 0) h += (hsamp(k, x, y) - h) * e; });
  return h * v.hk;
}
// точка карты (с поправкой на рельеф и заданной высотой над ним) → экран
export const pt = (v: View, x: number, y: number, up = 0) => { const g = toG(v, x, y); return gScr(v, g[0], g[1], heightPx(v, x, y) + up); };
// восток, север, верх — система координат шейдеров
export const wpos = (v: View, x: number, y: number, up = 0): [number, number, number] => [(x - v.cx) * v.s, -(y - v.cy) * v.s, heightPx(v, x, y) + up];
export {tlAt};
