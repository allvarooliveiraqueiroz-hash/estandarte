// PROGRESSO: o que cresce fora da luta — clã (nível, habilidades, Forte), Renome depois do nível 40, missões do dia, loja de luxo e bônus do que você veste.
import { MASCOTES, MONTARIAS, ASAS, CAPAS, LENDAS, PRECO_LENDA, RENOME, HABCLA, FORTES, DIARIAS, GRAUS, NV_MAX } from './dados.js';
import * as R from './regras.js';
import * as M from './jogo.js';
import { G } from './estado.js';
import { vesteForte } from './lugares.js';
import { som, fala } from './som.js';
import * as MC from './mascote.js';
const T = () => G.tela, soma = (o, b, k = 1) => { for (const s in b) o[s] = (o[s] || 0) + b[s] * k; return o; };

// completa um salvo antigo com os campos novos (nunca apaga nada)
export function completa(J) {
  J.usa ??= {}; J.tem ??= []; J.clan ??= { nv: 1, xp: 0, h: {} }; J.ren ??= { nv: 0, xp: 0, p: {} }; J.arena ??= { pos: 21, v: 0, d: 0 }; J.cripta ??= { max: 1 }; J.obra ??= {}; J.desp ??= 0; J.it.pt ??= 0; J.dia ??= { d: '', m: [] };
  const a = J.eq.armadura; let deu = 0; for (const v of ['elmo', 'luvas', 'botas']) if (!J.eq[v]) { J.eq[v] = { ...R.novoItem(v, a?.g ?? R.grauDe(J.nv)), e: Math.min(3, a?.e || 0) }; deu = 1; } return deu;
}
// ---------- bônus somados de tudo que não é item ----------
export function extras(e) { const J = G.J; if (!J?.clan) return []; const o = {}; if (e === G.eu) { const A = ASAS[J.usa.a], C = CAPAS[J.usa.c]; A && soma(o, A.b); C && soma(o, C.b); const mb = MC.bonus(); mb && soma(o, mb); for (const k in J.ren.p) if (k !== 'ouro') soma(o, { [k]: RENOME[k][1] }, J.ren.p[k]); } if (e === G.eu || e.tipo === 'aliado') for (const k in J.clan.h) if (HABCLA[k]) soma(o, HABCLA[k].b, J.clan.h[k]); return [o]; }
export const bonusOuro = () => (G.J.clan.h.cofre || 0) * .05 + (G.J.ren.p.ouro || 0) * RENOME.ouro[1], bonusXp = () => (G.J.clan.h.saber || 0) * .05, bonusForja = () => G.J.forte ? (G.J.obra.oficina || 0) * .03 : 0;

// ---------- clã ----------
export const NVCLA_MAX = 15, xpCla = n => Math.round(25 * n ** 1.4 / 5) * 5, pontosCla = () => G.J.clan.nv - 1 - Object.values(G.J.clan.h).reduce((a, b) => a + b, 0);
export function ganhaCla(v) { const C = G.J.clan; if (C.nv >= NVCLA_MAX) return; C.xp += v; let s = 0; while (C.nv < NVCLA_MAX && C.xp >= xpCla(C.nv)) { C.xp -= xpCla(C.nv); C.nv++; s = 1; } if (s) { som('nivel'); T().aviso('Clã nível ' + C.nv, 'Você ganhou 1 ponto de habilidade do clã'); } }
const recalcula = () => { for (const e of G.ents) if (e === G.eu || e.tipo === 'aliado') M.conta(e); };
export function habCla(k) { const h = G.J.clan.h; if (pontosCla() < 1 || (h[k] || 0) >= 5) return; h[k] = (h[k] || 0) + 1; recalcula(); som('bencao'); M.grava(); }
export function obra(k) { const J = G.J, n = J.obra[k] || 0, p = FORTES[k].preco[n]; if (!J.forte || !p || J.ouro < p) return; J.ouro -= p; J.obra[k] = n + 1; if (k === 'cofre' && !n) J.cofreT = Date.now(); arrumaForte(); som('sucesso'); T().dica(FORTES[k].nome + ' nível ' + (n + 1)); M.grava(); }
export const arrumaForte = () => { G.torres = G.J.forte ? vesteForte(G.J.obra) : []; }, noCofre = () => { const J = G.J, n = J.obra.cofre || 0; return n && J.forte ? Math.floor(Math.min(12, Math.max(0, Date.now() - (J.cofreT || Date.now())) / 36e5) * 1500 * n) : 0; };
export function abreCofre() { const v = noCofre(); if (v < 1) return; G.J.ouro += v; G.J.cofreT = Date.now(); som('moeda'); T().dica('Tesouraria: +' + v.toLocaleString('pt-BR') + ' de ouro'); M.grava(); }

// ---------- Renome (depois do nível 40) ----------
export const xpRen = n => Math.round(300000 * (1 + n * .12)), pontosRen = () => G.J.ren.nv - Object.values(G.J.ren.p).reduce((a, b) => a + b, 0);
export function renome(v) { const r = G.J.ren; r.xp += Math.round(v); let s = 0; while (r.xp >= xpRen(r.nv)) { r.xp -= xpRen(r.nv); r.nv++; s = 1; } if (s) { som('nivel'); T().aviso('Renome ' + r.nv, 'Ponto novo em Desafios › Renome'); M.missaoFeita(); M.grava(); } }
export function poeRenome(k) { const p = G.J.ren.p; if (pontosRen() < 1 || (k === 'crit' && (p.crit || 0) >= 50)) return; p[k] = (p[k] || 0) + 1; M.conta(G.eu); som('bencao'); M.grava(); }

