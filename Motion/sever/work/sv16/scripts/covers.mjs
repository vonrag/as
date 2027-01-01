// node scripts/covers.mjs OUTDIR 2 3 4 … — запасные обложки (CoverAlt), одна сборка на все
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [out, ...vs] = process.argv.slice(2), o = {browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride: c => c});
for (const v of vs.map(Number)) {
  const inputProps = {v}, composition = await selectComposition({serveUrl, id: 'CoverAlt', inputProps, ...o});
  await renderStill({composition, serveUrl, inputProps, output: `${out}/cover${v}.png`, frame: 0, scale: 1, imageFormat: 'png', ...o});
  console.log('cover', v);
}
