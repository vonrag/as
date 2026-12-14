// Штаты США (us-atlas, 10m, lon/lat) → us_states_raw.json: полигоны штатов, граница «Конфедерация / остальные» (mesh)
import {readFileSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire('/home/user/as/Motion/mexican-war/work/mx/node_modules/');
const topo = require('topojson-client');
const T = JSON.parse(readFileSync('/home/user/as/Motion/mexican-war/work/mx/node_modules/us-atlas/states-10m.json', 'utf8'));
const st = T.objects.states;
const CSA = new Set(['SC','MS','FL','AL','GA','LA','TX','VA','AR','NC','TN']);
const FIPS = {'01':'AL','02':'AK','04':'AZ','05':'AR','06':'CA','08':'CO','09':'CT','10':'DE','11':'DC','12':'FL','13':'GA','15':'HI','16':'ID','17':'IL','18':'IN','19':'IA','20':'KS','21':'KY','22':'LA','23':'ME','24':'MD','25':'MA','26':'MI','27':'MN','28':'MS','29':'MO','30':'MT','31':'NE','32':'NV','33':'NH','34':'NJ','35':'NM','36':'NY','37':'NC','38':'ND','39':'OH','40':'OK','41':'OR','42':'PA','44':'RI','45':'SC','46':'SD','47':'TN','48':'TX','49':'UT','50':'VT','51':'VA','53':'WA','54':'WV','55':'WI','56':'WY'};
const code = g => FIPS[String(g.id).padStart(2, '0')];
const thin = (pts, d = 0.025) => { const o = [pts[0]]; for (const p of pts.slice(1)) { const q = o[o.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= d) o.push(p); } if (o[o.length - 1] !== pts[pts.length - 1]) o.push(pts[pts.length - 1]); return o; };
const r3 = p => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
const states = {};
for (const g of st.geometries) {
  const c = code(g); if (!c || c === 'AK' || c === 'HI') continue;
  const f = topo.feature(T, g);
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  states[c] = polys.map(poly => poly.map(r => thin(r.map(r3)))).filter(poly => poly[0].length >= 4);
}
// граница между штатами Конфедерации и остальными (общие рёбра)
const meshG = topo.mesh(T, st, (a, b) => a !== b && CSA.has(code(a)) !== CSA.has(code(b)));
const csaLine = (meshG.type === 'MultiLineString' ? meshG.coordinates : [meshG.coordinates]).map(l => thin(l.map(r3)));
// граница рабовладельческих штатов 1846 (15 штатов) против остальных
const SLAVE46 = new Set(['DE','MD','VA','NC','SC','GA','FL','AL','MS','LA','TX','AR','MO','KY','TN']);
// только граница со свободными штатами 1846 года (Оклахома/Канзас и т.п. тогда не были штатами)
const FREE46 = new Set(['ME','NH','VT','MA','RI','CT','NY','NJ','PA','OH','IN','IL','MI','IA','WI']);
const meshS = topo.mesh(T, st, (a, b) => a !== b && ((SLAVE46.has(code(a)) && FREE46.has(code(b))) || (SLAVE46.has(code(b)) && FREE46.has(code(a)))));
const slaveLine = (meshS.type === 'MultiLineString' ? meshS.coordinates : [meshS.coordinates]).map(l => thin(l.map(r3)));
writeFileSync('us_states_raw.json', JSON.stringify({states, csaLine, slaveLine, CSA: [...CSA], SLAVE46: [...SLAVE46]}));
console.log(Object.keys(states).length, 'штатов; csa lines', csaLine.length, csaLine.map(l => l.length), 'slave lines', slaveLine.length);
