# Construtor de mapas (protótipo)

Pedido do Gabriel em 26/12/2026: um construtor para mapas de batalha, cidades, vilarejos, masmorras, florestas, riachos. Ele autorizou o PixelLab **só para o visual do construtor** e pediu atenção às proporções: nenhuma árvore ou casa do tamanho de uma pessoa.

- Ramo: `mapas` (nasceu do `combate`, no commit 2b1ebad). Nada aqui muda a pasta `combate/` nem o app.
- Prévia: artefato "Construtor de mapas" (o endereço está na conversa do projeto e no plano, em "Decisões já tomadas").
- O que falta e as próximas ideias estão no fim deste guia.

## O que a pessoa faz

1. Escolhe um tipo na tela inicial (vilarejo, cidade, masmorra, caverna, floresta, riacho, taverna ou terreno livre) e o mapa sai pronto, com casas mobiliadas, heróis e monstros.
2. Sorteia de novo até gostar: tamanho, hora do dia e tipo de mata.
3. Ajusta com as ferramentas: Mover, Chão, Relevo, Água, Casa, Paredes, Natureza, Vila, Dentro, Gente e Apagar.
4. Toca em "Testar em batalha": o combate do jogo abre naquele mapa.

O endereço da prévia terminado em `#vilarejo`, `#cidade`, `#masmorra`, `#caverna`, `#floresta`, `#riacho` ou `#taverna` já abre sorteando aquele tipo.

O mapa é guardado sozinho no aparelho. Na prévia ele também fica na nuvem da página e aparece no PC e no iPad.

## Régua de proporções (não quebrar)

Uma casa do mapa mede 1,5 m e tem 22 pontos de largura. Um nível de altura mede 0,75 m. O que está de pé é medido em pontos de altura na tela:

| O que é | Pontos | Quantas pessoas |
| --- | --- | --- |
| Pessoa | 40 | 1 |
| Porta | 46 | 1,1 |
| Um andar de casa | 56 | 1,4 |
| Casa com telhado | 95 a 170 | 2,4 a 4,2 |
| Árvore adulta | 78 a 162 | 2 a 4 |
| Arbusto | 28 | 0,7 |
| Barril | 21 | 0,5 |

Peça nova: gere no tamanho final, sem ampliar nem reduzir a imagem depois. O ponto da arte tem que ser igual ao ponto da miniatura.

O guia completo de arte (criaturas, efeitos, estilo e como gastar menos no PixelLab) está em `ARTE.md`, nesta pasta.

## Arquivos

| Arquivo | Para que serve |
| --- | --- |
| `mapa.js` | formato do mapa, tabela de terrenos, paredes, casas e peças; guardar e ler; o que ocupa e o que bloqueia |
| `gera.js` | sorteio de cada tipo de mapa e mobília das casas |
| `motor.js` | desenho em 3D com arte em pixel, luz, sombra, água, telhados que somem, toque |
| `moveis.js` | peças em volume: mesa, cama, balcão, cerca, ponte, barraca, escada |
| `ui.js`, `index.html`, `estilo.css`, `fontes.css` | telas e ferramentas |
| `arte.js` | arte pronta para o navegador (gerada, não edite à mão) |
| `arte/fontes/`, `arte/montar_arte.py` | imagens originais e o programa que as recorta, corrige as cores e gera o `arte.js` |
| `capas.py`, `capas/` | capas da tela inicial, feitas com o próprio motor |
| `batalha.js`, `montar_batalha.py` | liga o combate ao mapa do construtor |
| `montar.py` | monta a pasta da prévia |
| `apoio.py`, `teste.py`, `teste_batalha.py` | testes |

### Formato do mapa

`HTMapa.grava(m)` devolve um texto JSON e `HTMapa.le(texto)` lê e confere. Os campos:

- `solo`, `alt`, `agua`, `duro`: uma informação por casa do mapa (tipo de chão, altura, água e degrau reto).
- `mh`, `mv`: paredes nas bordas das casas, na horizontal e na vertical. O valor é o tipo da parede mais 16 vezes a abertura (0 cheia, 1 porta, 2 arco, 3 grade, 4 janela).
- `casas`: posição, tamanho, andares, paredes, telhado, aberturas e uso.
- `objs`: árvores, plantas, móveis e objetos. `gente`: heróis e monstros.

Quem mudar o formato tem que continuar lendo os mapas já guardados.

## Montar e testar

```
python3 arte/montar_arte.py          # só se mudar a arte
python3 capas.py                     # só se mudar a arte, o motor ou os sorteios
python3 montar.py /tmp/construtor    # pasta pronta para a prévia
python3 teste.py                     # ferramentas, guardar, nuvem imitada, toque e tamanhos de tela
python3 montar_batalha.py . && python3 teste_batalha.py    # batalhas automáticas em 8 mapas (uns 7 minutos)
```

