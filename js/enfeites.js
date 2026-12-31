// ENFEITES: montarias, asas e aura de campeão que o jogador veste. Nomes e preços ficam em dados.js (MONTARIAS, ASAS, CAPAS).
import * as THREE from 'three';
import { Malha, criaMaterial, novosU } from './malha.js';
import { criaBicho, carregaBicho, FORMAS } from './bichos.js';

// ---------- asas ---------- cada asa é uma peça que bate, presa nas costas
const FEITIO = {
  pluma: { c1: '#ffffff', c2: '#cfdcf0', c3: '#f4ead0', brilho: .12, esc: 1 }, corvo: { c1: '#15141d', c2: '#454a72', c3: '#24222e', brilho: 0, esc: 1.05 },
  brasa: { c1: '#ff5a14', c2: '#ffd070', c3: '#7a1408', brilho: .85, esc: 1.12, fagulha: '#ffa040' }, vhar: { couro: 1, c1: '#7a1a12', c2: '#ff7a2a', c3: '#241418', brilho: .4, esc: 1.2, fagulha: '#ff6a2a' } };
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(), mi = (a, b, t) => a + (b - a) * t, geoA = {};
function pluma(m, p, ang, l, larg, z, c1, c2, br) { // pena curva, com nervura
  const v0 = m.p.length / 3, i0 = m.i.length, n = 7, dx = Math.cos(ang), dy = Math.sin(ang), curva = l * .16; for (let i = 0; i <= n; i++) { const t = i / n, wd = larg * Math.max(.03, Math.min(1, t * 5 + .35) * (1 - Math.max(0, (t - .72) / .28) ** 2.2) ** .5), cx = p[0] + dx * l * t + dy * curva * t * t, cy = p[1] + dy * l * t - Math.abs(dx) * curva * t * t; for (const s of [-1, 0, 1]) m.v([cx - dy * wd * s, cy + dx * wd * s, z - Math.abs(s) * larg * .22 - t * t * l * .1], s ? mix(c1, c2, t) : mix(c1, '#ffffff', .25), [.62, 0, br * (.35 + t * .65)], 0); }
  for (let i = 0; i < n; i++) for (let s = 0; s < 2; s++) { const a = v0 + i * 3 + s; m.tri(a, a + 3, a + 1); m.tri(a + 1, a + 3, a + 4); } m.fecha(v0, i0); }
