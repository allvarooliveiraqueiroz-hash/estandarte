// DADOS: povos, classes, golpes, itens, monstros, regiões, missões e clãs. Mudou número ou texto? É aqui.
export const NOME = 'Estandarte';
export const NV_MAX = 40;
export const NV_EVOLUI = [1, 10, 20, 35];

// ---------- POVOS ----------
export const POVOS = {
  valorense: { nome: 'Valorense', desc: 'Gente do planalto. Equilibrada, aprende rápido.', dom: '+10% de experiência', bonus: { xp: .10 }, classes: ['baluarte', 'dancarino', 'tecelao', 'voz'],
    alt: 1, larg: 1, peles: ['#e8b892', '#c98d62', '#9a623f', '#6d432b'], cabelos: ['#3a2418', '#8a5a2a', '#d9b063', '#1c1a20', '#a33a22'], olho: '#3f7fb5' },
  plumario: { nome: 'Plumário', desc: 'Povo do vento, alto e fino, de orelha pontuda. Veloz.', dom: '+8% de velocidade de ataque e corrida', bonus: { vel: .08 }, classes: ['falcoeiro', 'sombra', 'voz', 'chamador'],
    alt: 1.05, larg: .9, peles: ['#f0d2ae', '#d8a878', '#b98a68'], cabelos: ['#c9bfa6', '#e8e2d4', '#8a4a2a', '#2c3440'], olho: '#e0a020' },
  brasideo: { nome: 'Brasídeo', desc: 'Povo das cinzas, de pele escura e cabelo claro. Golpe crítico pesado.', dom: '+20% de dano crítico', bonus: { crit: .20 }, classes: ['sombra', 'tecelao', 'dancarino', 'chamador'],
    alt: 1.02, larg: .97, peles: ['#8a7c86', '#8f7a72', '#74708c'], cabelos: ['#dcd6d0', '#a89a8c', '#5a1c1a', '#8fa0b4'], olho: '#ffd060' },
  rochalvo: { nome: 'Rochalvo', desc: 'Gigantes das pedreiras, com chifres de carneiro. Aguentam tudo.', dom: '+15% de vida', bonus: { hp: .15 }, classes: ['quebra', 'baluarte', 'voz', 'chamador'],
    alt: 1.14, larg: 1.24, peles: ['#b98f7a', '#8f7466', '#a9a29a'], cabelos: ['#e9e0d0', '#5b3b2a', '#2b2622'], olho: '#7fb84a' },
  cobrim: { nome: 'Cobrim', desc: 'Baixinhos de orelha grande e óculos na testa. Acham mais tesouro.', dom: '+25% de moedas e achados', bonus: { ouro: .25 }, classes: ['quebra', 'falcoeiro', 'baluarte', 'tecelao'],
    alt: .8, larg: 1.12, peles: ['#d99a6c', '#c27f55', '#e6b48c'], cabelos: ['#c4532a', '#e0dccf', '#4a3a5a', '#d9a030'], olho: '#7a4a20' },
};

