// LUTA: golpe carregado, golpe final, câmera lenta da esquiva perfeita, equilíbrio dos chefes, forma lendária e o caçador rival. Os números para mexer estão logo abaixo.
import * as THREE from 'three';
import { CLASSES, NV_MAX } from './dados.js';
import { G } from './estado.js';
import * as M from './jogo.js';
import * as R from './regras.js';
import * as E from './efeitos.js';
import { GOLPES } from './movimento.js';
import { empurra } from './mundo.js';
import { som, treme, fala } from './som.js';
export const CARGA = { segura: .35, cheia: 1, min: 1.1, max: 3.4, espera: 4, area: 3.4, pulo: 7 }; // segundos segurando, dano (x do ataque), espera, alcance da investida
export const FINAL = { comum: .28, chefe: .12, espera: 5, pulo: 7, cura: .06 };                     // abaixo de quanta vida dá para finalizar
export const EQ = { bas: .012, hab: .04, carga: .24, final: .1, cla: .003, dura: 6, dano: 2, folga: 12 }; // quanto cada golpe tira do equilíbrio do chefe (de 1)
export const FORMA = { nv: 10, dura: 15, bas: .014, hab: .035, carga: .08, final: .1, perfeito: .12, dor: .012, atq: .35, def: .25, vel: .15, respinga: .6, area: 3.4, asas: { baluarte: 'pluma', voz: 'pluma', tecelao: 'vhar', dancarino: 'brasa', quebra: 'brasa', sombra: 'corvo', falcoeiro: 'pluma', chamador: 'corvo' } };
export const CACA = { nv: 12, de: 420, ate: 780, tempo: 150 }; // nível, segundos entre um caçador e outro, quanto tempo ele insiste
const CACADORES = [['Brasa-Fria', 'sombra', 'valorense', 'f', 'Achei você. Ninguém foge de mim.'], ['Osso-Duro', 'quebra', 'rochalvo', 'm', 'Sua cabeça vale ouro!'], ['Silêncio', 'falcoeiro', 'plumario', 'm', 'Você não vai ouvir a flecha.'], ['Madame Corvina', 'tecelao', 'valorense', 'f', 'Que pena. Eu até gostava de você.'], ['Navalha', 'dancarino', 'valorense', 'm', 'Dance comigo!'], ['Muralha Negra', 'baluarte', 'rochalvo', 'm', 'Daqui você não passa.']];
const V = (x, y, z) => new THREE.Vector3(x, y, z), rn = (a, b) => a + Math.random() * (b - a), T = () => G.tela, dist = (a, b) => Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z), ang = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), meio = b => V(b.p.x, b.p.y + Math.min(2.6, b.altura * .55), b.p.z), longe = e => CLASSES[e.classe].alcance > 5;

// ---------- tempo: devagar por um instante (relógio de verdade, não o do jogo) ----------
let lentoAte = 0, quanto = 1; export const ritmo = () => performance.now() < lentoAte ? quanto : 1, lento = () => ritmo() < 1; export function devagar(s, k) { lentoAte = performance.now() + s * 1000; quanto = k; }
export function esquivou(e, desde) { if (desde > .22) return false; devagar(1.25, .3); ganha(FORMA.perfeito); T().numero(e, 'Perfeito!', 'crit'); som('bencao'); E.chao(0, e.p, 6, '#8fe0ff', .5); return true; } // só vale se rolou no último instante

