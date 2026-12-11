import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {interpolateColors, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {FEATURES, project} from './geo';
import {PATHS, MARKERS, stateKeys} from './data';
import {camAt, S_BASE} from './MapLayer';
import {C, W, H, FONT} from './theme';

const FOV = 30;
function buildGeoms(geom: any): THREE.BufferGeometry[] {
  const polys: number[][][][] = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  return polys.map(rings => {
    const sh = new THREE.Shape(rings[0].map(([x, y]) => new THREE.Vector2(x, -y)));
    rings.slice(1).forEach(r => sh.holes.push(new THREE.Path(r.map(([x, y]) => new THREE.Vector2(x, -y)))));
    const g = new THREE.ExtrudeGeometry(sh, {depth: 1, bevelEnabled: false, curveSegments: 1});
    return g;
  });
}
const GEOMS = FEATURES.map(f => ({id: f.id, geoms: buildGeoms(f.geom)}));
const OUTLINES: THREE.BufferGeometry[] = FEATURES.flatMap(f => (f.geom.type === 'Polygon' ? [f.geom.coordinates] : f.geom.coordinates).map((rings: number[][][]) =>
  new THREE.BufferGeometry().setFromPoints(rings[0].map(([x, y]) => new THREE.Vector3(x, -y, 0)))));
const keysCache: Record<string, [number, string][]> = {};
const colorOf = (id: string, t: number) => { const k = (keysCache[id] ||= stateKeys(id)); return interpolateColors(t, k.map(x => x[0]), k.map(x => x[1])); };
const ease = Easing.bezier(0.45, 0, 0.15, 1);

export function makeCamera(t: number) {
  const cam = camAt(t);
  const s = S_BASE * cam.z;
  const cm = new THREE.PerspectiveCamera(FOV, W / H, 1, 5000);
  const d = (W / s) / ((W / H) * 2 * Math.tan((FOV / 2) * Math.PI / 180));
  const tilt = cam.tilt * Math.PI / 180;
  const tgt = new THREE.Vector3(cam.cx, -cam.cy - 60 / s, 0);
  cm.position.set(tgt.x, tgt.y - d * Math.sin(tilt), d * Math.cos(tilt));
  cm.up.set(0, 1, 0);
  cm.lookAt(tgt);
  cm.updateMatrixWorld(); cm.updateProjectionMatrix();
  return {cm, s, cam, depth: cam.ext * 1.3 / s};
}
export const to3D = (lon: number, lat: number, z = 0) => { const [x, y] = project(lon, lat); return new THREE.Vector3(x, -y, z); };
export function screenOf(cm: THREE.PerspectiveCamera, v: THREE.Vector3) { const p = v.clone().project(cm); return {x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H}; }

function pathPoints(pts: [number, number][], p: number, z: number) {
  const P = pts.map(q => to3D(q[0], q[1], z));
  const L = P.slice(1).map((q, i) => q.distanceTo(P[i]));
  const tot = L.reduce((a, c) => a + c, 0);
  let want = tot * p; const out = [P[0].clone()]; let ang = 0;
  for (let i = 0; i < L.length; i++) {
    const f = Math.min(1, want / L[i]);
    const q = P[i].clone().lerp(P[i + 1], f); out.push(q); ang = Math.atan2(P[i + 1].y - P[i].y, P[i + 1].x - P[i].x);
    want -= L[i]; if (want <= 0) break;
  }
  return {out, ang};
}
const PathMesh: React.FC<{pts: THREE.Vector3[]; ang: number; color: string; w: number; arrow?: boolean; opacity: number}> = ({pts, ang, color, w, arrow, opacity}) => {
  const geo = useMemo(() => { if (pts.length < 2) return null; const c = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2); return new THREE.TubeGeometry(c, Math.max(8, pts.length * 6), w / 2, 8, false); }, [pts, w]);
  useEffect(() => () => geo?.dispose(), [geo]);
  if (!geo) return null;
  const end = pts[pts.length - 1];
  return (<group>
    <mesh geometry={geo}><meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} /></mesh>
    {arrow && <mesh position={end} rotation={[0, 0, ang - Math.PI / 2]}><coneGeometry args={[w * 1.8, w * 4, 16]} /><meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} /></mesh>}
  </group>);
};