// ---------- CLASSES ---------- tipo: golpe | projetil | area (em volta de si) | areaAlvo | buff | cura | provoca | salto | invoca
// ef: atordoa, lento, sangra, queima (segundos) | fx = desenho do efeito (efeitos.js)
export const CLASSES = {
  baluarte: { nome: 'Baluarte', papel: 'Defesa', cor: '#5b8fd6', arma: 'espadaEscudo', mag: 0, alcance: 2.4, desc: 'Escudo na frente. Provoca, atordoa e segura o inimigo.', dif: 'Fácil',
    nomes: ['Escudeiro', 'Baluarte', 'Muralha Viva', 'Bastião Eterno'], base: { hp: 1.35, mp: .8, atq: .86, def: 1.5, vel: 1, crit: .05 },
    golpes: [
      { id: 'pancada', nome: 'Pancada de Escudo', nv: 1, tipo: 'golpe', mult: 1.8, mp: 8, cd: 6, anim: 'escudo', fx: 'impactoEscudo', ef: { atordoa: 1.8 }, desc: 'Bate com o escudo e atordoa.' },
      { id: 'desafio', nome: 'Desafio', nv: 3, tipo: 'provoca', mp: 6, cd: 8, area: 9, anim: 'grito', fx: 'desafio', desc: 'Todos em volta passam a atacar você. Você defende mais por 6 s.', bf: { def: .3, t: 6 } },
      { id: 'cortelargo', nome: 'Corte de Aurora', nv: 7, tipo: 'area', mult: 1.9, area: 4, mp: 14, cd: 7, anim: 'giro', fx: 'giroLuz', desc: 'Gira a espada e corta em volta.' },
      { id: 'peleferro', nome: 'Pele de Ferro', nv: 10, tipo: 'buff', mp: 18, cd: 30, anim: 'grito', fx: 'casca', bf: { def: .8, t: 12 }, desc: 'Defesa +80% por 12 s.' },
      { id: 'martelosol', nome: 'Sentença', nv: 20, tipo: 'golpe', mult: 4.2, mp: 24, cd: 12, anim: 'pesado', fx: 'sentenca', ef: { lento: 3 }, desc: 'Espada de luz cai do céu.' },
      { id: 'bastiao', nome: 'Bastião', nv: 35, tipo: 'area', mult: 5, area: 9, mp: 45, cd: 45, anim: 'cravar', fx: 'bastiao', ef: { atordoa: 2.5 }, cura: .3, desc: 'Muralha de luz: fere, atordoa e cura 30%.' }] },
  sombra: { nome: 'Lâmina-Sombra', papel: 'Dano crítico', cor: '#9a5be0', arma: 'adagas', mag: 0, alcance: 2.1, desc: 'Adagas velozes. Pelas costas dói o dobro.', dif: 'Difícil',
    nomes: ['Gatuno', 'Lâmina-Sombra', 'Passo-da-Noite', 'Eclipse'], base: { hp: .95, mp: .9, atq: .82, def: .85, vel: 1.45, crit: .22 },
    golpes: [
      { id: 'estocada', nome: 'Estocada Funda', nv: 1, tipo: 'golpe', mult: 2.1, mp: 8, cd: 4, anim: 'estocada', fx: 'estocada', costas: 1, desc: 'Fura. Pelas costas causa o dobro.' },
      { id: 'veneno', nome: 'Fio Envenenado', nv: 3, tipo: 'golpe', mult: 1.2, mp: 10, cd: 8, anim: 'cruzado', fx: 'veneno', ef: { sangra: 6 }, desc: 'Fere aos poucos por 6 s.' },
      { id: 'passo', nome: 'Passo Sombrio', nv: 7, tipo: 'salto', mult: 2.4, mp: 14, cd: 9, range: 14, anim: 'estocada', fx: 'passo', costas: 1, desc: 'Some e aparece nas costas do alvo.' },
      { id: 'bruma', nome: 'Bruma', nv: 10, tipo: 'buff', mp: 18, cd: 28, anim: 'grito', fx: 'bruma', bf: { esq: .45, vel: .25, t: 9 }, desc: 'Esquiva +45% e velocidade +25%.' },
      { id: 'mildardos', nome: 'Leque de Lâminas', nv: 20, tipo: 'area', mult: 3, area: 6, mp: 24, cd: 11, anim: 'giro', fx: 'leque', ef: { lento: 3 }, desc: 'Lança facas em volta.' },
      { id: 'eclipse', nome: 'Eclipse', nv: 35, tipo: 'golpe', mult: 11, mp: 45, cd: 40, anim: 'estocada', fx: 'eclipse', costas: 1, desc: 'Oito cortes de uma vez.' }] },
  falcoeiro: { nome: 'Falcoeiro', papel: 'Dano de longe', cor: '#49b06a', arma: 'arco', mag: 0, alcance: 15, desc: 'Arco lento e forte. Mantenha distância.', dif: 'Médio',
    nomes: ['Batedor', 'Falcoeiro', 'Olho-de-Tempestade', 'Senhor dos Ventos'], base: { hp: .92, mp: 1, atq: 1.55, def: .8, vel: .72, crit: .16 },
    golpes: [
      { id: 'tiroduplo', nome: 'Flecha Certeira', nv: 1, tipo: 'projetil', mult: 2.3, mp: 9, cd: 4.5, cast: .5, range: 18, anim: 'arcoForte', fx: 'flechaVento', desc: 'Tiro forte e longo.' },
      { id: 'prende', nome: 'Flecha-Raiz', nv: 3, tipo: 'projetil', mult: 1.4, mp: 10, cd: 9, range: 17, anim: 'arcoForte', fx: 'flechaRaiz', ef: { lento: 5 }, desc: 'Deixa o alvo lento.' },
      { id: 'recuo', nome: 'Salto do Falcão', nv: 7, tipo: 'buff', mp: 12, cd: 12, anim: 'recuo', fx: 'recuo', recuo: 7, bf: { vel: .3, t: 5 }, desc: 'Salta para trás e atira mais rápido.' },
      { id: 'olho', nome: 'Olho de Falcão', nv: 10, tipo: 'buff', mp: 18, cd: 28, anim: 'grito', fx: 'olho', bf: { crit: .3, atq: .15, t: 12 }, desc: 'Crítico +30%, ataque +15%.' },
      { id: 'chuva', nome: 'Chuva de Flechas', nv: 20, tipo: 'areaAlvo', mult: 3.4, area: 5.5, mp: 28, cd: 12, cast: .7, range: 17, anim: 'arcoAlto', fx: 'chuva', desc: 'Flechas caem na área.' },
      { id: 'vendaval', nome: 'Fúria do Falcão', nv: 35, tipo: 'projetil', mult: 10, mp: 45, cd: 40, cast: .9, range: 20, anim: 'arcoForte', fx: 'falcao', ef: { atordoa: 1.5 }, desc: 'Um falcão de vento atravessa o alvo.' }] },
  dancarino: { nome: 'Dançarino de Aço', papel: 'Dano corpo a corpo', cor: '#e0a030', arma: 'duplas', mag: 0, alcance: 2.6, desc: 'Duas espadas. Junta Ímpeto e gasta em golpes fortes.', dif: 'Médio', impeto: 1,
    nomes: ['Aprendiz de Lâmina', 'Dançarino de Aço', 'Tempestade Dupla', 'Mil Lâminas'], base: { hp: 1.05, mp: .9, atq: 1.05, def: 1, vel: 1.12, crit: .12 },
    golpes: [
      { id: 'cruz', nome: 'Corte em Cruz', nv: 1, tipo: 'golpe', mult: 1.9, mp: 7, cd: 3.5, anim: 'cruzado', fx: 'cruz', ganha: 1, desc: 'Dois cortes. Ganha 1 de Ímpeto.' },
      { id: 'ondaaco', nome: 'Onda de Aço', nv: 3, tipo: 'projetil', mult: 1.7, mp: 10, cd: 5, range: 11, anim: 'duplo', fx: 'ondaAco', ganha: 1, desc: 'Corte que voa. Ganha 1 de Ímpeto.' },
      { id: 'investida', nome: 'Investida', nv: 7, tipo: 'salto', mult: 2, mp: 12, cd: 9, range: 12, anim: 'duplo', fx: 'investida', ganha: 1, ef: { atordoa: 1 }, desc: 'Avança no alvo e atordoa.' },
      { id: 'ritmo', nome: 'Ritmo de Guerra', nv: 10, tipo: 'buff', mp: 18, cd: 26, anim: 'grito', fx: 'ritmo', bf: { vel: .3, atq: .1, t: 12 }, ganha: 2, desc: 'Velocidade +30%. Ganha 2 de Ímpeto.' },
      { id: 'redemoinho', nome: 'Redemoinho', nv: 20, tipo: 'area', mult: 2.6, area: 5, mp: 24, cd: 9, anim: 'giro', fx: 'redemoinho', gasta: .35, desc: 'Gasta o Ímpeto: +35% de dano cada.' },
      { id: 'millaminas', nome: 'Mil Lâminas', nv: 35, tipo: 'area', mult: 6, area: 7, mp: 45, cd: 38, anim: 'giro', fx: 'milLaminas', gasta: .3, desc: 'Chuva de espadas em volta.' }] },
  quebra: { nome: 'Quebra-Muralha', papel: 'Dano bruto', cor: '#d6552e', arma: 'pesada', mag: 0, alcance: 3, desc: 'Arma gigante. Quanto menos vida, mais forte.', dif: 'Fácil', furia: 1,
    nomes: ['Marreteiro', 'Quebra-Muralha', 'Fúria Rubra', 'Terremoto'], base: { hp: 1.3, mp: .7, atq: 1.36, def: .95, vel: .74, crit: .08 },
    golpes: [
      { id: 'esmaga', nome: 'Esmagar', nv: 1, tipo: 'golpe', mult: 2.2, mp: 8, cd: 5, anim: 'pesado', fx: 'esmaga', desc: 'Golpe de cima para baixo.' },
      { id: 'varre', nome: 'Varredura', nv: 3, tipo: 'area', mult: 1.6, area: 4.6, mp: 10, cd: 6, anim: 'giro', fx: 'varre', desc: 'Acerta todos em volta.' },
      { id: 'tremor', nome: 'Tremor', nv: 7, tipo: 'area', mult: 1.7, area: 6, mp: 14, cd: 11, anim: 'cravar', fx: 'tremor', ef: { atordoa: 1.6 }, desc: 'Bate no chão e atordoa em volta.' },
      { id: 'sangue', nome: 'Sangue Quente', nv: 10, tipo: 'buff', mp: 14, cd: 30, anim: 'grito', fx: 'furia', bf: { atq: .35, vel: .2, t: 12 }, desc: 'Ataque +35%, velocidade +20%.' },
      { id: 'racha', nome: 'Racha-Terra', nv: 20, tipo: 'areaAlvo', mult: 4, area: 5, mp: 24, cd: 11, range: 9, anim: 'cravar', fx: 'racha', desc: 'Pedras rasgam o chão até o alvo.' },
      { id: 'terremoto', nome: 'Terremoto', nv: 35, tipo: 'area', mult: 7, area: 10, mp: 45, cd: 42, anim: 'cravar', fx: 'terremoto', ef: { atordoa: 2 }, desc: 'O chão explode em lava.' }] },
  tecelao: { nome: 'Tecelão de Fogo', papel: 'Dano mágico', cor: '#ff7a2a', arma: 'cajado', mag: 1, alcance: 12, desc: 'Magia pesada de longe. Pouca vida.', dif: 'Médio',
    nomes: ['Acendedor', 'Tecelão de Fogo', 'Sol Errante', 'Coração de Estrela'], base: { hp: .8, mp: 1.7, atq: 1.35, def: .7, vel: .8, crit: .1 },
    golpes: [
      { id: 'brasa', nome: 'Lança de Brasa', nv: 1, tipo: 'projetil', mult: 2.3, mp: 10, cd: 2.6, cast: .8, range: 15, anim: 'conjura', fx: 'boladefogo', desc: 'Bola de fogo.' },
      { id: 'geada', nome: 'Agulha de Gelo', nv: 3, tipo: 'projetil', mult: 1.6, mp: 11, cd: 6, cast: .5, range: 15, anim: 'conjura', fx: 'gelo', ef: { lento: 4 }, desc: 'Fere e deixa lento.' },
      { id: 'anelfogo', nome: 'Anel de Fogo', nv: 7, tipo: 'area', mult: 2.1, area: 5.5, mp: 18, cd: 9, cast: .3, anim: 'cravar', fx: 'anelFogo', ef: { queima: 4 }, desc: 'Explode em volta e queima.' },
      { id: 'foco', nome: 'Mente Acesa', nv: 10, tipo: 'buff', mp: 15, cd: 28, anim: 'conjura', fx: 'foco', bf: { atq: .3, regmp: 6, t: 12 }, desc: 'Magia +30% e recupera mana.' },
      { id: 'raio', nome: 'Corrente de Raio', nv: 20, tipo: 'projetil', mult: 3.4, mp: 28, cd: 8, cast: .7, range: 15, salta: 3, anim: 'conjura', fx: 'raio', desc: 'Raio que pula em até 4 alvos.' },
      { id: 'meteoro', nome: 'Queda da Estrela', nv: 35, tipo: 'areaAlvo', mult: 8.5, area: 8, mp: 60, cd: 38, cast: 1.3, range: 17, anim: 'conjuraAlto', fx: 'meteoro', ef: { queima: 5 }, desc: 'Um meteoro cai no alvo.' }] },
  voz: { nome: 'Voz da Aurora', papel: 'Cura e bênçãos', cor: '#f2d36a', arma: 'cetro', mag: 1, alcance: 10, desc: 'Cura o grupo e deixa todos mais fortes.', dif: 'Médio',
    nomes: ['Noviço', 'Voz da Aurora', 'Coro Dourado', 'Alvorada'], base: { hp: .95, mp: 1.6, atq: .9, def: .95, vel: .9, crit: .06 },
    golpes: [
      { id: 'luz', nome: 'Raio de Luz', nv: 1, tipo: 'projetil', mult: 2.1, mp: 8, cd: 2.8, cast: .6, range: 14, anim: 'conjura', fx: 'luz', desc: 'Luz que fere.' },
      { id: 'cura', nome: 'Toque de Cura', nv: 1, tipo: 'cura', cura: .32, mp: 16, cd: 5, cast: .5, anim: 'conjura', fx: 'cura', desc: 'Cura quem do grupo está pior.' },
      { id: 'bencao', nome: 'Canto da Lâmina', nv: 7, tipo: 'buff', grupo: 1, mp: 22, cd: 20, anim: 'conjuraAlto', fx: 'bencao', bf: { atq: .2, vel: .15, t: 60 }, desc: 'Grupo: ataque +20%, velocidade +15%.' },
      { id: 'escudoluz', nome: 'Canto do Escudo', nv: 10, tipo: 'buff', grupo: 1, mp: 22, cd: 20, anim: 'conjuraAlto', fx: 'casca', bf: { def: .3, regen: 1.2, t: 60 }, desc: 'Grupo: defesa +30% e recupera vida.' },
      { id: 'pilar', nome: 'Pilar do Amanhecer', nv: 20, tipo: 'areaAlvo', mult: 3.3, area: 5, mp: 28, cd: 10, cast: .8, range: 14, anim: 'conjuraAlto', fx: 'pilar', ef: { atordoa: 1 }, desc: 'Coluna de luz sobre o alvo.' },
      { id: 'alvorada', nome: 'Alvorada', nv: 35, tipo: 'cura', cura: .7, grupo: 1, mult: 4, area: 9, mp: 55, cd: 45, cast: .8, anim: 'conjuraAlto', fx: 'alvorada', desc: 'Cura todo o grupo em 70% e fere em volta.' }] },
  chamador: { nome: 'Chamador', papel: 'Criatura aliada', cor: '#35c4c4', arma: 'cajado', mag: 1, alcance: 11, desc: 'Luta ao lado de uma fera espiritual.', dif: 'Fácil',
    nomes: ['Ouvinte', 'Chamador', 'Elo Selvagem', 'Voz das Feras'], base: { hp: .95, mp: 1.45, atq: 1, def: .85, vel: .85, crit: .08 },
    golpes: [
      { id: 'elo', nome: 'Garra Espiritual', nv: 1, tipo: 'projetil', mult: 2, mp: 9, cd: 3, cast: .5, range: 14, anim: 'conjura', fx: 'garra', desc: 'Garra fantasma no alvo.' },
      { id: 'invoca', nome: 'Chamar Fera', nv: 1, tipo: 'invoca', mp: 25, cd: 12, cast: 1, anim: 'conjuraAlto', fx: 'invoca', desc: 'Chama a fera que luta por você.' },
      { id: 'vinculo', nome: 'Vínculo Vital', nv: 7, tipo: 'cura', cura: .28, pet: 1, mp: 16, cd: 8, cast: .4, anim: 'conjura', fx: 'cura', desc: 'Cura você e a fera.' },
      { id: 'instinto', nome: 'Instinto', nv: 10, tipo: 'buff', pet: 1, mp: 20, cd: 28, anim: 'grito', fx: 'foco', bf: { atq: .3, vel: .2, t: 14 }, desc: 'Você e a fera batem mais.' },
      { id: 'matilha', nome: 'Matilha Fantasma', nv: 20, tipo: 'areaAlvo', mult: 3.4, area: 5.5, mp: 28, cd: 11, cast: .7, range: 14, anim: 'conjuraAlto', fx: 'matilha', ef: { sangra: 4 }, desc: 'Lobos fantasmas atropelam a área.' },
      { id: 'ancestral', nome: 'Rugido Ancestral', nv: 35, tipo: 'area', mult: 6.5, area: 9, mp: 55, cd: 42, cast: .8, anim: 'conjuraAlto', fx: 'ancestral', ef: { atordoa: 2 }, desc: 'O espírito da fera ruge e quebra tudo.' }] },
};

