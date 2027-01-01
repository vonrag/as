import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {W, H, FPS, DUR} from './theme';
export const Root: React.FC = () => <Composition id="CivilWar" component={Main} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(DUR * FPS)} />;
