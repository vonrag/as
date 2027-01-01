import {CALLS, PLATES} from '../src/data';
// моменты для стоп-кадров: по одному на каждый виджет и фото
const a = [...CALLS, ...PLATES].map(c => c.from + 0.78 * (c.to - c.from)).sort((x, y) => x - y).filter((v, i, q) => !i || v - q[i - 1] > 1.2).map(v => v.toFixed(1));
const [k, n] = [Number(process.argv[2]), Number(process.argv[3])];
console.log(a.filter((_, i) => Math.floor(i * n / a.length) === k).join(' '));