// ---------- ARMAS E GRAUS ----------
export const ARMAS = { espadaEscudo: 'Espada e escudo', adagas: 'Adagas', arco: 'Arco', duplas: 'Espadas gêmeas', pesada: 'Malho', cajado: 'Cajado', cetro: 'Cetro' };
export const GRAUS = [
  { nome: 'Ferro', nv: 1, cor: '#9aa3ad', cor2: '#6b4a2e', brilho: '#cfd8e0', preco: 60 },
  { nome: 'Bronze-Rubro', nv: 8, cor: '#c0713c', cor2: '#7a2f22', brilho: '#ffb070', preco: 600 },
  { nome: 'Prata', nv: 16, cor: '#aab2bc', cor2: '#2a3a58', brilho: '#9fc0e0', preco: 2800 },
  { nome: 'Aurora', nv: 25, cor: '#a8894a', cor2: '#46306a', brilho: '#e8cf90', preco: 9000 },
  { nome: 'Soberano', nv: 33, cor: '#39404f', cor2: '#c22a3a', brilho: '#ff5a6a', preco: 26000 }];
// ---------- loja de luxo ---------- (bonus: atq, def, hp, crit, vel em fração; o desenho fica em enfeites.js, menos a capa, que é este "v")
export const MONTARIAS = {
  cavalo: { nome: 'Cavalo do Trigal', desc: 'Manso e ligeiro.', preco: 12000, nv: 8, vel: 1.6 }, branco: { nome: 'Corcel Branco', desc: 'Criado no vento do mar.', preco: 35000, nv: 16, vel: 1.75 },
  lobo: { nome: 'Lobo de Guerra', desc: 'Só respeita quem não treme.', preco: 70000, nv: 20, vel: 1.85 }, cervo: { nome: 'Cervo Sagrado', desc: 'Chifres que brilham no escuro.', preco: 130000, nv: 28, vel: 2 },
  dragao: { nome: 'Filhote de Vhar', desc: 'Voa baixo sobre o chão. O mais rápido.', preco: 320000, nv: 40, vel: 2.4 } };
export const ASAS = {
  pluma: { nome: 'Asas de Pluma', desc: 'Velocidade +4%', preco: 30000, nv: 12, b: { vel: .04 } }, corvo: { nome: 'Asas de Corvo', desc: 'Crítico +5%', preco: 65000, nv: 20, b: { crit: .05 } },
  brasa: { nome: 'Asas de Brasa', desc: 'Ataque +8%', preco: 150000, nv: 30, b: { atq: .08 } }, vhar: { nome: 'Asas de Dragão', desc: 'Ataque +8% e vida +8%', preco: 280000, nv: 38, b: { atq: .08, hp: .08 } } };
