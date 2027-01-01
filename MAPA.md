# MAPA do Estandarte
Jogo 3D de uma pessoa. Abre em `index.html`. Não precisa compilar.

## Quer mudar X → mexa em Y
| Quero mudar | Arquivo |
|---|---|
| Nomes, classes, golpes (dano, mana, espera), monstros, missões, falas escritas | `js/dados.js` |
| Dificuldade, experiência, preços, itens, chance de encantar | `js/regras.js` |
| Como luta, robôs, chefes, cerco, câmera do jogo | `js/jogo.js` |
| Visual dos golpes (luzes, explosões, rastros) | `js/efeitos.js` |
| Elementos dos golpes (fogo, gelo, raio, sombra, terra, luz, vento, alma): cores, estouro, chão rachado | `js/efeitos.js` (`ELEM`, `ELCLASSE`) |
| Jeito de andar: pé firme, quadril, curva, rabo | `js/passos.js` (`JEITO`) |
| Aparência dos personagens (corpo, roupa por evolução, cabelo) | `js/herois.js` |
| Deixar os enfeites mais vivos ou mais sérios | `js/herois.js` (`sobrio`), `js/armas.js` (`velha`) |
| Cor da pele e do cabelo de cada povo | `js/dados.js` (`POVOS`) |
| Arco: corda, flecha e mira | `js/armas.js` (`miraArco`) |
| Gráfico Suave e Ultra | escolha em `js/principal.js`, botões em `js/tela.js` |
| Armas em 3D | `js/armas.js` |
| Movimentos (qual animação cada golpe usa) | `js/movimento.js` |
| Monstros em 3D (tamanho, cor) | `js/bichos.js` |
| Relevo, estradas, água, céu, clima de cada região | `js/terreno.js` |
| Cidade, forte, árvores, pedras, colisão | `js/mundo.js` |
| Luz, sombra e brilho | `js/cena.js` |
| Menus, barras, loja, mapa, avisos | `js/tela.js` |
| Cores e tamanhos dos menus | `css/jogo.css` |
| Tela inicial e criação do personagem | `js/criacao.js` |
| Arena, cripta (regras, prêmios, armadilhas), chefe com hora marcada, Mundo Desperto | `js/desafios.js` |
| Desenho da arena, da cripta e das melhorias do forte | `js/lugares.js` |
| Clã (nível), melhorias do forte, Renome, missões do dia, loja de luxo | `js/progresso.js` |
| Dia, noite, chuva e monstros da noite | `js/clima.js` |
| Montarias e asas em 3D | `js/enfeites.js` |
| Preços de montaria, asas, capas e armas lendárias; bônus de conjunto | `js/dados.js` |
| Risco e chance de encantar (+10 em diante quebra) | `js/regras.js` (`chance`, `ENC_QUEBRA`) |
| Esquiva: distância, espera, prêmio | `js/jogo.js` (`ESQUIVA`, `escapou`) |
| Mascotes: nomes, preço, poder | `js/dados.js` (`MASCOTES`) |
| Mascotes: como andam, lutam, pegam moedas, nível | `js/mascote.js` |
| Poder do conjunto completo | `js/dados.js` (`PODER`) |
| Presença de 7 dias e clã que caça com o jogo fechado | `js/progresso.js` |
| Golpe carregado, golpe final, câmera lenta, equilíbrio do chefe, forma lendária, caçador rival | `js/luta.js` (números no começo) |
| Conta na nuvem: quadro de entrar e criar | `js/conta.js` |
| Banco de dados (Supabase, projeto `estandarte`): contas, sessões, cópias de 7 dias | `js/guarda.js` (funções `est_*`) |
| Vibração do celular | `js/som.js` (`treme`) |
| Tutorial do começo (textos e ordem dos passos) | `js/tutorial.js` |
| Guia do jogo, botão ? (textos e o que recomendar) | `js/guia.js` |
| Teclas, toque, carregamento | `js/principal.js` |
| Música, sons e volume | `js/som.js` |
| Botão Testar fala (Opções) | `js/som.js` (`testaFala`), texto em `js/tela.js` |
| Salvar o jogo, código para levar o personagem | `js/guarda.js` |
| Versão da tela inicial (ícone, nome, uso sem internet) | `app/` (monta com `python3 app/monta.py PASTA`) |

## Outros
- `js/estado.js` o objeto `G` (tudo que está acontecendo agora) · `js/icones.js` ícones · `js/malha.js` materiais e brilho das armas · `js/lib/` Three.js (não mexer; o `GLTFLoader.js` tem um ajuste para a página do Claude)
- `mod/rosto.bin` cabeças, olhos, cabelos e barbas · `tex/rosto_*` pele do rosto · `tex/fios` cabelo · `tex/k_* r_* w_* p_*` armadura, couro, manto e roupa simples
- `mod/` modelos 3D · `tex/` texturas · `voz/` falas em MP3 (nome do arquivo = id em `FALAS`, no `dados.js`)
- `PESQUISA.md` como o gênero funciona · `CREDITOS.md` de onde veio cada coisa
- No GitHub: ramo `main` = projeto · ramo `gh-pages` = site montado que o celular abre (gerar com `app/monta.py`, não editar à mão)
