# Revisão da etapa 15 (26/12/2026): Bruxo e Bardo pelo texto do Livro do Jogador, de Xanathar, de Tasha e do Guia da Costa da Espada
exec(open('/tmp/vila/c_etapa9_base.py').read())
F1=['Arquifada','Corruptor','Celestial','Hexblade','Abissal','Gênio']; F2=['Saber','Bravura','Glamour','Espadas','Sussurros','Eloquência']
P={'Imortal':(1,7),'Criação':(6,7),'Zumbi':(11,5)}
for i,n in enumerate(F1): P[n]=(1,1+i); P['Goblin '+'ABCDEF'[i]]=(2,1+i)
for i,n in enumerate(F2): P[n]=(6,1+i); P['Goblin '+'GHIJKL'[i]]=(7,1+i)
AR,CO,CE,HX,AS,GE=[u_(n) for n in F1]; SA,BR,GL,ES,SU,EL=[u_(n) for n in F2]; IM=u_('Imortal'); CR=u_('Criação'); ZU=u_('Zumbi')
def g_(x): return u_('Goblin '+x)
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);['misticoEm','letargiaEm','garraEm','genioEm','floreio','laminaPs','semEntreMortos','eloEm','usouAcao'].forEach(function(k){delete u[k]})});G.magico().filter(function(a){return a.tipo==='tentaculo'}).forEach(function(a){a.fim=0})"); slots(q); vez(q); G("G.menu()")
def rec(q,k): return G("return %s.rec[%s]"%(q,json.dumps(k)))
def ataca(q,t,*d,i=0,opt='null'):
    d20(*(d or (15,15))); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[%d],%s)"%(q,t,q,i,opt)); pronto(); d20()
def salva(q,atr,cd,*d): d20(*d); limpalog(); Ga("await G.salvaguarda(%s,'%s',%d,'teste')"%(q,atr,cd)); pronto(); d20()
def dura(n,k): return G("var e=%s.ef[%s];return e&&e.dur?e.dur.n:null"%(u_(n),json.dumps(k)))
def lentidao(n): return G("return G.casas(%s)"%u_(n))
ev("__G.reacoes('sempre')")

# Presença Feérica: "each creature in a 10-foot cube originating from you [...] charmed or frightened by you (your choice) until the end of your next turn"
zera('Arquifada'); poe('Corruptor',3,1); poe('Goblin B',4,1); opcao('enfeiticado'); d20(2,2,2,2,2); escolhe('Presença Feérica'); toca(2,1); pronto(); d20()
confere('cubo de 3 m: pega o goblin e o aliado, não quem está a 4,5 m', [ef1('Goblin A','enfeiticado'),ef1('Corruptor','enfeiticado'),ef1('Goblin B','enfeiticado')], [True,True,False])
confere('enfeitiçado, à escolha; um uso', [ef1('Goblin A','amedrontado'),rec(AR,'presenca'),U('Arquifada')['acao']], [False,0,False])
fim('Arquifada'); vez('Arquifada'); a=ef1('Goblin A','enfeiticado'); fim('Arquifada'); confere('dura até o fim do próximo turno dela', [a,ef1('Goblin A','enfeiticado')], [True,False])
# Rajada Mística: Repulsiva, Garra de Hadar e Lança da Letargia
zera('Corruptor'); opcao('nao','nao'); limpalog(); x=U('Goblin B')['x']; d20(15); conj('Corruptor','rajada-mistica','Goblin B'); d20(); confere('"you can push": dá para deixar onde está', U('Goblin B')['x'], x)
zera('Gênio'); poe('Goblin F',5,6); m0=lentidao('Goblin F'); opcao('puxa','puxa'); d20(15,15); conj('Gênio','rajada-mistica','Goblin F'); d20(); confere('a Garra de Hadar puxa 3 m, uma vez por turno (dois raios)', U('Goblin F')['x'], 3)
confere('a Lança da Letargia tira 3 m', lentidao('Goblin F'), m0-2)
fim('Gênio'); a=lentidao('Goblin F'); vez('Gênio'); fim('Gênio'); confere('até o fim do próximo turno dele', [a,lentidao('Goblin F')], [m0-2,m0])
# Ira do Gênio: "bludgeoning (dao), thunder (djinni), fire (efreeti), or cold (marid)"
zera('Gênio'); faces(4); h=hp('Goblin F'); ataca(GE,g_('F'),18); a=h-hp('Goblin F'); G("%s.fi=Object.assign({},%s.fi,{imune:['frio']})"%(g_('F'),g_('F'))); vez('Gênio'); faces(4); h=hp('Goblin F'); ataca(GE,g_('F'),18); semfaces(); confere('marid: +3 (proficiência), de frio', [a,h-hp('Goblin F')], [9,6]); G("%s.fi=Object.assign({},%s.fi);delete %s.fi.imune"%(g_('F'),g_('F'),g_('F')))
# Mente Mística: "advantage on Constitution saving throws that you make to maintain your concentration"
zera('Gênio'); limpalog(); d20([3,17]); Ga("await G.salvaConc(%s,10,'teste')"%GE); pronto(); d20(); confere('vantagem na concentração', logtem('Mente Mística'), True)

