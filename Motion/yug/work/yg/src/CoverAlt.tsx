import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';
import {C, FONT, W, H, CX, CY} from './theme';
import {CITY, LL, MAP_W, project} from './geo';
import {MapLayer} from './MapLayer';

const SH = '0 10px 44px rgba(0,0,0,.95), 0 0 10px rgba(0,0,0,.9)';
const T: React.FC<{sz: number; c?: string; children: React.ReactNode; lh?: number}> = ({sz, c = '#fff', children, lh = 1.04}) => <div style={{fontSize: sz, color: c, lineHeight: lh, letterSpacing: -1}}>{children}</div>;
const Txt: React.FC<{s: React.CSSProperties; children: React.ReactNode}> = ({s, children}) => <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, textShadow: SH, whiteSpace: 'nowrap', ...s}}>{children}</div>;
const Full: React.FC<{src: string; pos?: string; f?: string; tr?: string; o?: string}> = ({src, pos = '50% 50%', f = 'grayscale(1) contrast(1.15)', tr, o}) => <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: f, transform: tr, transformOrigin: o}} />;
const Card: React.FC<{src: string; name: string; c: string; s: React.CSSProperties}> = ({src, name, c, s}) => (
  <div style={{position: 'absolute', top: 70, width: 580, height: 790, background: c, padding: 12, boxSizing: 'border-box', borderRadius: 10, boxShadow: '0 26px 80px rgba(0,0,0,.85)', ...s}}>
    <Img src={staticFile(src)} style={{width: '100%', height: 660, objectFit: 'cover', objectPosition: '50% 20%', display: 'block'}} />
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 74, color: '#fff', textAlign: 'center', lineHeight: '106px', textShadow: '0 3px 10px rgba(0,0,0,.45)'}}>{name}</div>
  </div>
);
// ── весь юг: карта, три удара и четыре города ──
const mapXY = (v: {c: LL; z: number}) => { const [cx, cy] = project(v.c[0], v.c[1]), k = W / MAP_W * v.z; return (ll: LL): [number, number] => { const [x, y] = project(ll[0], ll[1]); return [CX + (x - cx) * k, CY + (y - cy) * k]; }; };
const Arrow: React.FC<{p: [number, number][]; w: number; id: string}> = ({p: [a, b, c], w, id}) => {
  const L = Math.hypot(c[0] - b[0], c[1] - b[1]), u = [(c[0] - b[0]) / L, (c[1] - b[1]) / L], h = w * 1.9, e = [c[0] - u[0] * h * 0.8, c[1] - u[1] * h * 0.8], d = `M${a} Q${b} ${e}`, hd = `${c} ${e[0] - u[1] * h * 0.72},${e[1] + u[0] * h * 0.72} ${e[0] + u[1] * h * 0.72},${e[1] - u[0] * h * 0.72}`;
  return <g style={{filter: 'drop-shadow(0 8px 14px rgba(0,0,0,.6))'}}><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]}><stop offset="0" stopColor="#E8ECF4" stopOpacity={0} /><stop offset="0.35" stopColor="#E8ECF4" /></linearGradient></defs>
    <path d={d} fill="none" stroke={`url(#${id})`} strokeWidth={w} /><polygon points={hd} fill="#E8ECF4" stroke="#E8ECF4" strokeWidth={5} strokeLinejoin="round" /></g>;
};
type Lab = {n: string; at: LL; s?: 'l' | 'r' | 'b'};
const South: React.FC<{view: {c: LL; z: number}; at: number; labs: Lab[]; arr: [LL, LL, LL, number?][]; sz?: number}> = ({view, at, labs, arr, sz = 50}) => {
  const xy = mapXY(view);
  return <>
    <MapLayer cover bare at={at} view={view} />
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>{arr.map((q, i) => <Arrow key={i} id={'ga' + i} p={[xy(q[0]), xy(q[1]), xy(q[2])]} w={q[3] ?? 34} />)}{labs.map((l, i) => { const [x, y] = xy(l.at); return <g key={i}><circle cx={x} cy={y} r={26} fill={C.accent} fillOpacity={0.28} /><circle cx={x} cy={y} r={14} fill={C.accent} stroke="#05080F" strokeWidth={5} /></g>; })}</svg>
    {labs.map((l, i) => { const [x, y] = xy(l.at), d = l.s ?? 'r'; return <div key={i} style={{position: 'absolute', left: x + (d === 'r' ? 28 : d === 'l' ? -28 : 0), top: y + (d === 'b' ? 26 : 0), transform: d === 'r' ? 'translate(0,-50%)' : d === 'l' ? 'translate(-100%,-50%)' : 'translate(-50%,0)', fontFamily: FONT, fontWeight: 900, fontSize: sz, lineHeight: 1.3, padding: '2px 18px', borderRadius: 10, background: 'rgba(5,8,15,.93)', color: '#fff', whiteSpace: 'nowrap'}}>{l.n}</div>; })}
  </>;
};

