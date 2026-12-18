import words from './audio-words.json';
const LAST = (words as {e: number}[])[words.length - 1].e;
export const W = 1080, H = 1920, FPS = 30, DUR = Math.ceil((LAST + 2.2) * 10) / 10;   // после вопроса диктора — ещё ~2 с с кнопками
export const C = {
  bg: '#0B1220', slate: '#2C4068', north: '#2F63C4', south: '#D2382E', southCut: '#7C2A27',
  other: '#18274A', neutral: '#2B3A5E', accent: '#FFC531', ink: '#FFFFFF', fire: '#FF6A1A',
  sov: '#7E2A28', sovHot: '#B8332E', fin: '#45484F', neu: '#2A3448', sea: '#0E182C', front: '#FF8A4C',
};
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
// включается вручную после загрузки файлов в public/photos
export const PORTRAITS: Record<string, boolean> = {};
export const PHOTOS: Record<string, boolean> = {ruins: true, tolbukhin: true, perekop: true, crimea: true, sapun: true, banner: true, liberated: true, khersones: true, pows: true};   // включается после загрузки фото в public/photos
