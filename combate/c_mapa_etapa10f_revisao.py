# Revisão da etapa 10, 6ª parte (26/12/2026): Arauto da Tempestade, Fera, Magia Selvagem e Furioso de Batalha pelo texto dos livros
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Arauto':(3,3),'Fera':(3,5),'Selvagem':(3,7),'Furioso':(8,5),'Goblin A':(4,3),'Goblin B':(4,5),'Goblin C':(4,7),'Goblin D':(9,5),'Goblin E':(9,7)}
A,F,S,B,GA,GB,GC,GD=[u_(n) for n in ('Arauto','Fera','Selvagem','Furioso','Goblin A','Goblin B','Goblin C','Goblin D')]
def zera():
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.mordidaUsada=u.garraExtra=u.garraRest=false;u.atqTurno=0;u.qtd={};u.fi.armas.forEach(function(a){if(a.consome)u.qtd[a.id]=a.qtd||1});u.fi.imune=undefined;u.fi.escudo=undefined;u.fi.armas=u.fi.armas.filter(function(a){return !a.fera})})")
def furia(n): Ga("await G.entraFuria(%s)"%u_(n)); pronto()
def passa(n): G("G.proxRodada()"); vez(n)
def usa(n,alvo,i=0):
    """a ação de Atacar pelo caminho do menu, com a arma i da ficha"""
    ev("__G.forca(function(G){G.atacaCom(%s,%s,{arma:%s.fi.armas[%d]})})"%(u_(n),u_(alvo),u_(n),i)); espera(200); pronto()
def surto(n): ev("(function(){if(!R5.__d)R5.__d=R5.d;var n=%d;R5.d=function(f){if(f===8&&n){var x=n;n=0;return x}return R5.__d(f)}})()"%n)
ev("__G.reacoes('sempre')")

# ================ Arauto da Tempestade ================
zera(); confere('o ambiente é da ficha ("Choose desert, sea, or tundra"; sem escolha, deserto)', G("return %s.fi.tempestade.amb"%A), 'deserto')
G("G.trocaUnidade(%s,{cls:'barbaro',sub:'tempestade',race:'humano',sr:'padrao',lvl:5,nome:'Arauto',ch:{ambiente3:['tundra']}})"%A); vez('Arauto'); poe('Fera',3,4); furia('Arauto')
confere('a tundra escolhida no Trocar personagem: PV temporários para ele e o amigo, sem pergunta na batalha', G("return [%s.pvt,%s.pvt,%s.pvt]"%(A,F,GA)), [3,3,0])
G("G.trocaUnidade(%s,{cls:'barbaro',sub:'tempestade',race:'humano',sr:'padrao',lvl:5,nome:'Arauto'})"%A)
# "The aura extends 10 feet from you in every direction, but not through total cover"
zera(); poe('Arauto',11,2); poe('Goblin A',13,2); poe('Goblin B',11,4); vez('Arauto'); G("var t=G.M[12][2];t.h0=t.h;t.h=7;G.mudouMapa()"); ha,hb=hp('Goblin A'),hp('Goblin B'); furia('Arauto')
confere('atrás de uma parede de 3 m (cobertura total), a aura não alcança; em campo aberto, 3 de fogo', (ha-hp('Goblin A'),hb-hp('Goblin B')), (0,3)); G("var t=G.M[12][2];t.h=t.h0;G.mudouMapa()")
# Muralha de Água (Xanathar): "fire damage is halved if the fire effect passes through the wall to reach its target"
zera(); poe('Arauto',11,2); poe('Goblin A',13,2); poe('Goblin B',11,4); vez('Arauto'); G("G.magico().push({tipo:'muroAgua',x:12,z:2,dono:%s,pes:10})"%GC); ha,hb=hp('Goblin A'),hp('Goblin B'); furia('Arauto')
confere('com a Muralha de Água no meio, a aura do deserto fere metade; sem ela, 3', (ha-hp('Goblin A'),hb-hp('Goblin B')), (1,3)); G("var m=G.magico();m.splice(m.findIndex(function(a){return a.tipo==='muroAgua'}),1)")

