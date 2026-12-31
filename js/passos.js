// PASSOS: faz o andar parecer de verdade, em gente e em bicho. Mede sozinho o passo de cada modelo, prende o pé no chão enquanto ele apoia,
// gira quadril e peito ao contrário, inclina nas curvas e deixa o rabo atrasar. Quer mais/menos? Mexa em JEITO.
import * as THREE from 'three';
export const JEITO = { quadril: .06, curva: .1, inclina: .012, rabo: .07, solta: .22 }; // solta = o quanto o pé pode ficar para trás (parte da altura) antes de arrastar
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), LR = f => ['l', 'r'].map(f), UP = new THREE.Vector3(0, 1, 0), N = 48;
// tipo de corpo: pernas [ossos de cima para baixo, ponto que toca o chão, pé que mantém a direção, solto = o pé não é filho da perna]
// cria: o movimento pronto não dá passo de verdade, então o passo é feito aqui [tamanho do passo (parte da altura), fração do ciclo com o pé no chão, atraso de cada perna]
const quad = { quadril: 'Back', peito: 'Torso3', pesc: ['Neck1', 'Neck2', 'Neck3'], rabo: [1, 2, 3, 4, 5, 6, 7, 8].map(i => 'Tail' + i), curva: ['Torso', 'Torso2'], quatro: 1, pernas: ['Front', 'Back'].flatMap(f => ['L', 'R'].map(l => [[f + 'UpperLeg' + l, f + 'LowerLeg' + l], `IK${f}Leg${l}`, null, 1])) };
const TIPOS = [
  ['thigh_l', { quadril: 'pelvis', peito: 'spine_03', pesc: ['neck_01', 'Head'], rabo: [], curva: [], pernas: LR(l => [['thigh_' + l, 'calf_' + l], 'ball_' + l, 'foot_' + l]) }],
  ['LeftUpLeg', { quadril: 'Hips', peito: 'Spine', pesc: ['neck', 'Head'], rabo: [], curva: [], pernas: ['Left', 'Right'].map(l => [[l + 'UpLeg', l + 'Leg'], l + 'ToeBase', l + 'Foot']) }],
  ['FrontUpperLegL', quad],
  ['leg_a_1_l', { quadril: null, peito: null, pesc: [], rabo: ['tail_1', 'tail_2', 'tail_3'], curva: [], quatro: 1, cria: [.6, .55, [0, .5, .5, 0, 0, .5, .5, 0]], pernas: ['a', 'b', 'c', 'd'].flatMap(p => LR(l => [[1, 2, 3].map(i => `leg_${p}_${i}_${l}`), `leg_${p}_tip_${l}`, null])) }],
  ['back_leg_upper_l', { quadril: 'hips', peito: 'spine_3', pesc: ['spine_4', 'spine_5'], rabo: [1, 2, 3, 4, 5].map(i => 'tail_' + i), curva: ['spine_1', 'spine_2'], cria: [.55, .6, [0, .5]], pernas: LR(l => [['back_leg_upper_' + l, 'back_leg_lower_' + l, 'back_leg_ankle_' + l], 'back_leg_toe_1_' + l, 'back_leg_foot_' + l]) }],
  ['back_ankle_l', { quadril: 'hips', peito: 'spine_2', pesc: ['spine_3', 'spine_4'], rabo: [1, 2, 3, 4, 5, 6].map(i => 'tail_' + i), curva: ['spine_0', 'spine_1'], quatro: 1, cria: [.6, .62, [0, .5, .58, .08]], pernas: LR(l => [['back_leg_' + l, 'back_ankle_' + l], 'back_toes_' + l, 'back_foot_' + l]).concat(LR(l => [['front_leg_' + l, 'front_ankle_' + l], 'front_toes_' + l, 'front_foot_' + l])) }],
];
const CAL = {}, a = V(), b = V(), c = V(), g0 = V(), q = Q(), q2 = Q(), dq = Q();
// mede um movimento de andar: velocidade natural, quando cada pé encosta e em que ponto do ciclo começa o apoio
function mede(m, T, clipe) {
  const A = m.anima, F = T.pernas.length, P = [], y = Array(F).fill(1e9), h = m.altura || 1.8; A.poe(clipe, 0); const d = A.c.d;
  for (let i = 0; i < N; i++) { A.poe(clipe, i / N); m.grupo.updateMatrixWorld(true); P.push(T.pernas.map((L, k) => { const w = L.fim.getWorldPosition(V()); y[k] = Math.min(y[k], w.y); return w; })); }
  const ap = T.pernas.map(() => new Uint8Array(N)), vs = []; for (let k = 0; k < F; k++) for (let i = 0; i < N; i++) { const p = P[i][k], n = P[(i + 1) % N][k]; if (p.y < y[k] + .04 * h && n.y < y[k] + .04 * h) { const v = (p.z - n.z) / (d / N); ap[k][i] = 1; if (v > 0) vs.push(v); } }
  vs.sort((a, b) => a - b); let f = 0; for (let i = 0; i < N; i++) if (ap[0][i] && !ap[0][(i + N - 1) % N]) { f = i / N; break; } const mz = T.pernas.map((L, k) => { const o = V(); P.forEach(p => o.add(p[k])); o.divideScalar(N * h); o.y = y[k] / h; return o; }); if (T.cria) return { v: T.cria[0] / (T.cria[1] * d), f: 0, mz, ap: T.cria[2].map(o => Uint8Array.from({ length: N }, (_, i) => (i / N + o) % 1 < T.cria[1])) }; return { v: (vs[vs.length >> 1] || 0) / h, ap, f };
}
// chama uma vez, com o corpo recém-criado e fora do mundo
export function calibra(m, chave) {
  const O = m.ossos, t = TIPOS.find(([n]) => O[n]); if (!t) return; const T = { ...t[1] }, A = m.anima, h = m.altura || 1.8, o = n => O[n]; T.pernas = T.pernas.map(([l, f, p, s]) => ({ l: l.map(o), fim: o(f), pe: p && o(p), solto: s })).filter(L => L.fim && L.l.every(Boolean)); for (const n of ['quadril', 'peito']) T[n] = o(T[n]); for (const n of ['pesc', 'rabo', 'curva']) T[n] = T[n].map(o).filter(Boolean);
  A.nat = {}; A.fase = {}; m.ap = {}; for (const n of new Set([A.p.walk, A.p.run])) { const k = CAL[chave + '|' + n] ??= mede(m, T, n); if (k.v * h > .3) A.nat[n] = k.v * h; A.fase[n] = k.f; m.ap[n] = k.ap; m.mz = k.mz; } if (T.cria) A.max = 14; A.nome = ''; A.poe(A.p.idle, 0); A.nome = ''; if (A.p.walk !== A.p.run && A.nat[A.p.walk] && A.nat[A.p.run]) A.corta = Math.sqrt(A.nat[A.p.walk] * A.nat[A.p.run]); // a partir daqui corre
  m.T = T; m.ps = { w: 0, dir: null, v: 0, inc: 0, pit: 0, desce: 0, cr: 0, ra: new Float32Array(T.rabo.length + 1), pes: T.pernas.map(() => ({ on: 0, x: 0, z: 0, ox: 0, oz: 0, dy: 0 })) };
}
const lim = (x, m) => Math.max(-m, Math.min(m, x));
function gira(o, ang) { if (!o || Math.abs(ang) < .002) return; o.parent.getWorldQuaternion(q); dq.setFromAxisAngle(UP, ang); o.quaternion.premultiply(q2.copy(q).invert().multiply(dq).multiply(q)); }
const Ps = [V(), V(), V()], Qs = [Q(), Q(), Q()], e = V(), qp = Q(), qe = Q();
function alcanca(L, alvo) { // dobra a perna até o pé chegar no ponto, sem passar do limite de cada junta
  const n = L.l.length; L.l.forEach((o, i) => { o.getWorldPosition(Ps[i]); o.getWorldQuaternion(Qs[i]); }); L.l[0].parent.getWorldQuaternion(qp); L.fim.getWorldPosition(e); L.pe?.getWorldQuaternion(qe);
  for (let k = 0; k < 4; k++) for (let j = n - 1; j >= 0; j--) { a.copy(e).sub(Ps[j]).normalize(); b.copy(alvo).sub(Ps[j]).normalize(); dq.setFromUnitVectors(a, b); const an = 2 * Math.acos(Math.min(1, Math.abs(dq.w))); if (an > .3) dq.slerp(q2.identity(), 1 - .3 / an); for (let i = j; i < n; i++) { Qs[i].premultiply(dq); if (i > j) Ps[i].sub(Ps[j]).applyQuaternion(dq).add(Ps[j]); } e.sub(Ps[j]).applyQuaternion(dq).add(Ps[j]); }
  L.l.forEach((o, i) => o.quaternion.copy(q.copy(i ? Qs[i - 1] : qp).invert().multiply(Qs[i]))); if (L.pe) L.pe.quaternion.copy(q.copy(Qs[n - 1]).invert().multiply(qe));
  if (L.solto) { L.fim.parent.updateWorldMatrix(false, false); L.fim.position.copy(L.fim.parent.worldToLocal(a.copy(alvo))); }
}
// depois da animação, a cada quadro. v = velocidade, piso(x,z) = altura do chão
export function passos(m, dir, v, dt, piso, montado) {
  const T = m.T, S = m.ps, A = m.anima, g = m.grupo, C = m.corpo; if (!T || dt <= 0) return; if (A.morto || montado) { if (S.on) { S.on = 0; if (!montado) C.rotation.x = 0; C.rotation.z = 0; C.position.y = 0; S.pit = S.inc = S.desce = 0; } S.dir = null; for (const p of S.pes) p.on = p.ox = p.oz = p.dy = 0; return; } S.on = 1;
  const h = m.altura || 1.8, livre = !A.ac && v > .15, k = Math.min(1, dt * 10); if (S.dir === null) S.dir = dir; const w = lim(((dir - S.dir) % 6.2832 + 9.4248) % 6.2832 - 3.1416, .5) / dt; S.dir = dir; S.w += (lim(w, 5) - S.w) * k; const ac = (v - S.v) / dt; S.v = v;
  S.inc += (lim(-S.w * v * JEITO.inclina, .2) - S.inc) * k; C.rotation.z = S.inc; let s = 0, sx = Math.sin(g.rotation.y), cz = Math.cos(g.rotation.y); const gx = g.position.x, gz = g.position.z;
  if (T.quatro) { const L = Math.max(.4, (m.comp || .6) * .7); s = lim((piso(gx + sx * L, gz + cz * L) - piso(gx - sx * L, gz - cz * L)) / (2 * L), .55); } S.pit += ((T.quatro ? -Math.atan(s) : livre ? lim(ac * .012, .1) : 0) - S.pit) * k; C.rotation.x = S.pit; if (T.quatro) s = -Math.tan(S.pit);
  g.updateMatrixWorld(true);
  const ciclo = m.ap[A.nome], f = ciclo && livre ? (A.t - (A.fase[A.nome] || 0)) * 6.2832 : 0, am = livre && ciclo ? JEITO.quadril * (A.nome === A.p.run ? .6 : 1) : 0, y = -am * Math.cos(f), cv = lim(S.w * JEITO.curva, .4);
  if (am) { gira(T.quadril, y); gira(T.peito, -2 * y); } if (livre) { T.curva.forEach(o => gira(o, cv * .25)); T.pesc.forEach((o, i) => gira(o, ((i ? 0 : y) + cv * .8 / T.pesc.length))); }
  const R = S.ra; R[0] += (S.w - R[0]) * k; T.rabo.forEach((o, i) => { R[i + 1] += (R[i] - R[i + 1]) * Math.min(1, dt * 14); gira(o, lim(-R[i + 1] * JEITO.rabo, .3) + Math.sin((livre ? f : performance.now() / 700) - i * .7) * .05); });
  g.updateMatrixWorld(true);
  // pés
  const base = g.position.y, me = h * JEITO.solta; let desce = 0; const pes = S.pes, i0 = Math.floor(A.t * N) % N;
  S.cr += ((T.cria && livre && ciclo ? 1 : 0) - S.cr) * k;
  T.pernas.forEach((L, i) => { const p = pes[i]; L.fim.getWorldPosition(p.w ??= V()); if (T.cria && S.cr > .02) { const [ps, du, of] = T.cria, u = (A.t + of[i]) % 1, r = Math.max(0, (u - du) / (1 - du)), n = m.mz[i], zz = h * (n.z + ps * (u < du ? .5 - u / du : r * r * (3 - 2 * r) - .5)), xx = h * n.x; p.w.lerp(a.set(gx + xx * cz + zz * sx, base + h * (n.y + Math.sin(r * 3.1416) * .12) + zz * s, gz - xx * sx + zz * cz), S.cr); } const ap = livre && ciclo && ciclo[i][i0] && A.mix > .5; if (ap && !p.on) { p.on = 1; p.x = p.w.x + p.ox; p.z = p.w.z + p.oz; } if (ap) { p.ox = p.x - p.w.x; p.oz = p.z - p.w.z; const d = Math.hypot(p.ox, p.oz); if (d > me) { p.ox *= me / d; p.oz *= me / d; p.x = p.w.x + p.ox; p.z = p.w.z + p.oz; } } else { p.on = 0; const z = Math.exp(-dt * 12); p.ox *= z; p.oz *= z; }
    const x = p.w.x + p.ox, z = p.w.z + p.oz, av = (x - gx) * sx + (z - gz) * cz; p.dy += (lim(piso(x, z) - base - av * s, h * .22) - p.dy) * Math.min(1, dt * 16); if (p.dy < desce) desce = p.dy; });
  S.desce += (desce - S.desce) * k; if (Math.abs(S.desce) > .004 || C.position.y) { const d = S.desce - C.position.y; C.position.y = S.desce; g.updateMatrixWorld(true); for (const p of pes) p.w.y += d; }
  T.pernas.forEach((L, i) => { const p = pes[i], dy = p.dy - S.desce; if (Math.abs(p.ox) + Math.abs(p.oz) + Math.abs(dy) > .006 || S.cr > .02) alcanca(L, g0.set(p.w.x + p.ox, p.w.y + dy, p.w.z + p.oz)); });
}
