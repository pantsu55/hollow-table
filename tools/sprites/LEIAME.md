# Sprites das miniaturas: como são feitos

Esta pasta guarda o processo que gera as camadas em `sprites/tactics/`. Ela existe para que
qualquer camada possa ser refeita do zero, igualzinha, sem depender de nada guardado fora do
repositório.

## Regra de ouro

**Arquivo gerado nunca é corrigido à mão.** Corrige-se a fonte (em `dados/`) ou o passo que
gera, e roda-se de novo. Correção feita direto no PNG gerado some na próxima vez que o passo
rodar, e é assim que aparecem os "pixels brotando".

## O que é fonte e o que é gerado

| Tipo | Onde | Exemplos |
|---|---|---|
| Fonte (mestre) | `dados/<conjunto>/` | corpo e roupa originais, desenho de cada penteado, cabelo da IA nos quadros especiais, posição da cabeça em cada quadro, boneco pelado enviado ao PixelLab (`pelado/`) |
| Fonte (mestre) | `sprites/tactics/<conjunto>/` | camadas que não seguem a cabeça: armas, mão; os cabelos antigos; todo o guerreiro (ainda não está em peças) |
| Gerado | `sprites/tactics/<conjunto>/` | corpo e roupa em peças, cabelo padrão e penteados, orelhas, presas, chifres, elmo e `elmo_p`, `manifest.json` |

## Cores

As camadas existem só na cor padrão (pele clara, cabelo castanho). **O app troca a cor na hora**,
com os mapas de cor que ficam no `manifest.json` (`cores`), gerados por `folha.rehash()` a partir
das paletas de `cores.py`:

- a troca é **pura**: cada cor do desenho vira sempre a mesma cor da paleta escolhida, em qualquer quadro;
- o que não deve mudar de cor (olho, prendedor do cabelo) fica na camada `<nome>_fixo`, desenhada logo depois;
- `tinge` diz que troca cada camada recebe (pele ou cabelo); `clarao` lista os quadros de clarão do
  dano (quase todo brancos), que ficam como estão.

Cor nova = uma linha nova em `PELES`/`CABELOS` (em `cores.py` e no `tactics.js`, para a bolinha do editor)
e `folha.rehash()`.

Penteado novo (feito no boneco pelado) passa, ao ser montado, para o castanho do cabelo padrão do
conjunto (`cores.CASTANHO`, troca pura por luz). Assim o castanho é o mesmo em todos os penteados, e as
outras cores saem iguais também. As himes ficaram nas cores em que vieram.

## Comandos (rodar dentro desta pasta)

```
python3 conferir.py                   # CONFERÊNCIA COMPLETA: rodar antes de publicar (~1 min)

python3 construir.py guerreira [plano]  # REFAZ TUDO que é gerado, na ordem certa (com "plano": recalcula a posição da cabeça)
python3 boneco.py guerreira [plano]   # só o corpo e a roupa em peças
python3 acessorios.py guerreira       # só orelhas, presas, chifres e elmo
python3 penteado.py guerreira [nomes] # só os penteados (sem nomes: todos de dados/<conjunto>/penteados)
python3 opcoes.py opcoes.json         # prévia das opções de um penteado novo (página com todas no testador)
python3 conferir_app.py               # o app desenha igual à montagem? (tem que dar 0 diferentes)
python3 -c "import folha; folha.rehash()"   # refaz o manifest.json (hashes e mapas de cor)
python3 revisao.py                    # página de revisão em /tmp/revisao/index.html (com "Careca" e "Sem roupa"
                                      # no testador, para conferir rosto e corpo sem nada por cima)
```

`HT_SPRITES=/outra/pasta` faz tudo ler e gravar numa cópia dos sprites, para testar sem mexer no app.

## Arquivos

