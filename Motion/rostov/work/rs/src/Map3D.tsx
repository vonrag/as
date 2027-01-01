import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender, Easing} from 'remotion';
import {project, LL} from './geo';
import {ARCS, MOVERS, SIGNS, LIT, MARKERS, CHIPS, LABELS, RULERS, FIN_T} from './data';
import {C, W, H, FONT, LOOK} from './theme';
import {Blasts, Squads} from './Blasts';
import {pointAt, hash, sstep, win, back, star, SignG, Icon} from './MapLayer';
import {viewAt, View, pt, gScr, toG, heightPx} from './gl/view';
import {skyAt} from './gl/sky';
import {Engine} from './gl/engine';
import {paintMask, paintDecal, enemyPoly} from './gl/paint';
import {buildBoxes, buildFires, buildTrees} from './gl/solids';
const REL = LOOK === 'relief', NONE = {n: 0, d: new Float32Array(0)};

type Over = {cx: number; cy: number; z: number; tilt?: number; yaw?: number};
const mkCanvas = () => document.createElement('canvas');
export const Map3D: React.FC<{cover?: boolean; at?: number; view?: {c: LL; z: number; tilt?: number; yaw?: number}; bare?: boolean}> = ({cover, at, view, bare}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = at ?? frame / fps;
  const ref = useRef<HTMLCanvasElement>(null), eng = useRef<Engine | null>(null), mk = useRef<HTMLCanvasElement | null>(null), dk = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false), [h] = useState(() => delayRender('объёмная сцена', {timeoutInMilliseconds: 120000}));
  const dpr = typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio || 1), cw = Math.round(W * dpr), ch = Math.round(H * dpr);
  useEffect(() => { const e = new Engine(ref.current!); eng.current = e; mk.current = mkCanvas(); dk.current = mkCanvas(); e.load(f => staticFile(f)).then(() => setReady(true)); }, []);
  const vc = view ? project(view.c[0], view.c[1]) : null, v = viewAt(t, vc ? {cx: vc[0], cy: vc[1], z: view!.z, tilt: view!.tilt, yaw: view!.yaw} as Over : undefined);
  useLayoutEffect(() => {
    if (!ready) return; const e = eng.current!, q = Math.min(1, dpr) * 0.8, mw = Math.round((v.x1 - v.x0) * q), mh = Math.round((v.y1 - v.y0) * q);
    for (const c of [mk.current!, dk.current!]) if (c.width !== mw || c.height !== mh) { c.width = mw; c.height = mh; }
    const en = enemyPoly(t), sky = skyAt(t); paintMask(mk.current!, v, en); const dec = !bare && paintDecal(dk.current!, v), B = buildBoxes(v, en, sky.night), F = REL ? {f: new Float32Array(0), lights: []} : buildFires(v);
    e.draw({view: v, sky, mask: mk.current!, decal: dec ? dk.current! : null, boxes: B, trees: REL ? NONE : buildTrees(v, en), fires: F.f, lights: F.lights, tint: 0.80, front: 1, maskOn: true}); continueRender(h);
  });
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <canvas ref={ref} width={cw} height={ch} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />
      {ready && !bare && <Over3D v={v} t={t} cover={!!cover} />}
    </div>
  );
};