export const CAPAS = {
  rubra: { nome: 'Capa Rubra', desc: 'Defesa +4%', preco: 8000, nv: 5, b: { def: .04 }, v: { c1: '#b01c24', c2: '#5a0a12', larg: .28, abre: 1.6, comp: 1.08, orn: '#e6b84a' } }, oceano: { nome: 'Capa do Mar', desc: 'Defesa +6%', preco: 18000, nv: 12, b: { def: .06 }, v: { c1: '#1c6a9a', c2: '#0a2a4a', larg: .28, abre: 1.6, comp: 1.08, orn: '#c8e4f0' } },
  noite: { nome: 'Manto Rasgado', desc: 'Vida +5%', preco: 40000, nv: 20, b: { hp: .05 }, v: { c1: '#2a2434', c2: '#0a080e', larg: .3, abre: 1.6, comp: 1.12, rasga: 1.4, orn: '#4a3a5a' } }, real: { nome: 'Manto Real', desc: 'Vida +8% e defesa +5%', preco: 90000, nv: 28, b: { hp: .08, def: .05 }, v: { c1: '#f4eee0', c2: '#d8b048', larg: .31, abre: 1.75, comp: 1.14, z: .05, orn: '#ffcf50' } },
  aurora: { nome: 'Véu da Aurora', desc: 'Vida +10% e defesa +8%', preco: 180000, nv: 36, b: { hp: .1, def: .08 }, v: { c1: '#5a2a9a', c2: '#3affd0', larg: .3, abre: 1.8, comp: 1.14, z: .05, orn: '#a8fff0', brilho: .9 } },
  campeao: { nome: 'Capa do Campeão', desc: 'Ataque +6% e vida +8%. Só o 1º da Arena usa.', preco: 0, nv: 1, b: { atq: .06, hp: .08 }, v: { c1: '#d8a020', c2: '#8a1420', larg: .31, abre: 1.75, comp: 1.14, z: .05, orn: '#fff0b0', brilho: .3 } } };
// mascotes: b = bônus no nível 1 (cresce 10% por nível); el = elemento; no 4º golpe dele sai ef (efeito no inimigo) ou cura (parte da sua vida)
export const MASCOTES = {
  faisca: { nome: 'Faísca', desc: 'Filhote de lobo. Queima o alvo.', preco: 15000, nv: 1, forma: 'mFaisca', el: 'fogo', b: { atq: .02 }, ef: { queima: 3 } },
  broto: { nome: 'Broto', desc: 'Cervinho da mata. Cura você.', preco: 15000, nv: 1, forma: 'mBroto', el: 'vento', b: { hp: .02 }, cura: .04 },
  novelo: { nome: 'Novelo', desc: 'Aranha azul. Deixa o alvo lento.', preco: 30000, nv: 12, forma: 'mNovelo', el: 'gelo', b: { crit: .01 }, ef: { lento: 2 } },
  pedrito: { nome: 'Pedrito', desc: 'Pedrinha com pernas. Atordoa o alvo.', preco: 60000, nv: 20, forma: 'mPedrito', el: 'terra', b: { def: .03 }, ef: { atordoa: .7 } },
  brasa: { nome: 'Brasa', desc: 'Lagarto de fogo. Queima por mais tempo.', preco: 120000, nv: 30, forma: 'mBrasa', el: 'fogo', b: { atq: .03 }, ef: { queima: 5 } } };
// armas lendárias: el = poder que às vezes sai no golpe comum
export const LENDAS = { fogo: { nome: 'da Chama Viva', cor: '#ff7a2a', desc: 'Às vezes queima o alvo', ef: { queima: 4 } }, gelo: { nome: 'do Inverno', cor: '#6ad4ff', desc: 'Às vezes deixa o alvo lento', ef: { lento: 2.5 } }, sombra: { nome: 'da Meia-Noite', cor: '#b45aff', desc: 'Às vezes rouba vida', suga: .04 } }, PRECO_LENDA = 6; // vezes o preço do grau

export const VAGAS = { arma: 'Arma', armadura: 'Armadura', elmo: 'Elmo', luvas: 'Luvas', botas: 'Botas', joia: 'Joia' };
// conjunto: armadura, elmo, luvas e botas do mesmo grau
export const CONJUNTO = { pecas: ['armadura', 'elmo', 'luvas', 'botas'], 2: { hp: .05 }, 3: { hp: .05, def: .08 }, 4: { hp: .1, def: .12, atq: .08 } };
// poder do conjunto completo (4 peças do mesmo grau), um por grau: a cada PODER_CADA golpes comuns explode em volta do alvo
export const PODER_CADA = 8, PODER = [{ nome: 'Estilhaço', el: 'terra', mult: .7, desc: 'explode pedras em volta do alvo' }, { nome: 'Labareda', el: 'fogo', mult: .8, desc: 'explode fogo e queima em volta', ef: { queima: 3 } }, { nome: 'Geada', el: 'gelo', mult: .9, desc: 'explode gelo e deixa lento em volta', ef: { lento: 2.5 } }, { nome: 'Alvorada', el: 'luz', mult: 1, desc: 'explode luz e cura 5% da sua vida', cura: .05 }, { nome: 'Tempestade', el: 'raio', mult: 1.3, desc: 'cai raio em todos em volta' }];
export const RARO = [{ nome: '', cor: '#d8d2c2', m: 1 }, { nome: 'Raro', cor: '#5fb0ff', m: 1.12 }, { nome: 'Épico', cor: '#c47aff', m: 1.26 }, { nome: 'Lendário', cor: '#ffb03a', m: 1.45 }];
export const BONUS_RARO = { atq: 'Ataque', def: 'Defesa', hp: 'Vida', crit: 'Crítico', vel: 'Velocidade' };