// ---------- missões do dia ----------
const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
export function doDia() { const J = G.J, h = hoje(); if (J.dia.d !== h) { let s = [...h].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7); const L = Object.keys(DIARIAS).filter(k => DIARIAS[k].nv <= J.nv), m = []; while (m.length < 3 && L.length) { s = (s * 16807 + 11) % 2147483647; m.push({ k: L.splice(s % L.length, 1)[0], n: 0 }); } J.dia = { d: h, m }; } return J.dia; }
export const premioDia = () => ({ ouro: 300 + G.J.nv * 110, pg: 2 }), prontas = () => doDia().m.filter(x => x.n >= DIARIAS[x.k].n && !x.ok).length;
export function dia(k, n = 1) { const D = doDia(), x = D.m.find(m => m.k === k); if (!x || x.n >= DIARIAS[k].n) return; x.n = Math.min(DIARIAS[k].n, x.n + n); if (x.n >= DIARIAS[k].n) { som('sucesso'); T().dica('Missão do dia pronta! Pegue o prêmio em Desafios'); } }
export function pegaDia(i) { const J = G.J, D = doDia(), x = D.m[i]; if (!x || x.ok || x.n < DIARIAS[x.k].n) return; x.ok = 1; const p = premioDia(); J.ouro += p.ouro; J.it.pg += p.pg; som('moeda'); ganhaCla(20); if (D.m.every(m => m.ok) && !D.bau) { D.bau = 1; J.it.pt++; J.it.pg += 3; M.recebe(R.novoItem(R.vaga(), R.grauDe(J.nv), 2)); T().aviso('Três de três!', 'Baú do dia: item épico, 3 pergaminhos e 1 pedra de proteção'); } M.grava(); }

// ---------- presença (7 dias seguidos) ----------
const dia0 = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
export function presenca() { const P = G.J.pres ??= { d: '', n: 0 }, ja = P.d === hoje(); return { ja, n: ja ? P.n : P.d === dia0(1) ? P.n % 7 + 1 : 1 }; } // n = dia da semana de prêmios (1 a 7)
export const premioPres = n => ({ ouro: (100 + G.J.nv * 40) * n, pg: n === 7 ? 5 : n > 2 ? 2 : 1 });
export function pegaPres() { const J = G.J, { ja, n } = presenca(); if (ja) return; const p = premioPres(n); J.pres = { d: hoje(), n }; J.ouro += p.ouro; J.it.pg += p.pg; som('moeda'); if (n === 7) { const g = R.grauDe(J.nv); J.it.pt++; M.recebe(R.novoItem(R.falta(J.eq, g) || R.vaga(), g, 2)); T().aviso('Sete dias seguidos!', 'Peça épica, 5 pergaminhos e 1 pedra de proteção'); } else T().dica(`Dia ${n} de 7: +${p.ouro.toLocaleString('pt-BR')} de ouro`); M.grava(); }

// ---------- o clã caça enquanto o jogo está fechado ---------- (até 8 horas)
export function descanso(J) { if (J.tut !== undefined || J.novo || !J.quando) return; const h = Math.min(8, (Date.now() - J.quando) / 36e5); if (!(h >= .25)) return; const o = Math.round((100 + J.nv * 35) * h), x = Math.round((J.nv >= NV_MAX ? xpRen(J.ren.nv) : R.xpNv(J.nv)) * .06 * h); J.ouro += o; M.quando(2.5, () => { const m = n => n.toLocaleString('pt-BR'), q = h < 1 ? Math.round(h * 60) + ' minutos' : Math.floor(h) + (h < 2 ? ' hora' : ' horas'); T().aviso('Seu clã caçou por ' + q, `+${m(o)} de ouro e +${m(x)} de experiência`); T().diz('sistema', `Enquanto você descansava, o clã juntou ${m(o)} de ouro e ${m(x)} de experiência.`); som('moeda'); M.xp(x); }); }

// ---------- loja de luxo ---------- tipo: m montaria, p mascote, a asas, c capa
export const LUXO = { m: MONTARIAS, p: MASCOTES, a: ASAS, c: CAPAS }, semMascote = () => !G.J.tem.some(x => x[0] === 'p' && MASCOTES[x.slice(1)]), precoLuxo = (t, id) => t === 'p' && semMascote() && LUXO.p[id].nv === 1 ? 0 : LUXO[t][id].preco; // o primeiro mascote é de graça
export function compraLuxo(t, id) { const J = G.J, x = LUXO[t][id]; if (!x || !x.preco || J.tem.includes(t + id) || J.ouro < precoLuxo(t, id) || J.nv < x.nv) return; J.ouro -= precoLuxo(t, id); J.tem.push(t + id); som('raro'); usaLuxo(t, id, 1); }
export function usaLuxo(t, id, liga) { const J = G.J; if (id && !J.tem.includes(t + id)) return; J.usa[t] = J.usa[t] === id && !liga ? null : id; if (t === 'm') { M.apeia(); if (J.usa.m) T().dica('Montaria pronta: tecla X ou o botão do cavaleiro'); } else if (t === 'p') { MC.troca(); M.conta(G.eu); } else { M.conta(G.eu); M.refaz(G.eu); } som('item'); T().montaBt(); M.grava(); }
export const precoLenda = g => GRAUS[g].preco * PRECO_LENDA;
export function compraLenda(el, g) { const J = G.J, p = precoLenda(g); if (J.ouro < p || GRAUS[g].nv > J.nv) return null; J.ouro -= p; const it = R.novoItem('arma', g, 3); it.el = el; M.recebe(it); return it; }
export { LENDAS, NV_MAX };