Os testes precisam do Playwright com Chromium. O three.js é baixado sozinho.

## Batalha de teste

`montar_batalha.py` copia o combate, monta a página dele e troca só os trechos que falam do cenário. Cada troca é conferida: se o combate mudar um desses trechos, o programa para e diz qual foi.

O que já vale no teste: paredes fecham passo, salto, ataque corpo a corpo e visão; a água segue a regra de nado do jogo; lama, moitas e entulho são terreno difícil; na lava ninguém entra; tochas e lareiras iluminam; o telhado some quando alguém entra; copas e telhados abrem um furo em volta dos bonecos.

Limites, por ser protótipo:

- toda porta conta como aberta; abrir, fechar e trancar ainda não existe;
- cerca e murinho bloqueiam a passagem, não dá para pular por cima;
- só dá para lutar no térreo das casas;
- os heróis e os monstros são os da "Batalha na Vila".

## Arte e gasto no PixelLab

Foram 325 gerações, todas para o construtor. As miniaturas são as do jogo. Paredes de enxaimel, rebocos, madeiras dos móveis, toldos e parte das texturas são feitas por código a partir das imagens abaixo.

| O que é | Código no PixelLab |
| --- | --- |
| Árvores de folha | f6e73542-dfc2-40fd-803c-2e7ff82f093c |
| Pinheiros | a6ddaa0e-acb1-4cf7-a2f8-2906a8c169ca |
| Árvores variadas e secas | 152ab029-555f-4ad5-a263-1fe587f6cd92 |
| Árvores gigantes | 38050885-cce0-44ad-b3f5-015ac44ae845 |
| Peças médias (84) | 9846a51a-0663-4e86-a611-758b58ce4131 |
| Peças grandes (64) | 4db4f21c-5065-4537-aaa8-779fc6b4af83 |
| Altura de pessoa (48) | e38540ca-719d-4c14-95c6-904544c3f036 |
| Objetos (32) | bd6dd5b0-a1f9-4541-87d3-046ad5f19a17 |
| Natureza (32) | 810e42c7-2240-4ce3-849d-10b3cfb1e86e |
| Objetos (24) | f1660eab-422e-4034-8fa3-8cd1c947cfe3 |
| Natureza miúda (16) | 0ede6f84-5e72-49a5-bf66-fc521f30a8d5 |
| Miudezas (16) | 027384b5-b975-42c9-b7b1-400354a56687 |
| Portas | 0cdcefe8-b4be-4ad1-98b0-7b85df73c446 |
| Janelas | 743f085e-6517-4e83-ab0b-2a17accb7753 |
| Textura: grama | 48416fe0-8185-44d8-83aa-1e432a81c3df |
| Textura: telha | 540d16e0-033d-463c-93e0-8a2aada2bd20 |
| Textura: calçada | 985fd38e-ee16-4b0b-9a9c-d122fa44507a |
| Textura: terra | fedc9a31-d9a2-4acb-9e61-2d01c203d176 |
| Textura: laje | c5858282-cc5c-4ead-b25a-eadf5be333d6 |
| Textura: pedra | 43a076c1-e366-4bf6-9634-4074fb9f9c40 |
| Textura: rocha | 2f9df0e1-6dc9-4fd7-bb0c-9df245f46a67 |
| Textura: assoalho | 1ab37533-2a30-42a4-a244-0b4388527bf5 |
| Textura: água | e77b8186-4d80-41fe-99da-2757149303ec |
| Textura: palha | 1d71dbd1-9741-4420-8a5a-ae14555c0bde |
| Textura: neve | db223357-b0d8-4fc3-a8cf-b0f0e6c3aa44 |
| Textura: areia | 268f82d8-abc4-46a7-8b83-7db0995d2e21 |
| Textura: tábua | a808332b-8f8b-40f1-a783-dd6951892316 |
| Textura: chão de mata | 8af0944e-353e-4cca-a582-4c3ff1ecc391 |
| Textura: barranco | 4faa1dcf-d725-4797-bf05-142d2dc82b42 |
| Textura: lavoura | a1052f47-b38e-4b24-85b4-58958d23a323 |

## O que falta

- Usar as ferramentas com a mão no iPad e no PC. Em 26/12/2026 só o desenho foi conferido no PC do Gabriel; as ferramentas, só em navegador de teste.
- Levar o construtor para dentro do app, com o mapa guardado na aventura e na mesa, quando o combate for para o app.
- Portas que abrem, fecham e trancam; pular cerca e murinho; andar de cima das casas.
- Sons por lugar (rio, taverna, floresta), só com gravações reais.
