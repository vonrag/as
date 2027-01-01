// Движок объёмной сцены: WebGL2, один кадр = функция времени
import {LUT_FS, SKY_VS, SKY_FS, LAND_VS, GEO_FS, LAND_FS, BOX_VS, BOX_FS, SNOW_VS, SNOW_FS, FIRE_VS, FIRE_FS, RLAND_VS, RLAND_FS, RBOX_FS} from './shaders';
import {GB, HGT, LAYERS, View} from './view';
import {CX, CY, LOOK} from '../theme';
const REL = LOOK === 'relief';
import type {Sky} from './sky';

export type Boxes = {n: number; d: Float32Array};   // по 15 чисел: место+вид, размер+зерно, цвет+окна, курс, тангаж, свечение
export const BOXF = 15;
export type Scene = {view: View; sky: Sky; mask: HTMLCanvasElement | null; decal: HTMLCanvasElement | null; boxes: Boxes; trees: Boxes; fires: Float32Array; lights: number[]; tint: number; front: number; maskOn: boolean};
const GX = 170, GYN = 290;
const img = (u: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('нет файла ' + u)); i.src = u; });
export class Engine {
  gl: WebGL2RenderingContext; pr: Record<string, {p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>}> = {}; tx: Record<string, WebGLTexture> = {}; vGrid!: WebGLVertexArrayObject; nGrid = 0; vBox!: WebGLVertexArrayObject; bInst!: WebGLBuffer; vTree!: WebGLVertexArrayObject; nTree = 0; vFire!: WebGLVertexArrayObject; bFire!: WebGLBuffer; vNone!: WebGLVertexArrayObject; fbLut!: WebGLFramebuffer; fbG!: WebGLFramebuffer; ready = false; prof?: (k: string) => void;
  constructor(public cv: HTMLCanvasElement) {
    const gl = cv.getContext('webgl2', {antialias: true, alpha: false, preserveDrawingBuffer: true, premultipliedAlpha: true, powerPreference: 'high-performance'}); if (!gl) throw new Error('нет WebGL2'); this.gl = gl; if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('нет плавающих буферов');
    const P: [string, string, string][] = REL ? [['geo', RLAND_VS, GEO_FS], ['land', SKY_VS, RLAND_FS], ['box', BOX_VS, RBOX_FS]] : [['lut', SKY_VS, LUT_FS], ['sky', SKY_VS, SKY_FS], ['geo', LAND_VS, GEO_FS], ['land', SKY_VS, LAND_FS], ['box', BOX_VS, BOX_FS], ['snow', SNOW_VS, SNOW_FS], ['fire', FIRE_VS, FIRE_FS]];
    P.forEach(([k, v, f]) => this.pr[k] = this.prog(k, v, f)); this.geom();
  }
  prog(k: string, v: string, f: string) {
    const gl = this.gl, p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as [number, string][]) { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(k + ' ' + (t === gl.VERTEX_SHADER ? 'VS' : 'FS') + ': ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(k + ' link: ' + gl.getProgramInfoLog(p));
    const u: Record<string, WebGLUniformLocation | null> = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i)!, nm = a.name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, a.name); } return {p, u};
  }
  geom() {
    const gl = this.gl, ix = new Uint32Array((GX - 1) * (GYN - 1) * 6); let o = 0; for (let j = GYN - 2; j >= 0; j--) for (let i = 0; i < GX - 1; i++) { const a = j * GX + i; ix.set([a, a + GX, a + 1, a + 1, a + GX, a + GX + 1], o); o += 6; } this.nGrid = o;
    this.vNone = gl.createVertexArray()!; this.vGrid = gl.createVertexArray()!; gl.bindVertexArray(this.vGrid); const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    const V: number[] = []; const face = (n: number[], u: number[], w: number[]) => { const q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (const [a, c] of q) V.push(...[0, 1, 2].map(k => (n[k] + u[k] * a + w[k] * c) * 0.5), ...n); };
    face([1, 0, 0], [0, 1, 0], [0, 0, 1]); face([-1, 0, 0], [0, -1, 0], [0, 0, 1]); face([0, 1, 0], [-1, 0, 0], [0, 0, 1]); face([0, -1, 0], [1, 0, 0], [0, 0, 1]); face([0, 0, 1], [1, 0, 0], [0, 1, 0]);
    this.vBox = gl.createVertexArray()!; gl.bindVertexArray(this.vBox); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); [0, 1].forEach(k => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 24, k * 12); });
    this.bInst = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.bInst); [[2, 4, 0], [3, 4, 16], [4, 4, 32], [5, 3, 48]].forEach(([l, n, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, BOXF * 4, off); gl.vertexAttribDivisor(l, 1); });
    // дерево: два яруса восьмигранных конусов
    const T: number[] = [], N = 8; for (const [z0, z1, r0, r1] of [[0.05, 0.52, 0.5, 0.13], [0.36, 0.80, 0.39, 0.08], [0.64, 1, 0.27, 0]]) for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, p = (an: number, r: number, z: number) => [Math.cos(an) * r, Math.sin(an) * r, z], n = (an: number) => { const q = [Math.cos(an), Math.sin(an), 0.62], l = Math.hypot(q[0], q[1], q[2]); return q.map(x => x / l); }; const A = [...p(a, r0, z0), ...n(a)], B2 = [...p(b, r0, z0), ...n(b)], C1 = [...p(b, r1, z1), ...n(b)], D = [...p(a, r1, z1), ...n(a)]; T.push(...A, ...B2, ...C1, ...A, ...C1, ...D); }
    this.nTree = T.length / 6; this.vTree = gl.createVertexArray()!; gl.bindVertexArray(this.vTree); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(T), gl.STATIC_DRAW); [0, 1].forEach(k => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 24, k * 12); }); gl.bindBuffer(gl.ARRAY_BUFFER, this.bInst); [[2, 4, 0], [3, 4, 16], [4, 4, 32], [5, 3, 48]].forEach(([l, n, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, BOXF * 4, off); gl.vertexAttribDivisor(l, 1); });
    this.vFire = gl.createVertexArray()!; gl.bindVertexArray(this.vFire); this.bFire = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.bFire); [[2, 4, 0], [3, 4, 16]].forEach(([l, n, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 32, off); gl.vertexAttribDivisor(l, 1); });
    gl.bindVertexArray(null); this.fbLut = gl.createFramebuffer()!;
  }
  async load(url: (f: string) => string) {
    const gl = this.gl; gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const T = (k: string, i: TexImageSource, rep: boolean, srgb = false, near = false) => { const x = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR_MIPMAP_LINEAR); const m = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, m); this.tx[k] = x; };
    await Promise.all([
      ...LAYERS.map(async k => { const [h, w] = await Promise.all([img(url(`gl/h_${k}.png`)), img(url(`gl/w_${k}.png`))]); T('w_' + k, w, false, false, true); this.height(k, h); }),
      ...(REL ? [] : ['m_steppe', 'm_rock', 'm_snow']).map(async k => T(k, await img(url(`gl/${k}.png`)), true, true)), ...(REL ? ['noise'] : ['m_ice', 'noise']).map(async k => T(k, await img(url(`gl/${k}.png`)), true, false, k === 'noise')),
    ]);
    const lut = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, lut); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 96, 40, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); this.par(gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); this.tx.lut = lut; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbLut); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, lut, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // буфер геометрии: координаты точки и наклон
    const w = this.cv.width, h = this.cv.height; this.fbG = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbG); [['g0', gl.RGBA32F, gl.COLOR_ATTACHMENT0], ['g1', gl.RGBA16F, gl.COLOR_ATTACHMENT1]].forEach(([k, f, a]) => { const x = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, f as number, w, h); this.par(gl.NEAREST); this.tx[k as string] = x; gl.framebufferTexture2D(gl.FRAMEBUFFER, a as number, gl.TEXTURE_2D, x, 0); });
    const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('буфер геометрии не собран'); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    for (const k of ['mask', 'decal']) { this.tx[k] = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.tx[k]); this.par(gl.LINEAR); } this.ready = true;
  }
  par(f: number) { const gl = this.gl; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  height(k: (typeof LAYERS)[number], im: HTMLImageElement) {
    const gl = this.gl, w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', {willReadFrequently: true})!; x.drawImage(im, 0, 0); const p = x.getImageData(0, 0, w, h).data, q = GB[k].q, d = new Float32Array(w * h); for (let i = 0; i < d.length; i++) d[i] = (p[i * 4] * 256 + p[i * 4 + 1]) / q - 200; HGT[k] = {w, h, d};
    const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); let lv = 0, a = d, W = w, H = h; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    for (;;) { gl.texImage2D(gl.TEXTURE_2D, lv, gl.R16F, W, H, 0, gl.RED, gl.FLOAT, a); if (W === 1 && H === 1) break; const W2 = Math.max(1, W >> 1), H2 = Math.max(1, H >> 1), b = new Float32Array(W2 * H2); for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const i1 = Math.min(W - 1, i * 2 + 1), j1 = Math.min(H - 1, j * 2 + 1); b[j * W2 + i] = (a[j * 2 * W + i * 2] + a[j * 2 * W + i1] + a[j1 * W + i * 2] + a[j1 * W + i1]) / 4; } a = b; W = W2; H = H2; lv++; }
    this.par(gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); this.tx['h_' + k] = t;
  }
  use(k: string, S: Scene) {
    const {gl} = this, {p, u} = this.pr[k], v = S.view, y = S.sky; gl.useProgram(p); const f = (n: string, ...a: number[]) => { const l = u[n]; if (l) (gl as any)['uniform' + a.length + 'f'](l, ...a); }; let un = 0; const t = (n: string, k2: string) => { const l = u[n]; if (!l) return; gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, this.tx[k2]); gl.uniform1i(l, un++); };
    const k0 = Math.floor(Math.log2(v.s / 420)) - 5; f('uT', v.t); f('uS', v.s); f('uP', v.P); f('uHk', v.hk); f('uK0', k0); f('uFog', y.fog); f('uNight', y.night); f('uMist', y.mist); f('uExpo', y.expo); f('uHaze', y.haze);
    f('uCam', -v.P * v.st * v.ys, -v.P * v.st * v.yc, v.P * v.ct); f('uSun', ...y.sun); f('uSunL', ...y.sunL); f('uSunC', ...y.sunC); f('uAmb', ...y.amb); f('uTilt', v.ct, v.st); f('uYaw', v.yc, v.ys); f('uC', CX, CY);
    LAYERS.forEach((l, i) => { const b = GB[l]; f('uB' + i, (v.cx - b.x) / b.w, (v.cy - b.y) / b.h, 1 / b.w, 1 / b.h); t('uH' + i, 'h_' + l); t('uW' + i, 'w_' + l); }); f('uBw', v.bw[0], v.bw[1], v.bw[2], v.bw[3]); f('uBr', ...(LAYERS.map(l => GB[l].W / GB[l].w)));
    if (u.uNo) { const a = new Float32Array(28), fr = (q: number) => q - Math.floor(q); for (let i = 0; i < 14; i++) { const F = Math.pow(2, k0 + i); a[i * 2] = fr(v.cx * F); a[i * 2 + 1] = fr(v.cy * F); } gl.uniform2fv(u.uNo, a); }
    if (u.uFl) { gl.uniform4fv(u.uFl, new Float32Array(24).map((_, i) => S.lights[i] ?? 0)); gl.uniform1i(u.uFn, Math.min(6, S.lights.length / 4)); }
    t('uSky', 'lut'); t('uNoise', 'noise'); t('uMask', 'mask'); t('uDecal', 'decal'); t('uSteppe', 'm_steppe'); t('uRock', 'm_rock'); t('uSnowT', 'm_snow'); t('uIceT', 'm_ice'); t('uG0', 'g0'); t('uG1', 'g1');
    f('uGrid', GX, GYN); f('uEx', v.x0, v.y0, v.x1, v.y1); f('uSnow', y.snow); f('uIce', y.ice); f('uTint', S.tint); f('uGreen', y.green); f('uFrontK', S.front); f('uPx', this.cv.width / 1080);
    f('uAmt', y.fall); f('uWind', 70, -34, -150); f('uBox', 2100, 2500, 900);
  }
  up(k: string, c: HTMLCanvasElement | null, pre: boolean) { const {gl} = this; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tx[k]); if (!c) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return; } gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  draw(S: Scene) {
    const {gl, cv} = this; this.up('mask', S.mask, false); this.up('decal', S.decal, true); this.prof?.('upload');
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); if (!REL) { gl.bindVertexArray(this.vNone); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbLut); gl.viewport(0, 0, 96, 40); this.use('lut', S); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearDepth(1); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbG); gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clear(gl.DEPTH_BUFFER_BIT); this.use('geo', S); gl.bindVertexArray(this.vGrid); gl.drawElements(gl.TRIANGLES, this.nGrid, gl.UNSIGNED_INT, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.prof?.('geo');
    gl.clearColor(0.043, 0.071, 0.125, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.use('land', S); gl.bindVertexArray(this.vNone); gl.drawArrays(gl.TRIANGLES, 0, 3); this.prof?.('land');
    if (S.boxes.n) { this.use('box', S); gl.bindVertexArray(this.vBox); gl.bindBuffer(gl.ARRAY_BUFFER, this.bInst); gl.bufferData(gl.ARRAY_BUFFER, S.boxes.d.subarray(0, S.boxes.n * BOXF), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, S.boxes.n); }
    if (REL) { gl.bindVertexArray(null); gl.finish(); return; }
    this.prof?.('gboxes'); if (S.trees.n) { this.use('box', S); gl.bindVertexArray(this.vTree); gl.bindBuffer(gl.ARRAY_BUFFER, this.bInst); gl.bufferData(gl.ARRAY_BUFFER, S.trees.d.subarray(0, S.trees.n * BOXF), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLES, 0, this.nTree, S.trees.n); }
    this.prof?.('gtrees');
    if (S.view.hz > -60) { this.use('sky', S); gl.bindVertexArray(this.vNone); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    this.prof?.('sky'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (S.fires.length) { this.use('fire', S); gl.bindVertexArray(this.vFire); gl.bindBuffer(gl.ARRAY_BUFFER, this.bFire); gl.bufferData(gl.ARRAY_BUFFER, S.fires, gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.POINTS, 0, 140, S.fires.length / 8); }
    this.prof?.('gfire'); if (S.sky.fall > 0.02) { this.use('snow', S); gl.bindVertexArray(this.vNone); gl.drawArrays(gl.POINTS, 0, 5200); }
    this.prof?.('snow'); gl.depthMask(true); gl.bindVertexArray(null); gl.finish();
  }
}
