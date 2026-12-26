/* Aventura de demonstração para o banco falso (dev/falso.js). */
window.FALSO_CENAS = [
 {
  "title": "A Primeira Noite",
  "place": "Moinho dos Okk",
  "when": "Noite 1",
  "kind": "Combate",
  "time": "45 min",
  "budget": "Orçamento 5 de 14 pontos",
  "summary": "O sino toca à meia-noite, Bertrão é chamado para a água, e o grupo enfrenta os Afogados e Rolf, o caçador que veio antes.",
  "notes": [
   {
    "title": "A cena",
    "open": true,
    "text": "O Moinho dos Okk fica na ponta da vila, onde um canal de maré encontra o brejo. A roda gira devagar. Bertrão faz café sem parar, depois reza e depois chora.\n\nÀ meia-noite, [[Sino abafado]] um toque vem de baixo d'água. Bertrão se levanta como sonâmbulo e caminha para a porta que dá para o canal."
   },
   {
    "title": "Segurar Bertrão",
    "open": true,
    "text": "- Força, Dificuldade 12, ou convencê-lo a voltar (Presença, Dificuldade 14).\n- Se ninguém agir, ele sai e mergulha no canal."
   },
   {
    "title": "O combate",
    "open": false,
    "text": "- **Os Afogados saem do canal.** Quatro corpos inchados sobem pela margem. Um deles, de cicatriz no queixo, é **Rolf**, o caçador de quem Dona Sedra falou. No cinto, uma plaquinha de madeira com o selo do Posto do Corvo.\n- **O sino ainda toca.** A cada Medo gasto, ele dá um novo toque. No terceiro, os Afogados restantes recuam. Se Rolf cair antes, os demais se desfazem em lama.\n- **Reforços.** Gastando 1 Medo, um segundo grupo sobe do canal.\n- **Afogamento a seco.** Quando o Ataque em Grupo acerta, o alvo faz uma Reação de Força (Dificuldade 12). Em falha, marca 1 Estresse."
   },
   {
    "title": "Depois do combate",
    "open": false,
    "text": "**Se Bertrão for salvo:** ele desaba e confessa uma parte: \"Eu só fiz os nós.\" Marque 1 ponto em A Confissão para a cena 6.\n\n**Se Bertrão for perdido:** os Afogados o levam, e ele volta na cena 6 como mais um Afogado.\n\n**Fim da cena:** quando o sino se cala, o grupo vê uma luz pequena se afastando pela passarela do brejo: uma vela e uma menina de camisola caminhando sem olhar para trás."
   },
   {
    "title": "Perguntas para a mesa",
    "open": false,
    "text": "- O que você faz primeiro enquanto o sino toca e Bertrão se levanta como sonâmbulo?\n- O que você reconhece em Rolf, o caçador que veio antes de vocês?\n- O que você vê no rosto de Bertrão quando ele volta a si?"
   }
  ],
  "cues": [
   {
    "id": "sino",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "passos",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "batida",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "trovao",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "respingo",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "porta",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "tres",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "chuva",
    "kind": "amb",
    "src": "synth"
   },
   {
    "id": "vento",
    "kind": "amb",
    "src": "synth"
   },
   {
    "id": "canal",
    "kind": "amb",
    "src": "synth"
   },
   {
    "id": "roda",
    "kind": "amb",
    "src": "synth"
   }
  ],
  "countdown": {
   "name": "Toques do sino",
   "max": 3,
   "value": 0,
   "cue": "sino",
   "done": "No terceiro toque, os Afogados restantes recuam para o canal."
  },
  "fear": 0,
  "vol": 0.92,
  "foes": [
   {
    "id": "afogados",
    "name": "Afogados",
    "tag": "Lacaio",
    "stats": "Dif. 10 · Atq +0 · 2 de dano físico, em grupo",
    "hp": 0,
    "stress": 0,
    "mins": 4,
    "ren": 4,
    "ref": 1,
    "atks": [
     {
      "n": "Ataque em grupo",
      "b": 0,
      "dmg": "2",
      "note": "Uma jogada para o grupo; cada acerto causa 2 físico, somados."
     }
    ],
    "feats": "- **Lacaio (4).** Cai com qualquer dano. A cada 4 de dano, derrote mais um.\n- **Ataque em Grupo.** Uma jogada compartilhada; cada acerto causa 2 físico, somados.\n- **Afogamento a seco.** Reação de Força (Dif. 12) ou 1 Estresse.",
    "hpv": 0,
    "stv": 0,
    "toks": [
     0,
     0,
     0,
     0
    ]
   },
   {
    "id": "rolf",
    "name": "Rolf, o Caçador Afogado",
    "tag": "Líder",
    "stats": "Dif. 12 · Limiares 7/13 · Atq +2",
    "hp": 6,
    "stress": 3,
    "mins": 0,
    "ren": 0,
    "ref": 0,
    "atks": [
     {
      "n": "Balestra enferrujada",
      "b": 2,
      "dmg": "1d8+2",
      "note": "Longe, físico."
     },
     {
      "n": "Arrastar",
      "b": 2,
      "dmg": "1d6+2",
      "note": "Corpo a corpo. Em sucesso, o alvo fica Preso (Dif. 12)."
     }
    ],
    "feats": "- **Convocar os Afogados** (1 Medo). Um grupo sobe do canal.\n- **Cai em lama.** Se Rolf cai, os demais Afogados se desfazem.",
    "hpv": 0,
    "stv": 0,
    "toks": []
   }
  ],
  "tracks": [
   {
    "name": "Tensão crescente",
    "terms": "horror ambient · dark orchestral tension",
    "url": "https://open.spotify.com/intl-pt/track/46FnQpc9GaNdNRsJvIofwr?si=15189fa2d9454f53"
   },
   {
    "name": "Depois do sino",
    "terms": "quiet, aftermath",
    "url": "https://open.spotify.com/track/0"
   }
  ],
  "mi": 0,
  "upImages": [
   {
    "id": "i1",
    "caption": "O moinho à noite",
    "path": "demo/i1.svg"
   },
   {
    "id": "i2",
    "caption": "Os Afogados saem do canal",
    "path": "demo/i2.svg"
   },
   {
    "id": "i3",
    "caption": "Rolf, o caçador que veio antes",
    "path": "demo/i3.svg"
   },
   {
    "id": "i4",
    "caption": "O sino debaixo d'água",
    "path": "demo/i4.svg"
   }
  ],
  "combos": [
   {
    "id": "c1",
    "name": "Noite no canal",
    "ids": [
     "chuva",
     "vento",
     "canal"
    ]
   },
   {
    "id": "c2",
    "name": "O sino chama",
    "ids": [
     "sino",
     "canal"
    ]
   }
  ]
 },
 {
  "title": "A capela sem porta",
  "place": "Capela de Sinoeira",
  "when": "Manhã 2",
  "kind": "Investigação",
  "time": "30 min",
  "budget": "",
  "summary": "O grupo procura quem amarrou os nós do sino e encontra a confissão de Bertrão pela metade.",
  "notes": [
   {
    "title": "O que se vê",
    "open": true,
    "text": "A porta foi arrancada por dentro. O altar está seco, mas o chão guarda pegadas molhadas que **não levam a lugar nenhum**."
   },
   {
    "title": "Pistas",
    "open": true,
    "text": "- Um nó de marinheiro igual ao do sino.\n- Três velas novas, acesas hoje.\n- O nome de Dona Sedra riscado do livro de registros."
   }
  ],
  "tracks": [],
  "mi": 0,
  "combos": [],
  "cues": [
   {
    "id": "vento",
    "kind": "amb",
    "src": "synth"
   },
   {
    "id": "porta",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "batida",
    "kind": "fx",
    "src": "synth"
   }
  ],
  "upImages": [
   {
    "id": "jcapela",
    "caption": "A capela, vista de cima",
    "path": "demo/capela.jpg"
   }
  ],
  "countdown": null,
  "foes": [],
  "fear": 0,
  "vol": 0.92
 },
 {
  "title": "A menina da vela",
  "place": "Passarela do brejo",
  "when": "Noite 2",
  "kind": "Exploração",
  "time": "25 min",
  "budget": "",
  "summary": "Uma luz pequena anda pelo brejo. Quem a segue sem falar chega ao outro lado.",
  "notes": [
   {
    "title": "A passarela",
    "open": true,
    "text": "São noventa passos de tábua podre. A cada trinta, alguém chama um personagem pelo nome."
   }
  ],
  "tracks": [],
  "mi": 0,
  "combos": [],
  "cues": [
   {
    "id": "vento",
    "kind": "amb",
    "src": "synth"
   },
   {
    "id": "porta",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "batida",
    "kind": "fx",
    "src": "synth"
   }
  ],
  "upImages": [],
  "countdown": null,
  "foes": [],
  "fear": 0,
  "vol": 0.92
 },
 {
  "title": "Dona Sedra conta tudo",
  "place": "Casa de Sedra",
  "when": "Manhã 3",
  "kind": "Social",
  "time": "20 min",
  "budget": "",
  "summary": "Sedra sabe quem jogou o sino na água e por quê.",
  "notes": [
   {
    "title": "O que ela quer",
    "open": true,
    "text": "Que o grupo devolva o sino **antes** da próxima maré."
   }
  ],
  "tracks": [],
  "mi": 0,
  "combos": [],
  "cues": [
   {
    "id": "vento",
    "kind": "amb",
    "src": "synth"
   },
   {
    "id": "porta",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "batida",
    "kind": "fx",
    "src": "synth"
   }
  ],
  "upImages": [
   {
    "id": "jtaverna",
    "caption": "A casa de Sedra",
    "path": "demo/taverna.jpg"
   }
  ],
  "countdown": null,
  "foes": [],
  "fear": 0,
  "vol": 0.92
 },
 {
  "title": "O sino debaixo d'água",
  "place": "Fundo do canal",
  "when": "Noite 3",
  "kind": "Clímax",
  "time": "60 min",
  "budget": "",
  "summary": "O último mergulho.",
  "notes": [
   {
    "title": "Embaixo",
    "open": true,
    "text": "O ar dura quatro rodadas. Depois disso, cada rodada custa 1 Estresse."
   }
  ],
  "tracks": [],
  "mi": 0,
  "combos": [],
  "cues": [
   {
    "id": "vento",
    "kind": "amb",
    "src": "synth"
   },
   {
    "id": "porta",
    "kind": "fx",
    "src": "synth"
   },
   {
    "id": "batida",
    "kind": "fx",
    "src": "synth"
   }
  ],
  "upImages": [],
  "countdown": null,
  "foes": [
   {
    "id": "sineiro",
    "name": "O Sineiro",
    "tag": "Solo",
    "stats": "Dif. 12 · Limiares 7/13 · Atq +2",
    "hp": 9,
    "stress": 5,
    "mins": 0,
    "ren": 0,
    "ref": 0,
    "atks": [
     {
      "n": "Balestra enferrujada",
      "b": 2,
      "dmg": "1d8+2",
      "note": "Longe, físico."
     },
     {
      "n": "Arrastar",
      "b": 2,
      "dmg": "1d6+2",
      "note": "Corpo a corpo. Em sucesso, o alvo fica Preso (Dif. 12)."
     }
    ],
    "feats": "- **Convocar os Afogados** (1 Medo). Um grupo sobe do canal.\n- **Cai em lama.** Se Rolf cai, os demais Afogados se desfazem.",
    "hpv": 0,
    "stv": 0,
    "toks": []
   }
  ],
  "fear": 0,
  "vol": 0.92
 }
];
window.FALSO_ARQ = {"demo/i1.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 400\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#0c1a23\"/><stop offset=\"1\" stop-color=\"#1f4046\"/></linearGradient></defs><rect width=\"640\" height=\"400\" fill=\"url(#g)\"/><circle cx=\"520\" cy=\"86\" r=\"52\" fill=\"#e9e3c8\" opacity=\".12\"/><circle cx=\"520\" cy=\"86\" r=\"32\" fill=\"#e9e3c8\" opacity=\".92\"/><rect y=\"300\" width=\"640\" height=\"100\" fill=\"#091317\"/><path d=\"M0 322 Q80 312 160 322 T320 322 T480 322 T640 322\" stroke=\"#2c5a62\" fill=\"none\" stroke-width=\"2\"/><path d=\"M0 352 Q80 342 160 352 T320 352 T480 352 T640 352\" stroke=\"#1f4249\" fill=\"none\" stroke-width=\"2\"/><polygon points=\"170,300 192,140 292,140 314,300\" fill=\"#05090c\"/><polygon points=\"180,142 242,86 304,142\" fill=\"#05090c\"/><rect x=\"232\" y=\"186\" width=\"22\" height=\"30\" fill=\"#d9a94f\"/><g transform=\"translate(346 252)\" stroke=\"#05090c\" stroke-width=\"7\" fill=\"none\"><circle r=\"48\"/><path d=\"M-48 0H48M0-48V48M-34-34L34 34M34-34L-34 34\"/></g></svg>","demo/i2.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 400\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#0c1a23\"/><stop offset=\"1\" stop-color=\"#1f4046\"/></linearGradient></defs><rect width=\"640\" height=\"400\" fill=\"url(#g)\"/><circle cx=\"320\" cy=\"76\" r=\"58\" fill=\"#e9e3c8\" opacity=\".1\"/><rect y=\"226\" width=\"640\" height=\"174\" fill=\"#0a161a\"/><g fill=\"#05090c\"><rect x=\"92\" y=\"150\" width=\"36\" height=\"76\" rx=\"14\"/><circle cx=\"110\" cy=\"134\" r=\"17\"/><rect x=\"214\" y=\"166\" width=\"36\" height=\"62\" rx=\"14\"/><circle cx=\"232\" cy=\"150\" r=\"17\"/><rect x=\"352\" y=\"142\" width=\"36\" height=\"84\" rx=\"14\"/><circle cx=\"370\" cy=\"126\" r=\"17\"/><rect x=\"470\" y=\"160\" width=\"36\" height=\"68\" rx=\"14\"/><circle cx=\"488\" cy=\"144\" r=\"17\"/></g><path d=\"M60 232 Q110 224 160 232 T260 232 T360 232 T460 232 T560 232\" stroke=\"#2c5a62\" fill=\"none\" stroke-width=\"2\"/><path d=\"M0 290 Q80 280 160 290 T320 290 T480 290 T640 290\" stroke=\"#1f4249\" fill=\"none\" stroke-width=\"2\"/></svg>","demo/i3.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 400\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#0c1a23\"/><stop offset=\"1\" stop-color=\"#1f4046\"/></linearGradient></defs><rect width=\"640\" height=\"400\" fill=\"url(#g)\"/><circle cx=\"480\" cy=\"96\" r=\"46\" fill=\"#e9e3c8\" opacity=\".1\"/><path d=\"M320 70 C268 70 248 126 248 184 L226 400 H414 L392 184 C392 126 372 70 320 70Z\" fill=\"#05090c\"/><ellipse cx=\"320\" cy=\"150\" rx=\"26\" ry=\"32\" fill=\"#16262b\"/><rect x=\"266\" y=\"250\" width=\"108\" height=\"9\" fill=\"#0b161a\"/><rect x=\"338\" y=\"254\" width=\"20\" height=\"28\" rx=\"3\" fill=\"#8f6a2a\"/><path d=\"M392 230 L520 196\" stroke=\"#05090c\" stroke-width=\"8\" stroke-linecap=\"round\"/><path d=\"M468 176 Q500 196 478 226\" stroke=\"#05090c\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\"/></svg>","demo/i4.svg":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 640 400\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#10303a\"/><stop offset=\"1\" stop-color=\"#050d10\"/></linearGradient></defs><rect width=\"640\" height=\"400\" fill=\"url(#g)\"/><g fill=\"none\" stroke=\"#6fb4ba\" stroke-width=\"2\" opacity=\".6\"><circle cx=\"150\" cy=\"260\" r=\"9\"/><circle cx=\"178\" cy=\"210\" r=\"5\"/><circle cx=\"500\" cy=\"230\" r=\"11\"/><circle cx=\"470\" cy=\"170\" r=\"6\"/><circle cx=\"520\" cy=\"120\" r=\"4\"/></g><path d=\"M320 96 C252 96 232 164 232 222 C232 260 212 280 192 300 H448 C428 280 408 260 408 222 C408 164 388 96 320 96Z\" fill=\"#7a5a22\"/><path d=\"M268 130 C246 160 246 210 252 250\" stroke=\"#b88a36\" stroke-width=\"8\" fill=\"none\" opacity=\".55\" stroke-linecap=\"round\"/><circle cx=\"320\" cy=\"320\" r=\"20\" fill=\"#7a5a22\"/><path d=\"M320 96 C298 66 342 44 318 10\" stroke=\"#1d1a12\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\"/></svg>"};
