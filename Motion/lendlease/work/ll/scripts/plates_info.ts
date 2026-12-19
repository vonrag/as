import {PLATES} from '../src/data';
PLATES.forEach((p, i) => console.log(`${i + 1}\t${p.img}\t${p.from.toFixed(1)}–${p.to.toFixed(1)}\t${p.cap}`));
