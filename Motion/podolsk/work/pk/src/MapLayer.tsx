import {oldT, oldTSmooth} from './warp';
import React, {createContext, useEffect, useState} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {project, ptsD, MAP_W, MAP_H, LAND_D, NEUTRAL_D, LAKES, RIVERS, BIG, DNEPR_D, LOCAL, BOX_OV, BOX_MID, BOX_SM, BOX_IL, ENEMY_PH, BRIDGES, CELLS, DEF, PILLS, COLUMN15, DOT_LL} from './geo';
import type {LL, BB, Box} from './geo';
import {CAM, plateShift, PATHS, MARKERS, frontAt, LABELS, FIRES, CHIPS, RULERS, NIGHT_TL, ARCS, MOVERS, LINES, RINGS, DEF_ON, PILL_T0, PILL_DEAD, T_NOCH, T_MOST, T_VR, T_GL, T_OR, T_15, T_FLAG, T_OBM, T_RAS, T_ZP, T_UY, T_ODN, T_2D, T_SER, T_ALE, T_SAR, T_BYU, T_ZAM, T_STR, T_VEC, T_GRA, T_OST} from './data';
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
function enemyAt(t: number): [number, number][] {
  const q = frontAt(t), A = ENEMY_PH[q.a], B = ENEMY_PH[q.b];
  if (A === B || q.u <= 0) return A;
  return A.map((p, i): [number, number] => [p[0] + (B[i][0] - p[0]) * q.u, p[1] + (B[i][1] - p[1]) * q.u]);
}
const f2 = (v: number) => (Math.round(v * 1000) / 1000).toString();
const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const EDGE = '#05080F';
const polyD = (P: [number, number][]) => 'M' + P.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + 'Z';
const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const lerpHex = (a: string, b: string, u: number) => { const p = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(',')})`; };
const win = (t: number, a: number, b: number, i = 0.4, o = 0.4) => Math.max(0, Math.min(1, (t - a) / i, (b - t) / o));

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
const Lines: React.FC<{t: number; s: number; hK: number}> = ({t, s, hK}) => (<g>{LINES.map((l, i) => {
  if (t < l.from || t > l.to + 0.5) return null;
  const pr = Math.min(1, (t - l.from) / l.dur), o = Math.min(1, (l.to + 0.5 - t) / 0.5), q = pointAt(l.pts, ease(pr));
  return (<g key={i} opacity={o}>
    {l.kind === 'rail' && <RailPath d={q.d} s={s} w={0.8} />}
    {l.kind === 'road' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={17 / s} strokeOpacity={0.75} /><path d={q.d} stroke="#F2DDA4" strokeWidth={10 / s} /></g>}
    {l.kind === 'hwy' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={13 * hK / s} strokeOpacity={0.7} /><path d={q.d} stroke="#AEB7C6" strokeWidth={7 * hK / s} /><path d={q.d} stroke={EDGE} strokeWidth={1.8 * hK / s} strokeDasharray={`${10 / s} ${9 / s}`} /></g>}
    {l.kind === 'wire' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={12 / s} strokeOpacity={0.75} /><path d={q.d} stroke="#FFC531" strokeWidth={5 / s} /><path d={q.d} stroke="#FFFFFF" strokeWidth={9 / s} strokeDasharray={`${16 / s} ${70 / s}`} strokeDashoffset={-(t * 170) / s} /></g>}
    {pr < 1 && <circle cx={q.x} cy={q.y} r={7 / s} fill="#FFC531" />}
  </g>);
})}</g>);
// ── машины, поезда, корабли, танки, трамваи ──
const Icon: React.FC<{kind: string; load?: boolean; enemy?: boolean; t: number; i: number}> = ({kind, load, enemy, t, i}) => {
  if (kind === 'truck') return <g stroke="#0B0F17" strokeWidth={2}><rect x={-20} y={-8} width={25} height={16} rx={2} fill={load ? '#D8C79A' : '#8E9AB0'} /><rect x={6} y={-7} width={12} height={14} rx={3} fill="#2A3142" stroke="#E9EEF5" /><circle cx={22} cy={0} r={3.4} fill="#FFE9A8" stroke="none" /></g>;
  if (kind === 'gtruck') return <g stroke="#10151F" strokeWidth={2.2}><rect x={-20} y={-8.5} width={25} height={17} rx={2} fill={i % 3 === 1 ? '#7C869A' : '#A9B1C0'} /><path d="M-13,-8 L-13,8 M-6,-8 L-6,8" strokeWidth={1.6} strokeOpacity={0.55} /><rect x={6} y={-7.5} width={13} height={15} rx={3} fill="#C9CED8" /><circle cx={22} cy={0} r={3} fill="#FFE9A8" stroke="none" /></g>;
  if (kind === 'car') return <g><rect x={-20} y={-10} width={40} height={20} rx={8} fill="#10151F" stroke="#FFFFFF" strokeWidth={2.6} /><rect x={-9} y={-7} width={17} height={14} rx={4} fill="#A9C4E6" /><circle cx={21} cy={-5} r={2.8} fill="#FFE9A8" /><circle cx={21} cy={5} r={2.8} fill="#FFE9A8" /><rect x={-14} y={-3.4} width={5} height={6.8} fill="#E2483C" /></g>;
  if (kind === 'aid') return <g strokeLinejoin="round"><rect x={-19} y={-12} width={38} height={24} rx={4} fill="#F4F6FA" stroke="#0B0F17" strokeWidth={2.4} /><path d="M0,-8 L0,8 M-8,0 L8,0" stroke="#D8322A" strokeWidth={5.5} /></g>;
  if (kind === 'tank' && enemy) return <g><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#5A6476" stroke="#10151F" strokeWidth={2.6} /><path d="M2,0 L30,0" stroke="#10151F" strokeWidth={7} strokeLinecap="round" /><path d="M2,0 L30,0" stroke="#C9CED8" strokeWidth={4} strokeLinecap="round" /><circle r={7} fill="#C9CED8" stroke="#10151F" strokeWidth={2.2} /></g>;
  if (kind === 'tank') return <g><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.4} /><path d="M2,0 L30,0" stroke="#D9DEE7" strokeWidth={4} strokeLinecap="round" /><circle r={7} fill="#3A4356" stroke="#D9DEE7" strokeWidth={2.2} /></g>;
  if (kind === 'plane' && enemy) return <g><path d="M34,0 Q30,-5 20,-5 L8,-5 L2,-40 L-9,-40 L-8,-5 L-22,-4 L-27,-15 L-33,-15 L-31,0 L-33,15 L-27,15 L-22,4 L-8,5 L-9,40 L2,40 L8,5 L20,5 Q30,5 34,0 Z" fill="#C9CED8" stroke="#10151F" strokeWidth={2.6} strokeLinejoin="round" /><path d="M-3,-30 L-3,-18 M-9,-24 L3,-24 M-3,18 L-3,30 M-9,24 L3,24" stroke="#10151F" strokeWidth={3.4} /><path d="M35,-7 L35,7" stroke="#F2F4F8" strokeWidth={2.4} strokeOpacity={0.5 + 0.5 * Math.sin(t * 40 + i)} /></g>;
  if (kind === 'plane') return <g><path d="M34,0 Q30,-5 20,-5 L8,-5 L2,-40 L-9,-40 L-8,-5 L-22,-4 L-27,-15 L-33,-15 L-31,0 L-33,15 L-27,15 L-22,4 L-8,5 L-9,40 L2,40 L8,5 L20,5 Q30,5 34,0 Z" fill="#1A1E26" stroke="#FFE9A8" strokeWidth={2.4} strokeLinejoin="round" /><path d="M9,-27 L9,-16 M9,16 L9,27" stroke="#FFE9A8" strokeWidth={3} strokeOpacity={0.5 + 0.5 * Math.sin(t * 40 + i)} /><circle cx={-3} cy={-24} r={3.6} fill="#E2483C" /><circle cx={-3} cy={24} r={3.6} fill="#E2483C" /></g>;
  if (kind === 'foot') return <g>{[[-15, -7], [-15, 7], [-4, -7], [-4, 7], [7, -7], [7, 7], [18, 0]].map(([x, y], j) => <circle key={j} cx={x} cy={y + Math.sin(t * 9 + j * 1.7 + i) * 1.4} r={4.6} fill={j === 6 ? '#FF6A5A' : '#10151F'} stroke="#FFFFFF" strokeWidth={2} />)}</g>;
  if (kind === 'cav') return <g><rect x={-18} y={-12} width={36} height={24} rx={4} fill="#1A1E26" stroke="#FF8A7A" strokeWidth={2.8} /><path d="M-16,10 L16,-10" stroke="#FF8A7A" strokeWidth={3.4} /></g>;
  return <g>{[0, 1, 2].map(k => <circle key={k} cx={-28 - k * 15} cy={-15 - k * 6 + Math.sin(t * 6 + k + i) * 2} r={7 + k * 3} fill="#E9EEF5" fillOpacity={0.5 - k * 0.13} />)}<rect x={-24} y={-9} width={42} height={18} rx={4} fill="#1A1E26" stroke="#FFC531" strokeWidth={2.6} />{[0, 1].map(k => <rect key={k} x={-60 - k * 36} y={-8} width={32} height={16} rx={3} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2} />)}</g>;
};
const Movers: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{MOVERS.map((m, mi) => {
  if (t < m.from || t > m.to) return null;
  const o = Math.min(1, (t - m.from) / 0.4, (m.to - t) / 0.4);
  return (<g key={mi} opacity={o}>{Array.from({length: m.n}).map((_, i) => {
    const raw = (t - m.from) * m.v - (m.once ? i * (m.gap ?? 0.07) : 0) + (m.once ? 0 : i / m.n), u = m.f ? m.f(t) - 0.02 - (i + 0.6) * (m.gap ?? 0.07) : m.once ? raw : raw % 1; if (u <= 0 || u >= 1) return null;
    const q = pointAt(m.pts, u), fd = Math.min(1, u / 0.04, (1 - u) / 0.04), k = (m.k ?? 1) * 1.05;
    const flip = Math.abs(q.ang) > Math.PI / 2 && m.kind === 'train' ? -1 : 1;
    return <g key={i} transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI}) scale(${k / s},${flip * k / s})`} opacity={fd}><Icon kind={m.kind} load={m.load} enemy={m.enemy} t={t} i={i} /></g>;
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
// ── городки и деревни: кварталы сереют, когда до них доходит фронт ──
const inside = (P: [number, number][], x: number, y: number) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const cellD = (c: (typeof CELLS)[number]) => `M${f2(c.x - c.w / 2)},${f2(c.y - c.h / 2)}h${f2(c.w)}v${f2(c.h)}h${f2(-c.w)}Z`;
const Town: React.FC<{s: number; en: [number, number][]; bb: BB}> = ({s, en, bb}) => {
  const vis = CELLS.filter(c => c.S * s > 4 && c.x > bb[0] && c.x < bb[2] && c.y > bb[1] && c.y < bb[3]); if (!vis.length) return null;
  const g = vis.map(c => inside(en, c.x, c.y));
  return (<g strokeLinejoin="round">{[...new Set(vis.map(c => c.S))].map(S => { const o = sstep(S * s, 4, 8), w = Math.min(2 / s, S * 0.12), D = (f: boolean) => vis.filter((c, i) => c.S === S && g[i] === f).map(cellD).join('');
    return (<g key={S}><path d={D(false)} fill="#F0604F" fillOpacity={0.96 * o} stroke="#2A0E0C" strokeOpacity={0.85 * o} strokeWidth={w} /><path d={D(true)} fill="#98A2B4" fillOpacity={0.96 * o} stroke="#10151F" strokeOpacity={0.85 * o} strokeWidth={w} /></g>); })}</g>); };
