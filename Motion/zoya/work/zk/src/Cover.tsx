import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {C, FONT} from './theme';
import {MapLayer} from './MapLayer';
import {T_3DM} from './data';

export const Cover: React.FC = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const shadow = '0 8px 40px rgba(0,0,0,.85), 0 0 4px #000';
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <MapLayer cover bare at={T_3DM + 0.5} view={{c: [36.306, 55.4925], z: 235}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,12,22,.94) 0%, rgba(8,12,22,.7) 30%, rgba(8,12,22,0) 50%, rgba(8,12,22,0) 66%, rgba(8,12,22,.9) 90%, rgba(8,12,22,1) 100%)'}} />
      <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: shadow}}>
        <div style={{fontSize: 92, color: '#fff', lineHeight: 1.05}}>ЕЁ ЗВАЛИ НЕ</div>
        <div style={{position: 'relative', display: 'inline-block', fontSize: 270, color: C.accent, lineHeight: 1.0, letterSpacing: 6}}>ТАНЯ<div style={{position: 'absolute', left: -20, right: -14, top: '49%', height: 34, background: '#E2382C', border: '6px solid #05080F', borderRadius: 22, transform: 'rotate(-7deg)'}} /></div>
      </div>
      <div style={{position: 'absolute', top: 1390, left: 0, right: 0, textAlign: 'center'}}><div style={{display: 'inline-block', background: C.sov, borderRadius: 60, padding: '14px 44px', fontFamily: FONT, fontWeight: 900, fontSize: 50, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)'}}>ЗОЯ КОСМОДЕМЬЯНСКАЯ, 1941</div></div>
      <div style={{position: 'absolute', bottom: 340, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#fff', textShadow: shadow, letterSpacing: 3}}>ИСТОРИЯ НА КАРТЕ</div>
    </AbsoluteFill>
  );
};
