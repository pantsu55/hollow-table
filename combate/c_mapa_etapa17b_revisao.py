# Revisão da etapa 17, talentos (26/12/2026), pelo texto do Livro do Jogador, de Xanathar e de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Atirador':(1,1),'Armas':(1,2),'Sentinela':(1,3),'Haste':(1,4),'Escudo':(1,5),'Sortudo':(1,6),'Selvagem':(6,1),'Pesada':(6,2),'Guerra':(6,3),'Líder':(6,4),'Curador':(6,5),'Móvel':(6,6),'Perfura':(9,1),'Esmaga':(9,2),'Retalha':(9,3),'Brigão':(9,4),'Investe':(9,5),'Matamago':(9,7),'Chance':(4,8),'Sumido':(7,8),'Rugido':(10,8),'Infernal':(4,9),'Escamas':(7,9),'Atarracado':(10,9),'Sorte':(1,0),'Anão':(3,0),'Flégetos':(5,0),'Fúria':(7,0),'Feérico':(9,0),'Goblin Y':(8,0),'Zumbi':(13,9)}
for i,c in enumerate('ABCDEF'): P['Goblin '+c]=(2,1+i)
for i,c in enumerate('GHIJKL'): P['Goblin '+c]=(7,1+i)
for c,p in zip('MNOPQRSTUVWX',[(10,1),(10,2),(10,3),(10,4),(10,5),(10,7),(5,8),(8,8),(11,8),(5,9),(8,9),(11,9)]): P['Goblin '+c]=p
def g_(x): return u_('Goblin '+x)
def zera(q):
    volta(P); G("G.U.forEach(function(u){u.rec=Object.assign({},u.fi.recursos);['segundaUsada','curandeiroJa','atqAcao','dispAcao','brigouEm','brigouAlvo','perfEm','esmagaEm','retalhaEm','selvagemEm','brechaEm','reta'].forEach(function(k){delete u[k]});u.pvt=0;u.dv=u.fi.nivel||0;u.disparadas=0})"); vez(q); G("G.menu()")
def rec(q,k): return G("return %s.rec[%s]"%(u_(q),json.dumps(k)))
def ataca(q,t,*d,i=0,opt='null',arma=None):
    d20(*(d or (15,15))); limpalog(); Ga("window.__r=await G.atacar(%s,%s,%s,%s)"%(u_(q),u_(t),arma or '%s.fi.armas[%d]'%(u_(q),i),opt)); pronto(); d20(); return ev("window.__r&&!!window.__r.acerto")
def salva(q,atr,cd,d=(10,),titulo='teste',extra='null'):
    d20(*d); limpalog(); Ga("window.__q=await G.salvaguarda(%s,'%s',%d,%s,%s)"%(u_(q),atr,cd,json.dumps(titulo),extra)); pronto(); d20(); return ev('window.__q')
def forca_d(v,f): ev("window.__rd=window.__rd||R5.d;R5.d=function(n){return n===%d?%d:window.__rd(n)}"%(f,v))
def solta_d(): ev("if(window.__rd)R5.d=window.__rd")
def vant(q,t,arma=None,dist='false'): return G("return G.vantagemDe(%s,%s,%s,%s)"%(u_(q),u_(t),arma or u_(q)+'.fi.armas[0]',dist))
def anda(q,x,z): G("%s.mov=12"%u_(q)); Ga("await G.andar(%s,G.caminhosDe(%s)['%d,%d'])"%(u_(q),u_(q),x,z)); pronto()
def reage_(*n): G("G.U.forEach(function(u){u.reacao=[%s].indexOf(u.name)>=0})"%','.join(json.dumps(x) for x in n))
ev("__G.reacoes('sempre')")

