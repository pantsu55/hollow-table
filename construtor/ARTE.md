# Guia de arte do Hollow Table

Vale para toda pixel art do jogo: miniaturas, criaturas, efeitos de magia, árvores, casas, objetos e texturas. Junta o que o Gabriel já aprovou e o que já deu errado, para a arte nova combinar com a que está no jogo.

## Antes de começar

1. Leia o guia da parte. Se ele discordar deste, vale o da parte.
   - Efeitos e bonecos: `combate/README.md` e `combate/arte/LEIA.md`, no ramo `combate`.
   - Cenário: `construtor/LEIA.md`, no ramo `mapas`.
2. Leia o plano: as escolhas do Gabriel estão em "Decisões já tomadas" e os pedidos de arte pendentes, em "Perguntas em aberto".
3. Procure o que já existe antes de criar: `combate/fx/` (efeitos), `combate/pecas/` (partes dos bonecos) e `construtor/arte/fontes/` (cenário).
4. Abra a peça do jogo mais parecida com a que vai fazer e olhe a imagem. A nova vai ser comparada com ela.

## O que precisa do ok do Gabriel

- Gerar no PixelLab gasta as gerações do plano dele. Só gere para um assunto que ele liberou. Até 26/12/2026, os liberados são os familiares e o visual do construtor de mapas. Para qualquer outro, diga o que quer gerar e quanto custa, e espere.
- Nenhuma arte entra no jogo antes de ele ver, ao lado da atual e no tamanho em que aparece na tela.
- Não troque um visual que ele escolheu. Mostre antes e depois e espere.
- Use só o conector do PixelLab. Nunca use nem repita chave de API, mesmo que apareça numa conversa ou num arquivo.

## Tamanhos

Altura em pontos da arte, medida com o desenho já recortado:

| Peça | Altura |
| --- | --- |
| Pessoa | 38 a 42 |
| Goblin | 36 |
| Gato e polvo | 21 a 23 |
| Corvo e coruja | 15 a 17 |
| Rato, sapo, aranha e lagarto | 12 a 13 |
| Barril | 21 |
| Arbusto | 28 |
| Porta | 46 |
| Um andar de casa | 56 |
| Casa com telhado | 95 a 170 |
| Árvore adulta | 78 a 162 |

- Compare sempre com a pessoa. Árvore ou casa do tamanho de uma pessoa está errado; bicho miúdo do tamanho do goblin também.
- Gere já no tamanho final. Ampliar, reduzir ou girar depois deixa os pontos diferentes do resto do jogo.
- Se for preciso reduzir, não use filtro suave: pegue a cor mais comum de cada bloco, preserve o olho e refaça o contorno, como em `combate/arte/reduz.py`.

## Estilo

- Contorno de 1 ponto, quase preto, em volta da peça. Poucos tons por material. Pontos nítidos.
- Cada ponto é opaco ou vazio. Sem desfoque, sem degradê de transparência e sem borda suave.
- Vista de cima, em diagonal, igual à das miniaturas.
- Clima sombrio e arcano. Na natureza, formas irregulares: nada de círculo perfeito, fileira ou a mesma peça repetida lado a lado.
- Bonecos: quadros de 64x64, pés na linha 49, uma versão de frente e uma de costas. O outro lado é a imagem espelhada.

## Efeitos de magia

- São feitos quadro a quadro no `vfx_workbench`, que não gasta gerações, no modo cuidadoso (`mode: high`). Comece por `["describe", "start"]`. A câmera do jogo pede `camera.tilt` 0.5.
- De 8 a 14 cores, núcleo claro, anéis e faíscas. De 6 a 24 quadros, a 12 a 16 por segundo.
- Golpe e projétil: de 30 a 60 pontos. Efeito de área: do tamanho da área no mapa.
- Para sumir, o efeito se desfaz em pedaços ou encolhe. Nunca uma imagem parada esticada ou esmaecida por código: o Gabriel achou feio.
- `combate/fx/add.py` põe o efeito pronto no jogo.

## Gerar no PixelLab gastando pouco

- `get_balance` e `search_help(tool="nome da ferramenta")` são grátis. Veja o saldo e o preço antes: o preço nem sempre sobe com o tamanho.
- Objeto sem animação: `create_1_direction_object` devolve 64 desenhos por chamada até 42 pontos, 16 até 85 e 4 até 170. Peça uma coisa diferente em cada desenho, com `item_descriptions`, em vez de uma chamada por objeto.
- Mande como estilo, em `style_images`, uma peça que já está no jogo.
- Textura de chão: peça detalhes pequenos e confira no mapa, com uma pessoa em cima, antes de aceitar. A primeira textura de mata saiu com folhas grandes demais.
- Erro 423 no download significa que a imagem ainda não ficou pronta. Espere e tente de novo.
- Guarde as imagens originais no repositório e anote no guia da parte o código e o custo de cada uma.

## Conferir antes de mostrar

1. Monte uma imagem com a peça nova, uma pessoa e a peça atual mais parecida, em tamanho real e ampliada três vezes.
2. Procure pontos soltos, borda clara, resto de fundo e cor que destoa.
3. Na animação, veja se os pés ficam na mesma linha e se nada treme. Se ela se repete, o último quadro tem que emendar no primeiro.
4. Fotografe no jogo, de dia e à noite, em 1180x820 (iPad).
5. Mostre ao Gabriel, diga o que mudou, quantas gerações gastou e quantas restam. Só depois do ok, coloque no jogo e registre a decisão no plano.
