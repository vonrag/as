import React, {createContext, useEffect, useState} from 'react';
import {Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import * as G from './geo';
import {project, ptsD, MAP_W, MAP_H, LAND_D, NEUTRAL_D, THIRD_D, FINLAND_D, SOV41_D, LAKES, LADOGA, RIVERS, BIG, LOCAL, BOX, CELLS, ISLES, frontPoly} from './geo';
import type {LL, BB, Box} from './geo';
import {CAM, PATHS, MARKERS, frontAt, finAt, LABELS, FIRES, CHIPS, RULERS, NIGHT_TL, FINK_TL, ARCS, MOVERS, LINES, RINGS, CUT, ISL, ON, COLS, WRECKS, FIN_PTS, FIN_T, HUD_WIN, SIGNS, LIT} from './data';
import {fly} from './fly';
import {C, W, H, CX, CY, FONT} from './theme';

const BASE = W / MAP_W;
export const Cam = createContext({s: BASE});
const ease = Easing.bezier(0.45, 0, 0.15, 1);

const FLY = CAM.map((c, i) => i ? fly(CAM[i - 1], c) : null);
function camRaw(t: number) {
  let i = 0;
  while (i < CAM.length - 1 && CAM[i + 1].t <= t) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  if (b === a) { const p = project(a.at[0], a.at[1]); return {cx: p[0], cy: p[1], lz: Math.log(a.z)}; }
  const u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  return FLY[i + 1]!.at(u * u * (3 - 2 * u));
}
// сглаживание камеры: треугольное окно по (cx, cy, ln z); центр не выходит за края обзорной карты
const OV = BOX.ov;
export function camAt(t: number) {
  const R = 0.5, N = 8;
  let sw = 0, ax = 0, ay = 0, lz = 0;
  for (let k = -N; k <= N; k++) {
    const w = 1 - Math.abs(k) / (N + 1), c = camRaw(Math.max(0, t + (k / N) * R));
    const sc = BASE * Math.exp(c.lz);
    const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
    sw += w; ax += clamp(c.cx, OV.x + (CX + 6) / sc, OV.x + OV.w - (W - CX + 6) / sc) * w; ay += clamp(c.cy, OV.y + (CY + 6) / sc, OV.y + OV.h - (H - CY + 6) / sc) * w; lz += c.lz * w;
  }
  return {cx: ax / sw, cy: ay / sw, z: Math.exp(lz / sw)};
}
type PQ = {d: string; x: number; y: number; ang: number};
const PXY = new WeakMap<object, {P: [number, number][]; L: number[]; tot: number}>();
function pointAt(pts: number[][], p: number): PQ {
  let c = PXY.get(pts); if (!c) { const P = pts.map(q => project(q[0], q[1])), L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])); c = {P, L, tot: L.reduce((a, v) => a + v, 0)}; PXY.set(pts, c); }
  const {P, L, tot} = c;
  let want = tot * p, d = `M${P[0][0]},${P[0][1]}`, x = P[0][0], y = P[0][1], ang = 0;
  for (let i = 0; i < L.length; i++) {
    const f = L[i] > 0 ? Math.min(1, want / L[i]) : 1;
    x = P[i][0] + (P[i + 1][0] - P[i][0]) * f; y = P[i][1] + (P[i + 1][1] - P[i][1]) * f;
    if (L[i] > 0) ang = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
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
const f2 = (v: number) => (Math.round(v * 10000) / 10000).toString();
const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const EDGE = '#05080F';
const polyD = (P: [number, number][]) => 'M' + P.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + 'Z';
const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const win = (t: number, a: number, b: number, i = 0.4, o = 0.4) => Math.max(0, Math.min(1, (t - a) / i, (b - t) / o));
const back = (u: number) => u <= 0 ? 0 : Easing.out(Easing.back(2))(Math.min(1, u));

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
const Lines: React.FC<{t: number; s: number; z: number; hK: number}> = ({t, s, z, hK}) => { const k0 = 0.62 + 0.38 * sstep(z, 40, 110); return (<g>{LINES.map((l, i) => {
  if (t < l.from || t > l.to + 0.5) return null;
  const pr = Math.min(1, (t - l.from) / l.dur), o = Math.min(1, (l.to + 0.5 - t) / 0.5), q = pointAt(l.pts, ease(pr));
  return (<g key={i} opacity={o}>
    {l.kind === 'rail' && <RailPath d={q.d} s={s} w={0.8} />}
    {l.kind === 'road' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={17 / s} strokeOpacity={0.75} /><path d={q.d} stroke="#F2DDA4" strokeWidth={10 / s} /></g>}
    {l.kind === 'hwy' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={13 * hK / s} strokeOpacity={0.7} /><path d={q.d} stroke="#AEB7C6" strokeWidth={7 * hK / s} /><path d={q.d} stroke={EDGE} strokeWidth={1.8 * hK / s} strokeDasharray={`${10 / s} ${9 / s}`} /></g>}
    {l.kind === 'cut' && <g fill="none" strokeLinecap="butt"><path d={q.d} stroke={EDGE} strokeWidth={14 / s} strokeOpacity={0.7} strokeDasharray={`${22 / s} ${14 / s}`} /><path d={q.d} stroke="#FFC531" strokeWidth={7.5 / s} strokeDasharray={`${22 / s} ${14 / s}`} /></g>}
    {l.kind === 'trench' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={22 * k0 / s} strokeOpacity={0.75} /><path d={q.d} stroke="#FF8A7A" strokeWidth={12 * k0 / s} /><path d={q.d} stroke="#5A1512" strokeWidth={12 * k0 / s} strokeLinecap="butt" strokeDasharray={`${3.5 / s} ${13 / s}`} /></g>}
    {l.kind === 'ditch' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke="#C9A66B" strokeWidth={24 * k0 / s} strokeOpacity={0.9} /><path d={q.d} stroke="#16100A" strokeWidth={14 * k0 / s} /><path d={q.d} stroke="#6E5430" strokeWidth={14 * k0 / s} strokeLinecap="butt" strokeDasharray={`${2.5 / s} ${10 / s}`} /></g>}
    {pr < 1 && <circle cx={q.x} cy={q.y} r={7 / s} fill="#FFC531" />}
  </g>);
})}</g>); };
// ── машины, поезда, корабли, танки, трамваи ──
const Icon: React.FC<{kind: string; load?: boolean; enemy?: boolean; t: number; i: number}> = ({kind, load, enemy, t, i}) => {
  if (kind === 'ship' || kind === 'war' || kind === 'boat' || kind === 'sub') { const c = kind === 'boat' ? 0.62 : 1, w = Math.sin(t * 7 + i * 2), wk = <g fill="none" stroke="#EAF5FF" strokeLinecap="round"><path d={`M${-34 * c},0 Q${-54 * c},${-7 - w} ${-78 * c},${-15 * c} M${-34 * c},0 Q${-54 * c},${7 - w} ${-78 * c},${15 * c}`} strokeWidth={3} strokeOpacity={0.6} /><path d={`M${40 * c},0 Q${22 * c},${-15 * c} ${-8 * c},${-19 * c} M${40 * c},0 Q${22 * c},${15 * c} ${-8 * c},${19 * c}`} strokeWidth={2.2} strokeOpacity={0.45} /></g>;
    if (kind === 'sub') return <g>{wk}<path d="M40,0 Q30,-9 4,-9 L-26,-7 L-38,0 L-26,7 L4,9 Q30,9 40,0 Z" fill="#23405E" stroke="#BFE0FF" strokeWidth={2.6} strokeDasharray="8 5" /><ellipse cx={4} rx={9} ry={5} fill="#BFE0FF" /></g>;
    if (kind === 'boat') return <g>{wk}<path d="M25,0 Q17,-9 2,-9 L-20,-8 L-20,8 L2,9 Q17,9 25,0 Z" fill={enemy ? '#5A6476' : '#C93A30'} stroke={enemy ? '#E9EEF5' : '#FFE9A8'} strokeWidth={2.6} />{[-12, -4, 4].map(x => <circle key={x} cx={x} r={2.8} fill={enemy ? '#E9EEF5' : '#FFE9A8'} />)}</g>;
    return <g>{wk}<path d="M46,0 Q34,-12 6,-13 L-30,-12 Q-40,-8 -40,0 Q-40,8 -30,12 L6,13 Q34,12 46,0 Z" fill={kind === 'war' ? '#8E9AB0' : '#1A1E26'} stroke={kind === 'war' ? '#0B0F17' : '#E9EEF5'} strokeWidth={2.8} />{kind === 'war' ? <g><path d="M18,0 L36,0 M-22,0 L-36,0" stroke="#0B0F17" strokeWidth={5} /><circle cx={17} r={6} fill="#3A4356" stroke="#0B0F17" strokeWidth={2} /><circle cx={-21} r={6} fill="#3A4356" stroke="#0B0F17" strokeWidth={2} /><rect x={-10} y={-6} width={18} height={12} rx={3} fill="#E9EEF5" stroke="#0B0F17" strokeWidth={2} /></g> : <g><rect x={-24} y={-7} width={26} height={14} rx={3} fill={load ? '#D8C79A' : '#F4F6FA'} /><circle cx={12} r={5} fill="#E2281E" stroke="#fff" strokeWidth={2} /></g>}{load && kind === 'ship' && <path d="M-13,-4 L-13,4 M-17,0 L-9,0" stroke="#D8322A" strokeWidth={3} />}</g>; }
  if (kind === 'truck') return <g stroke="#0B0F17" strokeWidth={2}><rect x={-20} y={-8} width={25} height={16} rx={2} fill={load ? '#D8C79A' : '#8E9AB0'} /><rect x={6} y={-7} width={12} height={14} rx={3} fill="#2A3142" stroke="#E9EEF5" /><circle cx={22} cy={0} r={3.4} fill="#FFE9A8" stroke="none" /></g>;
  if (kind === 'gtruck') return <g stroke="#10151F" strokeWidth={2.2}><rect x={-20} y={-8.5} width={25} height={17} rx={2} fill={i % 3 === 1 ? '#7C869A' : '#A9B1C0'} /><path d="M-13,-8 L-13,8 M-6,-8 L-6,8" strokeWidth={1.6} strokeOpacity={0.55} /><rect x={6} y={-7.5} width={13} height={15} rx={3} fill="#C9CED8" /><circle cx={22} cy={0} r={3} fill="#FFE9A8" stroke="none" /></g>;
  if (kind === 'car') return <g><rect x={-20} y={-10} width={40} height={20} rx={8} fill="#10151F" stroke="#FFFFFF" strokeWidth={2.6} /><rect x={-9} y={-7} width={17} height={14} rx={4} fill="#A9C4E6" /><circle cx={21} cy={-5} r={2.8} fill="#FFE9A8" /><circle cx={21} cy={5} r={2.8} fill="#FFE9A8" /><rect x={-14} y={-3.4} width={5} height={6.8} fill="#E2483C" /></g>;
  if (kind === 'aid') return <g strokeLinejoin="round"><rect x={-19} y={-12} width={38} height={24} rx={4} fill="#F4F6FA" stroke="#0B0F17" strokeWidth={2.4} /><path d="M0,-8 L0,8 M-8,0 L8,0" stroke="#D8322A" strokeWidth={5.5} /></g>;
  if (kind === 'tank' && enemy) return <g><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#5A6476" stroke="#10151F" strokeWidth={2.6} /><path d="M2,0 L30,0" stroke="#10151F" strokeWidth={7} strokeLinecap="round" /><path d="M2,0 L30,0" stroke="#C9CED8" strokeWidth={4} strokeLinecap="round" /><circle r={7} fill="#C9CED8" stroke="#10151F" strokeWidth={2.2} /></g>;
  if (kind === 'tank') return <g><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.4} /><path d="M2,0 L30,0" stroke="#D9DEE7" strokeWidth={4} strokeLinecap="round" /><circle r={7} fill="#3A4356" stroke="#D9DEE7" strokeWidth={2.2} /></g>;
  if (kind === 'plane' && enemy) return <g><path d="M34,0 Q30,-5 20,-5 L8,-5 L2,-40 L-9,-40 L-8,-5 L-22,-4 L-27,-15 L-33,-15 L-31,0 L-33,15 L-27,15 L-22,4 L-8,5 L-9,40 L2,40 L8,5 L20,5 Q30,5 34,0 Z" fill="#C9CED8" stroke="#10151F" strokeWidth={2.6} strokeLinejoin="round" /><path d="M-3,-30 L-3,-18 M-9,-24 L3,-24 M-3,18 L-3,30 M-9,24 L3,24" stroke="#10151F" strokeWidth={3.4} /><path d="M35,-7 L35,7" stroke="#F2F4F8" strokeWidth={2.4} strokeOpacity={0.5 + 0.5 * Math.sin(t * 40 + i)} /></g>;
  if (kind === 'plane') return <g><path d="M34,0 Q30,-5 20,-5 L8,-5 L2,-40 L-9,-40 L-8,-5 L-22,-4 L-27,-15 L-33,-15 L-31,0 L-33,15 L-27,15 L-22,4 L-8,5 L-9,40 L2,40 L8,5 L20,5 Q30,5 34,0 Z" fill="#1A1E26" stroke="#FFE9A8" strokeWidth={2.4} strokeLinejoin="round" /><path d="M9,-27 L9,-16 M9,16 L9,27" stroke="#FFE9A8" strokeWidth={3} strokeOpacity={0.5 + 0.5 * Math.sin(t * 40 + i)} /><circle cx={-3} cy={-24} r={3.6} fill="#E2483C" /><circle cx={-3} cy={24} r={3.6} fill="#E2483C" /></g>;
  if (kind === 'foot') return <g>{[[-15, -7], [-15, 7], [-4, -7], [-4, 7], [7, -7], [7, 7], [18, 0]].map(([x, y], j) => <circle key={j} cx={x} cy={y + Math.sin(t * 9 + j * 1.7 + i) * 1.4} r={4.6} fill={j === 6 ? (enemy ? '#5A6476' : '#FF6A5A') : enemy ? '#C9CED8' : '#10151F'} stroke={enemy ? '#10151F' : '#FFFFFF'} strokeWidth={2} />)}</g>;
  if (kind === 'cav') return <g><rect x={-18} y={-12} width={36} height={24} rx={4} fill="#1A1E26" stroke="#FF8A7A" strokeWidth={2.8} /><path d="M-16,10 L16,-10" stroke="#FF8A7A" strokeWidth={3.4} /></g>;
  return <g>{[0, 1, 2].map(k => <circle key={k} cx={-28 - k * 15} cy={-15 - k * 6 + Math.sin(t * 6 + k + i) * 2} r={7 + k * 3} fill="#E9EEF5" fillOpacity={0.5 - k * 0.13} />)}<rect x={-24} y={-9} width={42} height={18} rx={4} fill="#1A1E26" stroke="#FFC531" strokeWidth={2.6} />{[0, 1].map(k => <rect key={k} x={-60 - k * 36} y={-8} width={32} height={16} rx={3} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2} />)}</g>;
};
const Movers: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{MOVERS.map((m, mi) => {
  if (t < m.from || t > m.to) return null;
  const o = Math.min(1, (t - m.from) / 0.4, (m.to - t) / 0.4);
  return (<g key={mi} opacity={o}>{Array.from({length: m.n}).map((_, i) => {
    const raw = (t - m.from) * m.v - (m.once ? i * (m.gap ?? 0.07) : 0) + (m.once ? 0 : i / m.n), u = m.f ? m.f(t) - 0.02 - (i + 0.6) * (m.gap ?? 0.07) : m.once ? raw : raw % 1; if (u <= 0 || u >= 1) return null;
    const q = pointAt(m.pts, u), fd = Math.min(1, u / 0.04, (1 - u) / 0.04), k = (m.k ?? 1) * 1.12;
    const flip = Math.abs(q.ang) > Math.PI / 2 && (m.kind === 'train' || m.kind === 'ship') ? -1 : 1;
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
const Town: React.FC<{s: number; en: [number, number][]; ef: [number, number][]; own: [number, number][][]; bb: BB}> = ({s, en, ef, own, bb}) => {
  const vis = CELLS.filter(c => c.S * s > 4 && c.x > bb[0] && c.x < bb[2] && c.y > bb[1] && c.y < bb[3]); if (!vis.length) return null;
  const g = vis.map(c => (inside(en, c.x, c.y) || inside(ef, c.x, c.y)) && !own.some(o => inside(o, c.x, c.y)));
  return (<g strokeLinejoin="round">{[...new Set(vis.map(c => c.S))].map(S => { const o = sstep(S * s, 4, 8), w = Math.min(2 / s, S * 0.12), D = (f: boolean) => vis.filter((c, i) => c.S === S && g[i] === f).map(cellD).join('');
    return (<g key={S}><path d={D(false)} fill="#F0604F" fillOpacity={0.96 * o} stroke="#2A0E0C" strokeOpacity={0.85 * o} strokeWidth={w} /><path d={D(true)} fill="#98A2B4" fillOpacity={0.96 * o} stroke="#10151F" strokeOpacity={0.85 * o} strokeWidth={w} /></g>); })}</g>); };
// ── линкор «Марат» у стенки Кронштадта: бомбы, носовая часть отрывается, уцелевшие башни стреляют ──
const Marat: React.FC<{t: number; s: number}> = ({t, s}) => {
  const M = ON.marat; if (t < M.from || t > M.to) return null;
  const o = win(t, M.from, M.to), [x, y] = project(M.at[0], M.at[1]), br = Math.max(0, t - M.hit), b = Math.min(1, br / 2.2), e = b * b * (3 - 2 * b), sink = Math.min(1, Math.max(0, (t - M.sink) / 1.6)), guns = t > M.guns, w = 1.25 + 0.15 * sstep(s, 40, 90);
  const tur = (cx: number, a: number, f: boolean, i: number) => { const u = ((t * 0.8 + i * 0.37) % 1), r = f && u < 0.2 ? 6 * (1 - u / 0.2) : 0; return <g transform={`translate(${cx},0) rotate(${a}) translate(${-r},0)`}><path d="M6,-5 L36,-5 M6,0 L36,0 M6,5 L36,5" stroke="#0B0F17" strokeWidth={4.4} /><path d="M6,-5 L35,-5 M6,0 L35,0 M6,5 L35,5" stroke="#E9EEF5" strokeWidth={2.2} /><rect x={-13} y={-13} width={24} height={26} rx={6} fill="#5E6A80" stroke="#0B0F17" strokeWidth={3} />{r > 0 && <path d={`M38,0 L${56 + r * 3},-15 L${52 + r * 3},-4 L${84 + r * 5},0 L${52 + r * 3},4 L${56 + r * 3},15 Z`} fill="#FFD36A" />}</g>; };
  return (<g opacity={o} transform={`translate(${x},${y}) scale(${w / s}) rotate(-14)`}>
    <g opacity={1 - 0.45 * sink}><path d="M58,-25 L-112,-23 Q-146,-16 -150,0 Q-146,16 -112,23 L58,25 L50,14 L62,5 L48,-4 L60,-14 Z" fill={sink > 0 ? '#6E7C94' : '#8E9AB0'} stroke="#0B0F17" strokeWidth={4} strokeLinejoin="round" /><rect x={-52} y={-11} width={52} height={22} rx={5} fill="#E9EEF5" stroke="#0B0F17" strokeWidth={3} /><circle cx={-16} r={7} fill="#3A4356" stroke="#0B0F17" strokeWidth={2.4} /><circle cx={-38} r={6} fill="#3A4356" stroke="#0B0F17" strokeWidth={2.4} /></g>
    {tur(-116, guns ? -46 : 180, guns, 0)}{tur(-76, guns ? -40 : 0, guns, 1)}{tur(24, guns ? -52 : 0, guns, 2)}
    <g transform={`translate(${e * 30},${e * 34}) rotate(${e * 27} 60 0)`} opacity={1 - 0.62 * sink}><path d={br > 0 ? 'M62,-25 L96,-23 Q140,-14 168,0 Q140,14 96,23 L60,25 L52,14 L64,5 L50,-4 L62,-14 Z' : 'M56,-25 L96,-23 Q140,-14 168,0 Q140,14 96,23 L56,25 Z'} fill={br > 0 ? '#56627A' : '#8E9AB0'} stroke="#0B0F17" strokeWidth={4} strokeLinejoin="round" />{tur(92, 0, false, 3)}</g>
    {br > 0 && br < 9 && Array.from({length: 7}, (_, i) => { const u = ((t * 0.5 + hash(i, 31)) % 1); return <circle key={i} cx={56 + hash(i, 32) * 26 - 10 - 60 * u} cy={hash(i, 33) * 30 - 15 - 70 * u} r={10 + 30 * u} fill="#23262E" fillOpacity={0.62 * (1 - u) * Math.min(1, (9 - br) / 2)} />; })}
    {br > 0 && br < 7 && [0, 1, 2].map(i => { const f = 0.75 + 0.25 * Math.sin(t * 16 + i * 2); return <path key={'f' + i} transform={`translate(${48 + i * 11},${-12 + i * 12})`} d={`M-9,6 Q-11,-8 -3,${-16 * f - 4} Q0,-8 3,${-22 * f - 3} Q8,-7 9,6 Z`} fill={i === 1 ? '#FFE08A' : '#FF7A1A'} opacity={Math.min(1, (7 - br) / 1.5)} />; })}
  </g>); };
// ── знаки на карте: батарея, шахта, «Дора», штольня, хлеб, уголь, нефть ──
const SignG: React.FC<{k: string; t: number; a: number; i: number; ang: number; fire: boolean}> = ({k, t, a, i, ang, fire}) => {
  const st = {stroke: EDGE, strokeWidth: 3.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  if (k === 'turret') { const u = ((t + i * 0.31) * 1.25) % 1, r = fire && u < 0.24 ? 8 * (1 - u / 0.24) : 0; return <g><circle r={34} fill="#6B7180" {...st} /><circle r={26} fill="#8E95A5" stroke="#5B606E" strokeWidth={3} /><g transform={`rotate(${ang}) translate(${-r},0)`}><path d="M4,-9 L58,-9 M4,9 L58,9" stroke={EDGE} strokeWidth={12} strokeLinecap="butt" /><path d="M4,-9 L56,-9 M4,9 L56,9" stroke="#E9EEF5" strokeWidth={6.5} strokeLinecap="butt" /><rect x={-17} y={-18} width={32} height={36} rx={7} fill="#C93A30" {...st} />{r > 0 && [-9, 9].map(y => <g key={y}><path d={`M58,${y} L${74 + r * 3},${y - 10} L${70 + r * 2},${y - 2} L${94 + r * 5},${y} L${70 + r * 2},${y + 2} L${74 + r * 3},${y + 10} Z`} fill="#FFD36A" /><circle cx={60} cy={y} r={5 + r * 0.7} fill="#FFF4C2" /></g>)}</g></g>; }
  if (k === 'mine') { const sp = t * 90; return <g><path d="M-24,26 L-8,-24 L8,-24 L24,26 M-19,10 L19,10 M-14,-6 L14,-6" fill="none" stroke={EDGE} strokeWidth={11} strokeLinejoin="round" /><path d="M-24,26 L-8,-24 L8,-24 L24,26 M-19,10 L19,10 M-14,-6 L14,-6" fill="none" stroke="#E9EEF5" strokeWidth={5.5} strokeLinejoin="round" /><circle cy={-27} r={12} fill="#1A1E26" stroke="#FFC531" strokeWidth={4} /><path d="M-9,-27 L9,-27 M0,-36 L0,-18" stroke="#FFC531" strokeWidth={3} transform={`rotate(${sp} 0 -27)`} />{a > 1 && (() => { const f = Math.sin(t * 15 + i * 2) * 2; return <path d={`M-14,28 Q-16,8 -6,${2 - f} Q-3,10 2,${-6 - f} Q8,8 14,28 Z`} fill="#FF7A1A" />; })()}</g>; }
  if (k === 'cave') { const p = 0.5 + 0.5 * Math.sin(t * 3 + i); return <g><path d="M-36,26 L-36,-2 Q-30,-32 0,-34 Q30,-32 36,-2 L36,26 Z" fill="#8C8F96" {...st} /><path d="M-19,26 L-19,4 Q-17,-16 0,-17 Q17,-16 19,4 L19,26 Z" fill="#16100A" stroke={EDGE} strokeWidth={3} /><circle cy={6} r={7} fill="#FFC531" fillOpacity={0.6 + 0.4 * p} /><circle cy={6} r={14} fill="#FFC531" fillOpacity={0.16 + 0.12 * p} /></g>; }
  if (k === 'kv') { const u = ((t * 0.55) % 1), r = fire && u < 0.2 ? 12 * (1 - u / 0.2) : 0; return <g><g stroke="#0B0F17" strokeWidth={4}><rect x={-62} y={-42} width={124} height={19} rx={6} fill="#3A1512" /><rect x={-62} y={23} width={124} height={19} rx={6} fill="#3A1512" /><path d="M-60,-25 L54,-25 Q64,0 54,25 L-60,25 Z" fill="#B5342A" strokeLinejoin="round" /></g>{Array.from({length: 11}, (_, j) => <path key={j} d={`M${-54 + j * 11},-41 v17 M${-54 + j * 11},24 v17`} stroke="#0B0F17" strokeWidth={2.4} />)}<path d="M-50,-14 h24 M-50,-5 h24 M-50,4 h24 M-50,13 h24" stroke="#6E1C16" strokeWidth={3} />
    <g transform={`rotate(${ang}) translate(${-r},0)`}><path d="M14,0 L92,0" stroke="#0B0F17" strokeWidth={15} strokeLinecap="round" /><path d="M14,0 L90,0" stroke="#E36A5C" strokeWidth={8} strokeLinecap="round" /><path d="M-32,-20 L10,-20 Q26,0 10,20 L-32,20 Q-38,0 -32,-20 Z" fill="#D9473A" stroke="#0B0F17" strokeWidth={4} strokeLinejoin="round" /><circle cx={-10} r={9} fill="#8E241C" stroke="#0B0F17" strokeWidth={3} /><path d={star(7)} transform="translate(-10,0)" fill="#FFC531" />{r > 0 && <><path d={`M94,0 L${112 + r},-16 L${108 + r},-4 L${134 + r * 3},0 L${108 + r},4 L${112 + r},16 Z`} fill="#FFD36A" /><circle cx={96} r={8 + r * 0.6} fill="#FFF4C2" /></>}</g></g>; }
  if (k === 'smine') { const b = Math.sin(t * 2.4 + i * 1.9) * 3; return <g transform={`translate(0,${b})`}><circle r={30} fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={3} />{[0, 45, 90, 135, 180, 225, 270, 315].map(q => <g key={q} transform={`rotate(${q})`}><path d="M14,0 L25,0" stroke="#0B0F17" strokeWidth={8} strokeLinecap="round" /><path d="M14,0 L25,0" stroke="#FF8A7A" strokeWidth={4} strokeLinecap="round" /></g>)}<circle r={17} fill="#1A1E26" stroke="#FF8A7A" strokeWidth={3.4} /><circle cx={-5} cy={-6} r={4} fill="#8E9AB0" /></g>; }
  if (k === 'bread') return <g><circle r={33} fill="rgba(5,8,15,.9)" stroke="#FFC531" strokeWidth={4} /><path d="M0,24 L0,-22" stroke="#FFC531" strokeWidth={4} strokeLinecap="round" />{[-14, -4, 6].map(y => <g key={y}><path d={`M0,${y + 6} Q-14,${y + 2} -12,${y - 9} Q-1,${y - 6} 0,${y + 6} Z M0,${y + 6} Q14,${y + 2} 12,${y - 9} Q1,${y - 6} 0,${y + 6} Z`} fill="#FFC531" /></g>)}</g>;
  if (k === 'coal') return <g><circle r={33} fill="rgba(5,8,15,.9)" stroke="#FFC531" strokeWidth={4} /><path d="M-20,12 L-13,-6 L2,-15 L17,-6 L21,11 L6,19 L-10,18 Z" fill="#3A4356" stroke="#E9EEF5" strokeWidth={3} strokeLinejoin="round" /><path d="M-13,-6 L2,2 L17,-6 M2,2 L6,19" stroke="#E9EEF5" strokeWidth={2.4} fill="none" /></g>;
  if (k === 'oil') return <g><circle r={33} fill="rgba(5,8,15,.9)" stroke="#FFC531" strokeWidth={4} /><path d="M-13,20 L-4,-18 L4,-18 L13,20 M-10,8 L10,8 M-7,-5 L7,-5" fill="none" stroke="#E9EEF5" strokeWidth={4} strokeLinejoin="round" /><path d={`M0,-18 Q-9,-28 0,${-30 - 2 * Math.sin(t * 9)} Q9,-28 0,-18`} fill="#FFC531" /></g>;
  if (k === 'dora') { const u = (t * 0.45) % 1, r = fire && u < 0.18 ? 14 * (1 - u / 0.18) : 0; return <g><path d="M-86,34 L86,34" stroke={EDGE} strokeWidth={9} /><path d="M-86,34 L86,34" stroke="#C9A66B" strokeWidth={4} strokeDasharray="7 6" />{[-60, -42, -24, 24, 42, 60].map(x => <circle key={x} cx={x} cy={25} r={8} fill="#2A2F3A" stroke="#C9CED8" strokeWidth={2.6} />)}<rect x={-72} y={-1} width={144} height={18} rx={4} fill="#7C869A" {...st} /><path d="M-34,-1 L-24,-26 L22,-26 L32,-1 Z" fill="#98A2B4" {...st} /><g transform={`translate(${r},${r * 0.5}) rotate(24)`}><path d="M36,-24 L-116,-24" stroke={EDGE} strokeWidth={20} strokeLinecap="butt" /><path d="M36,-24 L-114,-24" stroke="#C9CED8" strokeWidth={13} strokeLinecap="butt" />{r > 0 && <path d="M-118,-24 L-140,-44 L-138,-30 L-176,-24 L-138,-18 L-140,-4 Z" fill="#FFD36A" />}</g></g>; }
  return null; };
const Things: React.FC<{t: number; s: number; z: number}> = ({t, s, z}) => (<g>{SIGNS.map((g, i) => {
  if (t < g.from || t > g.to) return null; const [x, y] = project(g.at[0], g.at[1]), k = back((t - g.from) / 0.4) * (g.k2 ?? 1), o = Math.min(1, (g.to - t) / 0.4) * (g.z ? sstep(z, g.z * 0.7, g.z) : 1);
  return o < 0.02 ? null : <g key={i} opacity={o} transform={`translate(${x},${y}) scale(${k / s})`}><SignG k={g.k} t={t} a={t - g.from} i={i} ang={g.ang ?? 0} fire={!!g.fire && t > g.fire[0] && t < g.fire[1]} /></g>; })}</g>);
// ── города загораются огнями ──
const Lit: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{LIT.map((g, i) => {
  if (t < g.from || t > g.to) return null; const [x, y] = project(g.at[0], g.at[1]), a = t - g.from, o = Math.min(1, (g.to - t) / 0.4), k = back(a / 0.4), pu = (a * 0.8) % 1, c = g.color ?? '#FFC531';
  return <g key={i} opacity={o} transform={`translate(${x},${y}) scale(${k / s})`}><circle r={120} fill={`url(#lit${c === '#FFC531' ? 'Y' : 'G'})`} /><circle r={22 + 70 * pu} fill="none" stroke={c} strokeWidth={5} strokeOpacity={0.8 * (1 - pu)} />{(g as {plain?: boolean}).plain ? <circle r={9} fill={c} /> : <path d={star(20)} fill="#E2281E" stroke={c} strokeWidth={4.5} strokeLinejoin="round" />}</g>; })}</g>);
const star = (r: number) => Array.from({length: 10}, (_, j) => { const q = j % 2 ? r * 0.45 : r, a = -Math.PI / 2 + j * Math.PI / 5; return `${j ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(2)},${(Math.sin(a) * q).toFixed(2)}`; }).join('') + 'Z';
// ── танковые колонны: головной может идти под красным флагом, подбитые горят, остальные отползают ──
const TankG: React.FC<{hit: boolean; t: number; i: number; a: number; ang: number; k: number}> = ({hit, t, i, a, ang, k}) => { const fl = hit ? 0.75 + 0.25 * Math.sin(t * 17 + i * 2.1) : 0; return (<g transform={`scale(${k})`}><g transform={`rotate(${ang})`}><rect x={-18} y={-11} width={36} height={22} rx={4} fill={hit ? '#23262E' : '#8D98AB'} stroke="#10151F" strokeWidth={2.8} /><path d="M2,0 L30,0" stroke="#10151F" strokeWidth={7} strokeLinecap="round" /><path d="M2,0 L30,0" stroke={hit ? '#4A5261' : '#C9CED8'} strokeWidth={4} strokeLinecap="round" /><circle r={7} fill={hit ? '#3A3F4A' : '#E9EEF5'} stroke="#10151F" strokeWidth={2.2} /></g>
  {hit && <g><circle cx={-3} cy={-18 - 5 * fl} r={9 + 3 * fl} fill="#2A2A2E" fillOpacity={0.65} /><path d={`M-10,2 Q-12,-10 -4,${-14 * fl - 6} Q-1,-8 3,${-20 * fl - 4} Q7,-8 10,2 Z`} fill="#FF7A1A" /><path d={`M-5,2 Q-5,-5 0,${-9 * fl - 2} Q5,-4 5,2 Z`} fill="#FFE08A" />{a < 0.5 && <circle r={12 + 80 * a} fill="none" stroke="#FFE9A8" strokeWidth={6 * (1 - a / 0.5) + 1} strokeOpacity={1 - a / 0.5} />}</g>}</g>); };
const Columns: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{COLS.map((c, ci) => { if (t < c.from || t > c.to) return null; const o = win(t, c.from, c.to), u = Math.min(1, Math.max(0, (t - c.t0) / (c.t1 - c.t0))), lead = c.adv0 + (c.adv1 - c.adv0) * (1.3 * u - 0.3 * u * u), bk = c.back && t > c.back ? 0.045 * Math.pow(t - c.back, 1.35) : 0;
  return (<g key={ci} opacity={o}>{Array.from({length: c.n}, (_, i) => { const h = c.hits.find(q => q.i === i), hit = !!h && t > h.t, w = lead - (ci ? Math.floor(i / 2) * c.gap * 1.6 + (i % 2) * c.gap * 0.55 : i * c.gap) - (h ? 0 : bk); if (w < 0.01 || w > 1) return null; const q = pointAt(c.pts, w), an = q.ang + Math.PI / 2, lane = (ci ? (i % 2 ? 16 : -16) : i === 0 ? 0 : i % 2 ? 15 : -13) / s;
    return (<g key={i} transform={`translate(${q.x + Math.cos(an) * lane},${q.y + Math.sin(an) * lane})`} opacity={Math.min(1, w / 0.04)}><TankG hit={hit} t={t} i={i} a={hit ? t - h!.t : 0} ang={q.ang * 180 / Math.PI + (c.back && !h && t > c.back ? 180 : 0)} k={1.05 / s} /></g>); })}</g>); })}
  {WRECKS.map((w, i) => { if (t < w.t || t > w.to) return null; const [x, y] = project(w.at[0], w.at[1]); return <g key={'w' + i} transform={`translate(${x},${y})`} opacity={win(t, w.t, w.to, 0.15, 0.5)}><TankG hit t={t} i={i} a={t - w.t} ang={(i * 53) % 90 - 45} k={1.1 / s} /></g>; })}</g>);

// подпись, уходящая за край кадра или под левую колонку, плавно гаснет, а не обрезается
const RELIEF = (Object.keys(BOX) as (keyof typeof BOX)[]);
type K = keyof typeof BOX;
const KIDS: Partial<Record<K, K[]>> = {ov: ['ba', 'ln'], ba: ['rs', 'dv', 'lp', 'ps', 'sa', 'tl', 'hk'], ln: ['lg', 'so', 'tk', 'le'], le: ['lc']};
const DET = (k: K): [number, number] => (k === 'ov' ? [0, 0] : k === 'ba' || k === 'ln' ? [1.3, 2.3] : k === 'lc' ? [15, 26] : [4.4, 7.6]);   // соседи включаются одновременно: их веса на стыках дополняют друг друга
const Yl = (la: number) => project(30, la)[1], Xl = (lo: number) => project(lo, 50)[0];
// view и bare — только для обложек: своё место на карте и карта без стрелок и подписей
export const MapLayer: React.FC<{cover?: boolean; at?: number; view?: {c: LL; z: number}; bare?: boolean}> = ({cover, at, view, bare}) => {
  const [hRelief] = useState(() => delayRender('relief'));
  useEffect(() => {
    let n = RELIEF.length;
    const done = () => { if (--n === 0) continueRender(hRelief); };
    RELIEF.forEach(k => { const im = new window.Image(); im.onload = done; im.onerror = done; im.src = staticFile(`relief_${k}.jpg`); });
  }, [hRelief]);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = at ?? frame / fps, vc = view ? project(view.c[0], view.c[1]) : null, cam = vc ? {cx: vc[0], cy: vc[1], z: view!.z} : camAt(t), z = cam.z, s = BASE * z;
  const vx0 = cam.cx - (CX + 60) / s, vx1 = cam.cx + (W - CX + 60) / s, vy0 = cam.cy - (CY + 60) / s, vy1 = cam.cy + (H - CY + 60) / s;
  const inView = (b: BB) => b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1;
  // какую долю кадра закрывает подробный растр: дальний под ним слабеет, только если тот его и вправду закрыл
  const cover1 = (b: Box) => Math.max(0, Math.min(b.x + b.w, vx1) - Math.max(b.x, vx0)) * Math.max(0, Math.min(b.y + b.h, vy1) - Math.max(b.y, vy0)) / ((vx1 - vx0) * (vy1 - vy0));
  const boxIn = (b: Box) => b.x + b.w >= vx0 && b.x <= vx1 && b.y + b.h >= vy0 && b.y <= vy1;
  const sw = (px: number) => px / s;
  const T = `translate(${CX},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`;
  const XY = (ll: LL): [number, number] => { const [x, y] = project(ll[0], ll[1]); return [CX + (x - cam.cx) * s, CY + (y - cam.cy) * s]; };
  const fin = sstep(t, FIN_T - 0.6, FIN_T + 0.4), hud = HUD_WIN.some(h => t > h[0] && t < h[1]);
  // прозрачность подписи по её рамке: левая колонка, верхние плашки, края
  const edgeO = (x0: number, x1: number, y0: number, y1: number) => (sstep(x0, 772, 836) * (1 - fin) + sstep(x0, -30, 12) * fin) * (1 - sstep(x1, W - 12, W + 30)) * sstep(y0, 6, 30) * (1 - sstep(y1, 1006, 1040)) * (hud ? 1 - sstep(x1, 1320, 1380) * (1 - sstep(y0, 168, 196)) : 1);

  // значок города гаснет вместе со своей подписью
  const mkO = (m: (typeof MARKERS)[number]) => { const sz = m.big ? 32 : 26, h = m.big ? 48 : 40, [X, Y] = XY(m.at), right = m.side !== 'left', w = m.label.length * sz * 0.76 + 26, x0 = m.below ? X - w / 2 : right ? X + 14 : X - 14 - w, y0 = m.below ? Y + 16 : Y - h - 12; return edgeO(x0, x0 + w, y0, y0 + h); };
  const fs = frontAt(t), enP = frontPoly(fs.a, fs.b, fs.u), enemy = polyD(enP), ff = finAt(t), enF = frontPoly(ff.a, ff.b, ff.u), enemyF = polyD(enF), fK = tlAt(FINK_TL, t);
  const isl = ISL.filter(i => t >= i.on[0] && t <= i.on[1]).map(i => { const q = seg(i.tl, t), A = ISLES[i.k][q.a.f], B = ISLES[i.k][q.b.f]; const pp = A === B ? A : A.map((p, j): [number, number] => [p[0] + (B[j][0] - p[0]) * q.u, p[1] + (B[j][1] - p[1]) * q.u]); return {o: Math.min(1, (t - i.on[0]) / 0.05), p: pp, d: polyD(pp)}; });
  const iceK = win(t, ON.ice[0], ON.ice[1], 1.5, 1.0), night = tlAt(NIGHT_TL, t), rivC = '#3B7BD0', bigC = '#2C68B8';
  const riverMin = 24, bW = Math.max(sw(2.8), 0.12), loc = sstep(z, 9, 13), rW = sw(3.0 + 2.2 * sstep(z, 5, 24) + 4.6 * sstep(z, 40, 140)), hK = 1 + 0.9 * sstep(z, 45, 160);
  const det: Record<string, number> = {}; RELIEF.forEach(k => { det[k] = k === 'ov' ? 1 : boxIn(BOX[k]) ? sstep(z, DET(k)[0], DET(k)[1]) : 0; });
  const ro = (k: keyof typeof BOX) => det[k] * 0.97 * (1 - 0.6 * Math.max(0, ...(KIDS[k] ?? []).map(q => det[q] * cover1(BOX[q]))));
  const glow = (d: string, k = 1, w = 1) => (<g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke={C.front} strokeWidth={sw(34 * w)} strokeOpacity={0.16 * k} /><path d={d} stroke={C.front} strokeWidth={sw(17 * w)} strokeOpacity={0.34 * k} /><path d={d} stroke={C.front} strokeWidth={sw(8.5 * w)} strokeOpacity={0.98 * k} /></g>);

  const inland = (vx0 > Xl(24.8) && vy0 > Yl(56.85)) || (vx0 > Xl(30.45) && vy0 > Yl(62.9));   // моря в кадре нет — обрезка по берегу не нужна
  const land = (<g transform={T}>
    <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sov} />
    {/* линия фронта: свечение под заливкой — видно только на нашей стороне, при сдвиге фронта не мигает */}
    {fK > 0.01 && vy0 < Yl(59.7) && <g opacity={fK}>{glow(enemyF)}{glow(FINLAND_D)}</g>}{vy0 < Yl(59.7) && <><path d={enemyF} fill={C.fin} opacity={fK} /><path d={FINLAND_D} fill={C.neu} />{fK > 0.01 && <path d={FINLAND_D} fill={C.fin} opacity={fK} />}</>}
    {glow(enemy)}
    <path d={enemy} fill={C.fin} />{vx0 < Xl(29.95) && <g clipPath="url(#sov41)"><path d={NEUTRAL_D} fill={C.fin} /></g>}<path d={THIRD_D} fill={C.neu} />
    {isl.map((q, i) => <path key={'if' + i} d={q.d} fill={C.sov} opacity={q.o} />)}{isl.length > 0 && <g clipPath="url(#enemyC)">{isl.map((q, i) => <g key={i} opacity={q.o}>{glow(q.d, 0.9, 0.8)}<path d={q.d} fill={C.sov} /></g>)}</g>}
  </g>);

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="enemyC" clipPathUnits="userSpaceOnUse"><path d={enemy} /><path d={enemyF} /><path d={FINLAND_D} /></clipPath>
            <clipPath id="sov41" clipPathUnits="userSpaceOnUse"><path clipRule="evenodd" d={'M-3000,-3000H4000V4000H-3000Z' + SOV41_D} /></clipPath>
            <clipPath id="landC" clipPathUnits="userSpaceOnUse"><path d={LAND_D} transform={T} /></clipPath>
            {[["litY", "#FFC531"], ["litG", "#B8BFCC"]].map(([id, c]) => <radialGradient key={id} id={id}><stop offset="0" stopColor={c} stopOpacity={0.75} /><stop offset="0.35" stopColor={c} stopOpacity={0.3} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>)}
          </defs>
          <g transform={T}><rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} /></g>
          {inland ? land : <g clipPath="url(#landC)">{land}</g>}
          <g transform={T}>
            {RELIEF.map(k => { const o = ro(k), b = BOX[k]; return o < 0.01 ? null : <image key={k} href={staticFile(`relief_${k}.jpg`)} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={o} />; })}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(3, 1.4 + z * 0.15))} strokeOpacity={0.95 * (1 - sstep(z, 10, 15))}>{RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}</g>
            {LAKES.map((l, i) => (l.diag * s < 3.2 || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}{iceK > 0.01 && <path d={LADOGA.d} fill="#CFE2F4" fillOpacity={0.62 * iceK} />}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">{BIG.map((r, i) => !inView(r.bb) ? null : <g key={'bg' + i}>{loc > 0.01 && <path d={r.d} stroke={EDGE} strokeWidth={bW * 0.8 + sw(2.4)} strokeOpacity={0.5 * loc} />}<path d={r.d} stroke={loc > 0.5 ? rivC : bigC} strokeWidth={bW} /></g>)}</g>
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">{LOCAL.filter(r => inView(r.bb)).map(r => { const lo = r.main ? 1 : sstep(z, 2.6, 4.5), w = r.main ? Math.max(bW, rW * r.w * sstep(z, 1.5, 6)) : rW * r.w; return lo < 0.02 ? null : <g key={r.k} opacity={lo}><path d={r.d} stroke={EDGE} strokeOpacity={0.55 * sstep(z, 2, 5)} strokeWidth={w + sw(3)} /><path d={r.d} stroke={z > 3.5 ? '#4B8FE6' : bigC} strokeWidth={w} />{z > 20 && <path d={r.d} stroke="#CFE6FF" strokeWidth={sw(1.8 + 0.8 * r.w)} strokeDasharray={`${sw(14)} ${sw(34)}`} strokeDashoffset={-sw(t * 46)} strokeOpacity={0.6 * sstep(z, 20, 28)} />}</g>; })}</g>
            <Town s={s} en={enP} ef={enF} own={isl.map(q => q.p)} bb={[vx0, vy0, vx1, vy1]} />
            {night > 0.01 && <rect x={vx0} y={vy0} width={vx1 - vx0} height={vy1 - vy0} fill="#050A1C" fillOpacity={0.56 * night} />}
            {!bare && <><Rings t={t} s={s} /><Lines t={t} s={s} z={z} hK={hK} />
            {/* стрелки */}
            {PATHS.map((p, i) => {
              if (t < p.from || t > p.to + 0.6) return null;
              const pr = Math.min(1, (t - p.from) / p.dur), o = Math.min(1, Math.max(0, (p.to + 0.6 - t) / 0.6));
              const q = pointAt(p.pts, ease(pr)), w = (p.w || 5) / s, ah = Math.max(15, (p.w || 5) * 2.1) / s, dash = p.dash ? p.dash.split(' ').map(v => (parseFloat(v) / s).toString()).join(' ') : undefined;
              return (
                <g key={i} opacity={o}>
                  <path d={q.d} fill="none" stroke={EDGE} strokeWidth={w * 1.7} strokeOpacity={0.75} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {!dash && <path d={q.d} fill="none" stroke={p.color} strokeWidth={w * 2.4} strokeOpacity={0.2} strokeLinecap="round" strokeLinejoin="round" />}
                  <path d={q.d} fill="none" stroke={p.color} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {p.arrow && <polygon points={`${ah},0 ${-ah * 0.7},${-ah * 0.75} ${-ah * 0.7},${ah * 0.75}`} fill={p.color} stroke={EDGE} strokeWidth={w * 0.5} strokeOpacity={0.75} paintOrder="stroke" transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI})`} />}
                  {p.x && pr >= 1 && <XMark at={p.pts[p.pts.length - 1]} k={Math.min(1, (t - p.from - p.dur) / 0.35)} s={s} />}
                </g>
              );
            })}
            <Things t={t} s={s} z={z} /><Lit t={t} s={s} /><Marat t={t} s={s} /><Movers t={t} s={s} />{CUT.map((c, i) => t < c.from || t > c.to ? null : <XMark key={'x' + i} at={c.at} k={Math.min(1, (t - c.from) / 0.3, (c.to - t) / 0.2)} s={s} />)}<Columns t={t} s={s} /><Explosions t={t} s={s} /><Arcs t={t} s={s} />
            {MARKERS.map((m, i) => {
              if (t < m.from || t > m.to) return null;
              const [x, y] = project(m.at[0], m.at[1]), a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5), p1 = Math.min(1, (t - m.from) * 0.8), ringA = p1 < 1 ? Math.min(1, p1 * 6) * (1 - p1) * 0.8 : 0, col = m.color || '#FFFFFF';
              return (<g key={i} opacity={a * mkO(m)} transform={`translate(${x},${y})`}>{ringA > 0 && <circle r={(10 + p1 * 44) / s} fill="none" stroke={col} strokeWidth={3 / s} opacity={ringA} />}<circle r={(m.big ? 11 : 9) / s} fill={col} stroke={C.bg} strokeWidth={2.6 / s} /></g>);
            })}
            {FIN_PTS.map((m, i) => { if (t < m.t) return null; const [x, y] = project(m.at[0], m.at[1]), k = back((t - m.t) / 0.45), pu = (t * 0.7 + i * 0.2) % 1; return <g key={'fp' + i} transform={`translate(${x},${y}) scale(${k / s})`}><circle r={16 + 34 * pu} fill="none" stroke="#FFC531" strokeWidth={4} strokeOpacity={0.7 * (1 - pu)} /><circle r={17} fill="#0B1220" stroke="#FFC531" strokeWidth={6} /><circle r={7} fill="#FF6A5A" /></g>; })}
            </>}
          </g>
        </svg>
        {/* подписи постоянного размера */}
        {!bare && <>
        {LABELS.map((l, i) => {
          const za = sstep(z, l.z[0] * 0.94, l.z[0]) * (1 - sstep(z, l.z[1], l.z[1] * 1.1)); if (za < 0.02) return null;
          const [X, Y] = XY(l.at), sz = l.sz || 24, hw = l.t.length * (sz * 0.74 + 4) / 2, eo = edgeO(X - hw, X + hw, Y - 16, Y + 16) * (l.hide ? l.hide.reduce((a, h) => a * (1 - win(t, h[0], h[1], 0.3, 0.3)), 1) : 1); if (eo < (cover ? 0.95 : 0.02)) return null;
          return <div key={'l' + i} style={{position: 'absolute', left: X, top: Y, transform: 'translate(-50%, -50%)', fontFamily: FONT, fontWeight: 800, fontSize: sz, letterSpacing: 4, opacity: za * eo, color: l.col ?? 'rgba(214,224,246,.78)', textShadow: '0 0 5px #05080F, 0 0 2px #05080F', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{l.t}</div>;
        })}
        {CHIPS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [X, Y] = XY(m.at), hw = m.n.length * 10.2 + 26, a = Math.min(1, (t - m.from) / 0.3, (m.to - t) / 0.3), eo = edgeO(X - hw, X + hw, Y - 26, Y + 26), col = m.ours ? '#FF6A5A' : '#B8BFCC'; if (eo < 0.02) return null;
          return <div key={'a' + i} style={{position: 'absolute', left: X, top: Y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * a})`, opacity: a * eo, padding: '6px 18px', borderRadius: 12, background: 'rgba(5,8,15,.92)', border: `4px solid ${col}`, fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#fff', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{m.n}</div>;
        })}
        {RULERS.map((r, i) => {
          if (t < r.from || t > r.to) return null;
          const a = Math.min(1, (t - r.from) / 0.4, (r.to - t) / 0.4);
          const [X1, Y1] = XY(r.a), [X2, Y2] = XY(r.b), L = Math.hypot(X2 - X1, Y2 - Y1); if (L < 30) return null;
          const ang = Math.atan2(Y2 - Y1, X2 - X1) * 180 / Math.PI, vert = Math.abs(ang) > 45 && Math.abs(ang) < 135, MX = (X1 + X2) / 2, MY = (Y1 + Y2) / 2, k = Math.min(1, (t - r.from) / 0.6);
          const bar: React.CSSProperties = {position: 'absolute', background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'};
          return <React.Fragment key={'r' + i}><div style={{position: 'absolute', left: X1, top: Y1, width: L * k, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', opacity: a, pointerEvents: 'none'}}>
            <div style={{...bar, left: 0, right: 0, top: -2, height: 4}} /><div style={{...bar, left: -2, top: -14, width: 4, height: 28}} /><div style={{...bar, right: -2, top: -14, width: 4, height: 28}} />
          </div>
          <div style={{position: 'absolute', left: MX + (vert ? (r.left ? -26 : 26) : 0), top: MY + (vert ? 0 : r.low ? 22 : -22), transform: vert ? (r.left ? 'translate(-100%,-50%)' : 'translate(0,-50%)') : r.low ? 'translate(-50%,0)' : 'translate(-50%,-100%)', opacity: a, background: 'rgba(5,8,15,.92)', border: '3px solid #FFC531', borderRadius: 10, padding: '2px 14px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#FFC531', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{r.label}</div></React.Fragment>;
        })}
        {MARKERS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const sz = m.big ? 32 : 26, h = m.big ? 48 : 40, [X, Y] = XY(m.at), a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5), right = m.side !== 'left', mw = m.label.length * sz * 0.76 + 26, x0 = m.below ? X - mw / 2 : right ? X + 14 : X - 14 - mw, y0 = m.below ? Y + 16 : Y - h - 12, eo = edgeO(x0, x0 + mw, y0, y0 + h); if (eo < 0.02) return null;
          return <div key={'m' + i} style={{position: 'absolute', left: X + (m.below ? 0 : right ? 14 : -14), top: y0, transform: m.below ? 'translateX(-50%)' : right ? 'none' : 'translateX(-100%)', height: h, lineHeight: h + 'px', padding: '0 13px', borderRadius: 8, background: 'rgba(5,8,15,.92)', fontFamily: FONT, fontWeight: 800, fontSize: sz, color: m.color || '#fff', whiteSpace: 'nowrap', opacity: a * eo, pointerEvents: 'none'}}>{m.label}</div>;
        })}
        {FIN_PTS.map((m, i) => { if (t < m.t) return null; const [X, Y] = XY(m.at), a = Math.min(1, (t - m.t) / 0.4), r = m.side === 'left'; return <div key={'fl' + i} style={{position: 'absolute', left: X + (m.side === 'below' ? 0 : r ? -34 : 34), top: Y + (m.dy ?? 0), transform: `translate(${m.side === 'below' ? '-50%' : r ? '-100%' : '0'},-50%) scale(${0.85 + 0.15 * a})`, transformOrigin: r ? '100% 50%' : '0 50%', opacity: a, background: 'rgba(5,8,15,.92)', border: '3px solid #FFC531', borderRadius: 14, padding: '8px 20px', fontFamily: FONT, whiteSpace: 'nowrap', textAlign: m.side === 'below' ? 'center' : 'left'}}><div style={{fontWeight: 900, fontSize: 27, color: '#fff', lineHeight: 1.1}}>{m.a}</div><div style={{fontWeight: 800, fontSize: 20, color: C.accent, marginTop: 3}}>{m.b}</div></div>; })}
        </>}
      </div>
    </Cam.Provider>
  );
};
