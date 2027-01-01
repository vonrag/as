import {geoMercator} from 'd3-geo';
import fs from 'fs';
const p = geoMercator().scale(3000).center([67, 34]).translate([487.5, 500]);
const STEP = 5, W = 975, H = 1000, nx = Math.ceil(W / STEP) + 1, ny = Math.ceil(H / STEP) + 1;
const lon = [], lat = [];
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const r = p.invert([i * STEP, j * STEP]); lon.push(r[0]); lat.push(r[1]); }
fs.writeFileSync('/tmp/claude-0/s/165051780729/scratchpad/grid_af.json', JSON.stringify({nx, ny, STEP, lon, lat}));
console.log(Math.min(...lon), Math.max(...lon), Math.min(...lat), Math.max(...lat));
