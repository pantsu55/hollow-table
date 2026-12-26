/* Climas do teste. Camada com "s" é um laço contínuo; com "d" é detalhe: toca um dos efeitos ao acaso, a cada tantos segundos.
   v = volume, longe = 0 (perto) a 1 (bem longe), vivo = bicho ou gente (some quando a tensão sobe).
   dentro: 0 = ar livre, 1 = casa (a chuva fica do lado de fora), 2 = embaixo da terra. */
window.CLIMAS = [
{"grupo":"Cidades e gente","itens":[
 {"id":"taverna","nome":"Taverna cheia","ic":"tavern-sign","cor":"#f0a54a","eco":"sala","dentro":1,"trilha":"tavern","camadas":[
  {"s":"taverna_cheia","v":0.95,"vivo":1},{"s":"lareira","v":1.2},
  {"d":["canecas"],"nome":"Canecas","cada":[5,14],"v":0.26,"vivo":1},{"d":["risada"],"nome":"Risadas","cada":[18,45],"v":0.3,"longe":0.3,"vivo":1},
  {"d":["cadeira","madeira_range"],"nome":"Cadeiras e tábuas","cada":[14,36],"v":0.2,"longe":0.2},{"d":["porta_abre","porta_bate"],"nome":"Porta","cada":[45,100],"v":0.26,"longe":0.5}]},
 {"id":"taverna_vazia","nome":"Taverna no fim da noite","ic":"beer-stein","cor":"#d98b46","eco":"sala","dentro":1,"trilha":"calm","camadas":[
  {"s":"lareira","v":1.7},{"s":"taverna_calma","v":0.45,"vivo":1},
  {"d":["canecas"],"nome":"Canecas","cada":[20,55],"v":0.16,"longe":0.4,"vivo":1},{"d":["madeira_range","cadeira"],"nome":"Tábuas rangendo","cada":[14,40],"v":0.17,"longe":0.3}]},
 {"id":"vila","nome":"Vila de dia","ic":"huts-village","cor":"#c9d36a","eco":"aberto","dentro":0,"trilha":"tavern","camadas":[
  {"s":"vila","v":0.95,"vivo":1},{"s":"folhas","v":0.25},
  {"d":["bigorna"],"nome":"Ferreiro ao longe","cada":[7,20],"v":0.3,"longe":0.8,"vivo":1},{"d":["cachorro"],"nome":"Cachorro","cada":[25,65],"v":0.3,"longe":0.75,"vivo":1},
  {"d":["galo"],"nome":"Galo","cada":[50,120],"v":0.3,"longe":0.8,"vivo":1},{"d":["sino"],"nome":"Sino da torre","cada":[100,220],"v":0.3,"longe":0.8}]},
 {"id":"feira","nome":"Feira","ic":"shop","cor":"#ef8f5a","eco":"aberto","dentro":0,"trilha":"tavern","camadas":[
  {"s":"feira","v":0.95,"vivo":1},{"s":"vila","v":0.35,"vivo":1},
  {"d":["povo"],"nome":"Vendedores","cada":[22,48],"v":0.34,"longe":0.2,"vivo":1},{"d":["moedas"],"nome":"Moedas","cada":[12,32],"v":0.15,"vivo":1},
  {"d":["bigorna"],"nome":"Ferreiro","cada":[12,32],"v":0.24,"longe":0.6,"vivo":1},{"d":["cavalo"],"nome":"Cavalos","cada":[35,85],"v":0.24,"longe":0.5,"vivo":1}]},
 {"id":"cidade_noite","nome":"Cidade à noite","ic":"night-sky","cor":"#8fa8ff","eco":"aberto","dentro":0,"trilha":"mystery","camadas":[
  {"s":"cidade_noite","v":1.2,"vivo":1},{"s":"vento_montanha","v":0.16},
  {"d":["cachorro"],"nome":"Cachorro ao longe","cada":[25,70],"v":0.24,"longe":0.9,"vivo":1},{"d":["passos_pedra"],"nome":"Passos na rua","cada":[35,90],"v":0.22,"longe":0.5},
  {"d":["coruja"],"nome":"Coruja","cada":[30,80],"v":0.24,"longe":0.6,"vivo":1},{"d":["sino"],"nome":"Sino da torre","cada":[90,200],"v":0.26,"longe":0.8}]},
 {"id":"templo","nome":"Templo","ic":"church","cor":"#e9d9a0","eco":"catedral","dentro":1,"trilha":"calm","camadas":[
  {"s":"templo","v":1.1},
  {"d":["passos_pedra"],"nome":"Passos","cada":[25,65],"v":0.16,"longe":0.6,"vivo":1},{"d":["porta_longe"],"nome":"Porta ao longe","cada":[60,140],"v":0.2,"longe":0.7},{"d":["sino"],"nome":"Sino","cada":[70,160],"v":0.24,"longe":0.6}]},
 {"id":"forja","nome":"Forja","ic":"anvil-impact","cor":"#ff8a4a","eco":"sala","dentro":1,"trilha":"battle","camadas":[
  {"s":"fogo_grande","v":1.2},
  {"d":["bigorna"],"nome":"Martelo na bigorna","cada":[1.6,4.5],"v":0.36,"vivo":1},{"d":["chiado"],"nome":"Ferro na água","cada":[16,42],"v":0.24},{"d":["corrente","mecanismo"],"nome":"Correntes","cada":[25,65],"v":0.16,"longe":0.3}]},
 {"id":"laboratorio","nome":"Laboratório do alquimista","ic":"cauldron","cor":"#7fe0a0","eco":"sala","dentro":1,"trilha":"mystery","camadas":[
  {"s":"caldeirao","v":0.7},{"s":"lareira","v":0.6},
  {"d":["pagina"],"nome":"Páginas","cada":[10,28],"v":0.3,"vivo":1},{"d":["canecas"],"nome":"Frascos","cada":[12,34],"v":0.13,"tom":1.35},{"d":["encanto"],"nome":"Magia no ar","cada":[30,80],"v":0.16,"longe":0.5}]}
]},
{"grupo":"Natureza","itens":[
 {"id":"estrada","nome":"Estrada","ic":"horizon-road","cor":"#d9c27a","eco":"aberto","dentro":0,"trilha":"journey","camadas":[
  {"s":"campo","v":0.95,"vivo":1},{"s":"folhas","v":0.35},
  {"d":["corvo"],"nome":"Corvo","cada":[25,65],"v":0.24,"longe":0.7,"vivo":1},{"d":["gaviao"],"nome":"Gavião","cada":[40,100],"v":0.24,"longe":0.8,"vivo":1},{"d":["carroca"],"nome":"Carroça passando","cada":[50,130],"v":0.3,"vivo":1}]},
 {"id":"floresta_dia","nome":"Floresta de dia","ic":"forest","cor":"#8fd18a","eco":"aberto","dentro":0,"trilha":"wilds","camadas":[
  {"s":"floresta_dia","v":1,"vivo":1},{"s":"folhas","v":0.4},
  {"d":["picapau"],"nome":"Pica-pau","cada":[25,65],"v":0.24,"longe":0.7,"vivo":1},{"d":["galho"],"nome":"Galho estalando","cada":[18,50],"v":0.2,"longe":0.3},{"d":["corvo"],"nome":"Corvo","cada":[40,100],"v":0.2,"longe":0.85,"vivo":1}]},
 {"id":"floresta_noite","nome":"Floresta à noite","ic":"owl","cor":"#7fa5e0","eco":"aberto","dentro":0,"trilha":"wilds","camadas":[
  {"s":"floresta_noite","v":1.1,"vivo":1},{"s":"corujas","v":0.75,"vivo":1},{"s":"folhas","v":0.16},
  {"d":["galho"],"nome":"Galho estalando","cada":[18,50],"v":0.22,"longe":0.25},{"d":["passos_folhas"],"nome":"Passos na mata","cada":[60,150],"v":0.18,"longe":0.6},{"d":["uivo"],"nome":"Lobo ao longe","cada":[55,140],"v":0.26,"longe":0.95}]},
 {"id":"acampamento","nome":"Acampamento","ic":"campfire","cor":"#ffb05a","eco":"aberto","dentro":0,"trilha":"calm","camadas":[
  {"s":"fogueira","v":1.9},{"s":"grilos","v":0.6,"vivo":1},
  {"d":["coruja"],"nome":"Coruja","cada":[25,65],"v":0.22,"longe":0.7,"vivo":1},{"d":["cavalo"],"nome":"Cavalos","cada":[45,110],"v":0.16,"longe":0.4,"vivo":1},{"d":["uivo"],"nome":"Lobo ao longe","cada":[80,180],"v":0.22,"longe":1}]},
 {"id":"selva","nome":"Selva","ic":"jungle","cor":"#6fd08f","eco":"aberto","dentro":0,"trilha":"wilds","camadas":[
  {"s":"selva","v":1.0,"vivo":1},{"s":"rio","v":0.16},
  {"d":["sapo"],"nome":"Sapos","cada":[12,34],"v":0.16,"longe":0.4,"vivo":1},{"d":["galho"],"nome":"Galho estalando","cada":[18,50],"v":0.2,"longe":0.3},{"d":["fera"],"nome":"Fera ao longe","cada":[60,150],"v":0.24,"longe":0.9}]},
 {"id":"pantano","nome":"Pântano","ic":"swamp","cor":"#9fc36a","eco":"aberto","dentro":0,"trilha":"dread","camadas":[
  {"s":"pantano","v":0.8,"vivo":1},{"s":"agua_casco","v":0.3},
  {"d":["sapo"],"nome":"Sapo perto","cada":[9,26],"v":0.2,"longe":0.2,"vivo":1},{"d":["bolhas","gota_agua"],"nome":"Algo na água","cada":[14,40],"v":0.2,"longe":0.3},{"d":["cobra"],"nome":"Cascavel","cada":[50,130],"v":0.18,"longe":0.4,"vivo":1}]},
 {"id":"rio","nome":"Rio e cachoeira","ic":"waterfall","cor":"#6fd0e8","eco":"aberto","dentro":0,"trilha":"wilds","camadas":[
  {"s":"rio","v":0.85},{"s":"cachoeira","v":0.35},{"s":"floresta_dia","v":0.35,"vivo":1},
  {"d":["gota_agua"],"nome":"Peixe na água","cada":[16,45],"v":0.18,"longe":0.3,"vivo":1}]},
 {"id":"montanha","nome":"Montanha gelada","ic":"mountains","cor":"#bfe2ff","eco":"aberto","dentro":0,"trilha":"winter","camadas":[
  {"s":"nevasca","v":0.8},{"s":"vento_uivo","v":0.5},
  {"d":["rajada"],"nome":"Rajadas","cada":[9,24],"v":0.32},{"d":["uivo"],"nome":"Lobo ao longe","cada":[60,150],"v":0.24,"longe":0.95},{"d":["pedras_caem"],"nome":"Pedras rolando","cada":[50,130],"v":0.2,"longe":0.8}]},
 {"id":"litoral","nome":"Litoral","ic":"wave-crest","cor":"#79c6f2","eco":"aberto","dentro":0,"trilha":"journey","camadas":[
  {"s":"mar","v":1},{"s":"gaivotas","v":0.4,"vivo":1},{"s":"vento_montanha","v":0.14},
  {"d":["gaivota"],"nome":"Gaivota perto","cada":[14,40],"v":0.18,"longe":0.4,"vivo":1},{"d":["sino_navio"],"nome":"Sino de navio","cada":[50,130],"v":0.2,"longe":0.7}]},
 {"id":"navio","nome":"Navio em alto-mar","ic":"galleon","cor":"#c8a878","eco":"aberto","dentro":0,"trilha":"journey","camadas":[
  {"s":"navio","v":1},{"s":"vento_montanha","v":0.2},
  {"d":["madeira_range"],"nome":"Madeira rangendo","cada":[8,24],"v":0.2,"longe":0.2},{"d":["sino_navio"],"nome":"Sino de bordo","cada":[45,120],"v":0.2,"longe":0.3},{"d":["gaivota"],"nome":"Gaivota","cada":[40,100],"v":0.16,"longe":0.7,"vivo":1}]},
 {"id":"deserto","nome":"Deserto","ic":"desert","cor":"#f0cf86","eco":"nenhum","dentro":0,"trilha":"realms","camadas":[
  {"s":"vento_montanha","v":0.9},{"s":"vento_uivo","v":0.25},
  {"d":["rajada"],"nome":"Rajadas","cada":[10,28],"v":0.26},{"d":["gaviao"],"nome":"Gavião","cada":[40,100],"v":0.22,"longe":0.85,"vivo":1},{"d":["cobra"],"nome":"Cascavel","cada":[45,120],"v":0.18,"longe":0.3,"vivo":1}]}
]},
{"grupo":"Embaixo da terra","itens":[
 {"id":"caverna","nome":"Caverna","ic":"cave-entrance","cor":"#9fb4c9","eco":"caverna","dentro":2,"trilha":"realms","camadas":[
  {"s":"caverna","v":1.1},{"s":"gotas","v":0.8},
  {"d":["morcegos"],"nome":"Morcegos","cada":[25,70],"v":0.18,"longe":0.5,"vivo":1},{"d":["pedras_caem"],"nome":"Pedras caindo","cada":[45,120],"v":0.2,"longe":0.8},{"d":["gota_agua"],"nome":"Algo na água","cada":[25,70],"v":0.16,"longe":0.6}]},
 {"id":"masmorra","nome":"Masmorra","ic":"dungeon-gate","cor":"#b59be8","eco":"corredor","dentro":2,"trilha":"dread","camadas":[
  {"s":"masmorra","v":1},{"s":"gotas","v":0.35},
  {"d":["corrente"],"nome":"Correntes","cada":[20,55],"v":0.2,"longe":0.6},{"d":["rato"],"nome":"Ratos","cada":[20,60],"v":0.14,"longe":0.3,"vivo":1},{"d":["porta_longe","portao"],"nome":"Porta ao longe","cada":[45,120],"v":0.24,"longe":0.7},{"d":["gemido"],"nome":"Gemido ao longe","cada":[50,140],"v":0.2,"longe":0.9}]},
 {"id":"cripta","nome":"Cripta assombrada","ic":"crypt-entrance","cor":"#a6e0d0","eco":"salao","dentro":2,"trilha":"dread","camadas":[
  {"s":"cripta","v":1},{"s":"vento_uivo","v":0.2},
  {"d":["sussurro"],"nome":"Sussurros","cada":[18,50],"v":0.24,"longe":0.4},{"d":["espirito_passa"],"nome":"Algo passando","cada":[25,65],"v":0.2,"longe":0.3},{"d":["porta_abre"],"nome":"Porta rangendo","cada":[45,120],"v":0.2,"longe":0.6},{"d":["fantasma"],"nome":"Lamento","cada":[60,150],"v":0.2,"longe":0.85}]},
 {"id":"esgoto","nome":"Esgoto","ic":"rat","cor":"#a9b86a","eco":"corredor","dentro":2,"trilha":"mystery","camadas":[
  {"s":"esgoto","v":0.9},{"s":"gotas","v":0.4},
  {"d":["rato"],"nome":"Ratos","cada":[10,32],"v":0.18,"longe":0.2,"vivo":1},{"d":["aranha"],"nome":"Patas na parede","cada":[35,90],"v":0.16,"longe":0.3},{"d":["mergulho"],"nome":"Algo caiu na água","cada":[40,110],"v":0.2,"longe":0.7}]}
]},
{"grupo":"Perigo","itens":[
 {"id":"batalha","nome":"Batalha","ic":"crossed-swords","cor":"#ff7a7a","eco":"aberto","dentro":0,"trilha":"battle","camadas":[
  {"s":"batalha","v":1},{"s":"multidao","v":0.3},
  {"d":["flechas"],"nome":"Flechas","cada":[10,28],"v":0.24},{"d":["grito_guerra"],"nome":"Gritos do exército","cada":[14,38],"v":0.28,"longe":0.5},{"d":["grito"],"nome":"Feridos","cada":[18,50],"v":0.18,"longe":0.6},{"d":["cavalo"],"nome":"Cavalos","cada":[20,55],"v":0.22,"longe":0.4},{"d":["trompa"],"nome":"Trompa","cada":[45,110],"v":0.28,"longe":0.5}]},
 {"id":"incendio","nome":"Vila em chamas","ic":"burning-forest","cor":"#ff8f5a","eco":"aberto","dentro":0,"trilha":"battle","camadas":[
  {"s":"fogo_grande","v":1.5},{"s":"feira","v":0.3},
  {"d":["grito"],"nome":"Gritos","cada":[8,24],"v":0.2,"longe":0.5},{"d":["porta_arromba","pedras_caem"],"nome":"Telhado caindo","cada":[12,34],"v":0.26,"longe":0.4},{"d":["sino"],"nome":"Sino de alarme","cada":[13,20],"v":0.24,"longe":0.6},{"d":["cavalo"],"nome":"Cavalos","cada":[18,50],"v":0.22,"longe":0.4}]},
 {"id":"ritual","nome":"Ritual","ic":"pentacle","cor":"#e07ad0","eco":"salao","dentro":2,"trilha":"dread","camadas":[
  {"s":"canto","v":1},{"s":"treva","v":0.7},{"s":"fogo_grande","v":0.4},
  {"d":["gongo"],"nome":"Gongo","cada":[24,60],"v":0.28,"longe":0.3},{"d":["sussurro"],"nome":"Sussurros","cada":[14,38],"v":0.2,"longe":0.4},{"d":["tambor"],"nome":"Tambores","cada":[30,75],"v":0.26,"longe":0.5}]},
 {"id":"vulcao","nome":"Vulcão","ic":"volcano","cor":"#ff6a45","eco":"caverna","dentro":0,"trilha":"battle","camadas":[
  {"s":"lava","v":0.8},{"s":"fogo_grande","v":0.6},{"s":"rumor","v":0.9},
  {"d":["explosao_longe"],"nome":"Explosões ao longe","cada":[16,45],"v":0.34,"longe":0.4},{"d":["pedras_caem"],"nome":"Pedras caindo","cada":[20,55],"v":0.24,"longe":0.5},{"d":["chiado"],"nome":"Vapor","cada":[14,40],"v":0.18,"longe":0.3}]}
]},
{"grupo":"Os seis ambientes do Atlas, sozinhos","atlas":1,"itens":[
 {"id":"a_floresta","nome":"Floresta calma","ic":"forest","cor":"#8fd18a","eco":"nenhum","dentro":0,"camadas":[{"s":"floresta_dia","v":1}]},
 {"id":"a_fogueira","nome":"Fogueira","ic":"campfire","cor":"#ffb05a","eco":"nenhum","dentro":0,"camadas":[{"s":"fogueira","v":2}]},
 {"id":"a_tempestade","nome":"Tempestade","ic":"lightning-storm","cor":"#8fa8ff","eco":"nenhum","dentro":0,"camadas":[{"s":"tempestade","v":1}]},
 {"id":"a_praia","nome":"Ondas na praia","ic":"wave-crest","cor":"#79c6f2","eco":"nenhum","dentro":0,"camadas":[{"s":"mar","v":1}]},
 {"id":"a_pantano","nome":"Pântano à noite","ic":"swamp","cor":"#9fc36a","eco":"nenhum","dentro":0,"camadas":[{"s":"pantano","v":0.8}]},
 {"id":"a_caverna","nome":"Caverna","ic":"cave-entrance","cor":"#9fb4c9","eco":"nenhum","dentro":0,"camadas":[{"s":"caverna","v":1.2}]}
]}
];