# Guerreiro Hex: "you can use your Charisma modifier, instead of Strength or Dexterity, for the attack and damage rolls"
car=G("return R5.mod(%s.fi.atr.car)"%HX); confere('a arma de uma mão usa Carisma', G("var a=%s.fi.armas.filter(function(w){return !w.duasMaos&&w.id!=='desarmado'})[0];return [a.ataque,/\\+%d$/.test(a.dano)]"%(HX,car)), [3+car,True])
# Maldição do Hexblade
zera('Hexblade'); escolhe('Maldição do Hexblade'); tocaU('Goblin D'); pronto(); confere('dura 1 minuto', dura('Goblin D','hexblade'), 10)
ataca(HX,g_('D'),19); confere('crítico com 19', logtem('19 é crítico'), True)
aprende="%s.fi.magias=%s.fi.magias.concat(['despedacar','misseis'])"%(HX,HX); G(aprende)
zera('Hexblade'); G("G.poeEf(%s,'hexblade',{fonte:%s},true)"%(g_('D'),HX)); G("%s.fi.pacto=0"%HX); slots('Hexblade'); poe('Goblin D',10,8); faces(4,4,4); d20(2); h=hp('Goblin D'); conj('Hexblade','despedacar',None,[10,8],2); d20(); semfaces(); confere('"a bonus to damage rolls": também na magia (12 + 3)', h-hp('Goblin D'), 15)
zera('Hexblade'); G("G.poeEf(%s,'hexblade',{fonte:%s},true)"%(g_('D'),HX)); poe('Goblin D',10,8); faces(4,4,4); d20(20); h=hp('Goblin D'); conj('Hexblade','despedacar',None,[10,8],2); d20(); semfaces(); confere('passou: metade de 15', h-hp('Goblin D'), 7); G("%s.fi.pacto=3"%HX)
zera('Hexblade'); G("G.poeEf(%s,'hexblade',{fonte:%s},true);%s.hp=1;%s.hp=5"%(g_('D'),HX,g_('D'),HX)); Ga("await G.dano(%s,5,'cortante',%s)"%(g_('D'),CE)); pronto(); confere('o alvo morre pela mão de outro: cura 5 + Carisma', hp('Hexblade'), 5+5+car)
zera('Hexblade'); G("G.poeEf(%s,'hexblade',{fonte:%s},true);G.poeEf(%s,'atordoado',{})"%(g_('D'),HX,HX)); confere('incapacitado, a maldição acaba', ef1('Goblin D','hexblade'), False)
# Golpe Místico: "Once per turn [...] 1d8 force damage, plus another 1d8 per level of the spell slot, and you can knock the target prone if it is Huge or smaller"
zera('Hexblade'); G("%s.slots={3:2};%s.fi=Object.assign({},%s.fi,{tam:'E'})"%(HX,g_('D'),g_('D'))); opcao('derruba','derruba'); ataca(HX,g_('D'),15); a=logtem('4d8'); b1=ef1('Goblin D','caido'); ataca(HX,g_('D'),15); confere('4d8 no 3º círculo, derruba até Enorme, uma vez por turno', [a,b1,logtem('Golpe Místico'),G("return %s.slots[3]"%HX)], [True,True,False,1]); G("%s.fi=Object.assign({},%s.fi,{tam:'P'})"%(g_('D'),g_('D')))
# Luz Curativa: "one creature you can see within 60 feet of you [...] The maximum number of dice you can spend at once equals your Charisma modifier"
zera('Celestial'); G("%s.hp=1;G.menu()"%AR); r0=rec(CE,'luzCura'); opcao('2'); faces(3,4); escolhe('Luz Curativa'); tocaU('Arquifada'); pronto(); semfaces(); confere('escolhe quantos dados gastar', [hp('Arquifada'),r0-rec(CE,'luzCura')], [8,2])
# Dádiva do Mar: "swimming speed of 40 feet"
confere('natação de 12 m', G("return %s.fi.nado"%AS), 40)
# Tentáculo das Profundezas: 1 minuto; a ação bônus o move 9 m e repete o ataque, sem gastar uso; alcança 3 m
zera('Abissal'); poe('Goblin E',9,8); r0=rec(AS,'tentaculo'); ev("window.__alvoR=['Goblin E','Goblin E']"); d20(15); escolhe('Tentáculo das Profundezas'); toca(7,8); pronto(); d20(); confere('surge longe e alcança 3 m', [hp('Goblin E')<200,r0-rec(AS,'tentaculo'),ef1('Goblin E','lento')], [True,1,True])
h=hp('Goblin E'); vez('Abissal'); G("G.menu()"); d20(15); escolhe('Mover o tentáculo e atacar'); toca(8,8); pronto(); d20(); confere('no turno seguinte ataca de novo sem gastar uso', [hp('Goblin E')<h,r0-rec(AS,'tentaculo'),U('Abissal')['bonus']], [True,1,False])
# Entre os Mortos: "If an undead targets you directly with an attack [...] On a successful save, the creature is immune to this effect for 24 hours [...] also immune if you target it with an attack"
zera('Zumbi'); poe('Zumbi',2,8); poe('Imortal',1,8); h=hp('Imortal'); d20(2,15); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(ZU,IM,ZU)); pronto(); d20(); confere('falhou: não ataca o Imortal', [hp('Imortal')==h,logtem('Entre os Mortos')], [True,True])
zera('Zumbi'); poe('Zumbi',2,8); poe('Imortal',1,8); d20(18,2,2); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(ZU,IM,ZU)); pronto(); limpalog(); d20(15); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(ZU,IM,ZU)); pronto(); d20(); confere('passou uma vez: imune', logtem('salvaguarda'), False)
zera('Imortal'); poe('Zumbi',2,8); poe('Imortal',1,8); ataca(IM,ZU,2); d20(15); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(ZU,IM,ZU)); pronto(); d20(); confere('o Imortal o atacou antes: também', logtem('salvaguarda de Sabedoria para mirar'), False)
zera('Goblin A'); d20(15,15); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(g_('A'),IM,g_('A'))); pronto(); d20(); confere('um goblin não é morto-vivo', logtem('Entre os Mortos'), False)
# Pacto do Talismã: "When the wearer fails an ability check, they can add a d4 to the roll": só em teste, não em salvaguarda (isso é a invocação Proteção do Talismã, do 7º nível)
zera('Imortal'); r0=rec(IM,'talisma'); salva(IM,'for',10,9-G("return %s.fi.salvBonus.for"%IM)); confere('não ajuda na salvaguarda', rec(IM,'talisma'), r0)
ev("window.__q=null"); Ga("window.__q=await G.reforcoTeste(%s,'atletismo',1)"%IM); confere('ajuda no teste de atributo', [ev("window.__q")>0,r0-rec(IM,'talisma')], [True,1])