// ---------- golpe carregado: segura o botão de ataque ----------
let preso = 0, ini = 0; export const apertado = () => !!preso;
export function aperta() { const e = G.eu; if (!e.vivo) return; if (podeFinal(e)) return final(e); M.ataca(); preso = 1; ini = G.t; }
function larga_(e) { e.carga = null; e.m?.anima.solta(); }
export function larga(nao) { const e = G.eu; if (!preso) return; preso = 0; const c = e.carga; if (!c) return; larga_(e); if (nao || !e.vivo) return; carregado(e, Math.min(1, (G.t - c.t) / CARGA.cheia)); }
export const carregando = e => e.carga ? Math.min(1, (G.t - e.carga.t) / CARGA.cheia) : 0;
function passaCarga(e) {
  if (e.carga) { if (!e.vivo || M.tem(e, 'atordoa') || e.desl || e.conj) { larga_(e); ini = G.t; return; } const c = e.carga, f = carregando(e); if (e.alvo?.vivo) e.dir = ang(e.p, e.alvo.p); if (f >= 1 && !c.ok) { c.ok = 1; som('centelha'); som('bencao'); treme(40, 0); const k = E.ELEM[M.elDe(e)]; E.chao(0, e.p, 3.2, k.c, .5); E.explode(e.maoPos?.() || meio(e), 16, { c: '#fff', c2: k.c, vel: 6, t: .32, d: .45, i: 4 }); } return; }
  if (!preso || !e.vivo || G.mont || G.cine || e.desl || e.conj || e.trava > 0 || e.golpeando > G.t && G.t - ini < .5 || M.tem(e, 'atordoa') || e.cd.carga > G.t || G.t - ini < CARGA.segura) return;
  const C = CLASSES[e.classe]; e.carga = { t: G.t }; e.atacando = false; e.pede = null; G.alvoPonto = G.caminho = null; if (!e.alvo?.vivo || !M.inimigos(e, e.alvo)) e.alvo = M.maisPerto(); som('conjura'); if (C.arma === 'arco') e.m?.anima.prende('bow-pull', .3, .55, 1.4); else if (C.mag) e.m?.anima.prende('cheer-two-arms', .2, .6, 1.4); else e.m?.anima.prende(...(C.arma === 'pesada' ? ['two-handed-overhead-slam', .1, .3, 1.6] : ['two-handed-overhead-slam', .12, .3, 1.6]));
}
// corre até o alvo num pulo curto; devolve quantos segundos leva
function investe(e, b, max) { const r = CLASSES[e.classe].alcance * .7 + b.raio, d = dist(e, b) - r; e.dir = ang(e.p, b.p); if (d <= .2 || d > max) return 0; const t = .2; e.desl = { x: Math.sin(e.dir) * d / t, z: Math.cos(e.dir) * d / t, t, corre: 1, rola: 1 }; som('vento'); return t; }
function carregado(e, f) {
  const C = CLASSES[e.classe], lg = longe(e), b = e.alvo?.vivo && M.inimigos(e, e.alvo) && dist(e, e.alvo) - e.alvo.raio < (lg ? C.alcance + 2 : CARGA.pulo) ? e.alvo : null; e.cd.carga = G.t + CARGA.espera; const el = M.elDe(e), K = E.ELEM[el], t0 = b && !lg ? investe(e, b, CARGA.pulo) : 0, g = GOLPES[lg ? C.arma === 'arco' ? 'arcoForte' : 'conjura' : C.arma === 'pesada' ? 'cravar' : C.arma === 'duplas' ? 'cruzado' : 'golpePesada'], d = g[4] / 1.35; e.trava = t0 + d * .85; e.golpeando = G.t + t0 + d; M.quando(t0 * .6, () => e.vivo && e.m?.anima.golpe(g, 1.35)); const cent = G.J.cent && G.J.it.ce >= 2; if (cent) G.J.it.ce -= 2;
  const mult = CARGA.min + (CARGA.max - CARGA.min) * f, raio = f >= 1 ? CARGA.area : 1.6, bate = p => { const L = M.naArea(e, p, raio); for (const x of L) M.dano(e, x, mult * (x === b || !b ? 1 : .6), { carga: f, cent }); E.estoura(V(p.x, p.y + 1, p.z), el); E.chao(0, p, raio + 1, K.c, .45); if (f >= 1) { K.chao(p, 2.6); E.coluna(p, .7, 6, K.c, .5); } som(f >= 1 ? 'explode' : 'pancada', p); treme(f >= 1 ? [40, 20, 60] : 30, 0); E.tela.treme = Math.max(E.tela.treme, .2 + .25 * f); if (L.length && !lg) { e.para = .11; L.forEach(x => { x.para = .11; }); } };
  M.quando(t0 + d * g[3], () => { if (!e.vivo) return; const frente = { x: e.p.x + Math.sin(e.dir) * 1.8, z: e.p.z + Math.cos(e.dir) * 1.8 }; if (!lg || !b) return bate(b?.vivo ? b.p.clone() : V(frente.x, M.piso(frente.x, frente.z), frente.z)); const chega = () => bate(b.p.clone()); if (C.arma === 'arco') { som('arco', e.p); E.flecha(e, b, chega, 0, el); } else { som('centelha', e.p); E.bolinha(e, b, chega, K.c); } });
}

