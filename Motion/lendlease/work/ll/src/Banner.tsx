import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {project, MAP_W, MAP_H, LAND_D, USSR_D, LAKES} from './geo';
import {C, FONT} from './theme';

// баннер канала «Было дело!» на карте мира: 2560×1440, безопасная зона 1546×423
const BW = 2560, BH = 1440;
const BRAND = '#B83F40', YEL = '#F6D365';
// места из роликов канала
const SPOTS: [number, number][] = [
  [-157.95 + 360, 21.35], [44.5, 48.7], [13.4, 52.5], [36.2, 51.7], [30.3, 59.95], [37.62, 55.75], [23.7, 52.1], [30.7, 46.5],
  [33.5, 44.6], [29.0, 61.5], [106.7, 16.5], [69.2, 34.5], [-99.1, 19.4], [-77.0, 38.9], [60.6, 56.8], [131.9, 43.1], [-0.1, 51.5],
];
export const Banner: React.FC = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    const im = new window.Image(); im.src = staticFile('relief.jpg');
    Promise.all([ff.load().then(f => { document.fonts.add(f); }), new Promise(r => { im.onload = r; im.onerror = r; })]).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
  const s = BH / MAP_H * 1.02; const cx = 430, cy = MAP_H / 2 + 4;
  const tr = `translate(${BW / 2},${BH / 2}) scale(${s}) translate(${-cx},${-cy})`;
  return (
    <AbsoluteFill style={{background: C.sea}}>
      <svg width={BW} height={BH} style={{position: 'absolute', inset: 0}}>
        <defs>
          <clipPath id="bl"><path d={LAND_D} /></clipPath>
          <radialGradient id="sp"><stop offset="0" stopColor="#FFD9A0" stopOpacity="0.9" /><stop offset="0.35" stopColor={C.front} stopOpacity="0.45" /><stop offset="1" stopColor={C.front} stopOpacity="0" /></radialGradient>
        </defs>
        <g transform={tr}>
          {/* сетка параллелей и меридианов */}
          <g stroke="#2A3E66" strokeWidth={0.6 / s * 2} opacity={0.5}>
            {Array.from({length: 21}, (_, i) => -100 + i * 20).map(lon => { const [x] = project(lon, 0); return <line key={'m' + lon} x1={x} x2={x} y1={-50} y2={MAP_H + 50} />; })}
            {[-40, -20, 0, 20, 40, 60, 80].map(lat => { const [, y] = project(0, lat); return <line key={'p' + lat} x1={-200} x2={MAP_W + 200} y1={y} y2={y} />; })}
          </g>
          <g clipPath="url(#bl)">
            <rect x={-200} y={-200} width={MAP_W + 400} height={MAP_H + 400} fill="#3A4660" />
            <path d={USSR_D} fill={C.sovHot} />
            <image href={staticFile('relief.jpg')} x={0} y={0} width={MAP_W} height={MAP_H} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} />
          </g>
          {LAKES.slice(0, 30).map((l, i) => <path key={i} d={l.d} fill={C.sea} />)}
          <path d={LAND_D} fill="none" stroke="#7E8FB4" strokeWidth={0.5 / s * 2} opacity={0.5} />
          <g fill="none" strokeLinejoin="round">
            <path d={USSR_D} stroke={C.front} strokeWidth={14 / s} opacity={0.12} />
            <path d={USSR_D} stroke={C.front} strokeWidth={6 / s} opacity={0.3} />
            <path d={USSR_D} stroke="#FFC9A0" strokeWidth={2.2 / s} opacity={0.85} />
          </g>
          {SPOTS.map(([lon, lat], i) => { const [x, y] = project(lon, lat); return <g key={i}>
            <circle cx={x} cy={y} r={46 / s} fill="url(#sp)" />
            <circle cx={x} cy={y} r={15 / s} fill="none" stroke={YEL} strokeWidth={2.5 / s} opacity={0.7} />
            <circle cx={x} cy={y} r={6 / s} fill="#FFF3D6" />
          </g>; })}
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 36% 30% at 50% 50%, rgba(8,12,22,.85) 0%, rgba(8,12,22,.6) 55%, rgba(8,12,22,0) 100%)'}} />
      <AbsoluteFill style={{background: `linear-gradient(90deg, ${BRAND}99 0%, ${BRAND}00 13%, ${BRAND}00 87%, ${BRAND}99 100%)`}} />
      <div style={{position: 'absolute', left: (BW - 1546) / 2, top: (BH - 423) / 2, width: 1546, height: 423, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 70}}>
        <div style={{transform: 'rotate(-5deg)', fontFamily: FONT, fontWeight: 900, lineHeight: 0.92, textShadow: '0 10px 40px rgba(0,0,0,.7)'}}>
          <div style={{fontSize: 170, color: '#fff', letterSpacing: -3}}>Было</div>
          <div style={{fontSize: 170, color: YEL, letterSpacing: -3, marginLeft: 60}}>дело!</div>
        </div>
        <div style={{width: 6, height: 300, background: 'rgba(255,255,255,.35)', borderRadius: 3}} />
        <div style={{fontFamily: FONT, fontWeight: 900, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,.8)'}}>
          <div style={{fontSize: 70, lineHeight: 1.05}}>ИСТОРИЯ ВОЙН</div>
          <div style={{fontSize: 70, lineHeight: 1.05, color: YEL}}>НА КАРТЕ</div>
          <div style={{marginTop: 26, display: 'inline-block', background: BRAND, borderRadius: 50, padding: '12px 34px', fontSize: 34, letterSpacing: 2}}>КОРОТКО · НАГЛЯДНО · ПО ФАКТАМ</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