- `caminhos.py`: onde ficam as pastas.
- `folha.py`: lê e grava as folhas (grade de 17 colunas de quadros 64x64) e o `manifest.json`.
- `montar.py`: monta um quadro igual ao app (ordem das camadas e cores).
- `cores.py`: paletas e troca de cor de pele e cabelo.
- `boneco.py`: boneco em peças (cabeça padrão + braço da frente).
- `construir.py`: refaz tudo que é gerado, na ordem certa.
- `animacoes.py` + `dados/<conjunto>/animacoes.json`: animações por regra (parado e defesa: uma pose +
  respiração; quadros sem uso vazios), os pulos de cabeça conferidos (`saltos_cabeca`) e as posições
  de cabeça decididas à mão (`caminho_cabeca`, quando a IA mexe a cabeça sem o corpo acompanhar).
- `acessorios.py`: orelhas, presas, chifres e elmo (o desenho do Parado 0 seguindo a cabeça).
- `penteado.py`: penteados e o cabelo padrão (um desenho por direção que segue a cabeça).
- `opcoes.py`: prévia das opções de penteado, para escolher antes de fazer a queda e o dano.
- `pixellab.py`: leitura das imagens que voltam do PixelLab.
- `conferir.py`: conferência completa (arquivos e manifesto, gerados refeitos do zero, app x montagem,
  pedaços soltos, furos, caminho da cabeça, acessórios presos à cabeça, cabelo firme, tamanho da revisão).
- `conferir_app.py`: confere o `tactics.js` num navegador de verdade.
- `revisao.py` + `revisao/`: página de revisão.

## Regras que valem para tudo

- **Tudo que fica preso à cabeça** (cabelo, orelha, chifre, presa, elmo) é um desenho só por direção,
  o do Parado 0, colocado onde a cabeça está em cada quadro (`plano.json`). Nada "ferve" nem sai do lugar.
- **Parado e defesa** saem de uma pose só, com respiração (do peito para cima desce 1 px).
- **Queda** é um quadro só: caído no chão.
- **Quadro especial** é só o caído, onde a cabeça gira: ali vale o desenho original de cada peça. Nos
  penteados do boneco pelado, o caído usa o cabelo genérico do conjunto (o do penteado padrão, que já
  está no app; o comprimento fica escondido embaixo do corpo).
- **Cabeça e rosto são um desenho só**, a cabeça pelada do PixelLab (`cabeca_nua.png`, em
  `boneco.cabeca_limpa`), igual em todos os quadros menos os especiais. Assim nenhum resto de cabelo ou
  sombra dele aparece no rosto, qualquer que seja o penteado. O contorno da cabeça antiga que sobra em
  volta dela (até 2 px, sem ligação com braço ou ombro) sai.
- **Dano de frente:** a cabeça não gira. Nos quadros 1 e 2 a cabeça girada sai inteira e entra a padrão,
  que acompanha o recuo do corpo (`cabeca_girada` em `animacoes.json`).
- **Ombro do braço da frente** (raio de 3,5 px no ponto do ombro): fica embaixo do cabelo, que cai por
  cima dele (`boneco.ombro`). O braço da frente só passa por cima do cabelo dali para baixo.
- **Clarão do dano** (quadro 0): é o quadro 1 em branco, em todas as camadas geradas, com as cores do
  clarão original (`animacoes.branco`). O app não troca a cor desse quadro.
- **Furo de 1 pixel** (pixel vazio com os 4 vizinhos cheios, onde duas peças quase se encostam): o app
  fecha na hora de desenhar, com a cor mais escura em volta. A montagem em Python faz igual.
- **Cabelo com elmo** (`penteado.sob_elmo`): só aparece o que sai por baixo da aba e o que cobre a cabeça
  onde ela passa do elmo. Mecha subindo pelo lado do elmo e sobra de até 3 pixels saem.
- **O que vai sobre o corpo é desenhado no boneco pelado** (corpo, olhos e braço da frente, sem roupa):
  assim o cabelo não se molda à armadura e serve para qualquer roupa que entrar depois.

## Boneco em peças