export const CoverAlt: React.FC<{v: number}> = ({v}) => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat.ttf')})`, {weight: '100 900'});
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {v === 3 && <>
        <Full src="photos/dora.jpg" tr="scale(1.06)" o="60% 60%" />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(120,14,8,.9) 0%, rgba(60,8,8,.55) 34%, rgba(8,12,22,0) 62%)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.55) 0%, rgba(8,12,22,0) 45%)'}} />
        <Txt s={{left: 80, bottom: 70}}><T sz={250} c={C.accent} lh={0.98}>800 ММ</T><T sz={118}>ПО СЕВАСТОПОЛЮ</T></Txt>
      </>}
      {v === 4 && <>
        <MapLayer cover at={731.9} />
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, rgba(6,9,17,.62) 0%, rgba(6,9,17,.86) 60%)'}} />
        <Card src="covers/petrov.jpg" name="ПЕТРОВ" c="#E0453A" s={{left: 64, transform: 'rotate(-2.5deg)'}} />
        <Card src="covers/manstein.jpg" name="МАНШТЕЙН" c="#8FA0BC" s={{right: 64, transform: 'rotate(2.5deg)'}} />
        <Txt s={{left: 0, right: 0, top: 256, textAlign: 'center'}}><T sz={286} c={C.accent} lh={0.95}>250</T><T sz={174} lh={1.02}>ДНЕЙ</T></Txt>
        <Txt s={{left: 0, right: 0, bottom: 40, textAlign: 'center'}}><T sz={112}>БИТВА ЗА СЕВАСТОПОЛЬ</T></Txt>
      </>}
      {v === 5 && <>
        <MapLayer cover at={244.2} />
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.9) 0%, rgba(8,12,22,.72) 34%, rgba(8,12,22,0) 60%)'}} />
        <Txt s={{left: 80, top: 250}}><T sz={250}>ЮГ</T><T sz={176}>СПАС</T><T sz={176} c={C.accent}>МОСКВУ?</T></Txt>
      </>}
      {v === 6 && <>
        <Full src="photos/dam.jpg" pos="50% 60%" />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(5,8,15,.95) 0%, rgba(5,8,15,.7) 26%, rgba(5,8,15,0) 56%)'}} />
        <Txt s={{left: 80, bottom: 66}}><T sz={128}>ОСТАНОВИТЬ</T><T sz={168} c={C.accent}>ЛЮБОЙ ЦЕНОЙ</T></Txt>
      </>}
      {v === 7 && <>
        <Full src="photos/b30.jpg" pos="50% 40%" />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 1500px 560px at 22% 88%, rgba(5,8,15,.94) 0%, rgba(5,8,15,.72) 45%, rgba(5,8,15,0) 100%)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(150,24,14,.45) 0%, rgba(150,24,14,0) 30%)'}} />
        <Txt s={{left: 80, bottom: 60}}><T sz={224} c={C.accent} lh={0.98}>250 ДНЕЙ</T><T sz={150}>ПОД ОГНЁМ</T></Txt>
      </>}
      {v >= 8 && <South view={{c: [v === 9 || v === 12 || v === 13 ? 33.35 : 33.7, 48.0], z: 0.98}} at={253} labs={[{n: 'КИЕВ', at: CITY.kiev}, {n: 'ОДЕССА', at: CITY.odessa}, {n: 'СЕВАСТОПОЛЬ', at: CITY.sevast}, {n: 'РОСТОВ', at: CITY.rostov, s: 'b'}]}
        arr={[[[32.9, 53.6], [34.9, 52.2], [34.0, 50.6]], [[33.4, 48.35], [35.8, 48.2], [38.7, 47.6]], [[33.5, 47.75], [35.3, 46.9], [34.35, 45.4]]]} />}
      {(v === 8 || v === 10) && <>
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.95) 0%, rgba(8,12,22,.84) 36%, rgba(8,12,22,0) 49%)'}} />
        <Txt s={{left: 80, top: 70}}><T sz={146} c={C.accent}>378 ДНЕЙ</T><T sz={106} lh={1.18}>БИТВА ЗА ЮГ</T></Txt>
        <div style={{position: 'absolute', left: 74, bottom: 66, width: 790, height: 560, background: '#EDEBE4', padding: 13, boxSizing: 'border-box', borderRadius: 8, transform: 'rotate(-2deg)', boxShadow: '0 26px 80px rgba(0,0,0,.85)'}}><Img src={staticFile(v === 8 ? 'photos/rostov.jpg' : 'photos/dubno.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: v === 8 ? '20% 60%' : '70% 50%', filter: 'grayscale(1) contrast(1.1)'}} /></div>
      </>}
      {v === 9 && <>
        <div style={{position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 920px 0, 780px 1080px, 0 1080px)'}}><div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1080, overflow: 'hidden'}}><Full src="photos/rostov.jpg" pos="6% 50%" f="grayscale(1) contrast(1.1)" /></div><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,8,15,.94) 0%, rgba(5,8,15,.82) 26%, rgba(5,8,15,0) 48%)'}} /></div>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d="M920,0 L780,1080" stroke={C.accent} strokeWidth={12} /></svg>
        <Txt s={{left: 64, top: 62}}><T sz={138} c={C.accent}>378 ДНЕЙ</T><T sz={104} lh={1.18}>БИТВА ЗА ЮГ</T></Txt>
      </>}
      {v === 11 && <>
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.95) 0%, rgba(8,12,22,.84) 36%, rgba(8,12,22,0) 49%)'}} />
        <Txt s={{left: 78, top: 62}}><T sz={136} c={C.accent}>ЦЕНА ЮГА</T><T sz={146} lh={1.1}>1941–1942</T></Txt>
        <div style={{position: 'absolute', left: 70, bottom: 62, width: 800, height: 576, background: '#EDEBE4', padding: 13, boxSizing: 'border-box', borderRadius: 8, transform: 'rotate(-2deg)', boxShadow: '0 26px 80px rgba(0,0,0,.85)'}}><Img src={staticFile('covers/column.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '8% 50%', filter: 'contrast(1.08)'}} /></div>
      </>}
      {v === 12 && <>
        <div style={{position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 960px 0, 800px 1080px, 0 1080px)'}}><AbsoluteFill style={{background: '#0A0F1B'}} /><div style={{position: 'absolute', left: 0, bottom: 0, width: 1260, height: 760, overflow: 'hidden'}}><Img src={staticFile('covers/column.jpg')} style={{width: 1402, height: 760, objectFit: 'cover', filter: 'contrast(1.08)'}} /></div><div style={{position: 'absolute', left: 0, top: 312, width: 1000, height: 460, background: 'linear-gradient(180deg, #0A0F1B 0%, rgba(10,15,27,.97) 12%, rgba(10,15,27,.8) 34%, rgba(10,15,27,.42) 62%, rgba(10,15,27,.12) 84%, rgba(10,15,27,0) 100%)'}} /></div>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d="M960,0 L800,1080" stroke={C.accent} strokeWidth={12} /></svg>
        <Txt s={{left: 64, top: 62}}><T sz={138} c={C.accent}>ЦЕНА ЮГА</T><T sz={148} lh={1.1}>1941–1942</T></Txt>
      </>}
      {v === 13 && <>
        <div style={{position: 'absolute', inset: 0, clipPath: 'polygon(0 0, 960px 0, 800px 1080px, 0 1080px)'}}><AbsoluteFill style={{background: '#0A0F1B'}} /><Img src={staticFile('covers/march.jpg')} style={{position: 'absolute', left: 0, bottom: -10, width: 1262, height: 827, objectFit: 'cover', filter: 'contrast(1.08)'}} /><div style={{position: 'absolute', left: 0, top: 255, width: 1000, height: 500, background: 'linear-gradient(180deg, #0A0F1B 0%, rgba(10,15,27,.97) 12%, rgba(10,15,27,.8) 34%, rgba(10,15,27,.42) 62%, rgba(10,15,27,.12) 84%, rgba(10,15,27,0) 100%)'}} /></div>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}><path d="M960,0 L800,1080" stroke={C.accent} strokeWidth={12} /></svg>
        <Txt s={{left: 64, top: 62}}><T sz={138} c={C.accent}>ЦЕНА ЮГА</T><T sz={148} lh={1.1}>1941–1942</T></Txt>
      </>}
      {v === 14 && <>
        <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,12,22,.95) 0%, rgba(8,12,22,.84) 36%, rgba(8,12,22,0) 49%)'}} />
        <Txt s={{left: 78, top: 62}}><T sz={136} c={C.accent}>ЦЕНА ЮГА</T><T sz={146} lh={1.1}>1941–1942</T></Txt>
        <div style={{position: 'absolute', left: 62, bottom: 66, width: 820, height: 552, background: '#EDEBE4', padding: 13, boxSizing: 'border-box', borderRadius: 8, transform: 'rotate(-2deg)', boxShadow: '0 26px 80px rgba(0,0,0,.85)'}}><Img src={staticFile('covers/march-hq.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.06) brightness(.98)'}} /></div>
      </>}
    </AbsoluteFill>
  );
};