// ---------- golpe final: inimigo quase caindo ----------
const grande = b => b.mon?.chefe || b.lorde || b.duelo;
export const podeFinal = e => { const b = e.alvo; return !!(b && b.vivo && e.vivo && !b.imune && b.st && b.tipo !== 'portao' && b.tipo !== 'npc' && !G.mont && !G.cine && !e.desl && !e.conj && !M.tem(e, 'atordoa') && !(e.cd.final > G.t) && M.inimigos(e, b) && b.hp / b.st.hpM < (grande(b) ? FINAL.chefe : FINAL.comum) && dist(e, b) - b.raio < (longe(e) ? CLASSES[e.classe].alcance : FINAL.pulo)); };
function final(e) {
  const b = e.alvo, C = CLASSES[e.classe], lg = longe(e), el = M.elDe(e), K = E.ELEM[el], t0 = lg ? 0 : investe(e, b, FINAL.pulo), g = GOLPES[lg ? C.arma === 'arco' ? 'arcoForte' : 'conjura' : 'pesado'], d = g[4] / 1.5, bate = t0 + d * g[3]; preso = 0; if (e.carga) larga_(e); e.cd.final = G.t + FINAL.espera; e.dir = ang(e.p, b.p); e.rola = G.t + bate + .5; e.escapou = 1; e.trava = bate + .35; e.golpeando = G.t + t0 + d; e.pede = null;
  b.conj = null; b.trava = bate + .6; b.ef.atordoa = { t: G.t + bate + .6, a: e }; b.m?.anima.solta(); G.cine = { t: G.t, f: bate + .75, fim: 1, lado: Math.random() < .5 ? 1 : -1 }; som('critico'); E.chao(1, b.p, b.raio + 1.6, '#ff5a3a', bate + .2); M.quando(t0 * .5, () => e.vivo && e.m?.anima.golpe(g, 1.5));
  const fim = () => { if (!b.vivo) return; const p = b.p.clone(), m = meio(b); devagar(.5, .3); M.dano(e, b, 1, { final: 1 }); E.estoura(m, el); E.explode(m, 30, { c: '#fff', c2: K.c, vel: 11, t: .5, d: .7, i: 4 }); K.chao(p, 2.4); E.chao(0, p, 4.5, K.c, .6); som('explode', p); treme([50, 30, 90], 0); E.tela.treme = Math.max(E.tela.treme, .45); if (e.vivo) M.cura(e, e, FINAL.cura); T().numero(e, 'Golpe final!', 'poder'); };
  M.quando(bate, () => { if (!e.vivo) return; if (!lg) return fim(); if (C.arma === 'arco') E.flecha(e, b, fim, 0, el); else E.bolinha(e, b, fim, K.c); });
}

// ---------- equilíbrio do chefe ----------
export const temEq = b => !!(b.mon?.chefe && b.tipo !== 'portao' || b.lorde), quebrado = b => b.queb > G.t, vezes = b => quebrado(b) ? EQ.dano : 1;
function quebra(b) { b.eq_ = 1; b.queb = G.t + EQ.dura; b.folga = G.t + EQ.dura + EQ.folga; b.conj = null; b.trava = 0; b.desl = null; b.ef.atordoa = { t: G.t + EQ.dura }; b.m?.anima.solta(); som('explode', b.p); som('critico'); treme([60, 40, 100], 0); E.tela.treme = .7; E.chao(0, b.p, b.raio + 6, '#ffd25a', .8); E.explode(meio(b), 34, { c: '#ffe9a8', c2: '#ff9a2a', vel: 9, t: .5, d: .8, i: 4 }); T().aviso('Quebrou!', b.nome + ' recebe o dobro de dano'); fala('quebrou'); }
// chamado a cada dano que acertou (jogo.js)
export function bateu(a, b, o) {
  const eu = G.eu, t = o.final ? 'final' : o.carga !== undefined ? 'carga' : o.basico ? 'bas' : 'hab'; if (a === eu) ganha(FORMA[t] * (t === 'carga' ? .3 + .7 * o.carga : 1)); if (b === eu) ganha(FORMA.dor);
  if (b.vivo && a.lado === 'nos' && temEq(b) && !quebrado(b) && !(b.folga > G.t)) { b.eq_ = (b.eq_ ?? 1) - (a === eu ? EQ[t] * (t === 'carga' ? .25 + .75 * o.carga : 1) : EQ.cla); b.eqT = G.t; if (b.eq_ <= 0) quebra(b); }
}

