// MALHA: ferramenta de escultura. Junta tubos, placas e bolas numa peça só, presa aos ossos.
import * as THREE from 'three';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const C = new THREE.Color();
export const M4 = (p = [0, 0, 0], r = [0, 0, 0], e = 1) => new THREE.Matrix4().compose(V(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2])), typeof e === 'number' ? new THREE.Vector3(e, e, e) : V(e));

export class Malha {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.si = []; this.sw = []; this.i = []; this.t = []; this.o = []; this.osso = 0; this.mat = null; }
  // vértice: posição, cor, material [aspereza, metal, brilho], pesos
  v(pos, cor, mt, w) {
    const q = V(pos); if (this.mat) q.applyMatrix4(this.mat);
    this.p.push(q.x, q.y, q.z); C.set(cor); this.c.push(C.r, C.g, C.b); this.m.push(mt[0], mt[1], mt[2] || 0);
    w = w ?? this.osso; if (typeof w === 'number') w = [[w, 1]];
    for (let k = 0; k < 4; k++) { this.si.push(w[k] ? w[k][0] : 0); this.sw.push(w[k] ? w[k][1] : 0); }
    return this.p.length / 3 - 1;
  }
  // calcula as normais do pedaço criado desde i0/v0
  fecha(v0, i0, duro) {
    if (duro) { // faces planas: separa os vértices
      const idx = this.i.splice(i0), cp = ['p', 'c', 'm'], ant = {}; for (const k of [...cp, 'si', 'sw']) ant[k] = this[k].splice(v0 * (k[0] === 's' ? 4 : 3));
      for (const j of idx) { const o = j - v0; for (const k of cp) for (let a = 0; a < 3; a++) this[k].push(ant[k][o * 3 + a]); for (const k of ['si', 'sw']) for (let a = 0; a < 4; a++) this[k].push(ant[k][o * 4 + a]); this.i.push(this.p.length / 3 - 1); }
    }
    const nv = this.p.length / 3 - v0, n = new Float32Array(nv * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), P = this.p;
    for (let k = i0; k < this.i.length; k += 3) {
      const t = [this.i[k], this.i[k + 1], this.i[k + 2]];
      a.fromArray(P, t[0] * 3); b.fromArray(P, t[1] * 3); c.fromArray(P, t[2] * 3); b.sub(a); c.sub(a); b.cross(c);
      for (const j of t) { n[(j - v0) * 3] += b.x; n[(j - v0) * 3 + 1] += b.y; n[(j - v0) * 3 + 2] += b.z; }
    }
    for (let k = 0; k < nv; k++) { a.fromArray(n, k * 3).normalize(); this.n.push(a.x, a.y, a.z); }
    return this;
  }
  tri(a, b, c) { this.i.push(a, b, c); }
  // TUBO: anéis {p, r|[rx,rz], cor?, mt?, w?}. seg = lados, arco = abre o tubo (radianos), duro = facetado
  tubo(aneis, o = {}) {
    const v0 = this.p.length / 3, i0 = this.i.length, seg = o.seg || 10, arco = o.arco || Math.PI * 2, aberto = arco < 6.28, ini = o.ini || 0;
    const up = V(o.ref || [0, 0, 1]), T = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(), pos = aneis.map(a => V(a.p));
    const cols = aberto ? seg + 1 : seg;
    aneis.forEach((a, k) => {
      T.copy(pos[Math.min(k + 1, pos.length - 1)]).sub(pos[Math.max(k - 1, 0)]); if (T.lengthSq() < 1e-9) T.set(0, 1, 0); T.normalize();
      if (o.reto) T.set(0, 1, 0);
      X.crossVectors(T, up); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, T).normalize();
      const r = Array.isArray(a.r) ? a.r : [a.r, a.r], sq = a.q || o.q || 1;
      for (let s = 0; s < cols; s++) {
        const t = ini + s / seg * arco; let cx = Math.cos(t), cz = Math.sin(t);
        if (sq !== 1) { cx = Math.sign(cx) * Math.abs(cx) ** sq; cz = Math.sign(cz) * Math.abs(cz) ** sq; }
        const on = a.onda ? 1 + a.onda * Math.sin(t * (o.pregas || 8)) : 1;
        const q = pos[k].clone().addScaledVector(X, cx * r[0] * on).addScaledVector(Z, cz * r[1] * on);
        const cor = a.cor || o.cor || '#888', mt = a.mt || o.mt || [.8, 0, 0];
        this.v([q.x, q.y, q.z], typeof cor === 'function' ? cor(t, k / (aneis.length - 1)) : cor, mt, a.w ?? o.w);
      }
    });
    for (let k = 0; k < aneis.length - 1; k++) for (let s = 0; s < seg; s++) {
      const s2 = aberto ? s + 1 : (s + 1) % seg, a = v0 + k * cols + s, b = v0 + k * cols + s2, c = a + cols, d = b + cols;
      this.tri(a, c, b); this.tri(b, c, d);
      
    }
    if (!aberto) for (const [k, inv] of [[0, 0], [aneis.length - 1, 1]]) {
      if (o.semTampa) continue; const a = aneis[k]; const r = Array.isArray(a.r) ? Math.max(...a.r) : a.r; if (r < .002) continue;
      const cor = a.cor || o.cor || '#888', m = this.v(a.p, typeof cor === 'function' ? cor(0, k ? 1 : 0) : cor, a.mt || o.mt || [.8, 0, 0], a.w ?? o.w);
      for (let s = 0; s < seg; s++) { const x = v0 + k * cols + s, y = v0 + k * cols + (s + 1) % seg; inv ? this.tri(x, m, y) : this.tri(x, y, m); }
    }
    return this.fecha(v0, i0, o.duro);
  }
  // BOLA (elipsoide), corte = parte de cima só (0..1)
  bola(p, r, o = {}) {
    const R = Array.isArray(r) ? r : [r, r, r], v0 = this.p.length / 3, i0 = this.i.length, seg = o.seg || 12, lat = o.lat || 8, f = (o.corte || 1) * Math.PI;
    const rot = o.rot ? new THREE.Euler(...o.rot) : null;
    for (let a = 0; a <= lat; a++) for (let s = 0; s < seg; s++) {
      const u = a / lat * f, t = s / seg * Math.PI * 2, q = new THREE.Vector3(Math.sin(u) * Math.cos(t) * R[0], Math.cos(u) * R[1], Math.sin(u) * Math.sin(t) * R[2]);
      if (o.ruido) q.multiplyScalar(1 + o.ruido * (Math.sin(q.x * 17 / R[0] + s * 3.1) * Math.cos(a * 5.3 + s * 1.7)));
      if (rot) q.applyEuler(rot); q.add(V(p)); const cor = o.cor || '#888';
      this.v([q.x, q.y, q.z], typeof cor === 'function' ? cor(t, a / lat) : cor, o.mt || [.8, 0, 0], o.w);
    }
    for (let a = 0; a < lat; a++) for (let s = 0; s < seg; s++) { const s2 = (s + 1) % seg, x = v0 + a * seg + s, y = v0 + a * seg + s2; this.tri(x, y, x + seg); this.tri(y, y + seg, x + seg);  }
    return this.fecha(v0, i0, o.duro);
  }
  // PLACA: contorno 2D [x,y] com espessura e chanfro (escudos, placas, asas, lâminas largas)
  placa(cont, esp, o = {}) {
    const v0 = this.p.length / 3, i0 = this.i.length, n = cont.length, cor = o.cor || '#888', mt = o.mt || [.4, .8, 0], ch = o.chanfro ?? .12, curva = o.curva || 0;
    let cx = 0, cy = 0; for (const c of cont) { cx += c[0] / n; cy += c[1] / n; }
    if (o.centro) [cx, cy] = o.centro;
    const area = cont.reduce((s, c, k) => { const d = cont[(k + 1) % n]; return s + c[0] * d[1] - d[0] * c[1]; }, 0); if (area < 0) cont = [...cont].reverse();
    const z = (x) => -curva * x * x, w = o.w, borda = o.borda || cor;
    const an = (f, dz, cr) => cont.map(c => this.v([cx + (c[0] - cx) * f, cy + (c[1] - cy) * f, z(c[0]) + dz], cr, mt, w));
    const e = an(1, 0, borda), f = an(1 - ch, esp / 2, borda), f2 = an(1 - ch * 1.15, esp / 2 * 1.02, cor), g = an(1 - ch, -esp / 2, borda), mf = this.v([cx, cy, z(cx) + esp / 2 + (o.bojo || 0)], o.corMeio || cor, mt, w), mg = this.v([cx, cy, z(cx) - esp / 2], cor, mt, w);
    for (let k = 0; k < n; k++) { const l = (k + 1) % n; this.tri(e[k], e[l], f[k]); this.tri(e[l], f[l], f[k]); this.tri(f[k], f[l], f2[k]); this.tri(f[l], f2[l], f2[k]); this.tri(f2[k], f2[l], mf); this.tri(e[k], g[k], e[l]); this.tri(e[l], g[k], g[l]); this.tri(g[k], mg, g[l]); }
    return this.fecha(v0, i0, o.duro ?? true);
  }
  caixa(p, t, o = {}) { const [x, y, z] = t.map(a => a / 2), b = o.bis ?? Math.min(x, y, z) * .25; return this.tubo([{ p: [p[0], p[1] - y, p[2]], r: [(x - b) * 1.414, (z - b) * 1.414] }, { p: [p[0], p[1] - y + b, p[2]], r: [x * 1.414, z * 1.414] }, { p: [p[0], p[1] + y - b, p[2]], r: [x * 1.414, z * 1.414] }, { p: [p[0], p[1] + y, p[2]], r: [(x - b) * 1.414, (z - b) * 1.414] }], { seg: 4, ini: Math.PI / 4, duro: true, reto: true, ...o }); }
  com(mat, fn) { const a = this.mat; this.mat = a ? a.clone().multiply(mat) : mat; fn(this); this.mat = a; return this; }
  geo(pele = true) {
    const g = new THREE.BufferGeometry(), f = (k, a, t) => g.setAttribute(k, new THREE.BufferAttribute(new (t || Float32Array)(a), k === 'skinIndex' || k === 'skinWeight' ? 4 : 3));
    f('position', this.p); f('normal', this.n); f('color', this.c); f('aMat', this.m); if (pele) { f('skinIndex', this.si, Uint16Array); f('skinWeight', this.sw); }
    g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}

