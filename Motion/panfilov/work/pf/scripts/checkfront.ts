import {frontAt, ISL, FRONT_LIST} from '../src/data';
import {DUR} from '../src/theme';
import {frontPoly, ISLES} from '../src/geo';
// каждый кадр: линия фронта и островки считаются без ошибок и без NaN
const seg = (tl: any[], t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)]; return {a, b, u: b.t === a.t ? 0 : Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)))}; };
const bad: Record<string, number[]> = {}; const add = (k: string, t: number) => (bad[k] ??= []).push(t);
for (let f = 0; f < DUR * 30; f++) { const t = f / 30; let k = ''; try { const s = frontAt(t); k = `${s.a}>${s.b}`; const P = frontPoly(s.a, s.b, s.u); if (!P.length || P.some(p => !isFinite(p[0]) || !isFinite(p[1]))) add('NaN ' + k, t); } catch (e: any) { add(k + ' ' + e.message, t); }
  ISL.filter(i => t >= i.on[0] && t <= i.on[1]).forEach(i => { const q = seg(i.tl, t), A = ISLES[i.k]?.[q.a.f], B = ISLES[i.k]?.[q.b.f]; if (!A || !B || A.length !== B.length) add(`остров ${i.k} ${q.a.f}>${q.b.f}`, t); }); }
Object.entries(bad).forEach(([k, v]) => console.log(k, v[0].toFixed(2), '…', v[v.length - 1].toFixed(2), v.length)); console.log('ошибок:', Object.keys(bad).length);
