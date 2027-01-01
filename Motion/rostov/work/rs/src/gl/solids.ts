// Объёмные предметы: кварталы, мост, танки, грузовики, люди, подбитая техника, вспышки
import {project, CELLS, CITY, RV, TOWNS, RAIL} from '../geo';
import {MOVERS, WRECKS, ON} from '../data';
import {pointAt, sstep, hash, win, EVS, inside} from '../MapLayer';
import {View, wpos, toG, heightPx} from './view';
import {BOXF, Boxes} from './engine';
import type {P2} from './ground';
import {LOOK} from '../theme';

type RGB = [number, number, number];
const hx = (h: string): RGB => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const mul = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];
const mixc = (a: RGB, b: RGB, u: number): RGB => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const SOVH = [hx('#D8503F'), hx('#C4402F'), hx('#E2705A'), hx('#B8463A')], GERH = [hx('#8C96A8'), hx('#727C8E'), hx('#A3ACBC'), hx('#5F6979')], STEEL = hx('#AEB8C8'), DARK = hx('#2A303C'), COAT = hx('#E0392B'), COATG = hx('#9AA5B8'), SKIN = hx('#F2D2B6'), LK = LOOK === 'relief', GREY = hx('#8E99AC'), GREYL = hx('#C9D1DE');
class Bag { n = 0; d = new Float32Array(BOXF * 12000); add(p: number[], kind: number, s: number[], g: number, c: RGB, win_: number, yaw: number, pitch = 0, k = 0) { if (this.n >= 12000) return; this.d.set([p[0], p[1], p[2], kind, s[0], s[1], s[2], g, c[0], c[1], c[2], win_, yaw, pitch, k], this.n++ * BOXF); } }
const inFrame = (v: View, x: number, y: number, m = 120) => { const g = toG(v, x, y), dep = g[1] * v.st + v.P; return dep > v.P * 0.25 && Math.abs(g[0]) / dep * v.P < 600 + m && dep < v.P * 14; };
// когда квартал перешёл из рук в руки: цвет меняется плавно вместе с фронтом
function town(B: Bag, v: View, en: P2[], night: number) {
  for (const c of CELLS) { const px = c.S * v.s; if (px < 7 || !inFrame(v, c.x, c.y)) continue; const o = sstep(px, 7, 14); if (o < 0.02) continue; const g = inside(en, c.x, c.y), pal = g ? GERH : SOVH, id = Math.floor(c.k * 9973), col = mul(pal[id % 4], 0.86 + 0.28 * hash(id, 3)), tall = 0.42 + 0.75 * Math.pow(hash(id, 5), 2.2), h = px * tall * o, w = c.w * v.s, d = c.h * v.s, p = wpos(v, c.x, c.y, -2), lit = night > 0.1 ? (g ? 0.10 : 0.22) : 0.03, yaw = (hash(id, 9) - 0.5) * 0.08;
    // квартал — два-три корпуса разной высоты, у части — двускатная крыша
    if (px > 20) { const split = 0.42 + 0.2 * hash(id, 7), a = w * split, b = w - a - 2; B.add([p[0] - w / 2 + a / 2, p[1], p[2]], 0, [a, d, h], hash(id, 1), col, 1, yaw, 0, lit); B.add([p[0] + w / 2 - b / 2, p[1] + d * 0.08, p[2]], 0, [b, d * 0.84, h * (0.55 + 0.3 * hash(id, 8))], hash(id, 2), mul(col, 0.92), 1, yaw, 0, lit); if (hash(id, 11) > 0.55) B.add([p[0] - w / 2 + a / 2, p[1], p[2] + h], 0, [a * 0.55, d * 0.5, h * 0.22], 0, mul(col, 0.7), 1, yaw, 0, 0); if (hash(id, 12) > 0.93) B.add([p[0] + w * 0.3, p[1] - d * 0.3, p[2]], 0, [px * 0.09, px * 0.09, h * 1.9 + px * 0.3], 0, mul(col, 0.55), 0, 0); }
    else B.add(p, 0, [w, d, h], hash(id, 1), col, 1, yaw, 0, lit); }
}
// рощи и посадки вокруг города: стоят на своих местах, проявляются с приближением
type Tree = {x: number; y: number; h: number; k: number};
let TREES: Tree[] | null = null;
const near2 = (L: number[][], x: number, y: number, d: number) => { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy, u = q > 0 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / q)) : 0, ex = a[0] + dx * u - x, ey = a[1] + dy * u - y; if (ex * ex + ey * ey < d * d) return true; } return false; };
function trees() {
  const [x0, y1] = project(39.36, 46.98), [x1, y0] = project(40.05, 47.36), G = 0.33, out: Tree[] = [], P = (L: number[][]) => L.map(p => project(p[0], p[1])).filter(p => p[0] > x0 - 3 && p[0] < x1 + 3 && p[1] > y0 - 3 && p[1] < y1 + 3);
  const W_: [number[][], number][] = [[P(RV.donr), 0.24], [P(RV.old), 0.17], [P(RV.zel), 0.14], [P(RV.md), 0.12], [P(RV.aksay), 0.12], [P(RV.tuzl), 0.08], [RAIL.map(p => project(p[0], p[1])), 0.14]], T = TOWNS.map(q => ({c: project(q.c[0], q.c[1]), rx: q.rx, ry: q.ry}));
  let n = 0; for (let y = y0; y < y1; y += G) for (let x = x0; x < x1; x += G) { n++; const c = Math.sin(x * 0.9 + 1.3 * Math.sin(y * 0.7)) + Math.sin(y * 1.1 + 1.7 * Math.sin(x * 0.5 + 2)) + 0.8 * Math.sin((x + y) * 2.3); if (c < 0.62 + hash(n, 1) * 0.9) continue; const px = x + (hash(n, 2) - 0.5) * G * 0.9, py = y + (hash(n, 3) - 0.5) * G * 0.9; if (T.some(q => Math.pow((px - q.c[0]) / (q.rx * 1.08), 2) + Math.pow((py - q.c[1]) / (q.ry * 1.08), 2) < 1) || W_.some(([L, d]) => near2(L, px, py, d))) continue; out.push({x: px, y: py, h: hash(n, 4), k: hash(n, 5)}); }
  return out;
}
export function buildTrees(v: View, en: P2[]): Boxes {
  const B = new Bag(); if (v.s < 46) return B; TREES ??= trees(); const o = sstep(v.s, 46, 92), z = Math.min(1.35, 0.55 + v.s / 260) * o;
  for (const q of TREES) { if (!inFrame(v, q.x, q.y, 40)) continue; const g = inside(en, q.x, q.y), p = wpos(v, q.x, q.y, -1), h = (24 + 24 * q.h) * z, w = h * (0.44 + 0.16 * q.k), c: RGB = g ? [0.12, 0.23, 0.24] : [0.20, 0.23, 0.12]; B.add(p, 2, [w, w, h], q.k, mul(c, 0.8 + 0.5 * q.k), -1, q.k * 3, 0); if (q.h > 0.35) B.add([p[0] + w * 0.75, p[1] + w * 0.35 * (q.k - 0.5) * 3, p[2]], 2, [w * 0.8, w * 0.8, h * 0.74], q.h, mul(c, 1.2 - 0.4 * q.k), -1, q.h * 5, 0); }
  return B;
}
const BRC = project(CITY.bridge[0], CITY.bridge[1]), BA = project(39.681, 47.222), BBP = project(39.703, 47.186), BANG = Math.atan2(-(BBP[1] - BA[1]), BBP[0] - BA[0]);
function bridge(B: Bag, v: View) {
  const o = sstep(v.z, 30, 52); if (o < 0.02 || !inFrame(v, BRC[0], BRC[1], 500)) return; const s = v.s, L = 1.42, H = 0.115 * s * o, W2 = 0.12 * s, bl = v.t - ON.blast, gone = bl > 0 || v.t < 8, base = wpos(v, BRC[0], BRC[1]), zb = Math.min(base[2], 6), ca = Math.cos(BANG), sa = Math.sin(BANG), N = 9, st = mixc(STEEL, hx('#6F7A8C'), 0.25);
  const at = (l: number, w: number, z: number) => [base[0] + l * ca - w * sa, base[1] + l * sa + w * ca, zb + z];
  for (let i = 0; i < N; i++) { const l0 = (-L / 2 + L * i / N) * s, ln = L / N * s, m = l0 + ln / 2, mid = i >= 3 && i <= 5; let dz = 0, pit = 0, on = true;
    if (mid && gone) { const a = bl > 0 ? bl - 0.05 * Math.abs(i - 4) : 9, u = Math.min(1, Math.max(0, a) / 0.75), f = u * u; pit = (i === 3 ? -0.52 : i === 5 ? 0.46 : 0.12) * f; dz = -(H * (i === 4 ? 1.25 : 0.72)) * f; on = !(i === 4 && u >= 1); }
    if (i > 0) B.add(at(l0, 0, -14), 0, [0.035 * s, W2 * 1.3, H + 12], 0, hx('#7E8798'), 0, BANG); // опора
    if (!on) continue; const z = H + dz; B.add(at(m, 0, z), 1, [ln * 0.99, W2, 0.018 * s], 0, mul(st, 0.62), 0, BANG, pit); // полотно
    for (const q of [-1, 1]) { const off = q * W2 * 0.5; B.add(at(m, off, z + 0.085 * s), 1, [ln * 0.99, 0.012 * s, 0.014 * s], 0, st, 0, BANG, pit); B.add(at(m, off, z + 0.012 * s), 1, [ln * 0.99, 0.012 * s, 0.018 * s], 0, st, 0, BANG, pit);
      const n = 3; for (let j = 0; j < n; j++) { const c = m + (j - (n - 1) / 2) * ln / n, dl = c - m, up = Math.sin(pit) * dl; B.add(at(c, off, z + 0.048 * s + up), 1, [ln / n * 1.32, 0.009 * s, 0.010 * s], 0, mul(st, 0.9), 0, BANG, (j % 2 ? -1 : 1) * 1.0); B.add(at(c - ln / n / 2, off, z + 0.048 * s + up), 1, [0.010 * s, 0.010 * s, 0.085 * s], 0, st, 0, BANG, pit); } } }
}
const tank = (B: Bag, p: number[], y: number, k: number, enemy: boolean, hit: boolean) => { const c = Math.cos(y), s = Math.sin(y), at = (l: number, w: number, z: number) => [p[0] + (l * c - w * s) * k, p[1] + (l * s + w * c) * k, p[2] + z * k], b = hit ? hx('#2B2C31') : enemy ? GREY : COAT, e = hit ? 0 : 0.16;
  [-1, 1].forEach(q => B.add(at(0, q * 10, 0), 0, [40 * k, 6 * k, 9 * k], 0, DARK, 0, y, 0, e)); B.add(at(0, 0, 4), 0, [38 * k, 17 * k, 9 * k], 0, b, 0, y, 0, e); B.add(at(-3, 0, 13), 0, [18 * k, 14 * k, 8 * k], 0, hit ? b : mul(b, 1.18), 0, y + (hit ? 0.5 : 0), 0, e); B.add(at(16, 0, 17), 1, [24 * k, 2.6 * k, 2.6 * k], 0, hit ? DARK : mul(b, 0.8), 0, y, hit ? -0.2 : 0.06, e); };