// ---------- MONSTROS ---------- forma = nome em FORMAS (bichos.js)
export const MONSTROS = {
  novilho: { nome: 'Novilho Bravo', nv: 1, forma: 'novilho', esc: .9, vel: 3.4, atq: .8, hp: .8 },
  lobo: { nome: 'Lobo Cinzento', nv: 4, forma: 'lobo', esc: .95, vel: 5.4, atq: 1, hp: .85, bravo: 1 },
  salteador: { nome: 'Salteador', nv: 7, forma: 'bandido', esc: 1, vel: 4, atq: 1.05, hp: 1, bravo: 1 },
  raizeiro: { nome: 'Barba-de-Musgo', nv: 10, forma: 'raizeiro', esc: .95, vel: 3, atq: 1, hp: 1.2 },
  cervo: { nome: 'Galhada Bravia', nv: 13, forma: 'cervo', esc: 1.1, vel: 5.6, atq: 1.1, hp: 1, bravo: 1 },
  ossario: { nome: 'Vigia de Osso', nv: 16, forma: 'esqueleto', esc: 1.05, vel: 3.4, atq: 1.1, hp: 1, bravo: 1 },
  ossoarq: { nome: 'Arqueiro de Osso', nv: 19, forma: 'esqArco', esc: 1.05, vel: 3, atq: 1.15, hp: .8, bravo: 1, longe: 12 },
  golem: { nome: 'Rachado', nv: 23, forma: 'golem', esc: 1.1, vel: 2.6, atq: 1.2, hp: 1.5 },
  escaravelho: { nome: 'Aranha-Rocha', nv: 26, forma: 'aranha', esc: 1.1, vel: 4.6, atq: 1.1, hp: 1, bravo: 1 },
  bruxa: { nome: 'Peludo do Brejo', nv: 29, forma: 'raizeiro2', esc: 1, vel: 3, atq: 1.2, hp: 1.1, bravo: 1, longe: 10 },
  tecedeira: { nome: 'Tecedeira Violeta', nv: 32, forma: 'aranha2', esc: 1.4, vel: 5, atq: 1.2, hp: 1.1, bravo: 1 },
  cavaleiro: { nome: 'Cavaleiro Sem Brasão', nv: 35, forma: 'cavaleiro', esc: 1.15, vel: 4.2, atq: 1.25, hp: 1.3, bravo: 1 },
  uivador: { nome: 'Uivador do Cume', nv: 36, forma: 'uivador', esc: 1.05, vel: 5.6, atq: 1.25, hp: 1.15, bravo: 1 },
  draconete: { nome: 'Lagarto de Vhar', nv: 38, forma: 'draconete', esc: .95, vel: 4.8, atq: 1.3, hp: 1.3, bravo: 1 },
  // só aparecem à noite (bonus = mais experiência e ouro)
  lua: { nome: 'Lobo da Lua', nv: 6, forma: 'loboLua', esc: 1.15, vel: 5.8, atq: 1.1, hp: 1, bravo: 1, noite: 1, bonus: 1.8 },
  vulto: { nome: 'Vulto Errante', nv: 18, forma: 'vulto', esc: 1.1, vel: 4.4, atq: 1.15, hp: 1.1, bravo: 1, noite: 1, bonus: 1.8 },
  noturno: { nome: 'Fera da Meia-Noite', nv: 32, forma: 'noturno', esc: 1.15, vel: 5.8, atq: 1.25, hp: 1.25, bravo: 1, noite: 1, bonus: 1.8 },
  // chefes com hora marcada
  tita: { nome: 'Titã Errante', nv: 25, forma: 'tita', esc: 2.7, vel: 3.2, atq: 1.6, hp: 34, chefe: 1, bravo: 1, poder: ['circulo', 'cone', 'chuva'] },
  viuva: { nome: 'Viúva Estelar', nv: 25, forma: 'viuva', esc: 3.4, vel: 4.6, atq: 1.6, hp: 30, chefe: 1, bravo: 1, poder: ['investida', 'chuva', 'circulo'] },
  serpe: { nome: 'Nevasca, a Serpe Azul', nv: 25, forma: 'serpe', esc: 2.7, vel: 4, atq: 1.6, hp: 32, chefe: 1, bravo: 1, poder: ['cone', 'circulo', 'chuva'] },
  // cripta
  sineiro: { nome: 'Sineiro Sem Rosto', nv: 20, forma: 'abade', esc: 1.75, vel: 3.6, atq: 1.45, hp: 13, chefe: 1, bravo: 1, poder: ['circulo', 'chuva', 'cone'] },
  guardiao: { nome: 'Guardião da Cripta', nv: 20, forma: 'colosso', esc: 1.9, vel: 3.2, atq: 1.45, hp: 14, chefe: 1, bravo: 1, poder: ['circulo', 'investida'] },
  // chefes
  galhada: { nome: 'Galhada-Rei', nv: 14, forma: 'cervoRei', esc: 2.1, vel: 5, atq: 1.6, hp: 14, chefe: 1, bravo: 1, poder: ['investida', 'circulo'] },
  abade: { nome: 'Abade de Osso', nv: 22, forma: 'abade', esc: 1.9, vel: 3.4, atq: 1.6, hp: 16, chefe: 1, bravo: 1, longe: 9, poder: ['circulo', 'chuva'] },
  colosso: { nome: 'Colosso da Pedreira', nv: 28, forma: 'colosso', esc: 2.5, vel: 2.8, atq: 1.8, hp: 20, chefe: 1, bravo: 1, poder: ['circulo', 'cone'] },
  matriarca: { nome: 'Matriarca do Brejo', nv: 34, forma: 'aranhaRainha', esc: 3.2, vel: 4.4, atq: 1.8, hp: 20, chefe: 1, bravo: 1, poder: ['chuva', 'investida'] },
  vhar: { nome: 'Vhar, o Céu Queimado', nv: 40, forma: 'dragao', esc: 3.1, vel: 4, atq: 2.1, hp: 34, chefe: 1, bravo: 1, poder: ['cone', 'chuva', 'circulo'] },
  // forte
  portao: { nome: 'Portão do Forte', nv: 25, forma: 'portao', esc: 1, vel: 0, atq: 0, hp: 65, parado: 1 },
};

// ---------- REGIÕES ---------- (x,z = centro no mapa)
export const REGIOES = [
  { id: 'porto', nome: 'Porto Vigia', x: 0, z: 200, r: 46, seguro: 1, nv: 'Cidade', cor: '#e9c46a' },
  { id: 'trigal', nome: 'Trigal Alvo', x: 0, z: 105, r: 58, nv: '1 a 8', bichos: ['novilho', 'lobo', 'salteador'], qtd: 20, cor: '#d8b648' },
  { id: 'bosque', nome: 'Bosque das Galhadas', x: -165, z: 120, r: 70, nv: '9 a 15', bichos: ['raizeiro', 'cervo'], qtd: 18, chefe: 'galhada', cx: -215, cz: 135, cor: '#4f8f4a' },
  { id: 'ossario', nome: 'Abadia Caída', x: 165, z: 110, r: 65, nv: '16 a 22', bichos: ['ossario', 'ossoarq'], qtd: 18, chefe: 'abade', cx: 205, cz: 110, cor: '#8a8a9a' },
  { id: 'pedreira', nome: 'Pedreira Rachada', x: -190, z: -45, r: 68, nv: '23 a 28', bichos: ['golem', 'escaravelho'], qtd: 16, chefe: 'colosso', cx: -238, cz: -55, cor: '#c08a5a' },
  { id: 'brejo', nome: 'Brejo Violeta', x: 185, z: -55, r: 68, nv: '29 a 34', bichos: ['bruxa', 'tecedeira'], qtd: 16, chefe: 'matriarca', cx: 232, cz: -62, cor: '#8a5ab0' },
  { id: 'disputa', nome: 'Terra Disputada', x: 0, z: -60, r: 62, nv: '25+ (clã rival)', bichos: ['cavaleiro'], qtd: 6, rival: 6, cor: '#b04a3a' },
  { id: 'forte', nome: 'Forte Coração-de-Pedra', x: 0, z: -205, r: 58, nv: 'Cerco', bichos: [], qtd: 0, cor: '#a0a0b8' },
  { id: 'cume', nome: 'Cume Queimado', x: -205, z: -205, r: 66, nv: '35 a 40', bichos: ['uivador', 'draconete'], qtd: 14, chefe: 'vhar', cx: -238, cz: -232, cor: '#d0502a' },
];

// ---------- MORADORES ----------
export const GENTE = [
  { id: 'isaura', nome: 'Capitã Isaura', papel: 'Missões', x: 0, z: 186, povo: 'valorense', gen: 'f', classe: 'baluarte', tier: 2, grau: 3, voz: 'dora' },
  { id: 'bento', nome: 'Bento Fole', papel: 'Ferreiro', x: -20, z: 197, povo: 'cobrim', gen: 'm', classe: 'quebra', tier: 1, grau: 1, voz: 'jeff', loja: 'forja' },
  { id: 'nela', nome: 'Nela Frasco', papel: 'Mercadora', x: 20, z: 197, povo: 'cobrim', gen: 'f', classe: 'tecelao', tier: 1, grau: 2, voz: 'dora', loja: 'mercado' },
  { id: 'oriel', nome: 'Oriel', papel: 'Bênçãos', x: -12, z: 214, povo: 'plumario', gen: 'm', classe: 'voz', tier: 2, grau: 3, voz: 'alex', loja: 'bencao' },
  { id: 'tarso', nome: 'Tarso Pedra-Guia', papel: 'Viagem', x: 12, z: 214, povo: 'rochalvo', gen: 'm', classe: 'chamador', tier: 1, grau: 2, voz: 'santa', loja: 'viagem' },
  { id: 'zefa', nome: 'Zefa Punho-Aberto', papel: 'Arena e desafios', x: -15, z: 185, povo: 'brasideo', gen: 'f', classe: 'dancarino', tier: 2, grau: 3, voz: 'dora', loja: 'desafios' },
  { id: 'quirino', nome: 'Quirino Rédea-Solta', papel: 'Montarias e luxo', x: 16, z: 184, povo: 'plumario', gen: 'm', classe: 'falcoeiro', tier: 1, grau: 2, voz: 'jeff', loja: 'luxo' },
  { id: 'arauto', nome: 'Arauto Cael', papel: 'Clã e cerco', x: 0, z: 222, povo: 'brasideo', gen: 'm', classe: 'dancarino', tier: 2, grau: 4, voz: 'cadu', loja: 'cla' },
];

