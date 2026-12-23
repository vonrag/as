import {oldT, oldTSmooth} from './warp';
import React, {createContext, useEffect, useState} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {project, ptsD, MAP_W, MAP_H, LAND_D, WIN_D, WIN_BB, GULF_D, NEUTRAL_D, LAKES, LADOGA_D, LAD_ISLES_D, RIVERS, NEVA, NEVA_D, VOLKHOV_D, BOX_OV, BOX_LAD, BOX_ORB, ENEMY_PH, FIN_HELD, NEVA_LO_D, NEVA_UP_D, RING2, CITY} from './geo';
import type {LL, BB, Box} from './geo';
import {CAM, plateShift, PATHS, MARKERS, FRONT_TL, WEDGES, LABELS, FIRES, CHIPS, RULERS, NEVA_LO_TL, NEVA_UP_TL, ICE_TL, NIGHT_TL, LIGHT_TL, POCK_TL, ARCS, MOVERS, LINES, RINGS, COAST_PTS, COAST_T, coastAt, RANGE, T_FORT, ATT, attAt, EYE, ARMY_TL, T_GO, GHOST, GUNS_T, T_SAL, SALVO_N, SAL_END} from './data';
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
  const z = Math.exp(lz / sw);
  return {cx: ax / sw, cy: ay / sw - plateShift(t) / (BASE * z), z};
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
const FIN_D = ptsD(FIN_HELD), PK_D = ptsD(RING2);
const WEST_D = ptsD([[30.9, 59.9655], [31.13, 59.9655], [31.2, 60.05], [31.2, 60.4], [30.9, 60.4]]);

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
// ── дороги, рельсы, трубы ──
const RailPath: React.FC<{d: string; s: number; w?: number; o?: number}> = ({d, s, w = 1, o = 1}) => (<g fill="none" strokeLinejoin="round" opacity={o}><path d={d} stroke={EDGE} strokeWidth={10 * w / s} /><path d={d} stroke="#F2F4F8" strokeWidth={6 * w / s} /><path d={d} stroke={EDGE} strokeWidth={6 * w / s} strokeDasharray={`${10 * w / s} ${10 * w / s}`} /></g>);
const XMark: React.FC<{at: LL; k: number; s: number}> = ({at, k, s}) => { const [x, y] = project(at[0], at[1]); return k <= 0 ? null : <g transform={`translate(${x},${y}) scale(${Easing.out(Easing.back(2))(k) / s})`}><circle r={30} fill="rgba(5,8,15,.92)" stroke="#FF5A4D" strokeWidth={6} /><path d="M-12,-12 L12,12 M12,-12 L-12,12" stroke="#FF5A4D" strokeWidth={8} strokeLinecap="round" /></g>; };
const Lines: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{LINES.map((l, i) => {
  if (t < l.from || t > l.to + 0.5) return null;
  const pr = Math.min(1, (t - l.from) / l.dur), o = Math.min(1, (l.to + 0.5 - t) / 0.5), q = pointAt(l.pts, ease(pr));
  return (<g key={i} opacity={o}>
    {l.kind === 'rail' && <RailPath d={q.d} s={s} w={0.8} />}
    {l.kind === 'ice' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={13 / s} strokeOpacity={0.55} /><path d={q.d} stroke="#FFFFFF" strokeWidth={8 / s} /></g>}
    {l.kind === 'sea' && <path d={q.d} fill="none" stroke="#DDEBFA" strokeWidth={4 / s} strokeDasharray={`${16 / s} ${12 / s}`} strokeOpacity={0.8} strokeLinejoin="round" />}
    {pr < 1 && l.kind !== 'sea' && <circle cx={q.x} cy={q.y} r={7 / s} fill="#FFC531" />}
  </g>);
})}</g>);
// ── машины, поезда, корабли, танки, трамваи ──
const Icon: React.FC<{kind: string; load?: boolean; t: number; i: number}> = ({kind, load, t, i}) => {
  if (kind === 'truck') return <g stroke="#0B0F17" strokeWidth={2}><rect x={-20} y={-8} width={25} height={16} rx={2} fill={load ? '#D8C79A' : '#8E9AB0'} /><rect x={6} y={-7} width={12} height={14} rx={3} fill="#2A3142" stroke="#E9EEF5" /><circle cx={22} cy={0} r={3.4} fill="#FFE9A8" stroke="none" /></g>;
  if (kind === 'tank') return <g><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.4} /><path d="M2,0 L30,0" stroke="#D9DEE7" strokeWidth={4} strokeLinecap="round" /><circle r={7} fill="#3A4356" stroke="#D9DEE7" strokeWidth={2.2} /></g>;
  if (kind === 'ship') return <g><path d="M-26,-6 L-46,-12 M-26,6 L-46,12" stroke="#DDEBFA" strokeWidth={2} strokeOpacity={0.6} /><path d="M-24,-8 L12,-8 L25,0 L12,8 L-24,8 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2.2} /><rect x={-12} y={-4} width={14} height={8} rx={2} fill="#A8342D" /></g>;
  if (kind === 'barge') return <g><path d="M-30,-8 L-50,-14 M-30,8 L-50,14" stroke="#DDEBFA" strokeWidth={2} strokeOpacity={0.6} /><path d="M-30,-10 L22,-10 L32,0 L22,10 L-30,10 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2.2} />{load && [-22, -8, 6].map(x => <rect key={x} x={x} y={-6} width={11} height={12} rx={2} fill="#D8B25A" stroke="#5A3E00" strokeWidth={1.4} />)}</g>;
  if (kind === 'dark') return <g><path d="M-26,-6 L-44,-11 M-26,6 L-44,11" stroke="#8FA8C8" strokeWidth={1.8} strokeOpacity={0.5} /><path d="M-26,-9 L16,-9 L28,0 L16,9 L-26,9 Z" fill="#070B14" stroke="#9FB3CC" strokeWidth={2.4} /><circle cx={-12} cy={0} r={3} fill="#C93A30" /><circle cx={-2} cy={0} r={3} fill="#C93A30" /><circle cx={8} cy={0} r={3} fill="#C93A30" /></g>;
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
const COLS = ['#FF5A4D', '#FFC531', '#7FD6FF', '#9BE37A', '#FFFFFF', '#FF9A3C'];
const Fireworks: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < T_SAL - 0.2 || t > SAL_END + 2.2) return null;
  const span = (SAL_END - T_SAL) / SALVO_N, out: React.ReactNode[] = [];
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

