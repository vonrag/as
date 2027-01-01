import {CALLS, MARKERS, PLATES, tw} from '../src/data';
console.log('Оборону Москвы', tw('Оборону Москвы'), 'три оборонительных', tw('три оборонительных'), 'Жуков', tw('Жуков'));
CALLS.filter(c => c.to > 40 && c.from < 50).forEach(c => console.log('CALL', c.k, (c as any).text, c.from.toFixed(2), c.to.toFixed(2), (c as any).y));
MARKERS.filter(m => m.to > 40 && m.from < 50).forEach(m => console.log('MARK', m.label, m.from.toFixed(2), m.to.toFixed(2)));
PLATES.filter(p => p.to > 40 && p.from < 50).forEach(p => console.log('PLATE', p.img, p.from.toFixed(2), p.to.toFixed(2)));