// ── мосты Варшавского шоссе: курсанты и десантники взрывают их, отходя на восток ──
const BR_T = [T_MOST - 0.1, T_MOST + 0.65, T_MOST + 1.35];
const Bridge: React.FC<{t: number; s: number; o: number}> = ({t, s, o}) => { if (o < 0.02 || t < T_NOCH - 0.6 || t > T_GL + 1.4) return null; const al = o * Math.min(1, (t - T_NOCH + 0.6) / 0.4, (T_GL + 1.4 - t) / 0.4);
  return (<g opacity={al}>{BRIDGES.map((B, bi) => { const a = t - BR_T[bi], br = a > 0 ? Math.min(1, a / 0.35) : 0, L = 30, k = 1.1, fl = a > 0 ? Math.max(0, 1 - a / 0.22) : 0, w1 = a > 0 ? Math.min(1, a / 0.9) : 0;
    const half = (d: number) => <g transform={`translate(0,${d * L}) rotate(${d * -16 * br})`}><rect x={-10} y={d > 0 ? -L + 1 + 12 * br : 0} width={20} height={L - 1 - 12 * br} fill="#F2F4F8" stroke="#0B0F17" strokeWidth={3} /></g>;
    return (<g key={bi} transform={`translate(${B.x},${B.y}) rotate(${B.a * 180 / Math.PI}) scale(${k / s})`}>{half(-1)}{half(1)}
      {a > 0 && w1 < 1 && <><circle r={18 + 150 * w1} fill="none" stroke="#FFE9A8" strokeWidth={10 * (1 - w1) + 1} strokeOpacity={1 - w1} /><circle r={18 + 56 * w1} fill="#FF7A1A" fillOpacity={0.9 * (1 - w1)} /></>}{fl > 0 && <circle r={80 * fl + 20} fill="#FFF4C2" fillOpacity={fl} />}
      {a > 0.5 && <g transform={`rotate(${-B.a * 180 / Math.PI}) scale(${Easing.out(Easing.back(2))(Math.min(1, (a - 0.5) / 0.3))})`}><circle r={24} fill="rgba(5,8,15,.92)" stroke="#FF5A4D" strokeWidth={5} /><path d="M-9,-9 L9,9 M9,-9 L-9,9" stroke="#FF5A4D" strokeWidth={7} strokeLinecap="round" /></g>}</g>); })}</g>); };
