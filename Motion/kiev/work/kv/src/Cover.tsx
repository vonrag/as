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
      {/* карта опущена, чтобы весь котёл был ниже заголовка */}
      <AbsoluteFill style={{transform: 'translateY(230px)'}}><MapLayer /></AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,12,22,1) 0%, rgba(8,12,22,1) 13%, rgba(8,12,22,.6) 28%, rgba(8,12,22,0) 42%, rgba(8,12,22,0) 74%, rgba(8,12,22,.9) 90%, rgba(8,12,22,1) 100%)'}} />
      <div style={{position: 'absolute', top: 208, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#fff', textShadow: shadow, letterSpacing: 1, whiteSpace: 'nowrap', lineHeight: 1.05}}>САМОЕ БОЛЬШОЕ ОКРУЖЕНИЕ</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 140, color: C.accent, textShadow: shadow, lineHeight: 0.98, letterSpacing: 1, whiteSpace: 'nowrap', marginTop: 8}}>КИЕВСКИЙ<br />КОТЁЛ</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#fff', textShadow: shadow, lineHeight: 1.05, letterSpacing: 2, whiteSpace: 'nowrap', marginTop: 30}}>ДВЕ КЛЕШНИ · ЧЕТЫРЕ АРМИИ</div>
        <div style={{display: 'inline-block', marginTop: 24, background: C.sov, borderRadius: 60, padding: '12px 48px', fontFamily: FONT, fontWeight: 900, fontSize: 56, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)'}}>СЕНТЯБРЬ 1941</div>
      </div>
      <div style={{position: 'absolute', bottom: 250, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#fff', textShadow: shadow, letterSpacing: 3}}>ИСТОРИЯ НА КАРТЕ</div>
    </AbsoluteFill>
  );
};
