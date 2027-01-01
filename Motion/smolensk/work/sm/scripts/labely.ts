// где на экране стоят подписи городов: ниже 1290 их закрывают субтитры
import {camAt} from '../src/MapLayer';
import {project, CITY} from '../src/geo';
import {T_DIV, T_SM, T_WON, T_REF} from '../src/data';
import {DUR} from '../src/theme';
const C2 = CITY as any;
for (const t of [T_DIV + 1.5, T_SM - 0.3, T_SM + 1.5, T_SM + 4, T_WON + 1.9, DUR - 0.1]) { const c = camAt(t), s = 1.08 * c.z; console.log(t.toFixed(1), ['yudam', 'koto', 'hungnam'].map(k => { const [x, y] = project(C2[k][0], C2[k][1]); return k + ' ' + ((x - c.cx) * s).toFixed(0) + ',' + ((y - c.cy) * s).toFixed(0); }).join(' | ')); }
