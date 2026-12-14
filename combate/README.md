# Combate tático (prévia "Batalha na Vila")

Fontes da prévia do combate tático do Hollow Table. Este ramo (`combate`) é separado do app: o GitHub Pages publica só o `main`, então nada daqui vai ao ar sem um merge aprovado pelo Gabriel.

- Plano, etapas e andamento: documento "Combate tático — plano até o nível 5" (Claude Docs).
- Prévia publicada: artefato "Batalha na Vila".

## Montar e testar

Os scripts esperam as fontes em `/tmp/vila`:

```
mkdir -p /tmp/vila && cp -r combate/. /tmp/vila/
python3 /tmp/vila/montar_pagina.py          # gera /tmp/vila/index.html e teste.html, idênticos (com doctype, UTF-8 e viewport)
python3 /tmp/vila/teste.py /tmp/vila/teste.html /tmp/vila/ui/x.png /tmp/vila/c_batalha.py
```

Numa máquina nova falta o three.js para os testes (a prévia o carrega do CDN):

```
cd /tmp/vila && npm pack three@0.128.0 && tar xzf three-0.128.0.tgz && mkdir -p three-r128/build && cp package/build/three.min.js three-r128/build/
```

Se o Chromium mudar de versão, acerte o caminho em `teste.py` e `foto.py` (veja `ls /opt/pw-browsers`).

`teste.py` usa Playwright com SwiftShader (tela 1200x900); `foto.py` aceita largura, altura e modo de toque.

Antes de publicar ou marcar uma etapa como Feita, a bateria inteira tem que passar:

```
python3 /tmp/vila/bateria.py c_novo1 c_novo2     # os cenários novos da etapa entram como argumentos
```

Ela termina com `bateria ok` ou `bateria FALHOU: ...`. Com falha, nada é publicado nem marcado Feita.

A bateria leva perto de uma hora, e um programa deixado em segundo plano pode ser parado quando a conversa espera uma resposta. Para rodar em pedaços de até 10 minutos: `python3 /tmp/vila/bat_parte.py -1 0` (testes de node) e depois `python3 /tmp/vila/bat_parte.py I J` para os cenários de I a J da lista (0 9, 9 18, ...). Vale como a bateria inteira quando todos os pedaços dão OK.

## Arquivos

- `casca.html`: a página (estilos, painéis, menu, opções); `montar_pagina.py` embute fontes, sprites, efeitos e scripts.
- `criaturas.js`: fichas das criaturas do SRD 5.1, GERADO por `gera_criaturas.py` a partir de `srd/monstros_srd.json` (não editar à mão; veja `srd/LEIA.md`).
- `dados5e.js`: catálogo e contas do criador do app, GERADO por `gera_dados.js` (não editar à mão); `fichas.js`: monta fichas e converte em combatente; `troca.js`: a tela Trocar personagem.
- `blocos.js`: blocos de regra sem desenho (condições, vantagem, salvaguarda, dano por tipo, áreas, descanso); teste: `node t_blocos.js`.
- `t_fichas.js`: teste das fichas sem navegador (`node t_fichas.js`); `herois_antes.json`: os números de referência dos 5 heróis.
- `regras.js`: regras de D&D 5e (2014) e as fichas dos monstros; `jogo.js`: o jogo (turnos, menu, mapa, IA, câmera).
- `original.html`: o motor do mapa (three.js r128); `folhas.js` + `sheets.json`: sprites; `fx/`: efeitos; `icones.js`: ícones.
- `pecas/`, `pecas.py`, `miniatura.js`: peças do editor de miniatura do app e o montador dos bonecos (etapa 5b).
- `c_*.py`: cenários de teste (`c_acao_base.py` e `c_cond_base.py` são as bases).

## Guia técnico (leia antes de mexer)

### jogo.js
- Unidades em `U`. Cada uma tem `team` ('a' heróis, 'b' monstros), `fi` (ficha de regras.js), `hp`/`hpMax`, `x`/`z`, `mov` (casas que sobram), `acao`, `bonus`, `reacao`, `ataquesRest` (Ataque Extra em andamento), `acaoExtra` (Velocidade), `ef` (efeitos ativos: escondido, desengajou, esquivando, dormindo, paralisado, voo, aranha, lento, bencao...), `conc` (concentração), `rec` (recursos por descanso) e `alt` (altura do desenho, usada na linha de visão).
- Turno: `inicioDeTurno(u)` → o jogador age pelo menu ou pelo mapa → `proximoTurno(u)`. Ação do jogador sempre por `acao(fn)` (marca busy, re-arma o Ataque Extra, redesenha); coisas com atraso por `agenda(fn, ms)`.
- Gasto de recursos só pelos caminhos que já existem: `gastaAcao(u)`, `consomeAtaque(u)`, `u.bonus = false`, `u.reacao = false`, `gastaEspaco(u, magia)`.
- Menu: `paginaPrincipal(u)` monta a lista com `item(rótulo, detalhe, ok, fn, dica, {sec, grupo, custo: 'a'|'b'|'r'|'l', realce})`; `desenhaMenu()` e `listaMenu()` desenham.
- Mapa: clique livre em `livreDe(k)` e `executaLivre(a)`; modos de mira em `entraModo(m)`, `tocaNoModo`, `valido` e `previa`.
- Combate: `atacar(u, alvo, arma, opt)`, `vantagemDe`, `bonusAtaque`, `ca(alvo)`, `dano(alvo, qtd, tipo, fonte, opt)`, `caiu(u)`. Magias: `conjurar(u, id, ...)`, `alvosValidos(u, m)`, `motivoMagia`.
- Visão e esconder: `visaoP`, `linhaDeVisao`, `vistoPor`, `checaVisao`, `revela`. Ao listar alvos, caminhos e prévias, filtre com `ocultoDe(o, time)`; para desenhar, use `mostraU(u)`.
- IA: `ia(u)` → `iaTurno` e `iaBonus`, que só usam o que sobrou do turno.
- Efeitos: `fx(nome, ...)` toca uma folha de `fx/meta.json`; `flutua(u, texto, cor)` faz os números no estilo FFT; `fxStatus` mostra estados.
- Câmera: `focoTurno`, `focus`, `segue`, `zoom`, `rotate`.
- Ganchos de teste: `window.__G` (estado, menu, escolhe, toca, forca...), usados por `c_base.py`.

### regras.js (R5)
- `FICHAS` (fichas de exemplo), `MG` (magias), `d20`, `rolar`, `dist`, `distPes3`, `adjacente`, `caminhos` (Dijkstra com diagonais 5-10-5, alturas, escalada, fogo e água; o ocupante de uma casa é lido por `o.time || o.team`) e `rota`.
- Regras de D&D 5e de 2014, as mesmas do criador do app (`dnd5e-dados.js` no main).