const truck = (B: Bag, p: number[], y: number, k: number, enemy: boolean, i: number) => { const c = Math.cos(y), s = Math.sin(y), at = (l: number, w: number, z: number) => [p[0] + (l * c - w * s) * k, p[1] + (l * s + w * c) * k, p[2] + z * k], b = enemy ? GREY : COAT; B.add(at(0, 0, 2), 0, [40 * k, 15 * k, 5 * k], 0, DARK, 0, y, 0, 0.1); B.add(at(-7, 0, 6), 0, [25 * k, 17 * k, 14 * k], 0, i % 3 === 1 ? mul(b, 0.85) : enemy ? GREYL : mul(b, 1.1), 0, y, 0, 0.16); B.add(at(12, 0, 6), 0, [10 * k, 15 * k, 10 * k], 0, b, 0, y, 0, 0.16); };
const squad = (B: Bag, p: number[], y: number, k: number, enemy: boolean, i: number, t: number, v: View, x0: number, y0: number) => { const c = Math.cos(y), s = Math.sin(y), F = [[-24, -12], [-25, 11], [-8, -16], [-9, 3], [-5, 17], [11, -9], [13, 10], [28, 0]]; F.forEach(([l, w], j) => { const r = Math.sin(t * 10 + j * 1.9 + i * 2.3), ll = l + r * 0.8, dx = (ll * c - w * s) * k, dy = (ll * s + w * c) * k, hz = p[2] + (heightPx(v, x0 + dx / v.s, y0 - dy / v.s) - heightPx(v, x0, y0)), z = hz + Math.abs(r) * 1.8 * k, col = enemy ? COATG : COAT, q = [p[0] + dx, p[1] + dy, z];
  B.add(q, 0, [4.2 * k, 5.4 * k, 6.5 * k], 0, mul(DARK, 0.9), 0, y); B.add([q[0], q[1], z + 5.8 * k], 0, [5.4 * k, 7.4 * k, 8.6 * k], 0, mul(col, 0.9 + 0.2 * hash(j, i)), 0, y, 0, 0.42); B.add([q[0], q[1], z + 14.2 * k], 0, [4.6 * k, 4.6 * k, 4.6 * k], 0, SKIN, 0, y, 0, 0.2); B.add([q[0], q[1], z + 17.4 * k], 0, [5.8 * k, 5.8 * k, 3 * k], 0, enemy ? hx('#4A5364') : hx('#55643A'), 0, y, 0, 0.25); if (!enemy) B.add([q[0] - 3.8 * k * c, q[1] - 3.8 * k * s, z + 7.5 * k], 0, [2.8 * k, 5 * k, 5.6 * k], 0, hx('#7A4A2E'), 0, y, 0, 0.2); B.add([q[0] + 4 * k * c, q[1] + 4 * k * s, z + 10.5 * k], 1, [11 * k, 1.3 * k, 1.3 * k], 0, hx('#3A2A1C'), 0, y, 0.22, 0.1); }); };
