import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const times = process.argv.slice(2).map(Number);
const entry = path.resolve(process.env.ENTRY || 'src/index.ts');
const out = process.env.OUTDIR || '/tmp/claude-0/s/165051780729/scratchpad/stills';
const serveUrl = await bundle({entryPoint: entry, webpackOverride: c => c});
const comp = await selectComposition({serveUrl, id: process.env.COMP || 'Vietnam', browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}});
for (const t of times) {
  const frame = Math.round(t * 30);
  const file = `${out}/${process.env.PREFIX || 's'}_${String(Math.round(t*10)).padStart(4,'0')}.png`;
  const t0 = Date.now();
  await renderStill({composition: comp, serveUrl, output: file, frame, scale: Number(process.env.SCALE || 0.5), imageFormat: 'png', browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}});
  console.log('still', t, file, ((Date.now()-t0)/1000).toFixed(1)+'s');
}