function geoAsa(id) {
  if (geoA[id]) return geoA[id]; const F = FEITIO[id], m = new Malha(), O = [0, 0], C = [.2, .3], P = [.52, .44], braço = t => t < .4 ? [mi(O[0], C[0], t / .4), mi(O[1], C[1], t / .4)] : [mi(C[0], P[0], (t - .4) / .6), mi(C[1], P[1], (t - .4) / .6)];
  if (F.couro) { // dragão: dedos e pele esticada
    const D = [[1.18, .62], [1.28, .02], [1.02, -.46], [.62, -.66], [.16, -.5]], raiz = [P, P, P, P, [.12, .16]]; const tubo = (a, b, r0, r1, c = F.c3) => m.tubo([{ p: [a[0], a[1], .012], r: r0 }, { p: [mi(a[0], b[0], .55), mi(a[1], b[1], .55) + .035, .03], r: mi(r0, r1, .5) }, { p: [b[0], b[1], -.05], r: r1 }], { seg: 7, cor: c, mt: [.5, .1, 0], w: 0 }); tubo(O, C, .05, .04); tubo(C, P, .042, .03); D.forEach((d, i) => tubo(raiz[i], d, .024, .004)); m.tubo([{ p: [P[0], P[1], .01], r: .026 }, { p: [P[0] + .02, P[1] + .16, .05], r: .001 }], { seg: 6, cor: '#e8dcc0', mt: [.4, 0, 0], w: 0 });
    const pele = (a0, a1, b0, b1, n = 8) => { const v0 = m.p.length / 3, i0 = m.i.length; for (let i = 0; i <= n; i++) for (let j = 0; j <= 4; j++) { const t = i / n, u = j / 4, A = [mi(a0[0], a1[0], t), mi(a0[1], a1[1], t)], B = [mi(b0[0], b1[0], t), mi(b0[1], b1[1], t)], bo = Math.sin(u * Math.PI) * t * t * .16, cx = mi(A[0], B[0], u), cy = mi(A[1], B[1], u), k = Math.hypot(cx - P[0], cy - P[1]) || 1; m.v([cx - (cx - P[0]) / k * bo, cy - (cy - P[1]) / k * bo, -.05 * t - Math.sin(u * Math.PI) * .05 * t], mix(F.c1, F.c2, t * t * .85), [.6, 0, F.brilho * t * t], 0); } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = v0 + i * 5 + j; m.tri(a, a + 5, a + 1); m.tri(a + 1, a + 5, a + 6); } m.fecha(v0, i0); }; for (let i = 0; i < 3; i++) pele(P, D[i], P, D[i + 1]); pele(P, D[3], [.12, .16], D[4]); pele([.12, .16], D[4], O, [.03, -.32]);
  } else {
    m.tubo([{ p: [0, 0, .015], r: .045 }, { p: [...C, .02], r: .04 }, { p: [...P, .015], r: .028 }, { p: [P[0] + .1, P[1] - .02, 0], r: .008 }], { seg: 8, cor: F.c3, mt: [.8, 0, F.brilho * .4], w: 0 });
    for (let i = 0; i < 10; i++) { const t = i / 9, b = [P[0] + .1 * t, P[1] - .02 * t]; pluma(m, b, mi(-1.5, .42, t), mi(.74, 1.02, Math.sin(t * 2.2)) * mi(1, .86, t), .062, -.02 - (1 - t) * .012, F.c1, F.c2, F.brilho); }
    for (let i = 0; i < 10; i++) { const t = i / 9; pluma(m, braço(mi(.08, 1, t)), mi(-1.9, -1.52, t), mi(.42, .7, t), .056, -.03 - (i % 2) * .004, F.c1, F.c2, F.brilho); }
    for (let f = 0; f < 2; f++) for (let i = 0; i < 12; i++) { const t = i / 11; pluma(m, braço(mi(.04, 1, t)), mi(-1.85, -.72, t * t) + f * .06, mi(.24, .4, t) - f * .1, .046, .008 + f * .014, mix(F.c1, F.c3, .25 + f * .25), F.c1, F.brilho * .6); }
    for (let i = 0; i < 5; i++) pluma(m, [P[0] + .04 + i * .015, P[1] - .005], mi(-.95, .3, i / 4), .42, .045, .006, mix(F.c1, F.c3, .25), F.c1, F.brilho * .6);
  }
  const g = m.geo(false); return geoA[id] = g;
}
export function vesteAsas(h, id) { // prende as asas no herói; h.asas.bate(dt, velocidade)
  const F = FEITIO[id]; if (!F) return; const o = h.ossos.spine_03, i = o.userData.i, loc = new THREE.Group(), H = (h.q.gen === 'f' ? 1.32 : 1.37); loc.matrixAutoUpdate = false; loc.matrix.copy(h.sk.boneInverses[i]).multiply(new THREE.Matrix4().makeTranslation(0, H, -.2)); const u = novosU('#ffffff'); u.uFlash = h.u.uFlash; const mt = criaMaterial({ u, env: .7 }), L = []; h.mats.push(mt);
  for (const s of [1, -1]) { const pivo = new THREE.Group(), a = new THREE.Mesh(geoAsa(id), mt); a.scale.set(F.esc * s, F.esc, F.esc); a.castShadow = true; a.frustumCulled = false; pivo.position.x = s * .05; pivo.add(a); loc.add(pivo); L.push([pivo, s]); } o.add(loc);
  let t = Math.random() * 6; h.asas = { F, ponta: v => L[Math.random() < .5 ? 0 : 1][0].children[0].localToWorld(v.set(mi(.4, 1.1, Math.random()), mi(-.5, .6, Math.random()), 0)), bate(dt, v = 0, voa = 0) { t += dt * (1.5 + Math.min(4, v * .42) + voa * 5); const am = .13 + Math.min(.16, v * .02) + voa * .4, b = Math.sin(t) * am; for (const [p, s] of L) { p.rotation.y = s * (.5 + b + Math.min(.35, v * .035)); p.rotation.z = s * (.1 + b * .5); } } }; h.asas.bate(0);
}

