// MASCOTE: o filhote que anda com você. Segue, luta, junta moedas do chão e sobe de nível. Não morre. Nomes, preços e poderes ficam em dados.js (MASCOTES).
import * as THREE from 'three';
import { MASCOTES } from './dados.js';
import { G } from './estado.js';
import * as M from './jogo.js';
import * as E from './efeitos.js';
import { criaBicho, carregaBicho, FORMAS } from './bichos.js';
import { empurra } from './mundo.js';
import { passos } from './passos.js';
import { som } from './som.js';
export const NV_M = 30, xpM = n => 6 + 3 * n, fase = n => n >= 20 ? 2 : n >= 10 ? 1 : 0, ficha = id => (G.J.masc ??= {})[id] ??= { nv: 1, xp: 0 }, escala = nv => 1 + (nv - 1) * .1;
export const forca = nv => .12 + nv * .006, sacola = nv => .15 + nv * .01; // dano (parte do seu ataque) e moedas a mais
export const bonus = () => { const id = G.J.usa?.p, x = MASCOTES[id]; if (!x) return null; const k = escala(ficha(id).nv), o = {}; for (const s in x.b) o[s] = x.b[s] * k; return o; };
const V = (x, y, z) => new THREE.Vector3(x, y, z), rn = (a, b) => a + Math.random() * (b - a), T = () => G.tela; let a = null, carr = 0; const busca = [];
function tira() { if (!a) return; a.m.grupo.removeFromParent(); a.m.mats.forEach(m => m.dispose()); a.m.sk?.dispose(); a = null; busca.length = 0; }
function traz(id) { const x = MASCOTES[id], f = fase(ficha(id).nv); carr = 1; carregaBicho(FORMAS[x.forma].g).then(() => { carr = 0; if (G.J.usa.p !== id || a) return; const m = criaBicho(x.forma, 1 + f * .22, { leve: G.leve }), h = Object.values(m.ossos).find(o => o.isBone && /^(head|cabeca)$/i.test(o.name)) || Object.values(m.ossos).find(o => o.isBone && /head/i.test(o.name) && !/end|top/i.test(o.name)); h?.scale.setScalar(1.3); m.anima.max = Math.max(m.anima.max || 0, 3.6); const e = G.eu, p = e.p.clone(); p.x += 1.4; a = { id, f, m, masc: 1, tipo: 'mascote', lado: 'nos', dono: e, vivo: true, p, dir: e.dir, v: 0, vs: 0, atT: 0, trava: 0, n: 0, raio: .4, altura: m.altura, st: {}, ef: {}, bf: [] }; G.cena.add(m.grupo); m.grupo.position.copy(p); E.chao(1, p, 1.3, E.ELEM[x.el].c, .9); som('bencao'); }).catch(() => { carr = 0; }); }
export const troca = () => { if (a && a.id !== G.J.usa.p) tira(); };
export const quem = () => a; // para teste
// chamado quando um inimigo seu cai
export function caiu(b, ouro, chefe) { const id = G.J.usa?.p; if (!MASCOTES[id]) return; const F = ficha(id); if (F.nv < NV_M) { F.xp += chefe ? 15 : 1; let s = 0; while (F.nv < NV_M && F.xp >= xpM(F.nv)) { F.xp -= xpM(F.nv); F.nv++; s = 1; } if (s) { M.conta(G.eu); som('sucesso'); const g = F.nv === 10 || F.nv === 20; if (g) T().aviso(MASCOTES[id].nome + ' cresceu!', 'Nível ' + F.nv); else T().dica(MASCOTES[id].nome + ' subiu para o nível ' + F.nv); if (a) E.nivel(a); } } if (a && busca.length < 5) busca.push({ p: b.p.clone(), ouro, t: G.t + 9 }); }
function vai(q, v, dt, para) { const x = q.x - a.p.x, z = q.z - a.p.z, d = Math.hypot(x, z); if (d < para) return true; const s = Math.min(v, d / dt); a.p.x += x / d * s * dt; a.p.z += z / d * s * dt; empurra(a.p, .3); a.p.y = M.piso(a.p.x, a.p.z); a.dir = Math.atan2(x, z); a.v = s; return false; }
function pega(b) { const J = G.J, F = ficha(a.id), o = Math.max(1, Math.round(b.ouro * sacola(F.nv))); J.ouro += o; T().numero(a, '+' + o, 'ouro'); som('moeda', a.p); const e = G.eu; for (let i = 0; i < 6; i++) E.sp({ p: V(a.p.x + rn(-.4, .4), a.p.y + .3, a.p.z + rn(-.4, .4)), v: V((e.p.x - a.p.x) * 1.3, rn(2.5, 4), (e.p.z - a.p.z) * 1.3), g: 7, c: '#ffd25a', t: .2, d: .8, i: 0 }); if (Math.random() < .12) { const k = Math.random() < .5 ? 'pv' : 'ce', n = k === 'pv' ? 1 : 10; J.it[k] += n; T().achou(k, MASCOTES[a.id].nome + (k === 'pv' ? ' achou uma poção' : ' achou 10 centelhas')); } }
function ataca(b) {
  const x = MASCOTES[a.id], e = G.eu, F = ficha(a.id); a.st = { atq: e.st.atq * forca(F.nv), crit: .1, critB: 1.6 }; a.nv = e.nv; a.dir = Math.atan2(b.p.x - a.p.x, b.p.z - a.p.z); a.atT = G.t + 1.5; a.trava = .5; a.m.anima.golpe(a.m.anima.p.ataque, 1.4); const eu = a;
  M.quando(.32, () => { if (a !== eu || !b.vivo || !M.inimigos(e, b)) return; const esp = ++a.n % 4 === 0, p = V(b.p.x, b.p.y + Math.min(1.4, b.altura * .4), b.p.z); M.dano(a, b, esp ? 2 : 1, {}); E.acerta(p, x.el, 0); som('acerto', b.p); if (!esp) return; E.ELEM[x.el].chao(b.p, 1.7); if (x.ef) M.efeito(b, x.ef, a); if (x.cura && e.vivo) M.cura(e, e, x.cura); });
}
export function passa(dt) {
  const id = G.J.usa?.p, e = G.eu; if (a && (a.id !== id || a.f !== fase(ficha(id).nv))) tira(); if (!MASCOTES[id]) return; if (!a) { if (!carr && e.vivo) traz(id); return; }
  a.v = 0; a.fora = G.desafio?.tipo === 'arena'; if (a.fora) { busca.length = 0; a.p.copy(e.p); return; } const d = Math.hypot(e.p.x - a.p.x, e.p.z - a.p.z); if (d > 24) { a.p.set(e.p.x + 1.3, 0, e.p.z + .8); empurra(a.p, .3); a.p.y = M.piso(a.p.x, a.p.z); busca.length = 0; a.pulo = 1; return; }
  if (a.trava > 0) { a.trava -= dt; return; } while (busca.length && (busca[0].t < G.t || Math.hypot(busca[0].p.x - e.p.x, busca[0].p.z - e.p.z) > 20)) busca.shift();
  if (busca.length) { if (vai(busca[0].p, 8.5, dt, .7)) pega(busca.shift()); return; }
  const b = e.alvo; if (e.vivo && b?.vivo && M.inimigos(e, b) && (e.atacando || G.t - (e.emLuta || -99) < 4) && Math.hypot(b.p.x - e.p.x, b.p.z - e.p.z) < 18) { const r = b.raio + .8, q = Math.atan2(a.p.x - b.p.x, a.p.z - b.p.z); if (Math.hypot(b.p.x - a.p.x, b.p.z - a.p.z) > r + .25) vai({ x: b.p.x + Math.sin(q) * r, z: b.p.z + Math.cos(q) * r }, 8, dt, .1); else if (G.t > a.atT) ataca(b); else a.dir = Math.atan2(b.p.x - a.p.x, b.p.z - a.p.z); return; }
  const q = { x: e.p.x + Math.sin(e.dir - 2.1) * 1.5, z: e.p.z + Math.cos(e.dir - 2.1) * 1.5 }, k = Math.hypot(q.x - a.p.x, q.z - a.p.z); if (k > (a.anda ? .3 : 1.1)) { a.anda = 1; if (vai(q, Math.max(1.6, Math.min(15, k * 2.6)), dt, .3)) a.anda = 0; } else a.anda = 0;
}
export function desenha(dt) {
  if (!a) return; const m = a.m, g = m.grupo; g.visible = !a.fora; if (a.fora) return; if (a.pulo) { g.position.copy(a.p); a.pulo = 0; } g.position.lerp(a.p, Math.min(1, dt * 18)); const dd = ((a.dir - g.rotation.y) % 6.283 + 9.425) % 6.283 - 3.1416; g.rotation.y += dd * Math.min(1, dt * 12); a.vs += (a.v - a.vs) * Math.min(1, dt * 12); m.anima.vel = a.vs; m.anima.atualiza(dt); passos(m, a.dir, a.vs, dt, M.piso, false); m.u.uFlash.value.multiplyScalar(Math.exp(-dt * 13));
  if (Math.random() < dt * (3 + a.f * 4)) { const x = E.ELEM[MASCOTES[a.id].el]; E.sp({ p: V(g.position.x + rn(-.25, .25), g.position.y + a.altura * rn(.3, .9), g.position.z + rn(-.25, .25)), v: V(0, rn(.3, .9), 0), c: x.c, c2: x.c2, t: .14 + a.f * .05, d: .7, i: 4 }); }
}