// ---------- CLÃ DE ROBÔS ----------
export const ALIADOS = [
  { nome: 'Duda', povo: 'plumario', classe: 'voz', gen: 'f' }, { nome: 'Rocco', povo: 'rochalvo', classe: 'baluarte', gen: 'm' },
  { nome: 'Iara', povo: 'brasideo', classe: 'tecelao', gen: 'f' }, { nome: 'Teco', povo: 'cobrim', classe: 'falcoeiro', gen: 'm' },
  { nome: 'Nix', povo: 'brasideo', classe: 'sombra', gen: 'f' }, { nome: 'Breno', povo: 'valorense', classe: 'dancarino', gen: 'm' },
  { nome: 'Maga', povo: 'rochalvo', classe: 'quebra', gen: 'f' }, { nome: 'Luan', povo: 'plumario', classe: 'chamador', gen: 'm' }];
export const RIVAL = { nome: 'Corvos de Ferro', gente: ['Krail', 'Dessa', 'Morvan', 'Yrsa', 'Tibal', 'Quena', 'Orsk', 'Zilda'] };
export const LIVRES = ['Pedro77', 'LoboBr', 'Kaya', 'Juca_Tank', 'Mirela', 'ZecaArco'];
export const PAPO = {
  oi: ['Bora caçar!', 'Tô contigo, chefe.', 'Cheguei! Qual o plano?', 'Hoje tem cerco?'],
  nivel: ['Parabéns pelo nível!', 'Olha a força crescendo!', 'Boa, chefe!', 'Subiu! Agora vai.'],
  achado: ['Que item lindo!', 'Esse aí brilha, hein.', 'Sortudo demais.'],
  chefe: ['Chefe na área! Saiam do círculo vermelho.', 'Foco no grandão!', 'Eu curo, vocês batem.'],
  vence: ['CAIU! Mandamos bem!', 'Essa foi pra história.', 'Pelo estandarte!'],
  morre: ['Aguenta que já volto...', 'Caí! Continuem!', 'Doeu essa.'],
  livre: ['Alguém indo pro Bosque?', 'Vendo espada de Prata, baratinho.', 'Esse Trigal tá cheio hoje.', 'Alguém viu o Abade?', 'Preciso de cura no grupo!', 'Os Corvos tão na Terra Disputada, cuidado.', 'Encantei no +5 e quebrou, que dor.', 'Quem tem o Forte agora?'],
};

// ---------- MISSÕES ---------- alvo: mata | fala | nivel | chefe | cerco | equipa | encanta | grupo | evolui
export const MISSOES = [
  { t: 'Boas-vindas', d: 'Fale com a Capitã Isaura, na praça.', alvo: 'fala', q: 'isaura', n: 1, xp: 40, ouro: 30, fala: 'm0' },
  { t: 'Trigo pisado', d: 'Derrote novilhos bravos no Trigal Alvo.', alvo: 'mata', q: 'novilho', n: 5, xp: 120, ouro: 60, fala: 'm1' },
  { t: 'Chame seu clã', d: 'Abra o menu Clã e chame um aliado para o grupo.', alvo: 'grupo', n: 1, xp: 90, ouro: 80, fala: 'm2' },
  { t: 'Uivos à noite', d: 'Derrote lobos cinzentos.', alvo: 'mata', q: 'lobo', n: 6, xp: 380, ouro: 120, fala: 'm3' },
  { t: 'Aço melhor', d: 'Encante sua arma no Bento Fole.', alvo: 'encanta', n: 1, xp: 300, ouro: 150, perg: 2, fala: 'm4' },
  { t: 'Estrada livre', d: 'Derrote os salteadores.', alvo: 'mata', q: 'salteador', n: 8, xp: 1100, ouro: 260, fala: 'm5' },
  { t: 'Primeira prova', d: 'Chegue ao nível 10 e evolua sua classe com a Capitã.', alvo: 'evolui', q: 1, n: 1, xp: 700, ouro: 400, perg: 2, fala: 'm6' },
  { t: 'O bosque acordou', d: 'Derrote Barbas-de-Musgo no Bosque das Galhadas.', alvo: 'mata', q: 'raizeiro', n: 10, xp: 2300, ouro: 500, fala: 'm7' },
  { t: 'O rei do bosque', d: 'Derrube o Galhada-Rei. Leve o grupo!', alvo: 'mata', q: 'galhada', n: 1, xp: 4000, ouro: 1200, perg: 3, fala: 'm8' },
  { t: 'Sinos sem monge', d: 'Derrote vigias de osso na Abadia Caída.', alvo: 'mata', q: 'ossario', n: 12, xp: 7000, ouro: 1500, fala: 'm9' },
  { t: 'Flechas sem dono', d: 'Derrote Arqueiros de Osso na Abadia.', alvo: 'mata', q: 'ossoarq', n: 14, xp: 14000, ouro: 1800, perg: 2, fala: 'n7' },
  { t: 'Segunda prova', d: 'Chegue ao nível 20 e evolua de novo.', alvo: 'evolui', q: 2, n: 1, xp: 6000, ouro: 2000, perg: 3, fala: 'm10' },
  { t: 'Silenciar o Abade', d: 'Derrote o Abade de Osso. Leve o grupo!', alvo: 'mata', q: 'abade', n: 1, xp: 14000, ouro: 3500, perg: 3, fala: 'm11' },
  { t: 'Pedra que anda', d: 'Derrote rachados na Pedreira.', alvo: 'mata', q: 'golem', n: 12, xp: 20000, ouro: 4000, fala: 'm12' },
  { t: 'Corvos na estrada', d: 'Vença membros dos Corvos de Ferro na Terra Disputada.', alvo: 'mata', q: 'rival', n: 5, xp: 26000, ouro: 5000, perg: 4, fala: 'm13' },
  { t: 'O cerco', d: 'Tome o Forte Coração-de-Pedra. Fale com o Arauto.', alvo: 'cerco', n: 1, xp: 45000, ouro: 12000, perg: 5, fala: 'm14' },
  { t: 'O Colosso', d: 'Derrube o Colosso da Pedreira. Leve o grupo!', alvo: 'mata', q: 'colosso', n: 1, xp: 80000, ouro: 13000, perg: 4, fala: 'n1' },
  { t: 'Choro no brejo', d: 'Derrote Peludos do Brejo.', alvo: 'mata', q: 'bruxa', n: 14, xp: 100000, ouro: 13000, fala: 'n2' },
  { t: 'Teias violetas', d: 'Derrote Tecedeiras Violeta no Brejo.', alvo: 'mata', q: 'tecedeira', n: 14, xp: 130000, ouro: 14000, perg: 3, fala: 'n3' },
  { t: 'A mãe das teias', d: 'Derrote a Matriarca do Brejo. Leve o grupo!', alvo: 'mata', q: 'matriarca', n: 1, xp: 160000, ouro: 15000, perg: 5, fala: 'n4' },
  { t: 'Terceira prova', d: 'Chegue ao nível 35 e alcance a forma final.', alvo: 'evolui', q: 3, n: 1, xp: 50000, ouro: 15000, perg: 5, fala: 'm15' },
  { t: 'Uivos no cume', d: 'Derrote Uivadores do Cume.', alvo: 'mata', q: 'uivador', n: 12, xp: 200000, ouro: 16000, fala: 'n5' },
  { t: 'O ninho', d: 'Derrote Lagartos de Vhar.', alvo: 'mata', q: 'draconete', n: 12, xp: 240000, ouro: 18000, perg: 5, fala: 'n6' },
  { t: 'Céu queimado', d: 'Suba o Cume e derrote Vhar. Leve o grupo!', alvo: 'mata', q: 'vhar', n: 1, xp: 150000, ouro: 60000, perg: 10, fala: 'm16' },
  // depois do Vhar
  { t: 'O sino debaixo da terra', d: 'Vença a Cripta dos Sinos, nível 1. Abra Desafios.', alvo: 'cripta', q: 1, n: 1, xp: 200000, ouro: 20000, perg: 5, fala: 'p1' },
  { t: 'Nome na pedra', d: 'Chegue ao 10º lugar da Arena.', alvo: 'arena', q: 10, n: 1, xp: 250000, ouro: 25000, perg: 5, fala: 'p2' },
  { t: 'Terra desperta', d: 'Ligue o Mundo Desperto em Desafios e derrote chefes despertos.', alvo: 'desperto', n: 3, xp: 400000, ouro: 40000, perg: 8, fala: 'p3' },
  { t: 'O fundo da cripta', d: 'Vença a Cripta dos Sinos, nível 5.', alvo: 'cripta', q: 5, n: 1, xp: 500000, ouro: 50000, perg: 8, fala: 'p4' },
  { t: 'Campeão da Arena', d: 'Tome o 1º lugar da Arena.', alvo: 'arena', q: 1, n: 1, xp: 600000, ouro: 80000, perg: 10, fala: 'p5' },
  { t: 'Lenda sem fim', d: 'Chegue ao Renome 10.', alvo: 'renome', q: 10, n: 1, xp: 0, ouro: 150000, perg: 20, fala: 'p6' },
];

