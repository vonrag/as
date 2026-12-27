import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, staticFile} from 'remotion';
import {C, FONT} from './theme';
import {MapLayer} from './MapLayer';

// Запасные обложки 1920×1080: node scripts/covers.mjs OUTDIR 2 3 4 5 6 7
const SH = '0 8px 40px rgba(0,0,0,.9), 0 0 8px #000';
// снимок заданной ширины w с левым верхним углом в (x, y)
const Ph: React.FC<{src: string; x: number; y: number; w: number; f?: string}> = ({src, x, y, w, f}) => <Img src={staticFile(`photos/${src}.jpg`)} style={{position: 'absolute', left: x, top: y, width: w, filter: f}} />;
const Tx: React.FC<{x?: number; r?: number; y: number; s: number; c?: string; children: React.ReactNode}> = ({x, r, y, s, c = '#fff', children}) => <div style={{position: 'absolute', left: x, right: r, top: y, fontFamily: FONT, fontWeight: 900, fontSize: s, lineHeight: 1, color: c, textShadow: SH, whiteSpace: 'nowrap', textAlign: r === undefined ? 'left' : 'right'}}>{children}</div>;
const Sh: React.FC<{bg: string}> = ({bg}) => <AbsoluteFill style={{background: bg}} />;
const D = '8,12,22';

export const CoverAlt: React.FC<{v?: number}> = ({v = 2}) => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {v === 2 && <>
        <AbsoluteFill style={{clipPath: 'polygon(0 0, 1070px 0, 850px 1080px, 0 1080px)'}}><Ph src="germans" x={-1010} y={-80} w={2200} /><Sh bg={`linear-gradient(180deg, rgba(${D},.86) 0%, rgba(${D},.35) 38%, rgba(${D},0) 60%)`} /></AbsoluteFill>
        <AbsoluteFill style={{clipPath: 'polygon(1070px 0, 1920px 0, 1920px 1080px, 850px 1080px)'}}><Ph src="abandoned" x={-280} y={-70} w={2200} f="brightness(.86)" /><Sh bg={`linear-gradient(180deg, rgba(${D},.92) 0%, rgba(${D},.62) 32%, rgba(${D},0) 54%)`} /></AbsoluteFill>
        <svg width={1920} height={1080} style={{position: 'absolute'}}><path d="M1073,-10 L847,1090" stroke={C.accent} strokeWidth={16} /></svg>
        <Tx x={84} y={74} s={128}>ШЛИ</Tx><Tx x={84} y={206} s={128}>НА МОСКВУ</Tx>
        <Tx r={84} y={64} s={150} c={C.accent}>НЕ</Tx><Tx r={84} y={206} s={150} c={C.accent}>ДОШЛИ</Tx>
      </>}
      {v === 3 && <>
        <Ph src="hedgehogs" x={0} y={-150} w={1920} />
        <Sh bg={`linear-gradient(180deg, rgba(${D},.95) 0%, rgba(${D},.8) 30%, rgba(${D},.12) 56%, rgba(${D},0) 70%)`} />
        <Tx x={84} y={72} s={176}>МОСКВА</Tx><Tx x={84} y={268} s={150} c={C.accent}>ЖДЁТ ШТУРМА</Tx>
      </>}
      {v === 4 && <>
        <Ph src="winter" x={535} y={-30} w={1740} f="brightness(.92)" />
        <Sh bg={`linear-gradient(90deg, rgba(${D},1) 0%, rgba(${D},1) 29%, rgba(${D},.72) 43%, rgba(${D},0) 54%)`} />
        <Tx x={84} y={250} s={118}>ПОЧЕМУ</Tx><Tx x={84} y={392} s={118}>ОНИ НЕ</Tx><Tx x={84} y={530} s={150} c={C.accent}>ДОШЛИ?</Tx>
      </>}
      {v === 5 && <>
        <MapLayer cover at={5.6} />
        <Sh bg={`linear-gradient(90deg, rgba(${D},.95) 0%, rgba(${D},.75) 34%, rgba(${D},0) 54%)`} />
        <Tx x={84} y={250} s={210} c={C.accent}>1000</Tx><Tx x={84} y={470} s={128}>КМ ДО</Tx><Tx x={84} y={610} s={128}>МОСКВЫ</Tx>
      </>}
      {v === 6 && <>
        <Ph src="t34" x={0} y={-25} w={1920} />
        <Sh bg={`linear-gradient(90deg, rgba(${D},.97) 0%, rgba(${D},.86) 30%, rgba(${D},0) 52%)`} />
        <Tx x={84} y={300} s={128}>УДАР</Tx><Tx x={84} y={446} s={128}>ПОД</Tx><Tx x={84} y={592} s={128} c={C.accent}>МОСКВОЙ</Tx>
      </>}
      {v === 7 && <>
        <Ph src="parade" x={0} y={-60} w={1920} />
        <Sh bg={`linear-gradient(0deg, rgba(${D},.96) 0%, rgba(${D},.8) 26%, rgba(${D},0) 52%)`} />
        <Tx x={84} y={690} s={140}>С ПАРАДА —</Tx><Tx x={84} y={844} s={170} c={C.accent}>НА ФРОНТ</Tx>
      </>}
    </AbsoluteFill>
  );
};
