import {geoConicEqualArea} from 'd3-geo';
import fs from 'fs';
const p = geoConicEqualArea().parallels([45, 70]).rotate([-70, 0]).center([0, 57]).scale(718.4431544055956).translate([364.4985 + 22, 519.1231 + 30]);
const STEP = 5, W = 975, H = 850, nx = Math.ceil(W / STEP) + 1, ny = Math.ceil(H / STEP) + 1;
const lon = [], lat = [];
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const r = p.invert([i * STEP, j * STEP]); lon.push(r ? r[0] : null); lat.push(r ? r[1] : null); }
fs.writeFileSync('/tmp/claude-0/s/165051780729/scratchpad/grid_ru.json', JSON.stringify({nx, ny, STEP, lon, lat}));
const L = lon.filter(v => v !== null), A = lat.filter(v => v !== null);
console.log(Math.min(...L), Math.max(...L), Math.min(...A), Math.max(...A), lon.filter(v => v === null).length, 'null');
