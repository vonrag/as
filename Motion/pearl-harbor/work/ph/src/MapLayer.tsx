import {oldT, oldTSmooth} from './warp';
import React, {createContext} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {COUNTRIES, HI_OTHER, HI_OAHU, FRONTS, FRONT_START, SHIPS, project, pxLL, MAP_W, MAP_H, OAHU_BOX, PH_BOX} from './geo';
import {CAM, PATHS, MARKERS, FRONT_TL, LABELS, FLEET, fleetState} from './data';
import {C, W, FONT} from './theme';

const BASE = W / MAP_W;
export const S_BASE = BASE; // карта по ширине кадра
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
// сглаживание камеры: треугольное окно ±1.4 с по (cx, cy, ln z)
export function camAt(t: number) {
  const R = 0.5, N = 8;
  let sw = 0, ax = 0, ay = 0, lz = 0;
  for (let k = -N; k <= N; k++) {
    const w = 1 - Math.abs(k) / (N + 1), c = camRaw(Math.max(0, t + (k / N) * R));
    const sc = BASE * Math.exp(c.lz);
    const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
    sw += w; ax += clamp(c.cx, W / 2 / sc, MAP_W - W / 2 / sc) * w; ay += clamp(c.cy, 945 / sc, MAP_H - 1000 / sc) * w; lz += c.lz * w;
  }
  return {cx: ax / sw, cy: ay / sw, z: Math.exp(lz / sw), tilt: 0, ext: 0};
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

const mix = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u);
function frontAt(t: number): number[] {
  let i = 0;
  while (i < FRONT_TL.length - 1 && FRONT_TL[i + 1].t <= t) i++;
  const a = FRONT_TL[i], b = FRONT_TL[Math.min(i + 1, FRONT_TL.length - 1)];
  const u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const e = u * u * (3 - 2 * u);
  return mix(FRONTS[a.f], FRONTS[b.f], e);
}
const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const NEUTRAL = new Set(['643', '496', '398', '860', '417', '762', '795', '004', '364']);

const Flame: React.FC<{x: number; y: number; k: number; t: number; s: number; r?: number}> = ({x, y, k, t, s, r = 1}) => {
  const fl = 0.75 + 0.25 * Math.sin(t * 11 + k * 2.1);
  const ox = ((k % 3) - 1) * 9 * r / s, oy = (((k + 1) % 3) - 1) * 9 * r / s - (4 + 5 * Math.abs(Math.sin(t * 4 + k))) * r / s;
  return (<g transform={`translate(${x + ox},${y + oy})`}>
    <circle r={22 * fl * r / s} fill="#FF6A1A" opacity={0.28} />
    <circle r={11 * fl * r / s} fill="#FF6A1A" opacity={0.9} />
    <circle r={5 * fl * r / s} fill="#FFE08A" />
  </g>);
};