// ---------- montarias ---------- y, z = onde fica a sela; osso = parte do bicho que balança o cavaleiro
Object.assign(FORMAS, {
  mCavalo: { g: 'cavalo', alt: 2.05, p: { idle: 'Idle', walk: 'Walk', run: 'Gallop', vRun: 7.5, vWalk: 1.6 }, cor: '#ffffff', borda: '#ffe0b0', y: 1.56, z: -.1, l: .27, osso: 'Torso' },
  mBranco: { g: 'cavalo', alt: 2.15, p: { idle: 'Idle', walk: 'Walk', run: 'Gallop', vRun: 7.8, vWalk: 1.6 }, tinta: { Main: '#efeae2', Main_Dark: '#cfc8c4', Main_Light: '#ffffff', Hair: '#f8e8c0', Muzzle: '#c8a8a0', Hooves: '#8a7a6a' }, borda: '#ffffff', y: 1.63, z: -.1, l: .28, osso: 'Torso' },
  mLobo: { g: 'lobo', alt: 1.75, p: { idle: 'Idle', walk: 'Walk', run: 'Move', vRun: 7, vWalk: 1.8 }, cor: '#8a94b0', borda: '#a8c8ff', y: 1.53, z: -.05, l: .33 },
  mCervo: { g: 'cervo', alt: 2.02, p: { idle: 'Idle', walk: 'Walk', run: 'Gallop', vRun: 8, vWalk: 1.6 }, cor: '#d8f0e0', mats: { 'Material.001': ['#6affc8', .55], 'Material.010': ['#d8fff0', .25] }, borda: '#8affd8', y: 1.57, z: -.05, l: .3, osso: 'Torso' },
  mDragao: { g: 'dragao', rig: 'dragao', alt: 1.25, p: { idle: 'fly-flap', walk: 'fly-flap', run: 'fly-flap', vRun: 9, vWalk: 9, corta: 99 }, cor: '#d06a4a', luz: ['#ff3a08', .05], borda: '#ff9a4a', y: 2.86, z: -.28, l: .33, voa: -1.25 } });
const FM = { cavalo: 'mCavalo', branco: 'mBranco', lobo: 'mLobo', cervo: 'mCervo', dragao: 'mDragao' };
export const chegaMontaria = id => carregaBicho(FORMAS[FM[id]].g);
const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), POSE = {};
// direção de cada membro montado (x para o lado de fora, y para cima, z para a frente)
const DIR = { thigh: [.5, -.5, .72], calf: [.12, -.98, -.2], upperarm: [.2, -.88, .36], lowerarm: [-.12, -.12, .98] };
let mSela; const gS = {}; function geoSela(L) { // manta e sela de couro
  if (gS[L]) return gS[L]; const m = new Malha(), arco = (r, a, z0, z1, c1, c2, mt, nz = 6) => { const v0 = m.p.length / 3, i0 = m.i.length, n = 16; for (let j = 0; j <= nz; j++) for (let i = 0; i <= n; i++) { const t = (i / n * 2 - 1) * a, z = mi(z0, z1, j / nz), b = i < 1 || i > n - 1 || j < 1 || j > nz - 1; m.v([Math.sin(t) * r, Math.cos(t) * r * 1.02 - r, z], b ? c2 : c1, mt, 0); } for (let j = 0; j < nz; j++) for (let i = 0; i < n; i++) { const k = v0 + j * (n + 1) + i; m.tri(k, k + n + 1, k + 1); m.tri(k + 1, k + n + 1, k + n + 2); } m.fecha(v0, i0); };
  arco(L + .03, 1.75, -.34, .36, '#7a1a24', '#d8a945', [.85, 0, 0]); arco(L + .055, 1.05, -.2, .24, '#4a2c1a', '#2e1a0e', [.55, 0, 0]); m.tubo([{ p: [-.13, .02, -.24], r: .03 }, { p: [0, .13, -.27], r: .045 }, { p: [.13, .02, -.24], r: .03 }], { seg: 8, cor: '#5a3620', mt: [.5, 0, 0], w: 0 }); m.tubo([{ p: [0, 0, .24], r: .035 }, { p: [0, .11, .28], r: .025 }, { p: [0, .13, .29], r: .03 }, { p: [0, .15, .295], r: .004 }], { seg: 8, cor: '#d8a945', mt: OUR, w: 0 }); return gS[L] = m.geo(false); }