### fichas.js (FICHA5) e dados5e.js (CRIADOR5)
- `FICHA5.monta(cfg)` → estado S do criador, completo (`cfg`: cls, sub, race, sr, lvl, nome, vis e o que o jogador mudou: base, ra, asi, rfeat, sk, exp, ch, truques, magias; `itens` troca o kit inicial). `CRIADOR5.ficha(S)` → ficha do app (`name`, `sheet`, `items`), pelo próprio código do criador. `FICHA5.combatente(f)` → o formato de `R5.FICHAS`; é por aqui que as fichas reais entram. `FICHA5.cria(cfg)` faz os três. `FICHA5.problemas(S)` usa a validação do criador (vazio = válida).
- O combatente é calculado uma vez, em `combatente()`: habilidade nova liga um campo ali (`rec`, `bonus`, `extra`...) e o jogo lê de `u.fi`. O que ainda não é jogável fica em `fi.caracts` e `fi.magiasOutras` (só na ficha completa).
- Magia nova em `R5.MAGIAS` com o `en` igual ao do criador passa a valer para todas as fichas sozinha (`FICHA5.AUTO`).
- No jogo, leia a magia de alguém com `mgDe(u, id)` (dado do truque pelo nível, círculo do pacto do bruxo) e CD/ataque com `cjDe(u, id)` (truque da raça pode usar outro atributo); não use `MG[id]` nem `u.fi.conjurador` direto.
- `trocaUnidade(u, cfg)` troca o herói no meio da batalha; o grupo fica em `localStorage` (`vila.grupo`). `u.slot` é o herói de exemplo da vaga; `u.F` é a miniatura.

### Blocos de regra (B5, em blocos.js, e os aplicadores em jogo.js)
Magia, habilidade e traço novos usam estes blocos; não mexa em `u.ef` de condição na mão.
- Condição ou efeito: `poeEf(u, chave, {fonte, conc, dur, salva, gat, resist, imune, vuln})` e `tiraEf(u, chave, mensagem)`. `dur: {n, u, quando}` acaba depois de n começos (`inicio`) ou fins (`fim`) de turno de `dur.u` (o fim do turno em curso não conta). `salva: {atr, cd, quando, nome}` refaz a salvaguarda a cada turno. `gat: {quando, dano|cura, tipo, salv, cd, metade, nome}` é dano ou cura a cada turno. `conc: true` liga à concentração de `fonte`.
- As 15 condições estão em `B5.COND`, por propriedade (incap, parado, ataca, contra, falhaFD...). Pergunte pela propriedade (`B5.tem(u.ef, 'incap')`, `podeAgir(u)`, `ve(u, o)`), não pelo nome. A ficha imune usa `fi.imuneCond`. `dormindo` (magia Sono) vale como inconsciente.
- Vantagem: `vantagemDe` junta motivos a favor e contra; um de cada se anulam, sejam quantos forem. Teste de atributo: `R5.d20(vantTeste(u))`. Salvaguarda: sempre `salvaguarda(u, atr, cd, título)`.
- Dano: `dano(alvo, qtd, tipo, fonte, {partes: [{q, tipo}]})` já aplica imunidade, resistência, vulnerabilidade e PV temporários (`u.pvt`, `poePVT`).
- Área: magia com `area: {forma, tam, larg, de}` (cone, linha, cubo, esfera, cilindro; pés) e `alvo: 'direcao'` (sai de quem usa) ou `'ponto'`; com `salv`, `dano`, `metade`, `cond: {k, n, quando, salva}` e `fx` ela já funciona inteira (prévia, aliados na área, cobertura). Exemplos em `c_areas.py`.
- Concentração com prazo: `rod` na magia (rodadas). Recursos por descanso: `B5.VOLTA` e `descansa(u, 'curto'|'longo')`; dados de vida em `u.dv`.
- Testes de regra: comece por `c_cond_base.py` (fila plana, `G(js)`, `confere`) ou por `c_acao_base.py` (mapa inteiro, `so(...)` tira da batalha quem não participa, `d20(15, [3, 17])` escolhe os próximos d20, `item(rótulo)` lê o item do menu).

### Ações (etapa 3)
- Disputa de perícias: `disputa(a, perícia, b, [perícias de b], título)`; quem age precisa passar do outro (empate: fica como estava) e o alvo usa a melhor perícia da lista. A chance vem de `prevDisputa`. Testes de atributo sempre por `rolaTeste(u)` (consome a ajuda de Ajudar) e bônus de perícia por `perDe(u, k)`.
- Agarrar, Empurrar e Derrubar substituem um ataque (`consomeAtaque`): alvo a 1,5 m e no máximo um tamanho maior (`fi.tam`, `B5.tamN`). O agarrão é o efeito `agarrado` com `fonte`; `checaAgarres()` o desfaz quando quem agarra fica incapacitado ou o agarrado sai do alcance (chame depois de qualquer teleporte ou movimento forçado). Quem arrasta anda com metade do deslocamento (`arrastaLento`) e não salta.
- Empurrão: `destinoEmpurrao(u, t)` diz para onde (ou por que não: parede, obstáculo, quina, alguém atrás, beira do mapa) e `moveForcado(t, x, z)` move sem ataque de oportunidade, com fogo, queda (`caiDeAltura`: 1d6 a cada 3 m e caído) e ações preparadas.
- Mira genérica: `entraModo({tipo: 'alvo', nome, alvos, msg, prevDe(t), faz(t)})` serve para qualquer ação com alvo (agarrar, empurrar, ajudar, poção, kit, óleo).
- Ajudar: efeitos `distraido` (no inimigo; vale para o 1º ataque de um aliado) e `ajudado` (no aliado; próximo teste), até o próximo turno de quem ajudou.
- Preparar: efeito `preparado` (`{tipo: 'arma', arma}` ou `{tipo: 'magia', id}`); `preparadosAntes(o)` antes de cada passo e `disparaPreparados(o, antes)` depois (andar, arrastar, empurrar, teleporte). A magia preparada já gastou o espaço e segura a concentração (`efeito: 'preparada'`); ao soltar, `conjurar(..., {preparada: true})`.
- Salto em distância: no caminho (`R5.caminhos` com `salto` = Força); `run` conta as casas andadas antes (2 = corrida de 3 m). Só por cima de água ou de vão mais baixo; pouso em terreno difícil pede Acrobacia CD 10.
- Armas: `a.leve`, `a.arremesso` ([normal, longo]), `a.consome` e `a.qtd` vêm de `fichas.js`. Quantas sobram: `u.qtd[id]` (`temArma`); arremessada vira `arremessada(a)` e cai em `CHAO` (`soltaArremesso`, `pega`, `chaoPerto`). Duas armas: `u.atacouLeve` e `outraMao(u)`; o dano da outra mão é `a.danoOff`. Desarmado: `desarmadoDe(u)`.
- Mãos: `maosLivres(u)` = 2 − escudo − cada criatura agarrada por ele (feras não contam). `maosOk(u, arma)` (duas mãos precisa de 2, uma mão de 1, desarmado de 0) entra em `temArma`, então vale para menu, alcance, IA e ataque de oportunidade; Agarrar e a outra mão também pedem mão livre. Versátil: `porMaos(u, arma)` troca para `danoUma` quando a outra mão está ocupada (fichas.js guarda `danoUma`, `danoDuas`, `duasMaos`).
- Cobertura: `cobertura(ox, oz, alt, alvo, excluídos, time)` (meia +2, três quartos +5, total) e `coberturaAtaque(u, alvo, arma)`; soma na CA e na salvaguarda de Destreza (magia com `ignoraCob` não conta; em área, conta a partir do centro).
- Objetos: `usaPocao(u, bonus)`, `usaKit`, `socorros` (Medicina CD 10), `jogaOleo` (efeito `oleo`: +5 no próximo dano de fogo, em `dano`). Recursos `kit` e `oleo` vêm dos itens da ficha.