const f1 = (x: number) => x.toFixed(1);
const Over3D: React.FC<{v: View; t: number; cover: boolean}> = ({v, t, cover}) => {
  const z = v.z, XY = (ll: LL, up = 0) => { const [x, y] = project(ll[0], ll[1]); return pt(v, x, y, up); };
  const top = cover ? 780 : t > FIN_T ? 930 : 880;
  const edgeO = (x0: number, x1: number, y0: number, y1: number) => sstep(x0, -30, 12) * (1 - sstep(x1, W - 12, W + 30)) * sstep(y0, top - 40, top) * (1 - sstep(y1, 1640, 1690)) * (1 - sstep(y1, 1318, 1330) * (1 - sstep(y0, 1412, 1424)));
  // занятые места: метки и плашки; подписи карты под ними гаснут
  const busy: [number, number, number, number, number][] = [];
  MARKERS.forEach(m => { if (t < m.from || t > m.to) return; const p = XY(m.at), sz = m.big ? 32 : 26, w = m.label.length * sz * 0.76 + 26, h = m.big ? 48 : 40, x0 = m.below ? p.X - w / 2 : m.side !== 'left' ? p.X + 14 : p.X - 14 - w, y0 = m.below ? p.Y + 16 : p.Y - h - 24; busy.push([x0, y0, x0 + w, y0 + h, Math.min(1, (t - m.from) / 0.4, (m.to - t) / 0.4)]); });
  CHIPS.forEach(m => { if (t < m.from || t > m.to) return; const p = XY(m.at), hw = m.n.length * 10.2 + 26; busy.push([p.X - hw, p.Y - 88, p.X + hw, p.Y - 28, Math.min(1, (t - m.from) / 0.3, (m.to - t) / 0.3)]); });
  const free = (x0: number, x1: number, y0: number, y1: number) => busy.reduce((a, b) => { const g = Math.max(b[0] - x1, x0 - b[2], b[1] - y1, y0 - b[3]); return a * (1 - b[4] * (1 - sstep(g, -4, 16))); }, 1);
  const bill = (f: number) => Math.min(1.25, Math.max(0.55, f));
  return (<>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>{[['litY', '#FFC531'], ['litG', '#B8BFCC']].map(([id, c]) => <radialGradient key={id} id={id}><stop offset="0" stopColor={c} stopOpacity={0.75} /><stop offset="0.35" stopColor={c} stopOpacity={0.3} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>)}</defs>
      {REL && <Squads v={v} t={t} />}{REL && <Blasts v={v} t={t} />}
      {/* снаряды: настоящие дуги над землёй */}
      {ARCS.map((A, ai) => { if (t < A.from || t > A.to + 1.2) return null; return <g key={ai} strokeLinecap="round" fill="none">{Array.from({length: A.n}, (_, i) => {
        const Pd = 1.1 + hash(i, ai) * 0.5, q = (t - A.from) / Pd + hash(i, ai + 9), cyc = Math.floor(q), u = q % 1; if (t - u * Pd > A.to || t - u * Pd < A.from) return null;
        const r = (k: number) => hash(cyc * 17 + i * 3 + ai, k) * 2 - 1, a = project(A.a[0] + r(1) * A.da[0], A.a[1] + r(2) * A.da[1]), b = project(A.b[0] + r(3) * A.db[0], A.b[1] + r(4) * A.db[1]), hg = Math.hypot(b[0] - a[0], b[1] - a[1]) * v.s * 0.42, ha = heightPx(v, a[0], a[1]), hb = heightPx(v, b[0], b[1]);
        const at = (w: number) => { const g = toG(v, a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w); return gScr(v, g[0], g[1], ha + (hb - ha) * w + 4 * hg * w * (1 - w)); }, v0 = Math.max(0, u - 0.26), col = A.ours ? '#FFB08A' : '#E3E9F4', P = Array.from({length: 11}, (_, k) => at(v0 + (u - v0) * k / 10)); if (P.some(p => p.dep < v.P * 0.2)) return null; const hd = P[10], d = 'M' + P.map(p => f1(p.X) + ',' + f1(p.Y)).join('L'), A0 = at(0);
        return <g key={i}><path d={d} stroke={col} strokeWidth={7 * hd.f} strokeOpacity={0.28} /><path d={d} stroke={col} strokeWidth={2.6 * hd.f} strokeOpacity={0.95} /><circle cx={hd.X} cy={hd.Y} r={5 * hd.f} fill="#FFF4C2" />{u < 0.16 && <circle cx={A0.X} cy={A0.Y - 6} r={8 + 60 * u} fill="#FFB45A" fillOpacity={0.8 * (1 - u / 0.16)} />}</g>; })}</g>; })}
      {/* самолёт летит над картой, под ним тень */}
      {MOVERS.filter(m => m.kind === 'plane' && t >= m.from && t <= m.to).map((m, mi) => { const u = (t - m.from) * m.v; if (u <= 0 || u >= 1) return null; const q = pointAt(m.pts, u), g = pt(v, q.x, q.y), p = pt(v, q.x, q.y, 74), e = pt(v, q.x + Math.cos(q.ang) * 6 / v.s, q.y + Math.sin(q.ang) * 6 / v.s, 74), an = Math.atan2(e.Y - p.Y, e.X - p.X) * 180 / Math.PI, o = Math.min(1, (t - m.from) / 0.4, (m.to - t) / 0.4), k = (m.k ?? 1) * 1.15; return <g key={mi} opacity={o}><ellipse cx={g.X} cy={g.Y} rx={42 * k} ry={15 * k} fill="#05080F" fillOpacity={0.45} /><g transform={`translate(${p.X},${p.Y}) scale(1,.78) rotate(${an}) scale(${k})`}><Icon kind="plane" enemy t={t} i={0} /></g></g>; })}
      {SIGNS.map((g, i) => { if (t < g.from || t > g.to) return null; const p = XY(g.at), k = back((t - g.from) / 0.4) * (g.k2 ?? 1) * bill(p.f); return <g key={i} opacity={Math.min(1, (g.to - t) / 0.4)}><path d={`M${p.X},${p.Y} L${p.X},${p.Y - 40 * k}`} stroke="#FFC531" strokeWidth={4} /><ellipse cx={p.X} cy={p.Y} rx={12} ry={6} fill="#FFC531" /><g transform={`translate(${p.X},${p.Y - 62 * k}) scale(${k})`}><SignG k={g.k} t={t} a={t - g.from} i={i} ang={g.ang ?? 0} fire={false} /></g></g>; })}
      {LIT.map((g, i) => { if (t < g.from || t > g.to) return null; const a = t - g.from, o = Math.min(1, (g.to - t) / 0.4), k = back(a / 0.4), pu = (a * 0.8) % 1, p = XY(g.at), hh = 74 * k, c = g.color ?? '#FFC531'; return <g key={i} opacity={o}><ellipse cx={p.X} cy={p.Y} rx={150 * k} ry={74 * k} fill="url(#litY)" /><ellipse cx={p.X} cy={p.Y} rx={24 + 96 * pu} ry={12 + 48 * pu} fill="none" stroke={c} strokeWidth={5} strokeOpacity={0.8 * (1 - pu)} /><path d={`M${p.X},${p.Y} L${p.X},${p.Y - hh}`} stroke="#FFE9A8" strokeWidth={5} strokeLinecap="round" /><g transform={`translate(${p.X},${p.Y - hh - 14}) scale(${k})`}><circle r={52} fill="url(#litY)" /><path d={star(24)} fill="#E2281E" stroke={c} strokeWidth={4.5} strokeLinejoin="round" /></g></g>; })}
      {MARKERS.map((m, i) => { if (t < m.from || t > m.to) return null; const p = XY(m.at), sz = m.big ? 32 : 26, w = m.label.length * sz * 0.76 + 26, right = m.side !== 'left', x0 = m.below ? p.X - w / 2 : right ? p.X + 14 : p.X - 14 - w, h = m.big ? 48 : 40, y0 = m.below ? p.Y + 16 : p.Y - h - 24, a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5), p1 = Math.min(1, (t - m.from) * 0.8), ra = p1 < 1 ? Math.min(1, p1 * 6) * (1 - p1) * 0.8 : 0, col = m.color || '#fff'; return <g key={i} opacity={a * edgeO(x0, x0 + w, y0, y0 + h)}>{ra > 0 && <ellipse cx={p.X} cy={p.Y} rx={12 + p1 * 60} ry={6 + p1 * 30} fill="none" stroke={col} strokeWidth={3.4} opacity={ra} />}<ellipse cx={p.X} cy={p.Y} rx={m.big ? 13 : 10} ry={m.big ? 8.5 : 6.5} fill={col} stroke={C.bg} strokeWidth={2.8} /></g>; })}
    </svg>
    {LABELS.map((l, i) => { const za = sstep(z, l.z[0] * 0.94, l.z[0]) * (1 - sstep(z, l.z[1], l.z[1] * 1.1)); if (za < 0.02) return null; const p = XY(l.at, 6); if (p.dep < v.P * 0.3) return null; const sz = l.sz || 24, hw = l.t.length * (sz * 0.74 + 4) / 2, eo = edgeO(p.X - hw, p.X + hw, p.Y - 16, p.Y + 16) * free(p.X - hw, p.X + hw, p.Y - 15, p.Y + 15) * (l.hide ? l.hide.reduce((a, q) => a * (1 - win(t, q[0], q[1], 0.3, 0.3)), 1) : 1); if (eo < (cover ? 0.95 : 0.02)) return null;
      return <div key={'l' + i} style={{position: 'absolute', left: p.X, top: p.Y, transform: 'translate(-50%,-50%)', fontFamily: FONT, fontWeight: 800, fontSize: sz, letterSpacing: 4, opacity: za * eo, color: l.col ?? 'rgba(232,238,252,.92)', textShadow: '0 0 6px #05080F, 0 0 3px #05080F, 0 2px 10px #05080F', whiteSpace: 'nowrap'}}>{l.t}</div>; })}
    {CHIPS.map((m, i) => { if (t < m.from || t > m.to) return null; const p = XY(m.at), up = 58, hw = m.n.length * 10.2 + 26, a = Math.min(1, (t - m.from) / 0.3, (m.to - t) / 0.3), y = p.Y - up, eo = edgeO(p.X - hw, p.X + hw, y - 26, y + 26), col = m.ours ? '#FF6A5A' : '#C3CAD6'; if (eo < 0.02) return null;
      return <div key={'a' + i} style={{position: 'absolute', left: p.X, top: y, opacity: a * eo}}><div style={{position: 'absolute', left: -2, top: 0, width: 4, height: up * a, background: col}} /><div style={{position: 'absolute', left: -9, top: up - 5, width: 18, height: 10, borderRadius: '50%', background: col, border: '2px solid #05080F', boxSizing: 'border-box'}} /><div style={{position: 'absolute', transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * a})`, padding: '6px 18px', borderRadius: 12, background: 'rgba(5,8,15,.92)', border: `4px solid ${col}`, fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#fff', whiteSpace: 'nowrap'}}>{m.n}</div></div>; })}
    {RULERS.map((r, i) => { if (t < r.from || t > r.to) return null; const a = Math.min(1, (t - r.from) / 0.4, (r.to - t) / 0.4), A = XY(r.a, 10), B = XY(r.b, 10), L = Math.hypot(B.X - A.X, B.Y - A.Y); if (L < 30) return null; const ang = Math.atan2(B.Y - A.Y, B.X - A.X) * 180 / Math.PI, vert = Math.abs(ang) > 45 && Math.abs(ang) < 135, MX = (A.X + B.X) / 2, MY = (A.Y + B.Y) / 2, k = Math.min(1, (t - r.from) / 0.6), bar: React.CSSProperties = {position: 'absolute', background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'};
      return <React.Fragment key={'r' + i}><div style={{position: 'absolute', left: A.X, top: A.Y, width: L * k, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', opacity: a}}><div style={{...bar, left: 0, right: 0, top: -2.5, height: 5}} /><div style={{...bar, left: -2, top: -14, width: 5, height: 28}} /><div style={{...bar, right: -2, top: -14, width: 5, height: 28}} /></div>
        <div style={{position: 'absolute', left: MX + (vert ? (r.left ? -26 : 26) : 0), top: MY + (vert ? 0 : r.low ? 22 : -22), transform: vert ? (r.left ? 'translate(-100%,-50%)' : 'translate(0,-50%)') : r.low ? 'translate(-50%,0)' : 'translate(-50%,-100%)', opacity: a, background: 'rgba(5,8,15,.92)', border: '3px solid #FFC531', borderRadius: 10, padding: '2px 14px', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#FFC531', whiteSpace: 'nowrap'}}>{r.label}</div></React.Fragment>; })}
    {MARKERS.map((m, i) => { if (t < m.from || t > m.to) return null; const sz = m.big ? 32 : 26, h = m.big ? 48 : 40, p = XY(m.at), a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5), right = m.side !== 'left', mw = m.label.length * sz * 0.76 + 26, x0 = m.below ? p.X - mw / 2 : right ? p.X + 14 : p.X - 14 - mw, y0 = m.below ? p.Y + 16 : p.Y - h - 24, eo = edgeO(x0, x0 + mw, y0, y0 + h); if (eo < 0.02) return null;
      return <div key={'m' + i} style={{position: 'absolute', left: p.X + (m.below ? 0 : right ? 14 : -14), top: y0, transform: m.below ? 'translateX(-50%)' : right ? 'none' : 'translateX(-100%)', height: h, lineHeight: h + 'px', padding: '0 13px', borderRadius: 8, background: 'rgba(5,8,15,.92)', fontFamily: FONT, fontWeight: 800, fontSize: sz, color: m.color || '#fff', whiteSpace: 'nowrap', opacity: a * eo}}>{m.label}</div>; })}
  </>);
};