// ---------- DEPOIS DO VHAR E DESAFIOS ----------
export const RENOME = { atq: ['Ataque', .01], hp: ['Vida', .015], def: ['Defesa', .015], crit: ['Crítico', .003], ouro: ['Ouro', .02] };
export const HABCLA = { lamina: { nome: 'Lâmina', desc: 'Ataque do grupo +3%', b: { atq: .03 }, ic: 'arena' }, muralha: { nome: 'Muralha', desc: 'Defesa do grupo +4%', b: { def: .04 }, ic: 'protecao' }, sangue: { nome: 'Sangue', desc: 'Vida do grupo +3%', b: { hp: .03 }, ic: 'pv' }, cofre: { nome: 'Cofre', desc: 'Ouro +5%', b: { ouro: .05 }, ic: 'ouro' }, saber: { nome: 'Saber', desc: 'Experiência +5%', b: { xp: .05 }, ic: 'estrela' } };
export const FORTES = { muralha: { nome: 'Muralha dobrada', desc: 'O Coração aguenta mais na defesa', ic: 'muralha', preco: [30000, 70000, 140000] }, torre: { nome: 'Torres de cristal', desc: 'Atiram em quem invade o Forte', ic: 'torre', preco: [40000, 90000, 180000] }, oficina: { nome: 'Oficina', desc: '+3% de chance ao encantar', ic: 'oficina', preco: [50000, 110000, 220000] }, cofre: { nome: 'Tesouraria', desc: 'Junta 1.500 de ouro por hora', ic: 'tesouro', preco: [25000, 60000, 120000] } };
// ranking da Arena, do 1º ao 20º
export const LUTADORES = [['Aquiles do Sal', 'dancarino', 'm'], ['Noemi Trovão', 'tecelao', 'f'], ['Bravo Sete', 'quebra', 'm'], ['Lira', 'sombra', 'f'], ['Dom Ferrugem', 'baluarte', 'm'], ['Celeste', 'falcoeiro', 'f'], ['Ogro Manso', 'quebra', 'm'], ['Vésper', 'chamador', 'f'], ['Tito Relâmpago', 'dancarino', 'm'], ['Sabiá', 'falcoeiro', 'm'], ['Mãe Cinza', 'voz', 'f'], ['Risco', 'sombra', 'm'], ['Janaína', 'baluarte', 'f'], ['Faísca22', 'tecelao', 'm'], ['Pé-de-Vento', 'falcoeiro', 'f'], ['Gume', 'dancarino', 'f'], ['Zé Marreta', 'quebra', 'm'], ['Orvalho', 'chamador', 'm'], ['Cotovia', 'voz', 'f'], ['Novato_10', 'baluarte', 'm']];
export const DIARIAS = {
  mata: { t: 'Derrote monstros', n: 40, nv: 1, ic: 'pancada' }, chefe: { t: 'Derrote chefes', n: 2, nv: 14, ic: 'coroa' }, arena: { t: 'Vença na Arena', n: 1, nv: 5, ic: 'arena' }, cripta: { t: 'Vença a Cripta dos Sinos', n: 1, nv: 12, ic: 'cripta' }, noite: { t: 'Derrote monstros da noite', n: 8, nv: 4, ic: 'lua' },
  evento: { t: 'Lute contra o chefe com hora marcada', n: 1, nv: 10, ic: 'evento' }, encanta: { t: 'Encante peças no Bento', n: 3, nv: 3, ic: 'forja' }, rival: { t: 'Vença Corvos de Ferro', n: 5, nv: 25, ic: 'sombra' } };

