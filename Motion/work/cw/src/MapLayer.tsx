import {oldT} from './warp';
import React, {createContext, useContext} from 'react';
import {interpolate, interpolateColors, Easing, useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {STATES, project} from './geo';
import {CAM, PATHS, MARKERS, stateKeys, SECEDE, NORTH} from './data';
import {C, W, FONT} from './theme';

const BASE = W / 975;
export const S_BASE = BASE; // карта по ширине кадра
export const Cam = createContext({s: BASE});
const ease = Easing.bezier(0.45, 0, 0.15, 1);

export function camAt(t: number) {
  let i = 0;
  while (i < CAM.length - 1 && CAM[i + 1].t <= t) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const p = b.t === a.t ? 0 : ease(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))));
  const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
  const l = (x: number, y: number) => x + (y - x) * p;
  return {cx: l(pa[0], pb[0]), cy: l(pa[1], pb[1]), z: l(a.z, b.z), tilt: 0, ext: 0};
}
const keysCache: Record<string, [number, string][]> = {};
function colorOf(id: string, t: number) {
  const k = (keysCache[id] ||= stateKeys(id));
  return interpolateColors(t, k.map(x => x[0]), k.map(x => x[1]));
}
function pointAt(pts: [number, number][], p: number): {d: string; x: number; y: number; ang: number} {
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

export const MapLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = oldT(frame / fps);
  const cam = camAt(t);
  const s = BASE * cam.z;
  const layers = 0;
  const fills = STATES.map(st => ({id: st.id, d: st.d, f: colorOf(st.id, t)}));
  const hl = t > 60 && t < 64.5;
  const gap = 46 * Easing.bezier(0.3, 0, 0.2, 1)(interpolate(t, [1.4, 3.0], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) * (1 - Easing.inOut(Easing.cubic)(interpolate(t, [6.2, 8.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  const dyOf = (id: string) => (SECEDE[id] !== undefined ? gap : NORTH.includes(id) ? -gap * 0.5 : 0);
  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0, perspective: 1900, perspectiveOrigin: '50% 50%', opacity: 1 - Math.min(1, Math.max(0, (cam.tilt - 0.5) / 4.5))}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateY(40px) rotateX(0deg)`}}>
          <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
            <defs>
              <clipPath id="clipS">{fills.filter(f => SECEDE[f.id] !== undefined).map(f => <path key={f.id} d={f.d} />)}</clipPath>
              <clipPath id="clipN">{fills.filter(f => NORTH.includes(f.id)).map(f => <path key={f.id} d={f.d} />)}</clipPath>
              <clipPath id="clipO">{fills.filter(f => SECEDE[f.id] === undefined && !NORTH.includes(f.id)).map(f => <path key={f.id} d={f.d} />)}</clipPath>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6 / s} result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <g transform={`translate(${W / 2},900) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
              {Array.from({length: layers}).map((_, i) => (
                <g key={i} transform={`translate(0,${(layers - i) * (cam.ext / layers) / s * 1.2})`} opacity={0.95}>
                  {fills.map(f => <path key={f.id} d={f.d} fill="#0A1A3A" stroke="#16335F" strokeWidth={1.2 / s} />)}
                </g>
              ))}
              {fills.map(f => <path key={f.id} d={f.d} fill={f.f} stroke={C.bg} strokeWidth={1.2 / s} strokeLinejoin="round" transform={`translate(0,${dyOf(f.id)})`} />)}
              {[['clipS', gap], ['clipN', -gap * 0.5], ['clipO', 0]].map(([id, dy]: any) => (
                <g key={id} transform={`translate(0,${dy})`}>
                  <image href={staticFile('relief.jpg')} x={0} y={0} width={975} height={610} clipPath={`url(#${id})`} style={{mixBlendMode: 'overlay'}} opacity={0.95} preserveAspectRatio="none" />
                </g>))}
              {t > 13.8 && t < 25.6 && fills.filter(f => SECEDE[f.id] !== undefined && t > SECEDE[f.id] - 0.05 && t < SECEDE[f.id] + 1).map(f => <path key={'s' + f.id} d={f.d} fill="none" stroke={C.accent} strokeWidth={4.5 / s} filter="url(#glow)" opacity={interpolate(t, [SECEDE[f.id] - 0.05, SECEDE[f.id] + 0.15, SECEDE[f.id] + 1], [0, 1, 0])} />)}
              {hl && fills.filter(f => ['45','28','12','01','13','22','48','51','05','37','47'].includes(f.id)).map(f => <path key={'h' + f.id} d={f.d} fill="none" stroke={C.accent} strokeWidth={3.5 / s} filter="url(#glow)" opacity={interpolate(t, [60, 61, 63.5, 64.5], [0, 1, 1, 0])} />)}
              {PATHS.map((p, i) => {
                if (t < p.from || t > p.to + 0.6) return null;
                const pr = Math.min(1, (t - p.from) / p.dur), o = interpolate(t, [p.to, p.to + 0.6], [1, 0], {extrapolateLeft: 'clamp'});
                const q = pointAt(p.pts, ease(pr)), w = (p.w || 5) / s;
                const ah = 15 / s;
                return (
                  <g key={i} opacity={o}>
                    <path d={q.d} fill="none" stroke={p.color} strokeWidth={w * 2.2} opacity={0.3} strokeLinecap="round" strokeLinejoin="round" />
                    <path d={q.d} fill="none" stroke={p.color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
                    {p.arrow && <polygon points={`${ah},0 ${-ah * 0.7},${-ah * 0.75} ${-ah * 0.7},${ah * 0.75}`} fill={p.color} transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI})`} />}
                  </g>
                );
              })}
              {PATHS.filter(p => p.fire && t > p.from && t < p.to + 2).map((p, i) => {
                const pr = ease(Math.min(1, (t - p.from) / p.dur)); const n = Math.floor(pr * 18); const fade = Math.min(1, (p.to + 2 - t) / 1.5);
                return (<g key={'f' + i} opacity={fade}>{Array.from({length: n}).map((_, k) => {
                  const q = pointAt(p.pts, k / 18); const fl = 0.75 + 0.25 * Math.sin(t * 11 + k * 2.1);
                  const ox = ((k % 3) - 1) * 9 / s, oy = (((k + 1) % 3) - 1) * 9 / s - (4 + 5 * Math.abs(Math.sin(t * 4 + k))) / s;
                  return (<g key={k} transform={`translate(${q.x + ox},${q.y + oy})`}>
                    <circle r={22 * fl / s} fill="#FF6A1A" opacity={0.28} />
                    <circle r={11 * fl / s} fill="#FF6A1A" opacity={0.9} />
                    <circle r={5 * fl / s} fill="#FFE08A" />
                  </g>);
                })}</g>);
              })}
              {MARKERS.map((m, i) => {
                if (t < m.from || t > m.to) return null;
                const [x, y] = project(m.at[0], m.at[1]);
                const a = Math.min(1, (t - m.from) / 0.4) * Math.min(1, (m.to - t) / 0.4);
                const pulse = ((t - m.from) * 1.2) % 1;
                const col = m.color || '#FFFFFF';
                return (
                  <g key={i} opacity={a} transform={`translate(${x},${y})`}>
                    <circle r={(10 + pulse * 40) / s} fill="none" stroke={col} strokeWidth={3 / s} opacity={1 - pulse} />
                    <circle r={7 / s} fill={col} stroke={C.bg} strokeWidth={2 / s} />
                    <g transform={`translate(0,${-26 / s}) scale(${1 / s})`}>
                      <rect x={-(m.label.length * 9.5 + 16)} y={-30} width={m.label.length * 19 + 32} height={38} rx={8} fill="#000" opacity={0.78} transform="translate(0,0)" />
                      <text x={0} y={-3} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#fff">{m.label}</text>
                    </g>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      </div>
    </Cam.Provider>
  );
};
