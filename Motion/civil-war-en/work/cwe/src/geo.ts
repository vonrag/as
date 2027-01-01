import {geoPath, geoAlbersUsa} from 'd3-geo';
import {feature} from 'topojson-client';
import statesTopo from 'us-atlas/states-albers-10m.json';

export const MAP_W = 975, MAP_H = 610;
const proj = geoAlbersUsa().scale(1300).translate([487.5, 305]);
export const project = (lon: number, lat: number): [number, number] => (proj([lon, lat]) as [number, number]) || [0, 0];
const gen = geoPath();
const SKIP = new Set(['02', '15', '72', '78']);
export const STATES: {id: string; d: string}[] = (feature(statesTopo as any, (statesTopo as any).objects.states) as any).features
  .filter((f: any) => !SKIP.has(String(f.id).padStart(2, '0')))
  .map((f: any) => ({id: String(f.id).padStart(2, '0'), d: gen(f) as string}));

// 11 штатов Конфедерации: SC MS FL AL GA LA TX VA AR NC TN
export const CONF = ['45', '28', '12', '01', '13', '22', '48', '51', '05', '37', '47'];
export const UNION = ['23', '33', '50', '25', '44', '09', '36', '34', '42', '39', '18', '17', '26', '55', '27', '19', '20', '06', '41', '32', '54', '10', '24', '21', '29'];

export const CITY: Record<string, [number, number]> = {
  washington: [-77.04, 38.9], richmond: [-77.43, 37.54], sumter: [-79.87, 32.75],
  henry: [-88.0, 36.5], donelson: [-87.85, 36.48], gettysburg: [-77.23, 39.83], vicksburg: [-90.88, 32.35],
  atlanta: [-84.39, 33.75], savannah: [-81.1, 32.08], appomattox: [-78.8, 37.38],
};
export const BLOCKADE: [number, number][] = [
  [-76.1, 36.7], [-75.2, 35.2], [-77.6, 33.6], [-79.6, 32.4], [-80.6, 31.2], [-80.9, 29.5], [-80.2, 27.5], [-79.7, 25.6], [-80.8, 24.5],
  [-83.3, 25.3], [-84.2, 27.5], [-85.5, 29.2], [-87.5, 29.9], [-89.0, 29.2], [-91.5, 28.7], [-94.0, 29.0], [-95.2, 28.7],
];
export const MISSISSIPPI: [number, number][] = [[-89.2, 37.0], [-89.9, 35.2], [-90.9, 33.5], [-90.9, 32.35], [-91.4, 31.0], [-90.4, 29.9]];
export const MARCH: [number, number][] = [[-84.39, 33.75], [-83.5, 33.3], [-82.6, 33.0], [-81.8, 32.5], [-81.1, 32.08]];
export const LEE_NORTH: [number, number][] = [[-77.43, 37.54], [-78.0, 38.3], [-77.8, 39.1], [-77.23, 39.83]];
export const LEE_WINS: [number, number][] = [[-77.43, 37.54], [-77.5, 38.4], [-77.5, 38.81]];
export const GRANT_W: [number, number][] = [[-87.0, 37.1], [-87.9, 36.55], [-88.0, 36.5]];
export const GRANT_V: [number, number][] = [[-88.0, 36.5], [-89.0, 35.0], [-90.0, 33.5], [-90.88, 32.35]];
export const GRANT_VA: [number, number][] = [[-77.04, 38.9], [-77.5, 38.2], [-77.4, 37.7], [-77.43, 37.54]];
export const APPOMATTOX: [number, number][] = [[-77.43, 37.54], [-78.0, 37.45], [-78.8, 37.38]];