const OUR = [.3, .9, 0];
export function monta(h, id) { // devolve { passa(dt, vel), fora() }
  const F = FORMAS[FM[id]], b = criaBicho(FM[id], 1, {}), g = h.grupo, alvo = h.corpo.position; h.altura0 ??= h.altura; g.add(b.grupo); for (const s of ['D', 'E']) h.armas['g' + s] && (h.armas['g' + s].visible = false); const sela = new THREE.Mesh(geoSela(F.l), mSela ??= criaMaterial({ env: .7 })); sela.castShadow = true; b.grupo.add(sela); const os = F.osso && b.ossos[F.osso]; let y0 = null, sub = 0, t = 0;
  const r = h.r.esq.o, base = {}; r.forEach(o => { base[o.n] = (o.p >= 0 ? base[r[o.p].n].clone() : new THREE.Quaternion()).multiply(q.fromArray(o.r)); }); const pos = {}; { const w = {}; r.forEach(o => { const p = o.p >= 0 ? r[o.p].n : null; w[o.n] = v.fromArray(o.t).applyQuaternion(p ? base[p] : q2.identity()).add(p ? w[p] : X.clone().set(0, 0, 0)).clone(); }); Object.assign(pos, w); }
  const mundo = o => { q2.identity(); const L = []; for (let x = o; x && x !== h.corpo; x = x.parent) L.push(x); for (let i = L.length - 1; i >= 0; i--) q2.multiply(L[i].quaternion); return q2; };
  const membro = (n, filho, l, d) => { const o = h.ossos[n + '_' + l], f = filho + '_' + l; if (!o || !pos[f]) return; const de = pos[f].clone().sub(pos[n + '_' + l]).normalize(), s = l === 'l' ? 1 : -1; q.setFromUnitVectors(de, v.set(d[0] * s, d[1], d[2]).normalize()).multiply(base[n + '_' + l]); o.quaternion.copy(mundo(o.parent).invert().multiply(q)); };
  return { b, F, passa(dt, vel) {
    sub = Math.min(1, sub + dt * 3.5); t += dt; b.anima.vel = vel; b.anima.atualiza(dt); let bal = 0; if (os) { os.updateWorldMatrix(true, false); const y = v.setFromMatrixPosition(os.matrixWorld).y - g.position.y; y0 ??= y; y0 += (y - y0) * Math.min(1, dt * .6); bal = Math.max(-.2, Math.min(.2, y - y0)); } else bal = Math.sin(t * (vel > 1 ? 11 : 2)) * (vel > 1 ? .05 : .012); const voa = F.voa ? F.voa + Math.sin(t * 2) * .1 : 0; b.grupo.position.y = voa; sela.position.set(0, F.y - .075 + bal, F.z);
    const e = h.corpo.scale.y; alvo.set(0, ((F.y + voa) - .93 * e) * sub + bal, F.z * sub); h.corpo.rotation.x = vel > 3 ? .1 : 0; const k = sub; if (k > .3) for (const l of ['l', 'r']) { membro('thigh', 'calf', l, DIR.thigh); membro('calf', 'foot', l, DIR.calf); membro('upperarm', 'lowerarm', l, DIR.upperarm); membro('lowerarm', 'hand', l, DIR.lowerarm); } }, altura: F.y + (F.voa || 0),
    fora() { b.grupo.removeFromParent(); b.mats.forEach(m => m.dispose()); b.sk.dispose(); alvo.set(0, 0, 0); h.corpo.rotation.x = 0; for (const s of ['D', 'E']) h.armas['g' + s] && (h.armas['g' + s].visible = true); } };
}
