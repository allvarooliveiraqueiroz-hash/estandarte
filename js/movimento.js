// MOVIMENTO: toca os movimentos prontos (mod/anim.bin e os que vêm dentro dos .glb) em qualquer corpo.
// Quer trocar o golpe de uma arma ou habilidade? Mexa em BASICO e GOLPES, logo abaixo.
import { movimentos, MBUF_ } from './herois.js';

// [clipe, começo, fim, ponto do acerto (0-1), segundos]  — começo e fim são partes do clipe
export const BASICO = {
  espadaEscudo: [['sword-attack', .08, .72, .4, .95], ['sword-regular-c', .28, .8, .36, .85], ['sword-regular-combo', .1, .42, .5, .9]],
  duplas: [['dual-wield-combo', .04, .5, .32, .8], ['dual-wield-cross-slash', .06, .7, .44, .85], ['dual-wield-combo', .42, .92, .42, .85], ['one-hand-slash-combo', .04, .5, .45, .75]],
  adagas: [['dagger-stab', .12, .62, .45, .55], ['one-hand-slash-combo', .06, .42, .5, .55], ['spear-thrust', .14, .62, .46, .55]],
  pesada: [['two-handed-horizontal-swing', .1, .82, .4, 1.15], ['two-handed-overhead-slam', .08, .82, .53, 1.2]],
  arco: [['bow-pull', .1, .55, .82, .95, 'bow-release']],
  cajado: [['spell-simple-shoot', 0, 1, .25, .8], ['staff-combo', .05, .45, .55, .9]], cetro: [['spell-simple-shoot', 0, 1, .25, .8], ['sword-attack', .08, .72, .4, .9]],
};
export const GOLPES = { // por habilidade (campo "anim" em dados.js); giro = voltas do corpo inteiro
  escudo: ['shield-oneshot', .05, .95, .32, .75], grito: ['power-burst', .05, .42, .55, 1], giro: ['two-handed-horizontal-swing', .12, .85, .42, .85, 0, 2], pesado: ['jump-attack', .16, .92, .47, 1.15], cravar: ['two-handed-overhead-slam', .08, .85, .53, 1.1],
  estocada: ['dagger-stab', .1, .7, .42, .55], cruzado: ['dual-wield-cross-slash', .06, .75, .42, .75], duplo: ['dual-wield-combo', .04, .92, .3, 1], arcoForte: ['bow-pull', .1, .6, .85, .9, 'bow-release'], arcoAlto: ['bow-pull', .1, .6, .85, .9, 'bow-release'], rola: ['roll', .04, .86, .5, .56], recuo: ['dodge-back', .05, .95, .3, .6],
  conjura: ['spell-simple-shoot', 0, 1, .2, .6], conjuraAlto: ['sword-attack', .1, .75, .4, .8], golpePesada: ['two-handed-overhead-slam', .08, .85, .53, 1.05], soco: ['zombie-scratch', .1, .75, .42, 1], socoChao: ['attack-ground-pound', .28, .72, .55, 1.3], rugido: ['zombie-yell', .1, .8, .4, 1.8], vitoria: ['cheer-two-arms', 0, 1, .5, 1.6], aceno: ['greeting', .05, .7, .5, 2.6], conversa: ['idle-talking', 0, 1, .5, 3.6],
};
// como cada tipo de arma fica parado, em guarda e corre: [parado, guarda, anda, corre, velocidade natural da corrida]
export const POSTURA = { espadaEscudo: ['idle-a', 'idle-shield', 'walk', 'sprint', 6.2], duplas: ['idle-a', 'one-hand-weapon-idle', 'walk', 'sprint', 6.2], adagas: ['idle-subtle', 'fighting-idle', 'walk', 'run-anime', 6.4], pesada: ['polearm-idle', 'polearm-idle', 'walk', 'polearm-run', 5.6], arco: ['idle-a', 'idle-a', 'walk', 'sprint', 6.2], cajado: ['polearm-idle', 'polearm-idle', 'walk', 'polearm-run', 5.6], cetro: ['idle-a', 'idle-a', 'walk', 'jog', 4.4], nada: ['idle-subtle', 'fighting-idle', 'walk', 'jog', 4.2] };

