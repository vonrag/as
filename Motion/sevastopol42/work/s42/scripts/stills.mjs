// кадры: один бандл, один браузер, PAR кадров одновременно
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path';
const times = process.argv.slice(2).map(Number);
const out = process.env.OUTDIR || '/tmp/claude-0/s/165051780729/scratchpad/stills';
const base = {browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride: c => c});
const br = await openBrowser('chrome', base);
const comp = await selectComposition({serveUrl, id: process.env.COMP || 'Vietnam', puppeteerInstance: br, ...base});
const q = [...times];
await Promise.all(Array.from({length: Number(process.env.PAR || 4)}, async () => {
  while (q.length) {
    const t = q.shift(), file = `${out}/${process.env.PREFIX || 's'}_${String(Math.round(t * 10)).padStart(4, '0')}.png`;
    await renderStill({composition: comp, serveUrl, output: file, frame: Math.round(t * 30), scale: Number(process.env.SCALE || 0.5), imageFormat: 'png', puppeteerInstance: br, ...base});
  }
}));
await br.close({silent: true});