export const MapLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = oldT(frame / fps);
  const cam = camAt(oldTSmooth(frame / fps));
  const s = BASE * cam.z;
  const z = cam.z;
  const pac = z < 50;           // «океанский» слой
  const showFront = z < 30;
  const fr = frontAt(t);
  const pts: [number, number][] = [];
  for (let k = 0; k < fr.length; k += 2) pts.push(project(fr[k], fr[k + 1]));
  const ger = 'M' + pts.map(p => `${p[0]},${p[1]}`).join(' L') + ' Z';
  const frontLine = 'M' + pts.slice(FRONT_START).map(p => `${p[0]},${p[1]}`).join(' L');
  const sovCol = '#7E2A28', neuCol = '#1B2742', frontCol = '#FF8A4C', gerCol = '#2A3140';
  const oahuPoly = 1 - sstep(z, 12, 28);
  const oahuImg = sstep(z, 7, 15);
  const phImg = sstep(z, 250, 500);
  const shipsOn = z > 180;
  const shipL = Math.min(110, Math.max(14, 190 / 13177 * s * 1.6));
  const labelA = (l: {z: [number, number]}) => Math.min(1, Math.max(0, Math.log(z / l.z[0]) / 0.35)) * Math.min(1, Math.max(0, Math.log(l.z[1] / z) / 0.35));
  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(40px)`}}>
          <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
            <defs>
              {pac && <clipPath id="clipLand">{COUNTRIES.map(c => <path key={c.id} d={c.d} />)}<path d={HI_OTHER} /><path d={HI_OAHU} /></clipPath>}
              <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={5 / s} result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <g transform={`translate(${W / 2},900) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
              {pac && z < 40 && <image href={staticFile('ocean.png')} x={0} y={0} width={MAP_W} height={MAP_H} opacity={1 - sstep(z, 20, 40)} preserveAspectRatio="none" />}
              {pac && COUNTRIES.map(c => <path key={c.id} d={c.d} fill={NEUTRAL.has(c.id) ? neuCol : sovCol} stroke="#05080F" strokeOpacity={0.8} strokeWidth={1.2 / s} strokeLinejoin="round" />)}
              {HI_OTHER && <path d={HI_OTHER} fill={sovCol} stroke="#05080F" strokeOpacity={0.8} strokeWidth={1.2 / s} strokeLinejoin="round" />}
              {pac && oahuPoly > 0.01 && HI_OAHU && <path d={HI_OAHU} fill={sovCol} stroke="#05080F" strokeOpacity={0.8} strokeWidth={1.2 / s} strokeLinejoin="round" opacity={oahuPoly} />}
              {pac && showFront && (
                <g clipPath="url(#clipLand)">
                  <path d={ger} fill={gerCol} opacity={0.96} />
                </g>
              )}
              {pac && showFront && <path d={frontLine} fill="none" stroke={frontCol} strokeWidth={3 / s} strokeLinejoin="round" filter="url(#glow)" opacity={0.95} />}
              {pac && z < 40 && <image href={staticFile('relief.jpg')} x={0} y={0} width={MAP_W} height={MAP_H} clipPath="url(#clipLand)" style={{mixBlendMode: 'overlay'}} opacity={0.95} preserveAspectRatio="none" />}
              {oahuImg > 0.01 && <image href={staticFile('oahu.png')} x={OAHU_BOX.x} y={OAHU_BOX.y} width={OAHU_BOX.w} height={OAHU_BOX.h} opacity={oahuImg} preserveAspectRatio="none" />}
              {phImg > 0.01 && <image href={staticFile('ph_detail.png')} x={PH_BOX.x} y={PH_BOX.y} width={PH_BOX.w} height={PH_BOX.h} opacity={phImg} preserveAspectRatio="none" />}
              {LABELS.map((l, i) => { const a = labelA(l); if (a < 0.02) return null; const [x, y] = project(l.at[0], l.at[1]); return (
                <text key={'l' + i} transform={`translate(${x},${y}) scale(${1 / s})`} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} letterSpacing={3}
                  fill="#C9D4EE" fillOpacity={0.6 * a} stroke="#05080F" strokeOpacity={0.7 * a} strokeWidth={4} paintOrder="stroke">{l.t}</text>); })}
              {shipsOn && SHIPS.map((sh, i) => {
                const T = t < 40 ? sh.t1 : sh.t2;
                const st = t < T ? 0 : t < T + 2.0 ? 1 : 2;
                const [lon, lat] = pxLL(sh.px, sh.py), [x, y] = project(lon, lat);
                const w = shipL * 0.28, col = st === 0 ? '#E9ECF2' : st === 1 ? '#FF8A4C' : '#3B3036';
                const since = t - T;
                return (
                  <g key={'sh' + i} transform={`translate(${x},${y})`}>
                    <g transform={`rotate(${sh.ang}) scale(${1 / s})`}>
                      <polygon points={`${-shipL / 2},${-w / 2} ${shipL / 2 - w * 1.2},${-w / 2} ${shipL / 2},0 ${shipL / 2 - w * 1.2},${w / 2} ${-shipL / 2},${w / 2}`} fill={col} stroke={st === 2 ? '#FF8A4C' : '#05080F'} strokeWidth={st === 2 ? 2 : 2.5} strokeOpacity={st === 2 ? 0.7 : 0.9} />
                    </g>
                    {st > 0 && since < 0.9 && <circle r={(10 + since * (sh.name === 'Arizona' ? 190 : 70)) / s} fill="none" stroke={sh.name === 'Arizona' ? '#FFE08A' : '#FF8A4C'} strokeWidth={4 / s} opacity={Math.max(0, 1 - since / 0.9)} />}
                    {st > 0 && [0, 1, 2].map(k => <Flame key={k} x={(k - 1) * shipL * 0.28 / s * Math.cos(sh.ang * Math.PI / 180)} y={(k - 1) * shipL * 0.28 / s * Math.sin(sh.ang * Math.PI / 180)} k={k + i * 3} t={t} s={s} r={sh.name === 'Arizona' ? 1.6 : 1} />)}
                  </g>
                );
              })}
              {FLEET.map((f, i) => {
                const st = fleetState(f.k, t); if (st === 'off') return null;
                const [x, y] = project(f.lon, f.lat); const L = Math.max(14, shipL * 1.25), w = L * 0.28;
                const col = st === 'ok' ? '#9AA3B5' : st === 'hit' ? '#FF8A4C' : '#3B3036';
                return (
                  <g key={'fl' + i} transform={`translate(${x},${y})`}>
                    <g transform={`rotate(${f.ang}) scale(${1 / s})`}><polygon points={`${-L / 2},${-w / 2} ${L / 2 - w * 1.2},${-w / 2} ${L / 2},0 ${L / 2 - w * 1.2},${w / 2} ${-L / 2},${w / 2}`} fill={col} stroke={st === 'wreck' ? '#FF8A4C' : '#05080F'} strokeWidth={2.5} /></g>
                    {st !== 'ok' && <Flame x={0} y={0} k={f.k} t={t} s={s} r={1.2} />}
                  </g>
                );
              })}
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
                  const q = pointAt(p.pts, k / 18);
                  return <Flame key={k} x={q.x} y={q.y} k={k} t={t} s={s} />;
                })}</g>);
              })}
              {MARKERS.map((m, i) => {
                if (t < m.from || t > m.to) return null;
                const [x, y] = project(m.at[0], m.at[1]);
                const a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5);
                const ph = ((t - m.from) * 0.8) % 1; // кольцо: плавно нарастает и гаснет, без резкого сброса
                const ringA = Math.min(1, ph * 6) * (1 - ph) * 0.8;
                const col = m.color || '#FFFFFF';
                return (
                  <g key={i} opacity={a} transform={`translate(${x},${y})`}>
                    <circle r={(10 + ph * 34) / s} fill="none" stroke={col} strokeWidth={3 / s} opacity={ringA} />
                    <circle r={7 / s} fill={col} stroke={C.bg} strokeWidth={2 / s} />
                    <g transform={`translate(0,${-26 / s}) scale(${1 / s})`}>
                      <g transform={`translate(${m.side === 'right' ? m.label.length * 9.5 + 16 : 0},0)`}>
                        <rect x={-(m.label.length * 9.5 + 16)} y={-30} width={m.label.length * 19 + 32} height={38} rx={8} fill="#05080F" opacity={0.92} />
                        <text x={0} y={-3} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#fff">{m.label}</text>
                      </g>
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
