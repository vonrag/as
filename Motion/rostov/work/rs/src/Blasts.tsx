import React from 'react';
import {project, CITY} from './geo';
import {ON, WRECKS, MOVERS} from './data';
import {EVS, hash, win, pointAt} from './MapLayer';
import {View, pt} from './gl/view';

// Взрывы плоской версии, поставленные на объёмный рельеф: вспышка, огонь, круг по земле, дым
// Пехота: те же фигурки, что и в виджетах, стоят на рельефе и идут вдоль стрелок
const SQ: [number, number][] = [[-26, -14], [-22, 13], [-4, -17], [0, 16], [16, -10], [22, 11]];
const Man = ({en}: {en: boolean}) => en ? <><path d="M-17,34 L-17,8 Q-17,-6 0,-6 Q17,-6 17,8 L17,34 Z" fill="#6B7588" stroke="#E9EEF5" strokeWidth={4} /><circle cy={-17} r={10} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={2.6} /><path d="M-15,-17 Q-15,-34 0,-34 Q15,-34 15,-17 L18,-15 L-18,-15 Z" fill="#3A4356" stroke="#E9EEF5" strokeWidth={3} /></>
  : <><path d="M-17,34 L-17,8 Q-17,-6 0,-6 Q17,-6 17,8 L17,34 Z" fill="#C93A30" stroke="#FFD9D2" strokeWidth={4} /><circle cy={-17} r={10} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={2.6} /><path d="M-12,-20 Q-9,-35 4,-33 Q13,-30 12,-19 Z" fill="#7D8B4E" stroke="#0B0F17" strokeWidth={2.6} /></>;