// ── рубеж: линия окопов и доты вдоль Лужи и Выпрейки ──
const Defence: React.FC<{t: number; s: number; z: number}> = ({t, s, z}) => { const o = win(t, DEF_ON[0], DEF_ON[1], 0.5, 0.6); if (o <= 0) return null;
  const q = pointAt(DEF, ease(Math.min(1, (t - DEF_ON[0]) / 1.5))), k0 = 0.62 + 0.38 * sstep(z, 34, 100), dead = sstep(t, PILL_DEAD - 0.3, PILL_DEAD + 0.6);
  return (<g opacity={o}><g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={1 - 0.55 * dead}><path d={q.d} stroke={EDGE} strokeWidth={20 * k0 / s} strokeOpacity={0.75} /><path d={q.d} stroke="#FF6A5A" strokeWidth={10 * k0 / s} /><path d={q.d} stroke="#5A1512" strokeWidth={10 * k0 / s} strokeLinecap="butt" strokeDasharray={`${3.5 / s} ${13 / s}`} /></g>
    {PILLS.map((p, i) => { const a = t - PILL_T0 - i * 0.11; if (a <= 0) return null; const [x, y] = project(p[0], p[1]), k = Easing.out(Easing.back(2.2))(Math.min(1, a / 0.35)) * 1.12, gun = sstep(t, T_OR + i * 0.09, T_OR + i * 0.09 + 0.4), dd = t > PILL_DEAD + i * 0.12;
      return (<g key={i} transform={`translate(${x},${y}) scale(${k / s})`}><g transform={`rotate(${i < 3 ? 0 : i < 6 ? -6 : -34})`}>{gun > 0 && <path d={`M-8,0 L${-8 - 24 * gun},0`} stroke="#10151F" strokeWidth={9} strokeLinecap="round" />}{gun > 0 && <path d={`M-8,0 L${-8 - 24 * gun},0`} stroke={dd ? '#6B7280' : '#FFE9A8'} strokeWidth={5} strokeLinecap="round" />}
        <path d="M-15,-11 L-9,-17 L15,-17 L15,17 L-9,17 L-15,11 Z" fill={dd ? '#4A5261' : '#D9DEE7'} stroke="#0B0F17" strokeWidth={3.4} strokeLinejoin="round" /><path d="M-15,-6 L-15,6" stroke="#10151F" strokeWidth={6} /><path d="M-5,-10 L9,-10 M-5,10 L9,10" stroke="#8C96A8" strokeWidth={2.6} /></g>{dd && <path d="M-11,-11 L11,11 M11,-11 L-11,11" stroke="#FF5A4D" strokeWidth={6} strokeLinecap="round" />}</g>); })}</g>); };
