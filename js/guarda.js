// GUARDA: salva e abre o jogo neste aparelho e, quando a página roda no Claude, também na conta (nuvem).
import { CLASSES, POVOS } from './dados.js';
const bom = d => d && d.nome && CLASSES[d.classe] && POVOS[d.povo] && d.eq?.arma && d.it && d.q && Array.isArray(d.bolsa) ? d : null;
const K = 'estandarte-1'; let nuvem = null, aberta = true;
export function salvo() { try { return bom(JSON.parse(localStorage.getItem(K))); } catch { return null; } }
export function salva(d) { d.quando = Date.now(); try { localStorage.setItem(K, JSON.stringify(d)); return true; } catch { return !!nuvem; } finally { if (nuvem) nuvem(d); } }
// código para levar o personagem para outro aparelho ou para o jogo da tela inicial
export const codigo = d => 'EST1.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d))));
export function leCodigo(t) { try { const m = /EST1\.([A-Za-z0-9+/=\s]+)/.exec(t); return bom(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/\s/g, '')), c => c.charCodeAt(0))))); } catch { return null; } }
export async function apaga() { try { localStorage.removeItem(K); } catch {} if (nuvem) await nuvem(null, 1); }
// se a nuvem não respondeu até o jogo abrir, fica desligada nesta sessão (para nunca gravar por cima de um salvo que não foi lido)
export const fechaNuvem = () => { aberta = false; };
export async function ligaNuvem() {
  try {
    const use = globalThis.claude?.use; if (!use) return null; const [db, user] = await Promise.all([use('db'), use('user')]), id = await user?.id?.(); if (!db || !id) return null;
    const doc = db.doc('data/users/' + id + '/estandarte'), x = await doc.get(); if (!aberta || x.metadata?.fromCache) return null; let ult = 0, t = 0, indo = Promise.resolve();
    nuvem = (d, ja) => { clearTimeout(t); const f = () => { ult = Date.now(); return indo = indo.then(() => d ? doc.set({ d: JSON.stringify(d) }) : doc.delete()).catch(() => {}); }; if (ja || Date.now() - ult > 60000) return f(); t = setTimeout(f, 60000); };
    return x.exists ? bom(JSON.parse(x.data().d)) : null;
  } catch { return null; }
}