const CamSync: React.FC<{cm: THREE.PerspectiveCamera}> = ({cm}) => {
  const camera = useThree(st => st.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.copy(cm.position); camera.quaternion.copy(cm.quaternion); camera.up.copy(cm.up);
    camera.fov = cm.fov; camera.aspect = cm.aspect; camera.near = cm.near; camera.far = cm.far;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  });
  return null;
};
export const Map3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const {cm, s, depth, cam} = useMemo(() => makeCamera(t), [t]);
  const fade = interpolate(cam.tilt, [0.5, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const labels: {x: number; y: number; text: string; color: string; a: number}[] = [];
  const zTop = depth + 0.6;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, opacity: fade}}>
        <ThreeCanvas width={W} height={H} camera={{fov: FOV, near: 1, far: 5000, position: [0, 0, 1000]}} gl={{antialias: true, alpha: true}} style={{background: 'transparent'}}>
          <CamSync cm={cm} />
          <ambientLight intensity={1.05} />
          <directionalLight position={[-300, -500, 800]} intensity={1.6} />
          {GEOMS.map(st => {
            const col = colorOf(st.id, t);
            return (
              <group key={st.id} scale={[1, 1, Math.max(0.001, depth)]}>
                {st.geoms.map((g, i) => (
                  <mesh key={i} geometry={g}>
                    <meshStandardMaterial attach="material-0" color={col} toneMapped={false} roughness={0.9} />
                    <meshStandardMaterial attach="material-1" color={new THREE.Color(col).multiplyScalar(0.45)} toneMapped={false} roughness={1} />
                  </mesh>
                ))}
              </group>
            );
          })}
          {OUTLINES.map((g, i) => <lineLoop key={'o' + i} geometry={g} position={[0, 0, depth + 0.3]}><lineBasicMaterial color={C.bg} transparent opacity={0.9} toneMapped={false} /></lineLoop>)}
          {PATHS.map((p, i) => {
            if (t < p.from || t > p.to + 0.6) return null;
            const pr = Math.min(1, (t - p.from) / p.dur), o = interpolate(t, [p.to, p.to + 0.6], [1, 0], {extrapolateLeft: 'clamp'});
            const {out, ang} = pathPoints(p.pts, ease(pr), zTop + 1);
            return <PathMesh key={i} pts={out} ang={ang} color={p.color} w={(p.w || 5) * 1.5 / s} arrow={p.arrow} opacity={o} />;
          })}
          {PATHS.filter(p => p.fire && t > p.from && t < p.to + 2).map((p, i) => {
            const pr = ease(Math.min(1, (t - p.from) / p.dur)); const n = Math.floor(pr * 16);
            return (<group key={'f' + i}>{Array.from({length: n}).map((_, k) => {
              const q = pathPoints(p.pts, k / 16, zTop + 2).out; const pos = q[q.length - 1];
              const fl = 0.75 + 0.25 * Math.sin(t * 11 + k * 2.1); const rise = 3 + 3 * Math.abs(Math.sin(t * 5 + k));
              const fade = Math.min(1, (p.to + 2 - t) / 1.5);
              return (<group key={k} position={[pos.x + (k % 3 - 1) * 4 / s, pos.y + ((k + 1) % 3 - 1) * 4 / s, pos.z]}>
                <mesh position={[0, 0, rise / s]}><sphereGeometry args={[7 * fl / s, 12, 12]} /><meshBasicMaterial color="#FF6A1A" transparent opacity={0.85 * fade} toneMapped={false} /></mesh>
                <mesh position={[0, 0, (rise + 2) / s]}><sphereGeometry args={[3.6 * fl / s, 10, 10]} /><meshBasicMaterial color="#FFE08A" transparent opacity={fade} toneMapped={false} /></mesh>
              </group>);
            })}</group>);
          })}
          {MARKERS.map((m, i) => {
            if (t < m.from || t > m.to) return null;
            const a = Math.min(1, (t - m.from) / 0.4) * Math.min(1, (m.to - t) / 0.4);
            const pos = to3D(m.at[0], m.at[1], zTop + 1);
            const pulse = ((t - m.from) * 1.2) % 1;
            labels.push({...screenOf(cm, pos.clone().add(new THREE.Vector3(0, 0, 0))), text: m.label, color: m.color || '#fff', a});
            return (<group key={i} position={pos}>
              <mesh><sphereGeometry args={[7 / s, 16, 16]} /><meshBasicMaterial color={m.color || '#fff'} transparent opacity={a} toneMapped={false} /></mesh>
              <mesh><ringGeometry args={[(10 + pulse * 40) / s, (13 + pulse * 40) / s, 40]} /><meshBasicMaterial color={m.color || '#fff'} transparent opacity={a * (1 - pulse)} toneMapped={false} side={THREE.DoubleSide} /></mesh>
            </group>);
          })}
        </ThreeCanvas>
      </div>
      {/* подписи к маркерам — HTML поверх 3D (позиция из той же камеры) */}
      {fade > 0.5 && labels.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: l.x, top: l.y - 52, transform: 'translateX(-50%)', opacity: l.a, background: 'rgba(0,0,0,.78)', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 24, padding: '4px 12px', borderRadius: 8, whiteSpace: 'nowrap'}}>{l.text}</div>
      ))}
    </>
  );
};
export const svgOpacity = (tilt: number) => 1 - interpolate(tilt, [0.5, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
