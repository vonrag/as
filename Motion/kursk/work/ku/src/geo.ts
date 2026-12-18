import {geoPath, geoMercator} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';

export const MAP_W = 975, MAP_H = 1000;
export const proj = geoMercator().scale(7000).center([37, 51.6]).translate([MAP_W / 2, MAP_H / 2]).clipExtent([[0, 0], [MAP_W, MAP_H]]);
const projFree = geoMercator().scale(7000).center([37, 51.6]).translate([MAP_W / 2, MAP_H / 2]);
export const project = (lon: number, lat: number): [number, number] => (projFree([lon, lat]) as [number, number]) || [0, 0];
const gen = geoPath(proj);
const KEEP: Record<string, string> = {'643': 'ru', '804': 'ua', '112': 'by'};
const all = (feature(world as any, (world as any).objects.countries) as any).features;
export const COUNTRIES: {id: string; d: string}[] = all
  .filter((f: any) => KEEP[String(f.id).padStart(3, '0')])
  .map((f: any) => ({id: KEEP[String(f.id).padStart(3, '0')], d: gen(f) as string}));
export const SOVIET = ['ru', 'ua', 'by'];

export const CITY: Record<string, [number, number]> = {
  kursk: [36.19, 51.73], orel: [36.08, 52.97], belgorod: [36.58, 50.6], kharkov: [36.25, 50.0], prokhorovka: [36.74, 51.04], ponyri: [36.28, 52.23], oboyan: [36.28, 51.21],
};
// схематичные реки (Псёл у Прохоровки; приблизительно)
export const PSEL: [number, number][] = [[36.95, 51.12], [36.7, 51.1], [36.45, 51.18], [36.28, 51.21], [35.9, 51.05], [35.5, 50.85], [35.0, 50.7]];

// линия фронта: 14 опорных точек с севера на юг [долгота, широта]; немцы к западу от линии
export const FRONTS: Record<'F0' | 'F1' | 'F2' | 'F3', number[]> = {
  // 4 июля 1943: Курская дуга
  F0: [35.6, 54.1, 36.9, 53.5, 37.0, 53.0, 36.5, 52.6, 35.5, 52.4, 34.4, 52.1, 34.7, 51.5, 35.2, 51.0, 35.9, 50.7, 36.5, 50.5, 36.9, 50.0, 37.2, 49.5, 37.5, 49.1, 37.6, 48.9],
  // 12–13 июля: наибольшее продвижение немцев (север ~10–12 км, юг ~35 км)
  F1: [35.6, 54.1, 36.9, 53.5, 37.0, 53.0, 36.45, 52.45, 35.5, 52.3, 34.4, 52.1, 34.7, 51.5, 35.3, 50.95, 36.0, 51.0, 36.55, 51.0, 37.0, 50.4, 37.2, 49.5, 37.5, 49.1, 37.6, 48.9],
  // 5 августа: освобождены Орёл и Белгород
  F2: [34.8, 54.1, 35.7, 53.5, 35.8, 53.0, 35.5, 52.7, 34.8, 52.4, 34.4, 52.1, 34.5, 51.5, 34.9, 51.1, 35.4, 50.8, 35.9, 50.6, 36.4, 50.1, 36.9, 49.6, 37.3, 49.2, 37.6, 48.9],
  // 23 августа: освобождён Харьков
  F3: [34.0, 54.1, 34.6, 53.5, 34.8, 53.0, 34.6, 52.6, 34.0, 52.4, 33.7, 52.1, 33.9, 51.6, 34.2, 51.2, 34.6, 50.9, 35.2, 50.5, 35.5, 50.0, 35.9, 49.6, 36.6, 49.2, 37.3, 48.9],
};
// стрелки
export const PLAN_N: [number, number][] = [[36.5, 52.8], [36.25, 52.25], [36.19, 51.85]];
export const PLAN_S: [number, number][] = [[36.6, 50.6], [36.4, 51.2], [36.22, 51.65]];
export const ATK_N: [number, number][] = [[36.5, 52.65], [36.4, 52.4], [36.3, 52.2]];
export const ATK_S: [number, number][] = [[36.5, 50.55], [36.55, 50.8], [36.62, 51.0]];
export const ATK_S2: [number, number][] = [[36.1, 50.6], [36.15, 50.85], [36.3, 51.0]];
export const SOV_ORL: [number, number][] = [[37.0, 52.55], [36.6, 52.75], [36.1, 52.95]];
export const SOV_BEL: [number, number][] = [[36.95, 51.0], [36.75, 50.75], [36.58, 50.6]];
export const SOV_KHA: [number, number][] = [[36.58, 50.6], [36.4, 50.3], [36.25, 50.02]];
export const BLAST_N: [number, number][] = [[36.45, 52.7], [36.6, 52.62]];
export const BLAST_S: [number, number][] = [[36.3, 50.62], [36.55, 50.58]];
