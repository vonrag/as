import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {C, FONT} from './theme';
import {MapLayer} from './MapLayer';
import {T_RING} from './data';

export const Cover: React.FC = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const shadow = '0 8px 40px rgba(0,0,0,.85), 0 0 4px #000';
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <MapLayer cover at={T_RING + 0.35} view={{c: [36.5, 49.36], z: 11.5}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,12,22,.92) 0%, rgba(8,12,22,.55) 26%, rgba(8,12,22,0) 46%, rgba(8,12,22,0) 66%, rgba(8,12,22,.9) 90%, rgba(8,12,22,1) 100%)'}} />
      <div style={{position: 'absolute', top: 235, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 66, color: '#fff', textShadow: shadow, letterSpacing: 1, whiteSpace: 'nowrap', lineHeight: 1.05}}>ХАРЬКОВ, МАЙ 1942</div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.accent, textShadow: shadow, lineHeight: 0.98, letterSpacing: 1, whiteSpace: 'nowrap', marginTop: 14}}>КАК НАСТУПЛЕНИЕ<br />СТАЛО<br /><span style={{fontSize: 158}}>КОТЛОМ?</span></div>
      </div>
      <div style={{position: 'absolute', top: 1350, left: 0, right: 0, textAlign: 'center'}}><div style={{display: 'inline-block', background: C.sov, borderRadius: 60, padding: '12px 48px', fontFamily: FONT, fontWeight: 900, fontSize: 56, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)'}}>ВСЕГО ЗА ДВЕ НЕДЕЛИ</div></div>
      <div style={{position: 'absolute', bottom: 350, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#fff', textShadow: shadow, letterSpacing: 3}}>ИСТОРИЯ НА КАРТЕ</div>
    </AbsoluteFill>
  );
};
