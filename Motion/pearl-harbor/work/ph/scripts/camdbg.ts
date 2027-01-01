import {camAt} from '../src/MapLayer';
import {project} from '../src/geo';
const ts = process.argv.slice(2).map(Number);
const PH = project(-157.95, 21.365);
for (const t of ts) { const c = camAt(t); const s = 1.108 * c.z; console.log(t.toFixed(1), 'z', c.z.toFixed(1), 'PH offset px', ((PH[0] - c.cx) * s).toFixed(0), ((PH[1] - c.cy) * s).toFixed(0)); }
