// Выгрузка контуров суши и озёр для relief_sv.py (путь к файлу — LANDJSON)
//   node_modules/.bin/esbuild scripts/prep/dump_land.ts --bundle --platform=node --loader:.json=json --outfile=out/dump_land.js && LANDJSON=… node out/dump_land.js
import {LAND_D, LAKES} from '../../src/geo';
import fs from 'fs';
fs.writeFileSync(process.env.LANDJSON || '/tmp/claude-0/s/165051780729/scratchpad/land.json', JSON.stringify({land: LAND_D, lakes: LAKES.map(l => l.d)}));
