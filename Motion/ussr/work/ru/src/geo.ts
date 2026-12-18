import {geoPath, geoConicEqualArea} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';

export const MAP_W = 975, MAP_H = 850;
export const proj = geoConicEqualArea().parallels([45, 70]).rotate([-70, 0]).center([0, 57]).scale(718.4431544055956).translate([364.4985 + 22, 519.1231 + 30]).clipExtent([[-60, -60], [MAP_W + 60, MAP_H + 60]]);
export const project = (lon: number, lat: number): [number, number] => (proj([lon, lat]) as [number, number]) || [0, 0];

// 15 республик СССР (современные границы): ISO numeric → id
export const REP: Record<string, string> = {
  '643': 'ru', '804': 'ua', '112': 'by', '498': 'md', '440': 'lt', '428': 'lv', '233': 'ee', '268': 'ge', '051': 'am', '031': 'az',
  '398': 'kz', '860': 'uz', '795': 'tm', '417': 'kg', '762': 'tj',
};
const gen = geoPath(proj);
const all = (feature(world as any, (world as any).objects.countries) as any).features;
export const REPUBLICS: {id: string; d: string; c: [number, number]}[] = [];
export const NEIGHBORS: {id: string; d: string}[] = [];
all.forEach((f: any) => {
  const iso = String(f.id).padStart(3, '0');
  const d = gen(f) as string;
  if (!d) return;
  if (REP[iso]) {
    const c = gen.centroid(f) as [number, number];
    REPUBLICS.push({id: REP[iso], d, c});
  } else NEIGHBORS.push({id: iso, d});
});
export const CENTROID: Record<string, [number, number]> = Object.fromEntries(REPUBLICS.map(r => [r.id, r.c]));

export const CITY: Record<string, [number, number]> = {
  moscow: [37.62, 55.75], chernobyl: [30.1, 51.39], vilnius: [25.28, 54.69], tallinn: [24.75, 59.44], riga: [24.1, 56.95],
  tbilisi: [44.8, 41.7], yerevan: [44.5, 40.18], baku: [49.87, 40.41], kishinev: [28.86, 47.01], minsk: [27.57, 53.9],
  berlin: [13.4, 52.52], belovezha: [23.85, 52.7], stepanakert: [46.75, 39.82], kyiv: [30.52, 50.45],
};
// Балтийский путь: Таллин → Рига → Вильнюс
export const BALTIC_WAY: [number, number][] = [[24.75, 59.44], [24.7, 58.2], [24.1, 56.95], [24.1, 55.9], [25.28, 54.69]];
export const TANKS: [number, number][] = [[35.0, 55.2], [36.2, 55.5], [37.3, 55.7]];
// стрелки «всё решают в Москве» (ко всем республикам)
export const SPOKE_TO: [number, number][] = [[30.5, 50.4], [27.6, 53.9], [25.3, 54.7], [44.8, 41.7], [68, 48], [66, 41]];
