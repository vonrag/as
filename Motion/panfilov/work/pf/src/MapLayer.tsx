import React, {createContext, useEffect, useState} from 'react';
import {Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {project, ptsD, MAP_W, MAP_H, LAND_D, NEUTRAL_D, SOV41_D, LAKES, RIVERS, BIG, LOCAL, BOX, CELLS, ISLES, frontPoly, HOUSES, TREES, DEF, along, GUNS, MINES, TRENCH, CITY} from './geo';
import type {LL, BB, Box} from './geo';
import {CAM, plateShift, PATHS, MARKERS, frontAt, LABELS, FIRES, CHIPS, RULERS, NIGHT_TL, ARCS, MOVERS, LINES, RINGS, ISL, FLASH, FIN_T, FIN2_T, DEF_ON, GUN_ON, MINE_ON, TR_ON, T_6, T_3, T_OTH, T_KV, T_25L, T_18B, T_PGB, T_4R, T_POD} from './data';
import {fly} from './fly';
import {C, W, H, CX, CY, FONT} from './theme';

const BASE = W / MAP_W;
export const Cam = createContext({s: BASE});
export const ease = Easing.bezier(0.45, 0, 0.15, 1);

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
  const z = Math.exp(lz / sw); return {cx: ax / sw, cy: ay / sw - plateShift(t) / (BASE * z), z};
}
type PQ = {d: string; x: number; y: number; ang: number};
const PXY = new WeakMap<object, {P: [number, number][]; L: number[]; tot: number}>();
export function pointAt(pts: number[][], p: number): PQ {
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
export const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const EDGE = '#05080F';
const polyD = (P: [number, number][]) => 'M' + P.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + 'Z';
export const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const win = (t: number, a: number, b: number, i = 0.4, o = 0.4) => Math.max(0, Math.min(1, (t - a) / i, (b - t) / o));
export const back = (u: number) => u <= 0 ? 0 : Easing.out(Easing.back(2))(Math.min(1, u));

// ── взрывы ──
type Ev = {t: number; x: number; y: number; k: number; w: boolean};
export const EVS: Ev[] = (() => {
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
export const XMark: React.FC<{at: LL; k: number; s: number}> = ({at, k, s}) => { const [x, y] = project(at[0], at[1]); return k <= 0 ? null : <g transform={`translate(${x},${y}) scale(${Easing.out(Easing.back(2))(k) / s})`}><circle r={30} fill="rgba(5,8,15,.92)" stroke="#FF5A4D" strokeWidth={6} /><path d="M-12,-12 L12,12 M12,-12 L-12,12" stroke="#FF5A4D" strokeWidth={8} strokeLinecap="round" /></g>; };
const Lines: React.FC<{t: number; s: number; z: number; hK: number}> = ({t, s, z, hK}) => { const k0 = 0.62 + 0.38 * sstep(z, 40, 110); return (<g>{LINES.map((l, i) => {
  if (t < l.from || t > l.to + 0.5) return null;
  const pr = Math.min(1, (t - l.from) / l.dur), o = Math.min(1, (l.to + 0.5 - t) / 0.5), q = pointAt(l.pts, ease(pr));
  return (<g key={i} opacity={o}>
    {l.kind === 'rail' && <RailPath d={q.d} s={s} w={0.8} />}
    {l.kind === 'road' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={17 / s} strokeOpacity={0.75} /><path d={q.d} stroke="#F2DDA4" strokeWidth={10 / s} /></g>}
    {l.kind === 'hwy' && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={13 * hK / s} strokeOpacity={0.7} /><path d={q.d} stroke="#AEB7C6" strokeWidth={7 * hK / s} /><path d={q.d} stroke={EDGE} strokeWidth={1.8 * hK / s} strokeDasharray={`${10 / s} ${9 / s}`} /></g>}
    {pr < 1 && <circle cx={q.x} cy={q.y} r={7 / s} fill="#FFC531" />}
  </g>);
})}</g>); };
// ── машины, поезда, корабли, танки, трамваи ──
export const Icon: React.FC<{kind: string; load?: boolean; enemy?: boolean; t: number; i: number}> = ({kind, load, enemy, t, i}) => {
  if (kind === 'truck') return <g stroke="#0B0F17" strokeWidth={2}><rect x={-20} y={-8} width={25} height={16} rx={2} fill={load ? '#D8C79A' : '#8E9AB0'} /><rect x={6} y={-7} width={12} height={14} rx={3} fill="#2A3142" stroke="#E9EEF5" /><circle cx={22} cy={0} r={3.4} fill="#FFE9A8" stroke="none" /></g>;
  if (kind === 'gtruck') return <g stroke="#10151F" strokeWidth={2.2}><rect x={-20} y={-8.5} width={25} height={17} rx={2} fill={i % 3 === 1 ? '#7C869A' : '#A9B1C0'} /><path d="M-13,-8 L-13,8 M-6,-8 L-6,8" strokeWidth={1.6} strokeOpacity={0.55} /><rect x={6} y={-7.5} width={13} height={15} rx={3} fill="#C9CED8" /><circle cx={22} cy={0} r={3} fill="#FFE9A8" stroke="none" /></g>;
  if (kind === 'car') return <g><rect x={-20} y={-10} width={40} height={20} rx={8} fill="#10151F" stroke="#FFFFFF" strokeWidth={2.6} /><rect x={-9} y={-7} width={17} height={14} rx={4} fill="#A9C4E6" /><circle cx={21} cy={-5} r={2.8} fill="#FFE9A8" /><circle cx={21} cy={5} r={2.8} fill="#FFE9A8" /><rect x={-14} y={-3.4} width={5} height={6.8} fill="#E2483C" /></g>;
  if (kind === 'tank' && enemy) return <g><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#5A6476" stroke="#10151F" strokeWidth={2.6} /><path d="M2,0 L30,0" stroke="#10151F" strokeWidth={7} strokeLinecap="round" /><path d="M2,0 L30,0" stroke="#C9CED8" strokeWidth={4} strokeLinecap="round" /><circle r={7} fill="#C9CED8" stroke="#10151F" strokeWidth={2.2} /></g>;
  if (kind === 'tank') return <g><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.4} /><path d="M2,0 L30,0" stroke="#D9DEE7" strokeWidth={4} strokeLinecap="round" /><circle r={7} fill="#3A4356" stroke="#D9DEE7" strokeWidth={2.2} /></g>;
  if (kind === 'plane' && enemy) return <g><path d="M34,0 Q30,-5 20,-5 L8,-5 L2,-40 L-9,-40 L-8,-5 L-22,-4 L-27,-15 L-33,-15 L-31,0 L-33,15 L-27,15 L-22,4 L-8,5 L-9,40 L2,40 L8,5 L20,5 Q30,5 34,0 Z" fill="#C9CED8" stroke="#10151F" strokeWidth={2.6} strokeLinejoin="round" /><path d="M-3,-30 L-3,-18 M-9,-24 L3,-24 M-3,18 L-3,30 M-9,24 L3,24" stroke="#10151F" strokeWidth={3.4} /><path d="M35,-7 L35,7" stroke="#F2F4F8" strokeWidth={2.4} strokeOpacity={0.5 + 0.5 * Math.sin(t * 40 + i)} /></g>;
  if (kind === 'plane') return <g><path d="M34,0 Q30,-5 20,-5 L8,-5 L2,-40 L-9,-40 L-8,-5 L-22,-4 L-27,-15 L-33,-15 L-31,0 L-33,15 L-27,15 L-22,4 L-8,5 L-9,40 L2,40 L8,5 L20,5 Q30,5 34,0 Z" fill="#1A1E26" stroke="#FFE9A8" strokeWidth={2.4} strokeLinejoin="round" /><path d="M9,-27 L9,-16 M9,16 L9,27" stroke="#FFE9A8" strokeWidth={3} strokeOpacity={0.5 + 0.5 * Math.sin(t * 40 + i)} /><circle cx={-3} cy={-24} r={3.6} fill="#E2483C" /><circle cx={-3} cy={24} r={3.6} fill="#E2483C" /></g>;
  if (kind === 'cav') return <g><ellipse rx={20} ry={7.5} fill="#1A1E26" stroke="#FFE9A8" strokeWidth={2.4} /><path d="M16,0 L30,0" stroke="#FFE9A8" strokeWidth={7} strokeLinecap="round" /><circle cx={-1} r={6.4} fill="#FF6A5A" stroke="#FFFFFF" strokeWidth={2} /><path d="M2,-6 L17,-15" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" /></g>;
  if (kind === 'foot') return <g>{[[-15, -7], [-15, 7], [-4, -7], [-4, 7], [7, -7], [7, 7], [18, 0]].map(([x, y], j) => <circle key={j} cx={x} cy={y + Math.sin(t * 9 + j * 1.7 + i) * 1.4} r={4.6} fill={j === 6 ? (enemy ? '#5A6476' : '#FF6A5A') : enemy ? '#C9CED8' : '#10151F'} stroke={enemy ? '#10151F' : '#FFFFFF'} strokeWidth={2} />)}</g>;
  return null;
};
const Movers: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{MOVERS.map((m, mi) => {
  if (t < m.from || t > m.to) return null;
  const o = Math.min(1, (t - m.from) / 0.4, (m.to - t) / 0.4);
  return (<g key={mi} opacity={o}>{Array.from({length: m.n}).map((_, i) => {
    const raw = (t - m.from) * m.v - (m.once ? i * (m.gap ?? 0.07) : 0) + (m.once ? 0 : i / m.n), u = m.f ? m.f(t) - 0.02 - (i + 0.6) * (m.gap ?? 0.07) : m.once ? raw : raw % 1; if (u <= 0 || u >= 1) return null;
    const q = pointAt(m.pts, u), fd = Math.min(1, u / 0.04, (1 - u) / 0.04), k = (m.k ?? 1) * 1.12;
        return <g key={i} transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI}) scale(${k / s},${k / s})`} opacity={fd}><Icon kind={m.kind} load={m.load} enemy={m.enemy} t={t} i={i} /></g>;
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
export const inside = (P: [number, number][], x: number, y: number) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const cellD = (c: (typeof CELLS)[number]) => `M${f2(c.x - c.w / 2)},${f2(c.y - c.h / 2)}h${f2(c.w)}v${f2(c.h)}h${f2(-c.w)}Z`;
const Town: React.FC<{s: number; en: [number, number][]; own: [number, number][][]; foe: [number, number][][]; bb: BB}> = ({s, en, own, foe, bb}) => {
  const vis = CELLS.filter(c => c.S * s > 4 && c.x > bb[0] && c.x < bb[2] && c.y > bb[1] && c.y < bb[3]); if (!vis.length) return null;
  const g = vis.map(c => inside(en, c.x, c.y) ? !own.some(p => inside(p, c.x, c.y)) : foe.some(p => inside(p, c.x, c.y)));
  return (<g strokeLinejoin="round">{[...new Set(vis.map(c => c.S))].map(S => { const o = sstep(S * s, 4, 8), w = Math.min(2 / s, S * 0.12), D = (f: boolean) => vis.filter((c, i) => c.S === S && g[i] === f).map(cellD).join('');
    return (<g key={S}><path d={D(false)} fill="#F0604F" fillOpacity={0.96 * o} stroke="#2A0E0C" strokeOpacity={0.85 * o} strokeWidth={w} /><path d={D(true)} fill="#98A2B4" fillOpacity={0.96 * o} stroke="#10151F" strokeOpacity={0.85 * o} strokeWidth={w} /></g>); })}</g>); };
// ── кольцо сомкнулось: вспышка и расходящиеся круги ──
const Flash: React.FC<{t: number; s: number}> = ({t, s}) => (<g>{FLASH.map((q, i) => { const a = t - q.t; if (a < 0 || a > 1.6) return null; const [x, y] = project(q.at[0], q.at[1]), fl = Math.max(0, 1 - a / 0.4); return (<g key={i} transform={`translate(${x},${y}) scale(${1 / s})`}>
  {[0, 1, 2].map(k => { const u = Math.min(1, Math.max(0, (a - k * 0.12) / 1.3)); return u <= 0 || u >= 1 ? null : <circle key={k} r={30 + 330 * (1 - (1 - u) * (1 - u))} fill="none" stroke={k === 1 ? '#FFC531' : '#FFFFFF'} strokeWidth={(16 - 4 * k) * (1 - u) + 0.5} strokeOpacity={0.9 * (1 - u)} />; })}
  {fl > 0 && <circle r={40 + 190 * (1 - fl)} fill="#FFF4C2" fillOpacity={0.8 * fl} />}</g>); })}</g>);
// ── огонь на карте: в единицах карты растёт вместе с домом ──
export const flame = (h: number, f: number) => `M${-0.42 * h},${0.1 * h} Q${-0.5 * h},${-0.3 * h} ${-0.16 * h},${-0.55 * h * f - 0.15 * h} Q${-0.04 * h},${-0.36 * h} ${0.12 * h},${-0.8 * h * f - 0.15 * h} Q${0.32 * h},${-0.34 * h} ${0.42 * h},${0.1 * h} Z`;
const FireM: React.FC<{x: number; y: number; h: number; t: number; i: number; k: number}> = ({x, y, h, t, i, k}) => { if (k <= 0.01) return null; const f = 0.78 + 0.22 * Math.sin(t * 15 + i * 2.1) + 0.08 * Math.sin(t * 31 + i), H1 = h * k; return (<g transform={`translate(${x},${y})`}><circle r={H1 * 2.6} fill="url(#fireG)" opacity={0.75 + 0.12 * Math.sin(t * 9 + i)} />{[0, 1, 2].map(q => { const u = (t * 0.5 + q / 3 + i * 0.17) % 1; return <circle key={q} cx={H1 * (0.1 + 0.55 * u)} cy={-H1 * (0.6 + 2.0 * u)} r={H1 * (0.18 + 0.42 * u)} fill="#8A8F9A" fillOpacity={0.34 * (1 - u)} />; })}<path d={flame(H1, f)} fill="#FF7A1A" /><path d={flame(H1 * 0.55, 1.6 - f)} fill="#FFE08A" /></g>); };
// ── деревня и лес крупно ──
const TW_D = (q: number, part: 'body' | 'snow' | 'sh') => TREES.filter(e => e.c === q).map(e => { const h = e.h, w = h * 0.36, X = f2(e.x), Y = e.y; return part === 'sh' ? `M${f2(e.x - w * 0.9)},${f2(Y)}L${f2(e.x + w * 2.4)},${f2(Y + h * 0.3)}L${f2(e.x + w * 0.9)},${f2(Y)}Z` : part === 'body' ? `M${X},${f2(Y - h)}L${f2(e.x + w * 0.7)},${f2(Y - h * 0.42)}L${f2(e.x + w * 0.42)},${f2(Y - h * 0.42)}L${f2(e.x + w)},${f2(Y)}L${f2(e.x - w)},${f2(Y)}L${f2(e.x - w * 0.42)},${f2(Y - h * 0.42)}L${f2(e.x - w * 0.7)},${f2(Y - h * 0.42)}Z` : `M${X},${f2(Y - h)}L${f2(e.x + w * 0.34)},${f2(Y - h * 0.7)}L${f2(e.x - w * 0.05)},${f2(Y - h * 0.62)}L${f2(e.x - w * 0.4)},${f2(Y - h * 0.68)}ZM${f2(e.x - w * 0.46)},${f2(Y - h * 0.4)}L${f2(e.x + w * 0.1)},${f2(Y - h * 0.4)}L${f2(e.x - w * 0.3)},${f2(Y - h * 0.18)}L${f2(e.x - w * 0.78)},${f2(Y - h * 0.16)}Z`; }).join('');
const TREE_D = [0, 1, 2].map(q => ({b: TW_D(q, 'body'), s: TW_D(q, 'snow'), h: TW_D(q, 'sh')}));
const TCOL = ['#27483F', '#335A4B', '#1F3B38'];
const Village: React.FC<{z: number}> = ({z}) => { const o = sstep(z, 60, 95), oh = sstep(z, 56, 85); if (o < 0.01 && oh < 0.01) return null;
  return (<g><g opacity={o}>{TREE_D.map((d, i) => <path key={'h' + i} d={d.h} fill="#0A1420" fillOpacity={0.35} />)}{TREE_D.map((d, i) => <path key={'t' + i} d={d.b} fill={TCOL[i]} />)}<path d={TREE_D.map(d => d.s).join('')} fill="#DDE9F4" fillOpacity={0.82} /></g>
    {oh > 0.01 && <g opacity={oh}>{HOUSES.map((h, i) => { const w = 0.17 * h.k; return (<g key={i} transform={`translate(${h.x},${h.y})`} strokeLinejoin="round"><path d={`M${-w},${w * 0.75} L${-w},${-w * 0.15} L${w},${-w * 0.15} L${w},${w * 0.75} Z`} fill="#6E4E36" stroke="#0B0F17" strokeWidth={0.02} /><path d={`M${-w * 1.2},${-w * 0.1} L0,${-w * 1.05} L${w * 1.2},${-w * 0.1} Z`} fill="#E4EDF6" stroke="#0B0F17" strokeWidth={0.02} /></g>); })}</g>}
  </g>); };
// ── полоса дивизии: линия окопов от Львова до Болычева ──
const Defence: React.FC<{t: number; s: number; z: number}> = ({t, s, z}) => { const o = win(t, DEF_ON[0], DEF_ON[1], 0.3, 1.2); if (o <= 0) return null; const k = 0.8 + 0.35 * sstep(z, 14, 40), d = ptsD(DEF, false);
  return (<g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={EDGE} strokeWidth={21 * k / s} strokeOpacity={0.8} /><path d={d} stroke="#FF6A5A" strokeWidth={11.5 * k / s} /><path d={d} stroke="#5A1512" strokeWidth={11.5 * k / s} strokeLinecap="butt" strokeDasharray={`${3.5 / s} ${13 / s}`} /></g>); };
// пушки там, где могут пройти танки
const Guns: React.FC<{t: number; s: number; z: number}> = ({t, s, z}) => { const o = win(t, GUN_ON[0], GUN_ON[1], 0.1, 0.6); if (o <= 0) return null; const k0 = 0.95 + 0.45 * sstep(z, 20, 44);
  return (<g opacity={o}>{GUNS.map((q, i) => { const k = back((t - GUN_ON[0] - i * 0.17) / 0.35); if (k <= 0) return null; const [x, y] = project(q[0], q[1]), sh = t > T_6 - 0.9 && t < T_3 + 0.4, c = (t * 1.3 + i * 0.37) % 1, rc = sh ? Math.max(0, 1 - c / 0.18) : 0;
    return (<g key={i} transform={`translate(${x},${y}) scale(${k * k0 / s})`} strokeLinejoin="round"><g transform={`translate(${rc * 6},0)`}><path d="M6,-2 L-36,-8" stroke="#0B0F17" strokeWidth={10} strokeLinecap="round" /><path d="M6,-2 L-36,-8" stroke="#FFE9A8" strokeWidth={5.5} strokeLinecap="round" />{rc > 0 && <circle cx={-46} cy={-9} r={16 * rc} fill="#FFF4C2" />}</g><path d="M2,2 L32,14" stroke="#0B0F17" strokeWidth={8} strokeLinecap="round" /><path d="M2,2 L32,14" stroke="#C9CED8" strokeWidth={4} strokeLinecap="round" /><path d="M-10,-18 L-2,-20 L4,10 L-6,12 Z" fill="#6E7B45" stroke="#0B0F17" strokeWidth={3} /><circle cx={3} cy={7} r={11} fill="#1A1E26" stroke="#FFE9A8" strokeWidth={3.4} /><circle cx={3} cy={7} r={2.6} fill="#FFE9A8" /></g>); })}</g>); };
// мины на дорогах; у Болычева три срабатывают
const Mines: React.FC<{t: number; s: number; z: number}> = ({t, s, z}) => { const o = win(t, MINE_ON[0], MINE_ON[1], 0.1, 0.6); if (o <= 0) return null; const k0 = 0.62 + 0.55 * sstep(z, 20, 44), HIT = [13, 14, 16];
  return (<g opacity={o}>{MINES.map((q, i) => { const k = back((t - MINE_ON[0] - (i % 6) * 0.14 - Math.floor(i / 6) * 0.1) / 0.3), h = HIT.indexOf(i), a = h < 0 ? -1 : t - (T_POD - 0.25 + h * 0.42); if (k <= 0) return null; const [x, y] = project(q[0], q[1]);
    return (<g key={i} transform={`translate(${x},${y}) scale(${k * k0 / s})`}>{a < 0 && <><circle r={13} fill="#1A1E26" stroke="#FFC531" strokeWidth={4} /><circle r={4.4} fill="#FF5A4D" /></>}{a >= 0 && <ellipse rx={20} ry={13} fill="#14100E" fillOpacity={0.8} />}{a >= 0 && a < 1.1 && <><circle r={20 + 120 * (a / 1.1)} fill="none" stroke="#FFE9A8" strokeWidth={9 * (1 - a / 1.1)} strokeOpacity={1 - a / 1.1} /><circle r={18 + 34 * (a / 1.1)} fill="#FF7A1A" fillOpacity={0.95 * (1 - a / 1.1)} />{a < 0.2 && <circle r={56 * (1 - a / 0.2)} fill="#FFF4C2" />}</>}</g>); })}</g>); };
// подбитые у Болычева танки: шесть горят, три подорвались
const WR: [number, number, number][] = [[35.668, 55.7645, T_6 + 0.1], [35.652, 55.7585, T_6 + 0.35], [35.679, 55.7575, T_6 + 0.6], [35.637, 55.765, T_6 + 0.85], [35.66, 55.7495, T_6 + 1.1], [35.625, 55.7555, T_6 + 1.35]];
const Wrecks: React.FC<{t: number; s: number}> = ({t, s}) => { if (t < T_6 - 0.2 || t > T_OTH + 1.6) return null; const o = Math.min(1, (T_OTH + 1.6 - t) / 0.7); return (<g opacity={o}>{WR.map(([lo, la, t0], i) => { const [x, y] = project(lo, la), k = back((t - t0) / 0.35); return k <= 0 ? null : <g key={i} transform={`translate(${x},${y}) scale(${1.25 / s})`}><rect x={-18} y={-11} width={36} height={22} rx={4} fill="#2A2F3A" stroke="#05080F" strokeWidth={3} /><path d="M2,0 L28,-4" stroke="#05080F" strokeWidth={5} strokeLinecap="round" /><FireM x={0} y={4} h={36} t={t} i={i} k={k} /></g>; })}</g>); };
// окопы 4-й роты у разъезда: бойцы гаснут к вечеру
const TR_N = 28, KEEP = new Set([3, 9, 15, 20, 26]);
const Company: React.FC<{t: number; s: number}> = ({t, s}) => { const o = win(t, TR_ON[0], TR_ON[1], 0.4, 0.8); if (o <= 0) return null; const q = pointAt(TRENCH, ease(Math.min(1, (t - TR_ON[0]) / 1.1)));
  return (<g opacity={o}><g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q.d} stroke={EDGE} strokeWidth={26 / s} strokeOpacity={0.8} /><path d={q.d} stroke="#6A3B22" strokeWidth={17 / s} /><path d={q.d} stroke="#3A1F12" strokeWidth={17 / s} strokeLinecap="butt" strokeDasharray={`${3.5 / s} ${15 / s}`} /></g>
    {Array.from({length: TR_N}, (_, i) => { const p = along(TRENCH, (i + 0.5) / TR_N), [x, y] = project(p[0], p[1]), k = back((t - T_4R - i * 0.03) / 0.3), d = KEEP.has(i) ? 0 : sstep(t, T_KV + (i * 7 % TR_N) / TR_N * (T_25L - T_KV), T_KV + (i * 7 % TR_N) / TR_N * (T_25L - T_KV) + 0.5); return k <= 0 ? null : <g key={i} transform={`translate(${x + ((i % 2) ? 5 : -5) / s},${y}) scale(${k / s})`} opacity={1 - 0.86 * d}><circle r={7.6} fill={d > 0.5 ? '#6B7588' : '#FF6A5A'} stroke="#fff" strokeWidth={2.4} /></g>; })}</g>); };
// командный пункт в Гусеневе: дом с антенной
const Kp: React.FC<{t: number; s: number}> = ({t, s}) => { const o = win(t, T_18B, T_PGB + 1.6, 0.5, 0.8); if (o <= 0) return null; const [x, y] = project(CITY.gusen[0], CITY.gusen[1]); return (<g opacity={o} transform={`translate(${x},${y - 14 / s}) scale(${1.05 / s})`} strokeLinejoin="round"><path d="M-40,26 L-40,-8 L40,-8 L40,26 Z" fill="#6E4E36" stroke="#0B0F17" strokeWidth={4} /><path d="M-50,-6 L0,-42 L50,-6 Z" fill="#E4EDF6" stroke="#0B0F17" strokeWidth={4} /><rect x={-26} y={3} width={17} height={14} fill="#FFC531" stroke="#0B0F17" strokeWidth={3} /><rect x={10} y={3} width={17} height={14} fill="#FFC531" stroke="#0B0F17" strokeWidth={3} /><path d="M52,26 L52,-62 M40,-52 L64,-52 M44,-40 L60,-40" stroke="#C9CED8" strokeWidth={4} strokeLinecap="round" /></g>); };
export const star = (r: number) => Array.from({length: 10}, (_, j) => { const q = j % 2 ? r * 0.45 : r, a = -Math.PI / 2 + j * Math.PI / 5; return `${j ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(2)},${(Math.sin(a) * q).toFixed(2)}`; }).join('') + 'Z';
// подпись, уходящая за край кадра или под левую колонку, плавно гаснет, а не обрезается
const RELIEF = (Object.keys(BOX) as (keyof typeof BOX)[]);
const KIDS: Partial<Record<keyof typeof BOX, (keyof typeof BOX)[]>> = {ov: ['me'], me: ['mo'], mo: ['vo', 'kr', 'mc'], vo: ['du']};
const DET: Record<keyof typeof BOX, [number, number]> = {ov: [0, 0], me: [1.7, 2.9], mo: [4.6, 7.5], mc: [16, 30], vo: [10, 16], kr: [13, 20], du: [40, 64]};
const Yl = (la: number) => project(30, la)[1], Xl = (lo: number) => project(lo, 50)[0], SEA_Y = Yl(50), BAL_Y = Yl(58.6), WST_X = Xl(32.5), EST_X = Xl(41.5), NEU_X = Xl(32.8);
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
  
  // прозрачность подписи по её рамке: края кадра и зона виджетов сверху
  const top = cover ? 780 : t > FIN2_T ? 1090 : t > FIN_T ? 850 : 880;
  const edgeO = (x0: number, x1: number, y0: number, y1: number) => sstep(x0, -30, 12) * (1 - sstep(x1, W - 12, W + 30)) * sstep(y0, top - 40, top) * (1 - sstep(y1, 1640, 1690)) * (1 - sstep(y1, 1318, 1330) * (1 - sstep(y0, 1412, 1424)));
  // значок города гаснет вместе со своей подписью
  const mkO = (m: (typeof MARKERS)[number]) => { const sz = m.big ? 32 : 26, h = m.big ? 48 : 40, [X, Y] = XY(m.at), right = m.side !== 'left', w = m.label.length * sz * 0.76 + 26, x0 = m.below ? X - w / 2 : right ? X + 14 : X - 14 - w, y0 = m.below ? Y + 16 : Y - h - 12; return edgeO(x0, x0 + w, y0, y0 + h); };
  const fs = frontAt(t), enP = frontPoly(fs.a, fs.b, fs.u), enemy = polyD(enP);
  const isl = ISL.filter(i => t >= i.on[0] && t < i.on[1]).map(i => { const q = seg(i.tl, t), A = ISLES[i.k][q.a.f], B = ISLES[i.k][q.b.f], p = A === B ? A : A.map((v, j): [number, number] => [v[0] + (B[j][0] - v[0]) * q.u, v[1] + (B[j][1] - v[1]) * q.u]); return {o: i.fade ? Math.min(1, (i.on[1] - t) / 0.8) : 1, foe: !!i.foe, p, d: polyD(p)}; });
  const night = tlAt(NIGHT_TL, t), rivC = '#3B7BD0', bigC = '#2C68B8';
  const riverMin = 24, bW = Math.max(sw(2.8), 0.12), loc = sstep(z, 9, 13), rW = sw(3.0 + 2.2 * sstep(z, 5, 24) + 4.6 * sstep(z, 40, 140)), hK = 1 + 0.9 * sstep(z, 45, 160);
  const det: Record<string, number> = {}; RELIEF.forEach(k => { det[k] = k === 'ov' ? 1 : boxIn(BOX[k]) ? sstep(z, DET[k][0], DET[k][1]) : 0; });
  const ro = (k: keyof typeof BOX) => det[k] * 0.97 * (1 - 0.6 * Math.max(0, ...(KIDS[k] ?? []).map(q => det[q] * cover1(BOX[q]))));
  const glow = (d: string, k = 1, w = 1) => (<g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke={C.front} strokeWidth={sw(34 * w)} strokeOpacity={0.16 * k} /><path d={d} stroke={C.front} strokeWidth={sw(17 * w)} strokeOpacity={0.34 * k} /><path d={d} stroke={C.front} strokeWidth={sw(8.5 * w)} strokeOpacity={0.98 * k} /></g>);

  const inland = vy1 < SEA_Y && vy0 > BAL_Y && vx0 > WST_X && vx1 < EST_X;   // моря в кадре нет — обрезка по берегу не нужна
  const land = (<g transform={T}>
    <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sov} />
    {/* линия фронта: свечение под заливкой — видно только на нашей стороне, при сдвиге фронта не мигает */}
    {glow(enemy)}
    <path d={enemy} fill={C.fin} />{vx0 < NEU_X && <g clipPath="url(#sov41)"><path d={NEUTRAL_D} fill={C.neu} /></g>}
    {/* котёл рисуется так же, как фронт: свечение только на нашей стороне, поэтому миг смыкания кольца не виден как скачок */}
    {isl.map((q, i) => <g key={i} opacity={q.o}>{q.foe ? <>{glow(q.d)}<path d={q.d} fill={C.fin} /></> : <g clipPath={`url(#isl${i})`}><path d={q.d} fill={C.sov} />{glow(q.d)}</g>}</g>)}
  </g>);

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            {isl.map((q, i) => q.foe ? null : <clipPath key={i} id={`isl${i}`} clipPathUnits="userSpaceOnUse"><path d={q.d} /></clipPath>)}
            <clipPath id="sov41" clipPathUnits="userSpaceOnUse"><path clipRule="evenodd" d={'M-3000,-3000H4000V4000H-3000Z' + SOV41_D} /></clipPath>
            <clipPath id="landC" clipPathUnits="userSpaceOnUse"><path d={LAND_D} transform={T} /></clipPath>
            {[["fireG", "#FF8A2A"]].map(([id, c]) => <radialGradient key={id} id={id}><stop offset="0" stopColor={c} stopOpacity={0.75} /><stop offset="0.35" stopColor={c} stopOpacity={0.3} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>)}
          </defs>
          <g transform={T}><rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} /></g>
          {inland ? land : <g clipPath="url(#landC)">{land}</g>}
          <g transform={T}>
            {RELIEF.map(k => { const o = ro(k), b = BOX[k]; return o < 0.01 ? null : <image key={k} href={staticFile(`relief_${k}.jpg`)} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={o} />; })}
            {LAKES.map((l, i) => (l.diag * s < 3.2 || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(3, 1.4 + z * 0.15))} strokeOpacity={0.95 * (1 - sstep(z, 10, 15))}>{RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}</g>
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">{BIG.map((r, i) => !inView(r.bb) ? null : <g key={'bg' + i}>{loc > 0.01 && <path d={r.d} stroke={EDGE} strokeWidth={bW * 0.8 + sw(2.4)} strokeOpacity={0.5 * loc} />}<path d={r.d} stroke={loc > 0.5 ? rivC : bigC} strokeWidth={bW} /></g>)}</g>
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">{LOCAL.filter(r => inView(r.bb)).map(r => { const lo = r.main ? 1 : sstep(z, 7, 11), w = Math.max(r.main ? Math.max(bW, rW * r.w * sstep(z, 1.5, 6)) : rW * r.w, r.real);
              return lo < 0.02 ? null : <g key={r.k} opacity={lo}><path d={r.d} stroke={EDGE} strokeOpacity={0.55 * sstep(z, 2, 5)} strokeWidth={w + sw(3)} /><path d={r.d} stroke={z > 3.5 ? '#4B8FE6' : bigC} strokeWidth={w} />
              {z > 14 && <path d={r.d} stroke="#CFE6FF" strokeWidth={sw(1.8 + 0.8 * r.w)} strokeDasharray={`${sw(14)} ${sw(34)}`} strokeDashoffset={-sw(t * 46)} strokeOpacity={0.6 * sstep(z, 14, 20)} />}</g>; })}</g>
            <Town s={s} en={enP} own={isl.filter(q => !q.foe).map(q => q.p)} foe={isl.filter(q => q.foe).map(q => q.p)} bb={[vx0, vy0, vx1, vy1]} />
            <Village z={z} />
            {night > 0.01 && <rect x={vx0} y={vy0} width={vx1 - vx0} height={vy1 - vy0} fill="#050A1C" fillOpacity={0.56 * night} />}
            {!bare && <><Rings t={t} s={s} /><Lines t={t} s={s} z={z} hK={hK} /><Defence t={t} s={s} z={z} />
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
            <Mines t={t} s={s} z={z} /><Guns t={t} s={s} z={z} /><Company t={t} s={s} /><Movers t={t} s={s} /><Wrecks t={t} s={s} /><Kp t={t} s={s} /><Explosions t={t} s={s} /><Arcs t={t} s={s} /><Flash t={t} s={s} />
            {MARKERS.map((m, i) => {
              if (t < m.from || t > m.to) return null;
              const [x, y] = project(m.at[0], m.at[1]), a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5), p1 = Math.min(1, (t - m.from) * 0.8), ringA = p1 < 1 ? Math.min(1, p1 * 6) * (1 - p1) * 0.8 : 0, col = m.color || '#FFFFFF';
              return (<g key={i} opacity={a * mkO(m)} transform={`translate(${x},${y})`}>{ringA > 0 && <circle r={(10 + p1 * 44) / s} fill="none" stroke={col} strokeWidth={3 / s} opacity={ringA} />}<circle r={(m.big ? 11 : 9) / s} fill={col} stroke={C.bg} strokeWidth={2.6 / s} /></g>);
            })}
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
        </>}
      </div>
    </Cam.Provider>
  );
};