# ================ Fera ================
# "Once on each of your turns when you attack with a claw using the Attack action, you can make one additional claw attack as part of the same action"
zera(); vez('Fera'); opcao('garras'); furia('Fera'); passa('Fera'); d20(15,15,15); usa('Fera','Goblin B'); confere('nível 5, um ataque com as garras: sobram dois', G("return %s.ataquesRest"%F), 2)
usa('Fera','Goblin B',1); confere('o segundo com o machado: sobra um, só das garras', (G("return %s.ataquesRest"%F),G("return [G.temArma(%s,%s.fi.armas[0]),G.temArma(%s,%s.fi.armas[1]),G.temArma(%s,G.desarmadoDe(%s))]"%(F,F,F,F,F,F))), (1,[True,False,False]))
G("G.menu()"); confere('nem agarrar, nem empurrar com ele', (item('Agarrar')[0],item('Derrubar')[0]), (False,False))
usa('Fera','Goblin B'); confere('com as garras, sim; e acabou', (G("return %s.ataquesRest"%F),U('Fera')['acao']), (0,False)); d20()
passa('Fera'); d20(15,15,15); usa('Fera','Goblin B',1); usa('Fera','Goblin B'); confere('machado e depois garras: ainda ganha o ataque a mais (as garras, uma vez por turno)', G("return %s.ataquesRest"%F), 1); usa('Fera','Goblin B'); confere('três ataques no total', G("return %s.ataquesRest"%F), 0); d20()
passa('Fera'); d20(15); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(F,GB,F)); pronto(); d20(); confere('fora da ação de Atacar, nada a mais', G("return %s.ataquesRest"%F), 0)
# "Each of your hands transforms into a claw, which you can use as a weapon if it's empty"
G("%s.fi.escudo=1;G.poeEf(%s,'agarrado',{fonte:%s})"%(F,GB,F)); confere('as duas mãos ocupadas (escudo e alguém agarrado): sem garras', G("return G.temArma(%s,%s.fi.armas[0])"%(F,F)), False); G("%s.fi.escudo=undefined"%F)
# "Once on each of your turns when you damage a creature with this bite, you regain a number of hit points equal to your proficiency bonus, provided you have less than half your hit points when you hit"
MX=G("return %s.fi.pv"%F)
zera(); vez('Fera'); opcao('mordida'); furia('Fera'); confere('a mordida não pede mão', G("return G.temArma(%s,%s.fi.armas[0])"%(F,F)), True)
G("%s.hp=10;%s.fi.imune=['perfurante']"%(F,GB)); d20(15); usa('Fera','Goblin B'); d20(); confere('contra quem é imune a perfurante, não houve dano: não recupera', U('Fera')['hp'], 10)
G("%s.fi.imune=undefined"%GB); d20(15); usa('Fera','Goblin B'); d20(); confere('ferindo, 3 PV', U('Fera')['hp'], 13)
zera(); vez('Fera'); furia('Fera'); passa('Fera'); G("%s.hp=%d"%(F,(MX+1)//2)); d20(15); usa('Fera','Goblin B'); d20(); confere('com metade ou mais, não', U('Fera')['hp'], (MX+1)//2)
# Voltar a jogada: a arma natural some e volta com a Fúria
zera(); vez('Fera'); G("G.marcaJogada()"); opcao('garras'); escolhe('Fúria'); pronto(); espera(200); confere('em Fúria, garras na lista', G("return %s.fi.armas[0].fera||null"%F), 'garras')
G("G.voltaJogada(-1)"); confere('voltando a jogada, sem Fúria e sem garras', (ef1('Fera','furiaB'),G("return %s.fi.armas[0].fera||null"%F)), (False,None)); G("G.voltaJogada(1)"); confere('refazendo, as duas', (ef1('Fera','furiaB'),G("return %s.fi.armas[0].fera||null"%F)), (True,'garras'))

# ================ Magia Selvagem ================
# 8: "A bolt of light shoots from your chest" já ao entrar em Fúria; "blinded until the start of your next turn"; depois, ação bônus a cada turno
zera(); vez('Selvagem'); poe('Goblin C',8,7); d20(2); faces(6); h=hp('Goblin C'); surto(8); G("G.U.forEach(function(u){if(u.team==='b'&&u.name!=='Goblin C')G.poe&&0})"); G("%s.x=%s.px=0;%s.x=%s.px=0;%s.x=%s.px=13;%s.z=%s.pz=0"%(GA,GA,GB,GB,GD,GD,GD,GD)); poe('Goblin E',13,9); G("G.poeEf(%s,'escondido',{cd:30});G.poeEf(%s,'escondido',{cd:30})"%(GA,GB)); furia('Selvagem'); d20(); semfaces()
confere('surto 8: o raio cai na hora em quem ele vê a até 9 m', (h-hp('Goblin C'),ef1('Goblin C','cego')), (6,True)); G("G.menu()"); confere('neste turno a ação bônus já foi (não há outro raio)', item('Raio de luz'), None)
passa('Selvagem'); confere('no começo do próximo turno a cegueira acaba e o raio volta como ação bônus', (ef1('Goblin C','cego'),item('Raio de luz')[0]), (False,True))
# 4: "the weapon's damage type changes to force, and it gains the light and thrown properties, with a normal range of 20 feet and a long range of 60 feet. If the weapon leaves your hand, the weapon reappears in your hand at the end of the current turn"
zera(); vez('Selvagem'); poe('Goblin C',4,7); nomes0=G("return %s.fi.armas.map(function(a){return a.nome})"%S); opcao(G("return %s.fi.armas[0].id"%S)); surto(4); furia('Selvagem'); arma=G("var a=%s.fi.armas[0];return [a.nome,a.tipo,a.arremesso]"%S)
confere('surto 4: a arma escolhida causa energia e pode ser arremessada a 6 m (até 18 m)', (arma[0]==nomes0[0]+' (energia)',arma[1:],nomes0[0] in G("return %s.fi.armas.map(function(a){return a.nome})"%S)), (True,['energia',[20,60]],False))
passa('Selvagem'); d20(15); limpalog(); usa('Selvagem','Goblin C'); d20(); confere('todo o dano do golpe é de energia (o +2 da Fúria também)', [l for l in ev('window.__LOG') if 'acerta Goblin C' in l][0].count('energia')>0 and G("return %s.fi.armas[0].tipo"%S)=='energia', True)
poe('Goblin C',8,7); d20(15); ev("__G.forca(function(G){G.atacaCom(%s,%s,{arma:G.arremessada(%s.fi.armas[0])})})"%(S,GC,S)); espera(200); pronto(); d20(); confere('arremessada, sai da mão', G("return G.temArma(%s,%s.fi.armas[0])"%(S,S)), False)
Ga("await G.fimDeTurno(%s)"%S); pronto(); confere('no fim do turno, reaparece na mão (e não fica no chão)', (G("return G.temArma(%s,%s.fi.armas[0])"%(S,S)),G("return G.CHAO.length")), (True,0))
G("G.acabaFuria(%s,'fim do teste')"%S); confere('acabou a Fúria: a arma de sempre volta', G("return %s.fi.armas.map(function(a){return a.nome})"%S), nomes0)
# 3: "appears within 5 feet of one creature of your choice that you can see within 30 feet ... At the end of the current turn, the spirit explodes, and each creature within 5 feet of it must succeed on a Dexterity saving throw or take 1d6 force damage"
zera(); vez('Selvagem'); casa('4,6'); surto(3); furia('Selvagem'); confere('surto 3: a casa do espírito é escolhida ao entrar em Fúria', G("return %s.ef.furiaB.espirito"%S), {'x':4,'z':6})
hs,hf,hb,hc=hp('Selvagem'),hp('Fera'),hp('Goblin B'),hp('Goblin C'); d20(2,2,2,2,2); faces(4); Ga("await G.fimDeTurno(%s)"%S); pronto(); d20(); semfaces()
confere('explode no fim do turno: pega todos a 1,5 m dele, o próprio bárbaro e o amigo também', (hs-hp('Selvagem'),hf-hp('Fera'),hb-hp('Goblin B'),hc-hp('Goblin C')), (4,4,4,4))
zera(); vez('Selvagem'); casa(); surto(3); furia('Selvagem'); k=G("var e=%s.ef.furiaB.espirito;return G.pertoEspirito(e.x,e.z).map(function(o){return o.team})"%S); confere('sem escolha (modo rápido), a casa que não pega amigos', 'a' in k, False); Ga("await G.fimDeTurno(%s)"%S); pronto()
# 5: "Whenever a creature hits you with an attack roll before your rage ends, that creature takes 1d6 force damage": também no golpe que o derruba
zera(); vez('Selvagem'); surto(5); furia('Selvagem'); G("%s.hp=1;%s.rec.implacavel=0"%(S,S)); vez('Goblin C'); h=hp('Goblin C'); d20(19); faces(6,5); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(GC,S,GC)); pronto(); d20(); semfaces()
confere('surto 5: o golpe que derruba o bárbaro também é revidado', (U('Selvagem')['hp'],h-hp('Goblin C')), (0,5))
# 7: "the ground within 15 feet of you is difficult terrain for your enemies"
zera(); vez('Selvagem'); surto(7); furia('Selvagem'); poe('Goblin C',6,7); vez('Goblin C'); c0=custo('Goblin C',6,8); G("G.poeEf(%s,'voo',{pes:60,nat:1})"%GC); c1=custo('Goblin C',6,8); confere('surto 7: o chão atrapalha o inimigo, mas não quem voa', (c0,c1), (2,1))
# 2: "You teleport up to 30 feet to an unoccupied space you can see"
zera(); vez('Selvagem'); G("G.poeEf(%s,'cego',{})"%S); confere('surto 2: cego, não vê casa nenhuma para onde ir', G("return G.casasTele(%s,30).length"%S), 0)

# ================ Furioso de Batalha ================
# "Additionally, when you use the Attack action to grapple a creature, the target takes 3 piercing damage if your grapple check succeeds."
zera(); vez('Furioso'); h=hp('Goblin D'); d20(18,2); Ga("await G.agarrar(%s,%s)"%(B,GD)); pronto(); d20(); confere('agarrar causa 3, sem precisar de Fúria', (ef1('Goblin D','agarrado'),h-hp('Goblin D')), (True,3))
confere('os espinhos não pedem mão livre', G("return G.temArma(%s,G.armaEspinhos(%s))"%(B,B)), True)