// ── кольца и берег: чертятся на глазах ──
const Rings: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{RINGS.map((r, i) => {
  if (t < r.from || t > r.to) return null;
  const pr = ease(Math.min(1, (t - r.from) / r.dur)), o = Math.min(1, (r.to - t) / 0.4), q = pointAt(r.pts, pr);
  return (<g key={i} opacity={o} fill="none" strokeLinejoin="round" strokeLinecap="round">
    {r.fill && pr >= 0.98 && <path d={ptsD(r.pts)} fill={r.color} fillOpacity={0.14 + 0.07 * Math.sin((t - r.from) * 5)} />}
    <path d={q.d} stroke={EDGE} strokeWidth={13 / s} strokeOpacity={0.6} /><path d={q.d} stroke={r.color} strokeWidth={6.5 / s} />{pr < 0.98 && <circle cx={q.x} cy={q.y} r={10 / s} fill={r.color} />}
  </g>);
})}</g>);
const CoastLine: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < COAST_T[0] || t > COAST_T[2]) return null;
  const q = pointAt(COAST_PTS, coastAt(t)), o = Math.min(1, (COAST_T[2] - t) / 0.4);
  return (<g opacity={o} fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={q.d} stroke="#FFC531" strokeWidth={22 / s} strokeOpacity={0.3} /><path d={q.d} stroke={EDGE} strokeWidth={13 / s} /><path d={q.d} stroke="#FFC531" strokeWidth={8 / s} /><circle cx={q.x} cy={q.y} r={12 / s} fill="#FFFFFF" stroke={EDGE} strokeWidth={3 / s} /></g>);
};
// ── форт: круг досягаемости и орудийная башня ──
const Fort: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < T_FORT[0] || t > T_FORT[1]) return null;
  const [x, y] = project(RANGE.at[0], RANGE.at[1]), a = win(t, T_FORT[0], T_FORT[1]), g = Easing.out(Easing.cubic)(Math.min(1, Math.max(0, (t - RANGE.from) / 1.0))), ro = win(t, RANGE.from, RANGE.to, 0.3, 0.5), sweep = Math.PI / 2 + 0.35 - Math.cos((t - RANGE.from) * 1.3) * 1.0;
  const R = RANGE.r * g, sec = `M${x},${y}L${x + Math.cos(sweep) * R},${y + Math.sin(sweep) * R}A${R},${R} 0 0,0 ${x + Math.cos(sweep - 0.7) * R},${y + Math.sin(sweep - 0.7) * R}Z`;
  return (<g opacity={a}>
    {ro > 0 && <g opacity={ro}><circle cx={x} cy={y} r={R} fill="#FFC531" fillOpacity={0.07} stroke="#FFC531" strokeWidth={4.5 / s} strokeDasharray={`${20 / s} ${13 / s}`} />{R > 1 && <path d={sec} fill="#FFC531" fillOpacity={0.12} />}</g>}
    <g transform={`translate(${x},${y}) scale(${1.25 * (1.5 - 0.5 * Math.min(1, (t - T_FORT[0]) / 0.35)) / s})`}><path d="M0,-24 L21,-12 L21,12 L0,24 L-21,12 L-21,-12 Z" fill="#1A1E26" stroke="#FFC531" strokeWidth={3.6} strokeLinejoin="round" /><circle r={9} fill="#A8342D" stroke="#FFE9A8" strokeWidth={2.4} /><path d="M3,3 L20,18 M-3,4 L8,24" stroke="#FFE9A8" strokeWidth={4} strokeLinecap="round" /></g>
  </g>);
};
// ── 16 контратак: веер стрел из одной точки ──
const Attacks: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < ATT.from - 0.8 || t > ATT.off) return null;
  const [x, y] = project(ATT.at[0], ATT.at[1]), n = attAt(t), o = Math.min(1, (ATT.off - t) / 0.4), dt = (ATT.to - ATT.from) / ATT.n;
  return (<g opacity={o} strokeLinecap="round" fill="none">
    {Array.from({length: n}).map((_, i) => { const k = Math.min(1, (t - ATT.from - i * dt) / 0.22), e = Easing.out(Easing.cubic)(Math.max(0, k)), ord = (i * 7) % 16, a = (8 + ord * 10.2) * Math.PI / 180, L = (165 + (ord % 3) * 38) * e / s, r0 = 34 / s, x1 = x + Math.cos(a) * r0, y1 = y + Math.sin(a) * r0, x2 = x + Math.cos(a) * (r0 + L), y2 = y + Math.sin(a) * (r0 + L), h = 13 / s, hot = i === n - 1;
      return (<g key={i}><path d={`M${x1},${y1}L${x2},${y2}`} stroke={EDGE} strokeWidth={13 / s} strokeOpacity={0.6} /><path d={`M${x1},${y1}L${x2},${y2}`} stroke={hot ? '#FFC531' : '#FF6A5A'} strokeWidth={7.5 / s} /><path d={`M${x2 + Math.cos(a) * h * 1.3},${y2 + Math.sin(a) * h * 1.3}L${x2 + Math.cos(a + 2.2) * h},${y2 + Math.sin(a + 2.2) * h}L${x2 + Math.cos(a - 2.2) * h},${y2 + Math.sin(a - 2.2) * h}Z`} fill={hot ? '#FFC531' : '#FF6A5A'} /></g>); })}
    <circle cx={x} cy={y} r={20 / s} fill="#1A1E26" stroke="#FFFFFF" strokeWidth={4 / s} /><path d={`M${x},${y - 11 / s}L${x},${y + 10 / s}M${x - 8 / s},${y + 3 / s}Q${x},${y + 14 / s} ${x + 8 / s},${y + 3 / s}M${x - 5 / s},${y - 6 / s}L${x + 5 / s},${y - 6 / s}`} stroke="#FFFFFF" strokeWidth={2.8 / s} />
  </g>);
};
// ── наблюдатели на церкви: луч обзора ходит по заливу, ночью почти слеп ──
const Church: React.FC<{t: number; s: number}> = ({t, s}) => {
  const a = win(t, EYE.from, EYE.to); if (a <= 0) return null;
  const [x, y] = project(EYE.at[0], EYE.at[1]), n = Math.min(1, Math.max(0, (t - EYE.night[0]) / 0.6)) * (1 - Math.min(1, Math.max(0, (t - EYE.night[1]) / 0.6)));
  const g = Easing.out(Easing.cubic)(Math.min(1, Math.max(0, (t - EYE.from - 0.5) / 0.9))), R = (52 - 38 * n) * g, c = -Math.PI / 2 - 0.12 + Math.sin((t - EYE.from) * 0.95) * 0.95, w = 0.34, P2 = (v: number) => `${x + Math.cos(v) * R},${y + Math.sin(v) * R}`;
  return (<g opacity={a}>
    {R > 1 && <g><path d={`M${x},${y}L${P2(c - w)}A${R},${R} 0 0,1 ${P2(c + w)}Z`} fill="url(#beam)" fillOpacity={1 - 0.55 * n} /><path d={`M${P2(-Math.PI + 0.35)}A${R},${R} 0 0,1 ${P2(-0.3)}`} fill="none" stroke="#FFE9A8" strokeWidth={3 / s} strokeDasharray={`${12 / s} ${10 / s}`} strokeOpacity={0.7 * (1 - n)} /></g>}
    <g transform={`translate(${x},${y}) scale(${1.35 / s})`}><path d="M-17,22 L-17,-2 L-11,-2 L-11,-10 Q0,-34 11,-10 L11,-2 L17,-2 L17,22 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3} strokeLinejoin="round" /><path d="M0,-25 L0,-38 M-5,-33 L5,-33" stroke="#E9EEF5" strokeWidth={3} /><circle cx={0} cy={-9} r={4.4} fill={n > 0.5 ? '#5A6478' : '#FFC531'} /><rect x={-5} y={8} width={10} height={14} rx={4} fill="#5A6478" /></g>
  </g>);
};
// ── армия на пятачке: значки заполняют плацдарм, 14 января уходят на юг ──
const UNITS = (() => { const out: {x: number; y: number; tank: boolean; k: number}[] = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { const i = r * 9 + c, lo = 29.475 + c * 0.034 + (r % 2) * 0.014 + (hash(i, 81) - 0.5) * 0.008, la = 59.905 - r * 0.0185 + (hash(i, 82) - 0.5) * 0.004; if (lo > 29.70 + (la - 59.83) * 1.0) continue; if (la > 59.895 && lo > 29.66) continue; const [x, y] = project(lo, la); out.push({x, y, tank: i % 4 === 1, k: hash(i, 83)}); } return out.sort((a, b) => a.k - b.k); })();
const Army: React.FC<{t: number; s: number}> = ({t, s}) => {
  const v = tlAt(ARMY_TL, t) * UNITS.length; if (v <= 0 || t > T_GO + 3) return null;
  return (<g>{UNITS.map((u, i) => { const a = Math.min(1, Math.max(0, v - i)) * (1 - Math.min(1, Math.max(0, (t - T_GO - u.k) / 1.6))); if (a <= 0) return null; const m = Math.max(0, t - T_GO - u.k * 0.5), dy = m * m * 3.2;
    return (<g key={i} transform={`translate(${u.x + dy * 0.5},${u.y + dy}) scale(${(1.6 - 0.6 * a) * 0.95 / s})`} opacity={a}>{u.tank ? <g><rect x={-15} y={-9} width={30} height={18} rx={4} fill="#1A1E26" stroke="#FFC531" strokeWidth={2.6} /><path d="M2,0 L24,0" stroke="#FFC531" strokeWidth={3.6} strokeLinecap="round" /><circle r={5.6} fill="#3A4356" stroke="#FFC531" strokeWidth={2} /></g> : [[-9, -6], [0, -8], [9, -5], [-6, 5], [5, 6]].map(([dx, dy2], j) => <circle key={j} cx={dx} cy={dy2} r={4.2} fill="#10151F" stroke="#FFFFFF" strokeWidth={1.8} />)}</g>); })}</g>);
};
// ── орудия, обстреливавшие Ленинград ──
const GunsG: React.FC<{t: number; s: number}> = ({t, s}) => {
  const a = win(t, GUNS_T[0], GUNS_T[1]); if (a <= 0) return null;
  const LP = GHOST.b.map(p => project(p[0], p[1])), AP = GHOST.a.map(p => project(p[0], p[1]));
  return (<g opacity={a} fill="none" strokeLinecap="round">
    {t > GHOST.from && AP.map((p, i) => { const q = LP[i], u = Math.min(1, Math.max(0, (t - GHOST.from - i * 0.13) / 0.6)), o = 1 - Math.min(1, Math.max(0, (t - GHOST.off - i * 0.06) / 0.3)); if (u <= 0 || o <= 0) return null; const hgt = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.24, N = 22, d = 'M' + Array.from({length: N + 1}, (_, k) => { const v = u * k / N; return f2(p[0] + (q[0] - p[0]) * v) + ',' + f2(p[1] + (q[1] - p[1]) * v - 4 * hgt * v * (1 - v)); }).join('L');
      return <g key={'g' + i} opacity={o}><path d={d} stroke={EDGE} strokeWidth={8 / s} strokeOpacity={0.55} /><path d={d} stroke="#D7DEEA" strokeWidth={3.6 / s} strokeDasharray={`${13 / s} ${10 / s}`} />{u >= 1 && <g><circle cx={q[0]} cy={q[1]} r={9 / s} fill="#FF7A1A" /><circle cx={q[0]} cy={q[1]} r={(10 + ((t * 1.4 + i * 0.17) % 1) * 26) / s} stroke="#FF9A3C" strokeWidth={3 / s} strokeOpacity={1 - ((t * 1.4 + i * 0.17) % 1)} /></g>}</g>; })}
    {AP.map((p, i) => { const k = Math.min(1, Math.max(0, (t - GUNS_T[0] - i * 0.09) / 0.3)); return k <= 0 ? null : <g key={i} transform={`translate(${p[0]},${p[1]}) scale(${(1.6 - 0.35 * k) / s})`} opacity={k}><path d="M-6,-2 L24,-14" stroke="#0B0F17" strokeWidth={9} /><path d="M-6,-2 L24,-14" stroke="#D9DEE7" strokeWidth={4.6} /><rect x={-15} y={-7} width={20} height={13} rx={3} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.4} /><circle cx={-5} cy={8} r={6.5} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.4} /></g>; })}
  </g>);
};

