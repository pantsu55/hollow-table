/* ======================================================= mapas de teste (pedido do Gabriel em 14/12/2026)
   Um mapa por etapa, só para testar o que ela trouxe: chão liso com as texturas do jogo, sem enfeites, e só o que o teste
   pede (altura, água, fogo, um mago, um inimigo com tocha...). Cada um traz a lista do que testar (testes).
   monta(api): desenha o chão (api: tile, T_, area, M, COLS, ROWS, TREES, BARRELS, GRAMA, PEDRA, AGUA, CAIXOTE).
   def: o elenco (como o DEF da vila; `fi` troca campos da ficha, por exemplo as magias).
   inicio(api): o que já começa no mapa (luzes nas mãos, tochas no chão, fogo aceso).
   luz e tempo: com que luz e tempo o mapa abre (não muda o que fica guardado para a vila). */
var MAPAS = {
  vila: { id: 'vila', nome: 'Vila', desc: 'O mapa de sempre, com a tela de preparação e os cinco heróis de exemplo.' },
  etapa6: {
    id: 'etapa6', nome: 'Etapa 6 · Truques', cols: 18, rows: 10, luz: 'noite',
    desc: 'Uma maga e um clérigo com todos os truques que têm efeito no combate, contra goblins e um zumbi, de noite. Tem água para congelar, caixotes para queimar, tochas para apagar e um canto escuro à direita, longe das tochas.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(0, 7, 2, 9, function () { return a.tile(-0.6, 'water', a.AGUA, { walk: false, water: true }) });   /* água: Moldar a Água */
      a.T_(6, 1, a.tile(2, 'crateTop', a.CAIXOTE)); a.T_(7, 1, a.tile(2, 'crateTop', a.CAIXOTE));                  /* caixotes: fogo, Criar Fogueira, Controlar Chamas */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 4, z: 4, f: [1, 0], fi: { magias: ['rajada-mistica', 'respingo-acido', 'toque-arrepiante', 'enregelar', 'lasca-mental', 'infestacao',
        'atracao-eletrica', 'estrondo', 'explosao-espadas', 'lamina-trovejante', 'lamina-fogo', 'golpe-certeiro', 'protecao-laminas', 'shillelagh', 'rajada-vento',
        'criar-fogueira', 'globos-luz', 'controlar-chamas', 'maos-magicas', 'moldar-terra', 'moldar-agua', 'ilusao-menor', 'luz'] } },
      { id: 'pip', n: 'Clérigo', x: 3, z: 5, f: [1, 0], fi: { magias: ['badalar', 'palavra-radiante', 'orientacao', 'resistencia', 'chicote-espinhos', 'selvageria',
        'produzir-chama', 'pedra-encantada', 'rajada-veneno', 'zombaria'] } },
      { id: 'zarek', n: 'Guerreiro', x: 3, z: 3, f: [1, 0] },
      { id: 'goblin', n: 'Goblin com tocha', x: 5, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 6, z: 4, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 8, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin arqueiro', x: 10, z: 8, f: [0, 1] }],
    inicio: function (a) {
      a.luz('Goblin com tocha', 'tocha'); a.luz('Clérigo', 'tocha'); a.luz('Guerreiro', 'tocha');
      a.tochaNoChao(5, 7);   /* Mãos Mágicas e Controlar Chamas */
      a.acende(7, 1);        /* um caixote já em chamas: Controlar Chamas apaga, espalha ou muda a luz */
    },
    testes: [
      'Maga: Rajada Mística, um raio em cada goblin (são 2 raios no 5º nível).',
      'Maga: Respingo Ácido nos dois goblins lado a lado (uma rolagem de dano para os dois).',
      'Maga: Lâmina de Fogo Esverdeado no Goblin com tocha: o fogo salta para o Goblin B.',
      'Maga: Lâmina Trovejante num goblin; se ele andar no turno dele, sofre o trovão.',
      'Maga: Estrondo ou Explosão de Espadas com os goblins ao lado.',
      'Maga: Rajada de Vento empurra um goblin 1,5 m (passando na Força, fica).',
      'Maga: Golpe Certeiro num goblin; no turno seguinte o primeiro ataque contra ele tem vantagem.',
      'Maga: Shillelagh (ação bônus) e ataque com o cajado: dado d8, ataque com Inteligência.',
      'Maga: Toque Arrepiante no zumbi: ele não recupera PV e ataca a Maga com desvantagem.',
      'Clérigo: Badalar dos Mortos num inimigo ferido (dado d12) e num sem ferimento (d8).',
      'Clérigo: Palavra Radiante com inimigos a 1,5 m.',
      'Clérigo: Orientação e Resistência no Guerreiro (+1d4 no próximo teste ou salvaguarda).',
      'Clérigo: Produzir Chama (toque no próprio Clérigo para só acender) e, depois, Arremessar a chama.',
      'Clérigo: Pedra Encantada (ação bônus) e os ataques com as pedras.',
      'Clérigo: Chicote de Espinhos puxa o zumbi 3 m.',
      'Maga: Criar Fogueira embaixo de um goblin ou no caixote apagado.',
      'Maga: Globos de Luz no canto escuro da direita (longe das tochas: perto delas já está claro); com a ação bônus, Mover os globos.',
      'Maga: Controlar Chamas na tocha do Goblin com tocha (apagar), no caixote em chamas (espalhar; o fogo do mapa se apaga sozinho em 3 rodadas, então acenda outro com Criar Fogueira se precisar) e na tocha do chão (dobrar a luz).',
      'Maga: Mãos Mágicas perto da tocha do chão; no turno seguinte, trazer a tocha até a Maga.',
      'Maga: Moldar a Terra no caminho do zumbi (terreno difícil).',
      'Maga: Moldar a Água na água do canto de baixo e andar no gelo.',
      'Maga: Ilusão Menor de caixote entre ela e o Goblin arqueiro, e Esconder atrás; o arqueiro investiga ou passa por ela.',
      'Maga: Luz num objeto do Guerreiro (ou dela mesma): luz plena 6 m e penumbra mais 6 m, que andam com quem carrega.',
      'Opções: trocar a luz (dia, penumbra, noite) e ver tudo de novo.']
  },
  etapa7: {
    id: 'etapa7', nome: 'Etapa 7 · Magias de 1º círculo', cols: 12, rows: 10, luz: 'dia',
    desc: 'Uma maga, um clérigo, um paladino e uma bruxa com as magias de 1º círculo que já entraram, contra goblins, um zumbi e um arqueiro. Tem água para empurrar alguém, caixotes para queimar e uma torre de 4,5 m, onde a Patrulheira começa.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(9, 0, 11, 2, function () { return a.tile(-0.6, 'water', a.AGUA, { walk: false, water: true }) });   /* água: Onda Trovejante empurra para dentro */
      a.T_(7, 6, a.tile(2, 'crateTop', a.CAIXOTE)); a.T_(7, 7, a.tile(2, 'crateTop', a.CAIXOTE));                  /* caixotes: Mãos Flamejantes acende */
      a.area(0, 8, 1, 9, function () { return a.tile(7, 'stoneTop', [{ to: 0, m: 'rock' }, { to: 2, m: 'dirt' }, { to: 99, m: 'towerWall' }], { tower: 1 }) });   /* torre de 4,5 m: descer pulando, Queda Suave */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 4, z: 4, f: [1, 0], fi: { magias: ['raio-fogo', 'misseis', 'sono', 'escudo', 'maos-flamejantes', 'onda-trovejante', 'raio-nauseante', 'orbe-cromatico', 'vitalidade-falsa', 'armadura-arcana', 'passo-nebuloso', 'bola-fogo', 'absorver-elementos', 'queda-suave', 'sussurros', 'tremor-terra', 'acido-tasha', 'raio-caos', 'raio-bruxa', 'catapulta', 'enredar', 'area-escorregadia', 'fogo-fadas', 'nevoa-obscurecente', 'causar-medo', 'riso-historico', 'enfeiticar', 'faca-gelo', 'spray-cores', 'salto', 'passos-longos', 'imagem-silenciosa', 'servo-invisivel'] } },
      { id: 'pip', n: 'Clérigo', x: 3, z: 5, f: [1, 0], fi: { magias: ['chama-sagrada', 'bencao', 'perdicao', 'infligir', 'escudo-fe', 'curar', 'palavra', 'raio-guia', 'comando', 'santuario', 'protecao-bem-mal', 'detectar-magia', 'detectar-bem-mal', 'criar-destruir-agua'] } },
      { id: 'zarek', n: 'Paladino', x: 4, z: 6, f: [1, 0], cfg: { cls: 'paladino', sub: 'devocao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Paladino' },
        fi: { magias: ['favor-divino', 'escudo-fe', 'curar', 'heroismo', 'destruicao-lancinante', 'destruicao-trovejante', 'destruicao-colerica', 'duelo-compelido'] } },
      { id: 'vesh', n: 'Bruxa', x: 3, z: 3, f: [1, 0], cfg: { cls: 'bruxo', sub: 'corruptor', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Bruxa', fem: 1, itens: [{ n: 'Adaga', id: 'adaga' }, { n: 'Tocha', q: 10 }] },
        fi: { magias: ['rajada-mistica', 'agathys', 'bracos-hadar', 'bruxaria', 'repreensao-infernal'] } },   /* sem armadura: a Armadura Arcana da Maga vale nela */
      { id: 'senna', n: 'Patrulheira', x: 1, z: 8, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'cacador', race: 'elfo', sr: 'floresta', lvl: 5, nome: 'Patrulheira', fem: 1 },
        fi: { magias: ['marca', 'curar', 'golpe-enredante', 'saraivada-espinhos', 'golpe-zefiro', 'absorver-elementos', 'amizade-animal', 'passos-longos', 'bom-fruto', 'elo-bestial'] } },
      { id: 'goblin', n: 'Goblin A', x: 6, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 6, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 8, z: 2, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 8, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin arqueiro', x: 10, z: 8, f: [0, 1] }],
    inicio: function (a) { a.pedra(5, 5); a.pedra(2, 2) },   /* pedras soltas: Catapulta e Mãos Mágicas */
    testes: [
      'Maga: Mãos Flamejantes nos goblins A e B (cone de 4,5 m, Destreza para metade).',
      'Maga: Mãos Flamejantes na direção dos caixotes: o que está na área pega fogo.',
      'Maga: Onda Trovejante com os goblins na frente: quem falha em Constituição é empurrado 3 m (o Goblin C cai na água).',
      'Maga: Mísseis Mágicos: o menu pergunta o círculo; no 2º saem 4 dardos.',
      'Maga: Orbe Cromático: escolher o tipo de dano (frio num goblin).',
      'Maga: Raio Nauseante num goblin (falhando em Constituição, fica envenenado até o fim do próximo turno da Maga) e no Zumbi (imune).',
      'Maga: Vitalidade Falsa (1d4+4 PV temporários; no 2º círculo, +5).',
      'Maga: Armadura Arcana na Bruxa, que está sem armadura (a CA vira 13 + Destreza). No Paladino, de armadura, não dá.',
      'Clérigo: Perdição em até 3 inimigos (Carisma): quem falha tira 1d4 dos ataques e salvaguardas (o d4 lilás).',
      'Clérigo: Infligir Ferimentos num goblin ao lado (3d10 necrótico).',
      'Clérigo: Escudo da Fé (ação bônus) no Paladino: +2 de CA.',
      'Paladino: Favor Divino (ação bônus) e atacar: +1d4 radiante em cada acerto.',
      'Bruxa: Armadura de Agathys (espaço do pacto, 3º: 15 PV temporários); o goblin que acertar corpo a corpo sofre 15 de frio.',
      'Bruxa: Braços de Hadar com inimigos a até 3 m (Força): quem falha fica sem reação até o próximo turno.',
      'Gaste os espaços de 1º da Maga: as magias de 1º passam a usar o 2º sem perguntar.',
      'Maga: Causar Medo num goblin (Sabedoria): amedrontado, não chega mais perto dela e repete a salvaguarda no fim de cada turno. No Zumbi não faz efeito (morto-vivo).',
      'Maga: Riso Histérico de Tasha num goblin: cai no chão rindo, incapacitado; ferido, repete a salvaguarda com vantagem.',
      'Maga: Enfeitiçar Pessoa num goblin (a salvaguarda tem vantagem, porque estão lutando): ele não ataca a Maga; se alguém do lado dela o ferir, acaba.',
      'Maga: Faca de Gelo nos goblins A e B lado a lado: acertando ou errando, o gelo explode a 1,5 m (Destreza ou 2d6 de frio).',
      'Paladino: Heroísmo na Bruxa ou em si: imune a amedrontado e PV temporários no começo de cada turno.',
      'Opções → Jogada: Voltar desfaz a última jogada (andar, atacar, conjurar, passar a vez); Refazer refaz.',
      'Paladino: Destruição Lancinante (ação bônus) e atacar: +1d6 de fogo e o alvo pega fogo (1d6 no começo do turno dele, Constituição apaga; uma ação de quem está a 1,5 m também).',
      'Paladino: Destruição Trovejante e atacar: +2d6 trovejante; Força ou o alvo é empurrado 3 m e cai.',
      'Paladino: Destruição Colérica e atacar: +1d6 psíquico; Sabedoria ou amedrontado (o goblin, no turno dele, tem Vencer o medo).',
      'Patrulheira: Golpe Enredante e atirar: Força ou o alvo fica preso nas vinhas (1d6 por turno; Soltar das vinhas, dele ou de quem está ao lado).',
      'Patrulheira: Saraivada de Espinhos e atirar nos goblins A e B: os espinhos pegam o alvo e quem está a 1,5 m.',
      'Patrulheira: Golpe do Zéfiro, andar para longe de um goblin ao lado (sem ataque de oportunidade) e atacar: vantagem, +1d8 de energia e +9 m.',
      'Bruxa: Bruxaria num goblin (escolha o atributo) e Rajada Mística nele: +1d6 necrótico em cada raio que acerta; quando ele cair, Mover a Bruxaria aparece no 1º círculo (ação bônus; no turno em que a Bruxaria foi conjurada, a ação bônus já foi usada).',
      'Patrulheira: descer da torre andando para a grama (queda de 4,5 m): a Maga pergunta se usa Queda Suave (reação); usando, ela desce sem dano e de pé.',
      'Bruxa: deixar um goblin acertá-la: ela pergunta se usa Repreensão Infernal (reação, no espaço do pacto: 4d10 de fogo, Destreza para metade).',
      'Absorver Elementos: a Maga solta Mãos Flamejantes com a Patrulheira na área (depois de ela descer da torre); antes do dano, a Patrulheira pergunta se usa Absorver Elementos (resistência ao fogo: metade) e, no turno dela, o primeiro acerto corpo a corpo causa +1d6 de fogo.',
      'Absorver Elementos e Repreensão Infernal com mais de um espaço livre: a pergunta mostra um botão por círculo (Usar no 1º, no 2º...).',
      'Maga: Sussurros Dissonantes num goblin (Sabedoria): falhando, 3d6 psíquico e ele usa a reação para correr para longe dela (passando perto do Paladino, leva ataque de oportunidade); passando, metade e fica.',
      'Maga: Tremor de Terra com goblins a até 3 m (Destreza): quem falha sofre 1d6 e cai; o chão em volta vira terreno difícil.',
      'Maga: Infusão Cáustica de Tasha numa linha de 9 m com dois goblins (Destreza): cobertos de ácido, 2d4 no começo de cada turno; Raspar o ácido gasta a ação (dele ou de quem está ao lado).',
      'Maga: Raio do Caos: 2d8 + 1d6, ela escolhe o tipo entre os dois d8; se os d8 empatarem, o raio salta para outro inimigo a até 9 m (novo ataque).',
      'Maga: Raio de Bruxa num goblin a até 9 m; nos turnos seguintes, Manter o Raio de Bruxa (ação, 1d12 automático). Usar a ação em outra coisa, ou o goblin se afastar mais de 9 m, acaba a magia.',
      'Maga: Catapulta na pedra solta ao lado dela (ou numa que o mestre puser em Opções → Pôr objeto): toque na pedra e depois num goblin no caminho; Destreza ou 3d8 contundente. A pedra para onde cai (ou aos pés de quem acertou).',
      'Maga: Enredar em goblins (quadrado de 6 m): vinhas viram terreno difícil; quem falha em Força fica impedido (Soltar das vinhas: ação de Força, só o próprio). Acabando a concentração, as vinhas somem.',
      'Maga: Área Escorregadia (quadrado de 3 m) embaixo de um goblin: Destreza ou cai; quem entra na graxa ou termina o turno nela faz de novo. Some em 1 minuto.',
      'Maga: Fogo das Fadas em goblins (Destreza): os contornados ficam com penumbra em volta e os ataques contra eles têm vantagem (teste de noite em Opções → Luz).',
      'Maga: Névoa Obscurecente entre ela e o Goblin arqueiro: ninguém vê dentro nem através (o arqueiro ataca com desvantagem quem não vê; quem está dentro ataca às cegas).',
      'Clérigo: Comando num goblin (Sabedoria): escolha a ordem. Aproxime-se (no turno dele, anda até o Clérigo e, chegando ao lado, encerra o turno), Fuja (Disparada para longe; passando por alguém, leva ataque de oportunidade), Rasteje (cai e encerra o turno), Pare (perde o turno) ou Largue (solta a tocha e a arma que usou por último na casa dele e encerra o turno; depois pega de volta com a interação livre). No Zumbi não faz efeito (morto-vivo).',
      'Clérigo: Comando no 2º círculo: dois goblins a até 9 m um do outro.',
      'Clérigo: Santuário (ação bônus) na Maga: as runas giram em volta dela enquanto dura; o goblin que for atacá-la faz Sabedoria; falhando, escolhe outro alvo ou perde o ataque. Se a Maga atacar ou causar dano, o Santuário acaba.',
      'Clérigo: Proteção contra o Bem e o Mal no Paladino: o Zumbi ataca com desvantagem (morto-vivo).',
      'Maga: Spray de Cores (cone de 4,5 m) nos goblins: 6d10 PV de criaturas, do mais fraco para o mais forte; quem entra na conta fica cego até o fim do próximo turno dela (no 2º círculo, 8d10).',
      'Maga: Salto em si: a distância do salto triplica; saltar por cima da água do canto de cima.',
      'Maga: Passos Longos no 2º círculo: dois aliados ganham +3 m de deslocamento.',
      'Opções → Pôr criatura: um Lobo contra os heróis. Patrulheira: Amizade Animal nele (Sabedoria): enfeitiçado por 24 horas, não ataca a Patrulheira; se ela ou um aliado o ferir, acaba. Num goblin não dá (só feras).',
      'Paladino: Duelo Compelido (ação bônus) num goblin (Sabedoria): ele ataca os outros com desvantagem e, para se afastar mais de 9 m do Paladino, faz Sabedoria (falhando, para). Acaba se o Paladino atacar outro, se um aliado dele ferir o goblin ou se o Paladino terminar o turno a mais de 9 m.',
      'Patrulheira: Bom Fruto: 10 frutinhas por 24 horas; em Outras ações, Comer uma frutinha ou Dar uma frutinha a um aliado a 1,5 m (ação) cura 1 PV; um aliado caído volta a si.',
      'Opções → Pôr criatura: um Lobo do lado dos heróis, ao lado da Patrulheira. Patrulheira: Elo Bestial nele (toque): o lobo ataca com vantagem quem estiver a 1,5 m dela.',
      'Clérigo: Detectar Magia (concentração): o registro diz quem está sob magia a até 9 m (por exemplo, depois do Escudo da Fé ou da Bênção); ilusões de inimigos a até 9 m ficam pontilhadas para ele.',
      'Clérigo: Detectar o Bem e o Mal (concentração): o registro diz que o Zumbi está a até 9 m; se ele estiver escondido, aparece.',
      'Clérigo: Criar ou Destruir Água. Criar: chuva num cubo de 9 m que apaga o fogo dos caixotes (acenda antes com Mãos Flamejantes) e as tochas e velas de quem está nele. Destruir: some a névoa do cubo (depois da Névoa Obscurecente da Maga).',
      'Maga: Imagem Silenciosa (concentração) numa casa entre ela e o Goblin arqueiro: aparecem só as formas que cabem ali (pilha de caixotes 3x3, carroça 2x3, criatura média, grande ou enorme). Para os heróis ela fica pontilhada; o arqueiro não vê através.',
      'Maga: atrás da pilha de caixotes, Esconder funciona; o arqueiro usa Investigar (ação, Inteligência contra a CD) e, passando, enxerga através. Outro inimigo que anda por dentro dela também descobre.',
      'Maga: no turno seguinte, Mover a imagem (ação, logo abaixo da magia) leva a imagem até 18 m dela; quem já sabia continua sabendo. Perder a concentração (ou conjurar outra magia de concentração) faz a imagem sumir.',
      'Maga: Servo Invisível numa casa perto da pedra (5,5): ele aparece pontilhado e azulado só para os heróis. No mesmo turno, Mandar o servo (ação bônus, logo abaixo da magia): anda até 4,5 m e pega a pedra, que parece flutuar.',
      'Maga: no turno seguinte, Mandar o servo de novo e largar a pedra no caminho até um goblin; depois a Catapulta arremessa essa pedra. Uma Bola de Fogo ou Mãos Flamejantes na casa dele o desfaz (a pedra cai).',
      'Clérigo: Criar Água em goblins: a nuvem chove 2 rodadas e deixa poças; quem fica na chuva ou na poça fica molhado (vulnerável a elétrico e frio, resistente a fogo). Poças vizinhas se juntam numa poça grande, com pedaços secos. Depois, Maga: Raio de Bruxa (elétrico) num goblin na poça: a água ligada conduz até 3 m; quem está nela faz Destreza ou leva metade do dano (a Maga nunca leva o próprio choque).',
      'Aura: quem está sob um efeito ganha um contorno de 1 pixel na cor do efeito (Bênção dourada, Escudo da Fé amarelo, envenenado vermelho, Perdição roxa). Com Detectar Magia ativo, quem tem magia pulsa em azul; com Detectar o Bem e o Mal, o Zumbi pulsa em dourado.',
      'Maga: Salto em si e depois Saltar (em Movimento): só as casas de pouso ficam marcadas; com 3 m de corrida em linha antes, o salto vai mais longe.',
      'Encerrar o turno sem escolher: o personagem vira para o inimigo mais perto. Virar (em Movimento, livre): escolha a casa ao lado para onde ele fica virado.']
  },
  etapa7f: {
    id: 'etapa7f', nome: 'Etapa 7 · Armadilha (com preparação)', cols: 14, rows: 10, luz: 'dia', prep: true, prepC: [3, 5],
    desc: 'Este mapa abre a tela de preparação, como a vila: o mestre responde se os heróis tiveram tempo e quem tem a magia arma Armadilhas em casas azuis. Uma maga e uma patrulheira contra goblins e um zumbi, em chão liso.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['armadilha', 'raio-fogo', 'misseis', 'sono', 'escudo', 'maos-flamejantes'] } },
      { id: 'senna', n: 'Patrulheira', x: 2, z: 4, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'cacador', race: 'elfo', sr: 'floresta', lvl: 5, nome: 'Patrulheira', fem: 1 },
        fi: { magias: ['armadilha', 'marca', 'curar', 'golpe-enredante'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 4, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 10, z: 6, f: [0, 1] }],
    testes: [
      'Ao abrir, o mestre responde se os heróis tiveram tempo de se preparar. Com Não, o grupo "Preparar a luta" nem aparece; com Sim, aparece Armar Armadilha para a Maga e para a Patrulheira.',
      'Armar Armadilha (Maga): toque no botão e depois numa casa azul livre; uma marca de corda aparece no chão e o espaço de 1º círculo é gasto. Tocar na armadilha dela de novo desfaz e devolve o espaço.',
      'Na batalha, a Armadilha aparece no menu da Maga (1º círculo) apagada: leva 1 minuto, só se arma na preparação.',
      'Um goblin que pisa na casa da Armadilha faz Destreza (CD da magia): falhando, fica pendurado de cabeça para baixo, impedido; passando, a corda se desfaz.',
      'Preso: no fim do turno dele, repete a Destreza; passando, cai e a Armadilha some. Outro herói ao lado, ou a própria Maga, pode usar a ação em Desfazer a armadilha (Arcanismo contra a mesma CD).',
      'Empurrar ou arrastar um inimigo para a casa da Armadilha também dispara. Os heróis atravessam a casa sem disparar.',
      'Um goblin pendurado: atacar com vantagem (impedido); ele não anda. O zumbi (Médio) também cai nela.']
  },
  etapa7g: {
    id: 'etapa7g', nome: 'Etapa 7 · Familiar (com preparação)', cols: 14, rows: 10, luz: 'dia', prep: true, prepC: [3, 5],
    desc: 'Este mapa abre a tela de preparação: a Maga tem Encontrar Familiar e escolhe a forma do familiar (são 10; o cavalo-marinho só aparece porque há água perto). O familiar entra do lado dos heróis, com a vez dele, e não ataca; a Maga entrega magias de toque por ele. Um lago fica ao lado, para o cavalo-marinho.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(6, 7, 8, 9, function () { return a.tile(-0.6, 'water', a.AGUA, { walk: false, water: true }) });   /* lago: casa do cavalo-marinho */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['encontrar-familiar', 'toque-chocante', 'curar', 'raio-fogo', 'escudo', 'misseis'] } },
      { id: 'zarek', n: 'Guerreiro', x: 2, z: 4, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 10, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 11, z: 3, f: [0, 1] }],
    testes: [
      'Ao abrir a preparação, "Preparar a luta" mostra Familiar: nenhum para a Maga. Tocar nele abre as formas: gato, coruja, morcego, sapo, rato, corvo, aranha, lagarto, polvo e cavalo-marinho (este só com água perto).',
      'Escolhida a forma, o familiar aparece ao lado da Maga, na área azul (o cavalo-marinho, no lago). Toque nele e depois numa casa azul livre para mudar de lugar. Trocar a forma troca o familiar; Dispensar tira.',
      'Na batalha o familiar tem a vez dele na iniciativa. No menu dele não há ataque: tem Esquivar, Ajudar, Correr, Desengajar e Esconder. Ajudar um aliado ou distrair um inimigo ao lado funciona como para qualquer um.',
      'Magia de toque da Maga (Toque Chocante, Curar) em alguém longe dela mas ao lado do familiar: a magia sai pelo familiar, que gasta a reação (o log diz). O ataque usa o bônus da Maga. Com a reação já gasta, não dá.',
      'Quando o familiar chega a 0 PV, some (o log diz). A batalha segue; os heróis só caem quando ninguém além do familiar está de pé. Voltar e Refazer funcionam.']
  },
  etapa8a: {
    id: 'etapa8a', nome: 'Etapa 8 · Magias de 2º círculo (1ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga e um clérigo com as primeiras magias de 2º círculo (dano à distância e em área, Cegueira/Surdez, Imobilizar Pessoa), contra goblins em fila e em grupo, um goblin de pedra, um zumbi e um arqueiro. Dois caixotes ficam na fila do fogo, para conferir que o Chamuscador não os acende (o livro não manda).',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.T_(9, 5, a.tile(2, 'crateTop', a.CAIXOTE)); a.T_(10, 5, a.tile(2, 'crateTop', a.CAIXOTE));   /* caixotes na fila do Chamuscador */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['raio-ardente', 'flecha-acida', 'despedacar', 'chamuscador', 'bolas-neve', 'cegueira-surdez', 'imobilizar', 'passo-nebuloso', 'misseis', 'escudo'] } },
      { id: 'pip', n: 'Clérigo', x: 3, z: 7, f: [1, 0], fi: { magias: ['imobilizar', 'cegueira-surdez', 'chama-sagrada', 'bencao'] } },
      { id: 'goblin', n: 'Goblin A', x: 5, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 7, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 8, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin de pedra', x: 8, z: 4, f: [0, 1], fi: { inorganico: true } },
      { id: 'zumbi', n: 'Zumbi', x: 11, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin arqueiro', x: 12, z: 8, f: [0, 1] }],
    testes: [
      'Maga: Raio Ardente (3 raios de 2d6): no menu, escolha o alvo de cada raio (pode repetir no mesmo goblin ou espalhar). No 3º círculo saem 4 raios.',
      'Maga: Flecha Ácida de Melf num goblin: acertando, 4d4 de ácido e mais 2d4 no fim do próximo turno dele; errando, ele ainda sofre metade do dano inicial. No 3º círculo, 5d4 e 3d4.',
      'Maga: Despedaçar com os goblins B, C e o de pedra no raio de 3 m (Constituição para metade, 3d8 trovejante). O goblin de pedra, de material inorgânico, tem desvantagem na salvaguarda.',
      'Maga: Chamuscador de Aganazzar na direção dos goblins A e B (linha de 9 m por 1,5 m, Destreza para metade, 3d8 de fogo): quem está na linha sofre o dano; os caixotes da fila NÃO pegam fogo (a magia do livro não acende nada, ao contrário de Bola de Fogo e Mãos Flamejantes).',
      'Maga: Enxame de Bolas de Neve de Snilloc nos goblins B e C (esfera de 1,5 m de raio, Destreza para metade, 3d6 de frio).',
      'Maga: Cegueira/Surdez num goblin: falhando em Constituição, o jogo pergunta se ele fica cego ou surdo (uma escolha por alvo que falhou); dura 1 minuto, sem concentração, e ele repete a salvaguarda no fim de cada turno. No 3º círculo, dois alvos, sem limite de distância entre eles (só o alcance de 9 m da Maga).',
      'Maga ou Clérigo: Imobilizar Pessoa num goblin (Sabedoria): paralisado, repete a salvaguarda no fim de cada turno. No Zumbi não dá (só humanoides). No 3º círculo, dois goblins.',
      'Perder a concentração (Imobilizar Pessoa) solta quem estava paralisado.']
  },
  etapa8b: {
    id: 'etapa8b', nome: 'Etapa 8 · Magias de 2º círculo (2ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga, um clérigo e um guerreiro com as magias de apoio do 2º círculo (Auxílio, Restauração Menor, Pele de Árvore, Arma Mágica, Invisibilidade, Ver o Invisível), contra dois goblins, um arqueiro e um zumbi.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['invisibilidade', 'ver-invisibilidade', 'arma-magica', 'passo-nebuloso'] } },
      { id: 'pip', n: 'Clérigo', x: 3, z: 7, f: [1, 0], fi: { magias: ['auxilio', 'restauracao-menor', 'pele-arvore', 'arma-magica', 'bencao', 'chama-sagrada'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 6, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 8, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin arqueiro', x: 11, z: 8, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 10, z: 3, f: [0, 1] }],
    testes: [
      'Clérigo: Auxílio no Guerreiro, na Maga e nele mesmo (até 3 aliados a 9 m): cada um ganha 5 PV máximos e 5 PV atuais por 8 horas. No 3º círculo são +10. Um aliado caído com 0 PV volta a si.',
      'Clérigo: Restauração Menor num aliado cego, surdo, paralisado, envenenado ou doente (o mestre põe a condição pela ficha completa, bloco Mesa): escolha o que desfazer quando houver mais de uma.',
      'Clérigo: Pele de Árvore (toque, concentração): a CA do alvo nunca fica abaixo de 16, mesmo de armadura leve ou sem armadura; quem já tem mais de 16 não muda.',
      'Maga ou Clérigo: Arma Mágica (ação bônus, toque, concentração) numa arma comum do Guerreiro: +1 no ataque e no dano (no 4º círculo +2). Armas que já são mágicas não recebem.',
      'Maga: Invisibilidade no Guerreiro (toque, concentração): ele ataca com vantagem e é atacado com desvantagem, e a invisibilidade acaba assim que ele ataca ou conjura uma magia. No 3º círculo, mais um aliado.',
      'Maga: Ver o Invisível em si mesma: um inimigo invisível (o mestre põe a condição pela ficha completa, bloco Mesa) aparece pontilhado para os heróis, e a invisibilidade dele não vale contra ela; para os outros ainda vale.',
      'Perder a concentração (Pele de Árvore, Arma Mágica, Invisibilidade) desfaz o efeito. Descanso longo (ficha completa) desfaz o Auxílio.']
  },
  etapa8c: {
    id: 'etapa8c', nome: 'Etapa 8 · Magias de 2º círculo (3ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga e um paladino com Nublar, Visão no Escuro, Agulha Mental, Raio do Enfraquecimento, Teia e Destruição Marcante, contra dois goblins, um arqueiro e um zumbi.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['nublar', 'visao-escuro', 'cravo-mental', 'raio-enfraquecimento', 'teia', 'passo-nebuloso'] } },
      { id: 'zarek', n: 'Paladino', x: 4, z: 6, f: [1, 0], cfg: { cls: 'paladino', sub: 'devocao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Paladino' },
        fi: { magias: ['golpe-marcador', 'favor-divino'] } },
      { id: 'goblin', n: 'Goblin A', x: 6, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 8, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin arqueiro', x: 11, z: 8, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 10, z: 3, f: [0, 1] }],
    testes: [
      'Maga: Nublar em si (concentração, 1 minuto): quem depende da visão ataca com desvantagem; criaturas com percepção às cegas não sofrem.',
      'Maga: Visão no Escuro num aliado (toque, 8 horas): enxerga a 18 m na penumbra e no escuro (ligue Noite nas Opções).',
      'Maga: Agulha Mental num goblin (18 m, Sabedoria, concentração de até 1 hora): 3d8 psíquico, metade se passar; mais 1d8 por círculo acima do 2º. Falhando, ela sabe sempre onde ele está: ele não consegue se esconder e, invisível, aparece pontilhado e a invisibilidade não vale contra ela.',
      'Maga: Raio do Enfraquecimento (ataque à distância, concentração): o alvo causa metade do dano nos ataques com arma que usam Força; Constituição no fim de cada turno dele para acabar.',
      'Maga: Teia num cubo de 6 m (concentração): ao conjurar ninguém fica preso; quem começa o turno na teia, ou entra nela no próprio turno, faz Destreza ou fica impedido. Terreno difícil; o preso usa a ação num teste de Força para se soltar (sozinho, o goblin também tenta). O fogo ainda não queima a teia.',
      'Paladino: Destruição Marcante (ação bônus, concentração): o próximo acerto com arma causa +2d6 radiante e marca o alvo, que não se beneficia de invisibilidade e emite penumbra a 1,5 m (ligue Noite nas Opções).']
  },
  etapa8d: {
    id: 'etapa8d', nome: 'Etapa 8 · Magias de 2º círculo (4ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga e um guerreiro com Aumentar/Reduzir, Proteção contra Veneno, Nuvem de Adagas, Raio Lunar e Chicote Mental, contra dois goblins, um arqueiro e um zumbi.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['aumentar-reduzir', 'protecao-veneno', 'nuvem-adagas', 'raio-lua', 'chicote-mental'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 6, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 8, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin arqueiro', x: 11, z: 8, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 10, z: 3, f: [0, 1] }],
    testes: [
      'Maga: Aumentar em um aliado (concentração): +1d4 de dano com arma e vantagem em testes e salvaguardas de Força; Reduzir num inimigo (Constituição): -1d4 de dano (mínimo 1) e desvantagem.',
      'Maga: Proteção contra Veneno (toque, 1 hora): tira o envenenado, dá resistência a dano de veneno e vantagem para não ficar envenenado.',
      'Maga: Nuvem de Adagas (concentração): 4d4 cortante a quem está na área ao conjurar, ao entrar (a primeira vez no turno) e ao começar o turno nela.',
      'Maga: Raio Lunar (concentração): 2d10 radiante, Constituição, metade se passar, ao conjurar, ao entrar e ao começar o turno; ilumina em penumbra (ligue Noite nas Opções). Ainda sem mover o raio.',
      'Maga: Chicote Mental (Inteligência): 3d6 psíquico; o alvo fica sem reação e, no próximo turno, escolhe só uma coisa: mover, agir ou usar a ação bônus.']
  },
  etapa8e: {
    id: 'etapa8e', nome: 'Etapa 8 · Magias de 2º círculo (5ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga e um guerreiro com Arma Espiritual, Lâmina Flamejante, Esfera Flamejante, Imagem Espelhada e Escuridão, contra dois goblins, um arqueiro e um zumbi.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['arma-espiritual', 'lamina-flamejante', 'esfera-flamejante', 'imagem-espelhada', 'escuridao'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 6, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 8, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin arqueiro', x: 11, z: 8, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 10, z: 3, f: [0, 1] }],
    testes: [
      'Maga: Arma Espiritual (ação bônus, 1 minuto, sem concentração): aparece a até 18 m e ataca quem estiver a 1,5 m; nos turnos seguintes, anda 6 m e ataca de novo com a ação bônus.',
      'Maga: Lâmina Flamejante (ação bônus, concentração): depois, a ação ataca com ela (3d6 de fogo) e ela ilumina em volta.',
      'Maga: Esfera Flamejante (concentração): quem terminar o turno a 1,5 m faz Destreza (2d6); com a ação bônus, role a esfera até 9 m, inclusive sobre alguém.',
      'Maga: Imagem Espelhada: três imagens; ataques podem acertar uma delas em vez da maga.',
      'Maga: Escuridão (concentração): raio de 4,5 m que nem a visão no escuro atravessa.']
  },
  etapa8f: {
    id: 'etapa8f', nome: 'Etapa 8 · Magias de 2º círculo (6ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga, um clérigo e um guerreiro com Sopro do Dragão, Crescer Espinhos, Silêncio e Vínculo de Proteção, contra dois goblins, um arqueiro e um zumbi.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['sopro-dragao', 'crescer-espinhos', 'onda-trovejante', 'bola-fogo'] } },
      { id: 'pip', n: 'Clérigo', x: 3, z: 7, f: [1, 0], fi: { magias: ['silencio', 'vinculo-protecao', 'bencao'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 8, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 7, f: [0, 1] },
      { id: 'goblin', n: 'Goblin arqueiro', x: 12, z: 8, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 10, z: 3, f: [0, 1] }],
    testes: [
      'Maga: Sopro do Dragão no Guerreiro (ação bônus, concentração): escolha o tipo; depois ele exala um cone de 4,5 m com a ação (3d6, Destreza para metade).',
      'Maga: Crescer Espinhos (concentração): terreno difícil num raio de 6 m; quem anda ali sofre 2d4 perfurante a cada 1,5 m, e quem é empurrado também.',
      'Clérigo: Silêncio (concentração): esfera de 6 m; quem está dentro fica surdo, é imune a trovejante e não consegue conjurar magia com componente verbal.',
      'Clérigo: Vínculo de Proteção no Guerreiro (toque, 1 hora): +1 na CA e nas salvaguardas, resistência a todo dano; o Clérigo sofre o mesmo dano. Acaba a mais de 18 m ou se o Clérigo cair.']
  },
  etapa8g: {
    id: 'etapa8g', nome: 'Etapa 8 · Magias de 2º círculo (7ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga e um guerreiro no alto de uma torre de 6 m e uma ladina no chão, com Passos sem Pegadas, Aprimorar Habilidade e Prender à Terra, contra dois goblins, um zumbi e um corvo que voa. Atrás da fila de caixotes dá para se esconder.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(3, 0, 4, 2, function () { return a.tile(9, 'stoneTop', [{ to: 0, m: 'rock' }, { to: 2, m: 'dirt' }, { to: 99, m: 'towerWall' }], { tower: 1 }) });   /* torre de 6 m: a maior queda que a Graça do Gato evita */
      a.area(5, 4, 5, 8, function () { return a.tile(4, 'crateTop', a.CAIXOTE) });   /* fila de caixotes empilhados: esconderijo com uma ponta dentro dos 9 m da Maga e a outra fora */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 1, f: [1, 0], fi: { magias: ['passos-sem-pegadas', 'aprimorar-habilidade', 'prender-terra', 'onda-trovejante'] } },
      { id: 'vesh', n: 'Ladina', x: 4, z: 5, f: [1, 0] },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 1, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 7, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 10, z: 5, f: [0, 1] }],
    inicio: function (a) { a.criatura('cr_raven', 8, 5, 'b') },   /* Prender à Terra precisa de quem voe */
    testes: [
      'Ladina: Esconder atrás dos caixotes, onde ela começa (a Furtividade aparece no botão). Maga: Passos sem Pegadas (concentração, 1 hora): o botão da Ladina ganha +10, e o registro mostra o +10 com o nome da magia.',
      'Ladina: na outra ponta dos caixotes, a mais de 9 m da Maga, o +10 some; ele volta quando a Maga chega perto (a aura anda com ela).',
      'Guerreiro: descer da torre andando (queda de 6 m): 2d6 e fica caído. Volte a jogada (Opções → Jogada).',
      'Maga: Aprimorar Habilidade no Guerreiro (toque), Graça do Gato: a prévia do caminho diz queda sem dano, e ele desce da torre de pé, sem dano. No 3º círculo, a Maga e o Guerreiro juntos.',
      'Maga: Aprimorar Habilidade, Força do Touro no Guerreiro: Agarrar ou Empurrar um goblin mostra a chance já com a vantagem, e o registro mostra os dois dados e o motivo.',
      'Maga: Aprimorar Habilidade, Resistência do Urso: 2d6 PV temporários, que acabam com a magia. Sabedoria da Coruja: vantagem em Procurar e Percepção passiva +5 (mais difícil se esconder de quem a recebeu).',
      'Maga: Prender à Terra no Corvo (90 m, Força, concentração de 1 minuto): falhando, ele perde o voo, desce e só anda 3 m; acabando a concentração (outra magia de concentração, por exemplo), volta a voar.']
  },
  etapa8h: {
    id: 'etapa8h', nome: 'Etapa 8 · Altitude e Levitação', cols: 14, rows: 10, luz: 'dia',
    desc: 'Criaturas voadoras ficam de fato no ar (corvo, morcego), com a sombra no chão, e a Levitação ergue alguém 6 m de verdade: quem está no chão não o alcança no corpo a corpo.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['levitacao', 'prender-terra', 'voo', 'onda-trovejante'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin', x: 9, z: 6, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 10, z: 8, f: [0, 1] }],
    testes: [
      'Opções → Pôr criatura: um Corvo (ou Morcego, Coruja) contra os heróis. Ele voa a uns 1,2 m do chão, balançando de leve, com a sombra no chão embaixo dele. A Maga: Prender à Terra nele (Força): se falhar, ele desce devagar; ao acabar a concentração, sobe de novo.',
      'Maga: Levitação no Goblin (Constituição, concentração): ele sobe 6 m, fica parado e o Guerreiro não o alcança no corpo a corpo. Na Maga: ela sobe e desce gastando movimento. Em quem levita, fogo, espinhos e terreno difícil do chão não pegam.',
      'Com a ação, a Maga muda a altitude de outra criatura (até 6 m por vez). Quando a concentração acaba, a criatura desce flutuando, sem dano.']
  },
  etapa8i: {
    id: 'etapa8i', nome: 'Etapa 8 · Magias de 2º círculo (8ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga, um clérigo e um guerreiro com Espírito Curativo, Redemoinho de Poeira e Lufada de Vento, contra dois goblins e um zumbi.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(6, 1, 9, 2, function () { return a.tile(1, 'dirtTop') });   /* terra solta: o redemoinho que passa por ela levanta a nuvem de poeira */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['redemoinho-poeira', 'lufada-vento', 'espirito-curativo', 'onda-trovejante'] } },
      { id: 'pip', n: 'Clérigo', x: 3, z: 7, f: [1, 0], fi: { magias: ['espirito-curativo', 'chama-sagrada', 'bencao'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 7, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 10, z: 5, f: [0, 1] }],
    testes: [
      'Clérigo (bônus): Espírito Curativo numa casa a até 18 m: quem entrar nela (ou começar o turno ali) recupera 1d6, até 1 + modificador de Sabedoria curas (no mínimo 2). Machuque o Guerreiro e ande com ele até lá; caído ali, ele levanta no começo do turno. Os inimigos não são curados. Com a ação bônus, mova o espírito até 9 m.',
      'Maga: Redemoinho de Poeira (Força, concentração): quem termina o turno a 1,5 m dele sofre 1d8 e, se falhar, vai 3 m para longe. Mova-o com a ação bônus; passando pela terra solta (a faixa marrom), ele levanta uma nuvem de poeira que tapa a visão até o seu próximo turno.',
      'Maga: Lufada de Vento numa direção: quem começa o turno na linha (18 m, 3 casas de largura) faz Força ou é empurrado 4,5 m; andar contra o vento custa o dobro; entrar na linha andando não pede nada; a direção muda com a ação bônus; apaga tochas (a lanterna, metade das vezes) e dispersa névoa.']
  },
  etapa8j: {
    id: 'etapa8j', nome: 'Etapa 8 · Magias de 2º círculo (9ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga e um guerreiro com Garra Terrena, Lâmina Sombria e Vento Protetor, contra dois goblins arqueiros e um zumbi.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['garra-terrena', 'lamina-sombria', 'vento-protetor', 'onda-trovejante'] } },
      { id: 'zarek', n: 'Guerreiro', x: 3, z: 7, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 7, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 8, z: 5, f: [0, 1] }],
    testes: [
      'Maga: Garra Terrena numa casa livre junto do Zumbi (até 9 m): Força ou 2d6 e impedido. Nos turnos seguintes, com a ação: esmagar, agarrar outra criatura ou mover a garra. Quem está preso usa a ação para se soltar.',
      'Maga (ação bônus): Lâmina Sombria, uma espada de 2d8 psíquico que também se arremessa. Mude a luz para Noite em Opções: ela ataca com vantagem. Arremessada, desfaz-se; depois do turno, a ação bônus a traz de volta.',
      'Maga: Vento Protetor (3 m em volta, anda junto): os tiros dos goblins contra quem está dentro têm desvantagem; entrar custa o dobro; quem está dentro fica surdo; apaga tochas e velas.']
  },
  etapa8k: {
    id: 'etapa8k', nome: 'Etapa 8 · Magias de 2º círculo (10ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga e um clérigo com Coroa da Loucura, Acalmar Emoções e Pirotecnia, contra goblins e um guerreiro amigo.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['coroa-loucura', 'pirotecnia', 'onda-trovejante'] } },
      { id: 'pip', n: 'Clérigo', x: 3, z: 7, f: [1, 0], fi: { magias: ['acalmar-emocoes', 'bencao'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 10, z: 7, f: [0, 1] }],
    testes: [
      'Maga: Coroa da Loucura num Goblin ao lado de outro (Sabedoria): no começo do turno dele, escolha quem ele ataca. Nos seus turnos, use a ação em Manter a coroa, ou a magia acaba.',
      'Clérigo: Acalmar Emoções sobre os goblins (6 m, Carisma): quem falha fica indiferente e não ataca os heróis até ser ferido ou ver um amigo ferido. Aliados amedrontados ou enfeitiçados têm isso suspenso.',
      'Maga: Pirotecnia numa tocha (o Clérigo acende a dele, ou Opções → fogo): fogos cegam a até 3 m, ou fumaça densa de 6 m que o vento dispersa.']
  },
  etapa8l: {
    id: 'etapa8l', nome: 'Etapa 8 · Magias de 2º círculo (11ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga e um clérigo com Alterar-se, Chama Contínua e Força Fantasmagórica, contra goblins e um zumbi.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['alterar-se', 'forca-fantasma', 'chama-continua', 'onda-trovejante'] } },
      { id: 'pip', n: 'Clérigo', x: 3, z: 7, f: [1, 0], fi: { magias: ['chama-continua', 'bencao'] } },
      { id: 'goblin', n: 'Goblin A', x: 8, z: 4, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 9, z: 6, f: [0, 1] }],
    testes: [
      'Maga: Alterar-se: garras (ataque de 1d6 mágico, +1) ou guelras (nada no deslocamento normal). Troque com a ação.',
      'Maga: Força Fantasmagórica no Goblin (Inteligência): escolha se é uma ameaça; ele sofre 1d6 no começo de cada turno seu. No turno dele, Examinar a ilusão (Investigação) acaba com ela. Não pega o Zumbi.',
      'Chama Contínua: toque num aliado ou em si; um objeto ganha uma chama que ilumina como tocha e não apaga. Troque a luz para Noite em Opções.']
  },
  etapa8m: {
    id: 'etapa8m', nome: 'Etapa 8 · Magias de 2º círculo (12ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Invocar Fera e um guerreiro, contra dois goblins, com um lago para a fera da água.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(5, 0, 8, 2, function () { return a.tile(-0.6, 'water', a.AGUA, { walk: false, water: true }) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['invocar-fera', 'onda-trovejante'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 7, f: [0, 1] }],
    testes: [
      'Maga: Invocar Fera numa casa livre (até 27 m) e escolha terra (lobo: escala, vantagem com aliado junto do alvo), ar (águia: voa, sai sem ataque de oportunidade, menos PV) ou água (tubarão: nada, vantagem com aliado junto do alvo). Numa casa do lago, só ar ou água.',
      'A fera age logo depois da Maga e você a controla. Some se cair a 0 PV ou se a Maga perder a concentração (1 hora).',
      'Com um espaço de 4º círculo, ela ganha PV, CA, dano e um segundo ataque.']
  },
  etapa8n: {
    id: 'etapa8n', nome: 'Etapa 8 · Magias de 2º círculo (13ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Raio Lunar, Teia, Raio Ardente e Mãos Flamejantes, um guerreiro e dois goblins.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.T_(10, 6, a.tile(2, 'crateTop', a.CAIXOTE));                  /* um caixote ao lado da teia: o fogo dele chega às casas vizinhas */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['raio-lua', 'teia', 'raio-ardente', 'maos-flamejantes'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 7, f: [0, 1] }],
    testes: [
      'Maga: Raio Lunar numa casa; no turno seguinte use Mover o raio (ação, até 18 m): quem entra na luz faz Constituição; quem já estava e continua não repete.',
      'Maga: Teia num cubo de 6 m e depois Raio Ardente ou Mãos Flamejantes em alguém dentro dela: a teia pega fogo, queima por uma rodada e some; quem começa o turno nela sofre 2d4 de fogo e os presos se soltam.',
      'Guerreiro: Acender tocha e Queimar a teia a 1,5 m (interação livre); o fogo passa às casas de teia vizinhas na rodada seguinte, e o caixote em chamas ao lado da teia também a acende.']
  },
  etapa8o: {
    id: 'etapa8o', nome: 'Etapa 8 · Magias de 2º círculo (14ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Esquentar Metal e Sugestão, um guerreiro, um goblin de cota de malha e cimitarra e outro só com bordão.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['esquentar-metal', 'sugestao', 'comando'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 4, f: [0, 1], fi: { vestes: { arm: { nome: 'Cota de malha', ct: 'pesada', mat: 'metal' } } } },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 7, f: [0, 1], fi: { armas: [{ id: 'bordao', nome: 'Bordão', alcance: 5, ataque: 4, dano: '1d6+2', tipo: 'contundente', anim: 'corpo' }] } }],
    testes: [
      'Maga: Esquentar Metal no Goblin A (cota de malha e cimitarra): escolha o objeto; 2d8 de fogo e Constituição; arma cai, armadura dá desvantagem. Nos turnos seguintes, ação bônus: Esquentar de novo.',
      'Maga: o Goblin B (só bordão, de madeira) não aparece como alvo do Esquentar Metal.',
      'Maga: Sugestão no Goblin A (Sabedoria): a ordem vale em todo turno dele até a concentração acabar ou ele ser machucado pela Maga ou aliados.']
  },
  etapa9a: {
    id: 'etapa9a', nome: 'Etapa 9 · Magias de 3º círculo (1ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Relâmpago, Destruição Cegante, Proteção contra Energia, Contramágica e Raio Ardente, um guerreiro e dois goblins (um deles conjura).',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.T_(10, 2, a.tile(2, 'crateTop', a.CAIXOTE));                  /* um caixote na fila do Relâmpago: pega fogo */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['relampago', 'destruicao-cegante', 'protecao-energia', 'contramagica', 'raio-ardente'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 4, f: [0, 1], fi: { magias: ['raio-ardente'], conjurador: { atr: 'int', cd: 12, ataque: 4 } } },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 7, f: [0, 1], fi: { magias: ['contramagica'], conjurador: { atr: 'sab', cd: 12, ataque: 4 } } }],
    testes: [
      'Maga: Relâmpago numa direção (linha de 30 m, Destreza, 8d6 elétrico, metade se passar): só quem está na linha é atingido; o caixote na linha pega fogo.',
      'Maga: Destruição Cegante e depois um golpe de cajado: +3d8 radiante e Constituição ou cego (repete no fim do turno dele).',
      'Maga: Proteção contra Energia no Guerreiro (escolha o tipo): resistência só a esse tipo.',
      'Goblin B (Contramágica) anula as magias da Maga; a Maga (Contramágica, na pergunta de reação) anula o Raio Ardente do Goblin A.']
  },
  etapa9b: {
    id: 'etapa9b', nome: 'Etapa 9 · Magias de 3º círculo (2ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Lentidão, Medo e Padrão Hipnótico, um guerreiro e três goblins (um com tocha).',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['lentidao', 'medo', 'padrao-hipnotico'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 8, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 9, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 10, z: 7, f: [0, 1] }],
    testes: [
      'Maga: Lentidão em até 6 alvos (Sabedoria): metade do deslocamento, −2 na CA e na Destreza, sem reações, um só ataque e só uma ação ou ação bônus por turno; magia de 1 ação pode atrasar para o turno seguinte (11 ou mais no d20). Os alvos têm que caber num cubo de 12 m.',
      'Maga: Medo num cone de 9 m (Sabedoria): quem falha larga o que segura, fica amedrontado e foge de quem conjurou a cada turno; só repete a salvaguarda quando termina o turno sem ver quem conjurou.',
      'Maga: Padrão Hipnótico num cubo de 9 m: quem falha fica enfeitiçado, incapacitado e sem andar; dano ou o item "Sacudir" (ação, adjacente) acorda.']
  },
  etapa9c: {
    id: 'etapa9c', nome: 'Etapa 9 · Magias de 3º círculo (3ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Fome de Hadar e Névoa Fétida, um guerreiro e dois goblins.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['fome-hadar', 'nevoa-fetida'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 8, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 12, z: 8, f: [0, 1] }],
    testes: [
      'Maga: Fome de Hadar (esfera de 6 m, escuridão, terreno difícil): quem começa o turno nela sofre 2d6 de frio, e quem termina o turno nela faz Destreza ou sofre 2d6 de ácido.',
      'Maga: Névoa Fétida (esfera de 6 m, névoa densa): quem começa o turno nela faz Constituição ou gasta a ação vomitando; imune a veneno não sofre.']
 
  },
  etapa9d: {
    id: 'etapa9d', nome: 'Etapa 9 · Magias de 3º círculo (4ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Flechas Flamejantes, Arma Elemental, Manto do Cruzado, Mortalha Espiritual e Aura de Vitalidade, um guerreiro, dois goblins e uma patrulheira com arco.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['flechas-flamejantes', 'arma-elemental', 'manto-cruzado', 'mortalha-espiritual', 'aura-vitalidade'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 8, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 5, z: 4, f: [0, 1] },
      { id: 'senna', n: 'Patrulheira', x: 2, z: 5, f: [1, 0] }],
    testes: [
      'Maga: Flechas Flamejantes na Patrulheira: cada tiro de arco que acerta causa +1d6 de fogo; a flecha se gasta acertando ou errando.',
      'Maga: Arma Elemental no Guerreiro (escolha o elemento): +1 no ataque e +1d4 do elemento no dano.',
      'Maga: Manto do Cruzado: golpes de arma de quem está a até 9 m dela causam +1d4 radiante.',
      'Maga: Mortalha Espiritual (ação bônus): ataques contra alvo a até 3 m causam +1d8 e ele não cura; o inimigo que começa o turno a até 3 m anda 3 m a menos.',
      'Maga: Aura de Vitalidade: com a ação bônus, o item "Aura de Vitalidade" cura 2d6 em quem está ferido na aura (quem está caído volta a si).']
  },
  etapa9e: {
    id: 'etapa9e', nome: 'Etapa 9 · Magias de 3º círculo (5ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Toque Vampírico, Transferência de Vida, Dissipar Magia, Rogar Maldição e Remover Maldição, um guerreiro e dois goblins.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['toque-vampirico', 'transferencia-vida', 'dissipar-magia', 'rogar-maldicao', 'remover-maldicao', 'lentidao', 'medo'] } },
      { id: 'zarek', n: 'Guerreiro', x: 4, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 9, z: 5, f: [0, 1], fi: { magias: ['lentidao'], conjurador: { atr: 'int', cd: 12, ataque: 4 } } }],
    testes: [
      'Maga: Toque Vampírico num goblin ao lado: 3d6 necrótico e ela recupera metade; depois o item "Toque Vampírico" repete com a ação.',
      'Maga: Transferência de Vida no Guerreiro: ela sofre 4d8 necrótico e ele recupera o dobro.',
      'Maga: Dissipar Magia no Goblin B ou no Guerreiro sob um efeito de magia: círculo igual ou menor acaba sozinho; maior pede teste. Também acaba com magia no mapa: toque numa casa dela.',
      'Maga: Rogar Maldição (Sabedoria) num goblin: escolha entre desvantagem num atributo, nos ataques contra ela, perder a ação ou +1d8 necrótico; Remover Maldição desfaz.']
  },
  etapa9f: {
    id: 'etapa9f', nome: 'Etapa 9 · Magias de 3º círculo (6ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Passo Trovejante, Conjurar Rajada e Luz do Dia, um guerreiro e três goblins.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['passo-trovejante', 'conjurar-rajada', 'luz-dia'] } },
      { id: 'zarek', n: 'Guerreiro', x: 12, z: 1, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 3, z: 7, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 8, z: 5, f: [0, 1] }],
    testes: [
      'Maga: Passo Trovejante para uma casa a até 27 m: quem estava a até 3 m do lugar de onde ela saiu faz Constituição (3d10 trovejante, metade se passar). Com um aliado ao lado, dá para levá-lo junto.',
      'Maga: Conjurar Rajada num cone de 18 m: Destreza, 3d8 do tipo da arma, metade se passar.',
      'Maga: Luz do Dia num ponto, ou na própria casa para a luz andar com ela (ponha Luz: Noite nas Opções para ver): luz plena a 18 m e penumbra por mais 18 m; dissipa a Escuridão.']
   },
  etapa9g: {
    id: 'etapa9g', nome: 'Etapa 9 · Magias de 3º círculo (7ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Terra Eruptiva, Espíritos Guardiões, Convocar Relâmpago, Meteoros Diminutos de Melf e Imagem Maior, um guerreiro e três goblins.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['terra-eruptiva', 'espiritos-guardioes', 'convocar-relampago', 'meteoros-melf', 'imagem-maior'] } },
      { id: 'zarek', n: 'Guerreiro', x: 2, z: 5, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 5, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 9, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 9, z: 7, f: [0, 1] }],
    testes: [
      'Maga: Terra Eruptiva num cubo de 6 m (Destreza, 3d12 contundente, metade se passar; o chão vira terreno difícil).',
      'Maga: Espíritos Guardiões (aura de 4,5 m): quem começa o turno ali ou entra nela faz Sabedoria; dentro dela, o deslocamento cai pela metade.',
      'Maga: Convocar Relâmpago: a nuvem surge em cima dela (18 m em volta); um raio ao conjurar e o item "Chamar o raio" com a ação nos turnos seguintes. Com chuva forte nas Opções, cada raio causa mais 1d10.',
      'Maga: Meteoros Diminutos de Melf: manda 1 ou 2 ao conjurar e, nos turnos seguintes, com a ação bônus ("Lançar meteoros"); cada um vai a um ponto.',
      'Maga: Imagem Maior: a mesma ilusão da Imagem Silenciosa, a 36 m; com a ação, "Mover a imagem".']
  },
  etapa9h: {
    id: 'etapa9h', nome: 'Etapa 9 · Magias de 3º círculo (8ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Tempestade de Granizo, Sinal de Esperança, Fortaleza do Intelecto e Flecha Relâmpago, um guerreiro, três goblins e uma patrulheira com arco e Flecha Relâmpago.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['tempestade-granizo', 'sinal-esperanca', 'fortaleza-intelecto', 'flecha-relampago'] } },
      { id: 'zarek', n: 'Guerreiro', x: 2, z: 5, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 5, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 9, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 9, z: 7, f: [0, 1] },
      { id: 'senna', n: 'Patrulheira', x: 1, z: 7, f: [1, 0], fi: { magias: ['flecha-relampago'], espacos: { 1: 4, 2: 3, 3: 2 } } }],
    testes: [
      'Maga: Tempestade de Granizo (raio de 12 m): área densamente obscurecida, terreno difícil, apaga tochas; quem entra ou começa o turno faz Destreza ou cai; quem começa o turno concentrado faz Constituição.',
      'Maga: Sinal de Esperança em todos os aliados a até 9 m: vantagem em Sabedoria e contra a morte, e toda cura sai no máximo.',
      'Maga: Fortaleza do Intelecto: resistência a dano psíquico e vantagem em Inteligência, Sabedoria e Carisma.',
      'Patrulheira: Flecha Relâmpago (ação bônus) e um tiro de arco: 4d8 elétrico no lugar do dano da flecha (metade se errar), e o clarão fere quem está a 3 m do alvo.']
  },
  etapa9i: {
    id: 'etapa9i', nome: 'Etapa 9 · Magias de 3º círculo (9ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Uma maga com Maremoto e Fingir Morte, um guerreiro e três goblins (um com tocha).',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['maremoto', 'fingir-morte'] } },
      { id: 'zarek', n: 'Guerreiro', x: 2, z: 5, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 5, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 9, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 9, z: 7, f: [0, 1] }],
    inicio: function (a) { a.luz('Goblin C', 'tocha') },
    testes: [
      'Maga: Maremoto numa faixa de 9 m por 3 m (o botão Girar a deixa deitada ou em pé): Destreza, 4d8 contundente, metade se passar; quem falha cai. A água apaga as chamas a até 9 m dela, como a tocha do Goblin C.',
      'Maga: Fingir Morte no Guerreiro: cego, incapacitado, deslocamento 0, resistência a todo dano menos psíquico; o item "Acordar" (ação, tocando nele) encerra.']
  },
  etapa10a: {
    id: 'etapa10a', nome: 'Etapa 10 · Guerreiro e Bárbaro (1ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Um bárbaro do Caminho do Berserker (nível 5) contra três goblins: Fúria, Ataque Descuidado, Sentido de Perigo e Movimento Rápido.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Bárbaro', x: 3, z: 5, f: [1, 0], cfg: { cls: 'barbaro', sub: 'berserker', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Bárbaro' } },
      { id: 'goblin', n: 'Goblin A', x: 5, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 9, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 9, z: 7, f: [0, 1] }],
    testes: [
      'Bárbaro: Fúria (ação bônus): +2 no dano corpo a corpo com Força, resistência a dano físico, vantagem em Força; acaba se um turno termina sem ter atacado nem sofrido dano, ao cair, em 1 minuto ou com a ação bônus.',
      'Bárbaro: Ataque Descuidado, antes do primeiro ataque do turno (vantagem em Força; ataques contra ele também têm vantagem).',
      'Bárbaro: Sentido de Perigo (vantagem em Destreza) e Movimento Rápido (12 m de deslocamento).']
  },
  etapa10b: {
    id: 'etapa10b', nome: 'Etapa 10 · Guerreiro e Bárbaro (2ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Um Mestre da Batalha (nível 5) e uma maga aliada contra três goblins: manobras com dado de superioridade e os estilos Proteção e Interceptação.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Mestre', x: 3, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'mestre', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Mestre' }, fi: { escudo: 1, protecao: 1, interceptacao: 1, armasGrandes: 0, manobras: ['ataque-preciso', 'ataque-derrubar', 'ataque-empurrar', 'ataque-ameacador', 'ataque-provocante', 'ataque-distracao', 'ataque-varredura', 'aparar', 'contra-ataque'] } },
      { id: 'ilyra', n: 'Maga', x: 3, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 4, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 9, z: 7, f: [0, 1] }],
    testes: [
      'Manobras: arme uma no menu; o dado entra no dano do próximo acerto (Derrubar, Empurrar, Ameaçador, Provocante, Distração). Na Varredura, o dado é o dano de outra criatura ao lado do alvo. O Ataque Preciso só gasta o dado se o ataque erraria por pouco.',
      'Reações: Aparar e Contra-ataque (manobras) e os estilos Proteção e Interceptação.']
  },
  etapa10c: {
    id: 'etapa10c', nome: 'Etapa 10 · Guerreiro e Bárbaro (3ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Quatro bárbaros (Berserker, Totêmico do Lobo, Fanático e Guardião Ancestral), um Samurai e um Cavaleiro do Dragão Púrpura contra cinco goblins. Quatro heróis já começam feridos, para o Grito de Guerra.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Berserker', x: 3, z: 3, f: [1, 0], cfg: { cls: 'barbaro', sub: 'berserker', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Berserker' } },
      { id: 'zarek', n: 'Totêmico', x: 3, z: 5, f: [1, 0], pv: 40, cfg: { cls: 'barbaro', sub: 'totem', race: 'meioorc', lvl: 5, nome: 'Totêmico', ch: { totem3: ['lobo'] } } },
      { id: 'zarek', n: 'Fanático', x: 3, z: 7, f: [1, 0], pv: 38, cfg: { cls: 'barbaro', sub: 'fanatico', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Fanático' } },
      { id: 'zarek', n: 'Guardião', x: 8, z: 3, f: [1, 0], pv: 35, cfg: { cls: 'barbaro', sub: 'ancestral', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Guardião' } },
      { id: 'zarek', n: 'Samurai', x: 8, z: 5, f: [1, 0], pv: 30, cfg: { cls: 'guerreiro', sub: 'samurai', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Samurai' } },
      { id: 'zarek', n: 'Dragão', x: 8, z: 7, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'dragaopurpura', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Dragão' } },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 4, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 4, z: 7, f: [0, 1] },
      { id: 'goblin', n: 'Goblin D', x: 9, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin E', x: 9, z: 5, f: [0, 1] }],
    testes: [
      'Berserker: Fúria Frenética (ação bônus). Nos turnos seguintes aparece o ataque com (Frenesi) como ação bônus; quando a Fúria acaba, 1 nível de exaustão.',
      'Totêmico (Lobo): em Fúria, os aliados atacam corpo a corpo com vantagem quem está ao lado dele.',
      'Os outros totens: toque no card do Totêmico → Trocar personagem → Espírito Totêmico. Em Fúria: Urso resiste a tudo menos psíquico; Águia tem a Disparada como ação bônus, e os ataques de oportunidade contra ele saem com desvantagem; Alce anda 4,5 m a mais; Tigre salta 3 m mais longe.',
      'Fanático: em Fúria, o 1º acerto de cada turno soma 1d6+2 radiante (Fúria Divina). Para trocar por necrótico: toque no card dele → Trocar personagem → Fúria Divina.',
      'Guardião: em Fúria, o 1º alvo acertado no turno ataca os outros com desvantagem, e os outros resistem ao dano dele.',
      'Samurai: Espírito Combativo (ação bônus): vantagem nos ataques com arma no turno e 5 PV temporários, 3 vezes por descanso longo.',
      'Dragão: Retomar o Fôlego também cura 5 PV em até 3 aliados feridos a 18 m; há quatro, então o jogo pergunta quais.']
  },
  etapa10d: {
    id: 'etapa10d', nome: 'Etapa 10 · Guerreiro e Bárbaro (4ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Um Cavaleiro, um Arqueiro Arcano e um Cavaleiro Arcano contra seis goblins.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Cavaleiro', x: 4, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'cavaleiro', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Cavaleiro' } },
      { id: 'zarek', n: 'Arqueiro', x: 2, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'arqueiro', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Arqueiro', ch: { tiro: ['explosao', 'debilitante'] } } },
      { id: 'zarek', n: 'Arcano', x: 4, z: 7, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'eldritch', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Arcano' } },
      { id: 'goblin', n: 'Goblin F', x: 6, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin A', x: 5, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 8, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 9, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin D', x: 9, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin E', x: 7, z: 7, f: [0, 1] }],
    testes: [
      'Cavaleiro: todo acerto corpo a corpo marca o alvo; ao lado do Cavaleiro, o marcado tem desvantagem para atacar os outros.',
      'Se um marcado ferir outro herói, no turno seguinte aparece o Golpe de punição (ação bônus): vantagem e +2 de dano. Usos: modificador de Força por descanso longo.',
      'Arqueiro: arme a Flecha Explosiva ou a Debilitante e atire com o arco; o uso só se gasta no acerto, uma por turno, 2 por descanso curto.',
      'Os outros tiros: toque no card do Arqueiro → Trocar personagem → Tiros Arcanos. Buscadora e Perfurante viram botões próprios, sem jogada de ataque.',
      'Cavaleiro Arcano: tem truques e magias de 1º círculo (Escudo Arcano na reação). Arremesse uma arma e use Chamar (ação bônus): ela volta para a mão.']
  },
  etapa10e: {
    id: 'etapa10e', nome: 'Etapa 10 · Guerreiro e Bárbaro (5ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Um Guerreiro Psiônico, um Cavaleiro Rúnico e um segundo Rúnico (Nuvem e Gelo) contra cinco goblins.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Psiônico', x: 3, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'psiquico', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Psiônico' } },
      { id: 'zarek', n: 'Rúnico', x: 3, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'runico', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Rúnico', ch: { runa: ['fogo', 'pedra'] } } },
      { id: 'zarek', n: 'Gélido', x: 3, z: 7, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'runico', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Gélido', ch: { runa: ['nuvem', 'gelo'] } } },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 4, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 4, z: 7, f: [0, 1] },
      { id: 'goblin', n: 'Goblin D', x: 9, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin E', x: 9, z: 6, f: [0, 1] }],
    testes: [
      'Psiônico: arme o Golpe Psíquico e ataque (1d8+mod de energia no acerto, em quem estiver a até 9 m). Quando um herói sofrer dano, de qualquer fonte, aparece a reação Campo Protetor. Movimento Telecinético move um aliado até 9 m, para onde o Psiônico vê.',
      'Rúnico: Poder do Gigante (ação bônus) dá vantagem em Força e +1d6 por turno; a Runa do Fogo prende e queima; a Runa da Pedra reage quando um goblin termina o turno perto.',
      'Gélido: Runa da Nuvem passa um golpe para outro goblin, à sua escolha; Runa do Gelo dá +2 em Força e Constituição.']
  },
  etapa10f: {
    id: 'etapa10f', nome: 'Etapa 10 · Guerreiro e Bárbaro (6ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Um Arauto da Tempestade, uma Fera, um bárbaro da Magia Selvagem e um Furioso de Batalha contra cinco goblins.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Arauto', x: 3, z: 3, f: [1, 0], cfg: { cls: 'barbaro', sub: 'tempestade', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Arauto' } },
      { id: 'zarek', n: 'Fera', x: 3, z: 5, f: [1, 0], cfg: { cls: 'barbaro', sub: 'fera', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Fera' } },
      { id: 'zarek', n: 'Selvagem', x: 3, z: 7, f: [1, 0], cfg: { cls: 'barbaro', sub: 'magiaselvagem', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Selvagem' } },
      { id: 'zarek', n: 'Furioso', x: 8, z: 5, f: [1, 0], cfg: { cls: 'barbaro', sub: 'batalha', race: 'anao', sr: 'montanha', lvl: 5, nome: 'Furioso' } },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 4, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 4, z: 7, f: [0, 1] },
      { id: 'goblin', n: 'Goblin D', x: 9, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin E', x: 9, z: 7, f: [0, 1] }],
    testes: [
      'Arauto: a Aura da Tempestade (a do deserto queima todos a 3 m, amigos também) age ao entrar em Fúria e, depois, a cada turno com a ação bônus. Mar e tundra: Trocar personagem → Aura da Tempestade.',
      'Fera: ao entrar em Fúria, escolha mordida (cura quando está abaixo da metade), garras (um ataque a mais) ou cauda (reação na CA).',
      'Fera, com as garras: o ataque a mais é só delas; quando ele é o último que sobra, as outras armas apagam.',
      'Selvagem: cada Fúria rola um efeito de magia selvagem no d8; o registro explica qual saiu. O espírito (3) pede onde surgir; a arma do 4 ganha arremesso e volta à mão no fim do turno; o raio (8) cai já ao entrar em Fúria.',
      'Furioso: em Fúria, os espinhos da armadura viram um ataque de ação bônus; agarrar causa 3 de dano, com ou sem Fúria.']
  },
  etapa10g: {
    id: 'etapa10g', nome: 'Etapa 10 · Guerreiro e Bárbaro (7ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'As manobras que faltavam do Mestre da Batalha e os estilos Técnica Superior e Combate às Cegas.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Mestre', x: 3, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'mestre', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Mestre' }, fi: { manobras: ['ataque-finta', 'ataque-comandado', 'ataque-desarmar', 'ataque-manobra', 'reuniao', 'troca', 'golpe-estendido', 'mobilidade', 'atacar-a-distancia', 'agarrar-golpe', 'grito-guerra'] } },
      { id: 'zarek', n: 'Técnico', x: 3, z: 7, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Técnico', ch: { estg: ['superior'] } } },
      { id: 'zarek', n: 'Vendado', x: 3, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Vendado', ch: { estg: ['combate-cego'] } } },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 7, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 4, z: 7, f: [0, 1] }],
    testes: [
      'Mestre: em Manobras, a Finta, o Reunir, a Troca Tática e o Lançamento Rápido usam a ação bônus; o Ataque Comandado faz um aliado atacar.',
      'Mestre: arme Desarmar, Ataque de Manobra, Ataque com Investida (alcança a 3 m) ou Passo Evasivo (soma na CA ao andar) antes de atacar ou andar.',
      'Mestre: quando um goblin chegar ao alcance, a reação Firmar Posição é oferecida.',
      'Técnico: o estilo Técnica Superior dá uma manobra (escolhida em Trocar personagem) e um dado d6. Vendado: Combate às Cegas enxerga a até 3 m mesmo sem ver.']
  },
  etapa11a: {
    id: 'etapa11a', nome: 'Etapa 11 · Ladino e Monge (1ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Cinco monges: ki, Artes Marciais e os caminhos da Mão Aberta, do Mestre Bêbado, da Misericórdia, da Longa Morte e do Kensei.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Mão Aberta', x: 3, z: 1, f: [1, 0], cfg: { cls: 'monge', sub: 'maoaberta', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Mão Aberta' } },
      { id: 'zarek', n: 'Bêbado', x: 3, z: 3, f: [1, 0], cfg: { cls: 'monge', sub: 'bebado', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Bêbado' } },
      { id: 'zarek', n: 'Curandeira', x: 3, z: 5, f: [1, 0], cfg: { cls: 'monge', sub: 'misericordia', race: 'elfo', lvl: 5, nome: 'Curandeira' } },
      { id: 'zarek', n: 'Morte', x: 3, z: 7, f: [1, 0], cfg: { cls: 'monge', sub: 'longamorte', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Morte' } },
      { id: 'zarek', n: 'Kensei', x: 2, z: 8, f: [1, 0], cfg: { cls: 'monge', sub: 'kensei', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Kensei' } },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 1, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 4, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 4, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin D', x: 4, z: 7, f: [0, 1] },
      { id: 'goblin', n: 'Goblin E', x: 9, z: 8, f: [0, 1] }],
    testes: [
      'Ataque com a ação (espada curta ou desarmado) e depois use o golpe desarmado bônus ou, gastando ki, a Rajada de Golpes (depois da ação inteira).',
      'Mão Aberta: cada golpe da Rajada pode derrubar, empurrar 4,5 m ou tirar as reações.',
      'Golpe Atordoante: arme antes de atacar. Defesa Paciente e Passo do Vento gastam 1 ki.',
      'Curandeira: Mão Danosa (necrótico no acerto desarmado) e Mão Curativa (ação, ou no lugar de um golpe da Rajada). Kensei: Aparar (golpe desarmado na ação) e Tiro do Kensei com o dardo.',
      'Desviar Projéteis aparece quando um ataque à distância acerta um monge; a Queda Lenta, quando ele cai.']
  },
  etapa11b: {
    id: 'etapa11b', nome: 'Etapa 11 · Ladino e Monge (2ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Monges da Sombra, dos Quatro Elementos, da Alma Solar e do Eu Astral.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Sombra', x: 3, z: 2, f: [1, 0], cfg: { cls: 'monge', sub: 'sombra', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Sombra' } },
      { id: 'zarek', n: 'Elemental', x: 3, z: 4, f: [1, 0], cfg: { cls: 'monge', sub: 'elementos', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Elemental', ch: { disc: ['punho-ar', 'chicote-agua', 'presas-serpente', 'golpe-brasas'] } }, fi: { disc: ['punho-ar', 'chicote-agua', 'presas-serpente', 'golpe-brasas'], kiMagias: { 'maos-flamejantes': 2 } } },
      { id: 'zarek', n: 'Solar', x: 3, z: 6, f: [1, 0], cfg: { cls: 'monge', sub: 'almasolar', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Solar' } },
      { id: 'zarek', n: 'Astral', x: 3, z: 8, f: [1, 0], cfg: { cls: 'monge', sub: 'eu-astral', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Astral' } },
      { id: 'goblin', n: 'Goblin A', x: 6, z: 2, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 6, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 7, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin D', x: 4, z: 8, f: [0, 1] }],
    testes: [
      'Sombra: Escuridão, Visão no Escuro, Passos sem Pegadas e Silêncio custam 2 ki; Ilusão Menor é truque.',
      'Elemental: Punho de Ar e Chicote d’Água (2 ki, mais 1d10 por ki a mais), Presas da Serpente de Fogo (1 ki, alcance 4,5 m) e Mãos Flamejantes por 2 ki (3 no 2º círculo).',
      'Solar: o Raio Solar é um ataque de magia à distância; depois de usá-lo na ação, mais dois raios por 1 ki.',
      'Astral: Braços do Eu Astral (ação bônus, 1 ki): dano em volta, alcance 3 m e Sabedoria nos golpes.']
  },
  etapa11c: {
    id: 'etapa11c', nome: 'Etapa 11 · Ladino e Monge (3ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Os caminhos de ladino: Assassino, Inquisitivo, Mentor, Batedor, Espadachim, Fantasma, Lâmina Psíquica e Trapaceiro Arcano.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Assassina', x: 2, z: 1, f: [1, 0], cfg: { cls: 'ladino', sub: 'assassino', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Assassina' } },
      { id: 'zarek', n: 'Inquisidor', x: 2, z: 3, f: [1, 0], cfg: { cls: 'ladino', sub: 'inquisitivo', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Inquisidor' } },
      { id: 'zarek', n: 'Mentora', x: 2, z: 5, f: [1, 0], cfg: { cls: 'ladino', sub: 'mentor', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Mentora' } },
      { id: 'zarek', n: 'Batedor', x: 2, z: 7, f: [1, 0], cfg: { cls: 'ladino', sub: 'batedor', race: 'elfo', lvl: 5, nome: 'Batedor' } },
      { id: 'zarek', n: 'Espada', x: 8, z: 1, f: [1, 0], cfg: { cls: 'ladino', sub: 'espadachim', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Espada' } },
      { id: 'zarek', n: 'Fantasma', x: 8, z: 3, f: [1, 0], cfg: { cls: 'ladino', sub: 'fantasma', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Fantasma' } },
      { id: 'zarek', n: 'Lâmina', x: 8, z: 5, f: [1, 0], cfg: { cls: 'ladino', sub: 'lamina', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Lâmina' } },
      { id: 'zarek', n: 'Trapaceiro', x: 8, z: 7, f: [1, 0], cfg: { cls: 'ladino', sub: 'trapaceiro', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Trapaceiro' } },
      { id: 'goblin', n: 'Goblin A', x: 3, z: 1, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 3, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 3, z: 7, f: [0, 1] },
      { id: 'goblin', n: 'Goblin D', x: 9, z: 1, f: [0, 1] },
      { id: 'goblin', n: 'Goblin E', x: 9, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin F', x: 11, z: 5, f: [0, 1] }],
    testes: [
      'Assassina: vantagem contra quem ainda não agiu. Inquisidor: Luta Perspicaz (ação bônus) libera o Ataque Furtivo.',
      'Mentora: Ajudar como ação bônus (inimigo a até 9 m ou aliado ao lado). Batedor: quando um goblin termina o turno ao lado, ele se afasta.',
      'Espada: Ataque Furtivo num um contra um e sem ataque de oportunidade de quem atacou. Fantasma: o Furtivo respinga em outro.',
      'Lâmina: a segunda lâmina como ação bônus; o dado psiônico entra sozinho no teste de perícia que falhou. Trapaceiro: magias de mago e Mãos Mágicas com a ação bônus.']
  },
  etapa12a: {
    id: 'etapa12a', nome: 'Etapa 12 · Paladino e Patrulheiro (1ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Paladinos: Cura pelas Mãos, Destruição Divina e Canalizar Divindade de cinco juramentos (os outros se escolhem em Trocar personagem).',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Devota', x: 3, z: 1, f: [1, 0], cfg: { cls: 'paladino', sub: 'devocao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Devota' } },
      { id: 'zarek', n: 'Vingador', x: 3, z: 3, f: [1, 0], cfg: { cls: 'paladino', sub: 'vinganca', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Vingador' } },
      { id: 'zarek', n: 'Ancião', x: 3, z: 5, f: [1, 0], cfg: { cls: 'paladino', sub: 'ancioes', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Ancião' } },
      { id: 'zarek', n: 'Conquista', x: 3, z: 7, f: [1, 0], cfg: { cls: 'paladino', sub: 'conquista', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Conquista' } },
      { id: 'zarek', n: 'Coroa', x: 3, z: 9, f: [1, 0], cfg: { cls: 'paladino', sub: 'coroa', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Coroa' } },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 1, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 4, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 4, z: 5, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 6, z: 2, f: [0, 1] },
      { id: 'goblin', n: 'Goblin D', x: 4, z: 7, f: [0, 1] }],
    testes: [
      'Cura pelas Mãos: ação, escolha quantos PV gastar da reserva (ou 5 PV para tirar um veneno). Sentido Divino acha o zumbi escondido.',
      'Destruição Divina: ao acertar corpo a corpo, o jogo pergunta se gasta um espaço (mais um dado contra mortos-vivos; no crítico, os dados dobram).',
      'Canalizar Divindade: Arma Sagrada ou Expulsar o Profano (Devota), Voto ou Abjurar (Vingador), vinhas (Ancião), Presença ou Golpe Guiado (Conquista), Reverter a Maré ou Desafio (Coroa).']
  },
  etapa12b: {
    id: 'etapa12b', nome: 'Etapa 12 · Paladino e Patrulheiro (2ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Patrulheiros: Caçador, Perseguidor Sombrio, Andarilho do Horizonte, Matador de Monstros, Andarilho Feérico e Guardião do Enxame.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Caçador', x: 3, z: 1, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'cacador', race: 'humano', sr: 'padrao', lvl: 5, ch: { cac3: ['horda'] }, nome: 'Caçador' } },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Gigantes', x: 3, z: 2, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'cacador', race: 'humano', sr: 'padrao', lvl: 5, ch: { cac3: ['gigantes'] }, nome: 'Gigantes' } },
      { id: 'goblin', n: 'Goblin B', x: 4, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Sombrio', x: 3, z: 3, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'sombrio', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Sombrio' } },
      { id: 'goblin', n: 'Goblin C', x: 4, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Horizonte', x: 3, z: 4, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'horizontes', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Horizonte' } },
      { id: 'goblin', n: 'Goblin D', x: 4, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Matador', x: 3, z: 5, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'matador', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Matador' } },
      { id: 'goblin', n: 'Goblin E', x: 4, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Feérico', x: 3, z: 6, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'feerico', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Feérico' } },
      { id: 'goblin', n: 'Goblin F', x: 4, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Enxame', x: 3, z: 7, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'enxame', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Enxame' } },
      { id: 'goblin', n: 'Goblin G', x: 4, z: 7, f: [0, 1] },
      { id: 'goblin', n: 'Goblin H', x: 5, z: 1, f: [0, 1] }],
    testes: [
      'Caçador: depois de atacar, mesmo errando, Destruidor de Hordas ataca outro inimigo colado no primeiro. Gigantes: revida quem for Grande.',
      'Sombrio: no primeiro turno anda 3 m a mais e tem um ataque a mais, com 1d8. À noite, sem luz, quem só tem visão no escuro não o vê.',
      'Horizonte e Matador: marque com a ação bônus e ataque. O Matador também tem o Sentido do Caçador (ação), que mostra as defesas no registro.',
      'Feérico: dano psíquico extra sozinho, uma vez por alvo no turno. Enxame: o jogo pergunta se ele morde, leva o alvo ou leva o patrulheiro.']
  },
  etapa12c: {
    id: 'etapa12c', nome: 'Etapa 12 · Paladino e Patrulheiro (3ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Companheiros: a fera primal do Mestre das Feras e o drake do Guardião Dracônico.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Feras', x: 3, z: 2, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'bestial', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Feras' } },
      { id: 'zarek', n: 'Drake', x: 3, z: 6, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'dragao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Drake' } },
      { id: 'goblin', n: 'Goblin A', x: 5, z: 2, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 5, z: 6, f: [0, 1] }],
    testes: [
      'A fera já começa ao lado do patrulheiro e age logo depois dele. Na vez dela, só anda, e fica se esquivando.',
      'Na vez do patrulheiro, "Comandar: Pancada" troca um ataque pelo ataque da fera (ou usa a ação bônus).',
      'O drake é invocado com a ação (elemento e casa à escolha) e ataca quando comandado com a ação bônus. Quando um aliado perto dele acerta com arma, ele pode somar 1d6 do elemento.']
  },
  etapa12d: {
    id: 'etapa12d', nome: 'Etapa 12 · Patrulheiro pelo Tasha', cols: 14, rows: 11, luz: 'dia',
    desc: 'Companheiro Primal (terra, mar e céu), Inimigo Predileto e Adepto Elemental.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(5, 8, 9, 10, function () { return a.tile(-0.6, 'water', a.AGUA, { walk: false, water: true }) });   /* lago: a Fera do Mar */
    },
    def: [
      { id: 'zarek', n: 'Terra', x: 2, z: 1, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'bestial', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Terra', ch: { primal: ['terra'] } } },
      { id: 'zarek', n: 'Céu', x: 2, z: 4, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'bestial', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Céu', ch: { primal: ['ceu'] } } },
      { id: 'zarek', n: 'Mar', x: 4, z: 8, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'bestial', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Mar', ch: { primal: ['mar'] } } },
      { id: 'zarek', n: 'Caçador', x: 2, z: 6, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'cacador', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Caçador' } },
      { id: 'zarek', n: 'Piromante', x: 1, z: 3, f: [1, 0], cfg: { cls: 'mago', sub: 'evocacao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Piromante', asi: { 4: { t: 'feat', f: 'adepto-elemental' } }, ch: { elemento: ['fogo'] } } },
      { id: 'goblin', n: 'Goblin A', x: 7, z: 1, f: [-1, 0] },
      { id: 'goblin', n: 'Goblin B', x: 7, z: 4, f: [-1, 0] },
      { id: 'goblin', n: 'Goblin C', x: 7, z: 6, f: [-1, 0] },
      { id: 'goblin', n: 'Goblin D', x: 7, z: 9, f: [-1, 0] }],
    testes: [
      'Cada Mestre das Feras começa com a sua fera (terra, céu ou mar). Na vez dele, "Comandar" manda a fera atacar: troca um ataque ou usa a ação bônus. A fera vai até o alvo sozinha.',
      'Sem ordem, a fera fica se esquivando. Na vez dela só anda. "Fera: Disparada", "Desengajar" e "Ajudar" usam a ação bônus do patrulheiro.',
      'Fera da Terra: correndo 6 m em linha reta antes de bater, causa mais 1d6 e pode derrubar. Fera do Mar: o golpe agarra. Fera do Céu: voa e sai sem levar ataque de oportunidade.',
      'Caçador: ao acertar, o jogo pergunta se marca o Inimigo Predileto (+1d4 uma vez por turno). O ajuste Perguntar / Sempre / Nunca fica na ficha, em "No seu ataque".',
      'Piromante (Adepto Elemental: fogo): o fogo dele ignora resistência e cada 1 no dado de dano vira 2.']
  },
  etapa13a: {
    id: 'etapa13a', nome: 'Etapa 13 · Clérigo', cols: 14, rows: 10, luz: 'dia',
    desc: 'Os treze domínios de Clérigo, lado a lado.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Vida', x: 2, z: 1, f: [1, 0], cfg: { cls: 'clerigo', sub: 'vida', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Vida' } },
      { id: 'goblin', n: 'Goblin A', x: 3, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Luz', x: 2, z: 2, f: [1, 0], cfg: { cls: 'clerigo', sub: 'luz', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Luz' } },
      { id: 'goblin', n: 'Goblin B', x: 3, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Natureza', x: 2, z: 3, f: [1, 0], cfg: { cls: 'clerigo', sub: 'natureza', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Natureza' } },
      { id: 'goblin', n: 'Goblin C', x: 3, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Tempestade', x: 2, z: 4, f: [1, 0], cfg: { cls: 'clerigo', sub: 'tempestade', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Tempestade' } },
      { id: 'goblin', n: 'Goblin D', x: 3, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Trapaça', x: 2, z: 5, f: [1, 0], cfg: { cls: 'clerigo', sub: 'trapaca', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Trapaça' } },
      { id: 'goblin', n: 'Goblin E', x: 3, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Guerra', x: 2, z: 6, f: [1, 0], cfg: { cls: 'clerigo', sub: 'guerra', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Guerra' } },
      { id: 'goblin', n: 'Goblin F', x: 3, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Forja', x: 2, z: 7, f: [1, 0], cfg: { cls: 'clerigo', sub: 'forja', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Forja' } },
      { id: 'goblin', n: 'Goblin G', x: 3, z: 7, f: [0, 1] },
      { id: 'zarek', n: 'Sepultura', x: 7, z: 1, f: [1, 0], cfg: { cls: 'clerigo', sub: 'tumulo', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Sepultura' } },
      { id: 'goblin', n: 'Goblin H', x: 8, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Ordem', x: 7, z: 2, f: [1, 0], cfg: { cls: 'clerigo', sub: 'ordem', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Ordem' } },
      { id: 'goblin', n: 'Goblin I', x: 8, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Paz', x: 7, z: 3, f: [1, 0], cfg: { cls: 'clerigo', sub: 'paz', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Paz' } },
      { id: 'goblin', n: 'Goblin J', x: 8, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Crepúsculo', x: 7, z: 4, f: [1, 0], cfg: { cls: 'clerigo', sub: 'crepusculo', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Crepúsculo' } },
      { id: 'goblin', n: 'Goblin K', x: 8, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Arcano', x: 7, z: 5, f: [1, 0], cfg: { cls: 'clerigo', sub: 'arcano', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Arcano' } },
      { id: 'goblin', n: 'Goblin L', x: 8, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Saber', x: 7, z: 6, f: [1, 0], cfg: { cls: 'clerigo', sub: 'conhecimento', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Saber' } },
      { id: 'goblin', n: 'Goblin M', x: 8, z: 6, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 11, z: 5, f: [0, 1] }],
    testes: [
      'Canalizar Divindade no menu de cada clérigo: Preservar a Vida, Radiância da Aurora, Duplicata, Caminho para a Sepultura e os outros.',
      'Luz e Tempestade têm reações (Labareda Protetora quando ela é atacada, Ira da Tempestade). Guerra: ataque bônus depois de atacar e Golpe Dirigido.',
      'Trapaça: a Duplicata fica numa casa à sua escolha e dá vantagem contra quem está ao lado dos dois. Paz: Elo e Bálsamo (anda curando). Crepúsculo: o santuário age no fim de cada turno.',
      'Forja: +1 de CA. Crepúsculo: vantagem na iniciativa. Ordem: ao conjurar num aliado, ele pode atacar.']
  },
  etapa14a: {
    id: 'etapa14a', nome: 'Etapa 14 · Feiticeiro e Mago', cols: 14, rows: 10, luz: 'dia',
    desc: 'Metamagia, Fonte de Magia e as subclasses de Feiticeiro e Mago.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Dracônico', x: 1, z: 1, f: [1, 0], cfg: { cls: 'feiticeiro', sub: 'draconica', race: 'humano', sr: 'padrao', lvl: 5, ch: { meta: ['cuidadosa','gemea'] }, nome: 'Dracônico' } },
      { id: 'zarek', n: 'Escriba', x: 6, z: 8, f: [1, 0], cfg: { cls: 'mago', sub: 'escribas', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Escriba' } },
      { id: 'goblin', n: 'Goblin A', x: 3, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Caos', x: 1, z: 2, f: [1, 0], cfg: { cls: 'feiticeiro', sub: 'selvagem', race: 'humano', sr: 'padrao', lvl: 5, ch: { meta: ['acelerada','potencializada'] }, nome: 'Caos' } },
      { id: 'goblin', n: 'Goblin B', x: 3, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Sombrio', x: 1, z: 3, f: [1, 0], cfg: { cls: 'feiticeiro', sub: 'sombra', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Sombrio' } },
      { id: 'goblin', n: 'Goblin C', x: 3, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Tormenta', x: 1, z: 4, f: [1, 0], cfg: { cls: 'feiticeiro', sub: 'tempestade', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Tormenta' } },
      { id: 'goblin', n: 'Goblin D', x: 3, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Relojoeiro', x: 1, z: 5, f: [1, 0], cfg: { cls: 'feiticeiro', sub: 'mecanica', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Relojoeiro' } },
      { id: 'goblin', n: 'Goblin E', x: 3, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Abjurador', x: 1, z: 6, f: [1, 0], cfg: { cls: 'mago', sub: 'abjuracao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Abjurador' } },
      { id: 'goblin', n: 'Goblin F', x: 3, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Divina', x: 1, z: 7, f: [1, 0], cfg: { cls: 'feiticeiro', sub: 'almadivina', race: 'humano', sr: 'padrao', lvl: 5, ch: { meta: ['buscadora','transmutada'] }, nome: 'Divina' } },
      { id: 'goblin', n: 'Goblin M', x: 3, z: 7, f: [0, 1] },
      { id: 'zarek', n: 'Adivinho', x: 6, z: 1, f: [1, 0], cfg: { cls: 'mago', sub: 'adivinhacao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Adivinho' } },
      { id: 'goblin', n: 'Goblin G', x: 8, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Encantador', x: 6, z: 2, f: [1, 0], cfg: { cls: 'mago', sub: 'encantamento', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Encantador' } },
      { id: 'goblin', n: 'Goblin H', x: 8, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Evocador', x: 6, z: 3, f: [1, 0], cfg: { cls: 'mago', sub: 'evocacao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Evocador' } },
      { id: 'goblin', n: 'Goblin I', x: 8, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Necromante', x: 6, z: 4, f: [1, 0], cfg: { cls: 'mago', sub: 'necromancia', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Necromante' } },
      { id: 'goblin', n: 'Goblin J', x: 8, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Lâmina', x: 6, z: 5, f: [1, 0], cfg: { cls: 'mago', sub: 'lamina', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Lâmina' } },
      { id: 'goblin', n: 'Goblin K', x: 8, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Guerra', x: 6, z: 6, f: [1, 0], cfg: { cls: 'mago', sub: 'guerra', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Guerra' } },
      { id: 'goblin', n: 'Goblin L', x: 8, z: 6, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 11, z: 5, f: [0, 1] }],
    testes: [
      'Metamagia: arme uma opção e conjure; ela só gasta pontos na magia em que serve. Dracônico tem a Cuidadosa e a Gêmea (escolhe o segundo alvo); Caos tem a Acelerada e a Potencializada, que somam.',
      'Divina: a Transmutada pergunta o tipo do dano; quando um ataque mágico erra, o jogo oferece a Buscadora (2 pontos) e o Favorecido pelos Deuses (2d4, também nas salvaguardas).',
      'Caos: Marés do Caos dá vantagem na próxima jogada; depois de uma magia de 1º círculo ou maior, o mestre pode pedir o surto e devolver as Marés.',
      'Sombrio: Escuridão por 2 pontos deixa ver através dela. Tormenta: depois de conjurar, Magia Tempestuosa voa 3 m com a ação bônus. Relojoeiro: tira a vantagem de um ataque ou de uma salvaguarda.',
      'Adivinho: guarde um número do Prodígio em alguém (um por turno). Encantador: Olhar Hipnótico prende até o fim do próximo turno e pode ser mantido com a ação.',
      'Abjurador: uma abjuração ergue a Proteção Arcana; a zero ela continua lá, e a próxima abjuração (até o Escudo Arcano) devolve PV.',
      'Lâmina: Canção da Lâmina (CA, concentração, +3 m). Guerra: Deflexão Arcana na CA ou na salvaguarda; depois, só truques. Evocador: Esculpir Magias poupa aliados na Bola de Fogo.']
  },
  etapa15a: {
    id: 'etapa15a', nome: 'Etapa 15 · Bruxo e Bardo', cols: 14, rows: 10, luz: 'dia',
    desc: 'Patronos, invocações, pactos e os colégios de Bardo.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Arquifada', x: 1, z: 1, f: [1, 0], cfg: { cls: 'bruxo', sub: 'arquifada', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Arquifada' } },
      { id: 'goblin', n: 'Goblin A', x: 2, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Corruptor', x: 1, z: 2, f: [1, 0], cfg: { cls: 'bruxo', sub: 'corruptor', race: 'humano', sr: 'padrao', lvl: 5, ch: { inv: ['explosao-agonizante','explosao-repulsiva'] }, nome: 'Corruptor' } },
      { id: 'goblin', n: 'Goblin B', x: 2, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Celestial', x: 1, z: 3, f: [1, 0], cfg: { cls: 'bruxo', sub: 'celestial', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Celestial' } },
      { id: 'goblin', n: 'Goblin C', x: 2, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Hexblade', x: 1, z: 4, f: [1, 0], cfg: { cls: 'bruxo', sub: 'lamina', race: 'humano', sr: 'padrao', lvl: 5, ch: { pacto: ['lamina'], inv: ['golpe-mistico','lamina-sedenta'] }, nome: 'Hexblade' } },
      { id: 'goblin', n: 'Goblin D', x: 2, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Abissal', x: 1, z: 5, f: [1, 0], cfg: { cls: 'bruxo', sub: 'insondavel', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Abissal' } },
      { id: 'goblin', n: 'Goblin E', x: 2, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Gênio', x: 1, z: 6, f: [1, 0], cfg: { cls: 'bruxo', sub: 'genio', race: 'humano', sr: 'padrao', lvl: 5, ch: { genio: ['marid'], inv: ['garra-hadar', 'lanca-letargia', 'mente-mistica'] }, nome: 'Gênio' } },
      { id: 'goblin', n: 'Goblin F', x: 2, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Imortal', x: 1, z: 7, f: [1, 0], cfg: { cls: 'bruxo', sub: 'imortal', race: 'humano', sr: 'padrao', lvl: 5, ch: { pacto: ['talisma'] }, nome: 'Imortal' } },
      { id: 'zarek', n: 'Saber', x: 6, z: 1, f: [1, 0], cfg: { cls: 'bardo', sub: 'conhecimento', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Saber' } },
      { id: 'goblin', n: 'Goblin G', x: 7, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Bravura', x: 6, z: 2, f: [1, 0], cfg: { cls: 'bardo', sub: 'bravura', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Bravura' } },
      { id: 'goblin', n: 'Goblin H', x: 7, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Glamour', x: 6, z: 3, f: [1, 0], cfg: { cls: 'bardo', sub: 'glamour', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Glamour' } },
      { id: 'goblin', n: 'Goblin I', x: 7, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Espadas', x: 6, z: 4, f: [1, 0], cfg: { cls: 'bardo', sub: 'espadas', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Espadas' } },
      { id: 'goblin', n: 'Goblin J', x: 7, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Sussurros', x: 6, z: 5, f: [1, 0], cfg: { cls: 'bardo', sub: 'sussurros', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Sussurros' } },
      { id: 'goblin', n: 'Goblin K', x: 7, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Eloquência', x: 6, z: 6, f: [1, 0], cfg: { cls: 'bardo', sub: 'eloquencia', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Eloquência' } },
      { id: 'goblin', n: 'Goblin L', x: 7, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Criação', x: 6, z: 7, f: [1, 0], cfg: { cls: 'bardo', sub: 'criacao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Criação' } },
      { id: 'zumbi', n: 'Zumbi', x: 11, z: 5, f: [0, 1] }],
    testes: [
      'Corruptor: a Rajada Mística soma Carisma e, no acerto, pergunta se empurra (dá para pôr Sempre ou Nunca na ficha, em "No seu ataque"). Gênio: a rajada puxa 3 m e deixa o alvo mais lento uma vez por turno; o dano extra dele é de frio (marid).',
      'Hexblade: ataca com Carisma. Amaldiçoe um goblin (1 minuto): +3 em todo dano, crítico com 19, e cura quando ele morrer, seja quem for que o mate. No acerto, o Golpe Místico pergunta se gasta o espaço e se derruba.',
      'Arquifada: Presença Feérica num cubo de 3 m que sai dela, com medo ou encanto à escolha (pega aliados também). Celestial: Luz Curativa pergunta quantos dados gastar.',
      'Abissal: o Tentáculo surge a até 18 m e fica 1 minuto; nos próximos turnos, a ação bônus o move 9 m e ele ataca de novo sem gastar uso (a mão azulada é um marcador provisório).',
      'Imortal: o Zumbi que mira nele passa antes em Sabedoria ou escolhe outro alvo; se passar, ou se ele atacar o Zumbi, isso não vale mais. O talismã soma 1d4 num teste de atributo que ia falhar.',
      'Bardos: dê Inspiração a um aliado; quando ele errar por pouco num ataque, teste ou salvaguarda, o jogo pergunta se soma o dado. Bravura: o dado também entra no dano de arma ou na CA. Criação: no ataque, a nota estoura em volta do alvo; na salvaguarda, dá PV temporários.',
      'Saber: Palavras Cortantes tira o dado do ataque ou do dano. Glamour: o Manto dá PV temporários e um passo com a reação. Espadas: ao Atacar, +3 m, e o acerto pergunta o floreio. Eloquência: Palavras Perturbadoras até o seu próximo turno.']
  },
  etapa15b: {
    id: 'etapa15b', nome: 'Etapa 15 · Bruxo (2ª parte)', cols: 12, rows: 10, luz: 'penumbra', prep: true, prepC: [2, 2],
    desc: 'Pacto da Corrente, o Recipiente do Gênio e as invocações de combate que faltavam.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Corrente', x: 1, z: 1, f: [1, 0], cfg: { cls: 'bruxo', sub: 'corruptor', race: 'humano', sr: 'padrao', lvl: 5, ch: { pacto: ['corrente'], inv: ['investidura-corrente','dadiva-eternos','visao-diabo'] }, nome: 'Corrente' } },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Sombras', x: 1, z: 3, f: [1, 0], cfg: { cls: 'bruxo', sub: 'arquifada', race: 'humano', sr: 'padrao', lvl: 5, ch: { inv: ['um-sombras','manto-moscas','visao-mistica'] }, nome: 'Sombras' } },
      { id: 'goblin', n: 'Goblin B', x: 2, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 2, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Maldições', x: 1, z: 6, f: [1, 0], cfg: { cls: 'bruxo', sub: 'corruptor', race: 'humano', sr: 'padrao', lvl: 5, ch: { inv: ['sinal-agouro','maldicao-enlouquecedora','vigor-infernal'] }, nome: 'Maldições' } },
      { id: 'goblin', n: 'Goblin D', x: 5, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin E', x: 6, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Ladrão', x: 1, z: 8, f: [1, 0], cfg: { cls: 'bruxo', sub: 'arquifada', race: 'humano', sr: 'padrao', lvl: 5, ch: { inv: ['ladrao-destinos','atolar-mente','visoes-nebulosas'] }, nome: 'Ladrão' } },
      { id: 'zarek', n: 'Artífice', x: 4, z: 8, f: [1, 0], cfg: { cls: 'artifice', sub: 'ferreiro', race: 'humano', sr: 'padrao', lvl: 5, ch: { infusao: ['servo-homunculo', 'arma-aprimorada'] }, nome: 'Artífice' } },
      { id: 'goblin', n: 'Goblin F', x: 6, z: 8, f: [0, 1] },
      { id: 'goblin', n: 'Goblin G', x: 7, z: 8, f: [0, 1] },
      { id: 'zarek', n: 'Levistus', x: 7, z: 1, f: [1, 0], cfg: { cls: 'bruxo', sub: 'corruptor', race: 'humano', sr: 'padrao', lvl: 5, ch: { inv: ['tumba-levistus','armadura-sombras','visao-diabo'] }, nome: 'Levistus' } },
      { id: 'goblin', n: 'Goblin H', x: 8, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Talismã', x: 7, z: 3, f: [1, 0], cfg: { cls: 'bruxo', sub: 'celestial', race: 'humano', sr: 'padrao', lvl: 5, ch: { pacto: ['talisma'], inv: ['repreensao-talisma','armadura-sombras','visao-diabo'] }, nome: 'Talismã' } },
      { id: 'goblin', n: 'Goblin I', x: 8, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Gênio', x: 7, z: 5, f: [1, 0], cfg: { cls: 'bruxo', sub: 'genio', race: 'humano', sr: 'padrao', lvl: 5, ch: { genio: ['djinni'], inv: ['armadura-sombras','visao-diabo','mascara-faces'] }, nome: 'Gênio' } },
      { id: 'goblin', n: 'Goblin J', x: 9, z: 5, f: [0, 1] }],
    testes: [
      'Corrente: na tela de preparação, chame o familiar (diabrete, pseudodragão, quasit, sprite ou uma fera) e escolha voo ou natação. No turno do bruxo, "Familiar: ..." ataca no lugar do ataque dele (reação do familiar) e "Ordenar: ..." usa a ação bônus. Quando o familiar sofre dano, o jogo pergunta se protege. Com o familiar a até 30 m, os dados de cura no bruxo saem no máximo.',
      'No turno do familiar: Invisibilidade (diabrete, quasit, sprite) e Susto (quasit, uma vez por dia).',
      'Sombras: a luz do mapa é penumbra; Um com as Sombras deixa invisível até andar ou usar a ação ou a reação. Manto de Moscas fere quem começa o turno ao lado. Detectar Magia sai à vontade.',
      'Maldições: Sinal de Mau Agouro (Rogar Maldição uma vez), Maldição Enlouquecedora no amaldiçoado, Vitalidade Falsa à vontade. Ladrão: Perdição e Lentidão uma vez cada por descanso longo; Imagem Silenciosa à vontade.',
      'Artífice (Ferreiro de Batalha com o Servo Homúnculo): o homúnculo começa ao lado e só esquiva sem ordem. Na vez do artífice, "Comandar: Golpe de Força" (ação bônus); magia de toque pode ser entregue por ele (até 36 m). Em área com Destreza, ele leva metade ou nada (Evasão).',
      'Levistus: ao sofrer dano, o jogo oferece a Tumba de Levistus. Talismã: ao ser acertado, oferece a Repreensão (dano e empurrão). Gênio: entre no recipiente (ação) e saia com a ação bônus.']
  },
  etapa16a: {
    id: 'etapa16a', nome: 'Etapa 16 · Druida e Artífice', cols: 14, rows: 10, luz: 'dia',
    desc: 'Forma Selvagem, círculos de Druida e especialidades de Artífice.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Terra', x: 1, z: 1, f: [1, 0], cfg: { cls: 'druida', sub: 'terra', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Terra' } },
      { id: 'goblin', n: 'Goblin A', x: 4, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Lua', x: 1, z: 2, f: [1, 0], cfg: { cls: 'druida', sub: 'lua', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Lua' } },
      { id: 'goblin', n: 'Goblin B', x: 4, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Sonhos', x: 1, z: 3, f: [1, 0], cfg: { cls: 'druida', sub: 'sonhos', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Sonhos' } },
      { id: 'goblin', n: 'Goblin C', x: 4, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Pastor', x: 1, z: 4, f: [1, 0], cfg: { cls: 'druida', sub: 'pastor', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Pastor' } },
      { id: 'goblin', n: 'Goblin D', x: 4, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Esporos', x: 1, z: 5, f: [1, 0], cfg: { cls: 'druida', sub: 'esporos', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Esporos' } },
      { id: 'goblin', n: 'Goblin E', x: 4, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Estrelas', x: 1, z: 6, f: [1, 0], cfg: { cls: 'druida', sub: 'estrelas', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Estrelas' } },
      { id: 'goblin', n: 'Goblin F', x: 4, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Fogo', x: 7, z: 1, f: [1, 0], cfg: { cls: 'druida', sub: 'fogoselvagem', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Fogo' } },
      { id: 'goblin', n: 'Goblin G', x: 10, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Alquimista', x: 7, z: 2, f: [1, 0], cfg: { cls: 'artifice', sub: 'alquimista', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Alquimista' } },
      { id: 'goblin', n: 'Goblin H', x: 10, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Armeiro', x: 7, z: 3, f: [1, 0], cfg: { cls: 'artifice', sub: 'armeiro', race: 'humano', sr: 'padrao', lvl: 5, ch: { modelo3: ['guardiao'] }, nome: 'Armeiro' } },
      { id: 'zarek', n: 'Infiltrador', x: 7, z: 8, f: [1, 0], cfg: { cls: 'artifice', sub: 'armeiro', race: 'humano', sr: 'padrao', lvl: 5, ch: { modelo3: ['infiltrador'], infusao: ['defesa-aprimorada'] }, nome: 'Infiltrador' } },
      { id: 'goblin', n: 'Goblin I', x: 10, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Artilheiro', x: 7, z: 4, f: [1, 0], cfg: { cls: 'artifice', sub: 'artilheiro', race: 'humano', sr: 'padrao', lvl: 5, ch: { infusao: ['disparo-repetidor'] }, nome: 'Artilheiro' } },
      { id: 'goblin', n: 'Goblin J', x: 10, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Focado', x: 7, z: 7, f: [1, 0], cfg: { cls: 'artifice', sub: 'alquimista', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Focado', ch: { infusao: ['foco-aprimorado', 'afiador-mente'] } } },
      { id: 'zarek', n: 'Ferreiro', x: 7, z: 5, f: [1, 0], cfg: { cls: 'artifice', sub: 'ferreiro', race: 'humano', sr: 'padrao', lvl: 5, ch: { infusao: ['arma-aprimorada'] }, nome: 'Ferreiro' } },
      { id: 'goblin', n: 'Goblin K', x: 10, z: 5, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 11, z: 7, f: [0, 1] }],
    testes: [
      'Forma Selvagem abre a lista de feras permitidas no nível (Terra: até ND 1/2, com a ação; Lua: até ND 1, com a ação bônus, e cura na forma gastando espaços). Ao cair, o excesso de dano passa para a druida, e a concentração é testada.',
      'Pastor: o espírito totêmico surge a até 18 m com uma aura de 9 m e pode ser movido: urso (PV temporários e Força), falcão (sua reação dá vantagem a um ataque) e unicórnio (cura a mais nas suas magias de cura).',
      'Estrelas: o Arqueiro atira ao assumir a forma e com a ação bônus; o Cálice cura a mais; o Dragão segura a concentração. O Raio Guia sai de graça 3 vezes (Mapa Estelar).',
      'Esporos: o Halo pega quem chega ou começa o turno a 3 m; o Corpo Simbiótico acaba com os PV temporários. Sonhos: escolha quantos dados do Bálsamo gastar.',
      'Fogo: escolha onde o espírito surge (quem está a 3 m se queima) e use o Teleporte Flamejante com a ação bônus.',
      'Alquimista: um elixir sorteado por dia e outros por espaço de magia; quem está de pé bebe na própria vez (entregue com a interação livre). Artilheiro: monte um canhão, ande com ele 4,5 m e dispare com a ação bônus.',
      'Armeiro: a Manopla atrapalha quem apanha; Infiltrador: Lançador de Raios. Ferreiro: ataca com Inteligência, e o Defensor de Aço desvia ataques, repara e obedece à ação bônus.',
      'A luz colorida do totem e do canhão é um marcador provisório.']
  },
  etapa17a: {
    id: 'etapa17a', nome: 'Etapa 17 · Raças', cols: 14, rows: 10, luz: 'dia',
    desc: 'Traços de raça que valem no combate.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Halfling', x: 1, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'halfling', sr: 'robusto', lvl: 5, nome: 'Halfling' } },
      { id: 'goblin', n: 'Goblin A', x: 2, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Anão', x: 1, z: 2, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'anao', sr: 'colina', lvl: 5, nome: 'Anão' } },
      { id: 'goblin', n: 'Goblin B', x: 2, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Orc', x: 1, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'orc', lvl: 5, nome: 'Orc' } },
      { id: 'goblin', n: 'Goblin C', x: 2, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Golias', x: 1, z: 4, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'golias', lvl: 5, nome: 'Golias' } },
      { id: 'goblin', n: 'Goblin D', x: 2, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Kobold', x: 1, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'kobold', lvl: 5, nome: 'Kobold' } },
      { id: 'goblin', n: 'Goblin E', x: 2, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Lagarto', x: 1, z: 6, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'lagarto', lvl: 5, nome: 'Lagarto' } },
      { id: 'goblin', n: 'Goblin F', x: 2, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Firbolg', x: 6, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'firbolg', lvl: 5, nome: 'Firbolg' } },
      { id: 'goblin', n: 'Goblin G', x: 7, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Eladrin', x: 6, z: 2, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'elfo', sr: 'eladrin', lvl: 5, nome: 'Eladrin' } },
      { id: 'goblin', n: 'Goblin H', x: 7, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Aasimar', x: 6, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'aasimar', sr: 'protetor', lvl: 5, nome: 'Aasimar' } },
      { id: 'goblin', n: 'Goblin I', x: 7, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Aarakocra', x: 6, z: 4, f: [1, 0], cfg: { cls: 'ladino', sub: 'ladrao', race: 'aarakocra', lvl: 5, nome: 'Aarakocra' } },
      { id: 'goblin', n: 'Goblin J', x: 7, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Gnomo', x: 6, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'gnomo', sr: 'floresta', lvl: 5, nome: 'Gnomo' } },
      { id: 'goblin', n: 'Goblin K', x: 7, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Bugbear', x: 6, z: 6, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'bugbear', lvl: 5, nome: 'Bugbear' } },
      { id: 'goblin', n: 'Goblin L', x: 7, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Flagelo', x: 9, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'aasimar', sr: 'flagelo', lvl: 5, nome: 'Flagelo' } },
      { id: 'zarek', n: 'Caído', x: 9, z: 2, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'aasimar', sr: 'caido', lvl: 5, nome: 'Caído' } },
      { id: 'zarek', n: 'Duende', x: 9, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'goblin', lvl: 5, nome: 'Duende' } },
      { id: 'zarek', n: 'Renascido', x: 9, z: 4, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'reborn', lvl: 5, nome: 'Renascido' } },
      { id: 'zarek', n: 'Githzerai', x: 9, z: 6, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'gith', sr: 'githzerai', lvl: 5, nome: 'Githzerai' } },
      { id: 'zarek', n: 'Duergar', x: 9, z: 7, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'anao', sr: 'duergar', lvl: 5, nome: 'Duergar' } },
      { id: 'zumbi', n: 'Zumbi', x: 11, z: 5, f: [0, 1] }],
    testes: [
      'Aasimar: Alma Radiante dá asas por 1 minuto; Flagelo queima quem está perto no fim do turno dele; Caído amedronta quem o vê a 3 m. Uma vez por turno, o golpe ou a magia causa +5. Mãos Curativas pergunta quem curar.',
      'Eladrin: o Passo Feérico pergunta a estação no primeiro uso do dia, e cada uma tem um efeito (a primavera leva um aliado no seu lugar).',
      'Orc: Agressivo anda só para mais perto de um inimigo. Golias: a Resistência da Pedra vale contra qualquer dano. Firbolg: o Passo Oculto acaba se ele atacar.',
      'Duende: a Fúria dos Pequenos pergunta ao ferir alguém maior. Kobold: os aliados têm vantagem contra quem está a 3 m dele. Renascido soma 1d6 num teste que falharia.',
      'Duergar: à noite (Opções → Luz), aumenta a si mesmo ou fica invisível, uma vez cada; à luz do sol, a magia da raça não funciona.',
      'Halfling rola de novo o 1. Lagarto: as Mandíbulas Famintas só gastam o uso se acertarem.']
  },
  etapa17b: {
    id: 'etapa17b', nome: 'Etapa 17 · Talentos', cols: 14, rows: 10, luz: 'dia',
    desc: 'Talentos de combate.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Atirador', x: 1, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'atirador' } }, nome: 'Atirador' } },
      { id: 'goblin', n: 'Goblin A', x: 2, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Armas', x: 1, z: 2, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'grandes-armas' } }, nome: 'Armas', itens: [{ n: 'Cota de malha' }, { n: 'Machado grande' }] } },
      { id: 'goblin', n: 'Goblin B', x: 2, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Sentinela', x: 1, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'sentinela' } }, nome: 'Sentinela' } },
      { id: 'goblin', n: 'Goblin C', x: 2, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Haste', x: 1, z: 4, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'armas-haste' } }, nome: 'Haste', itens: [{ n: 'Cota de malha' }, { n: 'Glaive' }] } },
      { id: 'goblin', n: 'Goblin D', x: 2, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Escudo', x: 1, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'mestre-escudo' } }, nome: 'Escudo' } },
      { id: 'goblin', n: 'Goblin E', x: 2, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Sortudo', x: 1, z: 6, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'sortudo' } }, nome: 'Sortudo' } },
      { id: 'goblin', n: 'Goblin F', x: 2, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Selvagem', x: 6, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'atacante-selvagem' } }, nome: 'Selvagem' } },
      { id: 'goblin', n: 'Goblin G', x: 7, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Pesada', x: 6, z: 2, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'mestre-pesada' } }, nome: 'Pesada' } },
      { id: 'goblin', n: 'Goblin H', x: 7, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Guerra', x: 6, z: 3, f: [1, 0], cfg: { cls: 'clerigo', sub: 'vida', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'conjurador-guerra' } }, nome: 'Guerra' } },
      { id: 'goblin', n: 'Goblin I', x: 7, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Líder', x: 6, z: 4, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'lider-inspirador' } }, nome: 'Líder' } },
      { id: 'goblin', n: 'Goblin J', x: 7, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Curador', x: 6, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'curandeiro' } }, nome: 'Curador', itens: [{ n: 'Cota de malha' }, { n: 'Espada longa' }, { n: 'Kit de curandeiro', q: 10 }] } },
      { id: 'goblin', n: 'Goblin K', x: 7, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Móvel', x: 6, z: 6, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'movel' } }, nome: 'Móvel' } },
      { id: 'goblin', n: 'Goblin L', x: 7, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Perfura', x: 9, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'perfurador' } }, nome: 'Perfura' } },
      { id: 'goblin', n: 'Goblin M', x: 10, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Esmaga', x: 9, z: 2, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'esmagador' } }, nome: 'Esmaga' } },
      { id: 'goblin', n: 'Goblin N', x: 10, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Retalha', x: 9, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'retalhador' } }, nome: 'Retalha' } },
      { id: 'goblin', n: 'Goblin O', x: 10, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Brigão', x: 9, z: 4, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'brigao' } }, nome: 'Brigão' } },
      { id: 'goblin', n: 'Goblin P', x: 10, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Investe', x: 9, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'investida' } }, nome: 'Investe' } },
      { id: 'goblin', n: 'Goblin Q', x: 10, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Matamago', x: 9, z: 7, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'matador-magos' } }, nome: 'Matamago' } },
      { id: 'goblin', n: 'Goblin R', x: 10, z: 7, f: [0, 1] },
      { id: 'zarek', n: 'Chance', x: 4, z: 8, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'halfling', sr: 'robusto', lvl: 5, asi: { 4: { t: 'feat', f: 'segunda-chance' } }, nome: 'Chance' } },
      { id: 'goblin', n: 'Goblin S', x: 5, z: 8, f: [0, 1] },
      { id: 'zarek', n: 'Sumido', x: 7, z: 8, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'gnomo', sr: 'floresta', lvl: 5, asi: { 4: { t: 'feat', f: 'sumir' } }, nome: 'Sumido' } },
      { id: 'goblin', n: 'Goblin T', x: 8, z: 8, f: [0, 1] },
      { id: 'zarek', n: 'Rugido', x: 10, z: 8, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'draconato', sr: 'vermelho', lvl: 5, asi: { 4: { t: 'feat', f: 'medo-draconico' } }, nome: 'Rugido' } },
      { id: 'goblin', n: 'Goblin U', x: 11, z: 8, f: [0, 1] },
      { id: 'zarek', n: 'Infernal', x: 4, z: 9, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'tiferino', sr: 'asmodeus', lvl: 5, asi: { 4: { t: 'feat', f: 'constituicao-infernal' } }, nome: 'Infernal' } },
      { id: 'goblin', n: 'Goblin V', x: 5, z: 9, f: [0, 1] },
      { id: 'zarek', n: 'Escamas', x: 7, z: 9, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'draconato', sr: 'prata', lvl: 5, asi: { 4: { t: 'feat', f: 'pele-draconica' } }, nome: 'Escamas' } },
      { id: 'goblin', n: 'Goblin W', x: 8, z: 9, f: [0, 1] },
      { id: 'zarek', n: 'Atarracado', x: 10, z: 9, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'anao', sr: 'colina', lvl: 5, asi: { 4: { t: 'feat', f: 'agilidade-atarracada' } }, nome: 'Atarracado' } },
      { id: 'goblin', n: 'Goblin X', x: 11, z: 9, f: [0, 1] },
      { id: 'zarek', n: 'Sorte', x: 1, z: 0, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'halfling', sr: 'pesleves', lvl: 5, asi: { 4: { t: 'feat', f: 'sorte-abundante' } }, nome: 'Sorte' } },
      { id: 'zarek', n: 'Anão', x: 3, z: 0, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'anao', sr: 'montanha', lvl: 5, asi: { 4: { t: 'feat', f: 'fortitude-ana' } }, nome: 'Anão' } },
      { id: 'zarek', n: 'Flégetos', x: 5, z: 0, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'tiferino', sr: 'mefisto', lvl: 5, asi: { 4: { t: 'feat', f: 'chamas-flegetos' } }, nome: 'Flégetos' } },
      { id: 'zarek', n: 'Fúria', x: 7, z: 0, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'meioorc', lvl: 5, asi: { 4: { t: 'feat', f: 'furia-orc' } }, nome: 'Fúria' } },
      { id: 'zarek', n: 'Feérico', x: 9, z: 0, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'elfo', sr: 'alto', lvl: 5, asi: { 4: { t: 'feat', f: 'teleporte-feerico' } }, nome: 'Feérico' } },
      { id: 'goblin', n: 'Goblin Y', x: 8, z: 0, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 13, z: 9, f: [0, 1] }],
    testes: [
      'Golpe pesado (Atirador, com arma à distância; Armas, com o machado grande). Sortudo pergunta quando o golpe erraria, e também quando um ataque o acertaria.',
      'Sentinela: quem está ao lado e ataca outro leva um golpe, acerte ou erre; Desengajar não livra ninguém da oportunidade dela.',
      'Haste: quem entra no alcance da glaive leva um ataque de oportunidade; depois da ação de Atacar, golpe com o cabo. Guerra (clériga) pode conjurar no lugar do ataque de oportunidade.',
      'Escudo: depois da ação de Atacar, empurra ou derruba com a ação bônus; passando em Destreza contra uma magia que cortaria o dano pela metade, não sofre nada.',
      'Curador gasta o kit de curandeiro para tratar ferimentos. Rugido usa o Medo Dracônico no lugar do Sopro (gasta o mesmo uso). Líder começa dando PV temporários a todos.']
  },
  etapa17c: {
    id: 'etapa17c', nome: 'Etapa 17 · Raças (2ª)', cols: 14, rows: 11, luz: 'dia',
    desc: 'Sopro, magias da raça e traços.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Vermelho', x: 2, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'draconato', sr: 'vermelho', lvl: 5, nome: 'Vermelho' } },
      { id: 'goblin', n: 'Goblin A', x: 5, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Negro', x: 2, z: 2, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'draconato', sr: 'negro', lvl: 5, nome: 'Negro' } },
      { id: 'goblin', n: 'Goblin B', x: 5, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Meio-Orc', x: 2, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'meioorc', lvl: 5, nome: 'Meio-Orc' } },
      { id: 'goblin', n: 'Goblin C', x: 5, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Diabo', x: 2, z: 4, f: [1, 0], cfg: { cls: 'ladino', sub: 'ladrao', race: 'tiferino', sr: 'asmodeus', lvl: 5, nome: 'Diabo' } },
      { id: 'goblin', n: 'Goblin D', x: 5, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Drow', x: 2, z: 5, f: [1, 0], cfg: { cls: 'ladino', sub: 'ladrao', race: 'elfo', sr: 'drow', lvl: 5, nome: 'Drow' } },
      { id: 'goblin', n: 'Goblin E', x: 5, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Hobgoblin', x: 2, z: 6, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'hobgoblin', lvl: 5, nome: 'Hobgoblin' } },
      { id: 'goblin', n: 'Goblin F', x: 5, z: 6, f: [0, 1] },
      { id: 'zarek', n: 'Lebre', x: 2, z: 7, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'leporino', lvl: 5, nome: 'Lebre' } },
      { id: 'goblin', n: 'Goblin G', x: 5, z: 7, f: [0, 1] },
      { id: 'zarek', n: 'Casco', x: 2, z: 8, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'tartaruga', lvl: 5, nome: 'Casco' } },
      { id: 'goblin', n: 'Goblin H', x: 5, z: 8, f: [0, 1] },
      { id: 'zarek', n: 'Corvo', x: 1, z: 9, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'elfo', sr: 'shadarkai', lvl: 5, nome: 'Corvo' } },
      { id: 'zarek', n: 'Gata', x: 3, z: 9, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'tabaxi', lvl: 5, nome: 'Gata' } },
      { id: 'zarek', n: 'Braços', x: 5, z: 9, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'bugbear', lvl: 5, nome: 'Braços' } },
      { id: 'zarek', n: 'Kobold', x: 7, z: 9, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'kobold', lvl: 5, nome: 'Kobold' } },
      { id: 'zarek', n: 'Vampiro', x: 9, z: 9, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'dhampir', lvl: 5, nome: 'Vampiro' } },
      { id: 'zarek', n: 'Aranha', x: 1, z: 10, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'elfo', sr: 'drow', lvl: 5, asi: { 4: { t: 'feat', f: 'alta-magia-drow' } }, nome: 'Aranha' } },
      { id: 'zarek', n: 'Bosque', x: 3, z: 10, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'elfo', sr: 'floresta', lvl: 5, asi: { 4: { t: 'feat', f: 'magia-elfo-floresta' } }, nome: 'Bosque' } },
      { id: 'zarek', n: 'Pequeno', x: 8, z: 2, f: [1, 0], cfg: { cls: 'ladino', sub: 'ladrao', race: 'halfling', sr: 'pesleves', lvl: 5, nome: 'Pequeno' } },
      { id: 'zarek', n: 'Pedra', x: 8, z: 4, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'genasi', sr: 'terra', lvl: 5, nome: 'Pedra' } },
      { id: 'zarek', n: 'Peixe', x: 8, z: 6, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'locathah', lvl: 5, nome: 'Peixe' } },
      { id: 'zumbi', n: 'Zumbi', x: 11, z: 5, f: [0, 1] }],
    testes: [
      'Draconato: Sopro (cone ou linha). Tiefling e Drow: magia da raça uma vez, sem espaço. Meio-orc não cai na primeira vez.',
      'Hobgoblin e Leporino corrigem salvaguarda que falharia. Tartaruga se recolhe na carapaça.',
      'Tartaruga na carapaça: +4 de CA, caída, sem reações; só dá para sair, com a ação bônus. Dhampiro: ao morder, escolhe entre curar e somar o dano ao próximo ataque ou teste.',
      'Pequeno (halfling) passa por dentro de quem é maior e se esconde atrás dele. Pedra ignora o Tremor de Terra. Peixe resiste melhor a veneno e paralisia.']
  },
  etapa17d: {
    id: 'etapa17d', nome: 'Etapa 17 · Talentos (2ª)', cols: 14, rows: 9, luz: 'dia',
    desc: 'Mais talentos de combate.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Agarra', x: 1, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', asi: { 4: { t: 'feat', f: 'agarrador' } }, itens: [{ n: 'Cota de malha' }, { n: 'Espada longa' }], lvl: 5, nome: 'Agarra' } },
      { id: 'goblin', n: 'Goblin A', x: 2, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Alerta', x: 1, z: 2, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', asi: { 4: { t: 'feat', f: 'alerta' } }, lvl: 5, nome: 'Alerta' } },
      { id: 'goblin', n: 'Goblin B', x: 2, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Duas', x: 1, z: 3, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', asi: { 4: { t: 'feat', f: 'duas-armas' } }, itens: [{ n: 'Cota de malha' }, { n: 'Espada longa' }, { n: 'Machado de batalha' }], lvl: 5, nome: 'Duas' } },
      { id: 'goblin', n: 'Goblin C', x: 2, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Besteiro', x: 1, z: 4, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', asi: { 4: { t: 'feat', f: 'besteiro' } }, itens: [{ n: 'Cota de malha' }, { n: 'Espada curta' }, { n: 'Besta de mão' }, { n: 'Besta pesada' }], lvl: 5, nome: 'Besteiro' } },
      { id: 'goblin', n: 'Goblin D', x: 2, z: 4, f: [0, 1] },
      { id: 'zarek', n: 'Vigor', x: 1, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', asi: { 4: { t: 'feat', f: 'duravel' } }, lvl: 5, nome: 'Vigor' } },
      { id: 'goblin', n: 'Goblin E', x: 2, z: 5, f: [0, 1] },
      { id: 'zarek', n: 'Malha', x: 1, z: 6, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'cacador', race: 'elfo', sr: 'floresta', asi: { 4: { t: 'feat', f: 'mestre-media' } }, lvl: 5, nome: 'Malha' } },
      { id: 'zarek', n: 'Espreita', x: 7, z: 1, f: [1, 0], cfg: { cls: 'ladino', sub: 'ladrao', race: 'humano', sr: 'padrao', asi: { 4: { t: 'feat', f: 'furtivo' } }, lvl: 5, nome: 'Espreita' } },
      { id: 'goblin', n: 'Goblin F', x: 10, z: 1, f: [0, 1] },
      { id: 'zarek', n: 'Mira', x: 7, z: 2, f: [1, 0], cfg: { cls: 'feiticeiro', sub: 'draconica', race: 'humano', sr: 'padrao', asi: { 4: { t: 'feat', f: 'atirador-magias' } }, lvl: 5, nome: 'Mira' } },
      { id: 'goblin', n: 'Goblin G', x: 10, z: 2, f: [0, 1] },
      { id: 'zarek', n: 'Mente', x: 7, z: 3, f: [1, 0], cfg: { cls: 'mago', sub: 'evocacao', race: 'humano', sr: 'padrao', asi: { 4: { t: 'feat', f: 'telecinetico' } }, lvl: 5, nome: 'Mente' } },
      { id: 'goblin', n: 'Goblin H', x: 10, z: 3, f: [0, 1] },
      { id: 'zarek', n: 'Atleta', x: 7, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', asi: { 4: { t: 'feat', f: 'atleta' } }, lvl: 5, nome: 'Atleta' } },
      { id: 'goblin', n: 'Goblin I', x: 10, z: 5, f: [0, 1] },
      { id: 'zumbi', n: 'Zumbi', x: 12, z: 7, f: [0, 1] }],
    testes: [
      'Agarra tem vantagem contra quem agarra e pode imobilizar (os dois ficam impedidos). Alerta: quem ataca escondido não ganha vantagem.',
      'Duas ataca com a outra mão mesmo sem armas leves e tem +1 de CA com uma arma em cada mão. Besteiro não recarrega e, depois da ação de Atacar com uma mão, atira com a besta de mão.',
      'Espreita se esconde no escuro mesmo de quem enxerga no escuro (ponha a luz em Noite) e, errando à distância, continua escondida. Mira dobra o alcance das magias de ataque. Mente empurra ou puxa com a ação bônus.']
  },
  etapa17e: {
    id: 'etapa17e', nome: 'Etapa 17 · Talentos (3ª)', cols: 14, rows: 9, luz: 'dia',
    desc: 'Talentos que dão manobra, estilo, metamagia, invocação ou magia; Cozinheiro e Envenenador.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'zarek', n: 'Marcial', x: 1, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'adepto-marcial' } }, nome: 'Marcial', fem: 1, ch: { manobra: ['ataque-derrubar', 'aparar'] } } },
      { id: 'zarek', n: 'Lutador', x: 1, z: 2, f: [1, 0], cfg: { cls: 'barbaro', sub: 'berserker', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'iniciado-luta' } }, nome: 'Lutador', ch: { estg: ['defesa'] }, itens: [{ n: 'Camisão de malha' }, { n: 'Machado grande' }] } },
      { id: 'zarek', n: 'Arcana', x: 1, z: 3, f: [1, 0], cfg: { cls: 'mago', sub: 'evocacao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'adepto-metamagia' } }, nome: 'Arcana', ch: { meta: ['sutil', 'acelerada'] } } },
      { id: 'zarek', n: 'Mística', x: 1, z: 4, f: [1, 0], cfg: { cls: 'mago', sub: 'abjuracao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'adepto-mistico' } }, nome: 'Mística', ch: { inv: ['armadura-sombras'] } } },
      { id: 'zarek', n: 'Fada', x: 1, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'toque-feerico' } }, nome: 'Fada', fem: 1, ch: { feericaM: ['bane'] } } },
      { id: 'zarek', n: 'Sombra', x: 1, z: 6, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'toque-sombrio' } }, nome: 'Sombra', fem: 1, ch: { sombriaM: ['false-life'] } } },
      { id: 'zarek', n: 'Aprendiz', x: 7, z: 1, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'iniciado-magia' } }, nome: 'Aprendiz', ch: { iniC: ['mago'], iniT_mago: ['fire-bolt', 'mage-hand'], iniM_mago: ['shield'] } } },
      { id: 'zarek', n: 'Inventora', x: 7, z: 3, f: [1, 0], cfg: { cls: 'ladino', sub: 'ladrao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'iniciado-artifice' } }, nome: 'Inventora', ch: { artT: ['fire-bolt'], artM: ['cure-wounds'] } } },
      { id: 'zarek', n: 'Cozinheira', x: 7, z: 5, f: [1, 0], cfg: { cls: 'clerigo', sub: 'vida', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'cozinheiro' } }, nome: 'Cozinheira', fem: 1 } },
      { id: 'zarek', n: 'Envenenadora', x: 7, z: 6, f: [1, 0], cfg: { cls: 'ladino', sub: 'assassino', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'envenenador' } }, nome: 'Envenenadora', itens: [{ n: 'Couro batido' }, { n: 'Rapieira' }, { n: 'Arco curto' }] } },
      { id: 'goblin', n: 'Goblin A', x: 2, z: 1, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 2, z: 2, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 2, z: 3, f: [0, 1] },
      { id: 'goblin', n: 'Goblin D', x: 9, z: 1, f: [0, 1] },
      { id: 'goblin', n: 'Goblin E', x: 8, z: 6, f: [0, 1] }],
    testes: [
      'Marcial (guerreira campeã): dois golpes de manobra e um dado d6 (Derrubar e Aparar).',
      'Lutador (bárbaro): estilo Defesa pelo talento, +1 de CA com armadura.',
      'Arcana (maga): Magia Sutil e Acelerada com 2 pontos só de metamagia.',
      'Mística (maga): Armadura das Sombras, sempre de Armadura Arcana.',
      'Fada e Sombra: Passo Nebuloso ou Invisibilidade e uma magia de 1º, uma vez cada sem espaço.',
      'Aprendiz e Inventora: truques e uma magia de 1º de outra classe.',
      'Cozinheira: coma um petisco (ação bônus) ou dê a quem está ao lado.',
      'Envenenadora: envenene a rapieira (ação bônus) e ataque.'
    ]
  },
  etapa17f: {
    id: 'etapa17f', nome: 'Etapa 17 · Surpresa (com preparação)', cols: 14, rows: 10, luz: 'dia', prep: true, prepC: [3, 5],
    desc: 'Abre a tela de preparação: no botão Surpresa, o mestre marca quem começa surpreendido. Uma assassina, um bugbear e uma vigia com Alerta contra goblins, em chão liso.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'vesh', n: 'Assassina', x: 4, z: 4, f: [1, 0], cfg: { cls: 'ladino', sub: 'assassino', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Assassina', fem: 1, itens: [{ n: 'Couro batido' }, { n: 'Rapieira' }, { n: 'Arco curto' }] } },
      { id: 'zarek', n: 'Bugbear', x: 4, z: 6, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'bugbear', lvl: 5, nome: 'Bugbear' } },
      { id: 'zarek', n: 'Vigia', x: 3, z: 5, f: [1, 0], cfg: { cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'alerta' } }, nome: 'Vigia', fem: 1 } },
      { id: 'goblin', n: 'Goblin A', x: 7, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 7, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 9, z: 5, f: [0, 1] }],
    testes: [
      'Na preparação, toque em "Surpresa: ninguém". "Todos os inimigos" marca os três goblins; tocar no boneco (ou no nome, na lista) marca e desmarca um só. A Vigia tem Alerta: aparece desligada.',
      'Goblin surpreendido: no primeiro turno dele não anda nem age, e a vez passa sozinha. Antes disso ele não reage: dá para sair do lado dele sem ataque de oportunidade.',
      'Assassina: vantagem contra quem ainda não teve um turno; contra um surpreendido, todo acerto é crítico (os dados do Ataque Furtivo também dobram), de perto ou com o arco.',
      'Bugbear: no primeiro turno dele, o primeiro acerto em quem começou surpreendido soma 2d6 (Ataque Surpresa), mesmo que o alvo já tenha perdido a vez. Uma vez por combate.',
      'Depois que o turno do goblin passa, ele volta a reagir, e o acerto da Assassina nele volta a ser comum.',
      'Emboscada contra o grupo: marque "Todos os heróis". A Vigia não fica surpreendida e joga normalmente.'
    ]
  },
  etapa17g: {
    id: 'etapa17g', nome: 'Etapa 17b · Pendências (com preparação)', cols: 22, rows: 10, luz: 'penumbra', prep: true, prepC: [3, 5],
    desc: 'As cinco decisões de dezembro: drake já ao lado, Um com as Sombras, Vesh com arco e Atirador Aguçado, armadura com espinhos e espinhos camuflados com um aviso só.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    inicio: function (m) { var c = []; for (var x = 8; x <= 9; x++) for (var z = 2; z <= 7; z++) c.push([x, z]); m.espinhos('Goblin C', c, 12) },
    def: [
      { id: 'senna', n: 'Patrulheira', x: 3, z: 3, f: [1, 0], cfg: { cls: 'patrulheiro', sub: 'dragao', race: 'humano', sr: 'padrao', lvl: 5, nome: 'Patrulheira', fem: 1 } },
      { id: 'vesh', n: 'Vesh', x: 3, z: 5, f: [1, 0] },
      { id: 'ilyra', n: 'Sombras', x: 3, z: 7, f: [1, 0], cfg: { cls: 'bruxo', sub: 'arquifada', race: 'humano', sr: 'padrao', lvl: 5, ch: { inv: ['um-sombras', 'manto-moscas', 'visao-mistica'] }, nome: 'Sombras', fem: 1 } },
      { id: 'zarek', n: 'Furioso', x: 5, z: 5, f: [1, 0], cfg: { cls: 'barbaro', sub: 'batalha', race: 'anao', sr: 'montanha', lvl: 5, nome: 'Furioso' } },
      { id: 'goblin', n: 'Goblin A', x: 7, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 11, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 20, z: 4, f: [0, 1] }],
    testes: [
      'Na preparação, toque em "Drake: não invocado" e escolha o elemento: o drake entra numa casa azul ao lado da patrulheira, conta o uso do dia e age logo depois dela. Toque nele no mapa para mudar de lugar. Se cair, ele some, e chamá-lo de novo gasta um espaço de magia.',
      'Sombras: na penumbra, use "Um com as Sombras" e, no turno seguinte, ataque com a Rajada Mística: o primeiro raio sai com vantagem e ela volta a ser vista; o segundo já é comum. Qualquer outra ação acaba com a invisibilidade na hora (por isso Esconder só funciona fora da vista deles).',
      'Vesh: tem arco curto além da rapieira. No Goblin C, a mais de 24 m, o tiro não tem desvantagem, e "Golpe pesado" troca −5 no ataque por +10 no dano. Ela não tem mais o +5 de Alerta na iniciativa.',
      'Furioso: veste a Armadura com espinhos (CA 14 + Destreza até 2; aqui, 15). Em Fúria, o ataque dos espinhos aparece no menu como ação bônus. Agarrar causa 3 de dano, com ou sem Fúria.',
      'Há espinhos camuflados do inimigo nas duas colunas do meio (os goblins sabem deles e dão a volta). Ande um herói até lá: ele faz Percepção. Depois que um herói os percebe (ou se fere neles), os outros não rolam mais.'
    ]
  },
  etapa17h: {
    id: 'etapa17h', nome: 'Etapa 17b · Magias de 3º círculo (2ª parte)', cols: 14, rows: 10, luz: 'dia',
    desc: 'Revivificar, Piscar, Forma Gasosa e Inimigos por Todos os Lados.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 3, z: 5, f: [1, 0], fi: { magias: ['piscar', 'forma-gasosa', 'inimigos-por-todos-os-lados'] } },
      { id: 'pip', n: 'Clérigo', x: 2, z: 3, f: [1, 0] },
      { id: 'zarek', n: 'Guerreiro', x: 2, z: 4, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 8, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 9, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 12, z: 8, f: [0, 1] }],
    testes: [
      'Clérigo: se um herói morrer (três falhas contra a morte), fique a 1,5 m dele e, em até 10 rodadas, use Revivificar e toque no corpo: ele volta com 1 PV, caído. Depois desse tempo, ou de longe, a magia fica apagada no menu.',
      'Maga: conjure Piscar (sem concentração). No fim de cada turno dela, um d20: 11 ou mais, ela some (fica meio transparente e nada a alcança) e, no começo do turno seguinte, você escolhe onde ela reaparece, numa casa à vista até 3 m de onde sumiu. Continua mesmo se ela cair, e dá para encerrar com a ação.',
      'Maga: Forma Gasosa no Guerreiro (toque). Ele voa 3 m, entra no espaço de outra criatura e pode ficar lá, não ataca, não conjura nem mexe em objetos, resiste a dano que não seja mágico e tem vantagem nas salvaguardas de Força, Destreza e Constituição. Acaba se ele cair a 0 PV ou quando a Maga usa "Encerrar a concentração" (livre, no menu dela).',
      'Maga: Inimigos por Todos os Lados num goblin (Inteligência). Os ataques, agarrões e magias dele saem num alvo ao acaso entre os que ele alcança, amigos também; se alguém sair do alcance, amigo ou não, ele é obrigado a atacar. Cada dano que ele sofrer deixa repetir a Inteligência. Quem é imune a medo passa direto.'
    ]
  },
  etapa17i: {
    id: 'etapa17i', nome: 'Etapa 17b · Muralhas', cols: 14, rows: 12, luz: 'dia',
    desc: 'Muralha de Vento, Muralha de Água e Muralha de Areia.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 2, z: 5, f: [1, 0], fi: { magias: ['muralha-vento', 'muralha-agua', 'muralha-areia', 'bola-fogo', 'raio-ardente', 'raio-gelo'] } },
      { id: 'zarek', n: 'Guerreiro', x: 3, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 10, z: 5, f: [0, 1], fi: { armas: [{ id: 'cimitarra', nome: 'Cimitarra', alcance: 5, ataque: 4, dano: '1d6+2', tipo: 'cortante', anim: 'corpo' }, { id: 'arco-curto', nome: 'Arco curto', distancia: [80, 320], ataque: 4, dano: '1d6+2', tipo: 'perfurante', anim: 'tiro', tiro: 'flecha' }] } },
      { id: 'goblin', n: 'Goblin B', x: 10, z: 6, f: [0, 1], fi: { armas: [{ id: 'cimitarra', nome: 'Cimitarra', alcance: 5, ataque: 4, dano: '1d6+2', tipo: 'cortante', anim: 'corpo' }, { id: 'arco-curto', nome: 'Arco curto', distancia: [80, 320], ataque: 4, dano: '1d6+2', tipo: 'perfurante', anim: 'tiro', tiro: 'flecha' }] } },
      { id: 'goblin', n: 'Goblin C', x: 12, z: 9, f: [0, 1] },
      { id: 'senna', n: 'Patrulheira', x: 2, z: 7, f: [1, 0], fi: { magias: ['nevoa-obscurecente'] } }],
    inicio: function (a) { a.criatura('cr_raven', 10, 8, 'b') },   /* o vento barra voador Pequeno ou menor */
    testes: [
      'As três muralhas são uma faixa em pé: o botão Girar, na barra de escolha, vira a parede. Cada uma pede concentração. As de Água e de Areia pedem um ponto que a Maga veja.',
      'Maga: Muralha de Vento entre o grupo e os goblins: quem está na parede faz Força (3d8 contundente, metade se passar). Depois, flechas que cruzam a parede sobem e erram sem rolar, dos dois lados (a Patrulheira e os Goblins A e B têm arco). A Bola de Fogo e o Raio Ardente atravessam.',
      'Com a Muralha de Vento de pé, o Corvo não passa voando por ela. Patrulheira: conjure a Névoa Obscurecente do outro lado da parede, perto dela; a névoa não entra na parede nem passa para cá.',
      'Maga: Muralha de Água: é terreno difícil, flechas que entram nela têm desvantagem e o dano de fogo que a atravessa cai pela metade (a Bola de Fogo conta a partir de onde explode). O Corvo passa por cima.',
      'Com a Muralha de Água de pé, o Raio de Gelo da Maga congela a casa que ele atravessa (CA 5, 15 PV): o gelo barra quem anda e todo ataque à distância. Atacar o gelo, na seção Ataques de quem está ao lado, quebra a casa e deixa um buraco.',
      'Maga: Muralha de Areia (6 casas por 2): ninguém enxerga através dela; quem está dentro fica cego e gasta 4,5 m para andar cada 1,5 m. Encerrar a concentração desfaz a parede e a cegueira.'
    ]
  },
  etapa17j: {
    id: 'etapa17j', nome: 'Etapa 17b · Invocações', cols: 14, rows: 12, luz: 'dia',
    desc: 'Invocar Fada, Invocar Morto-Vivo e Invocar Cria das Sombras (Caldeirão de Tasha), com uma árvore e barris para o espírito fantasmagórico atravessar.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.TREES.push([6, 2]); a.BARRELS.push([6, 8], [6, 9], [6, 10]);
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 2, z: 5, f: [1, 0], fi: { magias: ['invocar-fada', 'invocar-morto-vivo', 'invocar-cria-sombras'] } },
      { id: 'zarek', n: 'Guerreiro', x: 3, z: 6, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 9, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 9, z: 6, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 11, z: 8, f: [0, 1] }],
    inicio: function (a) {},
    testes: [
      'Maga: Invocar Fada, Morto-Vivo ou Cria das Sombras numa casa livre que ela vê (até 27 m). O espírito age logo depois dela, e você o controla na vez dele, sem gastar nada da Maga. Cada magia pede concentração (a Maga tem 2 espaços de 3º; Recomeçar devolve).',
      'Fada (escolha o humor): a Espada Curta soma 1d6 de energia. Passo Feérico (ação bônus) teleporta até 9 m: furiosa ganha vantagem no próximo ataque, alegre tenta encantar alguém a até 3 m, trapaceira põe escuridão numa casa.',
      'Fantasmagórico: voa e atravessa os goblins, a árvore e os barris como terreno difícil, sem parar dentro deles; o Toque Mortal pode amedrontar. Esquelético: Raio do Túmulo à distância. Pútrido: quem começa o turno ao lado (aliados também, menos a Maga) pode ficar envenenado, e a garra paralisa quem já está.',
      'Sombra: Grito Pavoroso (1 vez) amedronta TODA criatura a até 9 m, aliados também. A do desespero tira 6 m de quem começa o turno ao lado; a do medo se esconde com a ação bônus na penumbra ou no escuro (Opções → Luz), fora da vista dos inimigos.',
      'A 0 PV, ou quando a concentração da Maga acaba, o espírito some. O que ele deixou continua pelo prazo dele: o medo, o encanto e a escuridão da fada.',
      'Toque no card de baixo na vez do espírito: a ficha completa diz o que ele faz.'
    ]
  },
  etapa17k: {
    id: 'etapa17k', nome: 'Etapa 17b · Conjurar Animais', cols: 16, rows: 12, luz: 'dia',
    desc: 'Conjurar Animais (com as feras de ND 2) e a Muralha de Água que molha e conduz eletricidade.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(5, 0, 8, 2, function () { return a.tile(-0.6, 'water', a.AGUA, { walk: false, water: true }) });   /* lago: as feras que nadam */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 2, z: 5, f: [1, 0], fi: { magias: ['conjurar-animais', 'muralha-agua', 'toque-chocante', 'dissipar-magia'] } },
      { id: 'zarek', n: 'Guerreiro', x: 3, z: 7, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 11, z: 4, f: [0, 1] },
      { id: 'goblin', n: 'Goblin B', x: 11, z: 5, f: [0, 1] },
      { id: 'goblin', n: 'Goblin C', x: 13, z: 8, f: [0, 1] }],
    inicio: function (a) {},
    testes: [
      'Maga: Conjurar Animais numa casa livre que ela vê (até 18 m). O painel pede a opção (1 fera de ND 2, 2 de ND 1, 4 de ND 1/2 ou 8 de ND 1/4) e depois a espécie; “ND menor” mostra as mais fracas, que o livro também aceita.',
      'Com mais de uma fera, escolha se as outras surgem em volta da primeira ou casa a casa.',
      'O grupo rola uma iniciativa só e joga em seguida, fera por fera, com você no controle. “Agir sozinho”, no menu da fera, joga por ela.',
      'No lago, a lista só mostra as que nadam ou voam.',
      'Uma fera a 0 PV some e as outras ficam. Encerrar a concentração da Maga tira todas. Dissipar Magia numa delas tira só aquela.',
      'Maga: Muralha de Água em cima dos Goblins A e B: os dois ficam molhados (vulneráveis a elétrico e frio, resistentes a fogo). Dano elétrico em quem está nela passa para quem estiver a até 3 m na mesma água.'
    ]
  },
  etapa17l: {
    id: 'etapa17l', nome: 'Etapa 17b · Demônios e mortos-vivos', cols: 16, rows: 12, luz: 'dia', prep: true, prepC: [3, 6],
    desc: 'Invocar Demônios Menores (hostis a todos, com o círculo de sangue) e Animar Mortos (preparação e ordens).',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 2, z: 5, f: [1, 0], fi: { magias: ['invocar-demonios', 'animar-mortos', 'dissipar-magia'] } },
      { id: 'zarek', n: 'Bruxo', x: 2, z: 8, f: [1, 0], cfg: { cls: 'bruxo', sub: 'corruptor', race: 'humano', sr: 'padrao', lvl: 5, ch: { inv: ['servidao-imortal'] }, nome: 'Bruxo' } },
      { id: 'goblin', n: 'Goblin A', x: 11, z: 4, f: [-1, 0] },
      { id: 'goblin', n: 'Goblin B', x: 11, z: 5, f: [-1, 0] },
      { id: 'goblin', n: 'Goblin C', x: 13, z: 8, f: [-1, 0] }],
    inicio: function (a) {},
    testes: [
      'Preparação: Animar Mortos (Maga com espaços de 3º ou maior; Bruxo pela Servidão Imortal, 1 sem gastar espaço). Os mortos-vivos já chegam na área azul, agem logo depois de quem os animou, e dá para movê-los ou tirá-los (o espaço volta).',
      'Na vez de quem animou, ação bônus “Mandar os mortos-vivos”: jogar o próximo turno deles, mandar atacar os inimigos (seguem sozinhos até outra ordem) ou parar. Sem ordem, só se defendem.',
      'Maga: Invocar Demônios Menores numa casa a até 18 m. O d6 diz quantos e o ND; escolha o demônio, onde surgem e se desenha o círculo de sangue.',
      'Os demônios atacam quem estiver mais perto que não seja demônio, inclusive a Maga. Com o círculo, eles não entram na casa dela nem a têm como alvo.',
      'Dretch tem a Nuvem Fétida (quem começa o turno nela pode ficar envenenado e só faz uma coisa); o demônio bocarra vomita ácido num cubo.',
      'Demônio a 0 PV some; encerrar a concentração tira todos. Com os goblins caídos, a luta continua enquanto houver demônio.'
    ]
  },
  etapa17m: {
    id: 'etapa17m', nome: 'Etapa 17b · Glifo, plantas e pedra', cols: 16, rows: 12, luz: 'dia', prep: true, prepC: [3, 6],
    desc: 'Glifo de Proteção e Círculo Mágico na preparação, Ampliar Plantas, Fundir-se às Rochas, objetos que quebram e as formas das muralhas.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(1, 9, 3, 11, function () { return a.tile(1, 'stoneTop', a.PEDRA) });   /* chão de pedra: Fundir-se às Rochas */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 2, z: 5, f: [1, 0], fi: { magias: ['glifo-protecao', 'circulo-magico', 'ampliar-plantas', 'fundir-rochas', 'muralha-agua', 'muralha-areia', 'despedacar', 'raio-fogo'] } },
      { id: 'zarek', n: 'Guerreiro', x: 2, z: 8, f: [1, 0] },
      { id: 'goblin', n: 'Goblin A', x: 11, z: 4, f: [-1, 0] },
      { id: 'goblin', n: 'Goblin B', x: 11, z: 5, f: [-1, 0] },
      { id: 'goblin', n: 'Goblin C', x: 13, z: 8, f: [-1, 0] }],
    inicio: function (a) {},
    testes: [
      'Preparação: armar o Glifo de Proteção (escolha o dano) e desenhar o Círculo Mágico. Cada um gasta um espaço de 3º; dá para tirar antes de começar.',
      'Inimigo que pisa no glifo o faz explodir (Destreza, metade). O círculo não deixa celestial, elemental, fada, corruptor ou morto-vivo entrar andando.',
      'Maga: Ampliar Plantas num ponto; escolha se poupa o chão dos aliados. Andar no mato custa 4 vezes mais.',
      'Nas pedras do canto, a Maga pode Fundir-se às Rochas; “Sair da pedra” gasta 1,5 m de movimento.',
      'Muralhas: “Desenhar” casa a casa ou “Reta inteira”; a de Água também faz anel. Raio de Fogo e o menu “Quebrar caixote ou barril” quebram objetos onde houver.'
    ]
  }
};
