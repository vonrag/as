import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {project, MAP_W, MAP_H, LAND_D, NEUTRAL_D, LAKES, ENEMY_PH, FIN_HELD, ptsD} from './geo';
import {C, FONT} from './theme';

// баннер канала «Было дело!»: 2560×1440, безопасная зона по центру 1546×423
const BW = 2560, BH = 1440;
const BRAND = '#B83F40', YEL = '#F6D365';
const enemyD = 'M' + ENEMY_PH[1].map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join('L') + 'Z';
const finD = ptsD(FIN_HELD);
export const Banner: React.FC = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    const im = new window.Image(); im.src = staticFile('relief.jpg');
    Promise.all([ff.load().then(f => { document.fonts.add(f); }), new Promise(r => { im.onload = r; im.onerror = r; })]).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
  const [cx, cy] = project(30.85, 59.95); const s = 3.5;
  const tr = `translate(${BW / 2},${BH / 2}) scale(${s}) translate(${-cx},${-cy})`;
  const glow = (d: string, k: number) => <g key={k} fill="none" strokeLinejoin="round"><path d={d} stroke={C.front} strokeWidth={16 / s} opacity={0.15} /><path d={d} stroke={C.front} strokeWidth={7 / s} opacity={0.35} /><path d={d} stroke="#FFC9A0" strokeWidth={3 / s} /></g>;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg width={BW} height={BH} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="bl" clipPathUnits="userSpaceOnUse"><path d={LAND_D} transform={tr} /></clipPath></defs>
        <g transform={tr}><rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} /></g>
        <g clipPath="url(#bl)"><g transform={tr}>
          <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sov} />
          <path d={NEUTRAL_D} fill={C.fin} /><path d={finD} fill={C.fin} /><path d={enemyD} fill={C.fin} />
          <image href={staticFile('relief.jpg')} x={0} y={0} width={MAP_W} height={MAP_H} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} />
          {[enemyD, finD].map((d, i) => glow(d, i))}
        </g></g>
        <g transform={tr}>
          {LAKES.slice(0, 40).map((l, i) => <path key={i} d={l.d} fill={C.sea} />)}
        </g>
      </svg>
      {/* затемнение к центру под текст и фирменная красная кайма по краям */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 34% 30% at 50% 50%, rgba(8,12,22,.82) 0%, rgba(8,12,22,.55) 55%, rgba(8,12,22,0) 100%)'}} />
      <AbsoluteFill style={{background: `linear-gradient(90deg, ${BRAND}99 0%, ${BRAND}00 14%, ${BRAND}00 86%, ${BRAND}99 100%)`}} />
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