// ── пятнадцать танков с красным флагом на головном: идут со стороны Москвы и попадают в засаду ──
const CP = COLUMN15.map(p => project(p[0], p[1])), CLn = CP.reduce<number[]>((a, p, i) => (a.push(i ? a[i - 1] + Math.hypot(p[0] - CP[i - 1][0], p[1] - CP[i - 1][1]) : 0), a), []);
const colAt = (w: number) => { let i = 1; while (i < CLn.length - 1 && CLn[i] < w) i++; const u = (w - CLn[i - 1]) / Math.max(1e-9, CLn[i] - CLn[i - 1]), a = CP[i - 1], b = CP[i]; return {x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI}; };
const HIT = [0, 13, 6, 1, 10, 3, 12, 8, 2, 11, 5, 9, 4, 7];   // порядок попаданий; последний танк (14) уходит
export const HIT_AT = (k: number) => T_ZP + 0.35 + k * (T_UY + 0.2 - T_ZP) / 14;
const Column15: React.FC<{t: number; s: number}> = ({t, s}) => { if (t < T_15 - 0.4 || t > T_2D + 1.3) return null;
  const o = Math.min(1, (t - T_15 + 0.4) / 0.4, (T_2D + 1.3 - t) / 0.5), u = Math.min(1, Math.max(0, (t - T_15 + 0.4) / (T_ZP + 0.3 - T_15 + 0.4))), lead = 3.3 + 3.75 * (1.25 * u - 0.25 * u * u);
  return (<g opacity={o}>{Array.from({length: 15}, (_, i) => { const back = i === 14 && t > T_UY ? Math.min(6, (t - T_UY) * (t - T_UY) * 0.35) : 0, w = lead - Math.floor(i / 2) * 0.46 - (i % 2) * 0.2 - back; if (w < 0.02) return null;
    const q = colAt(w), lane = i === 0 ? 0 : (i % 2 ? 15 : -13) / s, h = HIT.indexOf(i), hit = h >= 0 && t > HIT_AT(h), a = hit ? t - HIT_AT(h) : 0, fl = hit ? 0.75 + 0.25 * Math.sin(t * 17 + i * 2.1) : 0, turn = i === 14 ? 180 * sstep(t, T_UY - 0.15, T_UY + 0.45) : 0, flag = i === 0 && t > T_FLAG - 1.1 && t < T_RAS + 0.35, fk = flag ? Math.min(1, (t - T_FLAG + 1.1) / 0.3) * (1 - sstep(t, T_RAS, T_RAS + 0.35)) : 0;
    return (<g key={i} transform={`translate(${q.x},${q.y + lane})`} opacity={Math.min(1, w / 0.3)}><g transform={`rotate(${q.ang + turn}) scale(${(i ? 1.08 : 1.5) / s})`} opacity={hit ? 0.95 : 1}><rect x={-18} y={-11} width={36} height={22} rx={4} fill={hit ? '#23262E' : '#8D98AB'} stroke={i === 14 && t > T_UY ? '#FFC531' : '#10151F'} strokeWidth={2.8} /><path d="M2,0 L30,0" stroke="#10151F" strokeWidth={7} strokeLinecap="round" /><path d="M2,0 L30,0" stroke={hit ? '#4A5261' : '#C9CED8'} strokeWidth={4} strokeLinecap="round" /><circle r={7} fill={hit ? '#3A3F4A' : '#E9EEF5'} stroke="#10151F" strokeWidth={2.2} /></g>
      {hit && <g transform={`scale(${1.15 / s})`}><circle cx={-3} cy={-18 - 5 * fl} r={9 + 3 * fl} fill="#2A2A2E" fillOpacity={0.65} /><circle cx={3} cy={-30 - 4 * fl} r={7} fill="#2A2A2E" fillOpacity={0.4} /><path d={`M-10,2 Q-12,-10 -4,${-14 * fl - 6} Q-1,-8 3,${-20 * fl - 4} Q7,-8 10,2 Z`} fill="#FF7A1A" /><path d={`M-5,2 Q-5,-5 0,${-9 * fl - 2} Q5,-4 5,2 Z`} fill="#FFE08A" />{a < 0.5 && <circle r={12 + 80 * a} fill="none" stroke="#FFE9A8" strokeWidth={6 * (1 - a / 0.5) + 1} strokeOpacity={1 - a / 0.5} />}</g>}
      {fk > 0 && <g transform={`scale(${1.7 * fk / s})`}><path d="M0,0 L0,-52" stroke="#0B0F17" strokeWidth={7} strokeLinecap="round" /><path d="M0,0 L0,-52" stroke="#F2F4F8" strokeWidth={3.4} strokeLinecap="round" /><path d={`M1,-52 Q12,${-57 + 4 * Math.sin(t * 9)} 24,${-51 + 3 * Math.sin(t * 9 + 1)} T46,${-50 + 4 * Math.sin(t * 9 + 2)} L46,${-26 + 4 * Math.sin(t * 9 + 2)} Q34,${-24 + 4 * Math.sin(t * 9 + 1)} 24,${-28 + 3 * Math.sin(t * 9 + 1)} T1,-28 Z`} fill="#E2281E" stroke="#0B0F17" strokeWidth={2.6} strokeLinejoin="round" /></g>}</g>); })}</g>); };
