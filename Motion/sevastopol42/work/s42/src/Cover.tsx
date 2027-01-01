import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';
import {C, FONT} from './theme';
import {MapLayer} from './MapLayer';

export const Cover: React.FC = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const shadow = '0 8px 40px rgba(0,0,0,.85), 0 0 4px #000';
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <MapLayer cover bare at={2} view={{c: [33.60, 44.80], z: 36}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,12,22,.95) 0%, rgba(8,12,22,.72) 34%, rgba(8,12,22,.25) 58%, rgba(8,12,22,0) 74%, rgba(8,12,22,.15) 92%, rgba(8,12,22,.7) 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{[[905, 1365, 128], [985, 1500, 180], [900, 1660, 228], [700, 1310, 100]].map(([x, y, a], i) => <g key={i} transform={`translate(${x},${y}) rotate(${a})`}><path d="M-70,-24 L40,-24 L40,-56 L128,0 L40,56 L40,24 L-70,24 Z" fill="#C3CAD6" stroke="#0B0F17" strokeWidth={8} strokeLinejoin="round" /></g>)}</svg>
      <div style={{position: 'absolute', top: 218, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: shadow}}>
        <div style={{fontSize: 112, color: '#fff', lineHeight: 1.05}}>СЕВАСТОПОЛЬ</div>
        <div style={{fontSize: 186, color: C.accent, lineHeight: 1.0, letterSpacing: -4, whiteSpace: 'nowrap'}}>250 ДНЕЙ</div>
        <div style={{fontSize: 72, color: '#fff', lineHeight: 1.15}}>ПРОТИВ ЦЕЛОЙ АРМИИ</div>
      </div>
      <div style={{position: 'absolute', top: 692, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><div style={{width: 920, height: 560, borderRadius: 26, overflow: 'hidden', border: `10px solid ${C.accent}`, boxSizing: 'border-box', boxShadow: '0 20px 70px rgba(0,0,0,.75)'}}><Img src={staticFile('photos/b30.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 45%', filter: 'contrast(1.1)'}} /></div></div>
      <div style={{position: 'absolute', top: 1216, left: 0, right: 0, textAlign: 'center'}}><div style={{display: 'inline-block', background: C.sov, border: '4px solid #fff', borderRadius: 60, padding: '12px 46px', fontFamily: FONT, fontWeight: 900, fontSize: 56, color: '#fff'}}>1941–1942</div></div>
    </AbsoluteFill>
  );
};