- **Cabeça padrão:** a cabeça pelada do PixelLab (`cabeca_nua.png`; linha do queixo em `cabeca.json`),
  com rosto e tudo, colocada em cada quadro no lugar indicado em `plano.json`. Para achar esse lugar
  (`plano`), usa-se a cabeça do Parado 0 completada pela nua (`head_template`), que tem o mesmo contorno.
- **Braço da frente:** fica nas camadas `corpo_frente` e `roupa_frente`, desenhadas por cima do
  cabelo. Ele é separado com os pontos do esqueleto do PixelLab (`esqueleto_DL.json`). Só de frente.
- **Quadro especial:** o caído. A cabeça gira nele, então não é trocada pela padrão.
- **Sobra da cabeça antiga:** pedacinho de até 3 pixels solto acima do queixo sai.

## Conjunto novo (corpo) em peças

1. `dados/<conjunto>/originais/`: corpo (com os olhos), roupa, cabelo padrão (`cabelo`, `_pele`, `_fixo` e as
   versões `_elmo`) e as peças da cabeça (orelhas, presas, chifres, elmo), quadro a quadro.
2. `careca/<dir>_<anim>.png`: corpo+roupa de cada animação (dano começa no quadro 1; queda com 7 lugares, o 6 é o caído).
3. `cabeca_nua.png` (rotações SW e NW do personagem base careca, já na posição do quadro 64x64) e `cabeca.json`.
4. `esqueleto_DL.json`: `estimate_skeleton` do PixelLab em cada quadro de frente (0,1 geração cada).
5. `animacoes.json`: pose da defesa e pulos de cabeça conferidos.
6. `python3 construir.py <conjunto> plano`, depois `conferir.py` e revisão comparando com o antes.

## Penteado novo (receita)

As bases do PixelLab têm o boneco pelado de `dados/<conjunto>/pelado/` (rotações SW e NW; também a queda,
com os quadros 2 a 6 da queda original, e o dano 1 a 4, que só seriam usados para pedir à IA o cabelo de
um quadro especial). Se o corpo mudar, refazer esses arquivos e salvá-los de novo nas bases
(`save_to_asset`; animação: `pixelart_workbench split <tira> --grid Nx1` antes).

Um penteado novo custa só as opções (6 gerações cada): o resto sai do desenho.

1. **Opções:** `character_equipment make_item` (slot `hair`, cabelo "dark brown") na base do conjunto.
   Três ou mais opções; até 8 trabalhos ao mesmo tempo. Tirar o item vestido (`take_off`) antes de uma
   leva nova, para a IA não desenhar por cima de outro cabelo.
2. **Desenhos:** `character_equipment show` com o `item_id` dá as camadas por direção; juntar as SW e NW
   com `pixelart_workbench join <urls> --as sheet --columns 2` e cortar com `pixellab.load(img, 2, linhas, 60)`.
   Cada opção vira um `desenho.png` (DL e UL lado a lado, 60x60 cada).
3. **Escolha:** `python3 opcoes.py opcoes.json` monta a página com todas as opções no testador (andando,
   atacando, com elmo, caído, em outras cores), já como vão ficar.
4. **Escolhido:** `dados/<conjunto>/penteados/<nome>/desenho.png` e `penteado.json` com `"base": "pelado"`;
   o nome no app entra em `revisao.PENTS_TODOS` (e, depois de aprovado, no `PENTS` do `tactics.js`).
5. **Parte de trás** (opcional): `inpaint_image_pro_flash` no desenho DL → `tras_DL.png`.
6. `python3 construir.py <conjunto>`, depois `conferir.py`, depois a revisão.

Cabelo da IA no caído (opcional, 8 gerações): `dress_animation` do item no grupo da queda, juntar a queda
DL e a queda UL (`join ... --as rows`), `pixellab.extrair_especiais`, e gravar `especiais_DL.png`,
`especiais_UL.png` e `especiais.json` (`{"DL": [["KO", 0]], "UL": [["KO", 0]]}`).

## PixelLab

