# Revisão da etapa 12, 1ª parte (26/12/2026): Paladino pelo texto do Livro do Jogador, de Xanathar, de Tasha, do Guia da Costa da Espada e do Livro do Mestre
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Devota':(3,1),'Vingador':(3,3),'Ancião':(3,5),'Conquista':(3,7),'Coroa':(3,9),'Goblin A':(4,1),'Goblin B':(4,3),'Goblin C':(4,5),'Zumbi':(6,2),'Goblin D':(4,7)}
D,V,A,C,K=u_('Devota'),u_('Vingador'),u_('Ancião'),u_('Conquista'),u_('Coroa'); GA,GB,GC,GD,ZU=u_('Goblin A'),u_('Goblin B'),u_('Goblin C'),u_('Goblin D'),u_('Zumbi')
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.podeInspirar=null})"); slots(q); vez(q)
def rec(q,k): return G("return %s.rec[%s]"%(q,json.dumps(k)))
def ataca(q,t,d=15):
    d20(d,d); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(q,t,q)); pronto(); d20()
def troca(q,sub): G("G.trocaUnidade(%s,{cls:'paladino',sub:'%s',race:'humano',sr:'padrao',lvl:5,nome:'%s'})"%(u_(q),sub,q))
def dura(n,k): return G("var e=%s.ef[%s];return e&&e.dur?e.dur.n:null"%(u_(n),json.dumps(k)))
CAR=G("return %s.fi.jura.car"%D)
ev("__G.reacoes('sempre')")

# Cura pelas Mãos: "no effect on undead and constructs"; "expend 5 hit points ... neutralize one poison"; é uma ação (a da Velocidade não serve)
zera('Devota'); poe('Vingador',2,1); poe('Zumbi',2,2); G("%s.team='a';%s.hp=5;%s.hp=5"%(ZU,ZU,V)); confere('cura o Vingador, não o morto-vivo', G("return G.alvosMaos(%s).map(function(o){return o.name})"%D), ['Vingador']); G("%s.team='b'"%ZU)
G("%s.hp=%s.hpMax;G.poeEf(%s,'envenenado',{});G.menu()"%(V,V,V)); escolhe('Cura pelas Mãos'); tocaU('Vingador'); pronto(); confere('envenenado, sem estar ferido: 5 PV da reserva tiram o veneno', (ef1('Vingador','envenenado'),rec(D,'maos'),U('Devota')['acao']), (False,20,False))
zera('Devota'); G("%s.hp=5;%s.acao=false;%s.acaoExtra=true;G.menu()"%(D,D,D)); confere('a ação extra da Velocidade não cura nem canaliza', (item('Cura pelas Mãos')[0],item('Arma Sagrada')[0]), (False,False))

# Sentido Divino: "Until the end of your next turn, you know the location of any celestial, fiend, or undead within 60 feet"; 1 + Carisma usos por descanso longo
zera('Devota'); poe('Zumbi',13,2); poe('Goblin A',9,1); G("%s.ef.escondido={x:13,z:2,r:1};%s.ef.escondido={x:9,z:1,r:1}"%(ZU,GA)); confere('usos: 1 + Carisma', rec(D,'sentido'), 1+CAR); escolhe('Sentido Divino'); pronto(); confere('acha o zumbi escondido a 15 m, não o goblin', (ef1('Zumbi','escondido'),ef1('Goblin A','escondido'),U('Devota')['acao'],rec(D,'sentido')), (False,True,False,CAR))
fim('Devota'); confere('continua até o fim do próximo turno', ef1('Devota','sentidoDiv'), True); vez('Devota'); fim('Devota'); confere('e acaba', ef1('Devota','sentidoDiv'), False)
G("G.descansa(%s,'curto')"%D); confere('o descanso curto não devolve', rec(D,'sentido'), CAR); G("G.descansa(%s,'longo')"%D); confere('o longo, sim', rec(D,'sentido'), 1+CAR)

# Destruição Divina: no crítico, os dados dobram; "+1d8 if the target is an undead or a fiend"
zera('Devota'); poe('Zumbi',4,2); opcao(1); limpalog(); ataca(D,ZU,20); confere('no zumbi, crítico no 1º círculo: 3d8 dobrados', len([l for l in ev('window.__LOG') if 'Destruição Divina 3d8 (dados dobrados)' in l])>0, True); semfaces()

