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
    id: 'etapa6', nome: 'Etapa 6 · Truques', cols: 12, rows: 10, luz: 'noite',
    desc: 'Uma maga e um clérigo com todos os truques que têm efeito no combate, contra goblins e um zumbi, de noite. Tem água para congelar, caixotes para queimar e tochas para apagar.',
    monta: function (a) {
      a.area(0, 0, a.COLS - 1, a.ROWS - 1, function () { return a.tile(1, 'grass', a.GRAMA) });
      a.area(0, 7, 2, 9, function () { return a.tile(-0.6, 'water', a.AGUA, { walk: false, water: true }) });   /* água: Moldar a Água */
      a.T_(6, 1, a.tile(2, 'crateTop', a.CAIXOTE)); a.T_(7, 1, a.tile(2, 'crateTop', a.CAIXOTE));                  /* caixotes: fogo, Criar Fogueira, Controlar Chamas */
    },
    def: [
      { id: 'ilyra', n: 'Maga', x: 4, z: 4, f: [1, 0], fi: { magias: ['rajada-mistica', 'respingo-acido', 'toque-arrepiante', 'enregelar', 'lasca-mental', 'infestacao',
        'atracao-eletrica', 'estrondo', 'explosao-espadas', 'lamina-trovejante', 'lamina-fogo', 'golpe-certeiro', 'protecao-laminas', 'shillelagh', 'rajada-vento',
        'criar-fogueira', 'globos-luz', 'controlar-chamas', 'maos-magicas', 'moldar-terra', 'moldar-agua', 'ilusao-menor'] } },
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
      'Maga: Globos de Luz numa casa escura; com a ação bônus, Mover os globos.',
      'Maga: Controlar Chamas na tocha do Goblin com tocha (apagar), no caixote em chamas (espalhar; o fogo do mapa se apaga sozinho em 3 rodadas, então acenda outro com Criar Fogueira se precisar) e na tocha do chão (dobrar a luz).',
      'Maga: Mãos Mágicas perto da tocha do chão; no turno seguinte, trazer a tocha até a Maga.',
      'Maga: Moldar a Terra no caminho do zumbi (terreno difícil).',
      'Maga: Moldar a Água na água do canto de baixo e andar no gelo.',
      'Maga: Ilusão Menor de caixote entre ela e o Goblin arqueiro, e Esconder atrás; o arqueiro investiga ou passa por ela.',
      'Opções: trocar a luz (dia, penumbra, noite) e ver tudo de novo.']
  }
};
