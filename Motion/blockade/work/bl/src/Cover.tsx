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
  const shadow = '0 8px 40px rgba(0,0,0,.85), 0 0 6px #000';
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <MapLayer />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.94) 0%, rgba(8,12,22,.78) 30%, rgba(8,12,22,0) 48%)'}} />
      <div style={{position: 'absolute', right: 70, bottom: 64, width: 830, height: 508, background: '#EDEBE4', padding: 14, boxSizing: 'border-box', borderRadius: 8, transform: 'rotate(2.5deg)', boxShadow: '0 26px 80px rgba(0,0,0,.8)'}}>
        <Img src={staticFile('photos/thunder.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%'}} />
      </div>
      <div style={{position: 'absolute', top: 130, left: 90, fontFamily: FONT, fontWeight: 900, textShadow: shadow, whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 320, color: C.accent, lineHeight: 0.92, letterSpacing: -6}}>872</div>
        <div style={{fontSize: 150, color: '#fff', lineHeight: 1.0}}>ДНЯ</div>
        <div style={{fontSize: 118, color: '#fff', lineHeight: 1.05, marginTop: 26}}>БЛОКАДЫ</div>
        <div style={{display: 'inline-block', marginTop: 40, background: C.sov, borderRadius: 60, padding: '14px 50px', fontSize: 60, color: '#fff', textShadow: 'none', boxShadow: '0 10px 40px rgba(0,0,0,.6)'}}>5 ПОПЫТОК ПРОРЫВА</div>
      </div>
    </AbsoluteFill>
  );
};