# Inspiração de Bardo: 10 minutos, "one ability check, attack roll, or saving throw"
zera('Saber'); escolhe('Inspiração de Bardo'); tocaU('Hexblade'); pronto(); confere('1d8 no 5º nível, por 10 minutos', [G("return %s.ef.inspirado.d"%HX),dura('Hexblade','inspirado')], [8,100])
opcao('sim'); Ga("window.__q=await G.reforcoTeste(%s,'atletismo',1)"%HX); confere('vale no teste de atributo', [ev("window.__q")>0,ef1('Hexblade','inspirado')], [True,False])
confere('volta no descanso curto a partir do 5º nível', [G("return B5.volta(%s.fi,'inspiracao')"%SA),G("return B5.volta({nivel:4},'inspiracao')")], ['curto','longo'])
# Palavras Cortantes: "makes an attack roll, an ability check, or a damage roll"; "immune if it can't hear you or if it's immune to being charmed"
def forca_d(v): ev("window.__rd=R5.d;R5.d=function(n){return n===8?%d:window.__rd(n)}"%v)
def solta_d(): ev("R5.d=window.__rd")
zera('Goblin G'); r0=rec(SA,'inspiracao'); poe('Bravura',6,8); poe('Goblin H',7,8); h=hp('Bravura'); forca_d(3); Ga("await G.dano(%s,10,'cortante',%s)"%(BR,g_('H'))); pronto(); solta_d(); confere('tira o dado do dano: 10 − 3', [h-hp('Bravura'),r0-rec(SA,'inspiracao')], [7,1])
zera('Goblin G'); G("%s.ef.surdo={}"%g_('H')); h=hp('Bravura'); Ga("await G.dano(%s,10,'cortante',%s)"%(BR,g_('H'))); pronto(); confere('surdo é imune', h-hp('Bravura'), 10)
# Inspiração em Combate: "add the number rolled to a weapon damage roll it just made"
zera('Bravura'); escolhe('Inspiração de Bardo'); tocaU('Espadas'); pronto(); vez('Espadas'); G("%s.rec.inspiracao=0"%ES); opcao('sim'); ataca(ES,g_('J'),15); confere('o dado no dano da arma', [logtem('Inspiração em Combate'),ef1('Espadas','inspirado')], [True,False])
# Manto da Inspiração: "it can immediately use its reaction to move up to its speed, without provoking opportunity attacks"
zera('Glamour'); n=G("return %s.fi.bard.car"%GL); ev("window.__variosR=[['Bravura','Saber']]"); casa('9,9','6,1'); limpalog(); hb=hp('Bravura'); escolhe('Manto da Inspiração'); pronto(); confere('8 PV temporários aos escolhidos', [G("return %s.pvt"%BR),G("return %s.pvt"%SA),G("return %s.pvt||0"%ES)], [8,8,0])
confere('andam na hora com a reação, sem provocar', [[U('Bravura')['x'],U('Bravura')['z']]!=[6,2],G("return %s.reacao"%BR),logtem('ataque de oportunidade'),hp('Bravura')==hb], [True,False,False,True])
# Colégio das Espadas: "+10 feet until the end of the turn" ao Atacar; um floreio por turno, só nos golpes dessa ação; vale também à distância
zera('Espadas'); m0=G("return %s.mov"%ES); opcao('def'); forca_d(5); c0=G("return G.ca(%s)"%ES); i=G("return %s.rec.inspiracao"%ES); ev("__G.escolhe(__G.menu()[0])"); tocaU('Goblin J'); d20(15); pronto(); solta_d(); confere('Atacar dá +3 m', G("return %s.mov"%ES)-m0, 2)
zera('Espadas'); opcao('def'); forca_d(5); ataca(ES,g_('J'),15,opt='{daAcao:1}'); solta_d(); confere('Defensivo: o dado no dano e na CA', [logtem('Floreio'),G("return G.ca(%s)"%ES)-c0,rec(ES,'inspiracao')], [True,5,i-1]); fim('Espadas'); vez('Espadas'); confere('a CA extra acaba no começo do próximo turno', G("return G.ca(%s)"%ES), c0)
zera('Espadas'); poe('Goblin K',7,5); opcao('corte'); ev("window.__alvoR=['Goblin K']"); forca_d(5); h=hp('Goblin K'); ataca(ES,g_('J'),15,opt='{daAcao:1}'); solta_d(); confere('Cortante: o mesmo dado noutra criatura a 1,5 m', h-hp('Goblin K'), 5)
zera('Espadas'); poe('Goblin J',7,4); opcao('movel'); casa('8,4'); forca_d(5); ataca(ES,g_('J'),15,opt='{daAcao:1}'); solta_d(); confere('Móvel: 1,5 m + 5 pés no dado = 3 m, e segue o alvo com a reação', [U('Goblin J')['x'],U('Espadas')['x'],G("return %s.reacao"%ES)], [9,8,False])
zera('Espadas'); r0=rec(ES,'inspiracao'); opcao('def'); ataca(ES,g_('J'),15); confere('ataque fora da ação de Atacar: sem floreio', rec(ES,'inspiracao'), r0)
# Palavras Perturbadoras: "subtract the number rolled from the next saving throw it makes before the start of your next turn"
zera('Eloquência'); forca_d(6); escolhe('Palavras Perturbadoras'); tocaU('Goblin L'); pronto(); solta_d(); salva(g_('L'),'sab',10,12); confere('tira o número rolado na hora', logtem('Palavras Perturbadoras −6'), True)
zera('Eloquência'); escolhe('Palavras Perturbadoras'); tocaU('Goblin L'); pronto(); fim('Eloquência'); vez('Eloquência'); confere('só até o começo do próximo turno', ef1('Goblin L','perturbado'), False)
# Nota de Potencial (Criação)
zera('Criação'); escolhe('Inspiração de Bardo'); tocaU('Espadas'); pronto(); vez('Espadas'); at=G("return %s.fi.armas[0].ataque"%ES); caj=G("return G.ca(%s)"%g_('J')); opcao('sim','nao'); poe('Goblin K',8,4); hj,hk=hp('Goblin J'),hp('Goblin K'); forca_d(8); ataca(ES,g_('J'),caj-at-4,*[2]*10); solta_d(); confere('no ataque: Constituição ou o número em dano trovejante, no alvo e em quem está a 1,5 m', [logtem('Nota de Potencial estoura'),hk-hp('Goblin K')], [True,8])
zera('Criação'); escolhe('Inspiração de Bardo'); tocaU('Espadas'); pronto(); opcao('sim'); forca_d(8); bs=G("return %s.fi.salvBonus.for"%ES); salva(ES,'for',10,9-bs); solta_d(); confere('na salvaguarda: PV temporários (8 + Carisma)', G("return %s.pvt"%ES), 8+G("return %s.fi.bard.car"%CR))
# Visão do Diabo: "You can see normally in darkness, both magical and nonmagical, to a distance of 120 feet"
zera('Saber'); G("%s.ef.visaoDiabo=true;%s.fi.escuro=0;%s.fi.escuro=0"%(CO,CO,AR)); G("%s.fi.magias=%s.fi.magias.concat(['escuridao'])"%(SA,SA)); conj('Saber','escuridao',None,[3,4]); confere('enxerga através da escuridão mágica; os outros não', [G("return G.ve(%s,%s)"%(CO,g_('D'))),G("return G.ve(%s,%s)"%(AR,g_('D')))], [True,False])
G("G.fimConc(%s,null)"%SA); ev("__G.luz('noite')"); confere('no escuro comum, vê como na luz plena', [G("return G.luzPara(%s,7,1)"%CO),G("return G.luzPara(%s,7,1)"%AR)], [2,0]); ev("__G.luz('dia')"); G("delete %s.ef.visaoDiabo"%CO)
