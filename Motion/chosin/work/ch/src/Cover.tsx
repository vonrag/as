import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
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
      <MapLayer cover />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,12,22,.92) 0%, rgba(8,12,22,.55) 26%, rgba(8,12,22,0) 46%, rgba(8,12,22,0) 66%, rgba(8,12,22,.9) 90%, rgba(8,12,22,1) 100%)'}} />
      <div style={{position: 'absolute', top: 225, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 118, color: '#fff', textShadow: shadow, whiteSpace: 'nowrap', lineHeight: 1.0}}><span style={{color: '#8FBCFF'}}>30,000</span></div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#fff', textShadow: shadow, letterSpacing: 3, lineHeight: 1.1, margin: '8px 0 6px'}}>SURROUNDED BY</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 176, color: '#FF6A5A', textShadow: shadow, whiteSpace: 'nowrap', lineHeight: 0.96}}>120,000</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 66, color: C.accent, textShadow: shadow, lineHeight: 1.05, whiteSpace: 'nowrap', marginTop: 20}}>HOW DID THEY ESCAPE?</div>
      </div>
      <div style={{position: 'absolute', top: 1370, left: 0, right: 0, textAlign: 'center'}}><div style={{display: 'inline-block', background: C.un, borderRadius: 60, padding: '12px 48px', fontFamily: FONT, fontWeight: 900, fontSize: 50, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)'}}>CHOSIN RESERVOIR · 1950</div></div>
      <div style={{position: 'absolute', bottom: 345, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#fff', textShadow: shadow, letterSpacing: 3}}>HISTORY ON THE MAP</div>
    </AbsoluteFill>
  );
};
