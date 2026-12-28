import React, {useEffect, useState} from 'react';
import {Audio, AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {C, DY} from './theme';
import {MapLayer} from './MapLayer';
import {CALLS} from './data';
import {Callouts} from './Widgets';
import {Pill, Hud, Finale, Plates, Weather, Chapters, Shade} from './Overlays';

export const Main: React.FC = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const f = useCurrentFrame();
  const vig = interpolate(f, [0, 20], [0.85, 0.42], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #14203A 0%, ${C.bg} 70%)`}}>
      <Audio src={staticFile('voice.mp3')} />
      <MapLayer />
      <Shade />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,${vig}) 100%)`, pointerEvents: 'none'}} />
      <Weather />
      <AbsoluteFill style={{top: DY}}>
        <Plates />
        <Chapters />
        <Callouts list={CALLS} />
        <Finale />
      </AbsoluteFill>
      <Hud />
      <Pill />
    </AbsoluteFill>
  );
};