// ---------- forma lendária ----------
const ganha = v => { const e = G.eu; if (e.tr || G.J.nv < FORMA.nv) return; const a = e.fo || 0; e.fo = Math.min(1, a + v); if (a < 1 && e.fo >= 1) { som('nivel'); treme([30, 40, 30], 0); T().dica(T().toque ? 'Forma lendária pronta! Toque no botão dourado' : 'Forma lendária pronta! Aperte Z'); } };
export const forma = e => e.tr ? Math.max(0, (e.trAte - G.t) / FORMA.dura) : e.fo || 0, formaPronta = e => e.fo >= 1 && !e.tr;
export function transforma() { const e = G.eu; if (!e.vivo || !formaPronta(e) || G.cine || e.conj || e.desl) return; const c = CLASSES[e.classe].cor; M.apeia(); if (e.carga) larga_(e); e.fo = 0; e.tr = 1; e.trAte = G.t + FORMA.dura; e.bf = e.bf.filter(x => x.id !== 'forma'); e.bf.push({ id: 'forma', atq: FORMA.atq, def: FORMA.def, vel: FORMA.vel, t: e.trAte, d: FORMA.dura }); M.conta(e); M.refaz(e); M.cura(e, e, .25); e.trava = .7; e.rola = G.t + .8; e.escapou = 1; e.m?.anima.golpe(GOLPES.rugido, 2.2); som('evolui'); treme([40, 40, 40, 40, 120], 0); devagar(.5, .45); E.nivel(e); E.coluna(e.p, 1.6, 13, c, 1.2, { segue: e }); E.chao(0, e.p, 9, '#ffe9a8', .9); E.explode(meio(e), 46, { c: '#ffe9a8', c2: c, vel: 12, t: .5, d: 1, i: 4 }); E.tela.treme = .6; for (const x of M.naArea(e, e.p, 6)) M.dano(e, x, 1.5); T().numero(e, 'Forma lendária!', 'poder'); }
function passaForma(e) { if (!e.tr || e.vivo && e.trAte > G.t) return; if (!e.vivo) { e.trAte = 0; return; } e.tr = 0; e.fo = 0; e.bf = e.bf.filter(x => x.id !== 'forma'); M.conta(e); M.refaz(e); som('sumir'); E.chao(0, e.p, 3, '#ffe9a8', .5); }
export const espalha = (e, b, cent) => { for (const x of M.naArea(e, b.p, FORMA.area)) if (x !== b) M.dano(e, x, FORMA.respinga, { cent, eco: 1 }); E.chao(0, b.p, FORMA.area, CLASSES[e.classe].cor, .35); }; // na forma lendária o golpe comum pega em volta