- Personagem base da guerreira: `a35e3c40-baf5-4d81-bc7b-8c348421346d` (60x60; no quadro do app, posição 2,2).
- Personagem base do guerreiro: `bb25de96-9c95-4e89-85a2-c631b924e9ab` (era 48x48; o PixelLab aumentou a tela
  para 60x60 no primeiro cabelo, com o boneco no centro: no quadro do app, também posição 2,2).
- Nas duas, as rotações SW e NW e as animações de queda e dano (SW e NW) têm o boneco pelado. As outras
  animações ainda têm os quadros antigos (com roupa), que os penteados não usam.
- Animações têm tela de 64x64 (o nosso quadro inteiro), mesmo com a rotação menor.
- Grupos da guerreira: andar `7d8db374`, magia `5ecd4325`, ataque `ea8078fb`, dano `f9e1decb`,
  defesa `1681cf1f`, queda `0f48c9fd`, levantar `5dd47bc0`, tiro de frente `dc3b17d5`, tiro de
  costas `d39344f3`.
- Grupos do guerreiro: dano `d0f0fd11`, queda `07188871`.
- No dano, o quadro k do app é o quadro k-1 do PixelLab (o 0 do app é o clarão branco).
- Custos: opção de cabelo (`make_item`) 6 gerações; `dress_animation` 8 por animação.

## Cópia no PC (Aseprite)

É uma cópia de mão única (repositório → PC), sem caminho de volta. Quem editar lá perde o que fez.

## Roupa nova (receita)

As bases do PixelLab têm, na animação "Walk esqueleto" (guerreira `7d8db374`, guerreiro `abb7b5ee`), o boneco
pelado em todas as posições de que a roupa precisa, numa tira só por direção (`dados/<conjunto>/pelado/<dir>_Todos.png`,
ordem em `Todos.json`: parado, andar, magia, ataque, pose da defesa, levantar, tiro, dano 1-4 e o caído).
Uma roupa custa cerca de 15 gerações: `make_item` (6) e `dress_animation` nessa animação (9).

1. `character_equipment make_item` (slot `top`) na base; conferir as rotações.
2. `dress_animation` com o item no grupo acima.
3. `export_asset(format="gif", animation_group_id=..., direction="south-west"/"north-west", outfit=<item>)`
   e `pixelart_workbench join <gif> --as sheet --columns 8`; cortar com `pixellab.load(img, 8, 5, 64)`
   (36 quadros) e gravar `dados/<conjunto>/roupas/<nome>/item_DL.png` e `item_UL.png` (tira) e `roupa.json`.
4. O nome entra em `revisao.ROUPAS_TODOS` (e, aprovada, no `ROUPAS` do `tactics.js`).
5. `python3 construir.py <conjunto>` (chama `roupas.py`), `conferir.py`, revisão.

`roupa.json` de cada roupa (todas as chaves menos `nome`, `item` e `personagem` são opcionais):
- `tecido`, `ambiguo`: regras em OKLab (`h` matiz em graus, `c` croma, `l` luz, ou `cores` exatas) do que troca de
  cor; o resto (couro, metal, dourado) vai para `roupa_<nome>_fixo`. `ambiguo`: cor usada em dois materiais,
  decidida pela vizinhança. A armadura usa `cores.TECIDO_ARMADURA` e também fica em `roupa` + `roupa_fixo`.
- `semente: "cabeca"`: só o tecido ligado à cabeça (o cachecol da ladina; as calças da mesma cor do couro ficam).
- `bracos`: peça do braço que a IA esqueceu num quadro (`de`/`ate`: luva do cotovelo à mão, manga do ombro ao
  punho), desenhada em cima do braço do boneco (`esqueleto_DL.json`/`esqueleto_UL.json`) com o sombreado que a
  própria IA usou nessa peça (`extra` ou `cores`).
