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
      <MapLayer cover />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.94) 0%, rgba(8,12,22,.8) 32%, rgba(8,12,22,0) 52%)'}} />
      <div style={{position: 'absolute', left: 84, bottom: 74, width: 800, height: 500, background: '#EDEBE4', padding: 14, boxSizing: 'border-box', borderRadius: 8, transform: 'rotate(-2deg)', boxShadow: '0 26px 80px rgba(0,0,0,.8)'}}>
        <Img src={staticFile('photos/ruins.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 50%'}} />
      </div>
      <div style={{position: 'absolute', top: 78, left: 84, fontFamily: FONT, fontWeight: 900, textShadow: shadow, whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 172, color: C.accent, lineHeight: 1.0}}>378 ДНЕЙ</div>
        <div style={{fontSize: 118, color: '#fff', lineHeight: 1.16}}>ЮГ ДЕРЖИТСЯ</div>
      </div>
    </AbsoluteFill>
  );
};
