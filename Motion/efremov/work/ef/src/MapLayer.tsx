import {oldT, oldTSmooth} from './warp';
import React, {createContext, useEffect, useState} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {project, ptsD, MAP_W, MAP_H, LAKES, RIVERS, VOLGA_D, VAZUZA_D, DNEPR_D, UGRA_D, VORYA_D, BOX_OV, BOX_RZ, BOX_VZ, ENEMY_PH, W33, W_BEL, neckPolys, GROUPS} from './geo';
import type {LL, BB, Box} from './geo';
import {CAM, plateShift, PATHS, MARKERS, FRONT_TL, W33_TL, W33_ON, BEL_TL, BEL_ON, NECK_K, NECK_R, NECK_ON, LABELS, FIRES, CHIPS, RULERS, ICE_TL, FLOOD_TL, NIGHT_TL, ARCS, MOVERS, LINES, RINGS, GAP, LEAVES, CHUTES, GROUPS_T, LOCK} from './data';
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
const inOn = (on: [number, number][], t: number) => on.some(o => t >= o[0] && t <= o[1]);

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
    {l.kind === 'road' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={17 / s} strokeOpacity={0.75} /><path d={q.d} stroke="#F2DDA4" strokeWidth={10 / s} /></g>}
    {l.kind === 'hwy' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={13 / s} strokeOpacity={0.7} /><path d={q.d} stroke="#AEB7C6" strokeWidth={7 / s} /><path d={q.d} stroke={EDGE} strokeWidth={1.8 / s} strokeDasharray={`${10 / s} ${9 / s}`} /></g>}
    {pr < 1 && <circle cx={q.x} cy={q.y} r={7 / s} fill="#FFC531" />}
  </g>);
})}</g>);
// ── машины, поезда, корабли, танки, трамваи ──
const Icon: React.FC<{kind: string; load?: boolean; t: number; i: number}> = ({kind, load, t, i}) => {
  if (kind === 'truck') return <g stroke="#0B0F17" strokeWidth={2}><rect x={-20} y={-8} width={25} height={16} rx={2} fill={load ? '#D8C79A' : '#8E9AB0'} /><rect x={6} y={-7} width={12} height={14} rx={3} fill="#2A3142" stroke="#E9EEF5" /><circle cx={22} cy={0} r={3.4} fill="#FFE9A8" stroke="none" /></g>;
  if (kind === 'tank') return <g><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.4} /><path d="M2,0 L30,0" stroke="#D9DEE7" strokeWidth={4} strokeLinecap="round" /><circle r={7} fill="#3A4356" stroke="#D9DEE7" strokeWidth={2.2} /></g>;
  if (kind === 'plane') return <g><path d="M34,0 Q30,-5 20,-5 L8,-5 L2,-40 L-9,-40 L-8,-5 L-22,-4 L-27,-15 L-33,-15 L-31,0 L-33,15 L-27,15 L-22,4 L-8,5 L-9,40 L2,40 L8,5 L20,5 Q30,5 34,0 Z" fill="#1A1E26" stroke="#FFE9A8" strokeWidth={2.4} strokeLinejoin="round" /><path d="M9,-27 L9,-16 M9,16 L9,27" stroke="#FFE9A8" strokeWidth={3} strokeOpacity={0.5 + 0.5 * Math.sin(t * 40 + i)} /><circle cx={-3} cy={-24} r={3.6} fill="#E2483C" /><circle cx={-3} cy={24} r={3.6} fill="#E2483C" /></g>;
  if (kind === 'foot') return <g>{[[-15, -7], [-15, 7], [-4, -7], [-4, 7], [7, -7], [7, 7], [18, 0]].map(([x, y], j) => <circle key={j} cx={x} cy={y + Math.sin(t * 9 + j * 1.7 + i) * 1.4} r={4.6} fill={j === 6 ? '#FF6A5A' : '#10151F'} stroke="#FFFFFF" strokeWidth={2} />)}</g>;
  if (kind === 'cav') return <g><rect x={-18} y={-12} width={36} height={24} rx={4} fill="#1A1E26" stroke="#FF8A7A" strokeWidth={2.8} /><path d="M-16,10 L16,-10" stroke="#FF8A7A" strokeWidth={3.4} /></g>;
  return <g>{[0, 1, 2].map(k => <circle key={k} cx={-28 - k * 15} cy={-15 - k * 6 + Math.sin(t * 6 + k + i) * 2} r={7 + k * 3} fill="#E9EEF5" fillOpacity={0.5 - k * 0.13} />)}<rect x={-24} y={-9} width={42} height={18} rx={4} fill="#1A1E26" stroke="#FFC531" strokeWidth={2.6} />{[0, 1].map(k => <rect key={k} x={-60 - k * 36} y={-8} width={32} height={16} rx={3} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2} />)}</g>;
};
const Movers: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{MOVERS.map((m, mi) => {
  if (t < m.from || t > m.to) return null;
  const o = Math.min(1, (t - m.from) / 0.4, (m.to - t) / 0.4);
  return (<g key={mi} opacity={o}>{Array.from({length: m.n}).map((_, i) => {
    const raw = (t - m.from) * m.v - (m.once ? i * (m.gap ?? 0.07) : 0) + (m.once ? 0 : i / m.n), u = m.once ? raw : raw % 1; if (u <= 0 || u >= 1) return null;
    const q = pointAt(m.pts, u), fd = Math.min(1, u / 0.04, (1 - u) / 0.04), k = (m.k ?? 1) * 1.05;
    const flip = Math.abs(q.ang) > Math.PI / 2 && m.kind === 'train' ? -1 : 1;
    return <g key={i} transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI}) scale(${k / s},${flip * k / s})`} opacity={fd}><Icon kind={m.kind} load={m.load} t={t} i={i} /></g>;
  })}</g>);
})}</g>);
// ── кольца: чертятся на глазах ──
const Rings: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{RINGS.map((r, i) => {
  if (t < r.from || t > r.to) return null;
  const pr = ease(Math.min(1, (t - r.from) / r.dur)), o = Math.min(1, (r.to - t) / 0.4), q = pointAt(r.pts, pr);
  return (<g key={i} opacity={o} fill="none" strokeLinejoin="round" strokeLinecap="round">
    {r.fill && pr >= 0.98 && <path d={ptsD(r.pts)} fill={r.color} fillOpacity={0.14 + 0.07 * Math.sin((t - r.from) * 5)} />}
    <path d={q.d} stroke={EDGE} strokeWidth={13 / s} strokeOpacity={0.6} strokeDasharray={r.dash ? `${18 / s} ${14 / s}` : undefined} /><path d={q.d} stroke={r.color} strokeWidth={6.5 / s} strokeDasharray={r.dash ? `${18 / s} ${14 / s}` : undefined} />{pr < 0.98 && <circle cx={q.x} cy={q.y} r={10 / s} fill={r.color} />}
  </g>);
})}</g>);
// ── разрыв в обороне: светлая полоса пробегает по бреши ──
const Gap: React.FC<{t: number; s: number}> = ({t, s}) => {
  const a = win(t, GAP.from, GAP.to, 0.5, 0.5); if (a <= 0) return null;
  const q = pointAt(GAP.pts, ease(Math.min(1, (t - GAP.from) / 0.9))), pl = 0.5 + 0.5 * Math.sin((t - GAP.from) * 5);
  return (<g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke="#FFC531" strokeWidth={44 / s} strokeOpacity={(0.16 + 0.14 * pl) * a} /><path d={q.d} stroke="#FFC531" strokeWidth={22 / s} strokeOpacity={(0.25 + 0.2 * pl) * a} /><path d={q.d} stroke="#FFF0B8" strokeWidth={6 / s} strokeOpacity={0.95 * a} strokeDasharray={`${4 / s} ${16 / s}`} strokeDashoffset={-(t * 60) / s} /></g>);
};
// ── парашюты ──
type Ch = {t: number; x: number; y: number; cargo: boolean};
const CHS: Ch[] = (() => { const out: Ch[] = []; CHUTES.forEach((z, zi) => { const n = Math.floor((z.to - z.from) * z.r); for (let i = 0; i < n; i++) { const [x, y] = project(z.c[0] + (hash(i, 21 + zi) * 2 - 1) * z.d[0], z.c[1] + (hash(i, 31 + zi) * 2 - 1) * z.d[1]); out.push({t: z.from + i / z.r, x, y, cargo: !!z.cargo}); } }); return out; })();
const Chutes: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{CHS.map((c, i) => {
  const a = t - c.t; if (a < 0 || a > 2.6) return null;
  const u = Math.min(1, a / 1.7), o = Math.min(1, a / 0.2) * Math.min(1, (2.6 - a) / 0.6), k = (1.9 - 0.75 * u) / s, sway = Math.sin(a * 3.4 + i) * 7 * (1 - u) / s, y = c.y - 95 * (1 - u) * (1 - u) / s;
  return (<g key={i} transform={`translate(${c.x + sway},${y}) scale(${k})`} strokeLinejoin="round"><path d="M-17,-14 Q-17,-34 0,-34 Q17,-34 17,-14 Q8,-19 0,-14 Q-8,-19 -17,-14 Z" fill="#F3F1E6" fillOpacity={o} stroke="#0B0F17" strokeOpacity={o} strokeWidth={2} /><path d="M-16,-14 L0,3 L16,-14 M0,-14 L0,3" fill="none" stroke="#F3F1E6" strokeWidth={1.6} strokeOpacity={0.9 * o} />
    {c.cargo ? <rect x={-7} y={1} width={14} height={12} rx={2} fill="#D8B25A" fillOpacity={o} stroke="#3E2A00" strokeOpacity={o} strokeWidth={2} /> : <circle cx={0} cy={6} r={5} fill="#FF6A5A" fillOpacity={o} stroke="#0B0F17" strokeOpacity={o} strokeWidth={2} />}</g>);
})}</g>);
// ── листовки: кружась, падают на котёл и остаются лежать ──
const Leaves: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < LEAVES.from || t > LEAVES.to) return null;
  const off = Math.min(1, (LEAVES.to - t) / 0.5);
  return (<g>{Array.from({length: LEAVES.n}, (_, i) => {
    const a = t - LEAVES.from - i * 0.11; if (a < 0) return null;
    const g = hash(i, 41) * 6.283, r = Math.sqrt(hash(i, 42)), [x, y] = project(LEAVES.c[0] + Math.cos(g) * r * LEAVES.d[0], LEAVES.c[1] + Math.sin(g) * r * LEAVES.d[1]), u = Math.min(1, a / 2.2), h = 1 - u, sw = Math.sin(a * 4 + i * 1.3) * 26 * h / s, o = Math.min(1, a / 0.25) * off, k = (1.15 + 0.7 * h) / s;
    return (<g key={i} transform={`translate(${x + sw},${y - 230 * h / s}) rotate(${Math.sin(a * 4 + i) * 38 * h + (hash(i, 43) - 0.5) * 50}) scale(${k},${k * (0.55 + 0.45 * Math.abs(Math.cos(a * 3.4 * (h > 0 ? 1 : 0))))})`}><rect x={-9} y={-12} width={18} height={24} rx={1.5} fill="#EFE6C8" fillOpacity={o} stroke="#0B0F17" strokeWidth={2} strokeOpacity={o} /><path d="M-5,-6 L5,-6 M-5,-1 L5,-1 M-5,4 L2,4" stroke="#5A4A2A" strokeWidth={2} strokeOpacity={o} /></g>);
  })}</g>);
};
// ── группы, идущие к своим через Угру: одни доходят, другие гибнут по дороге ──
const Groups: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{GROUPS_T.map((w, wi) => t < w[0] || t > w[1] ? null : <g key={wi} fill="none" strokeLinecap="round" strokeLinejoin="round">{GROUPS.map((g, i) => {
  const a = t - w[0] - i * 0.16; if (a <= 0) return null;
  const u = ease(Math.min(1, a / 2.5)), lim = g.ok ? 1 : 0.62 + hash(i, 91) * 0.2, q = pointAt(g.p, Math.min(u, lim)), dead = !g.ok && u >= lim, o = Math.min(1, (w[1] - t) / 0.4), col = g.ok ? '#FFC531' : '#FF6A5A', k = Math.min(1, Math.max(0, (a - 1.55) / 0.35));
  return (<g key={i}><path d={q.d} stroke={EDGE} strokeWidth={10 / s} strokeOpacity={0.6 * o} /><path d={q.d} stroke={col} strokeWidth={5 / s} strokeOpacity={(dead ? 0.55 : 1) * o} strokeDasharray={`${13 / s} ${9 / s}`} />
    {dead ? <path transform={`translate(${q.x},${q.y}) scale(${(1.6 - 0.6 * k) / s})`} d="M-11,-11 L11,11 M11,-11 L-11,11" stroke="#FF5A4D" strokeWidth={7} strokeOpacity={k * o} /> : <g transform={`translate(${q.x},${q.y}) scale(${1.15 / s})`}>{[[-9, -5], [-9, 6], [2, -7], [2, 6], [12, 0]].map(([x, y], j) => <circle key={j} cx={x} cy={y} r={5} fill={g.ok ? '#FFC531' : '#10151F'} fillOpacity={o} stroke={g.ok ? '#10151F' : '#FFFFFF'} strokeOpacity={o} strokeWidth={2} />)}</g>}</g>);
})}</g>)}</g>);
// ── дверь захлопнулась: замок на месте коридора ──
const Lock: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < LOCK.from || t > LOCK.to) return null;
  const [x, y] = project(LOCK.at[0], LOCK.at[1]), k = Math.min(1, (t - LOCK.from) / 0.38), e = Easing.out(Easing.back(1.8))(k), o = Math.min(1, (LOCK.to - t) / 0.4), sh = Math.min(1, Math.max(0, (t - LOCK.from - 0.45) / 0.18)), w = Math.min(1, Math.max(0, (t - LOCK.from - 0.5) / 0.7));
  return (<g transform={`translate(${x},${y}) scale(${1.25 * (1.9 - 0.9 * e) / s})`}>{w > 0 && w < 1 && <circle r={40 + 90 * w} fill="none" stroke="#FF5A4D" strokeWidth={7} strokeOpacity={0.8 * (1 - w)} />}
    <path d={`M-15,-8 L-15,${-24 - 10 * (1 - sh)} Q-15,${-42 - 10 * (1 - sh)} 0,${-42 - 10 * (1 - sh)} Q15,${-42 - 10 * (1 - sh)} 15,${-24 - 10 * (1 - sh)} L15,${-8 - 10 * (1 - sh)}`} fill="none" stroke="#0B0F17" strokeWidth={14} strokeOpacity={o} /><path d={`M-15,-8 L-15,${-24 - 10 * (1 - sh)} Q-15,${-42 - 10 * (1 - sh)} 0,${-42 - 10 * (1 - sh)} Q15,${-42 - 10 * (1 - sh)} 15,${-24 - 10 * (1 - sh)} L15,${-8 - 10 * (1 - sh)}`} fill="none" stroke="#E9EEF5" strokeWidth={7.5} strokeOpacity={o} />
    <rect x={-27} y={-10} width={54} height={42} rx={8} fill="#E2483C" fillOpacity={o} stroke="#0B0F17" strokeWidth={4} strokeOpacity={o} /><path d="M0,4 L0,18" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeOpacity={o} /></g>);
};

// подпись, уходящая за край кадра, плавно гаснет, а не обрезается
const edgeO = (x0: number, x1: number) => sstep(x0, -30, 12) * (1 - sstep(x1, W - 12, W + 30));
const RELIEF_FILES = ['relief.jpg', 'relief_rz.jpg', 'relief_vz.jpg'];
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
  const on33 = inOn(W33_ON, t), onB = inOn(BEL_ON, t);
  const wedges = [...(on33 ? [polyD(polyAt(W33, W33_TL, t))] : []), ...(onB ? [polyD(polyAt(W_BEL, BEL_TL, t))] : []), ...(t >= NECK_ON[0] && t <= NECK_ON[1] ? neckPolys(tlAt(NECK_K, t), tlAt(NECK_R, t)).map(polyD) : [])];
  const detRz = boxIn(BOX_RZ) ? sstep(z, 2.6, 4.6) : 0, detVz = boxIn(BOX_VZ) ? sstep(z, 5, 8) : 0;
  const ice = tlAt(ICE_TL, t), night = tlAt(NIGHT_TL, t), flood = tlAt(FLOOD_TL, t), rivC = lerpHex('#3B7BD0', '#B4CDE6', ice), bigC = lerpHex('#2C68B8', '#9DBBD8', ice * 0.8);
  const riverMin = 26, ugW = Math.max(sw(4.5), 0.42), ugO = sstep(z, 3.6, 5.2);
  const glow = (d: string, k = 1, w = 1) => (<g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke={C.front} strokeWidth={sw(34 * w)} strokeOpacity={0.16 * k} /><path d={d} stroke={C.front} strokeWidth={sw(17 * w)} strokeOpacity={0.34 * k} /><path d={d} stroke={C.front} strokeWidth={sw(8.5 * w)} strokeOpacity={0.98 * k} /></g>);

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <defs><clipPath id="enemyC" clipPathUnits="userSpaceOnUse"><path d={enemy} /></clipPath></defs>
          <g transform={T}>
            <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sov} />
            {/* линия фронта: свечение под заливкой — видно только на нашей стороне, при сдвиге фронта не мигает */}
            {glow(enemy)}<path d={enemy} fill={C.fin} />
            {wedges.length > 0 && <g clipPath="url(#enemyC)">{wedges.map((d, i) => <g key={'wg' + i}>{glow(d)}</g>)}</g>}
            {wedges.map((d, i) => <path key={'wf' + i} d={d} fill={C.sov} />)}
          </g>
          <g transform={T}>
            <Ov f="relief.jpg" b={BOX_OV} o={0.97} /><Ov f="relief_rz.jpg" b={BOX_RZ} o={detRz} /><Ov f="relief_vz.jpg" b={BOX_VZ} o={detVz} />
            {LAKES.map((l, i) => (l.diag * s < 3.2 || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(3, 1.4 + z * 0.15))} strokeOpacity={0.95}>{RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}</g>
            <g fill="none" stroke={bigC} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(3.4)}><path d={VOLGA_D} /><path d={VAZUZA_D} /><path d={DNEPR_D} /></g>
            {/* Угра и Воря: зимой подо льдом, в апреле разливаются */}
            {ugO > 0.01 && <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeOpacity={ugO}>
              {flood > 0.01 && <path d={UGRA_D} stroke="#7FB6F2" strokeWidth={ugW + sw(34) * flood + 0.5 * flood} strokeOpacity={0.3 * flood * ugO} />}
              <path d={VORYA_D} stroke={EDGE} strokeWidth={ugW * 0.65 + sw(2.4) + sw(8) * flood} strokeOpacity={0.5 * ugO} /><path d={VORYA_D} stroke={rivC} strokeWidth={ugW * 0.65 + sw(8) * flood} />
              <path d={UGRA_D} stroke={EDGE} strokeWidth={ugW + sw(3) + sw(22) * flood} strokeOpacity={0.5 * ugO} /><path d={UGRA_D} stroke={rivC} strokeWidth={ugW + sw(22) * flood} />
              {flood > 0.15 && <path d={UGRA_D} stroke="#CFE6FF" strokeWidth={sw(3.4)} strokeDasharray={`${sw(16)} ${sw(34)}`} strokeDashoffset={-sw(t * 70)} strokeOpacity={0.75 * flood * ugO} />}
            </g>}
            {night > 0.01 && <rect x={vx0} y={vy0} width={vx1 - vx0} height={vy1 - vy0} fill="#050A1C" fillOpacity={0.5 * night} />}
            <Gap t={t} s={s} /><Rings t={t} s={s} /><Lines t={t} s={s} /><Groups t={t} s={s} />
            {/* стрелки */}
            {PATHS.map((p, i) => {
              if (t < p.from || t > p.to + 0.6) return null;
              const pr = p.f ? p.f(t) : p.tl ? tlAt(p.tl, t) : Math.min(1, (t - p.from) / p.dur), o = interpolate(t, [p.to, p.to + 0.6], [1, 0], {extrapolateLeft: 'clamp'});
              const q = pointAt(p.pts, p.tl || p.f ? Math.max(0.001, pr) : ease(pr)), w = (p.w || 5) / s, ah = Math.max(15, (p.w || 5) * 2.3) / s, dash = p.dash ? p.dash.split(' ').map(v => (parseFloat(v) / s).toString()).join(' ') : undefined;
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
            <Movers t={t} s={s} /><Explosions t={t} s={s} /><Arcs t={t} s={s} /><Leaves t={t} s={s} /><Chutes t={t} s={s} /><Lock t={t} s={s} />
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
          return <div key={'l' + i} style={{position: 'absolute', left: X, top: Y, transform: 'translate(-50%, -50%)', fontFamily: FONT, fontWeight: 800, fontSize: l.sz || 22, letterSpacing: 4, opacity: za * eo, color: l.col ?? 'rgba(214,224,246,.78)', textShadow: '0 0 5px #05080F, 0 0 2px #05080F', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{l.t}</div>;
        })}
        {CHIPS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [X, Y] = XY(typeof m.at === 'function' ? m.at(t) : m.at), a = Math.min(1, (t - m.from) / 0.3, (m.to - t) / 0.3), col = m.ours ? '#FF6A5A' : '#B8BFCC';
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
