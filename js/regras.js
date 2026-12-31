// REGRAS: contas do jogo. Quer mais fácil/difícil, subir de nível mais rápido, mais tesouro? É aqui.
import { CLASSES, POVOS, GRAUS, RARO, BONUS_RARO, NV_MAX, CONJUNTO, LENDAS } from './dados.js';
export const AJUSTE = { xp: 1, ouro: .7, vidaBicho: 1, forcaBicho: 1, tesouro: 1, danoChefe: 1 };
export const xpBicho = nv => Math.round(14 * nv ** 1.7 * AJUSTE.xp), xpNv = nv => Math.round(14 * nv ** 1.7 * (8 + nv * 1.3) * (nv < 10 ? 1 : Math.min(2, 1 + (nv - 9) * .12)));
export const grauDe = nv => { let g = 0; GRAUS.forEach((x, i) => { if (nv >= x.nv) g = i; }); return g; };
const nvG = g => GRAUS[g].nv;
export function forca(it) { if (!it) return 0; const n = nvG(it.g), m = RARO[it.r].m * (1 + it.e * .07); const [a, b] = PESO[it.v]; return Math.round((a + n * b) * m); }
const PESO = { arma: [5, 1.6], armadura: [5, 1.5], elmo: [1, .3], luvas: [1, .3], botas: [1, .3], joia: [18, 9] }; // força = 1º + nível do grau × 2º
// quantas peças do mesmo grau e o bônus que dão
export function conjunto(eq) { const c = {}; let g = -1, n = 0; for (const v of CONJUNTO.pecas) { const it = eq[v]; if (it) { c[it.g] = (c[it.g] || 0) + 1; if (c[it.g] > n || c[it.g] === n && it.g > g) { n = c[it.g]; g = it.g; } } } return { n, g, b: CONJUNTO[n] || {} }; }
export const falta = (eq, g) => CONJUNTO.pecas.find(v => eq[v]?.g !== g); // peça que falta para fechar o conjunto
export const nomeItem = (it, classe) => { const n = { arma: { espadaEscudo: 'Espada e Escudo', adagas: 'Adagas', arco: 'Arco', duplas: 'Lâminas Gêmeas', pesada: 'Malho', cajado: 'Cajado', cetro: 'Cetro' }[CLASSES[classe].arma], armadura: 'Armadura', elmo: 'Elmo', luvas: 'Luvas', botas: 'Botas', joia: 'Amuleto' }[it.v]; return n + ' ' + (it.el ? LENDAS[it.el].nome : 'de ' + GRAUS[it.g].nome) + (it.e ? ' +' + it.e : ''); };
const PC = { atq: .05, def: .08, hp: .07, crit: .04, vel: .05 };
export function novoItem(v, g, r = 0) { const b = [], k = Object.keys(BONUS_RARO); for (let i = 0; i < Math.min(3, r); i++) { const s = k.splice(Math.floor(Math.random() * k.length), 1)[0]; b.push([s, Math.round(PC[s] * (.7 + Math.random() * .6) * 100) / 100]); } const it = { id: Math.random().toString(36).slice(2, 9), v, g, r, e: 0, b }; if (r === 3 && v === 'arma') it.el = Object.keys(LENDAS)[Math.floor(Math.random() * 3)]; return it; }
export const precoItem = it => Math.round(GRAUS[it.g].preco * { arma: 1, armadura: .8, elmo: .4, luvas: .4, botas: .4, joia: .7 }[it.v] * RARO[it.r].m), vendaItem = it => Math.round(precoItem(it) * .28 * (1 + it.e * .1));
// encantar: garantido até o +3; do +4 ao +9, se falhar volta para o +3; do +10 em diante, se falhar a peça QUEBRA (a pedra de proteção salva)
export const ENC_MAX = 20, ENC_QUEBRA = 10, chance = (e, of = 0) => e < 3 ? 1 : Math.min(.95, Math.max(.15, .72 - (e - 3) * .05) + of);
export const precos = nv => ({ pv: 8 + nv * 3, pm: 8 + nv * 3, ce: 1 + Math.round(nv * .25), pg: Math.round(60 + nv * 8 + nv * nv * 2), pt: Math.round(1500 + nv * 160) });
// atributos de gente (jogador e robôs)
export function atributos(p, bf = []) {
  const C = CLASSES[p.classe], P = POVOS[p.povo], B = C.base, L = p.nv, b = { atq: 0, def: 0, hp: 0, crit: 0, vel: 0, esq: 0, regen: 0, regmp: 0 }; for (const v in p.eq) for (const [s, x] of p.eq[v]?.b || []) b[s] += x; for (const f of [conjunto(p.eq).b, ...bf]) for (const k in f) if (k in b) b[k] += f[k]; const t = 1 + (p.tier || 0) * .05;
  return { hpM: Math.round(((95 + 27 * L + .62 * L * L) * B.hp + forca(p.eq.joia)) * (1 + b.hp + (P.bonus.hp || 0)) * t), mpM: Math.round((75 + 10 * L) * B.mp * t), atq: ((10 + 3.2 * L + .06 * L * L) * B.atq + forca(p.eq.arma)) * (1 + b.atq) * t, def: ((9 + 2.4 * L) * B.def + CONJUNTO.pecas.reduce((a, v) => a + forca(p.eq[v]), 0)) * (1 + b.def) * t, vel: B.vel * (1 + b.vel + (P.bonus.vel || 0)), crit: B.crit + b.crit, critB: 1.8 + (P.bonus.crit || 0), mov: 6.3 * (1 + b.vel * .35 + (P.bonus.vel || 0)), esq: .03 + b.esq, regen: b.regen, regmp: b.regmp };
}
export function atribBicho(m, nv) { const c = m.chefe; return { hpM: Math.round((58 + 18 * nv + .27 * nv * nv) * m.hp * (c ? 8 : 1) * AJUSTE.vidaBicho), mpM: 1, atq: (6.5 + 2 * nv + .032 * nv * nv) * m.atq * AJUSTE.forcaBicho * (c ? AJUSTE.danoChefe : 1), def: (9 + 2.5 * nv) * (c ? 1.25 : 1), vel: c ? .7 : .72, crit: .05, critB: 1.5, mov: m.vel, esq: .02, regen: 0, regmp: 0 }; }
export const defende = (atacanteNv, def) => { const K = 60 + 10 * atacanteNv; return K / (K + def); };
const SORTEIO = ['arma', 'arma', 'armadura', 'armadura', 'elmo', 'luvas', 'botas', 'joia'];
export const vaga = () => SORTEIO[Math.floor(Math.random() * SORTEIO.length)];
export function tesouro(m, nv, bonus = 0) { // o que cai de um monstro
  const g = grauDe(nv + 1), t = AJUSTE.tesouro * (1 + bonus), r = Math.random, L = []; const o = { ouro: Math.round((3 + nv * 1.7 + r() * nv * 1.8) * (m.chefe ? 22 : 1) * AJUSTE.ouro * (1 + bonus)), it: L, pg: 0, ce: 0, pv: 0 }; const v = () => SORTEIO[Math.floor(r() * SORTEIO.length)];
  if (m.chefe) { L.push(novoItem(v(), g, 1 + (r() < .45 ? 1 : 0))); if (r() < .6) L.push(novoItem(v(), g, 1)); o.pg = 2 + Math.floor(r() * 3); o.ce = 80; o.pv = 5; } else { if (r() < .11 * t) L.push(novoItem(v(), Math.max(0, g - (r() < .35 ? 1 : 0)), r() < .17 ? r() < .2 ? 2 : 1 : 0)); if (r() < .045 * t) o.pg = 1; if (r() < .22 * t) o.ce = 5 + Math.floor(r() * 12); if (r() < .13 * t) o.pv = 1; } return o;
}
export const vestir = (classe, nv, r = 0, e = 0) => { const g = grauDe(nv), f = v => ({ ...novoItem(v, g, r), e }); return Object.fromEntries(Object.keys(PESO).map(v => [v, f(v)])); };
export const tierDe = nv => nv >= 35 ? 3 : nv >= 20 ? 2 : nv >= 10 ? 1 : 0; export const limite = n => Math.min(NV_MAX, Math.max(1, n));
