import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';
import {C, FONT} from './theme';
import {MapLayer} from './MapLayer';

const SH = '0 10px 44px rgba(0,0,0,.95), 0 0 10px rgba(0,0,0,.9)';
const T: React.FC<{sz: number; c?: string; children: React.ReactNode; lh?: number}> = ({sz, c = '#fff', children, lh = 1.04}) => <div style={{fontSize: sz, color: c, lineHeight: lh, letterSpacing: -1}}>{children}</div>;
const Txt: React.FC<{s: React.CSSProperties; children: React.ReactNode}> = ({s, children}) => <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, textShadow: SH, whiteSpace: 'nowrap', ...s}}>{children}</div>;
const Full: React.FC<{src: string; pos?: string; f?: string; tr?: string; o?: string}> = ({src, pos = '50% 50%', f = 'grayscale(1) contrast(1.15)', tr, o}) => <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: f, transform: tr, transformOrigin: o}} />;
const Card: React.FC<{src: string; name: string; c: string; s: React.CSSProperties}> = ({src, name, c, s}) => (
  <div style={{position: 'absolute', top: 70, width: 580, height: 790, background: c, padding: 12, boxSizing: 'border-box', borderRadius: 10, boxShadow: '0 26px 80px rgba(0,0,0,.85)', ...s}}>
    <Img src={staticFile(src)} style={{width: '100%', height: 660, objectFit: 'cover', objectPosition: '50% 20%', display: 'block'}} />
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 74, color: '#fff', textAlign: 'center', lineHeight: '106px', textShadow: '0 3px 10px rgba(0,0,0,.45)'}}>{name}</div>
  </div>
);

export const CoverAlt: React.FC<{v: number}> = ({v}) => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {v === 3 && <>
        <Full src="photos/dora.jpg" tr="scale(1.06)" o="60% 60%" />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(120,14,8,.9) 0%, rgba(60,8,8,.55) 34%, rgba(8,12,22,0) 62%)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.55) 0%, rgba(8,12,22,0) 45%)'}} />
        <Txt s={{left: 80, bottom: 70}}><T sz={250} c={C.accent} lh={0.98}>800 ММ</T><T sz={118}>ПО СЕВАСТОПОЛЮ</T></Txt>
      </>}
      {v === 4 && <>
        <MapLayer cover at={731.9} />
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, rgba(6,9,17,.62) 0%, rgba(6,9,17,.86) 60%)'}} />
        <Card src="covers/petrov.jpg" name="ПЕТРОВ" c="#E0453A" s={{left: 64, transform: 'rotate(-2.5deg)'}} />
        <Card src="covers/manstein.jpg" name="МАНШТЕЙН" c="#8FA0BC" s={{right: 64, transform: 'rotate(2.5deg)'}} />
        <Txt s={{left: 0, right: 0, top: 256, textAlign: 'center'}}><T sz={286} c={C.accent} lh={0.95}>250</T><T sz={174} lh={1.02}>ДНЕЙ</T></Txt>
        <Txt s={{left: 0, right: 0, bottom: 40, textAlign: 'center'}}><T sz={112}>БИТВА ЗА СЕВАСТОПОЛЬ</T></Txt>
      </>}
      {v === 5 && <>
        <MapLayer cover at={244.2} />
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.9) 0%, rgba(8,12,22,.72) 34%, rgba(8,12,22,0) 60%)'}} />
        <Txt s={{left: 80, top: 250}}><T sz={250}>ЮГ</T><T sz={176}>СПАС</T><T sz={176} c={C.accent}>МОСКВУ?</T></Txt>
      </>}
      {v === 6 && <>
        <Full src="photos/dam.jpg" pos="50% 60%" />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(5,8,15,.95) 0%, rgba(5,8,15,.7) 26%, rgba(5,8,15,0) 56%)'}} />
        <Txt s={{left: 80, bottom: 66}}><T sz={128}>ОСТАНОВИТЬ</T><T sz={168} c={C.accent}>ЛЮБОЙ ЦЕНОЙ</T></Txt>
      </>}
      {v === 7 && <>
        <Full src="photos/b30.jpg" pos="50% 40%" />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 1500px 560px at 22% 88%, rgba(5,8,15,.94) 0%, rgba(5,8,15,.72) 45%, rgba(5,8,15,0) 100%)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(150,24,14,.45) 0%, rgba(150,24,14,0) 30%)'}} />
        <Txt s={{left: 80, bottom: 60}}><T sz={224} c={C.accent} lh={0.98}>250 ДНЕЙ</T><T sz={150}>ПОД ОГНЁМ</T></Txt>
      </>}
    </AbsoluteFill>
  );
};