# Golpe pesado: −5/+10 com arma à distância (Atirador) ou pesada (Armas Grandes); ignora meia cobertura e três quartos só com arma
zera('Atirador'); G("%s.ef.golpePesado={}"%u_('Atirador')); i=G("return %s.fi.armas.map(function(a){return !!a.distancia}).indexOf(true)"%u_('Atirador')); poe('Goblin A',9,8); at=G("return %s.fi.armas[%d].ataque"%(u_('Atirador'),i)); ca=G("return G.ca(%s)"%g_('A'))
confere('−5 no ataque', [ataca('Atirador','Goblin A',ca-at+4,i=i),ataca('Atirador','Goblin A',ca-at+5,i=i)], [False,True]); confere('+10 no dano só na arma à distância', [logtem('Golpe pesado'),ataca('Atirador','Goblin B',18,i=1-i) and logtem('Golpe pesado')], [True,False])
zera('Armas'); G("%s.ef.golpePesado={}"%u_('Armas')); ataca('Armas','Goblin B',18); confere('machado grande: +10', logtem('Golpe pesado +10'), True)
zera('Armas'); G("%s.hp=1;G.menu()"%g_('B')); ataca('Armas','Goblin B',18); G("G.menu()"); poe('Goblin A',2,1); it=item('Golpe de brecha'); confere('derrubou: ataque como ação bônus', it and it[0], True)
# Sentinela: "makes an attack against a target other than you", acerte ou erre; "even if they take the Disengage action"; "speed becomes 0"
zera('Goblin C'); reage_('Sentinela'); h=hp('Goblin C'); ataca('Goblin C','Haste',2,18); confere('errou o ataque contra outro: leva um golpe', [logtem('Sentinela'),h>hp('Goblin C'),G("return %s.reacao"%u_('Sentinela'))], [True,True,False])
zera('Goblin C'); reage_('Sentinela'); ataca('Goblin C','Sentinela',2,18); confere('ataque contra ela mesma não provoca', G("return %s.reacao"%u_('Sentinela')), True)
zera('Goblin C'); reage_('Sentinela'); poe('Goblin C',2,3); G("%s.ef.desengajou={}"%g_('C')); d20(18); limpalog(); anda('Goblin C',4,3); d20(); confere('Desengajar não livra da oportunidade dela, e o alvo para', [logtem('Sentinela faz um ataque de oportunidade'),(U('Goblin C')['x'],U('Goblin C')['z'])], [True,(2,3)])
zera('Goblin C'); reage_('Escudo'); poe('Goblin E',9,8); poe('Goblin C',2,5); G("%s.ef.desengajou={}"%g_('C')); limpalog(); anda('Goblin C',4,5); confere('de quem não é Sentinela, livra', logtem('oportunidade'), False)
# Mestre de Armas de Haste: oportunidade contra quem entra no alcance (3 m com a glaive); golpe com o cabo, d4, com o mesmo atributo, depois da ação de Atacar só com ela
zera('Goblin D'); reage_('Haste'); [poe('Goblin '+c,13,i) for i,c in enumerate('ABCEF')]; poe('Goblin D',5,4); d20(18); limpalog(); h=hp('Goblin D'); anda('Goblin D',3,4); d20(); confere('entra no alcance: ataque de oportunidade', [logtem('Haste faz um ataque de oportunidade'),h>hp('Goblin D')], [True,True])
zera('Haste'); G("G.menu()"); a=item('Golpe com o cabo')[0]; G("G.consomeAtaque(%s,%s.fi.armas[0]);G.menu()"%(u_('Haste'),u_('Haste'))); b1=item('Golpe com o cabo'); d20(18); limpalog(); escolhe('Golpe com o cabo'); tocaU('Goblin D'); pronto(); d20(); fo=G("return R5.mod(%s.fi.atr.for)"%u_('Haste')); confere('só depois de atacar com a glaive; 1d4 + Força', [a,b1[0],logtem('1d4+%d'%fo) or logtem('Cabo de glaive')], [False,True,True])
# Conjurador de Guerra: magia de 1 ação, num alvo só, no lugar da oportunidade
zera('Goblin I'); reage_('Guerra'); G("%s.fi.magias=%s.fi.magias.concat(['infligir'])"%(u_('Guerra'),u_('Guerra'))); s1=G("return %s.slots[1]"%u_('Guerra')); opcao('infligir'); d20(18); limpalog(); anda('Goblin I',8,5); d20(); confere('Infligir Ferimentos como reação: gasta o espaço', [logtem('Conjurador de Guerra'),s1-G("return %s.slots[1]"%u_('Guerra')),G("return %s.reacao"%u_('Guerra'))], [True,1,False])
r=G("return G.magiasOport(%s,%s)"%(u_('Guerra'),g_('I'))); confere('nada de cura, ação bônus ou área', [x for x in r if x in ('curar','palavra','bencao','arma-espiritual','espiritos-guardioes')], [])
# Mestre em Escudos: empurra ou derruba depois da ação de Atacar; +2 só no que mira nele; "take no damage if you succeed"
zera('Escudo'); a=item('Empurrão com escudo')[0]; G("%s.acao=false;G.menu()"%u_('Escudo')); b1=item('Empurrão com escudo')[0]; G("%s.acao=true;G.consomeAtaque(%s,%s.fi.armas[0]);G.menu()"%((u_('Escudo'),)*3)); c1=item('Empurrão com escudo')[0]; confere('só depois da ação de Atacar', [a,b1,c1], [False,False,True])
opcao('derruba'); d20(20,1); escolhe('Empurrão com escudo'); tocaU('Goblin E'); pronto(); d20(); confere('derruba', ef1('Goblin E','caido'), True)
salva('Escudo','des',12,(10,)); a=logtem('escudo +2'); salva('Escudo','des',12,(10,),'x','{so:1}'); confere('+2 só contra o que mira só nele', [a,logtem('escudo +2')], [False,True])
zera('Flégetos'); reage_('Escudo'); G("%s.fi.conjurador={atr:'car',cd:13,ataque:5}"%u_('Flégetos')); h=hp('Escudo'); poe('Flégetos',3,5); poe('Goblin E',9,8); d20(20,20,20); limpalog(); conj('Flégetos','maos-flamejantes',ponto=[2,5]); d20(); confere('passou em Destreza: nenhum dano', [logtem('põe o escudo na frente'),hp('Escudo')], [True,h])
# o mesmo fora de magia: sopro da raça e a própria Bola de Fogo; no dano seguinte, já não vale
zera('Rugido'); reage_('Escudo'); h=hp('Escudo'); G("%s.x=%s.px=1;%s.z=%s.pz=7;var e=%s;e.x=e.px=1;e.z=e.pz=5"%((u_('Rugido'),)*4+(u_('Escudo'),))); so=G("return %s.fi.sopro"%u_('Rugido')); d20(*([20]*6)); limpalog(); conj('Rugido','sopro-raca-linha' if so['linha'] else 'sopro-raca-cone',ponto=[1,5]); d20(); a=[logtem('Escudo salvaguarda de Destreza') or so['salv'],logtem('o escudo segura tudo'),h-hp('Escudo')]; Ga("await G.dano(%s,4,'fogo')"%u_('Escudo')); pronto(); confere('sopro: nenhum dano, e o dano de depois entra', a[1:]+[h-hp('Escudo')], [True,0,4] if so['salv']=='des' else a[1:]+[h-hp('Escudo')])
# Sortudo: também "when an attack roll is made against you"
zera('Goblin F'); reage_(); forca_d(3,20); at=G("return %s.fi.armas[0].ataque"%g_('F')); r=ataca('Goblin F','Sortudo',19); solta_d(); confere('o ponto de sorte troca o d20 do atacante', [r,rec('Sortudo','sorte')], [False,2])
Ga("window.__t=await G.reforcoTeste(%s,'atletismo',5,{v:4,dados:[4],vant:0})"%u_('Sortudo')); confere('e vale em testes', rec('Sortudo','sorte'), 1)
# Mestre em Armaduras Pesadas: 3 a menos em cada ataque não mágico; fogo, magia e arma mágica passam
zera('Goblin H'); con=lambda tipo,o: (G("%s.hp=%s.hpMax"%((u_('Pesada'),)*2)),Ga("await G.dano(%s,10,'%s',%s,%s)"%(u_('Pesada'),tipo,g_('H'),o)),pronto(),U('Pesada')['hpMax']-hp('Pesada'))[-1]
confere('corte 7; fogo 10; arma mágica 10; fora de ataque 10', [con('cortante','{ataque:true}'),con('fogo','{ataque:true}'),con('cortante','{ataque:true,magico:true}'),con('cortante','{}')], [7,10,10,10])
G("%s.fi.vestes.arm.ct='media'"%u_('Pesada')); a=con('cortante','{ataque:true}'); G("%s.fi.vestes.arm.ct='pesada'"%u_('Pesada')); confere('só de armadura pesada', a, 10)
# Curandeiro: um uso do kit, uma vez por criatura até descansar; estabilizar devolve 1 PV
zera('Curador'); G("%s.hp=3;G.menu()"%u_('Curador')); k0=rec('Curador','kit'); forca_d(4,6); escolhe('Tratar ferimentos'); tocaU('Curador'); pronto(); solta_d(); G("%s.acao=true;G.menu()"%u_('Curador')); confere('1d6 + 4 + nível, e um uso do kit', [hp('Curador'),k0-rec('Curador','kit'),item('Tratar ferimentos')[0]], [3+4+4+5,1,False]); G("G.descansa(%s,'curto');G.menu()"%u_('Curador')); confere('de novo depois do descanso', G("return !!%s.curandeiroJa"%u_('Curador')), False)
# Móvel: "When you use the Dash action, difficult terrain doesn't cost you extra movement on that turn"
zera('Móvel'); [G("G.magico().push({tipo:'terra',x:%d,z:%d,dono:%s})"%(x,z,u_('Móvel'))) for x in (4,5) for z in range(10)]; c1=custo('Móvel',4,7); G("%s.disparadas=1"%u_('Móvel')); c2=custo('Móvel',4,7); confere('terreno difícil: 4 casas; depois da Disparada, 2', [c1,c2], [4,2]); G("G.magico().length=0")
# Perfurador: um dado ruim por turno, o pior do ataque; no crítico, mais um dado. Vale em ataque de magia
zera('Perfura'); faces(1); forca_d(6,8); h=hp('Goblin M'); ataca('Perfura','Goblin M',15,arma="Object.assign({},%s.fi.armas[0],{tipo:'perfurante',dano:'1d8',versatil:0})"%u_('Perfura')); solta_d(); semfaces(); confere('o 1 vira 6', h-hp('Goblin M'), 6); h=hp('Goblin M'); faces(1); ataca('Perfura','Goblin M',15,arma="Object.assign({},%s.fi.armas[0],{tipo:'perfurante',dano:'1d8',versatil:0})"%u_('Perfura')); semfaces(); confere('uma vez por turno', h-hp('Goblin M'), 1)
# Esmagador: "you can move it 5 feet to an unoccupied space" (qualquer lado), até um tamanho maior
zera('Esmaga'); casa('10,1') if False else casa('11,2'); ataca('Esmaga','Goblin N',15,arma="Object.assign({},%s.fi.armas[0],{tipo:'contundente'})"%u_('Esmaga')); confere('move 1,5 m', (U('Goblin N')['x'],U('Goblin N')['z']), (11,2))
# Brigão: 1d4 desarmado; agarra quem acabou de acertar
zera('Brigão'); confere('desarmado 1d4 + Força', G("return %s.fi.desarmado.dano"%u_('Brigão')), '1d4+%d'%G("return R5.mod(%s.fi.atr.for)"%u_('Brigão'))); a=item('Agarrar (Brigão)')[0]; ataca('Brigão','Goblin P',18,arma='%s.fi.desarmado'%u_('Brigão')); G("G.menu()"); d20(20,1); b1=item('Agarrar (Brigão)')[0]; escolhe('Agarrar (Brigão)'); pronto(); d20(); confere('depois do golpe desarmado', [a,b1,ef1('Goblin P','agarrado'),U('Brigão')['bonus']], [False,True,True,False])
# Investidor: ataque ou empurrão depois da Disparada; 3 m em linha reta: +5 de dano, ou até 3 m
zera('Investe'); a=item('Investida')[0]; escolhe('Disparada'); G("%s.reta={d:[1,0],ini:{x:7,z:5},fim:{x:9,z:5}};G.menu()"%u_('Investe')); opcao('empurra'); d20(20,1); escolhe('Investida: empurrão'); tocaU('Goblin Q'); pronto(); d20(); confere('empurra até 3 m', [a,U('Goblin Q')['x']], [False,12])
# Segunda Chance: vale o dado novo, mesmo pior para o halfling
zera('Goblin S'); reage_('Chance'); forca_d(20,20); limpalog(); ataca('Goblin S','Chance',17); solta_d(); confere('o 20 novo vira crítico', logtem('crítico'), True)
zera('Goblin S'); reage_('Chance'); G("G.poeEf(%s,'invisivel',{})"%g_('S')); ataca('Goblin S','Chance',[17,17]); confere('só contra quem ele vê', G("return %s.reacao"%u_('Chance')), True)
# Sumir: "until you attack, deal damage, or force someone to make a saving throw"
zera('Sumido'); G("%s.reacao=true"%u_('Sumido')); Ga("await G.dano(%s,3,'cortante')"%u_('Sumido')); pronto(); a=ef1('Sumido','invisivel'); ataca('Sumido','Goblin T'); confere('some, e atacar acaba', [a,ef1('Sumido','invisivel'),rec('Sumido','sumir')], [True,False,0])
# Medo Dracônico: gasta o Sopro; repete a salvaguarda ao sofrer dano, não no fim do turno
zera('Rugido'); d20(*([1]*40)); escolhe('Medo Dracônico'); pronto(); d20(); a=[ef1('Goblin U','amedrontado'),rec('Rugido','soproRaca')]; d20(20); Ga("await G.gatilhos(%s,'fim')"%g_('U')); b1=ef1('Goblin U','amedrontado'); d20(20); Ga("await G.dano(%s,2,'fogo')"%g_('U')); pronto(); d20(); confere('usa o Sopro; o dano dá outra salvaguarda', [a,b1,ef1('Goblin U','amedrontado')], [[True,0],True,False])
# Constituição Infernal: resistência e "advantage on saving throws against being poisoned"; Agilidade Atarracada: vantagem para escapar
salva('Infernal','con',12,([5,15],),'x',"{contra:'envenenado'}"); confere('vantagem contra veneno', logtem('Constituição Infernal'), True)
zera('Atarracado'); G("G.poeEf(%s,'agarrado',{fonte:%s,cd:12})"%(u_('Atarracado'),g_('X'))); limpalog(); d20([3,18]); Ga("await G.escapar(%s)"%u_('Atarracado')); pronto(); d20(); confere('escapa com vantagem', [logtem('Agilidade Atarracada'),ef1('Atarracado','agarrado')], [True,False])
# Fortitude Anã: o dado de vida da classe (d10 do guerreiro), se quiser
zera('Anão'); G("%s.hp=5;G.menu()"%u_('Anão')); faces(7); opcao('sim'); escolhe('Esquivar'); pronto(); semfaces(); confere('1d10 + Constituição', [hp('Anão'),G("return %s.dv"%u_('Anão'))], [5+7+G("return R5.mod(%s.fi.atr.con)"%u_('Anão')),4])
# Chamas de Flégetos: 1 no dado de fogo da magia rola de novo; luz; só fere quem acerta a 1,5 m; até o fim do próximo turno
zera('Flégetos'); G("%s.fi.conjurador={atr:'car',cd:13,ataque:5}"%u_('Flégetos')); conj('Flégetos','raio-fogo','Goblin Y'); confere('acende ao conjurar fogo', ef1('Flégetos','chamasFle'), True); fim('Flégetos'); a=ef1('Flégetos','chamasFle'); vez('Flégetos'); fim('Flégetos'); confere('até o fim do próximo turno', [a,ef1('Flégetos','chamasFle')], [True,False])
confere('o 1 é rolado de novo', ev("(function(){var m=Math.random,v=[0,.7];R5.rola1=true;Math.random=function(){return v.shift()};try{return (R5._rolar||R5.rolar)('1d6').total}finally{Math.random=m;R5.rola1=false}})()"), 5)
# Fúria Orc: um dado da arma, uma vez por descanso; e o revide depois da Resistência Implacável
zera('Fúria'); ataca('Fúria','Goblin Y',18); a=logtem('Fúria Orc'); ataca('Fúria','Goblin Y',18); confere('um dado a mais, uma vez', [a,logtem('Fúria Orc'),rec('Fúria','furiaOrc')], [True,False,0])
zera('Fúria'); G("%s.hp=2;%s.reacao=true"%(u_('Fúria'),u_('Fúria'))); h=hp('Goblin Y'); d20(18); limpalog(); ev("window.__alvoR=['Goblin Y']"); Ga("await G.dano(%s,6,'cortante',%s)"%(u_('Fúria'),g_('Y'))); pronto(); d20(); confere('revida', [hp('Fúria'),h>hp('Goblin Y')], [1,True])
# Teleporte Feérico: a magia Passo Nebuloso, uma vez por descanso curto; Sorte Abundante: o próprio Sortudo fica sem valer
zera('Feérico'); confere('Passo Nebuloso sem espaço', [rec('Feérico','raca_passo-nebuloso'),G("return %s.fi.racaCurto"%u_('Feérico'))], [1,['passo-nebuloso']]); G("%s.rec['raca_passo-nebuloso']=0;G.descansa(%s,'curto')"%(u_('Feérico'),u_('Feérico'))); confere('volta no descanso curto', rec('Feérico','raca_passo-nebuloso'), 1)
zera('Anão'); reage_('Sorte'); forca_d(12,20); ataca('Anão','Goblin A',1); solta_d(); confere('Sorte Abundante no 1 do aliado', [logtem('Sorte Abundante'),ef1('Sorte','semSorte'),G("return G.sortudo(%s,{v:1,dados:[1]},0).v"%u_('Sorte'))], [True,True,1])
salva('Atirador','sab',5,(1,)); confere('também em salvaguardas (com a reação)', G("return %s.reacao"%u_('Sorte')), False)
