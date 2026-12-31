// TUTORIAL: as dicas do começo. Cada passo diz o texto (t: computador, c: celular), o que fica piscando (alvo) e quando está feito (ok). O passo atual fica salvo em J.tut.
import { G } from './estado.js';
import { som, fala } from './som.js';
import { icone } from './icones.js';
import * as M from './jogo.js';
const $ = s => document.querySelector(s), painel = () => G.tela.temPainel(), ini = {}; let cx, seta, i = -1, t0 = 0, som1 = -1, brilha = null, feito = 0, q = 0;
const inimigo = r => { let m = 999, b = null; for (const e of G.ents) if (e.mon && e.vivo && !e.pet && !e.mon.chefe && M.inimigos(G.eu, e)) { const d = Math.hypot(e.p.x - G.eu.p.x, e.p.z - G.eu.p.z); const v = d + (e.mid === 'novilho' ? 0 : e.nv > G.eu.nv + 5 ? 99 : 25); if (d < r && v < m) { m = v; b = e; } } return b; }, isaura = () => G.ents.find(e => e.npc?.id === 'isaura'), mis = () => G.J.q.i;
export const PASSOS = [
  { b: 'Andar', t: 'Use as teclas W A S D ou clique no chão.', c: 'Arraste o dedo no lado esquerdo da tela.', v: 't_anda', ok: () => Math.hypot(G.eu.p.x - ini.x, G.eu.p.z - ini.z) > 3 },
  { b: 'Olhar em volta', t: 'Segure o botão do mouse e arraste.', c: 'Arraste o dedo no lado direito da tela.', ok: () => Math.abs(G.giro - ini.g) > .6 || Math.abs(G.incl - ini.n) > .25 },
  { b: 'Sua missão', t: 'Clique no quadro da missão. Você anda sozinho até lá.', c: 'Toque no quadro da missão. Você anda sozinho até lá.', v: 't_missao', alvo: () => G.caminho ? null : '#missao', em: isaura, ok: () => mis() >= 1 },
  { b: 'Ir caçar', t: 'Clique de novo no quadro para ir até os novilhos.', c: 'Toque de novo no quadro para ir até os novilhos.', alvo: () => G.caminho ? null : '#missao', ok: () => mis() >= 2 || (mis() >= 1 && !G.caminho && !!inimigo(16)) },
  { b: 'Mirar', t: 'Clique no monstro com a seta.', c: 'Toque no monstro com a seta.', v: 't_luta', vira: 1, em: () => inimigo(40), ok: () => G.eu.alvo?.vivo && G.eu.alvo.lado !== 'nos' },
  { b: 'Atacar', t: 'Aperte Espaço para bater sem parar.', c: 'Toque no botão grande para bater sem parar.', alvo: () => '#barra .at', em: () => G.eu.alvo || inimigo(40), ok: () => G.eu.atacando && G.t - t0 > 1 },
  { b: 'Usar um golpe', t: 'Aperte 1. Golpe gasta mana, a barra azul.', c: 'Toque no golpe que está piscando. Golpe gasta mana, a barra azul.', v: 't_golpe', alvo: () => '#barra .g0', ok: () => Object.keys(G.eu.cd).some(k => !k.startsWith('poc') && G.eu.cd[k] > t0) },
  { b: 'Poção', t: 'Vida baixa? Aperte Q. Experimente uma agora.', c: 'Vida baixa? Toque na poção vermelha. Experimente uma agora.', alvo: () => '#barra [data-p=pv]', ok: () => G.J.it.pv < ini.pv || G.t - t0 > 14 },
  { b: 'Automático', t: 'Aperte R e o herói luta sozinho.', c: 'Toque em Auto e o herói luta sozinho.', v: 't_auto', alvo: () => '#barra .auto', ok: () => G.auto && G.t - t0 > 1.5 },
  { quieto: 1, ok: () => mis() >= 2 },
  { b: 'Chame seu clã', t: 'Clique na bandeira e chame um aliado.', c: 'Toque na bandeira e chame um aliado.', v: 't_cla', alvo: () => painel() === 'cla' ? '#painel [data-f^="chama|"]:not(:disabled)' : 'nav [data-abre=cla]', ok: () => mis() >= 3 || G.ents.some(e => e.tipo === 'aliado') },
  { b: 'Sua bolsa', t: 'Abra a bolsa. "Usar os melhores" veste o que for mais forte.', c: 'Abra a bolsa. "Usar os melhores" veste o que for mais forte.', alvo: () => painel() === 'bolsa' ? '#painel [data-f=melhores]:not(:disabled)' : 'nav [data-abre=bolsa]', ok: () => { if (painel() === 'bolsa') ini.viu = 1; return ini.viu && !painel(); } },
  { quieto: 1, ok: () => mis() >= 4 },
  { b: 'Arma mais forte', t: 'Clique na missão para ir ao ferreiro Bento e encante a arma. Até o +3 é garantido.', c: 'Toque na missão para ir ao ferreiro Bento e encante a arma. Até o +3 é garantido.', v: 't_forja', alvo: () => painel() === 'forja' ? '#painel [data-f=encanta]:not(:disabled)' : painel() === 'fala' ? '#painel [data-i="0"]' : painel() || G.caminho ? null : '#missao', ok: () => mis() >= 5 },
  { b: 'Pronto!', t: 'Em dúvida, abra o Guia, no botão com o ponto de interrogação. Círculo vermelho no chão: aperte Shift para rolar.', c: 'Em dúvida, abra o Guia, no botão com o ponto de interrogação. Círculo vermelho no chão: toque em Esquiva.', v: 't_fim', alvo: () => '#guiaB', ok: () => G.t - t0 > 14 || painel() === 'guia' },
];
function acende(e) { if (brilha === e) return; brilha?.classList.remove('pisca'); brilha = e; e?.classList.add('pisca'); if (e?.closest('#painel')) e.scrollIntoView({ block: 'nearest' }); }
function limpa() { acende(null); cx.hidden = seta.hidden = true; document.body.classList.remove('tut'); }
export function comecaTutorial() { G.J.tut = 0; i = -1; }
function pula() { som('clique'); delete G.J.tut; limpa(); G.tela.dica('Tutorial desligado. Para ver de novo: Opções'); M.grava(); }
function abre(n) { cx.classList.remove('baixo'); i = n; t0 = G.t; feito = 0; const p = PASSOS[n], e = G.eu; Object.assign(ini, { x: e.p.x, z: e.p.z, g: G.giro, n: G.incl, pv: G.J.it.pv, viu: 0 }); if (p.quieto) return; const vis = PASSOS.filter(x => !x.quieto), k = vis.indexOf(p) + 1; cx.innerHTML = `<div><small>Passo ${k} de ${vis.length}</small><b>${p.b}</b><p>${G.tela.toque ? p.c : p.t}</p></div><button data-pula>Pular</button>`; }
export function passaTutorial() { // chamado a cada quadro
  const J = G.J; if (!cx) { cx = document.createElement('div'); cx.id = 'tutor'; cx.hidden = true; cx.addEventListener('click', e => { if (e.target.closest('[data-pula]')) pula(); }); seta = document.createElement('div'); seta.id = 'setaT'; seta.hidden = true; seta.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 22 3 11h5V2h8v9h5z"/></svg>'; $('#hud').append(cx, seta); }
  if (J.tut === undefined) { if (!cx.hidden) limpa(); return; } if (i !== J.tut) { if (J.tut >= PASSOS.length) { delete J.tut; limpa(); return; } abre(J.tut); }
  const p = PASSOS[i], some = p.quieto || !!G.cine || !G.eu.vivo || G.desafio || G.cerco || $('#recado').classList.contains('on') || $('#aviso').classList.contains('on');
  if (!G.cine && G.eu.vivo && !feito && p.ok()) { feito = G.t; if (!p.quieto) { som('sucesso'); cx.classList.add('certo'); } } if (feito && G.t - feito > (p.quieto ? 0 : .9)) { cx.classList.remove('certo'); J.tut++; return; }
  const ver = !some && !painel(); cx.hidden = !ver; document.body.classList.toggle('tut', ver); if (ver && som1 !== i && p.v) { som1 = i; fala(p.v); }
  const w = !feito && ver && p.em?.(); seta.hidden = true; if (w && w.m) { const v = G.eu.p.clone().set(w.p.x, w.p.y + w.altura + .35, w.p.z).project(G.cam); if (v.z < 1 && Math.abs(v.x) < .97 && Math.abs(v.y) < .95) { seta.hidden = false; const c = cx.getBoundingClientRect(), sx = (v.x * .5 + .5) * innerWidth, sy = (-v.y * .5 + .5) * innerHeight; if (p.vira && sx > c.left - 20 && sx < c.right + 20 && sy > c.top - 60 && sy < c.bottom + 10) cx.classList.add('baixo'); seta.style.transform = `translate(${(v.x * .5 + .5) * innerWidth}px,${(-v.y * .5 + .5) * innerHeight}px)`; } if (p.vira && (seta.hidden || Math.abs(v.x) > .45)) { const d = ((Math.atan2(G.eu.p.x - w.p.x, G.eu.p.z - w.p.z) - G.giro) % 6.283 + 9.425) % 6.283 - 3.1416; G.giro += Math.max(-.05, Math.min(.05, d)); } } // monstro fora da tela: a câmera vira para ele
  if (q++ % 6 === 0) { const s = !some && !feito && p.alvo?.(); acende(s ? $(s) : null); }
}