export function clipe(rig, nome) { const c = rig.clipes[nome]; if (c && !c.Q) { const [b, o] = MBUF_(); c.Q = new Int16Array(b, o + c.q, c.f * rig.ossos.length * 4); c.P = c.p.map(([i, p]) => [i, new Float32Array(b, o + p, c.f * 3)]); } return c; }
export const rigDe = n => movimentos().rig[n];
function amostra(n, c, t, out, pos) { // t de 0 a 1
  const f = Math.min(1, Math.max(0, t)) * (c.f - 1), a = f | 0, b = Math.min(c.f - 1, a + 1), u = f - a, Q = c.Q, A = a * n * 4, B = b * n * 4;
  for (let i = 0; i < n * 4; i += 4) { const x = Q[A + i], y = Q[A + i + 1], z = Q[A + i + 2], w = Q[A + i + 3], X = Q[B + i], Y = Q[B + i + 1], Z = Q[B + i + 2], K = Q[B + i + 3], s = x * X + y * Y + z * Z + w * K < 0 ? -u : u, v = 1 - u, p = x * v + X * s, q = y * v + Y * s, r = z * v + Z * s, k = w * v + K * s, l = 1 / Math.sqrt(p * p + q * q + r * r + k * k); out[i] = p * l; out[i + 1] = q * l; out[i + 2] = r * l; out[i + 3] = k * l; }
  for (const [i, P] of c.P) for (let k = 0; k < 3; k++) pos[i * 3 + k] = P[a * 3 + k] * (1 - u) + P[b * 3 + k] * u;
}
const suave = x => x * x * (3 - 2 * x);
export class Anima { // ossos: lista de Bones na ordem do rig. post: {idle,guarda,walk,run,vRun,vWalk,morre,hit}
  constructor(rig, ossos, post, o = {}) {
    this.rig = rig; this.o = ossos; this.p = post; this.fix = o.fix; const n = this.n = rig.ossos.length; this.q = new Float32Array(n * 4); this.q0 = new Float32Array(n * 4); this.pos = new Float32Array(n * 3); this.pos0 = new Float32Array(n * 3); this.t = Math.random(); this.vel = 0; this.emGuarda = false; this.ac = null; this.nome = ''; this.mix = 1; this.durMix = .2; this.giro = 0; this.morto = false; this.temPos = [...new Set(Object.values(rig.clipes).flatMap(c => (c.P || c.p).map(p => p[0])))];
    ossos.forEach((b, i) => { if (b) b.position.toArray(this.pos, i * 3); }); this.troca(post.idle, 0);
  }
  troca(nome, dur = .18, t = 0) { if (!clipe(this.rig, nome)) { nome = this.p.idle; } this.q0.set(this.q); this.pos0.set(this.pos); this.mix = dur ? 0 : 1; this.durMix = dur || .01; this.nome = nome; this.c = clipe(this.rig, nome); this.t = t; }
  poe(nome, t) { if (this.nome !== nome) this.troca(nome, 0); this.mix = 1; amostra(this.n, this.c, t, this.q, this.pos); this.aplica(); } // coloca num ponto exato (usado para medir o passo)
  // toca uma vez. a = [clipe, começo, fim, acerto, segundos, depois, voltas]; vel acelera
  golpe(a, vel = 1, noAcerto, laco) { if (this.morto) return 0; if (!clipe(this.rig, a[0])) a = this.p.ataque || [this.p.idle, 0, 1, .4, .8]; const d = a[4] / vel; this.troca(a[0], Math.min(.13, d * .22), a[1]); this.ac = { a, d, x: 0, cb: noAcerto, laco }; return d; }
  prende(nome, i = 0, f = 1, dur = 1) { if (this.morto) return; this.troca(nome, .2, i); this.ac = { a: [nome, i, f, 9, dur], d: dur, x: 0, laco: 1 }; } // fica repetindo (conjurando)
  solta() { if (this.ac) { this.ac = null; this.nome = ''; } }
  apanha() { if (!this.ac && !this.morto && this.p.hit) this.golpe(this.p.hit); }
  morre() { this.ac = null; this.morto = true; this.giro = 0; const m = this.p.morre || ['death-b', 0, 1, 0, 1.6]; this.troca(m[0], .12, m[1]); this.md = m; this.mx = 0; }
  revive() { this.morto = false; this.nome = ''; }
  atualiza(dt) {
    const P = this.p; let t;
    if (this.morto) { this.mx = Math.min(1, this.mx + dt / this.md[4]); t = this.md[1] + (this.md[2] - this.md[1]) * this.mx; }
    else if (this.ac) { const c = this.ac; c.x += dt / c.d; const a = c.a; if (a[6]) this.giro = suave(Math.min(1, Math.max(0, (c.x - .15) / .7))) * a[6] * 6.2832; if (c.cb && c.x >= a[3]) { const f = c.cb; c.cb = null; f(); if (a[5] && this.ac === c) { this.troca(a[5], .05, 0); c.solto = 1; c.x0 = c.x; } } if (c.x >= 1) { if (c.laco) c.x %= 1; else if (a[5] && !c.fim) { c.fim = 1; if (!c.solto) { this.troca(a[5], .05, 0); c.solto = 1; } c.x = .5; c.x0 = .5; } else { this.ac = null; this.giro = 0; this.nome = ''; } } if (this.ac) t = c.solto ? (c.x - c.x0) * .8 : a[1] + (a[2] - a[1]) * Math.min(1, c.x); }
    if (!this.ac && !this.morto) { const v = this.vel, q = v > (this.corta ?? P.corta ?? 2.4) * (this.nome === P.run ? .85 : 1) ? P.run : v > .15 ? P.walk : this.emGuarda ? P.guarda || P.idle : P.idle; if (q !== this.nome) { const mesmo = (q === P.run || q === P.walk) && (this.nome === P.run || this.nome === P.walk); this.troca(q, .2, mesmo ? (this.t - (this.fase?.[this.nome] || 0) + (this.fase?.[q] || 0) + 1) % 1 : q === P.idle || q === P.guarda ? Math.random() : 0); } const nt = this.nat?.[q], tx = q === P.run ? v / (nt || P.vRun) : q === P.walk ? v / (nt || P.vWalk) : 1; this.t = (this.t + dt * Math.min(this.max || 2.6, Math.max(.4, tx)) / this.c.d) % 1; t = this.t; }
    amostra(this.n, this.c, t, this.q, this.pos);
    if (this.mix < 1) { this.mix = Math.min(1, this.mix + dt / this.durMix); const u = suave(this.mix), v = 1 - u, A = this.q0, B = this.q; for (let i = 0; i < B.length; i += 4) { const s = A[i] * B[i] + A[i + 1] * B[i + 1] + A[i + 2] * B[i + 2] + A[i + 3] * B[i + 3] < 0 ? -v : v, x = A[i] * s + B[i] * u, y = A[i + 1] * s + B[i + 1] * u, z = A[i + 2] * s + B[i + 2] * u, w = A[i + 3] * s + B[i + 3] * u, l = 1 / (Math.sqrt(x * x + y * y + z * z + w * w) || 1); B[i] = x * l; B[i + 1] = y * l; B[i + 2] = z * l; B[i + 3] = w * l; } for (const i of this.temPos) for (let k = i * 3; k < i * 3 + 3; k++) this.pos[k] = this.pos0[k] * v + this.pos[k] * u; }
    this.aplica();
  }
  aplica() {
    const O = this.o, q = this.q; for (let i = 0; i < O.length; i++) if (O[i]) O[i].quaternion.set(q[i * 4], q[i * 4 + 1], q[i * 4 + 2], q[i * 4 + 3]);
    for (const i of this.temPos) if (O[i]) { if (this.fix) this.fix(O[i], this.pos, i * 3); else O[i].position.set(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]); }
  }
}
// liga o animador num herói
export function animaHeroi(h, arma) {
  const rig = rigDe('gente'), P = POSTURA[arma || h.armaTipo || 'nada'], f = h.q.gen === 'f', r = h.r.esq.o.find(b => b.n === 'pelvis').t, k = r[2] / .9165;
  return h.anima = new Anima(rig, rig.ossos.map(n => h.ossos[n]), { idle: P[0], guarda: P[1], walk: P[2], run: f && P[3] === 'sprint' ? 'run-female' : P[3], vRun: P[4], vWalk: 1.5, hit: ['hit-chest', 0, 1, .5, .32], morre: ['death-b', 0, 1, 0, 1.7] }, { fix: (b, p, i) => b.position.set(r[0] + p[i] * k, r[1] + (p[i + 1] - .0503) * k, r[2] + (p[i + 2] - .9165) * k) });
}
export function pose(h, nome, t) { const A = h.anima || animaHeroi(h); if (A.rig.clipes[nome]) { A.troca(nome, 0); A.ac = { a: [nome, t, t, 9, 1], d: 1, x: 0 }; A.atualiza(0); } }
