import words from './audio-words.json';
type Wd = {w: string; s: number; e: number};
export const WORDS = words as Wd[];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const N = WORDS.map(w => norm(w.w));
/** Время (с реального голоса) начала ('s') или конца ('e') фразы: подряд идущие слова озвучки; nth — какое по счёту вхождение. */
export const tw = (phrase: string, nth = 0, edge: 's' | 'e' = 's'): number => {
  const p = phrase.split(/\s+/).map(norm).filter(Boolean);
  let k = 0;
  for (let i = 0; i + p.length <= N.length; i++) {
    if (p.every((x, j) => N[i + j] === x)) {
      if (k === nth) return edge === 's' ? WORDS[i].s : WORDS[i + p.length - 1].e;
      k++;
    }
  }
  throw new Error(`tw: «${phrase}» #${nth} не найдено`);
};
export const LAST_E = WORDS[WORDS.length - 1].e;
