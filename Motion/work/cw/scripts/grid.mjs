import {geoAlbersUsa} from 'd3-geo';
import fs from 'fs';
const p = geoAlbersUsa().scale(1300).translate([487.5, 305]);
const STEP = 5, W = 975, H = 610, nx = Math.ceil(W / STEP) + 1, ny = Math.ceil(H / STEP) + 1;
const lon = [], lat = [];
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
  const r = p.invert([i * STEP, j * STEP]);
  lon.push(r ? r[0] : null); lat.push(r ? r[1] : null);
}
fs.writeFileSync('/tmp/claude-0/s/165051780729/scratchpad/grid.json', JSON.stringify({nx, ny, STEP, lon, lat}));
console.log(nx, ny, lon.filter(v => v === null).length, 'null');
