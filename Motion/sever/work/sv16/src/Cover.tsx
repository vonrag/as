import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';
import {C, FONT, W, H, CX, CY} from './theme';
import {CITY, LL, MAP_W, project} from './geo';
import {MapLayer} from './MapLayer';

// обложка в ряд с «Ценой юга»: слева название и снимок, справа карта с ударами на Ленинград
const SH = '0 10px 44px rgba(0,0,0,.95), 0 0 10px rgba(0,0,0,.9)';
const V = {c: [26.9, 58.05] as LL, z: 1.42}, AT = 579;
const xy = (ll: LL): [number, number] => { const [cx, cy] = project(V.c[0], V.c[1]), k = W / MAP_W * V.z, [x, y] = project(ll[0], ll[1]); return [CX + (x - cx) * k, CY + (y - cy) * k]; };
const Arrow: React.FC<{p: LL[]; w: number; id: string}> = ({p, w, id}) => {
  const [a, b, c] = p.map(xy), L = Math.hypot(c[0] - b[0], c[1] - b[1]), u = [(c[0] - b[0]) / L, (c[1] - b[1]) / L], h = w * 1.9, e = [c[0] - u[0] * h * 0.8, c[1] - u[1] * h * 0.8];
  const hd = `${c} ${e[0] - u[1] * h * 0.72},${e[1] + u[0] * h * 0.72} ${e[0] + u[1] * h * 0.72},${e[1] - u[0] * h * 0.72}`;
  return <g style={{filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.6))'}}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]}><stop offset="0" stopColor="#E8ECF4" stopOpacity={0} /><stop offset="0.35" stopColor="#E8ECF4" /></linearGradient></defs>
    <path d={`M${a} Q${b} ${e}`} fill="none" stroke={`url(#${id})`} strokeWidth={w} /><polygon points={hd} fill="#E8ECF4" stroke="#E8ECF4" strokeWidth={5} strokeLinejoin="round" /></g>;
};
const LABS: {n: string; at: LL; d: 'l' | 'r' | 'b'; y?: boolean}[] = [{n: 'ЛЕНИНГРАД', at: CITY.leningrad, d: 'b', y: true}, {n: 'ТАЛЛИН', at: CITY.tallinn, d: 'b'}, {n: 'ПСКОВ', at: CITY.pskov, d: 'r'}, {n: 'РИГА', at: CITY.riga, d: 'r'}];
export const Cover: React.FC = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <MapLayer cover bare at={AT} view={V} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Arrow id="a0" w={40} p={[[24.4, 56.1], [26.9, 57.0], [29.5, 59.25]]} /><Arrow id="a1" w={30} p={[[27.6, 56.4], [30.6, 57.3], [30.9, 59.2]]} />
        {LABS.map(l => { const [x, y] = xy(l.at); return <g key={l.n}><circle cx={x} cy={y} r={l.y ? 34 : 26} fill={C.accent} fillOpacity={0.28} /><circle cx={x} cy={y} r={l.y ? 18 : 14} fill={C.accent} stroke="#05080F" strokeWidth={5} /></g>; })}
      </svg>
      {LABS.map(l => { const [x, y] = xy(l.at); return <div key={l.n} style={{position: 'absolute', left: x + (l.d === 'r' ? 28 : l.d === 'l' ? -28 : 0), top: y + (l.d === 'b' ? 26 : 0), transform: l.d === 'r' ? 'translate(0,-50%)' : l.d === 'l' ? 'translate(-100%,-50%)' : 'translate(-50%,0)', fontFamily: FONT, fontWeight: 900, fontSize: l.y ? 66 : 48, lineHeight: 1.3, padding: '2px 18px', borderRadius: 10, background: 'rgba(5,8,15,.93)', color: l.y ? C.accent : '#fff', whiteSpace: 'nowrap'}}>{l.n}</div>; })}
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.95) 0%, rgba(8,12,22,.84) 36%, rgba(8,12,22,0) 49%)'}} />
      <div style={{position: 'absolute', left: 78, top: 62, fontFamily: FONT, fontWeight: 900, textShadow: SH, whiteSpace: 'nowrap', letterSpacing: -1}}><div style={{fontSize: 118, color: C.accent, lineHeight: 1.08}}>ЦЕНА СЕВЕРА</div><div style={{fontSize: 190, color: '#fff', lineHeight: 1.0}}>1941</div></div>
      <div style={{position: 'absolute', left: 62, bottom: 66, width: 776, height: 548, background: '#EDEBE4', padding: 13, boxSizing: 'border-box', borderRadius: 8, transform: 'rotate(-2deg)', boxShadow: '0 26px 80px rgba(0,0,0,.85)'}}><Img src={staticFile('photos/marines.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 50%', filter: 'grayscale(1) contrast(1.06)'}} /></div>
    </AbsoluteFill>
  );
};
