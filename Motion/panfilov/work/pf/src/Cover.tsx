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
      <MapLayer cover bare at={2} view={{c: [35.9, 55.9], z: 15}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,12,22,.95) 0%, rgba(8,12,22,.7) 36%, rgba(8,12,22,.3) 60%, rgba(8,12,22,.1) 80%, rgba(8,12,22,.85) 94%, rgba(8,12,22,1) 100%)'}} />
      <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: shadow}}>
        <div style={{fontSize: 84, color: '#fff', lineHeight: 1.05}}>ОДНА ДИВИЗИЯ</div>
        <div style={{fontSize: 236, color: C.accent, lineHeight: 0.98, letterSpacing: -2}}>41 КМ</div>
        <div style={{fontSize: 104, color: '#fff', lineHeight: 1.0}}>ВМЕСТО <span style={{color: '#7FE08A'}}>12</span></div>
      </div>
      <div style={{position: 'absolute', top: 690, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><div style={{width: 560, height: 590, borderRadius: 26, overflow: 'hidden', border: `10px solid ${C.accent}`, boxSizing: 'border-box', boxShadow: '0 24px 80px rgba(0,0,0,.8)'}}><Img src={staticFile('portraits/panfilov.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%'}} /></div></div>
      <div style={{position: 'absolute', top: 1244, left: 0, right: 0, textAlign: 'center'}}><div style={{display: 'inline-block', background: C.sov, borderRadius: 60, padding: '14px 44px', fontFamily: FONT, fontWeight: 900, fontSize: 48, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)'}}>ДИВИЗИЯ ПАНФИЛОВА, 1941</div></div>
    </AbsoluteFill>
  );
};