// ---------- FALAS COM VOZ ---------- v = voz, tom = afinação (1 = normal). O gerador de voz lê daqui.
const F = (v, t, tom = 1, vel = 1) => ({ v, t, tom, vel });
export const FALAS = {
  abre: F('santa', 'Cinco povos. Um só forte. E um estandarte esperando por quem tiver coragem de erguê-lo.', .95, .92),
  m0: F('dora', 'Você chegou na hora certa. Porto Vigia precisa de gente que não foge. Comece pelo Trigal, os novilhos bravos estão pisando a colheita inteira.'),
  m1: F('dora', 'Bom trabalho. O trigo está salvo. Agora, ninguém vence sozinho. Chame alguém do seu clã.'),
  m2: F('dora', 'Isso! Um grupo de verdade. Os lobos estão descendo do morro. Cuidem deles juntos.'),
  m3: F('dora', 'A noite ficou quieta de novo. Leve sua arma ao Bento, ele deixa o fio mais forte.'),
  m4: F('dora', 'Agora sim, aço de respeito. Os salteadores fecharam a estrada. Abra caminho.'),
  m5: F('dora', 'A estrada é nossa. Quando chegar ao nível dez, volte. Está na hora da sua primeira prova.'),
  m6: F('dora', 'Veja só, você mudou. O bosque a oeste também mudou. As raízes estão andando.'),
  m7: F('dora', 'As raízes obedecem a um rei. O Galhada-Rei. Leve seu clã e não fique parado no círculo vermelho.'),
  m8: F('dora', 'Você derrubou o rei do bosque! Mas os sinos da abadia tocaram, e lá não vive mais ninguém.'),
  m9: F('dora', 'Ossos de pé outra vez. E os arqueiros ainda guardam os muros. Silencie todos.'),
  m10: F('dora', 'Que presença. Agora acabe com isso. O Abade ainda reza, e cada reza levanta um morto.'),
  m11: F('dora', 'Os sinos pararam. Obrigada. Na pedreira, a própria pedra começou a andar.'),
  m12: F('dora', 'Os Corvos de Ferro estavam acordando os golens. Encontre eles na Terra Disputada.'),
  m13: F('dora', 'Eles recuaram para o forte. Chegou o dia. Fale com o Arauto e erga o seu estandarte.'),
  m14: F('dora', 'O Forte é seu! Nunca vi um clã lutar assim. Mas a pedreira voltou a tremer. O Colosso acordou.'),
  m15: F('dora', 'Agora você é lenda viva. Olhe para o Cume. O céu está queimando.'),
  m16: F('dora', 'Vhar caiu. Hoje, as crianças de Porto Vigia vão dormir em paz. Obrigada, de coração.'),
  n1: F('dora', 'O Colosso virou entulho. Agora é o brejo. Quem passa por lá ouve um choro à noite. Vá ver.'),
  n2: F('dora', 'Eles estavam fugindo de algo pior. Teias violetas fecharam o caminho. Limpe tudo.'),
  n3: F('dora', 'As teias têm uma mãe, a Matriarca. Leve o grupo inteiro.'),
  n4: F('dora', 'A rainha das aranhas caiu! Falta só a última prova. Volte no nível trinta e cinco.'),
  n5: F('dora', 'Os uivos pararam. Mas os lagartos ainda guardam o ninho.'),
  n7: F('dora', 'Os muros estão livres. Fique mais forte. No nível vinte, venha para a segunda prova.'),
  n6: F('dora', 'O ninho está aberto. Vhar espera por você. Leve todo mundo.'),
  bento: F('jeff', 'Chega mais! Até o mais três é garantido. Depois disso, é coragem.', 1.12),
  nela: F('dora', 'Poção, centelha, pergaminho! Tudo fresquinho, quase tudo legal.', 1.18, 1.08),
  oriel: F('alex', 'Que o vento leve o seu medo. Aceite a minha bênção.', 1.02, .95),
  tarso: F('santa', 'As pedras-guia lembram o caminho. Para onde vamos?', .86, .95),
  arauto: F('cadu', 'O Forte só respeita quem bate no portão. Quer começar o cerco?', .9),
  t_anda: F('dora', 'Oi! Vou te ensinar o básico. Primeiro, ande um pouco.', 1.02, 1.04), t_missao: F('dora', 'Aqui fica a sua missão. Toque nela que eu te levo.', 1.02, 1.04), t_luta: F('dora', 'Achamos! Escolha um monstro para lutar.', 1.02, 1.04), t_golpe: F('dora', 'Isso! Agora use um golpe especial.', 1.02, 1.04),
  t_auto: F('dora', 'Cansou? Ligue o automático e o herói luta sozinho.', 1.02, 1.04), t_cla: F('dora', 'Ninguém vence sozinho. Chame alguém do seu clã.', 1.02, 1.04), t_forja: F('dora', 'Hora de deixar a sua arma mais forte.', 1.02, 1.04), t_fim: F('dora', 'Pronto! Agora o mundo é seu. Boa sorte!', 1.02, 1.04),
  chetita: F('santa', 'Pequenos! Eu sou a montanha que anda!', .82, .9), cheviuva: F('dora', 'Venham, venham todos. Minha teia tem lugar.', .8, .88),
  chesineiro: F('alex', 'Cada badalada, um nome. A próxima é a sua.', .75, .85), cheguardiao: F('santa', 'Ninguém acorda os reis. Ninguém.', .74, .86),
  zefa: F('dora', 'Quer briga de verdade? A Arena tem vinte nomes na pedra. O seu ainda não está lá.', .92, 1.02),
  quirino: F('jeff', 'Montaria, asa, capa e arma rara. Se tem ouro, tem conversa!', 1.05),
  arena1: F('cadu', 'Lutadores, em posição. Comecem!', .9), arenaV: F('cadu', 'Vitória! A pedra tem um nome novo!', .9), arenaX: F('cadu', 'Fim de luta. Volte quando estiver mais forte.', .9), campeao: F('cadu', 'Temos um novo campeão da Arena!', .9, .95),
  cripta1: F('santa', 'Os sinos sabem que você entrou.', .85, .9), criptaV: F('santa', 'O sino se calou. Leve o que é seu.', .9, .92),
  evento1: F('cadu', 'Atenção! Um gigante chegou ao Campo do Meio. Os Corvos também estão a caminho!', .92, 1.05), eventoV: F('cadu', 'O tesouro do gigante é nosso!', .92, 1.02), eventoX: F('cadu', 'Os Corvos levaram o tesouro desta vez.', .92),
  noite: F('santa', 'A noite caiu. Outras coisas acordaram.', .9, .92), desperta: F('santa', 'A terra despertou. Agora, tudo aqui quer testar a sua lenda.', .88, .9),
  p1: F('dora', 'Um sino tocando debaixo da terra? Você entrou, e voltou. Agora vá à Arena, querem ver sua lâmina.'), p2: F('dora', 'Seu nome está na pedra. Mas a terra mudou depois de Vhar. Os chefes voltaram mais fortes.'), p3: F('dora', 'Nem a terra desperta segura você. A cripta tem um fundo. Desça até ele.'),
  p4: F('dora', 'Ninguém tinha voltado de tão fundo. Só falta uma coisa. O primeiro lugar da Arena.'), p5: F('dora', 'Campeão! Porto Vigia inteiro gritou o seu nome.'), p6: F('dora', 'Sua história vai ser contada por cem anos. E você ainda nem terminou.'),
  evolui: F('santa', 'A prova foi vencida. Levante-se com um novo nome.', .92, .92),
  cerco1: F('cadu', 'O cerco começou! Derrubem o portão!', .92, 1.05),
  cerco2: F('cadu', 'O portão caiu! Para dentro!', .92, 1.05),
  cerco3: F('cadu', 'O Coração está livre! Segure a posição e canalize!', .92, 1.05),
  cerco4: F('cadu', 'O forte tem novo dono! Ergam o estandarte!', .92, 1),
  cercoX: F('cadu', 'Recuar! O cerco falhou. Voltaremos mais fortes.', .92),
  defesa: F('cadu', 'Os Corvos estão no pátio! Defendam o Coração!', .92, 1.05),
  chegalhada: F('santa', 'Este bosque tem dono!', .84, .9), cheabade: F('alex', 'Ajoelhe-se, e levante-se osso.', .86, .88), checolosso: F('santa', 'Pequeno. Quebra fácil!', .92, .9),
  chematriarca: F('dora', 'Que visita gostosa. Fique para o jantar.', .8, .85), chevhar: F('santa', 'Eu queimei o céu. O que é um estandarte para mim?', .82, .9),
  // gritos de luta por classe: a, b, c + evolução
  gmA: F('faber', 'Agora!', .95, 1.1), gmB: F('faber', 'Toma essa!', .95, 1.1), gmC: F('faber', 'Pelo estandarte!', .95, 1.05), gmD: F('faber', 'Não vou recuar!', .95, 1.05), gmE: F('faber', 'Isso acaba aqui!', .95, 1.02), gmM: F('faber', 'Ainda não acabou.', .95, .92), gmN: F('faber', 'Estou mais forte!', .95, 1.05),
  gfA: F('dora', 'Agora!', 1.04, 1.1), gfB: F('dora', 'Toma essa!', 1.04, 1.1), gfC: F('dora', 'Pelo estandarte!', 1.04, 1.05), gfD: F('dora', 'Não vou recuar!', 1.04, 1.05), gfE: F('dora', 'Isso acaba aqui!', 1.04, 1.02), gfM: F('dora', 'Ainda não acabou.', 1.04, .92), gfN: F('dora', 'Estou mais forte!', 1.04, 1.05),
  u_baluarte_m: F('faber', 'Ninguém passa!', .86), u_baluarte_f: F('dora', 'Ninguém passa!', .97), u_sombra_m: F('alex', 'Apague a luz.', .95), u_sombra_f: F('dora', 'Apague a luz.', 1), u_falcoeiro_m: F('cadu', 'Voa, falcão!', 1.05), u_falcoeiro_f: F('dora', 'Voa, falcão!', 1.02, .92),
  u_dancarino_m: F('faber', 'Que venham mil lâminas!', 1), u_dancarino_f: F('dora', 'Que venham mil lâminas!', 1.03), u_quebra_m: F('jeff', 'A terra vai tremer!', .95), u_quebra_f: F('dora', 'Agora a terra vai tremer!', 1, .92), u_tecelao_m: F('alex', 'Que a estrela caia agora!', 1), u_tecelao_f: F('dora', 'Que a estrela caia agora!', 1.03),
  u_voz_m: F('alex', 'Que nasça o dia!', 1.03), u_voz_f: F('dora', 'Que nasça o dia!', 1.08), u_chamador_m: F('cadu', 'Acorde, ancestral!', .95), u_chamador_f: F('dora', 'Acorde, ancestral!', 1.02),
  caca0: F('dora', 'Achei você. Ninguém foge de mim.', .9, 1), caca1: F('alex', 'Sua cabeça vale ouro!', .9, 1.02), caca2: F('cadu', 'Você não vai ouvir a flecha.', .88, .95), caca3: F('santa', 'Que pena. Eu até gostava de você.', .98, .95), caca4: F('jeff', 'Dance comigo!', .95, 1.08), caca5: F('alex', 'Daqui você não passa.', .82, .92), cacaV: F('alex', 'Da próxima vez, traga mais gente.', .88, 1), quebrou: F('cadu', 'Ele quebrou! Agora, com tudo!', 1.05, 1.1), cheserpe: F('santa', 'O inverno desceu do céu. Ajoelhem-se.', .8, .88),
  a_vence: F('cadu', 'Mandamos bem, chefe!', 1.08), a_cura: F('dora', 'Aguenta, eu te curo!', 1.12, 1.08), a_chefe: F('jeff', 'Cuidado com o círculo vermelho!', .95, 1.08), a_oi: F('jeff', 'Tô contigo, chefe!', .95, 1.05),
};