### Reações (etapa 4)
- Nove momentos chamam `reage(momento, contexto)`: `sofre` (antes de o dano ser aplicado, etapa 7), `antes` (antes da jogada de ataque), `jogada` (depois da jogada, antes do resultado), `atingido`, `dano` (ao sofrer dano), `erra` (quando um inimigo erra), `conjura`, `move` (fase `sai`: sair do alcance; fase `chega`: chegar ao alcance) e `cai`. Os ganchos estão em `atacar`, `danoBase`, `conjurar` (e nos Mísseis Mágicos), `andar`, `disparaPreparados` e `caiDeAltura`.
- Reação nova = uma entrada em `REACOES`: `{nome, mom, tem(u), pode(r, c), vale(r, c), diz(r, c), prev(r, c), usa(r, c), txt}`. `usa` muda o contexto: `c.neg`/`c.pos` (vantagem), `c.mod` e `c.mods` (total da jogada), `c.caTot`, `c.caMais` e `c.fimTxt` (CA), `c.metade` (dano pela metade, antes da resistência), `c.anula` (magia ou queda). Magia de reação: `magia: id` e `tempo: 'reacao'` em `R5.MAGIAS`; aparece no menu com o losango, sem ser escolhida.
- Gasto: `reage` já tira a reação (`u.reacao = false`) e confere `reacaoLivre(u)`; uma por rodada. A ordem é a da iniciativa.
- Ajuste por personagem: `ajusteDe(u, k)` → `perguntar` (padrão dos heróis), `sempre` (padrão dos monstros) ou `nunca`; muda na ficha completa (bloco Reações) e fica em `localStorage` (`vila.reacoes`). Perguntar só pergunta quando `vale` (a reação muda o resultado).
- Magia de área preparada (`areaPreparada`): depois de Usar, `escolhePontoReacao` deixa escolher o ponto (ou a direção) no mapa mesmo com o jogo ocupado (`pontoR` recebe os toques antes do `busy`), começando no inimigo que chegou e avisando quando a área pega aliados; Não soltar devolve a reação e guarda a magia. Nos testes, `reaTeste = 'sempre'` solta no inimigo que chegou; `__G.pontoR()` diz se a escolha está aberta.
- A pergunta (`perguntaReacao`, painel `#reage`) mostra o que aconteceu, o que a reação faria, Usar e Não usar (Enter e Esc também).
- Testes: `__G.rapido()` também liga `reaTeste = 'sempre'` (toda pergunta vira Usar, como antes da etapa 4). Para testar a pergunta: `__G.reacoes(null)`, `__G.pergunta()` (texto ou null), `__G.responde(true|false)`, `__G.ajuste(nome, k, ajuste)`. Ataque que espera pergunta tem que rodar sem `await` no `evaluate` (veja `bg` em `c_reacoes.py`). `c_momentos.py` registra reações de mentira para conferir os oito momentos.

### Criaturas (etapa 5)
- `gera_criaturas.py` traduz o recorte do SRD (feras até ND 1 e o esqueleto) para `R5.CRIATURAS`: atributos, perícias, PV, CA, deslocamentos (`voo`, `nado`, `escalada`, saltos), sentidos (texto até a etapa 5c), resistências, ataques e os efeitos do golpe (`veneno`, `derruba`, `agarra` com `contido`/`umSo`, `dano2`, `soCaido`), `multi` (Ataques Múltiplos) e `tracos`. O que o texto traz e o motor não sabe vai para `faltam`: essa criatura não entra no combate (sem soluções provisórias). Regra nova: implemente no motor, tire do `TRACOS_FALTA`/`ACOES_FALTA` e rode o gerador.
- Traços no motor: `temTraco(u, k)`: `matilha` e `frenesi` (em `vantagemDe`), `agucado` (`procurar` com vantagem e `ppDe(o)` = passiva +5 contra quem se esconde), `firme` (vantagem na salvaguarda contra cair), `rasante` (sem ataque de oportunidade voando), `escala` e `escalada` (sobe sem teste), saltos (`saltoFixo`, `saltoCorrida`, `saltoParado` no caminho).
- Investida, Bote e Investida Atropelante (`fi.investida`, `fi.bote`): `marcaReta` guarda em `u.reta` o trecho reto mais recente do movimento do turno; `investiu(u, alvo, pés)` confere se foi pelo menos essa distância em linha reta e na direção do alvo. A Investida soma o dano no golpe; depois `fimDaCarga` pede Força ou cai e, no Bote, libera `u.boteBonus` (item no menu e `iaBonus`). Implacável: `fi.implacavel` (uma vez por descanso).
- Efeitos do golpe: `efeitosDoGolpe(u, alvo, arma)`, chamado por `atacar` depois do dano. Agarrão de criatura: `agarrado` com `cd` e `arma`; `escapar` usa a CD; o `impedido` que vem do agarrão (`agarrao: 1`) sai junto.
- Ataques Múltiplos: `consomeAtaque` guarda em `u.multiRest` o que falta da combinação (mordida e garras); `temArma` bloqueia as outras armas até acabar.
- Entrar no combate: `poeCriatura(k, x, z, time)` (unidade nova, marcador, iniciativa sem tirar a vez de quem age). Opções → Pôr criatura abre a lista (`abreCriaturas`) e a casa no mapa (`escolheCasaCriatura`, pelos toques de `pontoR`). Criatura (`u.criatura`) morre a 0 PV, mesmo do lado dos heróis.
- Recarga (`a.volta`, "Recarga 5–6"): `u.carga[id]` diz se a ação está pronta; `atacar` gasta, `recarrega(u)` rola o d6 no começo do turno e `temArma` bloqueia enquanto não volta. Não confundir com `a.recarga` (a propriedade das armas de fogo/bestas, um disparo por ação).
- Teia (`a.teia`, ataque `semDano`): o golpe põe `impedido` com `teia: {cd, ca, pv, vuln, imune}` (`naTeia(t)`). Se já havia `impedido` de agarrão, a teia entra no mesmo efeito, e o fim do agarrão só tira a marca `agarrao`. Romper: `rompeTeia` (Força pura contra a CD). Atacar a teia: `armasTeia(u, t)` (a arma que alcança, com a que a teia não é imune primeiro) e `atacaTeia`, que substitui um ataque. `alcanca` não deixa gastar Teia em quem já está na teia. Andar na Teia e Sentir pela Teia ficam no texto até existir teia no chão (magia Teia, etapa 8).
- Drenar Sangue (`a.gruda`): `u.gruda = {alvo, perde, max, drenou}` na estirge. Grudada, `temArma` nega tudo e `caminhosDe` volta vazio (solta antes, gastando 1,5 m: item Soltar-se). `drena(u)` no começo do turno dela usa `perdePV` (perda de PV, não dano: sem resistência, PV temporários nem teste de concentração) e solta ao chegar em `max` ou se o alvo morrer. O alvo andando leva a estirge junto (em `andar`, como quem é arrastado); empurrão e teleporte a deixam longe e `checaGrudes` (chamado por `checaAgarres`) solta. `arrancaveis(u)`/`arranca` dão a ação de arrancar ao alvo e a quem está ao lado.
- Doença (`a.doenca`): efeito `doente` (salvaguarda de Constituição). `cura(alvo, q, fonte, naoMagica)`: com `naoMagica` (Retomar o Fôlego, dado de vida, PV do descanso longo), quem está doente não recupera. A Mesa do mestre tem Curar a doença; a queda do máximo de PV a cada 24 horas fica no texto (não acontece numa batalha).
- Fúria Sanguinária (`fi.furia`): em `atacar`, derrubar alguém a 0 PV com ataque corpo a corpo no próprio turno liga `u.furiaPode`; `furia(u)` gasta a ação bônus, soma metade do deslocamento e libera a mordida (`u.furiaAtk`); `usaFuria` corta o movimento extra que sobrou. A IA usa em `iaBonus`.
- Engolir (`fi.engolir = {arma, tam, dano, tipo}`, sapos gigantes): ação (`engolir`) com a mordida em quem ela agarra (`engolivel`). Engolido: `t.engolidoPor` (e `u.engolido` em quem engoliu), cego e impedido com a marca `engolido`. `dentro(o)` (engolido ou dentro do corpo) entra em `ocultoDe`, `occ`, `mostraU`, `reacaoLivre`, nas áreas (`pegos`) e no filtro final de `alvosValidos`: de fora ninguém alcança, de dentro só quem engoliu (corpo a corpo, em `alcanca`). Anda junto em `passo`. Ácido em `digere`, no começo do turno de quem engoliu. Morrendo quem engoliu, `soltaEngolido` deixa `t.dentroDe`; `saiDoCorpo` gasta 1,5 m e sai caído (`casaSaida`).
- Dois deslocamentos (a pé e nadando): `deslocPes(u, 'terra'|'agua')`; sem modo, o maior. `limitesNado(u)` dá ao caminho (`lim`) quanto ainda cabe em cada um: na água vale o nado, fora dela a caminhada, descontado o que já andou (`u.disparadas` conta as Disparadas do turno, que dobram os dois). Criatura com deslocamento a pé 0 só fica na água (`casaLivreCriatura`).
- Escavar (`fi.escava`, texugos): Cavar (`cava`, 1,5 m do deslocamento de escavação) só em terra ou grama (`terraCava`, também em `info().terra`). Debaixo da terra, `u.subterraneo` entra em `dentro()` (não é alvo, nem área, nem ataque de oportunidade; não ataca) e o caminho (`cava` em `R5.caminhos`) só passa por terra e grama, com o limite do deslocamento de escavação (`limitesNado`). `saiTerra` gasta 1,5 m e sai na casa de cima ou, ocupada, numa livre ao lado (`casaSaiTerra`).
- Marcador provisório: `folhaMarcador(fi)` desenha a folha em pixel (disco do tamanho da criatura com as iniciais) e `fatiaFolha` (folhas.js) recorta como as folhas de verdade. Sai quando os sprites do PixelLab forem aprovados.