export function buildBoxes(v: View, en: P2[], night: number): Boxes {
  const B = new Bag(), t = v.t; town(B, v, en, night); bridge(B, v);
  MOVERS.forEach(m => { if (t < m.from || t > m.to || m.kind === 'plane' || (LK && m.kind === 'foot')) return; const o = Math.min(1, (t - m.from) / 0.35, (m.to - t) / 0.35); for (let i = 0; i < m.n; i++) { const raw = (t - m.from) * m.v - (m.once ? i * (m.gap ?? 0.07) : 0) + (m.once ? 0 : i / m.n), u = m.f ? m.f(t) - 0.02 - (i + 0.6) * (m.gap ?? 0.07) : m.once ? raw : raw % 1; if (u <= 0 || u >= 1) continue; const q = pointAt(m.pts, u), fd = Math.min(1, u / 0.04, (1 - u) / 0.04) * o, k = (m.k ?? 1) * 1.34 * (0.25 + 0.75 * fd); if (!inFrame(v, q.x, q.y, 60) || fd < 0.05) continue; const p = wpos(v, q.x, q.y), y = -q.ang;
    if (m.kind === 'foot') squad(B, p, y, k * 1.02, !!m.enemy, i, t, v, q.x, q.y); else if (m.kind === 'tank') tank(B, p, y, k, !!m.enemy, false); else truck(B, p, y, k, !!m.enemy, i); } });
  WRECKS.forEach((w, i) => { if (t < w.t || t > w.to) return; const [x, y] = project(w.at[0], w.at[1]); if (inFrame(v, x, y, 60)) tank(B, wpos(v, x, y), ((i * 53) % 90 - 45) * Math.PI / 180, 1.4 * win(t, w.t, w.to, 0.1, 0.5), true, true); });
  return B;
}
// взрывы и дым горящей техники; самые яркие вспышки освещают землю и дома
export function buildFires(v: View): {f: Float32Array; lights: number[]} {
  const t = v.t, R = Math.min(56, Math.max(30, 0.42 * v.s)) * 1.05, a: number[] = [], li: {w: number; p: number[]}[] = [];
  for (const e of EVS) { const g = t - e.t; if (g < 0 || g > 2.7 || !inFrame(v, e.x, e.y, 160)) continue; const p = wpos(v, e.x, e.y), h = hash(Math.floor(e.t * 1000), 21); a.push(p[0], p[1], p[2], R * e.k, g, e.w ? 1 : 0, h, 1); if (!e.w && g < 0.5) li.push({w: Math.pow(1 - g / 0.5, 2) * 1.5, p: [p[0], p[1], p[2] + 26]}); }
  const bl = t - ON.blast; if (bl > 0 && bl < 2.7) for (let i = 0; i < 7; i++) { const l = (i - 3) * 0.11, x = BRC[0] + Math.cos(BANG) * l, y = BRC[1] - Math.sin(BANG) * l, g = bl - Math.abs(i - 3) * 0.05; if (g < 0) continue; const p = wpos(v, x, y, 16), w = i % 2 === 1; a.push(p[0], p[1], p[2], w ? 70 : 74, g, w ? 1 : 0, 0.13 * i + 0.07, 1); if (i === 3 && g < 0.9) li.push({w: Math.pow(1 - g / 0.9, 1.5) * 5, p: [p[0], p[1], p[2] + 60]}); }
  WRECKS.forEach((w, i) => { if (t < w.t || t > w.to) return; const [x, y] = project(w.at[0], w.at[1]); if (!inFrame(v, x, y, 160)) return; const p = wpos(v, x, y, 8), o = win(t, w.t, w.to, 0.1, 0.5); a.push(p[0], p[1], p[2], 40, t - w.t, 2, 0.31 + i * 0.173 % 1, o); if (t - w.t < 1.6) a.push(p[0], p[1], p[2], 48, t - w.t, 0, 0.77 + i * 0.07, 1); li.push({w: 0.35 * o * (0.8 + 0.2 * Math.sin(t * 19 + i)), p: [p[0], p[1], p[2] + 20]}); });
  li.sort((x, y) => y.w - x.w); return {f: new Float32Array(a), lights: li.slice(0, 6).flatMap(q => [...q.p, q.w])};
}