# Arma Sagrada: "imbue one weapon that you are holding"; "bright light in a 20-foot radius and dim light 20 feet beyond"; "If you are no longer holding or carrying this weapon, or if you fall unconscious, this effect ends"
zera('Devota'); W=G("return %s.fi.armas.filter(function(a){return a.id!=='desarmado'}).map(function(a){return a.id})"%D); opcao(W[0]); a0=G("return %s.fi.armas.map(function(a){return G.bonusAtaque(%s,a)})"%(D,D)); escolhe('Arma Sagrada'); pronto(); a1=G("return %s.fi.armas.map(function(a){return G.bonusAtaque(%s,a)})"%(D,D)); confere('só a arma escolhida ganha +Carisma', [y-x for x,y in zip(a0,a1)], [CAR if i==W[0] else 0 for i in G("return %s.fi.armas.map(function(a){return a.id})"%D)])
ev("__G.luz('noite')"); confere('à noite: luz plena até 6 m, penumbra até 12 m, escuro depois', [G("return G.nivelLuz(%d,1)"%x) for x in (7,8,11,12)], [2,1,1,0]); ev("__G.luz('dia')")
confere('o registro diz de onde vem o bônus', (lambda: (limpalog(),opcao(0),ataca(D,GA),logtem('Arma Sagrada'))[-1])(), True)
G("G.largaArma(%s,%s.fi.armas.filter(function(a){return a.id===%s})[0])"%(D,D,json.dumps(W[0]))); confere('largou a arma: apaga', ef1('Devota','armaSagrada'), False)
zera('Devota'); opcao(W[0]); escolhe('Arma Sagrada'); pronto(); G("G.poeEf(%s,'dormindo',{})"%D); confere('inconsciente: apaga', ef1('Devota','armaSagrada'), False)

# Expulsar o Profano: "it is turned for 1 minute or until it takes damage"; "It also can't take reactions"; foge com a Disparada e, sem ter para onde ir, se esquiva
zera('Devota'); poe('Zumbi',5,1); d20(2,2); escolhe('Expulsar o Profano'); pronto(); d20(); confere('expulso por 1 minuto, sem reações', (ef1('Zumbi','expulso'),dura('Zumbi','expulso'),G("return G.reacaoLivre(%s)"%ZU)), (True,10,False))
fim('Devota'); vez('Zumbi'); espera(1200); pronto(); d=G("return Math.max(Math.abs(%s.x-3),Math.abs(%s.z-1))"%(ZU,ZU)); confere('foge para longe', d>=8, True)
G("%s.x=%s.px=13;%s.z=%s.pz=9;G.checaVisao()"%(ZU,ZU,ZU,ZU)); Ga("G.poeEf(%s,'expulso',{fonte:%s,fimDano:1},true);%s.acao=true;%s.mov=G.casas(%s);await G.fugir(%s)"%(ZU,D,ZU,ZU,ZU,ZU)); confere('no canto do mapa, esquiva', ef1('Zumbi','esquiva'), True)
Ga("await G.dano(%s,1,'cortante',%s)"%(ZU,D)); pronto(); confere('sofreu dano: não está mais expulso', ef1('Zumbi','expulso'), False)
zera('Devota'); poe('Zumbi',5,1); G("G.poeEf(%s,'cego',{},true);G.poeEf(%s,'surdo',{},true)"%(ZU,ZU)); d20(2,2); escolhe('Expulsar o Profano'); pronto(); d20(); confere('cego e surdo: "that can see or hear you" não vale', ef1('Zumbi','expulso'), False)