### Preparação (etapa 5b)
- Antes da iniciativa, `abrePrep()` abre a formação (como no FFT): o menu (`#cmd`, fixo à esquerda ou à direita) lista os heróis (`prepHerois()`: time 'a', sem criaturas) em Na batalha e Fora da batalha, com Tirar/Pôr na batalha, Trocar personagem e Começar a batalha. No mapa, a área azul é `prepZona(x, z)` (5x5 em volta de `PREP_C`, sem água, árvore nem barril); o escolhido fica em verde, com a seta.
- Os toques no mapa vão para `prepToca` pelo `pontoR`: herói escolhe; casa azul muda o escolhido de lugar (com outro herói lá, os dois trocam; quem estava fora entra). Pôr criatura durante a preparação usa o `pontoR` e devolve para a preparação no fim; a criatura só entra na iniciativa ao começar (`poeCriatura` não mexe em `ORDEM` com `prep`).
- Quem está fora tem `u.fora`: `mostraU` dá 0 e `occ` não vê. `fechaPrep()` tira essas unidades de `U` (e da cena), renumera `u.i` e chama `comecaBatalha()` (iniciativa e primeiro turno).
- A formação fica em `localStorage` (`vila.prep`: `fora` e `pos` por vaga) e volta no Recomeçar; posição que não cabe mais vai para a primeira casa livre da área.
- Nos testes, `teste.py` e `foto.py` põem `window.__semPrep = true` (a batalha começa direto, como antes), menos nos cenários `c_formacao*` (não `c_prep*`: esse prefixo já é do Preparar). Ganchos: `__G.estado().prep`, `__G.prep()` (escolhido, na batalha com a casa, fora, tamanho da área) e `__G.prepToca(x, z, nome)`.

### Bonecos montados com as peças do app (etapa 5b)
- `pecas/` é uma cópia de `sprites/tactics` do main (camadas PNG e `manifest.json` do editor de miniatura). Para atualizar: `git checkout origin/main -- sprites/tactics` numa cópia de trabalho do main e copiar a pasta para `combate/pecas/` (os arquivos são iguais aos do app, então o git não guarda nada a mais).
- `pecas.py` (chamado por `montar_pagina.py`) gera `pecas.js` (`PECAS`): só os quadros que o combate usa (Idle, Walk, Cast, Attack, Hurt, KO, Shoot; DL e UL), numa tira por camada, mais `tinge`, `cores` e `clarao`. Fica em cerca de 1,7 MB.
- `miniatura.js` (`MINI5`) monta o boneco igual ao `tactics.js` do app: as constantes (SETS, PELES, CABELOS, TECIDOS, RACAS, PENTS, ROUPAS, CHAPEUS, ROSTO, DEF) são copiadas de lá e têm que ficar iguais; `layersFor`, a troca de cores e o fechamento de furos também. Conferido quadro a quadro contra `tools/sprites/montar.py` do main (84 quadros de 7 combinações, nenhum pixel diferente).
- `MINI5.folha(c, comMagia)` devolve a folha no formato de `folhas.js` (ataque com arco ou besta usa os 8 quadros do tiro; a linha de conjurar só para quem tem magia), guardada por combinação. `MINI5.padrao(cfg, fi)`: a raça escolhe as peças e a pele sugerida, a classe a roupa e a cabeça, a arma é a primeira da ficha (`armaDe`); `cfg.mini` guarda o que foi mudado no bloco Miniatura do Trocar personagem (`set`, `pele`, `cabelo`, `pent`, `roupa`, `tecido`, `cab`).
- No jogo, `folhaDe(slot, cfg, fi)`: herói de exemplo usa a folha dele (`sheets.json`); herói trocado usa o boneco montado. O corpo da vaga vem de `CORPO` em `troca.js`, e o feminino das classes segue o corpo (`fichas.js`).
- As peças carregam antes da batalha (`MINI5.carrega`, depois de `carregarFolhas`).

