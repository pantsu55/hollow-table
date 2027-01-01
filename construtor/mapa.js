/* Hollow Table · construtor de mapas · o mapa em dados (sem desenho)

   Medidas (as mesmas do combate): 1 casa = 1,5 m; 1 nível de altura = 0,75 m. Uma pessoa tem 40 pontos na tela.
   A régua das proporções está no LEIA.md: porta 46 pontos, andar de casa 56, casa com telhado 95 a 170, árvore 78 a 162.

   solo[i]   tipo de chão (índice em TERR)          alt[i]   altura do chão, em níveis
   agua[i]   0 seco, 1 fundo, 2 raso, 3 brejo, 4 lava  duro[i]  1 = degrau reto (sem encosta suave)
   mh[k]     paredes nas linhas horizontais (borda de cima da casa x,z: z*cols+x; tem rows+1 linhas)
   mv[k]     paredes nas linhas verticais  (borda da esquerda da casa x,z: z*(cols+1)+x)
             valor = tipo de parede (1 a 15) + abertura*16 (0 cheia, 1 porta, 2 arco, 3 grade, 4 janela)
   casas     construções com paredes, portas, janelas e telhado
   objs      árvores, plantas, móveis e objetos
   gente     miniaturas: heróis e monstros no lugar em que começam */