# Voto de Inimizade: "for 1 minute or until it drops to 0 hit points or falls unconscious"
zera('Vingador'); escolhe('Voto de Inimizade'); tocaU('Goblin B'); pronto(); confere('dura 1 minuto', dura('Vingador','voto'), 10); G("G.poeEf(%s,'dormindo',{})"%GB); confere('o alvo dormiu: acaba', ef1('Vingador','voto'), False)
# Abjurar Inimigo: "frightened for 1 minute or until it takes any damage ... speed is 0"; "On a successful save, the creature's speed is halved"; "Fiends and undead have disadvantage"
zera('Vingador'); d20(2); escolhe('Abjurar Inimigo'); tocaU('Goblin B'); pronto(); d20(); confere('falhou: medo, sem deslocamento, por 1 minuto', (ef1('Goblin B','amedrontado'),G("return G.casas(%s)"%GB),dura('Goblin B','amedrontado')), (True,0,10))
fim('Vingador'); d20(20); vez('Goblin B'); fim('Goblin B'); d20(); confere('não repete a salvaguarda no fim do turno', ef1('Goblin B','amedrontado'), True); Ga("await G.dano(%s,1,'cortante',%s)"%(GB,V)); pronto(); confere('qualquer dano acaba com o medo', (ef1('Goblin B','amedrontado'),G("return G.casas(%s)"%GB)), (False,6))
zera('Vingador'); d20(20); escolhe('Abjurar Inimigo'); tocaU('Goblin B'); pronto(); d20(); confere('passou: anda pela metade', (ef1('Goblin B','amedrontado'),G("return G.casas(%s)"%GB)), (False,3)); Ga("await G.dano(%s,1,'cortante',%s)"%(GB,V)); pronto(); confere('até sofrer dano', G("return G.casas(%s)"%GB), 6)
zera('Vingador'); limpalog(); d20([20,2]); escolhe('Abjurar Inimigo'); tocaU('Zumbi'); pronto(); d20(); confere('morto-vivo: desvantagem', ef1('Zumbi','amedrontado'), True)

# Ira da Natureza: sem limite de tempo; "repeats the saving throw at the end of each of its turns"
zera('Ancião'); d20(2); escolhe('Ira da Natureza'); tocaU('Goblin C'); pronto(); d20(); confere('presa até passar (sem limite de rodadas)', (dura('Goblin C','impedido'),G("return %s.ef.impedido.salva.quando"%GC)), (None,'fim'))
# Presença Conquistadora: repete no fim de cada turno; Golpe Guiado: não é reação, e o 1 natural sempre erra
zera('Conquista'); d20(2,2,2,2,2); escolhe('Presença Conquistadora'); pronto(); d20(); fim('Conquista'); d20(20); vez('Goblin D'); fim('Goblin D'); d20(); confere('passou no fim do turno: livre do medo', ef1('Goblin D','amedrontado'), False)
zera('Conquista'); G("%s.reacao=false"%C); limpalog(); ataca(C,GD,4); confere('Golpe Guiado sem ter reação', (logtem('Golpe Guiado'),rec(C,'canalizar')), (True,0))
zera('Conquista'); limpalog(); ataca(C,GD,4); confere('e não gasta a reação', (logtem('Golpe Guiado'),G("return %s.reacao"%C)), (True,True)); zera('Conquista'); limpalog(); ataca(C,GD,1); confere('no 1 natural, não', logtem('Golpe Guiado'), False)

# Reverter a Maré: "Each creature of your choice that can hear you ... if it has no more than half of its hit points"
zera('Coroa'); poe('Conquista',3,8); poe('Ancião',2,9); G("%s.hp=0;%s.ef.caido={};%s.hp=5;%s.hp=5;%s.ef.surdo={};G.menu()"%(C,C,A,K,A)); escolhe('Reverter a Maré'); pronto(); confere('cura quem ouve; não o caído inconsciente nem o surdo', (hp('Coroa')>5,hp('Conquista'),hp('Ancião')), (True,0,5))
# Desafio do Campeão: "can't willingly move more than 30 feet away from you. This effect ends on the creature if you are incapacitated or die or if the creature is moved more than 30 feet away"
zera('Coroa'); poe('Goblin D',7,9); d20(2,2,2,2,2); escolhe('Desafio do Campeão'); pronto(); d20(); fim('Coroa'); vez('Goblin D'); G("%s.mov=12"%GD); Ga("await G.andar(%s,G.caminhosDe(%s)['13,9'])"%(GD,GD)); pronto(); confere('para a 9 m', (U('Goblin D')['x'],ef1('Goblin D','desafiado')), (9,True))
Ga("await G.moveForcado(%s,10,9,null)"%GD); pronto(); confere('empurrado para além de 9 m: acaba', ef1('Goblin D','desafiado'), False)
G("G.poeEf(%s,'desafiado',{fonte:%s},true);G.poeEf(%s,'atordoado',{})"%(GD,K,K)); confere('paladino incapacitado: acaba', ef1('Goblin D','desafiado'), False)