### Luz e escuridão (etapa 5c)
- Cada casa tem luz plena (2), penumbra (1) ou escuro (0): `nivelLuz(x, z)`, calculado em `grade()` a partir da luz da batalha (`luzBat`: dia, penumbra, noite; `trocaLuzBat`, guardada em `vila.luz`) e das fontes (`FONTE`: tocha, lanterna, vela, magia Luz, Iluminação do besouro), com a distância da grade (5-10-5) e sem atravessar parede (`visaoP`). A grade só é refeita quando a chave muda (luz, fontes e `visV`).
- Fontes: `u.luzes` (`{tipo}`; a magia Luz guarda `fonte`), o traço `ilumina` e `LUZ_CHAO` (luzes acesas largadas). Tocha, lanterna e vela ocupam uma mão (`luzNaMao` entra em `maosLivres`). Acender gasta a ação (`acendeLuz`, recursos `tocha`, `lanterna`, `vela` vindos dos itens), largar é livre (`largaLuz`; quem cai larga tudo em `caiu`), pegar do chão é a interação livre (`pegaLuz`). Não confundir com `acende(x, z)`, que põe fogo numa casa.
- Quem olha: `luzPara(u, x, z)` sobe um degrau dentro da visão no escuro (`dvDe`: `fi.escuro` das fichas, vindo do `dv` da raça no criador (não confundir com `fi.dv` das criaturas, que é o dado de vida), ou `sentidos.darkvision` das criaturas); `percebe(u, o)` é a percepção às cegas (`sentidos.blindsight`; com Ecolocalização, não vale surdo). `enxergaLuz(u, o)` entra em `ve` (atacar sem ver: desvantagem; não ser visto: vantagem, em `vantagemDe`; magias que pedem ver o alvo) e em `vistoPor` (no escuro dá para se esconder). Penumbra: `ppDe(o, quemSeEsconde)` -5 e Procurar com desvantagem quando todos os escondidos por perto estão na penumbra (`penumbraPara`).
- Desenho: `LUZTX`, uma textura de uma casa por texel com filtro linear (degradê suave), multiplica a cor do terreno, das construções e dos bonecos (`poeLuzMat`, por `onBeforeCompile`; nas criaturas novas também). Efeitos, marcas e números ficam fora. A chama da tocha na mão e no chão é a mesma `fx/chama` do fogo, menor (`animaChamasLuz`). O fundo da tela escurece com as classes `luz-penumbra` e `luz-noite`.
- Fogo no mapa ilumina como uma tocha (`FONTE.fogo`, decisão do Gabriel). A luz chega da fonte à casa por `luzAlcanca` (raios que não contam o obstáculo onde a fonte está, para a árvore em chamas iluminar em volta).
- Tempo (`tempo`: limpo, chuva, neve, nevoa; `trocaTempo`, guardado em `vila.tempo`): tudo levemente obscurecido (`obscuroPara` dá o motivo: penumbra, chuva forte, neve, névoa), Máscara da Natureza em qualquer lugar (`folhagem`), e a chuva forte apaga chama aberta (`chuvaApaga`: tocha, vela, o fogo do mapa; a lanterna fica) e não deixa acender (`acende(x, z)` e o menu). O desenho é um ladrilho de 96x96 (`clima/*.png`, `clima/meta.json`, feitos na bancada de efeitos do PixelLab; os ids dos efeitos estão no meta) repetido num canvas `.clima` por cima do mapa, na escala `C.PX` (`animaClima`).
- Nuvem de Tinta (polvos, `fi.tinta.raio`, recurso `tinta` por descanso): `soltaTinta` põe uma nuvem em `NUVENS` (10 rodadas). `naNuvem(x, z)` só vale nas casas de água dentro do raio; ali `luzPara` dá 0 (densamente obscurecido: a visão no escuro não ajuda) e `enxergaLuz` também falha quando a linha entre os dois cruza a nuvem (`cruzaNuvem`). Depois, `u.tintaDash` dá a Disparada como ação bônus. No desenho, as casas da nuvem ficam quase pretas na textura da luz.
- Ganchos: `__G.luz(v)`, `__G.nivelLuz`, `__G.luzPara`, `__G.ve`, `__G.luzChao`; em `forca`: `acendeLuz`, `largaLuz`, `pegaLuz`, `maosLivres`, `poeMagiaLuz`, `LUZ_CHAO`.