var HTMapa = (function () {
  'use strict';

  var TERR = [
    { id: 'grama', nome: 'Grama', tex: 'grama', org: 1, amp: 5, pri: 8, lado: 'solo', franja: 'franja_grama', top: 'grass' },
    { id: 'florida', nome: 'Campo florido', tex: 'grama', org: 1, amp: 5, pri: 8, lado: 'solo', franja: 'franja_grama', top: 'flowers', flor: 1 },
    { id: 'seca', nome: 'Grama seca', tex: 'seca', org: 1, amp: 5, pri: 7, lado: 'solo', franja: 'franja_seca', top: 'grass' },
    { id: 'mata', nome: 'Chão de mata', tex: 'mata', org: 1, amp: 5, pri: 5, lado: 'solo', franja: 'franja_mata', top: 'dirtTop' },
    { id: 'terra', nome: 'Terra batida', tex: 'terra', org: 1, amp: 4, pri: 3, lado: 'solo', top: 'dirtTop' },
    { id: 'areia', nome: 'Areia', tex: 'areia', org: 1, amp: 5, pri: 4, lado: 'solo_areia', top: 'dirtTop' },
    { id: 'neve', nome: 'Neve', tex: 'neve', org: 1, amp: 5, pri: 9, lado: 'solo', franja: 'franja_neve', top: 'dirtTop' },
    { id: 'lama', nome: 'Lama', tex: 'lama', org: 1, amp: 5, pri: 2, lado: 'solo', top: 'dirtTop', dif: 1 },
    { id: 'rocha', nome: 'Rocha', tex: 'rocha', org: 1, amp: 5, pri: 1, lado: 'rocha', top: 'stoneTop' },
    { id: 'calcada', nome: 'Calçamento', tex: 'calcada', org: 1, amp: 2, pri: 6, lado: 'pedra', top: 'cobble' },
    { id: 'laje', nome: 'Laje de pedra', tex: 'laje', lado: 'pedra', top: 'stoneTop' },
    { id: 'laje_escura', nome: 'Laje escura', tex: 'laje_escura', lado: 'masmorra', top: 'stoneTop' },
    { id: 'assoalho', nome: 'Assoalho', tex: 'assoalho', lado: 'tabua', top: 'wood' },
    { id: 'lavoura', nome: 'Lavoura', tex: 'lavoura', lado: 'solo', top: 'dirtTop' },
    { id: 'gelo', nome: 'Gelo', tex: 'gelo', org: 1, amp: 4, pri: 2, lado: 'gelo', top: 'stoneTop', dif: 1 },
    { id: 'macico', nome: 'Rocha maciça', tex: 'rocha_escura', lado: 'rocha_escura', top: 'stoneTop', solido: 1 }];
  var T = {}; TERR.forEach(function (t, i) { t.i = i; T[t.id] = i });

  var AGUA = [null, { id: 'fundo', nome: 'Água funda' }, { id: 'raso', nome: 'Água rasa' }, { id: 'brejo', nome: 'Brejo' }, { id: 'lava', nome: 'Lava' }];

  /* paredes soltas (cercar um pátio, dividir uma casa por dentro, porta de masmorra) */
  var PAREDE = [null,
    { id: 'pedra', nome: 'Pedra', fora: 'ped_t', topo: 'topo_pedra', h: 3, porta: 'porta_pedra' },
    { id: 'masmorra', nome: 'Masmorra', cont: 'masmorra', topo: 'topo_escuro', h: 3, porta: 'porta_escura' },
    { id: 'reboco', nome: 'Reboco', fora: 'int_reboco', topo: 'topo_mad', h: 3, porta: 'porta' },
    { id: 'madeira', nome: 'Madeira', fora: 'int_tab', topo: 'topo_mad', h: 3, porta: 'porta' },
    { id: 'murinho', nome: 'Murinho', cont: 'pedra', topo: 'topo_pedra', h: 1, porta: null, baixo: 1 },
    { id: 'cerca', nome: 'Cerca', g: 'cerca', h: .95, baixo: 1 },
    { id: 'palicada', nome: 'Paliçada', g: 'palicada', h: 2.75, topo: 'topo_mad', porta: 'porta_escura' },
    { id: 'ameia', nome: 'Ameias', g: 'ameia', h: .9, baixo: 1 }];

  /* estilos de casa: parede do térreo, dos andares de cima e telhado */
  var CASA = {
    enxaimel: { nome: 'Enxaimel', t: ['enx_liso', 'enx_esq', 'enx_dir'], a: ['enx_liso_a', 'enx_esq_a', 'enx_dir_a'], int: 'int_reboco', topo: 'topo_mad', porta: 'porta', jan: 'jan_marrom', emp: 'enx_liso_a', balanco: .1 },
    pedra: { nome: 'Pedra', t: ['ped_t'], a: ['ped_t'], int: 'int_reboco', topo: 'topo_pedra', porta: 'porta_pedra', jan: 'jan_pedra', emp: 'pedra' },
    madeira: { nome: 'Madeira', t: ['tab_t'], a: ['tab_a'], int: 'int_tab', topo: 'topo_mad', porta: 'porta_escura', jan: 'jan_verde', emp: 'tabua' },
    mista: { nome: 'Mista', t: ['ped_t'], a: ['enx_liso_a', 'enx_esq_a', 'enx_dir_a'], int: 'int_reboco', topo: 'topo_mad', porta: 'porta_pedra', jan: 'jan_marrom', emp: 'enx_liso_a', balanco: .12 }
  };
  var TELHADO = { telha: { nome: 'Telha' }, ardosia: { nome: 'Ardósia' }, palha: { nome: 'Palha' }, madeirite: { nome: 'Tabuinha' }, telha_verde: { nome: 'Verde' } };

  /* catálogo de objetos. s: sprite; g: móvel em 3D (moveis.js); w,d: casas que ocupa; b: bloqueia a passagem; h: altura (em casas) para a cobertura;
     dif: terreno difícil; q: queima; l: luz [raio em casas, cor]; m: miudeza (cabem várias na casa e vai para cima da mesa); ch: chama [x,y] em pontos; ar: árvore */
  var OBJ = {}, CATS = [];
  function cat(id, nome, grupo, L) { CATS.push({ id: id, nome: nome, grupo: grupo, itens: L.map(function (o) { o.c = id; o.gr = grupo; if (!o.s && !o.g && !o.p) o.s = o.id; o.w = o.w || 1; o.d = o.d || 1; OBJ[o.id] = o; return o.id }) }) }
  function a(id, nome, h, o) { return Object.assign({ id: id, nome: nome, b: 1, ar: 1, q: 1, h: h }, o) }
  function s(id, nome, h, o) { return Object.assign({ id: id, nome: nome, b: 1, h: h }, o) }
  function v(id, nome, o) { return Object.assign({ id: id, nome: nome, h: 0 }, o) }      /* não bloqueia */
  function m(id, nome, o) { return Object.assign({ id: id, nome: nome, m: 1, h: 0 }, o) } /* miudeza */

  cat('folhosas', 'Árvores', 'natureza', [a('carvalho', 'Carvalho', 6), a('carvalho_alto', 'Carvalho alto', 6), a('carvalho_torto', 'Carvalho torto', 6), a('tilia', 'Tília', 6), a('faia', 'Faia gigante', 8),
    a('anciao', 'Carvalho ancião', 7), a('betula', 'Bétula', 6), a('salgueiro', 'Salgueiro', 6), a('bordo', 'Bordo de outono', 6), a('arvorinha', 'Árvore nova', 4), a('betulinha', 'Bétula nova', 4),
    a('macieira', 'Macieira', 4), a('cerejeira', 'Cerejeira', 4), a('outono', 'Árvore de outono', 4), a('cipreste', 'Cipreste', 4), a('palmeira', 'Palmeira', 4)]);
  cat('coniferas', 'Pinheiros', 'natureza', [a('pinheiro', 'Pinheiro', 6), a('abeto', 'Abeto', 6), a('abeto_azul', 'Abeto azul', 6), a('pinho', 'Pinho bravo', 6), a('sequoia', 'Sequoia', 8), a('pinheirinho', 'Pinheiro novo', 4)]);
  cat('mortas', 'Secas', 'natureza', [a('arvore_morta', 'Árvore morta', 6), a('arvore_oca', 'Árvore oca', 7), a('galho_seco', 'Árvore seca', 4), v('arbusto_morto', 'Arbusto morto'), v('graveto_seco', 'Graveto', { m: 1 })]);
  cat('arbustos', 'Arbustos', 'natureza', [v('arbusto', 'Arbusto', { dif: 1, h: 1, q: 1 }), v('arbusto_baixo', 'Arbusto baixo', { dif: 1, q: 1 }), v('arbusto_escuro', 'Arbusto escuro', { dif: 1, h: 1, q: 1 }), v('arbusto_frutas', 'Arbusto com frutas', { dif: 1, h: 1, q: 1 }),
    v('arbusto_flor', 'Arbusto florido', { dif: 1, h: 1, q: 1 }), v('roseira', 'Roseira', { dif: 1, h: 1, q: 1 }), v('hortensia', 'Hortênsia', { dif: 1, h: 1, q: 1 }), v('pinheiro_anao', 'Pinheiro anão', { dif: 1, h: 1, q: 1 }), v('espinheiro', 'Espinheiro', { dif: 1, q: 1 }), s('silvado', 'Silvado', 2, { dif: 1, q: 1 }),
    v('moita_seca', 'Moita seca', { dif: 1, q: 1 }), v('samambaia', 'Samambaia', { dif: 1, q: 1 }), v('arbusto_vermelho', 'Arbusto vermelho', { dif: 1, h: 1, q: 1 }), v('arbusto_laranja', 'Arbusto laranja', { dif: 1, h: 1, q: 1 }), v('arbusto_neve', 'Arbusto com neve', { dif: 1, h: 1 }), v('planta_brejo', 'Planta de brejo', { dif: 1 }), v('hera', 'Hera')]);
  cat('flores', 'Flores e capim', 'natureza', [m('tufo', 'Tufo de grama'), m('capinzinho', 'Capim baixo'), v('capim', 'Capim alto', { q: 1 }), v('capim_seco', 'Capim seco', { q: 1 }), m('tufo_seco', 'Tufo seco'), m('papoulas', 'Papoulas'), m('flores_amarelas', 'Flores amarelas'), m('flores_azuis', 'Flores azuis'), m('margaridas', 'Margaridas'), m('lavanda', 'Lavanda'), m('flores_rosa', 'Flores rosa'), m('flores_laranja', 'Flores laranja'),
    m('samambainha', 'Samambaia pequena'), m('trevo', 'Trevos'), m('moitinha', 'Moitinha'), m('moitinha_frutas', 'Moitinha com frutas'), v('taboa', 'Taboa'), m('juncos', 'Juncos'), m('planta_escura', 'Planta escura'), m('cogumelo', 'Cogumelo'), m('cogumelos', 'Cogumelos'), m('cogumelos_marrons', 'Cogumelos marrons'), m('cogumelos_azuis', 'Cogumelos brilhantes', { l: [2, '#4a8cff'] }), m('cogumelos_palidos', 'Cogumelos pálidos'),
    s('cogumelo_gigante', 'Cogumelo gigante', 2.5), s('cogumelos_gigantes', 'Cogumelos gigantes', 3.5), m('cacto', 'Cacto')]);
  cat('pedras', 'Pedras e troncos', 'natureza', [s('pedra', 'Pedra', 1), s('pedras', 'Pedras', 1), s('pedra_musgo', 'Pedra com musgo', 1), v('pedra_chata', 'Pedra chata', { dif: 1 }), v('pedregulhos', 'Pedregulhos', { dif: 1 }), s('arenito', 'Arenito', 1), s('pedra_neve', 'Pedra com neve', 1), s('rochedo', 'Rochedo', 2.4, { w: 2, d: 2 }), s('rochedo_musgo', 'Rochedo com musgo', 2.4, { w: 2, d: 2 }),
    s('rochedos', 'Rochedos', 2, { w: 2, d: 2 }), s('rocha_pontuda', 'Rocha pontuda', 3), s('pico', 'Pico de rocha', 4), m('pedrinha', 'Pedra pequena'), m('pedrinhas', 'Pedrinhas'), m('pedrinha_musgo', 'Pedrinha com musgo'), m('pedrinha_marrom', 'Pedrinha marrom'), s('toco', 'Toco', .8, { q: 1 }), s('toco_musgo', 'Toco com musgo', .8, { q: 1 }), s('toco_machado', 'Toco com machado', .8, { q: 1 }), s('toco_oco', 'Toco oco', 2.4, { q: 1 }),
    s('tronco', 'Tronco', .8, { q: 1 }), s('tronco_caido', 'Tronco caído', 1, { w: 2, d: 1, q: 1 }), m('galho', 'Galho'), m('folhas_secas', 'Folhas secas'), v('raizes', 'Raízes', { dif: 1 }), s('cristal_verde', 'Cristal verde', 1.2, { l: [3, '#5ae08a'] }), s('cristal_roxo', 'Cristal roxo', 1.2, { l: [3, '#a88cff'] }), s('cristal_azul', 'Cristal azul', 1.2, { l: [3, '#6ac8ff'] }), s('cristais_grandes', 'Cristais grandes', 3.4, { l: [5, '#9ad8ff'] }),
    s('estalagmite', 'Estalagmite', 1.4), s('estalagmites', 'Estalagmites', 1.2), v('nenufar', 'Nenúfar em flor', { agua: 1 }), v('nenufares', 'Nenúfares', { agua: 1 }), m('nenufar1', 'Nenúfar pequeno', { agua: 1 })]);
  cat('roca_', 'Roça', 'natureza', [v('trigo', 'Trigo', { q: 1 }), v('milho', 'Milho', { q: 1, h: 1.3 }), v('girassois', 'Girassóis', { q: 1 }), v('tomates', 'Tomates'), v('parreira', 'Parreira'), m('repolho', 'Repolho'), m('abobora', 'Abóbora'), m('cenouras', 'Cenouras'), m('triguinho', 'Trigo novo'), m('brotos', 'Brotos'), m('alface', 'Alface'), m('morangos', 'Morangos'), s('espantalho', 'Espantalho', 1.8, { q: 1 }), s('palheiro', 'Palheiro', 2.6, { w: 2, d: 2, q: 1 })]);

  cat('rua', 'Rua e praça', 'vila', [s('poco', 'Poço', 2.6, { w: 2, d: 2 }), s('poco_baixo', 'Poço baixo', 1, { w: 2, d: 2 }), s('fonte', 'Fonte', 2, { w: 3, d: 3 }), s('poste', 'Poste com lampião', 3, { l: [5, '#ffcf7a'] }), s('placa', 'Placa', 1.9), s('estatua', 'Estátua de cavaleiro', 2.8), s('anjo', 'Estátua de anjo', 3.6), s('demonio', 'Estátua de demônio', 3.6), s('obelisco', 'Obelisco', 3.6),
    { id: 'barraca_v', nome: 'Barraca vermelha', g: 'barraca', v: 'toldo_v', w: 3, d: 2, b: 1, h: 2.4, q: 1 }, { id: 'barraca_a', nome: 'Barraca azul', g: 'barraca', v: 'toldo_a', w: 3, d: 2, b: 1, h: 2.4, q: 1 }, { id: 'barraca_g', nome: 'Barraca verde', g: 'barraca', v: 'toldo_g', w: 3, d: 2, b: 1, h: 2.4, q: 1 },
    { id: 'carroca', nome: 'Carroça', g: 'carroca', w: 2, d: 1, b: 1, h: 1, q: 1 }, { id: 'tenda', nome: 'Tenda', g: 'tenda', w: 3, d: 3, b: 1, h: 2.4, q: 1 }, { id: 'tablado', nome: 'Tablado', g: 'tablado', w: 4, d: 3, h: .5 },
    { id: 'ponte', nome: 'Ponte de madeira', g: 'ponte', v: 'mad', h: 0, ponte: 1, q: 1 }, { id: 'ponte_pedra', nome: 'Ponte de pedra', g: 'ponte', v: 'pedra', h: 0, ponte: 1 }, s('estandarte_v', 'Estandarte vermelho', 2), s('estandarte_a', 'Estandarte azul', 2), s('boneco_treino', 'Boneco de treino', 1.8, { q: 1 }), s('alvo', 'Alvo', 1), s('forno', 'Forno de barro', 1.8, { w: 2, d: 2 })]);
  cat('carga', 'Barris e carga', 'vila', [s('barril', 'Barril', 1, { q: 1, barril: 1 }), s('barril_agua', 'Barril de água', 1, { barril: 1 }), s('barril_macas', 'Barril de maçãs', 1, { q: 1, barril: 1 }), s('barril_deitado', 'Barril deitado', .9, { q: 1, barril: 1 }), s('barris', 'Pilha de barris', 1.8, { w: 2, d: 1, q: 1 }), { id: 'caixote', nome: 'Caixote', g: 'caixote', b: 1, h: 1, q: 1, sobe: 1 }, { id: 'caixote2', nome: 'Dois caixotes', g: 'caixote2', b: 1, h: 2, q: 1 },
    s('caixotes', 'Pilha de caixotes', 1.9, { w: 2, d: 2, q: 1 }), s('saco', 'Saco', .8, { q: 1 }), s('sacos', 'Sacos', .9, { q: 1 }), s('saco_batatas', 'Saco de batatas', .8), s('sacaria', 'Pilha de sacos', 1.8, { w: 2, d: 2, q: 1 }), s('cx_verdura', 'Caixa de verduras', .8, { q: 1 }), s('cx_peixe', 'Caixa de peixe', .8), s('cx_garrafas', 'Caixa de garrafas', .8, { q: 1 }), s('lenha', 'Lenha', .8, { q: 1 }), s('toras', 'Toras', 1.8, { w: 2, d: 2, q: 1 }),
    s('fardo', 'Fardo de feno', .9, { q: 1 }), v('feno', 'Feno', { dif: 1, q: 1 }), s('pote', 'Pote de barro', .8), s('anfora', 'Ânfora', .9), v('pote_quebrado', 'Pote quebrado'), s('cocho', 'Cocho', .5), s('tina', 'Tina', .7), s('batedeira', 'Batedeira', .9), s('roda', 'Roda de carroça', .9), v('cesto_roupa', 'Cesto de roupa')]);
  cat('oficio', 'Ofícios e bichos', 'vila', [s('bigorna', 'Bigorna', .8), s('rebolo', 'Rebolo', .9), s('fole', 'Fole', .7), s('armas', 'Suporte de armas', .9), s('roca', 'Roca de fiar', .9), s('colmeia', 'Colmeia', .9), s('galinheiro', 'Galinheiro', 1), v('pa_terra', 'Terra e pá'), v('galinha', 'Galinha'), v('galinha_marrom', 'Galinha marrom'), v('porco', 'Porco'), v('ovelha', 'Ovelha'), v('cabra', 'Cabra'), v('gato', 'Gato'), v('cachorro', 'Cachorro')]);
  cat('cemiterio', 'Cemitério e ruínas', 'vila', [s('lapide', 'Lápide', .9), s('cruz', 'Cruz', .9), s('lapide_torta', 'Lápide torta', .9), s('urna', 'Urna', .9), { id: 'sarcofago', nome: 'Sarcófago', g: 'sarcofago', w: 1, d: 2, b: 1, h: 1 }, s('coluna', 'Coluna', 3), s('coluna_quebrada', 'Coluna quebrada', 2.6, { w: 2, d: 2 }), s('toco_coluna', 'Toco de coluna', 1.2), v('entulho', 'Entulho', { dif: 1 }), v('tabuas_quebradas', 'Tábuas quebradas', { dif: 1, q: 1 }),
    s('menir', 'Menir', 2.8), s('runa', 'Pedra rúnica', .9, { l: [2, '#7ad0ff'] }), s('totem', 'Totem', 2), v('ossada', 'Ossada'), v('caveira_chifre', 'Caveira de touro'), m('ossos', 'Ossos'), m('cranio', 'Crânio')]);

  cat('moveis', 'Móveis', 'dentro', [{ id: 'mesa', nome: 'Mesa', g: 'mesa', w: 2, d: 1, b: 1, h: .85, q: 1, tampo: .82 }, { id: 'mesa_grande', nome: 'Mesa comprida', g: 'mesa', w: 3, d: 1, b: 1, h: .85, q: 1, tampo: .82 }, { id: 'mesa_q', nome: 'Mesa quadrada', g: 'mesa', w: 1, d: 1, b: 1, h: .85, q: 1, tampo: .82 }, { id: 'cadeira', nome: 'Cadeira', g: 'cadeira', h: 0, dif: 1, q: 1 }, { id: 'banco', nome: 'Banco', g: 'banco', w: 2, d: 1, h: 0, dif: 1, q: 1 }, m('banquinho', 'Banquinho'),
    { id: 'balcao', nome: 'Balcão', g: 'balcao', w: 1, d: 1, b: 1, h: 1.1, q: 1, tampo: 1.08 }, { id: 'cama', nome: 'Cama', g: 'cama', v: 'colcha_v', w: 1, d: 2, b: 0, h: .5, dif: 1, q: 1 }, { id: 'cama_a', nome: 'Cama azul', g: 'cama', v: 'colcha_a', w: 1, d: 2, h: .5, dif: 1, q: 1 }, { id: 'cama_casal', nome: 'Cama de casal', g: 'cama', v: 'colcha_g', w: 2, d: 2, h: .5, dif: 1, q: 1 }, { id: 'estante', nome: 'Estante de livros', g: 'estante', b: 1, h: 2.4, q: 1 }, { id: 'armario', nome: 'Armário', g: 'armario', b: 1, h: 2.2, q: 1 },
    { id: 'bau', nome: 'Baú', g: 'bau', b: 1, h: .7, q: 1 }, { id: 'lareira', nome: 'Lareira', g: 'lareira', w: 2, d: 1, b: 1, h: 3, l: [5, '#ff9a48'] }, s('mesinha', 'Mesinha', .8, { q: 1 }), { id: 'tapete', nome: 'Tapete vermelho', p: 'tapete', v: 'v', w: 3, d: 2, h: 0 }, { id: 'tapete_a', nome: 'Tapete azul', p: 'tapete', v: 'a', w: 3, d: 2, h: 0 }, { id: 'passadeira', nome: 'Passadeira', p: 'tapete', v: 'v', w: 1, d: 4, h: 0 }, { id: 'trono', nome: 'Trono', g: 'trono', b: 1, h: 2 },
    s('vaso_planta', 'Vaso com planta', .9), s('arvore_vaso', 'Arvorezinha em vaso', .9), s('armadura', 'Armadura', 1.9), v('tapete_rolo', 'Tapete enrolado')]);
  cat('mesa_', 'Em cima da mesa', 'dentro', [m('caneca', 'Caneca'), m('canecas', 'Canecas'), m('assado', 'Assado'), m('queijo_pao', 'Queijo e pão'), m('sopa', 'Sopa'), m('pao', 'Pão'), m('queijo', 'Queijo'), m('garrafa', 'Garrafa'), m('jarro', 'Jarro'), m('vela', 'Vela', { l: [2, '#ffc868'] }), m('velas', 'Velas', { l: [3, '#ffc868'] }), m('lampiao', 'Lampião', { l: [4, '#ffcf7a'] }), m('livros', 'Livros'), m('livro', 'Livro'), m('livro_aberto', 'Livro aberto'), m('pergaminho', 'Pergaminho'), m('mapa', 'Mapa'), m('pena', 'Pena e tinta'),
    m('ampulheta', 'Ampulheta'), m('bola_cristal', 'Bola de cristal'), m('pocao_v', 'Poção vermelha'), m('pocao_a', 'Poção azul'), m('pocao_g', 'Poção verde'), m('pocoes', 'Poções'), m('moedas', 'Moedas'), m('saco_ouro', 'Saco de ouro'), m('calice', 'Cálice'), m('coroa', 'Coroa'), m('vaso_flores', 'Vaso de flores'), m('vaso_azul', 'Vaso azul'), m('balde', 'Balde'), m('cesto_pao', 'Cesto de pão'), m('cesto_macas', 'Cesto de maçãs'), m('elmo', 'Elmo'), m('escudo', 'Escudo'), m('espada', 'Espada'), m('alaude', 'Alaúde'), m('mochila', 'Mochila')]);
  cat('masmorra', 'Masmorra', 'dentro', [s('tocheiro', 'Tocheiro', 2, { l: [5, '#ff9a48'], ch: [0, 38] }), s('braseiro', 'Braseiro', .7, { l: [5, '#ff9a48'], ch: [0, 10] }), s('braseiro_pe', 'Braseiro de pé', .8, { l: [5, '#ff9a48'], ch: [0, 11] }), v('fogueira', 'Fogueira', { l: [6, '#ff9a48'], ch: [0, 5], dif: 1 }), s('candelabro', 'Candelabro', 1, { l: [4, '#ffc868'] }), s('caldeirao', 'Caldeirão', .8), s('caldeirao_verde', 'Caldeirão borbulhante', .9, { l: [3, '#9be04a'] }), s('tripe', 'Panela no tripé', .9),
    s('atril', 'Atril', .9), v('tesouro', 'Tesouro', { l: [2, '#ffd76a'] }), { id: 'altar', nome: 'Altar', g: 'altar', w: 2, d: 1, b: 1, h: 1, tampo: 1 }, s('pedestal', 'Pedestal', .9, { tampo: .75 }), s('gaiola', 'Gaiola', .9), s('gaiola_esqueleto', 'Gaiola com esqueleto', 2), s('grilhoes', 'Grilhões', 1.8), v('cranios', 'Crânios'), v('esqueleto', 'Esqueleto'), v('ovos', 'Ovos de aranha', { dif: 1, q: 1 }), m('teia', 'Teia'), m('correntes', 'Correntes'), m('cacos', 'Cacos'),
    { id: 'escada', nome: 'Escada para baixo', g: 'escada', w: 1, d: 2, h: 0 }, { id: 'circulo', nome: 'Círculo mágico', p: 'circulo', w: 3, d: 3, h: 0, l: [3, '#a88cff'] }]);

  /* deitados no chão (não ficam de pé: a profundidade acompanha o piso) */
  ['nenufar', 'nenufares', 'nenufar1', 'folhas_secas', 'esqueleto', 'espada', 'escudo', 'mapa', 'pergaminho', 'cacos', 'correntes', 'teia', 'trevo', 'hera', 'galho', 'raizes', 'pedra_chata', 'ossos', 'ossada', 'pote_quebrado', 'tabuas_quebradas', 'livro_aberto', 'moedas'].forEach(function (k) { OBJ[k].chato = 1 });

  /* miniaturas do jogo: servem de régua e começam a batalha de teste */
  var GENTE = {
    zarek: { nome: 'Zarek', lado: 'h' }, vesh: { nome: 'Vesh', lado: 'h' }, ilyra: { nome: 'Ilyra', lado: 'h' }, senna: { nome: 'Senna', lado: 'h' }, pip: { nome: 'Pip', lado: 'h' }, rask: { nome: 'Rask', lado: 'h' },
    goblin: { nome: 'Goblin', lado: 'm' }, zumbi: { nome: 'Zumbi', lado: 'm' }
  };

  var LUZ = { dia: 'Dia', tarde: 'Fim de tarde', noite: 'Noite', escuro: 'Subterrâneo' };

  /* ------------------------------------------------------------- criar, ler, copiar */
  function novo(o) {
    o = o || {}; var c = o.cols || 24, r = o.rows || 24, n = c * r;
    var mp = { v: 1, id: o.id || 'm' + Math.random().toString(36).slice(2, 9), nome: o.nome || 'Mapa novo', tipo: o.tipo || 'livre', cols: c, rows: r, luz: o.luz || 'dia', seq: 1,
      solo: new Uint8Array(n), alt: new Int8Array(n), agua: new Uint8Array(n), duro: new Uint8Array(n), mh: new Uint8Array(c * (r + 1)), mv: new Uint8Array((c + 1) * r), casas: [], objs: [], gente: [] };
    if (o.solo) mp.solo.fill(T[o.solo] || 0);
    return mp;
  }
  var ARR = ['solo', 'alt', 'agua', 'duro', 'mh', 'mv'];
  function rle(ar) { var s = [], i = 0; while (i < ar.length) { var j = i; while (j < ar.length && ar[j] === ar[i]) j++; s.push(ar[i] + (j - i > 1 ? 'x' + (j - i) : '')); i = j } return s.join(',') }
  function unrle(s, ar) { var i = 0; if (s) s.split(',').forEach(function (p) { var q = p.split('x'), n = q[1] ? +q[1] : 1, v = +q[0]; for (; n > 0 && i < ar.length; n--) ar[i++] = v }); return ar }
  function grava(mp) { var o = { v: 1, id: mp.id, nome: mp.nome, tipo: mp.tipo, cols: mp.cols, rows: mp.rows, luz: mp.luz, seq: mp.seq }; ARR.forEach(function (k) { o[k] = rle(mp[k]) }); o.casas = mp.casas; o.objs = mp.objs; o.gente = mp.gente; return JSON.stringify(o) }
  function le(txt) {
    var o = typeof txt === 'string' ? JSON.parse(txt) : txt; if (!o || !(o.cols >= 4 && o.cols <= 96) || !(o.rows >= 4 && o.rows <= 96)) throw new Error('Este arquivo não é um mapa do construtor.');
    var mp = novo({ cols: o.cols | 0, rows: o.rows | 0, id: String(o.id || ''), nome: String(o.nome || 'Mapa').slice(0, 80), tipo: o.tipo, luz: LUZ[o.luz] ? o.luz : 'dia' }); mp.seq = o.seq || 1;
    ARR.forEach(function (k) { unrle(o[k], mp[k]) });
    for (var i = 0; i < mp.solo.length; i++) { if (!TERR[mp.solo[i]]) mp.solo[i] = 0; if (!AGUA[mp.agua[i]]) mp.agua[i] = 0 }
    mp.casas = (o.casas || []).filter(function (c) { return CASA[c.p] && TELHADO[c.t] && c.w > 0 && c.d > 0 }); mp.objs = (o.objs || []).filter(function (q) { return OBJ[q.t] }); mp.gente = (o.gente || []).filter(function (q) { return GENTE[q.t] }); return mp;
  }
  /* fotografia para desfazer: cópia rasa dos vetores e o texto das listas */
  function foto(mp) { var f = { cols: mp.cols, rows: mp.rows, tipo: mp.tipo, nome: mp.nome, luz: mp.luz, seq: mp.seq, l: JSON.stringify([mp.casas, mp.objs, mp.gente]) }; ARR.forEach(function (k) { f[k] = mp[k].slice() }); return f }
  function volta(mp, f) { mp.cols = f.cols; mp.rows = f.rows; mp.tipo = f.tipo; mp.nome = f.nome; mp.luz = f.luz; mp.seq = f.seq; ARR.forEach(function (k) { if (mp[k].length === f[k].length) mp[k].set(f[k]); else mp[k] = f[k].slice() }); var l = JSON.parse(f.l); mp.casas = l[0]; mp.objs = l[1]; mp.gente = l[2] }

  /* ------------------------------------------------------------- perguntas ao mapa */
  function dentro(mp, x, z) { return x >= 0 && z >= 0 && x < mp.cols && z < mp.rows }
  function casaEm(mp, x, z) { for (var i = mp.casas.length - 1; i >= 0; i--) { var c = mp.casas[i]; if (x >= c.x && z >= c.z && x < c.x + c.w && z < c.z + c.d) return c } return null }
  /* casas ocupadas por um objeto (com o giro: r ímpar troca largura e fundo) */
  function ocupa(o) { var k = OBJ[o.t], w = o.r % 2 ? k.d : k.w, d = o.r % 2 ? k.w : k.d; return { x: o.x, z: o.z, w: w, d: d } }
  function objsEm(mp, x, z) { return mp.objs.filter(function (o) { var q = ocupa(o); return x >= q.x && z >= q.z && x < q.x + q.w && z < q.z + q.d }) }
  function livre(mp, x, z, w, d, ign) {   /* cabe uma coisa que bloqueia aqui? */
    for (var i = x; i < x + w; i++) for (var j = z; j < z + d; j++) { if (!dentro(mp, i, j)) return false; if (mp.agua[j * mp.cols + i]) return false; if (TERR[mp.solo[j * mp.cols + i]].solido) return false }
    return !mp.objs.some(function (o) { if (o === ign || !OBJ[o.t].b) return false; var q = ocupa(o); return q.x < x + w && q.x + q.w > x && q.z < z + d && q.z + q.d > z })
  }
  /* parede da casa na borda: devolve {c, lado, i, ab} ou null. lado: 0 norte, 1 leste, 2 sul, 3 oeste; ab: '', 'porta', 'janela' */
  function abertura(c, lado, i) { var n = lado % 2 ? c.d : c.w, k = lado + ':' + i; if (c.ab && c.ab[k] != null) return c.ab[k]; if (c.semJanela) return ''; var pt = false; for (var q in (c.ab || {})) if (q.charAt(0) === String(lado) && c.ab[q] === 'porta' && Math.abs(+q.slice(2) - i) < 1) pt = true; if (pt) return ''; if (n <= 3) return i === (n >> 1) ? 'janela' : ''; return i > 0 && i < n - 1 && (n % 2 ? i % 2 === 1 : (i % 2 === 1) === (i < n / 2) || (n >= 8 && i % 2 === 0 && i >= n / 2)) ? 'janela' : '' }
  /* há parede entre duas casas vizinhas? devolve 0 (nada), 1 (dá para passar: porta ou arco), 2 (fecha), 3 (baixa: murinho ou cerca) */
  function entre(mp, x, z, nx, nz) {
    var c1 = casaEm(mp, x, z), c2 = casaEm(mp, nx, nz), r = 0, v;
    if (c1 !== c2) { [[c1, x, z, nx, nz], [c2, nx, nz, x, z]].forEach(function (q) { var c = q[0]; if (!c) return; var l = q[4] < q[2] ? 0 : q[3] > q[1] ? 1 : q[4] > q[2] ? 2 : 3, i = l % 2 ? q[2] - c.z : q[1] - c.x; r = Math.max(r, abertura(c, l, i) === 'porta' ? 1 : 2) }) }
    if (nz !== z) v = mp.mh[Math.max(z, nz) * mp.cols + x]; else v = mp.mv[z * (mp.cols + 1) + Math.max(x, nx)];
    if (v) { var ab = v >> 4, p = PAREDE[v & 15]; r = Math.max(r, ab === 1 || ab === 2 ? 1 : p && p.baixo ? 3 : 2) }
    return r
  }
  function acha(mp, id) { return mp.objs.find(function (o) { return o.id === id }) || mp.casas.find(function (c) { return c.id === id }) || mp.gente.find(function (g) { return g.id === id }) }

  return { TERR: TERR, T: T, AGUA: AGUA, PAREDE: PAREDE, CASA: CASA, TELHADO: TELHADO, OBJ: OBJ, CATS: CATS, GENTE: GENTE, LUZ: LUZ, novo: novo, grava: grava, le: le, foto: foto, volta: volta,
    dentro: dentro, casaEm: casaEm, ocupa: ocupa, objsEm: objsEm, livre: livre, abertura: abertura, entre: entre, acha: acha }
})();
if (typeof module !== 'undefined') module.exports = HTMapa;