# Atleta Inigualável: "advantage on Strength (Athletics) and Dexterity (Acrobatics) checks"
troca('Coroa','gloria'); zera('Coroa'); s0=G("return G.saltoPes(%s)"%K); escolhe('Atleta Inigualável'); pronto(); confere('Atletismo e Acrobacia; Furtividade, não (só a desvantagem da cota de malha), nem Força pura', [G("return G.motivosTeste(%s,'%s',%s).v"%(K,a,json.dumps({'per':p}) if p else 'null')) for a,p in (('for','atletismo'),('des','acrobacia'),('des','furtividade'),('for',None))], [1,1,-1,0])
s1=G("return G.saltoPes(%s)"%K); confere('salta 3 m a mais, com e sem corrida, por 10 minutos', (s1['corrida']-s0['corrida'],s1['parado']-s0['parado'],dura('Coroa','atleta')), (10,10,100))
# Destruição Inspiradora: "2d8 + your level ... divided among the chosen creatures"
zera('Coroa'); poe('Ancião',3,8); poe('Goblin D',4,9); opcao(1); ataca(K,GD); G("G.menu()"); ev("window.__variosR=[['Coroa','Ancião']]"); faces(4,3); escolhe('Destruição Inspiradora'); pronto(); semfaces(); confere('4+3+5 repartidos entre os dois escolhidos', (G("return %s.pvt"%K),G("return %s.pvt"%A),G("return %s.pvt"%C)), (6,6,0))
# Vontade do Vigilante: "up to a number equal to your Charisma modifier (minimum of one creature). For 1 minute, you and the chosen creatures"
troca('Coroa','vigilantes'); zera('Coroa'); poe('Ancião',3,8); poe('Conquista',2,8); poe('Vingador',2,9); poe('Devota',4,8); G("%s.fi.jura.car=2;G.menu()"%K); ev("window.__variosR=[['Ancião','Conquista']]"); escolhe('Vontade do Vigilante'); pronto(); confere('você e mais 2', [ef1(n,'vigilia') for n in ('Coroa','Ancião','Conquista','Vingador','Devota')], [True,True,True,False,False])
# Aspecto Terrível: "if it can see the paladin"; "If a creature frightened by this effect ends its turn more than 30 feet away from the paladin, it can attempt another"
troca('Coroa','quebrajuramento'); zera('Coroa'); poe('Goblin D',5,9); poe('Goblin C',4,8); G("G.poeEf(%s,'cego',{},true);G.menu()"%GC); d20(2,2,2,2); escolhe('Aspecto Terrível'); pronto(); d20(); confere('quem não o vê não teme', (ef1('Goblin D','amedrontado'),ef1('Goblin C','amedrontado')), (True,False))
fim('Coroa'); d20(20); vez('Goblin D'); fim('Goblin D'); d20(); confere('a menos de 9 m, não tenta de novo', ef1('Goblin D','amedrontado'), True); poe('Goblin D',13,9); d20(20); vez('Goblin D'); fim('Goblin D'); d20(); confere('a mais de 9 m, tenta e passa', ef1('Goblin D','amedrontado'), False)
# Repreender os Violentos: "an attacker within 30 feet of you": não precisa vê-lo
troca('Coroa','redencao'); zera('Coroa'); poe('Goblin A',4,8); poe('Ancião',3,8); G("%s.hp=44;G.poeEf(%s,'invisivel',{fonte:%s},true)"%(A,GA,GA)); h=hp('Goblin A'); d20(2,2); Ga("await G.dano(%s,8,'cortante',%s,{ataque:true})"%(A,GA)); pronto(); d20(); confere('repreende o atacante invisível: 8 radiante', h-hp('Goblin A'), 8)
