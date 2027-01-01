import {oldT, oldTSmooth} from './warp';
import React, {createContext, useContext} from 'react';
import {interpolate, interpolateColors, Easing, useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {CityDetail} from './CityDetail';
import rivers from './rivers.json';
import {COUNTRIES, SOVIET, FL, FRONTS, CITY_LATS, CITY_E, CITY_W, POCKET, project, MAP_W, MAP_H} from './geo';
import {CAM, PATHS, MARKERS, FRONT_TL, CITY_TL} from './data';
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
  const q = Math.abs(1 / b.z - 1 / a.z) < 1e-6 ? pz : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
  const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
  return {cx: pa[0] + (pb[0] - pa[0]) * q, cy: pa[1] + (pb[1] - pa[1]) * q, lz: Math.log(z)};
}
// сглаживание камеры: треугольное окно ±0.9 с по (cx, cy, ln z): переходы растягиваются, углы на стыках исчезают
export function camAt(t: number) {
  const R = 1.4, N = 14;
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
function lin(tl: [number, number][], t: number) {
  if (t <= tl[0][0]) return tl[0][1];
  for (let i = 0; i < tl.length - 1; i++) if (t < tl[i + 1][0]) { const [a, b] = [tl[i], tl[i + 1]]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
  return tl[tl.length - 1][1];
}
const LABELS: {t: string; at: [number, number]; small?: boolean}[] = [
  {t: 'VOLGA', at: [46.9, 50.4]}, {t: 'DON', at: [40.6, 50.5]}, {t: 'UKRAINE', at: [35.6, 49.8]}, {t: 'KAZAKHSTAN', at: [50.2, 49.0]},
];

export const MapLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = oldT(frame / fps);
  const cam = camAt(oldTSmooth(frame / fps));
  const s = BASE * cam.z;
  const cl = (a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fr = frontAt(t);
  // немецкая зона: западнее линии фронта
  const pts = FL.map((lat, i) => project(fr[i], lat));
  const west = project(30, 56), westB = project(30, 40);
  const ger = `M${west[0]},${west[1]} ` + pts.map(p => `L${p[0]},${p[1]}`).join(' ') + ` L${westB[0]},${westB[1]} Z`;
  const frontLine = 'M' + pts.map(p => `${p[0]},${p[1]}`).join(' L');
  // котёл: после 23 ноября остаётся отдельным кружком, ужимается к капитуляции
  const potK = t >= 74.2 ? 1 - 0.65 * cl(82, 98) : 0;
  const pc = project(POCKET.c[0], POCKET.c[1]);
  const prx = (project(POCKET.c[0] + POCKET.rx, POCKET.c[1])[0] - pc[0]) * potK, pry = (pc[1] - project(POCKET.c[0], POCKET.c[1] + POCKET.ry)[1]) * potK;
  // город: немецкая доля с рваным краем
  const f = lin(CITY_TL, t);
  const cityPoly = CITY_LATS.map((lat, i) => project(CITY_W[i], lat));
  const cityPolyE = CITY_LATS.map((lat, i) => project(CITY_E[i], lat)).reverse();
  const jag = (i: number) => 0.85 + 0.3 * (0.5 + 0.5 * Math.sin(i * 2.1 + 0.7));
  const gerCity = CITY_LATS.map((lat, i) => project(CITY_W[i] + (CITY_E[i] - CITY_W[i]) * Math.min(0.96, f * jag(i)), lat));
  const gerCityW = CITY_LATS.map((lat, i) => project(CITY_W[i], lat));
  const showCity = cam.z > 2.6;
  const sovCol = '#7E2A28', gerCol = '#2A3140', frontCol = '#FF8A4C';
  const ids = (id: string) => SOVIET.includes(id);
  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(40px)`}}>
          <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
            <defs>
              <clipPath id="clipLand">{COUNTRIES.map(c => <path key={c.id} d={c.d} />)}</clipPath>
              <clipPath id="clipSov">{COUNTRIES.filter(c => ids(c.id)).map(c => <path key={c.id} d={c.d} />)}</clipPath>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={5 / s} result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <g transform={`translate(${W / 2},900) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
              {COUNTRIES.map(c => <path key={c.id} d={c.d} fill={ids(c.id) ? sovCol : '#1B2742'} stroke="#05080F" strokeOpacity={0.8} strokeWidth={1.2 / s} strokeLinejoin="round" />)}
              <g clipPath="url(#clipSov)">
                <path d={ger} fill={gerCol} opacity={0.96} />
                {potK > 0 && <ellipse cx={pc[0]} cy={pc[1]} rx={prx} ry={pry} fill={gerCol} />}
              </g>
              <path d={frontLine} fill="none" stroke={frontCol} strokeWidth={3 / s} strokeLinejoin="round" filter="url(#glow)" opacity={0.95} clipPath="url(#clipSov)" />
              {potK > 0 && <ellipse cx={pc[0]} cy={pc[1]} rx={prx} ry={pry} fill="none" stroke={frontCol} strokeWidth={3 / s} filter="url(#glow)" />}
              <image href={staticFile('relief.jpg')} x={0} y={0} width={MAP_W} height={MAP_H} clipPath="url(#clipLand)" style={{mixBlendMode: 'overlay'}} opacity={0.95} preserveAspectRatio="none" />
              {(rivers as {n: string; w: number; d: string}[]).map((r, i) => <path key={'r' + i} d={r.d} fill="none" stroke="#5E9BD8" strokeWidth={(1.4 + r.w * 0.5) / s} strokeLinejoin="round" strokeLinecap="round" opacity={0.9} />)}
              {showCity && (
                <g opacity={Math.min(1, (cam.z - 2.6) / 1.5)}>
                  <path d={'M' + [...cityPoly, ...cityPolyE].map(p => p.join(',')).join(' L') + ' Z'} fill="#B84030" stroke="#05080F" strokeWidth={1.2 / s} />
                  <CityDetail s={s} z={cam.z} />
                  <path d={'M' + [...gerCityW, ...gerCity.slice().reverse()].map(p => p.join(',')).join(' L') + ' Z'} fill="#394255" fillOpacity={0.82} stroke={frontCol} strokeWidth={1.8 / s} />
                </g>
              )}
              {LABELS.map((l, i) => { const [x, y] = project(l.at[0], l.at[1]); return (
                <text key={'l' + i} transform={`translate(${x},${y}) scale(${1 / s})`} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} letterSpacing={3}
                  fill="#C9D4EE" fillOpacity={0.55} stroke="#05080F" strokeOpacity={0.7} strokeWidth={4} paintOrder="stroke">{l.t}</text>); })}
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
                const a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5);
                const ph = ((t - m.from) * 0.8) % 1; // кольцо: плавно нарастает и гаснет, без резкого сброса
                const ringA = Math.min(1, ph * 6) * (1 - ph) * 0.8;
                const col = m.color || '#FFFFFF';
                return (
                  <g key={i} opacity={a} transform={`translate(${x},${y})`}>
                    <circle r={(10 + ph * 34) / s} fill="none" stroke={col} strokeWidth={3 / s} opacity={ringA} />
                    <circle r={7 / s} fill={col} stroke={C.bg} strokeWidth={2 / s} />
                    <g transform={`translate(0,${-26 / s}) scale(${1 / s})`}>
                      <rect x={-(m.label.length * 9.5 + 16)} y={-30} width={m.label.length * 19 + 32} height={38} rx={8} fill="#05080F" opacity={0.92} />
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
