import {oldT, oldTSmooth} from './warp';
import React, {createContext, useEffect, useState} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {project, ptsD, MAP_W, MAP_H, LAND_D, WIN_D, WIN_BB, GULF_D, NEUTRAL_D, LAKES, LADOGA_D, LAD_ISLES_D, RIVERS, NEVA, NEVA_D, VOLKHOV_D, BOX_OV, BOX_LAD, BOX_VOL, BOX_NV, ENEMY_PH, FIN_HELD, NEVA_LO_D, NEVA_UP_D, wedgeW, wedgeE, BOTTLE_D, PYAT_LAND, PYAT_CLIP, PYAT_EDGE, PYAT_C,
  CROSS, ICE_CROSS, GUNS_W, GUNS_E, nevaLonAt as nevaLon, OR_POCKET, RAIL_NEW, RAIL_TO_LEN, CITY, LAT_TIP} from './geo';
import type {LL, BB, Box} from './geo';
import {CAM, PATHS, MARKERS, FRONT_TL, WEDGES, LABELS, FIRES, CHIPS, RULERS, NEVA_LO_TL, NEVA_UP_TL, ICE_TL, NIGHT_TL, LIGHT_TL, PYAT_TL, BOAT_TL, CROSS_TL, TRACER_TL, FLOE_TL, RAIL_TL, RAIL_ON, OR_TLP, HATCH_TL, GUNS_TL, T_FORT, T_FORT_END, ISK_ON, ARCS, MOVERS, LINES, GATHER, SPEAKERS,
  T_SYM, T_MUS, T_RADIO, T_SAL, SALVO_N, T_COST, FIN_T, gapAt, xWAt, xEAt, tw} from './data';
import {C, W, H, CX, CY, FONT} from './theme';

const BASE = W / MAP_W;
export const Cam = createContext({s: BASE});
const ease = Easing.bezier(0.45, 0, 0.15, 1);