// ── дот Алёшкина под видом сарая ──
const BarnDot: React.FC<{t: number; s: number}> = ({t, s}) => { if (t < T_SER + 0.6 || t > T_OST + 0.9) return null; const [x, y] = project(DOT_LL[0], DOT_LL[1]), o = Math.min(1, (T_OST + 0.9 - t) / 0.4), k = Easing.out(Easing.back(2))(Math.min(1, (t - T_SER - 0.6) / 0.4));
  const fire = (t > T_ALE && t < T_ZAM) || (t > T_STR - 0.05 && t < T_GRA), silent = t >= T_ZAM && t < T_STR - 0.05, dead = t > T_GRA + 0.9, ph = (t * 1.9) % 1, fl = fire && ph < 0.16 ? 1 - ph / 0.16 : 0;
  return (<g transform={`translate(${x},${y}) scale(${2.2 * k / s})`} opacity={o}><ellipse cx={0} cy={27} rx={52} ry={9} fill="#05080F" fillOpacity={0.5} /><rect x={-36} y={-10} width={72} height={36} fill={dead ? '#4A4038' : silent ? '#7A5F42' : '#A9793F'} stroke="#0B0F17" strokeWidth={3.4} />{[-24, -12, 0, 12, 24].map(v => <path key={v} d={`M${v},-9 L${v},25`} stroke="#5A3F22" strokeWidth={2} />)}<path d="M-46,-8 L-30,-34 L30,-34 L46,-8 Z" fill={dead ? '#33302E' : '#6B4A2A'} stroke="#0B0F17" strokeWidth={3.4} strokeLinejoin="round" /><path d="M-38,-16 L38,-16 M-34,-24 L34,-24" stroke="#8C6A42" strokeWidth={2} />
    <rect x={-38} y={2} width={15} height={11} fill="#0B0F17" /><path d="M-30,7.5 L-58,7.5" stroke="#0B0F17" strokeWidth={8} strokeLinecap="round" /><path d="M-30,7.5 L-58,7.5" stroke={dead ? '#4A5261' : '#C9CED8'} strokeWidth={4.4} strokeLinecap="round" />{fl > 0 && <g><path d={`M-60,7.5 L${-74 - 20 * fl},-3 L${-72 - 10 * fl},5 L${-92 - 26 * fl},7.5 L${-72 - 10 * fl},10 L${-74 - 20 * fl},18 Z`} fill="#FFD36A" /><circle cx={-64} cy={7.5} r={8 * fl + 3} fill="#FFF4C2" /></g>}
    {(silent || dead) && [0, 1, 2].map(i => { const v = (t * 0.6 + i / 3) % 1; return <circle key={i} cx={-6 + i * 10 + v * 8} cy={-34 - v * 46} r={7 + v * 13} fill="#8C8F96" fillOpacity={0.5 * (1 - v)} />; })}{dead && <path d="M-22,-18 L22,18 M22,-18 L-22,18" stroke="#FF5A4D" strokeWidth={9} strokeLinecap="round" />}</g>); };

