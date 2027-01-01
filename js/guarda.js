// GUARDA: salva e abre o jogo neste aparelho e também na nuvem. No Claude, a nuvem é a conta do Claude; no jogo da tela inicial, é o banco de dados do Estandarte (nome e senha).
import { CLASSES, POVOS } from './dados.js';
const bom = d => d && d.nome && CLASSES[d.classe] && POVOS[d.povo] && d.eq?.arma && d.it && d.q && Array.isArray(d.bolsa) ? d : null;
const K = 'estandarte-1'; let nuvem = null, aberta = true, trancado = false; const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, poe = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); return true; } catch { return false; } };
export const salvo = () => bom(ler(K));
export function salva(d) { if (trancado) return true; d.quando = Date.now(); const ok = poe(K, d); if (nuvem) nuvem(d); if (conta) mandaDepois(d); return ok || !!nuvem; }
// código para levar o personagem para outro aparelho ou para o jogo da tela inicial
export const codigo = d => 'EST1.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d))));
export function leCodigo(t) { try { const m = /EST1\.([A-Za-z0-9+/=\s]+)/.exec(t); return bom(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/\s/g, '')), c => c.charCodeAt(0))))); } catch { return null; } }
export async function apaga() { trancado = true; poe(K, null); if (nuvem) await nuvem(null, 1); if (conta) { await indo; await manda({}); } }

// ---------- banco de dados (Supabase). A chave abaixo é pública: só deixa chamar as 5 funções est_* ----------
const BU = 'https://tqrlegnwqkgxpuvbgovh.supabase.co/rest/v1/rpc/est_', BK = 'sb_publishable_XpMu9eq68dKJB7FRRV7crg_7qH1yIWe', KC = 'estandarte-conta', JANELA = Math.random().toString(36).slice(2) + Date.now().toString(36), ESPERA = 30000;
let conta = null, ult = 0, indo = Promise.resolve(), ocup = 0, pend = null, rel = 0, parou = 0, avisa = () => {}; export const quandoAvisa = f => { avisa = f; };
export const temConta = () => !globalThis.claude?.use; if (temConta()) conta = ler(KC); export const quemSou = () => conta && { nome: conta.nome, ok: !parou && conta.q > 0, parou };
async function rpc(n, b, fim) { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000), corpo = JSON.stringify(b); try { const r = await fetch((globalThis.EST_BU || BU) + n, { method: 'POST', headers: { apikey: BK, 'content-type': 'application/json' }, body: corpo, signal: c.signal, keepalive: !!fim && corpo.length < 60000 }); return r.ok ? r.status === 204 ? {} : await r.json() : { erro: 'rede' }; } catch { return { erro: 'rede' }; } finally { clearTimeout(t); } }
async function manda(d, fim) { // grava na nuvem; 'outro' = outro aparelho gravou depois de nós
  const c = conta; if (!c || parou) return; ocup = 1; c.quem = JANELA; poe(KC, c); ult = Date.now(); const q = d.quando || Date.now(), r = await rpc('salva', { tok: c.tok, d, ver: c.ver, quem: JANELA }, fim); ocup = 0; if (conta !== c) return; if (r.ver !== undefined && !r.erro) { c.ver = Math.max(c.ver, r.ver); c.q = Math.max(c.q || 0, q); poe(KC, c); } else if (r.erro === 'outro') { parou = 'outro'; avisa('Este personagem foi jogado em outro aparelho. Volte ao início para abrir o mais novo.'); } else if (r.erro === 'sessao') { parou = 'sessao'; poe(KC, conta = null); avisa('Sua conta saiu. Entre de novo em Opções para salvar na nuvem.'); } return r; }
function mandaDepois(d) { pend = d; if (ocup || rel) return; const f = Math.max(0, ult + ESPERA - Date.now()); rel = setTimeout(() => { rel = 0; if (pend) { const x = pend; pend = null; indo = manda(x); } }, f); }
export function mandaJa() { if (!conta || !pend) return; clearTimeout(rel); rel = 0; const x = pend; pend = null; indo = manda(x, 1); } // ao fechar ou trocar de aplicativo
const quanto = d => (d.ren?.nv || 0) * 1e9 + d.nv * 1e7 + Math.min(9e6, d.xp || 0) / 10 + (d.q?.i || 0);
async function leConta() { const c = conta, r = await rpc('le', { tok: c.tok }); if (!aberta || conta !== c) return null; if (r.erro === 'sessao') { parou = 'sessao'; poe(KC, conta = null); return null; } if (r.erro) return null; const loc = salvo(), d = bom(r.d); let x = null; if (d && (!loc || c.ver !== r.ver && !(r.quem && r.quem === c.quem) && (loc.quando === c.q || quanto(d) >= quanto(loc)))) x = d; c.ver = r.ver; if (x) { poe(K, x); c.q = x.quando; x.daNuvem = 1; } poe(KC, c); return x; }
// entra ou cria; devolve { erro } ou { d } (personagem que já estava na nuvem, se houver)
export async function entraConta(nome, senha, cria) { const r = await rpc(cria ? 'cria' : 'entra', { nome: nome.trim(), senha }); if (r.erro) return { erro: { rede: 'Sem conexão com o banco. Tente de novo.', nome: 'Use de 3 a 20 letras ou números no nome, sem espaço e sem acento.', senha: 'A senha precisa de pelo menos 6 letras ou números.', existe: 'Esse nome já tem conta. Toque em Entrar ou escolha outro.', errado: 'Nome ou senha não conferem.', espera: 'Muitas tentativas. Espere 10 minutos.', cheio: 'Muitas contas novas agora. Tente mais tarde.' }[r.erro] || 'Não deu certo. Tente de novo.' }; conta = { tok: r.tok, nome: r.nome, ver: r.ver, q: 0 }; parou = 0; poe(KC, conta); return { d: bom(r.d) }; }
export function ficaCom(d) { trancado = true; conta.q = d.quando; poe(KC, conta); return poe(K, d); } // usar o da nuvem: grava aqui e a página recomeça
export async function saiConta() { const c = conta; if (!c) return; if (pend) mandaJa(); await indo; poe(KC, conta = null); await rpc('sai', { tok: c.tok }); }

// se a nuvem não respondeu até o jogo abrir, fica desligada nesta sessão (para nunca gravar por cima de um salvo que não foi lido)
export const fechaNuvem = () => { aberta = false; };
export async function ligaNuvem() {
  if (conta) return leConta();
  try {
    const use = globalThis.claude?.use; if (!use) return null; const [db, user] = await Promise.all([use('db'), use('user')]), id = await user?.id?.(); if (!db || !id) return null;
    const doc = db.doc('data/users/' + id + '/estandarte'), x = await doc.get(); if (!aberta || x.metadata?.fromCache) return null; let ult = 0, t = 0, indo = Promise.resolve();
    nuvem = (d, ja) => { clearTimeout(t); const f = () => { ult = Date.now(); return indo = indo.then(() => d ? doc.set({ d: JSON.stringify(d) }) : doc.delete()).catch(() => {}); }; if (ja || Date.now() - ult > 60000) return f(); t = setTimeout(f, 60000); };
    return x.exists ? bom(JSON.parse(x.data().d)) : null;
  } catch { return null; }
}