function camRaw(t: number) {
  let i = 0;
  while (i < CAM.length - 1 && CAM[i + 1].t <= t) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const pz = u * u * u * (u * (u * 6 - 15) + 10); // smootherstep: нулевая скорость и ускорение на концах
  const z = a.z * Math.pow(b.z / a.z, pz);
  // центр движется «в экранных координатах»: при приближении плавно «въезжает» в цель, а не скачет
  const q = Math.abs(1 / b.z - 1 / a.z) < 1e-9 ? pz : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
  const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
  return {cx: pa[0] + (pb[0] - pa[0]) * q, cy: pa[1] + (pb[1] - pa[1]) * q, lz: Math.log(z)};
}
// сглаживание камеры: треугольное окно по (cx, cy, ln z); центр не выходит за края карты
export function camAt(t: number) {
  const R = 0.5, N = 8;
  let sw = 0, ax = 0, ay = 0, lz = 0;
  for (let k = -N; k <= N; k++) {
    const w = 1 - Math.abs(k) / (N + 1), c = camRaw(Math.max(0, t + (k / N) * R));
    const sc = BASE * Math.exp(c.lz);
    const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
    sw += w; ax += clamp(c.cx, (CX + 10) / sc, MAP_W - (W - CX + 10) / sc) * w; ay += clamp(c.cy, (CY + 10) / sc, MAP_H - (H - CY + 10) / sc) * w; lz += c.lz * w;
  }
  return {cx: ax / sw, cy: ay / sw, z: Math.exp(lz / sw)};
}
type PQ = {d: string; x: number; y: number; ang: number};
function pointAt(pts: number[][], p: number): PQ {
  const P = pts.map(q => project(q[0], q[1]));
  const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
  const tot = L.reduce((a, c) => a + c, 0);
  let want = tot * p, d = `M${P[0][0]},${P[0][1]}`, x = P[0][0], y = P[0][1], ang = 0;
  for (let i = 0; i < L.length; i++) {
    const f = Math.min(1, want / L[i]);
    x = P[i][0] + (P[i + 1][0] - P[i][0]) * f; y = P[i][1] + (P[i + 1][1] - P[i][1]) * f;
    ang = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
    d += ` L${x},${y}`;
    want -= L[i]; if (want <= 0) break;
  }
  return {d, x, y, ang};
}
type TL = {t: number; f: number}[];
const seg = (tl: TL, t: number) => {
  let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++;
  const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)];
  const u0 = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  return {a, b, u: u0 * u0 * (3 - 2 * u0)};
};
export const tlAt = (tl: TL, t: number) => { const q = seg(tl, t); return q.a.f + (q.b.f - q.a.f) * q.u; };
function polyAt(PH: [number, number][][], tl: TL, t: number): [number, number][] {
  const q = seg(tl, t), A = PH[q.a.f], B = PH[q.b.f];
  if (A === B) return A;
  return A.map((p, i): [number, number] => [p[0] + (B[i][0] - p[0]) * q.u, p[1] + (B[i][1] - p[1]) * q.u]);
}
const f2 = (v: number) => (Math.round(v * 1000) / 1000).toString();
const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const EDGE = '#05080F';
const polyD = (P: [number, number][]) => 'M' + P.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + 'Z';
const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const lerpHex = (a: string, b: string, u: number) => { const p = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(',')})`; };
const win = (t: number, a: number, b: number, i = 0.4, o = 0.4) => Math.max(0, Math.min(1, (t - a) / i, (b - t) / o));
const FIN_D = ptsD(FIN_HELD), OR_D = ptsD(OR_POCKET), PYL_D = ptsD(PYAT_LAND), PYC_D = ptsD(PYAT_CLIP), PYE_D = ptsD(PYAT_EDGE, false);
const WEST_D = ptsD([[30.9, 59.9655], [31.13, 59.9655], [31.2, 60.05], [31.2, 60.4], [30.9, 60.4]]);
// шаг штриховки задан в единицах карты: если считать его от масштаба, при наезде узор скачет каждый кадр
const HU = 20 / (BASE * camAt(oldTSmooth(tw('бутылочным') + 3)).z);
const PC = project(PYAT_C[0], PYAT_C[1]);

// ── взрывы ──
type Ev = {t: number; x: number; y: number; k: number; w: boolean};
const EVS: Ev[] = (() => {
  const out: Ev[] = []; let n = 0;
  FIRES.forEach((z, zi) => {
    for (let t = z.from; t < z.to; t += 1 / 60) if (hash(n++, 7 + zi) < z.r / 60) { const id = out.length; const [x, y] = project(z.c[0] + (hash(id, 1) * 2 - 1) * z.d[0], z.c[1] + (hash(id, 2) * 2 - 1) * z.d[1]); out.push({t, x, y, k: (0.7 + hash(id, 4) * 0.6) * (z.k ?? 1), w: !!z.water}); }
  });
  return out.sort((a, b) => a.t - b.t);
})();
const Explosions: React.FC<{t: number; s: number}> = ({t, s}) => {
  const R = Math.min(52, Math.max(27, 0.5 * s)) / s;
  return (<g>{EVS.filter(e => t >= e.t && t < e.t + 1.2).map((e, i) => {
    const a = t - e.t, r = R * e.k, fl = Math.max(0, 1 - a / 0.14), fb = Math.max(0, 1 - a / 0.5), sh = Math.max(0, 1 - a / 0.55), sm = Math.max(0, 1 - a / 1.2);
    return (<g key={i}>
      <circle cx={e.x} cy={e.y - r * 0.2 * a} r={r * (0.9 + a * 0.9)} fill={e.w ? '#DDEBF7' : '#3A3330'} fillOpacity={0.45 * sm} />
      <circle cx={e.x} cy={e.y} r={r * (0.5 + 1.9 * (1 - sh))} fill="none" stroke={e.w ? '#FFFFFF' : '#FFD9A0'} strokeWidth={r * 0.12} strokeOpacity={0.8 * sh} />
      {!e.w && fb > 0 && <circle cx={e.x} cy={e.y} r={r * (0.35 + 0.65 * (1 - fb))} fill="#FF7A1A" fillOpacity={0.95 * fb} />}
      {fl > 0 && <circle cx={e.x} cy={e.y} r={r * 0.55 * (0.6 + 0.4 * fl)} fill="#FFF4C2" fillOpacity={fl} />}
    </g>);
  })}</g>);
};
// ── огни города ──
const NVP = NEVA.map(p => project(p[0], p[1]));
const distSeg = (x: number, y: number) => { let m = 1e9; for (let i = 0; i < NVP.length - 1; i++) { const [ax, ay] = NVP[i], [bx, by] = NVP[i + 1], dx = bx - ax, dy = by - ay, u = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-9))); m = Math.min(m, Math.hypot(x - ax - dx * u, y - ay - dy * u)); } return m; };
const LIGHTS = (() => { const out: {x: number; y: number; k: number}[] = []; for (let i = 0; out.length < 330 && i < 4000; i++) {
  const r = Math.sqrt(hash(i, 61)), a = hash(i, 62) * 6.283, lo = 30.335 + r * Math.cos(a) * 0.105, la = 59.928 + r * Math.sin(a) * 0.052;
  if (lo < 30.245 && la > 59.895) continue; if (lo < 30.27 && la > 59.94 && la < 59.965) continue; const [x, y] = project(lo, la); if (distSeg(x, y) < 0.8) continue; out.push({x, y, k: hash(i, 63)}); } return out; })();
const CityLights: React.FC<{t: number; s: number}> = ({t, s}) => {
  const v = tlAt(LIGHT_TL, t); if (v < 0.015) return null;
  const R = Math.min(3.6, 1.5 + s / 14) / s, on = LIGHTS.filter(l => l.k < v), dot = (l: {x: number; y: number}, r: number) => `M${f2(l.x - r)},${f2(l.y)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;
  return (<g>{[0, 1, 2].map(b => { const q = on.filter((_, i) => i % 3 === b), tw_ = 0.75 + 0.25 * Math.sin(t * (1.4 + b * 0.5) + b * 2);
    return <g key={b}><path d={q.map(l => dot(l, R * 2.8)).join('')} fill="#FFC95A" fillOpacity={0.16 * tw_} /><path d={q.map(l => dot(l, R)).join('')} fill="#FFE7A8" fillOpacity={0.95 * tw_} /></g>; })}</g>);
};
// ── лодки и пехота на льду ──
const Boats: React.FC<{t: number; s: number}> = ({t, s}) => {
  const n = tlAt(BOAT_TL, t); if (n < 0.05) return null;
  const px = 1.55, out: React.ReactNode[] = [];
  for (let i = 0; i < 6; i++) {
    const vis = Math.min(1, Math.max(0, n - i)); if (vis <= 0) continue;
    const c = CROSS[i % CROSS.length], a = project(c[0][0], c[0][1]), b = project(c[1][0], c[1][1]), off = ((i * 0.37) % 1 - 0.5) * 0.5;
    const Pd = 3.8 + (i % 3) * 0.5, cyc = Math.floor((t + i * 1.3) / Pd), u = ((t + i * 1.3) / Pd) % 1, hit = hash(i, cyc) < 0.34, hu = 0.45 + hash(i, cyc + 50) * 0.25;
    const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + off, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, fade = Math.min(1, u / 0.08, (1 - u) / 0.08) * vis;
    if (hit && u > hu) { const a2 = (u - hu) * Pd; if (a2 < 0.8) out.push(<g key={'h' + i} opacity={vis * (1 - a2 / 0.8)}><circle cx={x} cy={y} r={(6 + a2 * 40) * px / s} fill="none" stroke="#FFFFFF" strokeWidth={2.4 / s} /><circle cx={x} cy={y} r={(10 - a2 * 8) * px / s} fill="#E8F2FF" /></g>); continue; }
    out.push(<g key={'b' + i} transform={`translate(${x},${y}) rotate(${ang}) scale(${px / s})`} opacity={fade}>
      <path d="M-26,-7 L-46,-13 M-26,7 L-46,13" stroke="#DDEBFA" strokeWidth={2} opacity={0.75} /><path d="M-12,-5 L10,-5 L15,0 L10,5 L-12,5 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={1.6} /><circle cx={-3} cy={0} r={2.2} fill="#9FB3CC" /><circle cx={4} cy={0} r={2.2} fill="#9FB3CC" />
    </g>);
  }
  return <g>{out}</g>;
};
const Infantry: React.FC<{t: number; s: number}> = ({t, s}) => {
  const n = tlAt(CROSS_TL, t); if (n < 0.05) return null; const out: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) { const c = ICE_CROSS[i % 4], a = project(c[0][0], c[0][1]), b = project(c[1][0], c[1][1]), Pd = 3.2 + (i % 3) * 0.6, u = ((t + i * 0.77) / Pd) % 1, off = (hash(i, 5) - 0.5) * 2.2, v = Math.min(1, n - (i % 4)) * Math.min(1, u / 0.1, (1 - u) / 0.1); if (v <= 0) continue;
    for (let k = 0; k < 4; k++) { const uk = u - k * 0.07; if (uk < 0) continue; out.push(<circle key={`${i}_${k}`} cx={a[0] + (b[0] - a[0]) * uk} cy={a[1] + (b[1] - a[1]) * uk + off + (k % 2) * 0.25} r={4 / s} fill="#10151F" stroke="#FF8A7A" strokeWidth={1.4 / s} opacity={v} />); } }
  return <g>{out}</g>;
};
// ── трассеры по пятачку, снаряды по дуге ──
const TRSRC = project(30.985, 59.834);
const Tracers: React.FC<{t: number; s: number}> = ({t, s}) => {
  const k = tlAt(TRACER_TL, t); if (k < 0.05) return null;
  return (<g opacity={k}>{Array.from({length: 11}).map((_, i) => {
    const Pd = 0.7 + hash(i, 1) * 0.5, q = (t + i * 0.23) / Pd, cyc = Math.floor(q), u = q % 1; if (u > 0.6) return null;
    const [tx, ty] = project(30.942 + hash(cyc * 13 + i, 21) * 0.02, 59.829 + hash(cyc * 7 + i, 22) * 0.017);
    const sx = TRSRC[0] + (hash(i, cyc) - 0.5) * 0.6, sy = TRSRC[1] + (hash(i, cyc + 3) - 0.5) * 6, v = u / 0.6, L = 80 / s, dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy), x1 = sx + dx * v, y1 = sy + dy * v;
    return (<g key={i} strokeLinecap="round"><line x1={x1 - dx / d * L} y1={y1 - dy / d * L} x2={x1} y2={y1} stroke="#FF9A3C" strokeWidth={6 / s} strokeOpacity={0.35} /><line x1={x1 - dx / d * L} y1={y1 - dy / d * L} x2={x1} y2={y1} stroke="#FFE6A8" strokeWidth={2.4 / s} /></g>);
  })}</g>);
};
const Arcs: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{ARCS.map((A, ai) => {
  if (t < A.from || t > A.to + 1.2) return null;
  return (<g key={ai} strokeLinecap="round" fill="none">{Array.from({length: A.n}).map((_, i) => {
    const Pd = 1.1 + hash(i, ai) * 0.5, q = (t - A.from) / Pd + hash(i, ai + 9), cyc = Math.floor(q), u = q % 1; if (t - u * Pd > A.to || t - u * Pd < A.from) return null;
    const r = (k: number) => hash(cyc * 17 + i * 3 + ai, k) * 2 - 1, a = project(A.a[0] + r(1) * A.da[0], A.a[1] + r(2) * A.da[1]), b = project(A.b[0] + r(3) * A.db[0], A.b[1] + r(4) * A.db[1]), hgt = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.28;
    const at = (v: number): [number, number] => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v - 4 * hgt * v * (1 - v)], N = 8, v0 = Math.max(0, u - 0.22), col = A.ours ? '#FF8A7A' : '#D7DEEA';
    const d = 'M' + Array.from({length: N + 1}, (_, k) => at(v0 + (u - v0) * k / N)).map(p => f2(p[0]) + ',' + f2(p[1])).join('L'), h = at(u);
    return (<g key={i}><path d={d} stroke={col} strokeWidth={5 / s} strokeOpacity={0.3} /><path d={d} stroke={col} strokeWidth={2.2 / s} strokeOpacity={0.95} /><circle cx={h[0]} cy={h[1]} r={4 / s} fill="#FFF4C2" stroke="none" />
      {u < 0.16 && <circle cx={a[0]} cy={a[1]} r={(6 + 60 * u) / s} fill="#FFB45A" fillOpacity={0.8 * (1 - u / 0.16)} stroke="none" />}</g>);
  })}</g>);
})}</g>);
// ── укрепления и орудия «Искры» ──
const FORTS = Array.from({length: 18}, (_, i) => ({k: i % 3, ll: [31.0 + hash(i, 31) * 0.24, 59.876 + hash(i, 32) * 0.044] as LL, i}));
const Forts: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < T_FORT - 0.1 || t > T_FORT_END) return null;
  const xw = t < ISK_ON[0] ? 0 : xWAt(t), xe = t < ISK_ON[0] ? 99 : xEAt(t);
  return (<g>{FORTS.map(f => {
    const a = Math.min(1, Math.max(0, (t - T_FORT - f.i * 0.07) / 0.3)) * (1 - Math.min(1, Math.max(0, (xw - f.ll[0]) / 0.008, (f.ll[0] - xe) / 0.008))); if (a <= 0.01) return null;
    const [x, y] = project(f.ll[0], f.ll[1]);
    return (<g key={f.i} transform={`translate(${x},${y}) scale(${1.15 / s * (1.5 - 0.5 * a)})`} opacity={a}>
      {f.k === 0 && <g><rect x={-11} y={-9} width={22} height={18} rx={3} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2.4} /><rect x={-7} y={-2} width={14} height={4} fill="#FF9A3C" /></g>}
      {f.k === 1 && <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d="M-24,0 L-15,-8 L-5,5 L5,-8 L15,5 L24,-2" stroke="#0B0F17" strokeWidth={8} /><path d="M-24,0 L-15,-8 L-5,5 L5,-8 L15,5 L24,-2" stroke="#E9EEF5" strokeWidth={3.4} /></g>}
      {f.k === 2 && <g><circle r={8} fill="#1A1E26" stroke="#FF5A4D" strokeWidth={2.4} /><path d="M-4,-4 L4,4 M4,-4 L-4,4" stroke="#FF5A4D" strokeWidth={2.4} /></g>}
    </g>);
  })}</g>);
};
const Guns: React.FC<{t: number; s: number}> = ({t, s}) => {
  const a = tlAt(GUNS_TL, t); if (a < 0.02) return null;
  return (<g opacity={a}>{[...GUNS_W.map(g => ({g, dir: 1})), ...GUNS_E.map(g => ({g, dir: -1}))].map(({g, dir}, i) => {
    const [x, y] = project(g[0], g[1]), cyc = Math.floor(t * 3 + i * 0.37), fr = (t * 3 + i * 0.37) % 1, fl = hash(i, cyc) < 0.6 && fr < 0.35 ? 1 - fr / 0.35 : 0;
    return (<g key={i} transform={`translate(${x},${y}) scale(${dir * 1.15 / s},${1.15 / s})`}>
      <path d="M-4,-2 L26,-8" stroke="#0B0F17" strokeWidth={7} strokeLinecap="round" /><path d="M-4,-2 L26,-8" stroke="#D9DEE7" strokeWidth={3.4} strokeLinecap="round" /><rect x={-14} y={-6} width={20} height={12} rx={3} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.2} />
      <circle cx={-10} cy={7} r={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={1.8} /><circle cx={2} cy={7} r={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={1.8} />
      {fl > 0 && <g><circle cx={32} cy={-9} r={14 * fl + 4} fill="#FF7A1A" fillOpacity={0.55 * fl} /><circle cx={32} cy={-9} r={7 * fl + 2} fill="#FFF4C2" fillOpacity={fl} /></g>}
    </g>);
  })}</g>);
};
// ── дороги, рельсы, трубы ──
const RailPath: React.FC<{d: string; s: number; w?: number; o?: number}> = ({d, s, w = 1, o = 1}) => (<g fill="none" strokeLinejoin="round" opacity={o}><path d={d} stroke={EDGE} strokeWidth={10 * w / s} /><path d={d} stroke="#F2F4F8" strokeWidth={6 * w / s} /><path d={d} stroke={EDGE} strokeWidth={6 * w / s} strokeDasharray={`${10 * w / s} ${10 * w / s}`} /></g>);
const XMark: React.FC<{at: LL; k: number; s: number}> = ({at, k, s}) => { const [x, y] = project(at[0], at[1]); return k <= 0 ? null : <g transform={`translate(${x},${y}) scale(${Easing.out(Easing.back(2))(k) / s})`}><circle r={30} fill="rgba(5,8,15,.92)" stroke="#FF5A4D" strokeWidth={6} /><path d="M-12,-12 L12,12 M12,-12 L-12,12" stroke="#FF5A4D" strokeWidth={8} strokeLinecap="round" /></g>; };
const Lines: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{LINES.map((l, i) => {
  if (t < l.from || t > l.to + 0.5) return null;
  const pr = Math.min(1, (t - l.from) / l.dur), o = Math.min(1, (l.to + 0.5 - t) / 0.5), q = pointAt(l.pts, ease(pr));
  return (<g key={i} opacity={o}>
    {l.kind === 'rail' && <RailPath d={q.d} s={s} w={0.8} />}
    {l.kind === 'ice' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={13 / s} strokeOpacity={0.55} /><path d={q.d} stroke="#FFFFFF" strokeWidth={8 / s} /></g>}
    {l.kind === 'pipe' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={17 / s} /><path d={q.d} stroke="#8A94A6" strokeWidth={11 / s} /><path d={q.d} stroke="#FFC531" strokeWidth={6 / s} strokeDasharray={`${26 / s} ${22 / s}`} strokeDashoffset={-t * 90 / s} /></g>}
    {l.kind === 'sea' && <path d={q.d} fill="none" stroke="#DDEBFA" strokeWidth={4 / s} strokeDasharray={`${16 / s} ${12 / s}`} strokeOpacity={0.8} strokeLinejoin="round" />}
    {pr < 1 && l.kind !== 'sea' && <circle cx={q.x} cy={q.y} r={7 / s} fill="#FFC531" />}
  </g>);
})}</g>);
const LineMarks: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{LINES.map((l, i) => l.x && t < l.to ? <XMark key={i} at={l.x.at} s={s} k={Math.min(1, (t - l.x.t) / 0.35)} /> : null)}</g>);
// ── машины, поезда, корабли, танки, трамваи ──
const Icon: React.FC<{kind: string; load?: boolean; t: number; i: number}> = ({kind, load, t, i}) => {
  if (kind === 'truck') return <g stroke="#0B0F17" strokeWidth={2}><rect x={-20} y={-8} width={25} height={16} rx={2} fill={load ? '#D8C79A' : '#8E9AB0'} /><rect x={6} y={-7} width={12} height={14} rx={3} fill="#2A3142" stroke="#E9EEF5" /><circle cx={22} cy={0} r={3.4} fill="#FFE9A8" stroke="none" /></g>;
  if (kind === 'tank') return <g><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.4} /><path d="M2,0 L30,0" stroke="#D9DEE7" strokeWidth={4} strokeLinecap="round" /><circle r={7} fill="#3A4356" stroke="#D9DEE7" strokeWidth={2.2} /></g>;
  if (kind === 'ship') return <g><path d="M-26,-6 L-46,-12 M-26,6 L-46,12" stroke="#DDEBFA" strokeWidth={2} strokeOpacity={0.6} /><path d="M-24,-8 L12,-8 L25,0 L12,8 L-24,8 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2.2} /><rect x={-12} y={-4} width={14} height={8} rx={2} fill="#A8342D" /></g>;
  if (kind === 'tram') return <g><rect x={-20} y={-8} width={40} height={16} rx={5} fill="#C93A30" stroke="#FFE9A8" strokeWidth={2.4} /><rect x={-14} y={-4} width={7} height={8} fill="#FFE9A8" /><rect x={-3.5} y={-4} width={7} height={8} fill="#FFE9A8" /><rect x={7} y={-4} width={7} height={8} fill="#FFE9A8" /></g>;
  return <g>{[0, 1, 2].map(k => <circle key={k} cx={-28 - k * 15} cy={-15 - k * 6 + Math.sin(t * 6 + k + i) * 2} r={7 + k * 3} fill="#E9EEF5" fillOpacity={0.5 - k * 0.13} />)}<rect x={-24} y={-9} width={42} height={18} rx={4} fill="#1A1E26" stroke="#FFC531" strokeWidth={2.6} />{[0, 1].map(k => <rect key={k} x={-60 - k * 36} y={-8} width={32} height={16} rx={3} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2} />)}</g>;
};
const Movers: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{MOVERS.map((m, mi) => {
  if (t < m.from || t > m.to) return null;
  const o = Math.min(1, (t - m.from) / 0.4, (m.to - t) / 0.4);
  return (<g key={mi} opacity={o}>{Array.from({length: m.n}).map((_, i) => {
    const raw = (t - m.from) * m.v - (m.once ? i * 0.07 : 0) + (m.once ? 0 : i / m.n), u = m.once ? raw : raw % 1; if (u <= 0 || u >= 1) return null;
    const q = pointAt(m.pts, u), fd = Math.min(1, u / 0.04, (1 - u) / 0.04), k = (m.k ?? 1) * 1.05;
    const flip = Math.abs(q.ang) > Math.PI / 2 && m.kind === 'train' ? -1 : 1;
    return <g key={i} transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI}) scale(${k / s},${flip * k / s})`} opacity={fd}><Icon kind={m.kind} load={m.load} t={t} i={i} /></g>;
  })}</g>);
})}</g>);
const NewRail: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < RAIL_ON[0] || t > RAIL_ON[1]) return null;
  const pr = tlAt(RAIL_TL, t), q = pointAt(RAIL_NEW, pr), o = Math.min(1, (RAIL_ON[1] - t) / 0.5);
  return (<g opacity={o}><RailPath d={ptsD(RAIL_TO_LEN, false)} s={s} w={0.8} o={0.55 + 0.45 * sstep(pr, 0.9, 1)} /><RailPath d={q.d} s={s} />{pr < 0.999 && <g><circle cx={q.x} cy={q.y} r={16 / s} fill="#FFC531" fillOpacity={0.35} /><circle cx={q.x} cy={q.y} r={7 / s} fill="#FFC531" /></g>}</g>);
};
// ── симфония: музыканты сходятся к филармонии, потом звук расходится по городу ──
const PHIL = project(CITY.philharm[0], CITY.philharm[1]);
const Music: React.FC<{t: number; s: number}> = ({t, s}) => {
  const g = win(t, T_MUS + 0.2, tw('В этот вечер') + 0.2), a = win(t, T_SYM - 0.4, T_MUS, 0.4, 0.4), b = win(t, T_RADIO, tw('В том же августе') + 0.4);
  return (<g fill="none">
    {g > 0 && GATHER.map((p, i) => { const [x, y] = project(p[0], p[1]), u = Math.min(1, Math.max(0, (t - T_MUS - 0.3 - i * 0.18) / 2.6)), e = ease(u), w = ((t - T_MUS) * 0.35 + i * 0.13) % 1;
      return <g key={i} opacity={g}><path d={`M${x},${y}L${x + (PHIL[0] - x) * e},${y + (PHIL[1] - y) * e}`} stroke="#FFC531" strokeWidth={4 / s} strokeDasharray={`${14 / s} ${10 / s}`} strokeOpacity={0.85} /><circle cx={x} cy={y} r={8 / s} fill="#FFC531" />{u >= 1 && <circle cx={x + (PHIL[0] - x) * w} cy={y + (PHIL[1] - y) * w} r={6 / s} fill="#FFFFFF" />}</g>; })}
    {(a > 0 || b > 0) && [0, 1, 2, 3].map(k => { const u = ((t * 0.55 + k / 4) % 1), r = (20 + u * (b > 0 ? 420 : 190)) / s; return <circle key={'w' + k} cx={PHIL[0]} cy={PHIL[1]} r={r} stroke="#FFC531" strokeWidth={(7 - u * 4) / s} strokeOpacity={0.75 * (1 - u) * Math.max(a, b)} />; })}
    {b > 0 && SPEAKERS.map((p, i) => { const [x, y] = project(p[0], p[1]), u = (t * 0.8 + i * 0.21) % 1, k = Math.min(1, Math.max(0, (t - T_RADIO - 0.5 - i * 0.12) / 0.3)) * b; return k <= 0 ? null : <g key={'s' + i} opacity={k}><circle cx={x} cy={y} r={(10 + u * 34) / s} stroke="#FFE7A8" strokeWidth={3 / s} strokeOpacity={1 - u} /><g transform={`translate(${x},${y}) scale(${1.1 / s})`}><path d="M-8,-5 L-1,-5 L9,-12 L9,12 L-1,5 L-8,5 Z" fill="#1A1E26" stroke="#FFC531" strokeWidth={2.6} strokeLinejoin="round" /></g></g>; })}
  </g>);
};
// ── салют: 24 залпа над Невой ──
const COLS = ['#FF5A4D', '#FFC531', '#7FD6FF', '#9BE37A', '#FFFFFF', '#FF9A3C'];
const Fireworks: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < T_SAL - 0.2 || t > T_COST + 1.6) return null;
  const span = (tw('Впервые за') + 3.4 - T_SAL) / SALVO_N, out: React.ReactNode[] = [];
  for (let i = 0; i < SALVO_N; i++) for (let j = 0; j < 3; j++) {
    const a = t - (T_SAL + i * span + j * 0.09); if (a < 0 || a > 2.1) continue;
    const id = i * 3 + j, [x, y] = project(30.245 + hash(id, 71) * 0.15, 59.915 + hash(id, 72) * 0.045), up = Math.min(1, a / 0.45), cy = y - 60 / s * (1 - Math.pow(1 - up, 2)), col = COLS[id % COLS.length];
    if (up < 1) { out.push(<path key={id} d={`M${x},${y}L${x},${cy}`} stroke="#FFE7A8" strokeWidth={3 / s} strokeLinecap="round" />); continue; }
    const b = a - 0.45, R = (95 + hash(id, 73) * 55) / s * (1 - Math.exp(-b * 3.2)), o = Math.max(0, 1 - b / 1.6), drop = 26 / s * b * b;
    const d = Array.from({length: 18}, (_, k) => { const g = k / 18 * 6.283 + hash(id, 74), r1 = R, r0 = R * 0.62; return `M${f2(x + Math.cos(g) * r0)},${f2(cy + Math.sin(g) * r0 + drop * 0.6)}L${f2(x + Math.cos(g) * r1)},${f2(cy + Math.sin(g) * r1 + drop)}`; }).join('');
    out.push(<g key={id} strokeLinecap="round" fill="none"><path d={d} stroke={col} strokeWidth={9 / s} strokeOpacity={0.22 * o} /><path d={d} stroke={col} strokeWidth={3.6 / s} strokeOpacity={o} />{b < 0.25 && <circle cx={x} cy={cy} r={34 / s * (1 - b / 0.25)} fill="#FFFFFF" fillOpacity={0.8 * (1 - b / 0.25)} />}</g>);
  }
  return <g>{out}</g>;
};
// льдины на Неве весной 1942-го
const FLOES = Array.from({length: 26}, (_, i) => ({la: 59.827 + hash(i, 41) * 0.021, o: (hash(i, 42) - 0.5), r: 0.05 + hash(i, 43) * 0.1, i}));
const Floes: React.FC<{t: number; s: number}> = ({t, s}) => {
  const k = tlAt(FLOE_TL, t); if (k < 0.02) return null;
  return (<g opacity={k}>{FLOES.map(f => { const la = 59.826 + ((f.la - 59.826 + 0.022 - (t * 0.0016) % 0.022) % 0.022), lo = nevaLon(la) + f.o * 0.0068, [x, y] = project(lo, la), d = Array.from({length: 6}, (_, j) => { const a = j / 6 * 6.283 + f.i, r = f.r * (0.7 + hash(f.i, 44 + j) * 0.5); return `${f2(x + Math.cos(a) * r * 1.5)},${f2(y + Math.sin(a) * r)}`; }).join('L'); return <path key={f.i} d={`M${d}Z`} fill="#E6F0FA" stroke="#9DB8D2" strokeWidth={1.4 / s} />; })}</g>);
};

const RELIEF_FILES = ['relief.jpg', 'relief_lad.jpg', 'relief_vol.jpg', 'relief_nv.jpg', 'neva_mask.png', 'neva_land.png'];
const Ov: React.FC<{f: string; b: Box; o: number}> = ({f, b, o}) => o < 0.01 ? null : <image href={staticFile(f)} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={o} />;
export const MapLayer: React.FC = () => {
  const [hRelief] = useState(() => delayRender('relief'));
  useEffect(() => {
    let n = RELIEF_FILES.length;
    const done = () => { if (--n === 0) continueRender(hRelief); };
    RELIEF_FILES.forEach(f => { const im = new window.Image(); im.onload = done; im.onerror = done; im.src = staticFile(f); });
  }, [hRelief]);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = oldT(frame / fps), cam = camAt(oldTSmooth(frame / fps)), z = cam.z, s = BASE * z;
  const vx0 = cam.cx - (CX + 60) / s, vx1 = cam.cx + (W - CX + 60) / s, vy0 = cam.cy - (CY + 60) / s, vy1 = cam.cy + (H - CY + 60) / s;
  const inView = (b: BB) => b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1;
  const boxIn = (b: Box) => b.x + b.w >= vx0 && b.x <= vx1 && b.y + b.h >= vy0 && b.y <= vy1;
  const sw = (px: number) => px / s;
  const T = `translate(${CX},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`;
  const XY = (ll: LL): [number, number] => { const [x, y] = project(ll[0], ll[1]); return [CX + (x - cam.cx) * s, CY + (y - cam.cy) * s]; };

  const enemy = polyD(polyAt(ENEMY_PH, FRONT_TL, t));
  const wedges = WEDGES.filter(w => t >= w.on[0] && t <= w.on[1]).map(w => polyD(polyAt(w.ph, w.tl, t)));
  if (t >= ISK_ON[0] && t <= ISK_ON[1]) wedges.push(wedgeW(xWAt(t)), wedgeE(xEAt(t)));
  const detLad = boxIn(BOX_LAD) ? sstep(z, 2.4, 4.4) : 0, detVol = boxIn(BOX_VOL) ? sstep(z, 2.6, 4.6) : 0, detNv = boxIn(BOX_NV) ? sstep(z, 9, 22) : 0;
  const ice = tlAt(ICE_TL, t), night = tlAt(NIGHT_TL, t), waterC = lerpHex(C.sea, '#9DBBD8', ice), gulfC = lerpHex(C.sea, '#9DBBD8', ice * 0.55), pa = tlAt(PYAT_TL, t), hatchA = tlAt(HATCH_TL, t), orA = tlAt(OR_TLP, t);
  const nLo = tlAt(NEVA_LO_TL, t), nUp = tlAt(NEVA_UP_TL, t);
  const lakeMin = 3.2, riverMin = 20;
  const glow = (d: string, k = 1, w = 1) => (<g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke={C.front} strokeWidth={sw(34 * w)} strokeOpacity={0.16 * k} /><path d={d} stroke={C.front} strokeWidth={sw(17 * w)} strokeOpacity={0.34 * k} /><path d={d} stroke={C.front} strokeWidth={sw(8.5 * w)} strokeOpacity={0.98 * k} /></g>);

  const winIn = inView(WIN_BB), winAll = vx0 > WIN_BB[0] && vx1 < WIN_BB[2] && vy0 > WIN_BB[1] && vy1 < WIN_BB[3];
  const land = (
            <g transform={T}>
              <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sov} />
              {/* линия фронта: свечение под заливкой — видно только на нашей стороне, при сдвиге фронта не мигает */}
              {glow(enemy)}{glow(FIN_D)}
              <path d={enemy} fill={C.fin} /><path d={FIN_D} fill={C.fin} /><path d={NEUTRAL_D} fill={C.fin} />
              {hatchA > 0.01 && <path d={BOTTLE_D} fill="url(#hatch)" clipPath="url(#enemyC)" opacity={hatchA} />}
              {/* западный берег Ладоги севернее истока Невы — всегда наш */}<path d={WEST_D} fill={C.sov} />
              {wedges.length > 0 && <g clipPath="url(#enemyC)">{wedges.map((d, i) => <g key={'wg' + i}>{glow(d)}</g>)}</g>}
              {wedges.map((d, i) => <path key={'wf' + i} d={d} fill={C.sov} />)}
              {orA > 0.01 && <path d={OR_D} fill="#FFC531" fillOpacity={(0.12 + 0.06 * Math.sin(t * 5)) * orA} />}
            </g>
  );

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="enemyC" clipPathUnits="userSpaceOnUse"><path d={enemy} /></clipPath>
            <clipPath id="landC" clipPathUnits="userSpaceOnUse"><path d={LAND_D} transform={T} /></clipPath><clipPath id="winC" clipPathUnits="userSpaceOnUse"><path d={WIN_D} transform={T} /></clipPath>
            <clipPath id="pyC" clipPathUnits="userSpaceOnUse"><path d={PYC_D} /></clipPath><clipPath id="pyL" clipPathUnits="userSpaceOnUse"><path d={PYL_D} /></clipPath>
            <mask id="nevaM" maskUnits="userSpaceOnUse" x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h}><image href={staticFile('neva_mask.png')} x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} preserveAspectRatio="none" /></mask>
            <mask id="landM" maskUnits="userSpaceOnUse" x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h}><image href={staticFile('neva_land.png')} x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} preserveAspectRatio="none" /></mask>
            <pattern id="hatch" patternUnits="userSpaceOnUse" width={HU} height={HU} patternTransform="rotate(45)"><rect width={HU * 0.24} height={HU} fill="#FF8A4C" fillOpacity={0.6} /></pattern>
          </defs>
          <g transform={T}><rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} /></g>
          {/* суша по Natural Earth и окно у Ленинграда — двумя проходами: в одном clipPath браузер их вычитает */}
          {!winAll && <g clipPath="url(#landC)">{land}</g>}
          {winIn && <g clipPath="url(#winC)">{land}</g>}
          <g transform={T}>
            <Ov f="relief.jpg" b={BOX_OV} o={0.97} /><Ov f="relief_lad.jpg" b={BOX_LAD} o={detLad} /><Ov f="relief_vol.jpg" b={BOX_VOL} o={detVol} /><Ov f="relief_nv.jpg" b={BOX_NV} o={detNv} />
            {orA > 0.01 && <path d={OR_D} fill="none" stroke="#FFC531" strokeWidth={sw(4.5)} strokeDasharray={`${sw(18)} ${sw(12)}`} strokeDashoffset={sw(-t * 40)} strokeLinejoin="round" strokeOpacity={orA} />}
            {/* вода поверх рельефа: ровная, без швов растра */}
            <path d={GULF_D} fill={gulfC} fillRule="evenodd" /><path d={LADOGA_D} fill={waterC} /><path d={LAD_ISLES_D} fill={C.sov} />
            {LAKES.map((l, i) => (l.diag * s < lakeMin || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(3, 1.4 + z * 0.15))} strokeOpacity={0.95}>{RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}</g>
            {/* Нева по маске воды; Нева и Волхов линией */}
            <rect x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} fill={waterC} mask="url(#nevaM)" />
            <g fill="none" stroke={lerpHex('#2C68B8', '#9DBBD8', ice)} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={1 - detNv}>
              <path d={NEVA_D} strokeWidth={Math.max(sw(3.4), 0.95)} /><path d={VOLKHOV_D} strokeWidth={Math.max(sw(3.4), 0.7)} />
            </g>
            <Floes t={t} s={s} />
            {/* фронт по руслу Невы */}
            {nLo > 0.01 && glow(NEVA_LO_D, nLo, 0.62)}{nUp > 0.01 && glow(NEVA_UP_D, nUp, 0.62)}
            {/* Невский пятачок */}
            {pa > 0.01 && <g opacity={Math.min(1, pa * 1.6)} transform={`translate(${PC[0]},${PC[1]}) scale(${0.25 + 0.75 * pa},1) translate(${-PC[0]},${-PC[1]})`}>
              <g clipPath="url(#pyC)"><rect x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} fill={waterC} mask="url(#nevaM)" /></g>
              <g clipPath="url(#pyL)"><g mask="url(#landM)"><rect x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} fill={C.sov} /><Ov f="relief.jpg" b={BOX_OV} o={0.97} /><Ov f="relief_nv.jpg" b={BOX_NV} o={detNv} /></g></g>
              {glow(PYE_D, 1, 0.8)}
            </g>}
            {night > 0.01 && <rect x={vx0} y={vy0} width={vx1 - vx0} height={vy1 - vy0} fill="#050A1C" fillOpacity={0.5 * night} />}
            <CityLights t={t} s={s} /><NewRail t={t} s={s} /><Lines t={t} s={s} />
            <Forts t={t} s={s} /><Guns t={t} s={s} /><Boats t={t} s={s} /><Infantry t={t} s={s} /><Movers t={t} s={s} /><LineMarks t={t} s={s} />
            <Explosions t={t} s={s} /><Tracers t={t} s={s} /><Arcs t={t} s={s} /><Music t={t} s={s} /><Fireworks t={t} s={s} />
            {/* стрелки */}
            {PATHS.map((p, i) => {
              if (t < p.from || t > p.to + 0.6) return null;
              const pr = Math.min(1, (t - p.from) / p.dur), o = interpolate(t, [p.to, p.to + 0.6], [1, 0], {extrapolateLeft: 'clamp'});
              const q = pointAt(p.pts, ease(pr)), w = (p.w || 5) / s, ah = Math.max(15, (p.w || 5) * 2.3) / s, dash = p.dash ? p.dash.split(' ').map(v => (parseFloat(v) / s).toString()).join(' ') : undefined;
              return (
                <g key={i} opacity={o}>
                  <path d={q.d} fill="none" stroke={EDGE} strokeWidth={w * 2.0} strokeOpacity={0.75} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {!dash && <path d={q.d} fill="none" stroke={p.color} strokeWidth={w * 2.6} strokeOpacity={0.22} strokeLinecap="round" strokeLinejoin="round" />}
                  <path d={q.d} fill="none" stroke={p.color} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {p.arrow && <polygon points={`${ah},0 ${-ah * 0.7},${-ah * 0.75} ${-ah * 0.7},${ah * 0.75}`} fill={p.color} stroke={EDGE} strokeWidth={w * 0.5} strokeOpacity={0.75} paintOrder="stroke" transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI})`} />}
                  {p.x && pr >= 1 && <XMark at={p.pts[p.pts.length - 1]} k={Math.min(1, (t - p.from - p.dur) / 0.35)} s={s} />}
                </g>
              );
            })}
            {MARKERS.map((m, i) => {
              if (t < m.from || t > m.to) return null;
              const [x, y] = project(m.at[0], m.at[1]), a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5), p1 = Math.min(1, (t - m.from) * 0.8), ringA = p1 < 1 ? Math.min(1, p1 * 6) * (1 - p1) * 0.8 : 0, col = m.color || '#FFFFFF';
              return (<g key={i} opacity={a} transform={`translate(${x},${y})`}>{ringA > 0 && <circle r={(10 + p1 * 40) / s} fill="none" stroke={col} strokeWidth={3 / s} opacity={ringA} />}<circle r={8 / s} fill={col} stroke={C.bg} strokeWidth={2.4 / s} /></g>);
            })}
          </g>
        </svg>
        {/* подписи постоянного размера */}
        {LABELS.map((l, i) => {
          const za = sstep(z, l.z[0] - 0.5, l.z[0]) * (1 - sstep(z, l.z[1], l.z[1] + 0.5)); if (za < 0.02) return null;
          const [X, Y] = XY(l.at); if (X < -300 || X > W + 300 || Y < -100 || Y > H + 100) return null;
          return <div key={'l' + i} style={{position: 'absolute', left: X, top: Y, transform: 'translate(-50%, -50%)', fontFamily: FONT, fontWeight: 800, fontSize: l.sz || 22, letterSpacing: 4, opacity: za, ...(ice > 0.5 && /ЛАДО/.test(l.t) ? {color: '#1B3C61'} : {color: 'rgba(214,224,246,.78)', textShadow: '0 0 5px #05080F, 0 0 2px #05080F'}), whiteSpace: 'nowrap', pointerEvents: 'none'}}>{l.t}</div>;
        })}
        {CHIPS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [X, Y] = XY(m.at), a = Math.min(1, (t - m.from) / 0.3, (m.to - t) / 0.3), col = m.ours ? '#FF6A5A' : '#B8BFCC';
          return <div key={'a' + i} style={{position: 'absolute', left: X, top: Y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * a})`, opacity: a, padding: '6px 18px', borderRadius: 12, background: 'rgba(5,8,15,.92)', border: `4px solid ${col}`, fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#fff', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{m.n}</div>;
        })}
        {RULERS.map((r, i) => {
          if (t < r.from || t > r.to) return null;
          const g = gapAt(t); if (r.dyn && g < 0.6) return null;
          const a = Math.min(1, (t - r.from) / 0.4, (r.to - t) / 0.4), A: LL = r.dyn ? [xWAt(t), LAT_TIP] : r.a, B: LL = r.dyn ? [xEAt(t), LAT_TIP] : r.b;
          const [X1, Y1] = XY(A), [X2, Y2] = XY(B), L = Math.hypot(X2 - X1, Y2 - Y1); if (L < 30) return null;
          const ang = Math.atan2(Y2 - Y1, X2 - X1) * 180 / Math.PI, vert = Math.abs(ang) > 45 && Math.abs(ang) < 135, MX = (X1 + X2) / 2, MY = (Y1 + Y2) / 2, k = Math.min(1, (t - r.from) / 0.6);
          const bar: React.CSSProperties = {position: 'absolute', background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'};
          return <React.Fragment key={'r' + i}><div style={{position: 'absolute', left: X1, top: Y1, width: L * (r.dyn ? 1 : k), height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', opacity: a, pointerEvents: 'none'}}>
            <div style={{...bar, left: 0, right: 0, top: -2, height: 4}} /><div style={{...bar, left: -2, top: -14, width: 4, height: 28}} /><div style={{...bar, right: -2, top: -14, width: 4, height: 28}} />
          </div>
          <div style={{position: 'absolute', left: MX + (vert ? 26 : 0), top: MY + (vert ? 0 : -22), transform: vert ? 'translate(0,-50%)' : 'translate(-50%,-100%)', opacity: a, background: 'rgba(5,8,15,.92)', border: '3px solid #FFC531', borderRadius: 10, padding: '2px 14px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#FFC531', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{r.dyn ? `${Math.round(g)} КМ` : r.label}</div></React.Fragment>;
        })}
        {MARKERS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [X, Y] = XY(m.at), a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5), right = m.side !== 'left';
          if (X < -40 || X > W + 40 || Y < 0 || Y > H + 40) return null;
          return <div key={'m' + i} style={{position: 'absolute', left: X + (right ? 14 : -14), top: Y - 50, transform: right ? 'none' : 'translateX(-100%)', height: 36, lineHeight: '36px', padding: '0 13px', borderRadius: 8, background: 'rgba(5,8,15,.92)', fontFamily: FONT, fontWeight: 800, fontSize: 23, color: m.color || '#fff', whiteSpace: 'nowrap', opacity: a, pointerEvents: 'none'}}>{m.label}</div>;
        })}
      </div>
    </Cam.Provider>
  );
};
