export const W = 1080, H = 1920, FPS = 30, DUR = 114.4;
export const C = {
  bg: '#0B1220', slate: '#2C4068', north: '#2E8B57', south: '#C8372D', southCut: '#7C2A27',
  other: '#18274A', neutral: '#2B3A5E', accent: '#FFC531', ink: '#FFFFFF', fire: '#FF6A1A', ussr: '#3A2330',
};
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
// включается вручную после загрузки файлов в public/portraits и public/photos
export const PORTRAITS: Record<string, boolean> = {};
export const PHOTOS: Record<string, boolean> = {convoy: true, refugees: true, stinger: true, heli: true, downed: true, leaving: true, gromov: true};