// ---------- caçador rival ----------
let cac = null, prox = 0; export const cacador = () => cac; const ficha = () => G.J.cac ??= { i: 0, f: 0, v: 0 };
export const chamaCacador = () => { prox = G.t; }; // para teste
function soltaCacador() {
  const e = G.eu, F = ficha(), [nome, classe, povo, gen, frase] = CACADORES[F.i % CACADORES.length], f = Math.min(5, F.f); let p = null; for (let k = 0; k < 30 && !p; k++) { const a = rn(0, 6.28), q = { x: e.p.x + Math.sin(a) * 21, z: e.p.z + Math.cos(a) * 21 }, y = M.piso(q.x, q.z); if (y > .3 && Math.abs(y - e.p.y) < 5) p = q; } if (!p) { prox = G.t + 20; return; } empurra(p, .6);
  cac = M.rival(F.i, p.x, p.z, { nome, classe, povo, gen, nv: Math.min(NV_MAX + 5, G.J.nv + Math.min(3, f)), eq: R.vestir(classe, G.J.nv, 1, 3 + f), capa: 'noite', duelo: 1, tmp: 1, cac: 1, alvo: e, mult: { hp: 5.5 * (1 + .25 * f), atq: .62 * (1 + .1 * f) } }); cac.ate = G.t + CACA.tempo; cac.dir = ang(cac.p, e.p); E.coluna(cac.p, .9, 7, '#ff3a3a', 1); E.chao(1, cac.p, 2.4, '#ff3a3a', 1.4); som('trompa'); treme([60, 60, 60], 0); T().aviso(nome + ' veio atrás de você!', f ? 'Voltou mais forte' : 'Um caçador dos Corvos'); M.quando(1.2, () => { if (cac?.vivo) { M.papo(cac, frase); fala('caca' + F.i % CACADORES.length, { solo: 1 }); } });
}
function vaiEmbora(t) { const c = cac; cac = null; prox = G.t + rn(CACA.de, CACA.ate); if (!c) return; if (G.ents.includes(c)) { if (c.fera) M.some(c.fera); E.coluna(c.p, .9, 6, '#3a2a4a', .8); M.some(c); } if (t) T().dica(t); }
export function morreu(b, a) { // true = não há mais nada a fazer
  const J = G.J; if (b === G.eu) { if (cac?.vivo && dist(cac, b) < 30) { const c = cac; ficha().f++; M.papo(c, 'Da próxima vez, traga mais gente.'); fala('cacaV', { eco: 1 }); M.quando(3, () => { if (cac === c) vaiEmbora(); }); } return; }
  if (b !== cac) return; const F = ficha(), v = Math.round((300 + 60 * J.nv) * (1 + .5 * Math.min(5, F.f))); cac = null; prox = G.t + rn(CACA.de, CACA.ate); if ((a.dono || a).lado !== 'nos') return; J.ouro += v; J.it.pg += 2; M.recebe(R.novoItem(R.vaga(), R.grauDe(J.nv), Math.random() < .3 + .15 * F.f ? 2 : 1)); T().aviso(b.nome + ' caiu!', '+' + v.toLocaleString('pt-BR') + ' de ouro, 2 pergaminhos e um item'); som('nivel'); F.i++; F.f = 0; F.v++; M.grava();
}
function passaCaca(e) {
  if (cac) { if (G.desafio || G.cerco) return vaiEmbora(); if (!cac.vivo) return; if (G.t > cac.ate || dist(cac, e) > 70) vaiEmbora(cac.nome + ' perdeu a sua pista'); return; }
  if (!prox) prox = G.t + rn(240, 420); if (G.t < prox) return; if (G.J.nv < CACA.nv || G.J.tut !== undefined || G.desafio || G.cerco || G.cine || !e.vivo || G.chefe || G.evento && dist(G.evento.b, e) < 60 || G.regiao?.seguro || e.p.x > 600) { prox = G.t + 15; return; } soltaCacador();
}

// ---------- a cada passo e a cada quadro ----------
export function passa(dt) { const e = G.eu; passaCarga(e); passaForma(e); passaCaca(e); for (const b of G.ents) if (b.eq_ < 1 && b.vivo && G.t - (b.eqT || 0) > 5) b.eq_ = Math.min(1, b.eq_ + dt * .02); }
export function desenha(dt) {
  const e = G.eu; if (!e.m) return; const p = e.m.grupo.position; if (e.carga) { const f = carregando(e), c = E.ELEM[M.elDe(e)].c, m = e.maoPos(); for (let i = Math.random() < dt * (20 + 40 * f) ? 1 : 0; i > 0; i--) { const a = rn(0, 6.28), r = 1.5; E.sp({ p: V(m.x + Math.cos(a) * r, m.y + rn(-.8, .8), m.z + Math.sin(a) * r), v: V(-Math.cos(a) * 5, 0, -Math.sin(a) * 5), c, t: .18 + .15 * f, d: .28, i: 4 }); } E.sp({ p: m, c: f >= 1 ? '#fff' : c, t: .35 + .5 * f, d: .07, i: 0 }); }
  if (e.tr && e.vivo) { const c = CLASSES[e.classe].cor; if (Math.random() < dt * 34) { const a = rn(0, 6.28), r = rn(.4, .9); E.sp({ p: V(p.x + Math.cos(a) * r, p.y + .1, p.z + Math.sin(a) * r), v: V(0, rn(1.6, 3.4), 0), c: Math.random() < .5 ? '#ffe9a8' : c, c2: c, t: .24, d: .9, i: 4 }); } }
  for (const b of G.ents) if (b.queb > G.t - .5 && b.m) { const w = quebrado(b) && b.vivo ? .13 : 0, c = b.m.corpo; c.rotation.z += (w - c.rotation.z) * Math.min(1, dt * 7); }
}
