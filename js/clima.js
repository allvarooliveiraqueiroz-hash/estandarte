// CLIMA: dia, noite e chuva. Um dia do jogo dura DIA segundos (relógio de verdade, não para quando você fecha).
import * as THREE from 'three';
import { MONSTROS, REGIOES } from './dados.js';
import { alt } from './terreno.js';
import { empurra } from './mundo.js';
import { som, fala, chuvaSom } from './som.js';
import * as M from './jogo.js';
import { G } from './estado.js';
const DIA = 1500, sua = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const CEU = { h: 12, noite: 0, chuva: 0, forca: null }; // forca = {h, chuva} só para teste
let malha, u, tRaio = 20, era = null; const PORNIVEL = [['lua', 0], ['vulto', 14], ['noturno', 28]];
export const hora = () => CEU.forca?.h ?? (G.J?.tut !== undefined ? 11 : ((Date.now() / 1000 / DIA) % 1) * 24); // no tutorial é sempre dia
const chove = () => { if (CEU.forca) return CEU.forca.chuva || 0; if (G.J?.tut !== undefined) return 0; const b = Math.floor(Date.now() / 240000), r = Math.abs(Math.sin(b * 91.7) * 43758.5) % 1; return r < .24 ? 1 : 0; }; // cada bloco de 4 min tem 24% de chance
export function inicia(cena, leve) { // riscos de chuva em volta da câmera
  const n = leve ? 1000 : 2200, p = new Float32Array(n * 12), ix = [], g = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random() * .99, o = i * 4; for (let k = 0; k < 4; k++) p.set([x, y, z + k * 2], (o + k) * 3); ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); u = { t: { value: 0 }, c: { value: new THREE.Vector3() }, f: { value: 0 }, k: { value: new THREE.Color() } };
  malha = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: u, vertexShader: 'uniform float t;uniform vec3 c;varying float a;void main(){vec3 q=position;float n=floor(q.z*.5),e=step(1.5,n),l=mod(n,2.);q.z-=n*2.;vec3 b=vec3(30.,16.,30.);vec3 w=q*b;w.y-=t*(18.+q.x*7.);w.x+=t*2.;w=mod(w-c+b*.5,b)-b*.5+c;w+=e*vec3(-.07,.75,0.);a=1.-e*.85;vec4 m=viewMatrix*vec4(w,1.);m.x+=(l-.5)*max(.016,-m.z*.0032);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float f;uniform vec3 k;varying float a;void main(){gl_FragColor=vec4(k,a*f*.75);}' })); malha.frustumCulled = false; malha.visible = false; cena.add(malha); }
export function passaClima(dt, cam) {
  const h = CEU.h = hora(), fora = G.eu && G.eu.p.x > 600, k = 1 - Math.exp(-dt * .5); const n = h < 5 ? 1 : h < 6.6 ? 1 - sua(5, 6.6, h) : h > 20 ? 1 : h > 18.2 ? sua(18.2, 20, h) : 0; CEU.noite += ((fora ? 0 : n) - CEU.noite) * (CEU.pronto ? k * 2 : 1); CEU.chuva += ((fora ? 0 : chove()) - CEU.chuva) * (CEU.pronto ? k : 1); if (fora) CEU.chuva = CEU.noite = 0; CEU.pronto = 1;
  malha.visible = CEU.chuva > .03; if (malha.visible) { u.t.value += dt; u.c.value.copy(cam.position); u.f.value = CEU.chuva; u.k.value.set('#cfe2f4').multiplyScalar(1 - CEU.noite * .45); } chuvaSom(CEU.chuva); if (CEU.chuva > .7) { tRaio -= dt; if (tRaio < 0) { tRaio = 14 + Math.random() * 26; CEU.raio = 1; setTimeout(() => som('trovao'), 500 + Math.random() * 900); } } CEU.raio = Math.max(0, (CEU.raio || 0) - dt * 3.2);
}
// monstros da noite: aparecem quando escurece e somem ao amanhecer
export function passaNoite() {
  if (!G.eu) return; const h = CEU.h, n = h >= 19.4 || h < 5.6; if (n === era) return; const prim = era === null; era = n; if (!n) { for (const e of [...G.ents]) if (e.noite) { if (e.alvo && e.vivo) { e.acaba = 1; continue; } M.some(e); } return; }
  for (const r of REGIOES) { if (!r.bichos?.length) continue; const nv = Math.round(r.bichos.reduce((a, b) => a + MONSTROS[b].nv, 0) / r.bichos.length) + 1, id = PORNIVEL.filter(x => nv >= x[1]).pop()[0]; for (let i = 0; i < 6; i++) { let x, z, t = 0; do { const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * r.r * .9; x = r.x + Math.sin(a) * q; z = r.z + Math.cos(a) * q; } while (++t < 30 && (alt(x, z) < .3 || Math.hypot(x, z - 200) < 58 || (r.chefe && Math.hypot(x - r.cx, z - r.cz) < 24) || Math.hypot(x - G.eu.p.x, z - G.eu.p.z) < 14)); const q = { x, z }; empurra(q, .8); const m = MONSTROS[id]; M.desperta(M.novo({ mon: m, mid: id, nome: m.nome, nv0: nv + i % 3, nv: nv + i % 3, p: [q.x, q.z], noite: 1 })); } }
  if (!prim) { G.tela.aviso('A noite caiu', 'Monstros da noite valem mais'); fala('noite'); }
}
