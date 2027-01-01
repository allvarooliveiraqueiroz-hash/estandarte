// TERRENO: relevo, chão (texturas misturadas), grama viva, água e céu. Quer mudar o clima ou a cor de uma região? Mexa em CLIMA.
import * as THREE from 'three';
import { REGIOES } from './dados.js';
import { tex } from './herois.js';
import { tempo } from './malha.js';

export const LADO = 700, G = 280, PASSO = LADO / G, AGUA = -.55; const R = Object.fromEntries(REGIOES.map(r => [r.id, r]));
// ---------- ruído ----------
const hs = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const ruido = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (hs(a, b) * (1 - u) + hs(a + 1, b) * u) * (1 - v) + (hs(a, b + 1) * (1 - u) + hs(a + 1, b + 1) * u) * v; };
const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += ruido(x, y) * a; x = x * 2.03 + 17; y = y * 2.03 + 31; a *= .5; } return s; };
const li = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mx = (a, b, t) => a + (b - a) * t;
// ---------- estradas ----------
export const ESTRADAS = [[[0, 200], [4, 168], [-6, 135], [0, 105], [6, 62], [-4, 20], [0, -20], [3, -60], [0, -100], [0, -146]], [[0, 105], [-50, 96], [-95, 116], [-140, 112], [-176, 124]], [[0, 105], [52, 98], [95, 112], [135, 104], [172, 110]], [[3, -60], [-50, -52], [-100, -66], [-150, -50], [-196, -50]], [[3, -60], [52, -66], [100, -50], [145, -62], [190, -58]], [[-190, -45], [-176, -90], [-198, -130], [-188, -170], [-205, -200]]];
const seg = ESTRADAS.flatMap(e => e.slice(1).map((p, i) => [...e[i], ...p]));
export function naEstrada(x, z) { let d = 1e9; for (const [a, b, c, e] of seg) { const u = c - a, v = e - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))), p = x - a - u * t, q = z - b - v * t; d = Math.min(d, p * p + q * q); } return Math.sqrt(d); }
// ---------- altura ----------
const dR = (id, x, z) => Math.hypot(x - R[id].x, z - R[id].z), dist = (x, z, a, b) => Math.hypot(x - a, z - b);
function bruta(x, z) {
  let h = 2 + (fbm(x * .011 + 5, z * .011 + 9) - .47) * 17 + (fbm(x * .05, z * .05, 3) - .45) * 2.2;
  const br = 1 - li(48, 78, dR('brejo', x, z)); h = mx(h, -.75 + (fbm(x * .06 + 40, z * .06, 3) - .42) * 6, br);
  const pe = 1 - li(50, 82, dR('pedreira', x, z)); if (pe) { const t = h + 3 + (fbm(x * .02 + 9, z * .02) - .45) * 16, q = Math.floor(t / 2.6), f = t / 2.6 - q; h = mx(h, (q + li(.72, 1, f)) * 2.6, pe); }
  const cu = 1 - li(20, 96, dR('cume', x, z)); h += cu * 17 + cu * (fbm(x * .035, z * .035 + 70) - .45) * 8;
  const e = naEstrada(x, z); if (e < 14) { const s = 2 + (fbm(x * .011 + 5, z * .011 + 9, 2) - .4) * 13 + cu * 17 + pe * 3; h = mx(Math.max(mx(s, h, .35), .25), h, li(3, 14, e)); }
  if (br && e < 7) h = Math.max(h, mx(.5, h, li(3.5, 7, e)));
  { const d = 1 - li(54, 80, dR('disputa', x, z)); if (d > 0 && h < 1) h = mx(h, 1 - (1 - h) * .22, d); } // campo de guerra sem poças
  const plano = (a, b, r1, r2, y) => { h = mx(y, h, li(r1, r2, dist(x, z, a, b))); }; for (const g of REGIOES) if (g.chefe) plano(g.cx, g.cz, 19, 34, g.id === 'cume' ? 20 : g.id === 'brejo' ? .35 : g.id === 'pedreira' ? 7 : 3.5);
  plano(0, 200, 48, 66, 2); const q = Math.max(Math.abs(x), Math.abs(z + 212)); h = mx(7, h, li(44, 66, q)); if (Math.abs(x) < 8 && z > -170 && z < -140) h = mx(h, mx(7, 4, li(-170, -146, z)), 1 - li(5, 8, Math.abs(x)));
  const b = Math.max(Math.abs(x), -z); h += li(262, 330, b) * (34 + fbm(x * .03, z * .03) * 26); if (z > 200) h += li(262, 330, Math.abs(x)) * 6; h = mx(h, -7, li(243, 278, z)); return h;
}
export const H = new Float32Array((G + 1) * (G + 1)); for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) H[j * (G + 1) + i] = bruta(i * PASSO - LADO / 2, j * PASSO - LADO / 2);
export function alt(x, z) { if (x > 600) return 0; const u = Math.min(G - .001, Math.max(0, (x + LADO / 2) / PASSO)), v = Math.min(G - .001, Math.max(0, (z + LADO / 2) / PASSO)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * (G + 1) + i, A = H[k], B = H[k + 1], C = H[k + G + 1], E = H[k + G + 2]; return a + b < 1 ? A + (B - A) * a + (C - A) * b : E + (C - E) * (1 - a) + (B - E) * (1 - b); }
export const inclina = (x, z) => Math.hypot(alt(x + 1.5, z) - alt(x - 1.5, z), alt(x, z + 1.5) - alt(x, z - 1.5)) / 3;

// ---------- clima por região ---------- ceu (alto, horizonte), nevoa, sol (cor, força), sombra, neblina (perto, longe)
const C = c => new THREE.Color(c), cl = (alto, hor, sol, fs, amb, fa, p, l) => ({ alto: C(alto), hor: C(hor), sol: C(sol), fs, amb: C(amb), fa, p, l });
export const CLIMA = {
  porto: cl('#2f6fc4', '#cfe0ea', '#ffe6bd', 3.1, '#9fc0e8', 1, 70, 330), trigal: cl('#3a7ac8', '#f0dcb4', '#ffdfa0', 3.3, '#b0c4dc', 1, 70, 330), bosque: cl('#3c7f9a', '#b9d6b4', '#ffeeb8', 2.7, '#8fbf9c', .95, 35, 220),
  ossario: cl('#4a5a7c', '#aeb4c6', '#dfe2f4', 2.1, '#8c94b8', 1, 28, 200), pedreira: cl('#4a7ab0', '#f0c49a', '#ffcf94', 3.2, '#c8a890', .95, 60, 300), brejo: cl('#4b4a7a', '#a596b8', '#f4dcf0', 2.2, '#9a8cb8', 1.1, 20, 170),
  disputa: cl('#5a6a90', '#dcb49c', '#ffdcb8', 2.9, '#a89aa8', .95, 50, 260), forte: cl('#4a6aa0', '#d8d0d8', '#ffe4c4', 2.9, '#a0aac8', 1, 60, 300), cume: cl('#3a2a34', '#a8644a', '#ffd0b0', 3.2, '#b09088', 1.45, 35, 230), arena: cl('#3a6ab0', '#e8c8a0', '#ffe0a8', 3.2, '#b0b8d0', 1, 60, 170), cripta: cl('#05080c', '#0c1a1e', '#a8fff0', 1.25, '#6ab0b8', 1.15, 14, 62), campo: cl('#357ac4', '#dce4dc', '#ffe8bc', 3.1, '#a8c4dc', 1, 70, 320),
};
// lugares fora do mapa (a leste, x > 600): arena e cripta
export const FORA = { arena: { id: 'arena', nome: 'Arena de Porto Vigia', nv: 'Duelo 1 contra 1', x: 800, z: 0, r: 60 }, cripta: { id: 'cripta', nome: 'Cripta dos Sinos', nv: 'Masmorra', x: 1000, z: 0, r: 90 } };
export function regiaoEm(x, z) { if (x > 600) return x > 900 ? FORA.cripta : FORA.arena; let m = null, d = 1e9; for (const r of REGIOES) { const k = Math.hypot(x - r.x, z - r.z) / r.r; if (k < 1.12 && k < d) { d = k; m = r; } } return m; }

// ---------- pintura do chão ---------- camadas: 0 grama 1 mata 2 palha 3 calçada 4 rocha 5 rocha rubra 6 terra 7 lava
const N = (G + 1) * (G + 1), W1 = new Float32Array(N * 4), W2 = new Float32Array(N * 4), TI = new Float32Array(N * 3), DENS = new Float32Array(N), TRIGO = new Float32Array(N), PANT = new Float32Array(N); // TRIGO = espiga alta, PANT = água do pântano
function pinta() {
  const c = new THREE.Color(), t = new THREE.Color(), mist = (cor, f) => t.lerp(c.set(cor), f); for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) {
    const k = j * (G + 1) + i, x = i * PASSO - LADO / 2, z = j * PASSO - LADO / 2, h = H[k], w = [1, 0, 0, 0, 0, 0, 0, 0], n = ruido(x * .05 + 3, z * .05), n2 = ruido(x * .14, z * .14 + 8); const sobre = (l, f) => { for (let q = 0; q < 8; q++) w[q] *= 1 - f; w[l] += f; }; let dens = .55 + n * .6; t.set('#ffffff'); mist('#d8e8a0', n * .5);
    const f = id => 1 - li(R[id].r * .72, R[id].r * 1.12, dR(id, x, z) + (n2 - .5) * 18); let p;
    PANT[k] = 1 - li(70, 92, dR('brejo', x, z)); if (p = f('trigal')) { const tr = p * li(.4, .52, ruido(x * .045 + 11, z * .045 + 2)); TRIGO[k] = tr; t.r *= 1 + p * .5 + tr * .7; t.g *= 1 + p * .18 + tr * .12; t.b *= 1 - p * .2; sobre(2, tr * .85); dens = Math.max(dens, tr * 1.05); }
    if (p = f('bosque')) { sobre(1, p * (.35 + .6 * li(.35, .6, n2))); mist('#a8d890', p * .6); dens *= 1 - p * .35; }
    if (p = f('ossario')) { sobre(6, p * li(.45, .8, n2) * .5); mist('#9a9cb0', p * .8); dens *= 1 - p * .45; }
    if (p = f('pedreira')) { sobre(5, p * .95); mist('#c0aca0', p * .6); dens *= 1 - p * .92; }
    if (p = f('brejo')) { sobre(1, p * .55); mist('#b49ac0', p * .7); dens *= 1 - p * .3; }
    if (p = f('disputa')) { const qm = p * li(.57, .7, ruido(x * .06 + 31, z * .06)); sobre(6, qm * .9); sobre(2, p * li(.62, .8, n2) * .45); mist('#b8ae8c', p * .7); mist('#4a423c', qm * .55); dens = Math.max(dens, .6 * p) * (1 - qm * .85); }
    if (p = 1 - li(40, 92, dR('cume', x, z) + (n2 - .5) * 16)) { sobre(5, p); mist('#7a6a6c', p * .95); dens *= 1 - p; const lv = li(.62, .72, fbm(x * .06 + 20, z * .06 + 3, 3) * 1.25) * p; sobre(7, lv * li(24, 32, dist(x, z, R.cume.cx, R.cume.cz)) * li(4, 9, naEstrada(x, z))); }
    const s = Math.hypot((H[Math.min(N - 1, k + 1)] - H[Math.max(0, k - 1)]), (H[Math.min(N - 1, k + G + 1)] - H[Math.max(0, k - G - 1)])) / PASSO / 2, rc = li(.62, 1.1, s + (n2 - .5) * .5); if (rc) { const l = w[5] > .4 ? 5 : 4; sobre(l, rc); if (l === 4) mist(n > .5 ? '#8f8a78' : '#a09a94', rc); dens *= 1 - rc; }
    if (h < .05 || z > 180 && h < .9) { const a = li(z > 180 ? .9 : .05, -.4, h) * (z > 180 ? 1 : .8); sobre(6, a); if (z > 180) mist('#fff0cc', a); dens *= 1 - li(.0, -.4, h); }
    const e = naEstrada(x, z) + (n2 - .5) * 2.2, es = (1 - li(1.9, 3.3, e)) * (1 - li(.6, .78, ruido(x * .3 + 4, z * .3)) * .75); if (es > 0) { sobre(6, es * .95); mist(f('cume') > .3 ? '#8a7468' : n > .5 ? '#d8bf98' : '#e8d4b0', es * .6); dens *= 1 - es; TRIGO[k] *= 1 - es; }
    const pr = 1 - li(30, 34, dist(x, z, 0, 203) + (n2 - .5) * 3); if (pr > 0) { const q = dist(x, z, 0, 203), cam = Math.max(1 - li(1.2, 2.4, Math.abs(q - 9)), (1 - li(2, 3.6, Math.abs(x))) * li(6, 9, q), 1 - li(1, 2.4, Math.abs(q - 27))); sobre(3, pr); mist('#c9c4c0', pr); mist('#e2b88a', pr * cam * .75); mist('#8f9a78', pr * li(.66, .85, n2) * li(12, 30, q) * .7); dens *= 1 - pr * (1 - li(.74, .9, n2) * li(14, 30, q) * .8); } const pf = 1 - li(38, 41, Math.max(Math.abs(x), Math.abs(z + 212))); if (pf) { const q = Math.hypot(x, z + 220), cam = Math.max(1 - li(1.4, 2.6, Math.abs(q - 11)), (1 - li(2.4, 4, Math.abs(x))) * li(-214, -206, z)); sobre(3, pf); mist('#b4b2c0', pf); mist('#c98f86', pf * cam * .7); mist('#7c7a80', pf * li(.6, .85, n2) * .6); dens *= 1 - pf; }
    for (const g of REGIOES) if (g.chefe) { const a = 1 - li(13, 19, dist(x, z, g.cx, g.cz) + (n2 - .5) * 4); if (a > 0) { sobre(g.id === 'cume' ? 5 : g.id === 'ossario' ? 3 : 6, a * .85); dens *= 1 - a; } }
    { const v = w[0] + w[1] * .4; t.r *= 1 + .42 * v; t.g *= 1 + .2 * v; t.b *= 1 + .12 * v; } W1.set(w.slice(0, 4), k * 4); W2.set(w.slice(4), k * 4); t.toArray(TI, k * 3); DENS[k] = Math.max(0, Math.min(1, dens)); }
}
const carrega = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL('../tex/' + n + '.webp', import.meta.url).href; });
async function camadas(n, cor) { const im = await carrega(n), c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(512 * 512 * 4 * 8); for (let i = 0; i < 8; i++) { g.drawImage(im, (i % 4) * 512, (i >> 2) * 512, 512, 512, 0, 0, 512, 512); d.set(g.getImageData(0, 0, 512, 512).data, i * 512 * 512 * 4); } const t = new THREE.DataArrayTexture(d, 512, 512, 8); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }

export async function criaTerreno(cena, leve) {
  pinta(); const [cor, nor] = await Promise.all([camadas('chao', 1), leve ? null : camadas('chao_n')]), g0 = new THREE.Group(); cena.add(g0);
  const mat = new THREE.MeshStandardMaterial({ roughness: .95, metalness: 0, envMapIntensity: .5 }); mat.onBeforeCompile = s => {
    s.uniforms.tC = { value: cor }; s.uniforms.tN = { value: nor }; s.uniforms.uTempo = tempo;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 w1,w2;attribute vec3 tinta;varying vec4 v1,v2;varying vec3 vT,vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nv1=w1;v2=w2;vT=tinta;vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray;uniform sampler2DArray tC;${leve ? '' : 'uniform sampler2DArray tN;'}uniform float uTempo;varying vec4 v1,v2;varying vec3 vT,vP;vec3 gN;vec3 lava;`)
      .replace('#include <map_fragment>', `vec2 uv=vP.xz*.21;vec2 dx=dFdx(uv),dy=dFdy(uv);float W[8];W[0]=v1.x;W[1]=v1.y;W[2]=v1.z;W[3]=v1.w;W[4]=v2.x;W[5]=v2.y;W[6]=v2.z;W[7]=v2.w;
vec3 A[8];float mxm=0.;for(int i=0;i<8;i++){if(W[i]>.02){vec2 q=i==7?uv*.35+vec2(uTempo*.006,uTempo*.004):i==4||i==5?uv*.5:uv;float e=i==7?.35:i==4||i==5?.5:1.;A[i]=textureGrad(tC,vec3(q,float(i)),dx*e,dy*e).rgb;vec3 lg=textureGrad(tC,vec3(q*.17+.3,float(i)),dx*e*.17,dy*e*.17).rgb;A[i]=mix(A[i],A[i]*lg*1.6/max(.08,dot(lg,vec3(.3333))*1.6),.25)*mix(1.,clamp(dot(lg,vec3(.3333))*5.,.6,1.45),.35);float l=dot(A[i],vec3(.4))+W[i]*1.15;W[i]=l;mxm=max(mxm,l);}else W[i]=0.;}
vec3 col=vec3(0.);float tw=0.;gN=vec3(0.);lava=vec3(0.);for(int i=0;i<8;i++){float w=max(0.,W[i]-mxm+.22);if(w>0.){vec2 q=i==4||i==5?uv*.5:uv;float e=i==4||i==5?.5:1.;col+=A[i]*w;tw+=w;${leve ? '' : 'if(i!=7)gN+=(textureGrad(tN,vec3(q,float(i)),dx*e,dy*e).xyz*2.-1.)*w;'}if(i==7)lava=A[i]*w;}}col/=tw;gN/=tw;lava/=tw;diffuseColor.rgb=col*vT*1.06;float lv=dot(lava,vec3(.333));float lp=tw>0.?clamp(dot(lava,vec3(1.))/max(.001,dot(col,vec3(1.))),0.,1.):0.;diffuseColor.rgb*=mix(1.,.13,lp);if(vP.x<600.)diffuseColor.rgb*=mix(.5,1.,smoothstep(-.6,.25,vP.y));`)
      .replace('#include <normal_fragment_maps>', leve ? '' : 'vec3 tw1=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz-normal*dot((viewMatrix*vec4(1.,0.,0.,0.)).xyz,normal));vec3 tw2=normalize((viewMatrix*vec4(0.,0.,-1.,0.)).xyz-normal*dot((viewMatrix*vec4(0.,0.,-1.,0.)).xyz,normal));normal=normalize(normal*max(.3,gN.z)+(tw1*gN.x+tw2*gN.y)*.85);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=mix(vec3(.022,.004,.001),vec3(1.,.27,.035),smoothstep(.25,.62,lv))*lp*1.7;'); };
  const nq = 8, por = G / nq; for (let cj = 0; cj < nq; cj++) for (let ci = 0; ci < nq; ci++) { const m = por + 1, P = new Float32Array(m * m * 3), Nn = new Float32Array(m * m * 3), a = new Float32Array(m * m * 4), b = new Float32Array(m * m * 4), t = new Float32Array(m * m * 3), I = []; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const gi = ci * por + i, gj = cj * por + j, k = gj * (G + 1) + gi, q = j * m + i; P.set([gi * PASSO - LADO / 2, H[k], gj * PASSO - LADO / 2], q * 3); const hx = H[gj * (G + 1) + Math.min(G, gi + 1)] - H[gj * (G + 1) + Math.max(0, gi - 1)], hz = H[Math.min(G, gj + 1) * (G + 1) + gi] - H[Math.max(0, gj - 1) * (G + 1) + gi], l = Math.hypot(hx, 2 * PASSO, hz); Nn.set([-hx / l, 2 * PASSO / l, -hz / l], q * 3); for (let c = 0; c < 4; c++) { a[q * 4 + c] = W1[k * 4 + c]; b[q * 4 + c] = W2[k * 4 + c]; } for (let c = 0; c < 3; c++) t[q * 3 + c] = TI[k * 3 + c]; if (i < por && j < por) I.push(q, q + m, q + 1, q + 1, q + m, q + m + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setAttribute('w1', new THREE.BufferAttribute(a, 4)); g.setAttribute('w2', new THREE.BufferAttribute(b, 4)); g.setAttribute('tinta', new THREE.BufferAttribute(t, 3)); g.setIndex(I); const s = new THREE.Mesh(g, mat); s.receiveShadow = true; g0.add(s); }
  return { agua: criaAgua(cena), grama: criaGrama(cena, leve) };
}
// ---------- água ----------
let tH; function texAltura() { if (tH) return tH; const n = G + 1, d = new Float32Array(n * n * 4); for (let k = 0; k < n * n; k++) { d[k * 4] = H[k]; d[k * 4 + 1] = DENS[k]; d[k * 4 + 2] = TRIGO[k]; d[k * 4 + 3] = PANT[k]; } tH = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.FloatType); tH.minFilter = tH.magFilter = THREE.NearestFilter; tH.needsUpdate = true; return tH; }
let tT; function texTinta() { if (tT) return tT; const n = G + 1, d = new Uint8Array(n * n * 4); for (let k = 0; k < n * n; k++) for (let c = 0; c < 4; c++) d[k * 4 + c] = c < 3 ? Math.min(255, TI[k * 3 + c] * 85) : 255; tT = new THREE.DataTexture(d, n, n); tT.minFilter = tT.magFilter = THREE.LinearFilter; tT.needsUpdate = true; return tT; }
const AMO = `uniform sampler2D tH;vec4 am(vec2 p){vec2 u=(p+${(LADO / 2).toFixed(1)})/${PASSO.toFixed(4)};vec2 i=floor(u),f=u-i;ivec2 a=ivec2(i);vec4 A=texelFetch(tH,a,0),B=texelFetch(tH,a+ivec2(1,0),0),C=texelFetch(tH,a+ivec2(0,1),0),D=texelFetch(tH,a+ivec2(1,1),0);return f.x+f.y<1.?A+(B-A)*f.x+(C-A)*f.y:D+(C-D)*(1.-f.x)+(B-D)*(1.-f.y);}`;
export const luz = { uSol: { value: new THREE.Color() }, uDir: { value: new THREE.Vector3(.5, .6, .4) }, uCeu: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uNoite: { value: 0 } };
function criaAgua(cena) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tH: { value: texAltura() }, uTempo: tempo, ...luz }, vertexShader: `varying vec3 vP;
#include <fog_pars_vertex>
void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=viewMatrix*vec4(vP,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, fragmentShader: `${AMO}uniform float uTempo,uNoite;uniform vec3 uSol,uDir,uCeu,uHor;varying vec3 vP;
#include <fog_pars_fragment>
float h(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float o(vec2 p){return n(p*.35+uTempo*.25)*.6+n(p*.9-uTempo*.4)*.3+n(p*2.3+uTempo*.6)*.12;}
void main(){vec4 ch=abs(vP.x)<345.&&abs(vP.z)<345.?am(vP.xz):vec4(-9.,0.,0.,0.);float fundo=${AGUA.toFixed(2)}-ch.x,pn=smoothstep(.25,.8,ch.w);if(fundo<-.05)discard;float e=.12,a=o(vP.xz);float lg=length(cameraPosition-vP),on=.62/(1.+lg*.035);vec3 N=normalize(vec3((a-o(vP.xz+vec2(e,0)))*on,e*2.2,(a-o(vP.xz+vec2(0,e)))*on)),V=normalize(cameraPosition-vP);float fr=.04+.96*pow(1.-max(0.,dot(N,V)),4.);vec3 rf=reflect(-V,N);vec3 ceu=mix(uHor,uCeu,clamp(rf.y*1.6,0.,1.));
vec3 raso=mix(vec3(.10,.40,.42),vec3(.11,.08,.17),pn),fd=mix(vec3(.008,.10,.19),vec3(.025,.018,.06),pn);vec3 c=mix(raso,fd,1.-exp(-fundo*.7))*mix(1.,.2,uNoite);c=mix(c,ceu,fr*mix(.36,.2,pn));c+=uSol*pow(max(0.,dot(rf,uDir)),180.)*1.4;float es=smoothstep(.55,.0,fundo+(.18*sin(uTempo*1.2+vP.x*.4+vP.z*.6)))*(.4+.6*n(vP.xz*3.+uTempo*.4));es*=smoothstep(.45,.7,n(vP.xz*1.3-uTempo*.15));c+=es*mix(.3,.04,pn)*mix(1.,.25,uNoite);float bd=fundo+(n(vP.xz*1.9+uTempo*.12)-.5)*.3;gl_FragColor=vec4(c,clamp(fundo*1.1+.3+es*.5+fr*.3,0.,.96)*smoothstep(.0,.26,bd));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
  const g = new THREE.PlaneGeometry(1500, 1500).rotateX(-Math.PI / 2), a = new THREE.Mesh(g, m); a.position.y = AGUA; a.renderOrder = 1; cena.add(a); return a;
}
// ---------- grama viva em volta do jogador ----------
function criaGrama(cena, leve) { const a = anelGrama(cena, leve ? 1800 : 5200, leve ? 12 : 16, 6, 0), b = anelGrama(cena, leve ? 6000 : 26000, leve ? 22 : 36, 3, leve ? 12 : 16), g = new THREE.Group(); g.add(a, b); b.userData.u.uC = a.userData.u.uC; g.userData.u = a.userData.u; cena.add(g); return g; }
function anelGrama(cena, n, raio, folhas, dentro) {
  const g = new THREE.InstancedBufferGeometry(), P = [], I = [], B = []; const rnd = (i) => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
  for (let b = 0; b < folhas; b++) { const a = b * 2.4 + rnd(b), r = .05 + rnd(b + 9) * .24, cx = Math.cos(a) * r, cz = Math.sin(a) * r, d = rnd(b + 20) * 6.28, l = (.022 + rnd(b + 3) * .016) * (dentro ? 2.1 : 1), h = .24 + rnd(b + 5) * .3, cv = .1 + rnd(b + 7) * .16, k = P.length / 3, dx = Math.cos(d), dz = Math.sin(d); (dentro ? [[0, 1], [1, 0]] : [[0, 1], [.5, .8], [1, 0]]).forEach(([t, w]) => { for (const s of w ? [-1, 1] : [0]) { P.push(cx + dx * l * w * s - dz * cv * t * t, h * t, cz + dz * l * w * s + dx * cv * t * t); B.push(t); } }); dentro ? I.push(k, k + 1, k + 2) : I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('b', new THREE.Float32BufferAttribute(B, 1)); g.setIndex(I); const o = new Float32Array(n * 4); for (let i = 0; i < n; i++) o.set([rnd(i + .1) * raio * 2, rnd(i + .37) * raio * 2, rnd(i + .7), rnd(i + .9)], i * 4); g.setAttribute('o', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
  const u = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tH: { value: texAltura() }, tT: { value: texTinta() }, uTempo: tempo, uC: { value: new THREE.Vector3() }, uR: { value: raio }, uD: { value: dentro }, ...luz };
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: true, uniforms: u, vertexShader: `${AMO}uniform sampler2D tT;uniform float uTempo,uR,uD;uniform vec3 uC;attribute vec4 o;attribute float b;varying vec3 vC;varying float vB;
#include <fog_pars_vertex>
void main(){vec2 w=uC.xz-uR+mod(o.xy-uC.xz+uR,uR*2.);vec4 t=am(w);float d=distance(w,uC.xz)/uR;float tg=smoothstep(.3,.7,t.z);float e=(t.y>o.z*.95+.05?1.:0.)*(uD>0.?(1.-smoothstep(.72,1.,d))*smoothstep(uD*.78,uD*.98,d*uR):1.-smoothstep(.8,1.,d))*(.7+o.w*.75);if(e<.01){gl_Position=vec4(2.,2.,2.,1.);vC=vec3(0.);vB=0.;return;}float a=o.w*6.28;vec3 p=position;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;p*=e;p.y*=(.75+t.y*.5)*(1.+tg*1.15);p.xz*=1.+tg*.35;float v=sin(uTempo*1.7+w.x*.35+w.y*.28)*.5+sin(uTempo*3.1+w.x*1.1)*.2;p.xz+=vec2(.13,.08)*v*b*b;vec2 pe=w+p.xz-uC.xz;float dp=length(pe);p.xz+=normalize(pe+.001)*smoothstep(.75,.0,dp)*b*.3;p.y*=1.-smoothstep(.75,.0,dp)*.55;
vec3 P=vec3(w.x,t.x,w.y)+p;vec3 c=texture2D(tT,(w+${(LADO / 2).toFixed(1)})/${LADO.toFixed(1)}).rgb*2.45;vC=mix(vec3(.05,.095,.024),vec3(.17,.29,.07),b)*c*(.8+o.z*.5);vC=mix(vC,mix(vec3(.16,.13,.03),vec3(.86,.55,.13),b*b)*(.75+o.z*.45),tg);vB=b;vec4 mvPosition=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform vec3 uSol,uAmb;varying vec3 vC;varying float vB;
#include <fog_pars_fragment>
void main(){gl_FragColor=vec4(vC*(uSol*(.62+.5*vB)+uAmb*.8),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; cena.add(s); s.userData.u = u; return s;
}
// ---------- céu ----------
export function criaCeu(cena) { const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...luz, uTempo: tempo }, vertexShader: 'varying vec3 p;void main(){p=position;vec4 q=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=q.xyww;}', fragmentShader: `uniform vec3 uCeu,uHor,uSol,uDir;uniform float uTempo,uNoite;varying vec3 p;float h(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=n(p)*a;p=p*2.07+9.;a*=.5;}return s;}
void main(){vec3 d=normalize(p);float y=max(0.,d.y);vec3 c=mix(uHor,uCeu,1.-pow(1.-y,3.2));float s=max(0.,dot(d,uDir));c+=uSol*(pow(s,6.)*.09+pow(s,60.)*.18+smoothstep(.9991,.9996,s)*2.5);if(uNoite>.02&&y>.01){vec3 g=d*150.,c0=floor(g);float r=h(c0.xy*1.31+c0.z*7.7);vec3 o=fract(g)-.5;c+=vec3(.8,.9,1.2)*step(.985,r)*smoothstep(.42,.0,length(o))*(.55+.45*sin(uTempo*3.+r*900.))*uNoite*smoothstep(.01,.25,y)*1.6;}if(y>.015){vec2 q=d.xz/(y+.13)*1.1+uTempo*.006;float f=fb(q),k=smoothstep(.47,.78,f)*smoothstep(.015,.2,y);float lu=fb(q+uDir.xz*.22);c=mix(c,mix(uHor*.72,uHor*.5+uSol*.26,clamp((f-lu)*3.5+.62,0.,1.)),k*.88);}float az=atan(d.x,d.z);for(int i=0;i<2;i++){float f=float(i),hh=mix(.115,.06,f)+(fb(vec2(az*mix(3.2,5.,f)+f*9.,f*3.+1.))-.45)*mix(.2,.13,f)+(n(vec2(az*40.,f))-.5)*.006;hh*=smoothstep(.0,.25,abs(abs(az)-0.))*1.;c=mix(c,mix(uHor,uCeu*.8+uHor*.08,mix(.38,.62,f)),smoothstep(hh+.003,hh-.003,d.y)*mix(.75,.85,f));}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); const s = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 18), m); s.frustumCulled = false; s.renderOrder = -1; cena.add(s); return s; }