// подпись, уходящая за край кадра, плавно гаснет, а не обрезается
const edgeO = (x0: number, x1: number) => sstep(x0, -30, 12) * (1 - sstep(x1, W - 12, W + 30));
const RELIEF_FILES = ['relief.jpg', 'relief_lad.jpg', 'relief_orb.jpg'];
const Ov: React.FC<{f: string; b: Box; o: number}> = ({f, b, o}) => o < 0.01 ? null : <image href={staticFile(f)} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={o} />;
export const MapLayer: React.FC<{cover?: boolean}> = ({cover}) => {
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
  const detLad = boxIn(BOX_LAD) ? sstep(z, 2.4, 4.4) : 0, detOrb = boxIn(BOX_ORB) ? sstep(z, 4.4, 7) : 0;
  const ice = tlAt(ICE_TL, t), night = tlAt(NIGHT_TL, t), waterC = lerpHex(C.sea, '#9DBBD8', ice), gulfC = lerpHex(C.sea, '#9DBBD8', ice * 0.92), pk = tlAt(POCK_TL, t);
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
              {/* западный берег Ладоги севернее истока Невы — всегда наш */}<path d={WEST_D} fill={C.sov} />
              {wedges.length > 0 && <g clipPath="url(#enemyC)">{wedges.map((d, i) => <g key={'wg' + i}>{glow(d)}</g>)}</g>}
              {wedges.map((d, i) => <path key={'wf' + i} d={d} fill={C.sov} />)}
              {pk > 0.01 && <path d={PK_D} fill="#FFC531" fillOpacity={(0.13 + 0.07 * Math.sin(t * 4.2)) * pk} />}
            </g>
  );

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="enemyC" clipPathUnits="userSpaceOnUse"><path d={enemy} /></clipPath>
            <clipPath id="landC" clipPathUnits="userSpaceOnUse"><path d={LAND_D} transform={T} /></clipPath><clipPath id="winC" clipPathUnits="userSpaceOnUse"><path d={WIN_D} transform={T} /></clipPath>
            <radialGradient id="beam" gradientUnits="userSpaceOnUse" cx={project(EYE.at[0], EYE.at[1])[0]} cy={project(EYE.at[0], EYE.at[1])[1]} r={52}><stop offset="0" stopColor="#FFF0B8" stopOpacity={0.75} /><stop offset="0.6" stopColor="#FFE08A" stopOpacity={0.38} /><stop offset="1" stopColor="#FFE08A" stopOpacity={0.12} /></radialGradient>
          </defs>
          <g transform={T}><rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} /></g>
          {/* суша по Natural Earth и окно у Ленинграда — двумя проходами: в одном clipPath браузер их вычитает */}
          {!winAll && <g clipPath="url(#landC)">{land}</g>}
          {winIn && <g clipPath="url(#winC)">{land}</g>}
          <g transform={T}>
            <Ov f="relief.jpg" b={BOX_OV} o={0.97} /><Ov f="relief_lad.jpg" b={BOX_LAD} o={detLad} /><Ov f="relief_orb.jpg" b={BOX_ORB} o={detOrb} />
            {/* вода поверх рельефа: ровная, без швов растра */}
            <path d={GULF_D} fill={gulfC} fillRule="evenodd" /><path d={LADOGA_D} fill={waterC} /><path d={LAD_ISLES_D} fill={C.sov} />
            {LAKES.map((l, i) => (l.diag * s < lakeMin || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(3, 1.4 + z * 0.15))} strokeOpacity={0.95}>{RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}</g>
            <g fill="none" stroke={lerpHex('#2C68B8', '#9DBBD8', ice)} strokeLinecap="round" strokeLinejoin="round">
              <path d={NEVA_D} strokeWidth={Math.max(sw(3.4), 0.95)} /><path d={VOLKHOV_D} strokeWidth={Math.max(sw(3.4), 0.7)} />
            </g>
            {/* фронт по руслу Невы */}
            {nLo > 0.01 && glow(NEVA_LO_D, nLo, 0.62)}{nUp > 0.01 && glow(NEVA_UP_D, nUp, 0.62)}
            {night > 0.01 && <rect x={vx0} y={vy0} width={vx1 - vx0} height={vy1 - vy0} fill="#050A1C" fillOpacity={0.5 * night} />}
            <CityLights t={t} s={s} /><CoastLine t={t} s={s} /><Rings t={t} s={s} /><Fort t={t} s={s} /><Lines t={t} s={s} /><Army t={t} s={s} />
            <Church t={t} s={s} /><Movers t={t} s={s} /><GunsG t={t} s={s} /><Attacks t={t} s={s} />
            <Explosions t={t} s={s} /><Arcs t={t} s={s} /><Fireworks t={t} s={s} />
            {/* стрелки */}
            {PATHS.map((p, i) => {
              if (t < p.from || t > p.to + 0.6) return null;
              const pr = p.tl ? tlAt(p.tl, t) : Math.min(1, (t - p.from) / p.dur), o = interpolate(t, [p.to, p.to + 0.6], [1, 0], {extrapolateLeft: 'clamp'});
              const q = pointAt(p.pts, p.tl ? Math.max(0.001, pr) : ease(pr)), w = (p.w || 5) / s, ah = Math.max(15, (p.w || 5) * 2.3) / s, dash = p.dash ? p.dash.split(' ').map(v => (parseFloat(v) / s).toString()).join(' ') : undefined;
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
          const [X, Y] = XY(l.at), hw = l.t.length * ((l.sz || 22) * 0.74 + 4) / 2, eo = edgeO(X - hw, X + hw) * sstep(Y, 670, 730) * (l.hide ? 1 - win(t, l.hide[0], l.hide[1], 0.3, 0.3) : 1); if (eo < (cover ? 0.95 : 0.02) || X < -300 || X > W + 300 || Y < -100 || Y > H + 100) return null;
          return <div key={'l' + i} style={{position: 'absolute', left: X, top: Y, transform: 'translate(-50%, -50%)', fontFamily: FONT, fontWeight: 800, fontSize: l.sz || 22, letterSpacing: 4, opacity: za * eo, ...(ice > 0.5 && /ЛАДО|ЗАЛИВ|ГУБА|КОТЛ/.test(l.t) ? {color: '#1B3C61'} : {color: 'rgba(214,224,246,.78)', textShadow: '0 0 5px #05080F, 0 0 2px #05080F'}), whiteSpace: 'nowrap', pointerEvents: 'none'}}>{l.t}</div>;
        })}
        {CHIPS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [X, Y] = XY(m.at), a = Math.min(1, (t - m.from) / 0.3, (m.to - t) / 0.3), col = m.ours ? '#FF6A5A' : '#B8BFCC';
          return <div key={'a' + i} style={{position: 'absolute', left: X, top: Y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * a})`, opacity: a, padding: '6px 18px', borderRadius: 12, background: 'rgba(5,8,15,.92)', border: `4px solid ${col}`, fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#fff', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{m.n}</div>;
        })}
        {RULERS.map((r, i) => {
          if (t < r.from || t > r.to) return null;
          const a = Math.min(1, (t - r.from) / 0.4, (r.to - t) / 0.4), A = r.a, B = r.b;
          const [X1, Y1] = XY(A), [X2, Y2] = XY(B), L = Math.hypot(X2 - X1, Y2 - Y1); if (L < 30) return null;
          const ang = Math.atan2(Y2 - Y1, X2 - X1) * 180 / Math.PI, vert = Math.abs(ang) > 45 && Math.abs(ang) < 135, MX = (X1 + X2) / 2, MY = (Y1 + Y2) / 2, k = Math.min(1, (t - r.from) / 0.6);
          const bar: React.CSSProperties = {position: 'absolute', background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'};
          return <React.Fragment key={'r' + i}><div style={{position: 'absolute', left: X1, top: Y1, width: L * k, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', opacity: a, pointerEvents: 'none'}}>
            <div style={{...bar, left: 0, right: 0, top: -2, height: 4}} /><div style={{...bar, left: -2, top: -14, width: 4, height: 28}} /><div style={{...bar, right: -2, top: -14, width: 4, height: 28}} />
          </div>
          <div style={{position: 'absolute', left: MX + (vert ? 26 : 0), top: MY + (vert ? 0 : -22), transform: vert ? 'translate(0,-50%)' : 'translate(-50%,-100%)', opacity: a, background: 'rgba(5,8,15,.92)', border: '3px solid #FFC531', borderRadius: 10, padding: '2px 14px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#FFC531', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{r.label}</div></React.Fragment>;
        })}
        {MARKERS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [X, Y] = XY(m.at), a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5), right = m.side !== 'left', mw = m.label.length * 17.6 + 26, eo = m.below ? edgeO(X - mw / 2, X + mw / 2) : right ? edgeO(X + 14, X + 14 + mw) : edgeO(X - 14 - mw, X - 14);
          if (X < -40 || X > W + 40 || Y < 0 || Y > H + 40) return null;
          return <div key={'m' + i} style={{position: 'absolute', left: X + (m.below ? 0 : right ? 14 : -14), top: m.below ? Y + 16 : Y - 50, transform: m.below ? 'translateX(-50%)' : right ? 'none' : 'translateX(-100%)', height: 36, lineHeight: '36px', padding: '0 13px', borderRadius: 8, background: 'rgba(5,8,15,.92)', fontFamily: FONT, fontWeight: 800, fontSize: 23, color: m.color || '#fff', whiteSpace: 'nowrap', opacity: a * eo, pointerEvents: 'none'}}>{m.label}</div>;
        })}
      </div>
    </Cam.Provider>
  );
};