// MATERIAL dos enfeites e armas: cor, aspereza, metal e brilho vêm da própria peça + luz de contorno + grão fino
export const tempo = { value: 0 }, noite = { value: 0 }; // noite: 0 dia, 1 noite (personagens ganham luz própria para não sumir)
const RUIDO = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export const novosU = (borda) => ({ uFlash: { value: new THREE.Color(0, 0, 0) }, uBorda: { value: new THREE.Color(borda || '#8fa8d0') }, uAlfa: { value: 1 }, uVel: { value: 0 }, uBrasa: { value: 0 }, uCorB: { value: new THREE.Color(1, .3, .05) }, uTempo: tempo, uNoite: noite });
export function criaMaterial(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: o.env ?? .75, side: THREE.DoubleSide, shadowSide: THREE.BackSide, map: o.mapa || null, alphaTest: o.fio ? .42 : 0 });
  const u = o.u || novosU(o.borda), onda = o.mapa ? 1 : 0;
  m.userData.u = u; if (o.fantasma) { m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMat;varying vec3 vMat;varying vec3 vB;uniform float uTempo,uVel;' + (onda ? 'attribute float aOnda;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat=aMat;vB=position;' + (onda ? 'transformed.z-=aOnda*(uVel*.62+.035+sin(uTempo*4.6+position.y*6.+position.x*4.)*(.05+uVel*.09));transformed.y+=aOnda*uVel*.22;transformed.x+=aOnda*sin(uTempo*1.7+position.y*5.)*.035;' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMat;varying vec3 vB;uniform vec3 uFlash,uBorda;uniform float uAlfa,uTempo,uNoite;\n' + RUIDO)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat gr=n3(vB*22.)*.6+n3(vB*70.)*.4;diffuseColor.rgb*=' + (o.fio ? '1.;' : onda ? '.9+.16*gr;' : 'mix(.8+.34*gr,.5+.62*n3(vB*9.)+.3*(gr-.5),vMat.y);'))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMat.x+(gr-.5)*.22,.08,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMat.y;')
      .replace('#include <emissivemap_fragment>', `float bd=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.2);
totalEmissiveRadiance+=vColor*vMat.z*(.85+.15*sin(uTempo*3.+vB.y*9.))+uBorda*bd*mix(.1,.42,uNoite)+diffuseColor.rgb*vec3(.26,.31,.42)*uNoite+uFlash*(.35+bd);`)
      .replace('#include <opaque_fragment>', o.fantasma ? 'outgoingLight*=.55;diffuseColor.a=uAlfa*(.25+bd*.9);\n#include <opaque_fragment>' : '#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'est' + (o.fantasma ? 'f' : 'n') + (o.fio ? 'h' : '') + onda; return m;
}
// MATERIAL dos modelos prontos: textura do artista + luz de contorno, clarão de golpe e brasa (Brasídeos)
export function criaMaterialModelo(p, u, o = {}) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, shadowSide: THREE.BackSide, envMapIntensity: .9, ...p }); m.userData.u = u; const brasa = o.brasa ? 1 : 0, fant = o.fantasma ? 1 : 0;
  if (fant) { m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;uniform vec3 uFlash,uBorda,uCorB;uniform float uAlfa,uTempo,uBrasa,uNoite;\n' + (brasa ? RUIDO : ''))
      .replace('#include <emissivemap_fragment>', `float bd=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);
totalEmissiveRadiance+=uBorda*bd*mix(.09,.4,uNoite)+diffuseColor.rgb*vec3(.26,.31,.42)*uNoite+uFlash*(.35+bd);` + (o.pele ? 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.06,.018,.008);' : '') + (brasa ? `float ra=abs(n3(vB*${(o.brasa.esc || 13).toFixed(1)}+3.)-.5)+abs(n3(vB*${((o.brasa.esc || 13) * 2.3).toFixed(1)})-.5)*.35;float rc=smoothstep(.075,.0,ra);totalEmissiveRadiance+=uCorB*rc*uBrasa*(.75+.35*sin(uTempo*2.+vB.y*7.));` : ''))
      .replace('#include <opaque_fragment>', fant ? 'outgoingLight*=.5;diffuseColor.a=uAlfa*(.22+bd*.9);\n#include <opaque_fragment>' : '#include <opaque_fragment>');
  };
  if (o.ergue) { const f0 = m.onBeforeCompile; m.onBeforeCompile = s => { f0(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb+=(vec3(.05,.052,.06)+diffuseColor.rgb*.9)*(1.-smoothstep(0.,.16,dot(diffuseColor.rgb,vec3(.333))));'); }; } // roupa preta ganha dobra e costura
  m.customProgramCacheKey = () => 'mod' + (o.pele ? 'p' : '') + (o.ergue ? 'e' : '') + (brasa ? 'b' + (o.brasa.esc || 13) : 0) + fant; return m;
}
