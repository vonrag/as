import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const times = process.argv.slice(2).map(Number);
const entry = path.resolve(process.env.ENTRY || 'src/index.ts');
const out = process.env.OUTDIR || '/tmp/claude-0/s/165051780729/scratchpad/stills';
const serveUrl = process.env.SERVE || await bundle({entryPoint: entry, webpackOverride: c => c, outDir: process.env.BUNDLE || undefined});
if (process.env.BUNDLE && !times.length) process.exit(0);
const br = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}});   // один браузер на все кадры — быстрее
const comp = await selectComposition({serveUrl, puppeteerInstance: br, id: process.env.COMP || 'Vietnam', browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}});
for (const t of times) {
  const frame = Math.round(t * 30);
  const file = `${out}/${process.env.PREFIX || 's'}_${String(Math.round(t*10)).padStart(4,'0')}.png`;
  const t0 = Date.now();
  await renderStill({puppeteerInstance: br, composition: comp, serveUrl, output: file, frame, scale: Number(process.env.SCALE || 0.5), imageFormat: 'png', browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}});
  console.log('still', t, file, ((Date.now()-t0)/1000).toFixed(1)+'s');
}
await br.close({silent: true});
process.exit(0);
