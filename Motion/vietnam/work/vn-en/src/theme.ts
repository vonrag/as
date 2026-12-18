import words from './audio-words.json';
const LAST = (words as {e: number}[])[words.length - 1].e;
export const W = 1080, H = 1920, FPS = 30, DUR = Math.ceil((LAST + 2.2) * 10) / 10;   // призыв подписаться озвучен в конце; после него ~2 с со значком канала
export const C = {
  bg: '#0B1220', slate: '#2C4068', north: '#2F63C4', south: '#C8372D', southCut: '#7C2A27',
  other: '#18274A', neutral: '#2B3A5E', accent: '#FFC531', ink: '#FFFFFF', fire: '#FF6A1A',
};
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
// включается вручную после загрузки файлов в public/portraits и public/photos
export const PORTRAITS: Record<string, boolean> = {ho: true, johnson: true, cronkite: true, nixon: true};
export const PHOTOS: Record<string, boolean> = {dienbienphu: true, danang: true, huey: true, trail: true, hue: true, antiwar: true, roof: true, tank: true};
