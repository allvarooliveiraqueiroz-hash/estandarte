// CENA: câmera, luz, sombra, reflexo e brilho da tela. Quer mais/menos brilho? FORÇA_BRILHO.
import * as THREE from 'three';
import { EffectComposer } from './lib/postprocessing/EffectComposer.js';
import { RenderPass } from './lib/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './lib/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './lib/postprocessing/OutputPass.js';
import { CLIMA, luz, regiaoEm, criaCeu } from './terreno.js';
import { tempo } from './malha.js';
import { CEU } from './clima.js';
const FORÇA_BRILHO = .34;
export function criaLuz(canvas, leve) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = leve ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; r.info.autoReset = false;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 1, .15, 520); cena.fog = new THREE.Fog('#cfe0ea', 60, 300); cena.background = null; const ceu = criaCeu(cena);
  const sol = new THREE.DirectionalLight('#fff', 3), hem = new THREE.HemisphereLight('#fff', '#6a6048', 1); sol.castShadow = true; const S = leve ? 26 : 40; Object.assign(sol.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 190 }); sol.shadow.mapSize.set(leve ? 1024 : 2048, leve ? 1024 : 2048); sol.shadow.normalBias = .05; sol.shadow.bias = -.0004; cena.add(sol, sol.target, hem);
  const pm = new THREE.PMREMGenerator(r), at = { alto: new THREE.Color(), hor: new THREE.Color(), sol: new THREE.Color(), amb: new THREE.Color(), fs: 3, fa: 1, p: 60, l: 300 }; let alvo = CLIMA.campo, env = null, envDe = null, pronto = false; let fora = false, refN = -9, refC = 0; const X = new THREE.Color(), Y = new THREE.Color(), dir = new THREE.Vector3(.46, .62, .5).normalize(); luz.uDir.value.copy(dir);
  function reflexo() { const e = new THREE.Scene(), c2 = criaCeu(e); const n = pm.fromScene(e, .03, .1, 1000); if (env) env.dispose(); env = n; cena.environment = n.texture; c2.geometry.dispose(); }
  let comp, bloom; if (!leve) { const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); comp = new EffectComposer(r, rt); comp.addPass(new RenderPass(cena, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), FORÇA_BRILHO, .55, .92); comp.addPass(bloom); comp.addPass(new OutputPass()); }
  const L = { r, cena, cam, sol, dir, leve, tamanho(w, h, dpr = 1) { r.setPixelRatio(dpr); r.setSize(w, h, false); if (comp) { comp.setPixelRatio(dpr); comp.setSize(w, h); } cam.aspect = w / h; cam.fov = w < h ? 62 : 52; cam.updateProjectionMatrix(); },
    clima(p, dt) { const g = regiaoEm(p.x, p.z), a = CLIMA[g ? g.id : 'campo']; const f = p.x > 600, k = f !== fora ? 1 : 1 - Math.exp(-dt * .9); if (f !== fora) { fora = f; L.refl = .02; } for (const n of ['alto', 'hor', 'sol', 'amb']) at[n].lerp(a[n], pronto ? k : 1); for (const n of ['fs', 'fa', 'p', 'l']) at[n] += (a[n] - at[n]) * (pronto ? k : 1); const N = CEU.noite, C = CEU.chuva, cl = 1 + (CEU.raio || 0) * 1.6, tom = (o, c, n, h) => o.copy(c).lerp(X.set(h), C * .55 * (1 - N)).lerp(X.set(n), N * .9); // noite azulada, chuva cinza
      tom(luz.uCeu.value, at.alto, '#0a1430', '#5a6672'); tom(luz.uHor.value, at.hor, '#22345c', '#8a96a0'); tom(sol.color, at.sol, '#a4c0ff', '#c8d4e0'); tom(Y, at.amb, '#4a68c8', '#8a98a8'); const fs = at.fs * (1 - N * .86) * (1 - C * .5 * (1 - N * .6)) * cl, fa = at.fa * (1 - N * .4) * cl; luz.uSol.value.copy(sol.color).multiplyScalar(fs / 3); luz.uAmb.value.copy(Y).multiplyScalar(fa * (1 + N * .7)); /* de noite os personagens clareiam para não sumir */ luz.uNoite.value = N * (1 - C * .85); sol.intensity = fs; hem.color.copy(Y).lerp(luz.uHor.value, .3); hem.groundColor.set('#6a5a44').lerp(luz.uHor.value, .15 + N * .5); hem.intensity = fa * 1.05; cena.fog.color.copy(luz.uHor.value); cena.fog.near = at.p * (1 - C * .4); cena.fog.far = at.l * (1 - C * .3 - N * .12); r.toneMappingExposure = 1.02; const mu = Math.abs(N - refN) + Math.abs(C - refC) > .2; if (mu) { refN = N; refC = C; if (!(L.refl > 0)) L.refl = .05; } if (a !== alvo) { alvo = a; L.refl = 2.2; } if (!pronto || (L.refl > 0 && (L.refl -= dt) <= 0)) { reflexo(); cena.environmentIntensity = .8 - CEU.noite * .62; } pronto = true; },
    segue(p) { const u = S * 2 / sol.shadow.mapSize.x * 2; const x = Math.round(p.x / u) * u, z = Math.round(p.z / u) * u; sol.target.position.set(x, p.y, z); sol.position.set(x + dir.x * 90, p.y + dir.y * 90, z + dir.z * 90); },
    desenha(dt) { tempo.value += dt; r.info.reset(); if (comp) comp.render(dt); else r.render(cena, cam); } };
  return L;
}
