import React, {useEffect, useState} from 'react';
import {Audio, AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {C, LOOK} from './theme';
import {Map3D} from './Map3D';
import {MapLayer} from './MapLayer';
import {Pill, Subtitles, Callouts, Finale, Plates, Weather} from './Overlays';
const FLAT = LOOK === 'flat';

export const Main: React.FC = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const f = useCurrentFrame();
  const vig = interpolate(f, [0, 20], [0.9, 0.55], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #14203A 0%, ${C.bg} 70%)`}}>
      <Audio src={staticFile('voice.mp3')} />
      {FLAT ? <MapLayer /> : <Map3D />}
      <AbsoluteFill style={{background: FLAT ? `radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,${vig}) 100%)` : `radial-gradient(ellipse at 50% 42%, transparent 64%, rgba(0,0,0,${(vig * 0.62).toFixed(3)}) 100%)`, pointerEvents: 'none'}} />
      {FLAT && <Weather />}
      <Plates />
      <Callouts />
      <Finale />
      <Pill />
      <Subtitles />
    </AbsoluteFill>
  );
};
