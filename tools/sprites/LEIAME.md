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
| Fonte (mestre) | `dados/<conjunto>/` | corpo e roupa originais, desenho de cada penteado, cabelo da IA nos quadros especiais, posição da cabeça em cada quadro |
| Fonte (mestre) | `sprites/tactics/<conjunto>/` | camadas ainda não convertidas: armas, mão, elmo, orelhas, chifres, presas, cabelos antigos, todo o guerreiro |
| Gerado | `sprites/tactics/<conjunto>/` | `corpo`, `corpo_fixo`, `roupa`, `corpo_frente`, `corpo_frente_fixo`, `roupa_frente`, `cabelo_<penteado>*`, `elmo_p`, `manifest.json` |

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

## Comandos (rodar dentro desta pasta)

```
python3 conferir.py                   # CONFERÊNCIA COMPLETA: rodar antes de publicar (~1 min)

python3 boneco.py guerreira [plano]   # camadas do boneco em peças (com "plano": recalcula a posição da cabeça)
python3 penteado.py guerreira [nomes] # penteados (sem nomes: todos de dados/<conjunto>/penteados)
python3 conferir_app.py               # o app desenha igual à montagem? (tem que dar 0 diferentes)
python3 -c "import folha; folha.rehash()"   # refaz o manifest.json (hashes e mapas de cor)
python3 revisao.py                    # página de revisão em /tmp/revisao/index.html
```

`HT_SPRITES=/outra/pasta` faz tudo ler e gravar numa cópia dos sprites, para testar sem mexer no app.

## Arquivos

- `caminhos.py`: onde ficam as pastas.
- `folha.py`: lê e grava as folhas (grade de 17 colunas de quadros 64x64) e o `manifest.json`.
- `montar.py`: monta um quadro igual ao app (ordem das camadas e cores).
- `cores.py`: paletas e troca de cor de pele e cabelo.
- `boneco.py`: boneco em peças (cabeça padrão + braço da frente).
- `penteado.py`: penteados (um desenho por direção que segue a cabeça).
- `pixellab.py`: leitura das imagens que voltam do PixelLab.
- `conferir.py`: conferência completa (arquivos e manifesto, gerados refeitos do zero, app x montagem,
  pedaços soltos, furos, caminho da cabeça, acessórios presos à cabeça, cabelo firme, tamanho da revisão).
- `conferir_app.py`: confere o `tactics.js` num navegador de verdade.
- `revisao.py` + `revisao/`: página de revisão.

## Boneco em peças

- **Cabeça padrão:** é a cabeça do Parado 0 em cada direção, com o contorno completado pela
  cabeça nua do PixelLab. Em cada quadro ela é colocada no lugar indicado em `plano.json`. O
  miolo do rosto (expressão) continua sendo o desenho do quadro.
- **Braço da frente:** fica nas camadas `corpo_frente` e `roupa_frente`, desenhadas por cima do
  cabelo. Ele é separado com os pontos do esqueleto do PixelLab (`esqueleto_DL.json`). Só de frente.
- **Quadros especiais:** a queda e o começo do dano. A cabeça gira nesses quadros, então não é
  trocada pela padrão.

## Penteado novo (receita)

1. **PixelLab:** no personagem base da guerreira (`a35e3c40-baf5-4d81-bc7b-8c348421346d`, que
   tem os nossos quadros exatos sem cabelo), `character_equipment make_item` com slot `hair`.
   Fazer 3 opções e escolher olhando as rotações.
2. Do item escolhido, guardar as rotações SW e NW em `dados/<conjunto>/penteados/<nome>/desenho.png`
   (DL e UL lado a lado, 60x60 cada).
3. **Quadros especiais:** `dress_animation` nos grupos da queda e do dano. Juntar a queda DL, a
   queda UL e o dano DL numa imagem de 3 linhas e rodar `pixellab.extrair_especiais`. Gravar em
   `especiais_DL.png` e `especiais_UL.png`, com a ordem em `especiais.json`.
4. **Parte de trás** (opcional): `inpaint_image_pro_flash` no desenho DL → `tras_DL.png`.
5. `python3 penteado.py guerreira <nome>`, depois `conferir_app.py`, depois a revisão.

## PixelLab

- Personagem base da guerreira: `a35e3c40-baf5-4d81-bc7b-8c348421346d`.
- Grupos de animação: andar `7d8db374`, magia `5ecd4325`, ataque `ea8078fb`, dano `f9e1decb`,
  defesa `1681cf1f`, queda `0f48c9fd`, levantar `5dd47bc0`, tiro de frente `dc3b17d5`, tiro de
  costas `d39344f3`.
- No dano, o quadro k do app é o quadro k-1 do PixelLab (o 0 do app é o clarão branco).

## Cópia no PC (Aseprite)

É uma cópia de mão única (repositório → PC), sem caminho de volta. Quem editar lá perde o que fez.
