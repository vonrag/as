import {geoPath, geoMercator} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';

export const MAP_W = 975, MAP_H = 1000;
export const proj = geoMercator().scale(3000).center([67, 34]).translate([MAP_W / 2, MAP_H / 2]);
export const project = (lon: number, lat: number): [number, number] => (proj([lon, lat]) as [number, number]) || [0, 0];

const gen = geoPath(proj);
const KEEP: Record<string, string> = {
  '004': 'af', '586': 'pk', '364': 'ir', '795': 'tm', '860': 'uz', '762': 'tj', '417': 'kg', '156': 'cn', '356': 'in', '398': 'kz', '512': 'om', '784': 'ae', '368': 'iq', '682': 'sa',
};
const all = (feature(world as any, (world as any).objects.countries) as any).features;
export const COUNTRIES: {id: string; d: string}[] = all
  .filter((f: any) => KEEP[String(f.id).padStart(3, '0')])
  .map((f: any) => ({id: KEEP[String(f.id).padStart(3, '0')], d: gen(f) as string}));

export const CITY: Record<string, [number, number]> = {
  termez: [67.28, 37.22], kabul: [69.17, 34.53], herat: [62.2, 34.34], kandahar: [65.71, 31.61], panjshir: [69.75, 35.3],
  jalalabad: [70.45, 34.43], khost: [69.92, 33.34], peshawar: [71.58, 34.01], islamabad: [73.05, 33.68], hairatan: [67.8, 36.7],
};
// колонны ввода: Термез → Кабул (через Саланг) и Кушка → Герат → Кандагар
export const INVADE_N: [number, number][] = [[67.28, 37.22], [67.9, 36.2], [68.7, 35.4], [69.17, 34.53]];
export const INVADE_W: [number, number][] = [[62.3, 35.3], [62.2, 34.34], [63.8, 32.8], [65.71, 31.61]];
// девять заходов в Панджшер: из Кабула на северо-восток и обратно
export const PANJ: [number, number][] = [[69.17, 34.9], [69.55, 35.15], [69.9, 35.4]];
// помощь из Пакистана
export const AID_1: [number, number][] = [[73.05, 33.68], [71.58, 34.01], [70.4, 34.2]];
export const AID_2: [number, number][] = [[67.0, 30.2], [66.2, 31.2], [65.0, 31.6]];
export const REFUGEE_PK: [number, number][] = [[70.0, 34.4], [71.6, 33.8], [73.0, 33.0]];
export const REFUGEE_IR: [number, number][] = [[62.5, 33.5], [60.6, 33.8], [59.0, 34.2]];
export const WITHDRAW_N: [number, number][] = [[69.17, 34.53], [68.4, 35.4], [67.28, 37.22]];