- `apagar`: pontinhos de cor estranha (ruído) viram a cor da vizinhança.
- `prata`: o que a descrição pede em prata e veio de outra cor vira cinza-prata com a mesma luz.
- `emblema`: o emblema do peito (quadro `modelo`) entra nos quadros em que a IA o esqueceu.
- `tronco` (`{"animacoes": ["Cast"], "modelo": 0}`): o peito que a IA deixou à mostra nessas animações (no
  corpo masculino, na magia, ela vestiu só o braço dobrado e a saia). O tronco não sai do lugar ali, então a
  pele do peito sem roupa recebe a roupa do quadro modelo no mesmo pixel; a mão e o antebraço que passam na
  frente ficam. Nesses quadros o emblema fica no lugar do modelo, só onde cai sobre o tecido.
- `extras` (`colar`: só onde há corpo), `neutralizar`, `trocar`: como antes.

A cor nova: `cores.TECIDOS` tem 7 tons por cor (contorno, sombra 2, sombra 1, base, meio-claro, claro, brilho);
`cores.Tecido` leva cada cor do tecido para a rampa pela luz, a partir da cor base, com a mais escura no
contorno (o contorno nunca clareia). As mesmas rampas estão no `TECIDOS` do `tactics.js`.

## Chapéu novo (receita)

Um chapéu custa 6 gerações (`make_item` no slot `head` da base pelada). O mesmo desenho serve nos dois
corpos: a cabeça dos dois tem o mesmo contorno.

1. Tirar o que estiver vestido na base (`take_off`); `character_equipment make_item` (slot `head`) na guerreira.
2. `character_equipment show` com o `item_id`: camadas SW e NW → `pixelart_workbench join <urls> --as sheet
   --columns 2` → `pixellab.load(img, 2, 1, 60)`.
3. `dados/<conjunto>/chapeus/<nome>/desenho.png` (DL e UL lado a lado, 60x60) e `chapeu.json` (nome, item e
   `tecido`: regras OKLab do feltro, que troca com a "Cor da roupa"), nos dois conjuntos.
4. O nome entra no `CHAPEUS` do `tactics.js`.
5. `python3 construir.py <conjunto>` (chama `chapeus.py`: o chapéu seguindo a cabeça, o feltro e o resto, e o
   cabelo de cada penteado só por baixo da aba), `conferir.py`, revisão.

No caído o chapéu não aparece (caiu). Para ele aparecer no chão: `dress_animation` do item no grupo da queda.

### Peças do rosto (máscara de bandido)

`"rosto": true` no `chapeu.json` (e o nome em `ROSTO` no `tactics.js`): a peça fica na "Cabeça", no lugar do
chapéu, mas não cobre o cabelo. De frente ela fica sobre a pele e a roupa e por baixo do cabelo, dos braços
e da arma (`chapeu_<nome>`); de costas o nó fica por cima do cabelo (`chapeu_<nome>_costas`, mesma troca de
cor). Em cada quadro, o que o plano marca como "na frente da cabeça" (braço erguido na defesa, mão na magia,
braços cruzados no arco) fica na frente do lenço; o ombro de perto, que encosta só no canto de baixo em
quase todos os quadros, fica atrás (sem piscar entre quadros). Com a máscara as presas do orc não aparecem
(ficam por baixo do lenço). `"tecido": "tudo"`: a peça inteira troca com a "Cor da roupa".

A máscara foi desenhada à mão (`desenhos/mascara.py`, grava `desenho.png` e `caido.png` nos dois corpos):
custo zero de gerações e controle de cada pixel. `caido.png` é o caído (DL e UL, 64x64 já no lugar); de
costas, caído, o rosto fica virado e cada penteado o desenha de um jeito, então lá ela não aparece.

## Monstros

`dados/monstros/<nome>/`: tiras 64x64 por animação e direção (Idle, Walk, Attack, Hurt, KO; DL e UL), já no lugar
do app (pés na linha y=49, como os bonecos), e `monstro.json`. Feitos com `create_character` (v3, 36 px, vista
"high top-down") e `animate_character` em modo v3, que parte da rotação e mantém o mesmo desenho e tamanho em
todas as animações (os moldes "template" redesenham o boneco menor e às vezes de lado). Ainda não entram no app.
