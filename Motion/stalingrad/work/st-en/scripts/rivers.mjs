import {geoMercator, geoPath} from 'd3-geo';
import fs from 'fs';
const p = geoMercator().scale(3100).center([43, 48.5]).translate([487.5, 500]).clipExtent([[0, 0], [975, 1000]]);
const gen = geoPath(p);
const g = JSON.parse(fs.readFileSync(process.argv[2]));
const out = [];
for (const f of g.features) {
  const pr = f.properties || {};
  if ((pr.scalerank ?? 9) > 6 && !/Volga|Don|Donets|Dnieper|Dnepr|Kuban|Terek|Ural|Oka|Kama|Medveditsa|Khoper|Sula|Desna|Seym|Sal/i.test(pr.name || '')) continue;
  const d = gen(f.geometry);
  if (!d) continue;
  out.push({n: pr.name || '', w: Math.max(1, 5 - (pr.scalerank ?? 5)), d});
}
fs.writeFileSync('src/rivers.json', JSON.stringify(out));
console.log(out.length, 'рек', JSON.stringify(out).length, 'байт');