### Truques (etapa 6)
- Os dados em `R5.MAGIAS` ficam no 5º nível; `mgDe` tira um dado de `dano` e `danoFerido` antes do 5º e dá `raios` à Rajada Mística (`raiosNivel`: 1 ou 2).
- Mira de vários alvos (`nAlvosMagia`): `repete` (um alvo por raio, pode repetir; dispara quando completa) ou `alvos` + `perto` (até N alvos a até `perto` pés um do outro; confirma antes, se quiser). `disparaVarios` chama `conjurar(u, id, primeiro, null, {alvos})`; no ataque, um raio por alvo da lista.
- Salvaguarda com `fxS` (efeito e tinta) vai para `truqueSalva`: uma rolagem de dano para todos, `danoFerido` (Badalar dos Mortos), `falha` (`zombado`, `enregelado`, `lasca`), `infesta` (Infestação: d4 de direção, `moveForcado`) e `atrai` (Atração Elétrica: puxa e só fere se terminar a 1,5 m). `alvo: 'aoRedor'` (Estrondo, Explosão de Espadas, Palavra Radiante com `soInimigos`) conjura direto e vai para `truqueAoRedor` (todos a 1,5 m, menos quem conjura).
- Depois do acerto, `efeitosTruque`: `semCura` (Toque Arrepiante: `cura` não funciona; morto-vivo fica `arrepiado` contra quem conjurou) e `puxa` (Chicote de Espinhos, `puxaPara`/`destinoPuxao`, até Grande).
- `zombado` vale no próximo ataque (some em `atacar`), `enregelado` só no próximo ataque com arma, `lasca` tira 1d4 da próxima salvaguarda (em `salvaguarda`).
- Lâminas (`lamina`: `trovejante` ou `fogo`) vão para `laminaConj`: ataque com a arma corpo a corpo que alcança (`armaLamina`) e dano a mais em `opt.extras`. Lâmina Trovejante põe `trovejante` no alvo; `andar` chama `trovaoAoAndar` antes do primeiro passo. O salto do fogo esverdeado usa `escolheAlvoR` (painel #reage).
- Efeitos sem ataque ficam em `TRUQUE_EF` (`mg.efeito`): Golpe Certeiro (vantagem no primeiro ataque contra o alvo num turno seguinte, em `vantagemDe`/`atacar`), Proteção contra Lâminas (`dano` com `opt.comArma` corta pela metade o dano físico), Produzir Chama (`chamaMao` em `u.luzes`, item Arremessar a chama), Pedra Encantada (`u.pedras`, item Pedra Encantada, `pedraArma`), Shillelagh (`comShillelagh` em `atacar`: d8 e o melhor entre Força e o atributo de conjuração), Orientação (em `rolaTeste`) e Resistência (em `salvaguarda`).
- Rajada de Vento: `maxTam` limita o alvo e `empurra` passa por `truqueSalva` sem dano, com `empurraRajada` (movimento forçado).
- Magias num lugar (`alvo: 'lugar'`, `mg.lugar`): `casasLugar` lista as casas (alcance e visão), `LUGAR[mg.lugar]` conjura, `prevLugar` dá a prévia. O que fica no mapa mora em `MAGICO` ({tipo: fogueira | globos | mao, x, z, dono}); `fimConc` tira a fogueira e os globos, `venceMagico` tira a mão (1 minuto ou a mais de 9 m) e os globos (a mais de 36 m).
- Criar Fogueira: `info().fogo` conta a fogueira (o caminho e a IA evitam); `queimaFogueira` em quem está lá ao conjurar, entra (uma vez por turno: `pegou`) ou termina o turno nela; quem voa passa por cima. Luz de `FONTE.fogueira`.
- Controlar Chamas (`chamasEm`): fogo do mapa, luz no chão ou na mão de alguém (decisão do Gabriel); apagar, espalhar 1,5 m (`vizinhosQueimam`), dobrar ou cortar a luz (`mult`, lido por `escalaF` em `fontesLuz`). Escolhas no meio da jogada: `escolheOpcaoR` e `escolheCasaR` (nos testes, `window.__opcaoR` e `window.__casaR`).
- Menu: `itensMagico` (Mãos Mágicas, ação; Mover os globos, bônus) usa o modo genérico `{tipo: 'casa', casas, faz, prevCasa}`.
- Moldar a Terra (terra ou pedra: grama, calçamento, terra, topo da torre) e Moldar a Água (congela a água sem ninguém dentro): ficam em `MAGICO` (`terra`, `gelo`), no máximo dois de cada por quem conjurou (`limitaMolde`); `info()` lê os dois (gelo: anda, não é água, terreno difícil). Conjurar de novo na mesma casa desfaz. Decalques em pixel desenhados no código (`txMolde`), como as cinzas do fogo. A escavação de Moldar a Terra e as formas e cores das duas magias ficam fora do combate.
- Ilusão Menor (`ilusao` em `MAGICO`, uma por quem conjura, 1 minuto): quem conjura escolhe caixote, barril ou uma pessoa (`escolheOpcaoR`). O lado de quem conjura sabe (decisão do Gabriel); para os outros a imagem tapa a visão até `investiga` (ação, Investigação contra a CD) ou passar pela casa (`andar`). A visão com ilusão passa por `visaoDe(quem olha, ...)`, que põe `ILV` para `visaoP`/`raioLivre` (`linhaDeVisao`, `vistoPor`, `veCasa` e a IA usam); a cobertura (CA) ignora a ilusão, que não é de verdade. Alturas na escala dos bonecos (`ALT_IL`). Para quem os heróis já sabem, ela aparece pontilhada (`pontilha`, com programa próprio: `customProgramCacheKey` 'luzsp-ilusao', senão o uniforme do pontilhado fica o de outro material).
- Os truques só narrativos (Mensagem, Prestidigitação, Taumaturgia, Consertar, Arte Druídica, Amizade) ficam fora do combate, por decisão do Gabriel. Com isso a etapa 6 cobre os 38 truques que têm efeito no combate.

### Magias de 1º círculo (etapa 7)
- Espaço maior (decisão do Gabriel: o menu pergunta o círculo só quando há mais de um possível): `circulosPossiveis(u, id)` lista os círculos com espaço sobrando, do da magia para cima (Magia de Pacto: só o do pacto). `escolheMagia` e o Preparar passam por `perguntaCirculo`: com mais de um, abre a página `paginaCirculo` (um item por círculo, com os pips e, na dica, o que muda: `ganhoCirculo`); com um só maior que o da magia, usa esse sem perguntar. A escolha fica em `u.circEsc = {id, c}` só para aquela conjuração: `conjurar` a limpa no fim (é um invólucro de `conjurar0`), `saiModo` e `inicioDeTurno` também. Conjurar sem espaço do círculo da magia já sai no menor espaço que sobra (`espacoDe`).
- O que cresce com o círculo fica em `MAIS_CIRCULO[id](x, k)` (k = círculos acima), lido por `mgDe`; magia nova que cresce ganha uma entrada ali. `ROT_CIRC` diz como a dica mostra cada campo (`dano`, `cura`, `misseis`, `sono`, `max`, `alvos`, `raios`, `pvt`, `frio`).
- Preparar guarda o círculo em `ef.preparado.circ`; ao soltar, `conjurar(..., {preparada: true, circ})` refaz `u.circEsc`.
- Áreas: `area` + `alvo: 'direcao'` (Mãos Flamejantes, cone; Onda Trovejante, cubo) ou `alvo: 'aoRedor'` com `area` (Braços de Hadar, esfera `de: 'si'`, sem mirar) vão pelo mesmo caminho das áreas. Campos novos: `fxTinta` (tinge o efeito de cada casa), `acendeArea` (objetos inflamáveis pegam fogo se o fogo chega na casa da frente deles: a casa do objeto tapa a visão dela mesma), `empurraArea` (pés; quem falha é empurrado por `empurraCasas`, os mais longe primeiro; para na parede, em alguém ou na queda, e entra na água) e `semReacaoFalha`.
- Ataque mágico: `tipos` (Orbe Cromático: `escolheOpcaoR` escolhe o tipo; `ORBE_TIRO`, `ORBE_IMP`) e `nausea` (Raio Nauseante: Constituição ou `envenenado` até o fim do próximo turno de quem conjura).
- PV temporários: `pvt` (rolagem) em magia `si` (Vitalidade Falsa). Armadura de Agathys põe `ef.agathys = {frio}`; em `atacar`, quem acerta corpo a corpo enquanto ela tem PV temporários sofre o frio. O efeito some quando os PV temporários acabam (`danoBase`) ou são trocados por outros (`poePVT`).
- Armadura Arcana: `fi.armadura` (fichas.js: alguma armadura vestida, sem contar o escudo) e `fi.armaduraArcanaJa` (a Ilyra já começa com ela); `caArcana(u)` = 13 + Destreza (+2 do escudo), a maior entre essa e a da ficha. `ca(u)` também soma o Escudo da Fé (+2).
- Favor Divino: `ef.favorDivino` soma 1d4 radiante nos acertos com arma (em `atacar`, como a Marca do Caçador).
- Perdição: mira de até `alvos` inimigos sem distância entre eles (a mira de vários alvos sem `perto`); quem falha em Carisma ganha `ef.perdicao`, ligado à concentração. `bencaoD4(u)` junta Bênção e Perdição (`total` pode ser negativo; `perd` e `benc` separados); use `d4Chips`, `d4Rot` e `d4Log` para mostrar (o d4 da Perdição é lilás, `.dd.pd`).
- Condições por salvaguarda (`condAlvo` em `R5.MAGIAS`: `k`, `repete`, `caido`, `intMin`, `imunes`, `vantagemLuta`, `quebraDano`, `horas`, `riso`) vão por `condPorSalva`: Causar Medo, Riso Histérico de Tasha, Enfeitiçar Pessoa. Em `danoBase`: Enfeitiçar acaba com dano de quem conjurou ou dos aliados dele (`quebraDano`); o Riso pede nova salvaguarda com vantagem a cada dano (`ef.incapacitado.riso`).
- Heroísmo (`ef.heroismo = {fonte, pvt}`): `imuneCond` não deixa ficar amedrontado; `inicioDeTurno` dá os PV temporários. Faca de Gelo (`explode`): `explodeFaca` depois do ataque, acertando ou errando.
- O próximo acerto com arma (`proxGolpe` em `R5.MAGIAS`: `arma` corpo|dist|qualquer, `dano`, `tipo`, `efeito`, `dur`, `area`): conjurar põe `u.ef.proxGolpe` (concentração em si); em `atacar`, `proxGolpeVale` soma o dano e `proxGolpeEfeito` aplica e gasta: `queimando` (gat + salva de Constituição), `empurra` (`empurraCasas` 2 + caído), `medo` (amedrontado com `colerica.cd`), `vinhas` (impedido com `vinhas.cd` e gat), `espinhos` (área em volta do alvo). Os que duram passam `u.conc` para o alvo; os outros terminam a magia. `itensLivrar` põe no menu Apagar as chamas, Vencer o medo e Soltar das vinhas. `PROX_TXT` descreve cada efeito (menu, card, efeitos).
- Golpe do Zéfiro (`ef.zefiro`): sem ataque de oportunidade (`REACOES.oportunidade.pode`); no primeiro ataque com arma no próprio turno, vantagem (`vantagemDe`), +1d8 de energia e +6 casas (`atacar`, `zefA`), uma vez (`usado`).
- Bruxaria (`ef.bruxaria = {fonte, atr}`): +1d6 necrótico em qualquer acerto de quem conjurou; desvantagem nos testes do atributo: `rolaTeste(u, atr)` e `vantTeste(u, atr)` (`negTeste`) — teste novo de atributo passa o atributo. Mover a Bruxaria usa o mesmo item da Marca do Caçador.
- Magias de reação (`REACOES` com `magia: id`; o menu mostra a magia como "reação · ajuste"): Repreensão Infernal (`repreensao`, momento `dano`: quem causou o dano a até 18 m e à vista faz Destreza; `usa` é assíncrono), Absorver Elementos (`absorver`, momento novo `sofre`, chamado em `danoBase` antes da resistência, só com dano de `ELEM`; `absorvivel(c)` pega o maior; põe `ef.absorver` com `resist` até o próximo turno e `ef.absorverGolpe = {tipo, dano, turno}`, que `atacar` soma no primeiro acerto corpo a corpo desse turno e que some no fim dele) e Queda Suave (`quedaSuave`, momento `cai`: aliado a até 18 m e à vista, ou quem conjura; `c.anula`).
- Círculo da reação: quando a magia melhora em círculo maior (`MAIS_CIRCULO`) e há mais de um espaço possível, `botoesUsar` põe um botão por círculo na pergunta (o menor é o `data-r=sim`; os outros `data-c`, com o ganho no título) e o painel ganha a classe `muitos` (botões embaixo do texto). `reage` põe `r.circEsc` só durante o `usa`. No `sempre` (e nos monstros), sai no menor.
- Sussurros Dissonantes (`foge`): o caminho de salvaguarda de um alvo agora aceita `metade`; quem falha corre com a reação (`fogeSussurros`: o caminho mais longe de quem conjurou, sem queda, fogo nem água, pelo `andar`, que provoca ataques de oportunidade). Surdo passa sozinho.
- Tremor de Terra (`tremor`, `fxChao: 'estrondo'`): área em volta com `cond: {k: 'caido'}`; as casas de terra e pedra viram `MAGICO` do tipo `terra` com `tremor: 1` (terreno difícil, fora do limite de 2 do Moldar a Terra).
- Infusão Cáustica de Tasha (`acido`): quem falha na linha recebe `ef.caustico` com `gat` no começo do turno e entra nos `alvos` da concentração; Raspar o ácido fica em `itensLivrar` (tira o alvo da concentração; sem alvos, a magia acaba).
- Raio do Caos (`caos`, `raioCaos`): `atacar` aceita `opt.aposRolar(partes, crit)`, chamado depois de rolar o dano (cada parte guarda `faces`), que escolhe o tipo entre os dois d8 (`escolheOpcaoR`) e marca o salto quando empatam; o salto só vai para inimigos (a escolha é de quem conjura) e cada criatura é atingida uma vez.
- Raio de Bruxa (`raioBruxa`): acertou, `ef.raioBruxa = {fonte, turno}` no alvo e concentração; Manter o Raio de Bruxa (ação, logo abaixo da magia) causa o dano automático; `confereRaioBruxa` no fim de cada turno encerra se quem conjurou gastou a ação em outra coisa (o `turno` não é o de agora) ou se o alvo saiu dos 9 m ou da vista (`linhaDeVisao`).
- Objetos soltos no chão (`SOLTOS`, decisão do Gabriel): Opções → Pôr objeto (`escolheCasaObjeto`, `poeObjeto`) põe uma pedra numa casa; o desenho é um sprite de pixel art feito no código (`pedrinha()`, também usado como `TIRO.pedra`), sincronizado a cada quadro por `desenhaSoltos`. Entram em `objetosEm` (as Mãos Mágicas levam), na foto da jogada (`soltos`) e no `inicio` dos mapas (`a.pedra(x, z)`). No futuro, outros objetos (prato, copo...) são outros `tipo`.
- Catapulta (`lugar: 'objeto'`): toca no objeto (pedra, arma largada em `CHAO` ou luz em `LUZ_CHAO`, a até 18 m) e depois numa criatura; `vooCatapulta` faz a linha de 27 m a partir do objeto e para em árvore, barril ou subida maior que 2,5 níveis; cada criatura no caminho faz Destreza: quem falha leva o dano e o objeto para ali; quem passa deixa seguir. Só aparecem como válidos os objetos com alguém no caminho (`alvosCatapulta`).
- Ficam para as próximas partes: Passos Longos com mais alvos no círculo maior, e as magias que faltam (veja o Andamento no plano).

### Voltar e refazer a jogada (pedido do Gabriel, 14/12/2026)
- Botões ◂ Voltar e Refazer ▸ nas Opções (linha Jogada). `marcaJogada()` guarda uma foto em `JOG` (até 120) sempre que o jogo para esperando o jogador: no fim de `acao()` e em `menu()` (começo de turno, ações livres). Fotos iguais não repetem; uma jogada nova depois de voltar apaga o que dava para refazer.
- `fotoJogada()` copia cada unidade campo a campo (menos `SKIP_U`: desenho, ficha, animação), a ordem e a vez, `MAGICO` (menos os desenhos, `SKIP_M`), `FOGO`, `QUEIMADO`, o chão chamuscado (`CHAO_Q`), `CHAO`, `LUZ_CHAO`, `NUVENS`, luz e tempo. Dentro dos valores: outra unidade vira `{__u}`; o que é da ficha (armas), funções e objetos do three.js ficam por referência (`{__r}`); Set e Map viram listas.
- `poeFoto()` repõe tudo e refaz os desenhos: ilusões (`criaIlusao`), marcas de Moldar a Terra e a Água (`decalMagico`), o fogo (`acende`), a cor dos objetos que queimaram (`guardaProp` guarda a original em `userData.map0`) e as cinzas (`userData.cinza`).
- Pôr criatura e Trocar personagem zeram a história (`zeraJogadas`), porque as unidades mudam. Campo novo numa unidade entra na foto sozinho; só o que for desenho precisa ir para `SKIP_U`. Estado novo fora das unidades (uma lista global nova) precisa entrar em `fotoJogada` e `poeFoto`.

### Registro, card da magia e efeitos (pedidos do Gabriel, 14/12/2026)
- Registro: cada rolagem mostra o d20 (com vantagem, os dois dados e qual ficou, e o motivo) e cada bônus separado. `txtD20(r, v, motivos)`, `txtPartes(partes)` e as partes: `partesAtaque(u, arma, bônus)` (usa `a.atkP` das armas das fichas: atributo, proficiência, arma mágica, Arquearia; sem ela, `decompoe` separa atributo, proficiência e o resto), `partesSalva`, `partesTeste`; `txtD4(bn)` mostra Bênção e Perdição; `txtTeste(u, r, perícia, bônus)` para os testes de `rolaTeste`, que agora guarda `vant`, `mo` (motivos), `d20` (o dado sem a Orientação) e `ori`. Teste novo de perícia: monte o texto com `txtTeste`.
- Card da magia: passar o mouse num item de magia (ou estar mirando/confirmando uma) mostra `.mgc` ao lado do menu, ou em cima dele quando não cabe (celular): nome, círculo, tempo, alcance e duração e a descrição do catálogo do criador (`catMagia`, `CRIADOR5.IX.sp`), os números do combate (`metaMagia`) e a dica. `cardMagia(u, id, dica, ok)` e `cardDoModo()`.
- Magia sem alvo (`alvo: 'si'` ou `'aoRedor'`) pede confirmação: `confirmaMagia` abre o modo `{tipo: 'confirma'}` (barra de baixo com Confirmar e Cancelar; tocar em quem conjura também confirma) e `confirmaFaz` conjura. Nos testes, `__G.rapido()` liga `semConfirma` (conjura direto, como antes); para testar a confirmação, `__G.semConfirma(false)`.
- Efeitos: `TIT_EF` tem a descrição de cada efeito que não é condição (texto ou função de `u`); `descEf(u, k)` junta com as condições de `B5.COND`. Aparece no `title` da etiqueta e no bloco Efeitos agora da ficha completa (com a concentração).
- Ilusão Menor, pessoa: o vulto branco é `MINI5.vulto('guerreiro')` (corpo, mãos, sem roupa, cabelo nem arma; os tons viram claros), com os quadros parados animados em `animaMagico`.
- Estrondo: `mg.fxChao` toca um efeito no chão em volta de quem conjura (`fx/estrondo`, ondas feitas na bancada de efeitos do PixelLab, efeito 569dc4de no My effects).

### Mapas de teste (um por etapa)
- Pedido do Gabriel (14/12/2026): cada etapa entrega um mapa de teste simples em `mapas.js`, com o nome da etapa ("Etapa 7 · Magias de 1º círculo"), e a lista do que testar (`testes`). Chão liso com as texturas do jogo, sem enfeites; só entra o que o teste pede (altura, água, fogo, um mago, um inimigo com tocha...).
- Personagem de teste de uma classe que nenhum herói de exemplo tem: `cfg` no `def` (como o do Trocar personagem: `cls`, `sub`, `race`, `sr`, `lvl`, `nome`, `fem`, `itens`) monta a ficha de verdade pelo criador e o boneco com as peças do app; `fi` continua trocando campos (por exemplo as magias). Não use `fi` para transformar um herói em outra classe: as habilidades da classe dele continuam lá.
- Um mapa: `cols`, `rows`, `luz`, `tempo`, `desc`, `monta(api)` (o chão: `tile`, `T_`, `area`, `GRAMA`, `PEDRA`, `AGUA`, `CAIXOTE`, `TREES`, `BARRELS`), `def` (o elenco como o DEF da vila; `fi` troca campos da ficha, por exemplo `magias`), `inicio(api)` (`luz(nome, tipo)`, `tochaNoChao(x, z)`, `acende(x, z)`) e `testes`.
- A tela inicial (`inicio.js`) lista os mapas; o motor do mapa e o jogo ficam em `<script type="text/plain">` (`js-motor`, `js-jogo`) e só rodam depois da escolha. Recomeçar volta ao mesmo mapa (sessionStorage); Opções → Trocar de mapa volta à tela. O botão de lista no topo abre o que testar, com caixinhas guardadas no navegador (`vila.testes.<mapa>`).
- Nos mapas de teste não há tela de preparação nem Trocar personagem guardado, e a luz e o tempo escolhidos nas Opções não mudam os da vila.
- Testes: `c_mapa_<id>*.py` abre o mapa `<id>`; `c_inicio*.py` mostra a tela de escolha; os outros abrem a vila. Cada mapa novo ganha um `c_mapa_<id>.py` na bateria.

### Armadilhas conhecidas
- A unidade usa `team`, e o caminho chama o lado de `time`. Misturar os dois já fez aliados bloquearem aliados.
- Esquecer `ocultoDe` vaza a posição de quem está escondido (marcas, prévias, caminhos, dicas).
- O pontilhado de quem está escondido fica no shader do sprite (`pontilha`); não troque o material da unidade.
- Nome de personagem entra no registro como HTML: sempre limpo por `nomeLimpo` (troca.js).
- Arma corpo a corpo pode alcançar 3 m: para ameaça use `ameaca(o, casa, altura, alt)`, não `R5.adjacente`.
- Toda tela nova tem que funcionar em 1200x900, 1180x820 (iPad) e 390x844 (celular), com mouse e com toque.
- No caminho, a própria unidade não conta como aliado na casa dela (senão voltar para a casa de saída custa o dobro).
- Testes de atributo fora de `rolaTeste` não gastam a ajuda de Ajudar; movimento fora de `andar`/`moveForcado` não dispara as ações preparadas.
- `poeEf` com `dur` sem `quando` vale até o começo do próximo turno de `dur.u`.
- Cenário novo que precisa da tela de preparação tem que se chamar `c_formacao*.py`; nos outros a batalha começa direto.
- `page.evaluate` espera a promessa que a expressão devolve: para começar algo que vai parar numa pergunta de reação, termine a expressão com `;null`.
- Não gaste a reação na mão (`u.reacao = false`) fora de `reage`: o ajuste Perguntar/Sempre/Nunca e a ordem da iniciativa ficam de fora.

### Efeitos visuais (padrão)
- Primeiro reaproveite os 26 efeitos de `fx/` (globo e mao_magica entraram na etapa 6; estrondo, as ondas do Estrondo, nos ajustes da etapa 7).
- Efeito novo: folha animada em pixel art, feita quadro a quadro na bancada de efeitos do PixelLab (`vfx_workbench`, que não gasta créditos), no modo cuidadoso, e importada com `fx/add.py`.
- Mesmo estilo dos atuais: pixels nítidos, sem degradê de transparência nem desfoque; 8 a 14 cores por efeito; núcleo claro com anéis e faíscas; golpes e projéteis entre 30 e 60 px; efeitos de área do tamanho da área no grid; 6 a 24 quadros, a 12 a 16 quadros por segundo.
- Nunca uma imagem parada esticada e esmaecida por código: era assim nos efeitos antigos, que o Gabriel achou feios.
- Antes de usar, monte uma folha com o efeito novo ao lado dos atuais e compare.
- Sprites de criaturas gerados por IA (gastam créditos do PixelLab) só com o ok do Gabriel.
