import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {Cover} from './Cover';
import {CoverAlt} from './CoverAlt';
import {W, H, FPS, DUR} from './theme';
export const Root: React.FC = () => <><Composition id="Vietnam" component={Main} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(DUR * FPS)} />
<Composition id="WarCover" component={Cover} width={W} height={H} fps={FPS} durationInFrames={Math.ceil(DUR * FPS)} />
<Composition id="CoverAlt" component={CoverAlt} width={W} height={H} fps={FPS} durationInFrames={1} defaultProps={{v: 2}} /></>;