// подпись, уходящая за край кадра, плавно гаснет, а не обрезается
const edgeO = (x0: number, x1: number) => sstep(x0, -30, 12) * (1 - sstep(x1, W - 12, W + 30));
const RELIEF_FILES = ['relief.jpg', 'relief_mid.jpg', 'relief_sm.jpg', 'relief_il.jpg'];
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

  const enP = enemyAt(t), enemy = polyD(enP);
  const detMid = boxIn(BOX_MID) ? sstep(z, 3.0, 5.2) : 0, detSm = boxIn(BOX_SM) ? sstep(z, 7.5, 12) : 0, detIl = boxIn(BOX_IL) ? sstep(z, 30, 60) : 0;
  const night = tlAt(NIGHT_TL, t), rivC = '#3B7BD0', bigC = '#2C68B8';
  const riverMin = 24, dW = Math.max(sw(3.6), 0.22), bW = Math.max(sw(2.8), 0.12), loc = sstep(z, 9, 13), rW = sw(3.2 + 2.2 * sstep(z, 9, 30) + 4.6 * sstep(z, 40, 140)), hK = 1 + 0.9 * sstep(z, 45, 160);
  const glow = (d: string, k = 1, w = 1) => (<g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke={C.front} strokeWidth={sw(34 * w)} strokeOpacity={0.16 * k} /><path d={d} stroke={C.front} strokeWidth={sw(17 * w)} strokeOpacity={0.34 * k} /><path d={d} stroke={C.front} strokeWidth={sw(8.5 * w)} strokeOpacity={0.98 * k} /></g>);

  const inland = vx0 > 345 && vx1 < 900 && vy0 > 245 && vy1 < 880;   // моря в кадре нет — обрезка по берегу не нужна
  const land = (<g transform={T}>
    <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sov} />
    {/* линия фронта: свечение под заливкой — видно только на нашей стороне, при сдвиге фронта не мигает */}
    {glow(enemy)}
    <path d={enemy} fill={C.fin} />{!inland && <path d={NEUTRAL_D} fill={C.fin} />}
  </g>);

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="enemyC" clipPathUnits="userSpaceOnUse"><path d={enemy} /></clipPath>
            <clipPath id="landC" clipPathUnits="userSpaceOnUse"><path d={LAND_D} transform={T} /></clipPath>
          </defs>
          <g transform={T}><rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} /></g>
          {inland ? land : <g clipPath="url(#landC)">{land}</g>}
          <g transform={T}>
            <Ov f="relief.jpg" b={BOX_OV} o={0.97 * (1 - 0.6 * detSm)} /><Ov f="relief_mid.jpg" b={BOX_MID} o={detMid * (1 - 0.6 * detSm)} /><Ov f="relief_sm.jpg" b={BOX_SM} o={detSm * (1 - 0.6 * detIl)} /><Ov f="relief_il.jpg" b={BOX_IL} o={detIl} />
            {LAKES.map((l, i) => (l.diag * s < 3.2 || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(3, 1.4 + z * 0.15))} strokeOpacity={0.95 * (1 - sstep(z, 10, 15))}>{RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}</g>
            <g fill="none" stroke={bigC} strokeLinecap="round" strokeLinejoin="round" strokeWidth={bW} strokeOpacity={1 - loc}>{BIG.map((r, i) => !inView(r.bb) ? null : <path key={'bg' + i} d={r.d} />)}</g>
            {loc > 0.01 && <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeOpacity={loc}>{BIG.filter(r => inView(r.bb)).map(r => r.d).map((d, i) => <g key={i}><path d={d} stroke={EDGE} strokeWidth={bW * 0.8 + sw(2.4)} strokeOpacity={0.5 * loc} /><path d={d} stroke={rivC} strokeWidth={bW * 0.8} /></g>)}</g>}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={DNEPR_D} stroke={EDGE} strokeOpacity={0.55} strokeWidth={dW + sw(3)} /><path d={DNEPR_D} stroke={rivC} strokeWidth={dW} />
              {LOCAL.filter(r => inView(r.bb)).map(r => <g key={r.k}><path d={r.d} stroke={EDGE} strokeOpacity={0.55} strokeWidth={rW * r.w + sw(3)} /><path d={r.d} stroke="#4B8FE6" strokeWidth={rW * r.w} />{z > 20 && <path d={r.d} stroke="#CFE6FF" strokeWidth={sw(1.8 + 0.8 * r.w)} strokeDasharray={`${sw(14)} ${sw(34)}`} strokeDashoffset={-sw(t * 46)} strokeOpacity={0.6 * sstep(z, 20, 28)} />}</g>)}</g>
            <Town s={s} en={enP} bb={[vx0, vy0, vx1, vy1]} />
            {night > 0.01 && <rect x={vx0} y={vy0} width={vx1 - vx0} height={vy1 - vy0} fill="#050A1C" fillOpacity={0.5 * night} />}
            <Rings t={t} s={s} /><Lines t={t} s={s} hK={hK} /><Bridge t={t} s={s} o={sstep(z, 13, 18)} /><Defence t={t} s={s} z={z} />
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
            <Movers t={t} s={s} /><Column15 t={t} s={s} /><BarnDot t={t} s={s} /><Explosions t={t} s={s} /><Arcs t={t} s={s} />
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
          const [X, Y] = XY(l.at), hw = l.t.length * ((l.sz || 22) * 0.74 + 4) / 2, eo = edgeO(X - hw, X + hw) * sstep(Y, 670, 730) * (l.hide ? l.hide.reduce((a, h) => a * (1 - win(t, h[0], h[1], 0.3, 0.3)), 1) : 1); if (eo < (cover ? 0.95 : 0.02) || X < -300 || X > W + 300 || Y < -100 || Y > H + 100) return null;
          return <div key={'l' + i} style={{position: 'absolute', left: X, top: Y, transform: 'translate(-50%, -50%)', fontFamily: FONT, fontWeight: 800, fontSize: l.sz || 22, letterSpacing: 4, opacity: za * eo, color: l.col ?? 'rgba(214,224,246,.78)', textShadow: '0 0 5px #05080F, 0 0 2px #05080F', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{l.t}</div>;
        })}
        {CHIPS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [X0, Y] = XY(typeof m.at === 'function' ? m.at(t) : m.at), hw = m.n.length * 10.6 + 26, X = Math.min(W - 24 - hw, Math.max(24 + hw, X0)), a = Math.min(1, (t - m.from) / 0.3, (m.to - t) / 0.3), col = m.ours ? '#FF6A5A' : '#B8BFCC';
          return <div key={'a' + i} style={{position: 'absolute', left: X, top: Y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * a})`, opacity: a, padding: '6px 18px', borderRadius: 12, background: 'rgba(5,8,15,.92)', border: `4px solid ${col}`, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{m.n}</div>;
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
          <div style={{position: 'absolute', left: MX + (vert ? (r.left ? -26 : 26) : 0), top: MY + (vert ? 0 : -22), transform: vert ? (r.left ? 'translate(-100%,-50%)' : 'translate(0,-50%)') : 'translate(-50%,-100%)', opacity: a, background: 'rgba(5,8,15,.92)', border: '3px solid #FFC531', borderRadius: 10, padding: '2px 14px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#FFC531', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{r.label}</div></React.Fragment>;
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