export const Squads: React.FC<{v: View; t: number}> = ({v, t}) => {
  const M: {X: number; Y: number; k: number; o: number; en: boolean; id: string}[] = [];
  MOVERS.forEach((m, mi) => { if (m.kind !== 'foot' || t < m.from || t > m.to) return; const o = Math.min(1, (t - m.from) / 0.35, (m.to - t) / 0.35);
    for (let i = 0; i < m.n; i++) { const raw = (t - m.from) * m.v - (m.once ? i * (m.gap ?? 0.07) : 0) + (m.once ? 0 : i / m.n), u = m.f ? m.f(t) - 0.02 - (i + 0.6) * (m.gap ?? 0.07) : m.once ? raw : raw % 1; if (u <= 0 || u >= 1) continue; const q = pointAt(m.pts, u), fd = Math.min(1, u / 0.04, (1 - u) / 0.04) * o, k = m.k ?? 1, c = Math.cos(q.ang), s = Math.sin(q.ang);
      SQ.forEach(([l, w], j) => { const L = l * 1.15 * k / v.s, W = w * 1.15 * k / v.s, p = pt(v, q.x + L * c - W * s, q.y + L * s + W * c); if (p.dep < v.P * 0.35 || p.X < -40 || p.X > 1120 || p.Y < -40 || p.Y > 1990) return; const b = Math.abs(Math.sin(t * 10 + j * 1.9 + i * 2.3)); M.push({X: p.X, Y: p.Y - 2.6 * b * p.f, k: 0.40 * k * p.f, o: fd, en: !!m.enemy, id: mi + '_' + i + '_' + j}); }); } });
  M.sort((a, b) => a.Y - b.Y);
  return <g strokeLinejoin="round">{M.map(m => <g key={m.id} transform={`translate(${m.X.toFixed(1)},${m.Y.toFixed(1)}) scale(${m.k.toFixed(3)})`} opacity={m.o}><ellipse cy={34} rx={20} ry={7} fill="#05080F" fillOpacity={0.45} /><Man en={m.en} /></g>)}</g>;
};
const BR = project(CITY.bridge[0], CITY.bridge[1]);
export const Blasts: React.FC<{v: View; t: number}> = ({v, t}) => {
  const R = Math.min(52, Math.max(27, 0.5 * v.s)), sq = v.ct, ok = (p: {dep: number; X: number; Y: number}) => p.dep > v.P * 0.3 && p.X > -150 && p.X < 1230 && p.Y > -150 && p.Y < 2070;
  const bl = t - ON.blast, B = pt(v, BR[0], BR[1], 14), fl = bl > 0 ? Math.max(0, 1 - bl / 0.45) : 0;
  return (<g>
    {WRECKS.map((w, i) => { if (t < w.t || t > w.to) return null; const [x, y] = project(w.at[0], w.at[1]), p = pt(v, x, y, 14), a = t - w.t; if (!ok(p)) return null; const f = 0.75 + 0.25 * Math.sin(t * 17 + i * 2.1), k = 1.5 * p.f;
      return <g key={'w' + i} transform={`translate(${p.X},${p.Y}) scale(${k})`} opacity={win(t, w.t, w.to, 0.15, 0.5)}>{[0, 1, 2].map(j => { const u = (t * 0.55 + j / 3 + i * 0.21) % 1; return <circle key={j} cx={-3 + 9 * u + Math.sin(j * 2 + i) * 3} cy={-14 - 46 * u} r={6 + 11 * u} fill="#24262C" fillOpacity={0.6 * Math.min(1, u * 5) * (1 - u)} />; })}<path d={`M-10,2 Q-12,-10 -4,${-14 * f - 6} Q-1,-8 3,${-20 * f - 4} Q7,-8 10,2 Z`} fill="#FF7A1A" /><path d={`M-5,2 Q-5,-5 0,${-9 * f - 2} Q5,-4 5,2 Z`} fill="#FFE08A" />{a < 0.5 && <ellipse rx={12 + 80 * a} ry={(12 + 80 * a) * sq} fill="none" stroke="#FFE9A8" strokeWidth={6 * (1 - a / 0.5) + 1} strokeOpacity={1 - a / 0.5} />}</g>; })}
    {EVS.filter(e => t >= e.t && t < e.t + 1.2).map(e => {
      const p = pt(v, e.x, e.y, 4); if (!ok(p)) return null; const a = t - e.t, r = R * e.k * p.f, f0 = Math.max(0, 1 - a / 0.14), fb = Math.max(0, 1 - a / 0.5), sh = Math.max(0, 1 - a / 0.55), sm = Math.max(0, 1 - a / 1.2), rr = r * (0.5 + 1.9 * (1 - sh)), up = r * 0.35;
      return (<g key={e.t.toFixed(4) + '_' + e.x.toFixed(4)}>
        <circle cx={p.X} cy={p.Y - up - r * 0.9 * a} r={r * (0.9 + a * 0.9)} fill={e.w ? '#DDEBF7' : '#3A3330'} fillOpacity={0.45 * sm} />
        <ellipse cx={p.X} cy={p.Y} rx={rr} ry={rr * sq} fill="none" stroke={e.w ? '#FFFFFF' : '#FFD9A0'} strokeWidth={r * 0.12} strokeOpacity={0.8 * sh} />
        {!e.w && fb > 0 && <circle cx={p.X} cy={p.Y - up} r={r * (0.35 + 0.65 * (1 - fb))} fill="#FF7A1A" fillOpacity={0.95 * fb} />}
        {f0 > 0 && <circle cx={p.X} cy={p.Y - up} r={r * 0.55 * (0.6 + 0.4 * f0)} fill="#FFF4C2" fillOpacity={f0} />}
      </g>); })}
    {bl > 0 && bl < 4 && ok(B) && <g>
      {bl < 1.8 && [0, 1].map(i => { const r = 20 + (300 - i * 110) * Math.min(1, bl / 1.5); return <ellipse key={i} cx={B.X} cy={B.Y} rx={r} ry={r * sq} fill="none" stroke={i ? '#FFB45A' : '#FFFFFF'} strokeWidth={(14 - 6 * i) * (1 - bl / 1.8)} strokeOpacity={1 - bl / 1.8} />; })}
      {Array.from({length: 20}, (_, i) => { const q = hash(i, 11) * Math.PI * 2, u = Math.min(1, bl / (1.2 + hash(i, 12))), r = (30 + 170 * hash(i, 13)) * (1 - (1 - u) * (1 - u)), hot = i % 4 === 0; return <circle key={'d' + i} cx={B.X + Math.cos(q) * r} cy={B.Y + Math.sin(q) * r * sq - 150 * u * hash(i, 14)} r={14 + 40 * u} fill={hot ? '#FF7A1A' : '#3A3330'} fillOpacity={(hot ? 0.9 : 0.6) * (1 - u) * (1 - bl / 4)} />; })}
      {fl > 0 && <circle cx={B.X} cy={B.Y - 20} r={50 + 230 * (1 - fl)} fill="#FFF4C2" fillOpacity={0.85 * fl} />}
    </g>}
  </g>);
};
