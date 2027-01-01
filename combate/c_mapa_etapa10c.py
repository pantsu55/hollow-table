# Etapa 10 (3ª parte): Berserker, Totêmico, Fanático, Guardião Ancestral, Samurai e Cavaleiro do Dragão Púrpura
# (refeito na revisão de 25/12/2026: turnos e botões de verdade, com a frase do livro que cada teste confere)
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Berserker':(3,3),'Totêmico':(3,5),'Fanático':(3,7),'Guardião':(8,3),'Samurai':(8,5),'Dragão':(8,7),'Goblin A':(4,3),'Goblin B':(4,5),'Goblin C':(4,7),'Goblin D':(9,3),'Goblin E':(9,5)}
confere('elenco', list(N), list(P))
B,T,F,GU,S,D=[u_(n) for n in list(P)[:6]]; HEROIS=list(P)[:6]
FACE,MOD=G("var d=%s.fi.armas[0].dano;return [+d.match(/d(\\d+)/)[1],+d.split('+')[1]]"%B)
def zera(**totem):
    """todos inteiros nos seus postos, sem Fúria, com os usos cheios; totem= troca o animal do Totêmico"""
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.atacouDesde=u.sofreuDesde=u.furiaDivinaUsada=u.ancestraisUsado=false;u.atqTurno=0;u.qtd=null;u.pvtDe=null});G.U.forEach(function(u){if(u.fi.armas.some(function(a){return a.consome})){u.qtd={};u.fi.armas.forEach(function(a){if(a.consome)u.qtd[a.id]=a.qtd||1})}});%s.fi.totem='%s'"%(T,totem.get('totem','lobo')))
    G("G.U.forEach(function(u){if(!u._vk){u._vk=1;u._v=u.fi.vestes||null}u.fi.vestes=u._v})")   # pesada() troca a armadura vestida
def pesada(n): G("%s.fi.vestes={arm:{ct:'pesada'}}"%u_(n))
def furia(q='Fúria'): escolhe(q); espera(300); pronto()
def ataca(q,alvo,arma='fi.armas[0]',opt='{}'):
    h=hp(alvo); Ga("await G.atacar(%s,%s,%s,%s)"%(u_(q),u_(alvo),arma if arma[:2] in ('G.','Ob') else u_(q)+'.'+arma,opt)); pronto(); return h-hp(alvo)
def acerta(q,alvo,face,**k): d20(15); faces(face); r=ataca(q,alvo,**k); d20(); semfaces(); return r
def erra(q,alvo): d20(2); r=ataca(q,alvo); d20(); return r
def van(a,b,dist='false'): return G("return G.vantagemDe(%s,%s,%s.fi.armas[0],%s).v"%(u_(a),u_(b),u_(a),dist))
def leva(n,q,tipo,fonte='null'): h=hp(n); Ga("await G.dano(%s,%d,'%s',%s)"%(u_(n),q,tipo,fonte)); pronto(); return h-hp(n)
def exa(n): return G("return G.B5.exaustao(%s.ef)"%u_(n))
def mov(n): return U(n)['mov']
def passa(n,rodada=True):
    """o turno de n começa de novo, na rodada seguinte"""
    if rodada: G("G.proxRodada()")
    vez(n)
def continua(n):
    """a Fúria de n não acaba por falta de ataque no fim do turno"""
    G("%s.atacouDesde=true"%u_(n))

# ================ Berserker ================
# "Starting when you choose this path at 3rd level, you can go into a frenzy when you rage"
zera(); vez('Berserker'); G("G.menu()")
confere('as duas Fúrias no menu', (item('Fúria')[0],item('Fúria Frenética')[0]), (True,True))
furia('Fúria Frenética'); confere('gasta uma Fúria e a ação bônus, não a ação', (ef1('Berserker','furiaB'),G("return %s.rec.furia"%B),U('Berserker')['bonus'],U('Berserker')['acao']), (True,2,False,True))
# "for the duration of your rage you can make a single melee weapon attack as a bonus action on each of your turns after this one"
FR='Machado Grande (Frenesi)'
G("%s.bonus=true;G.menu()"%B); confere('no turno em que entra em Fúria, nem com outra ação bônus há o ataque', item(FR), None)
erra('Berserker','Goblin A'); fim('Berserker'); vez('Goblin A'); passa('Berserker'); G("G.menu()"); confere('no turno seguinte, há', item(FR)[0], True)
h=hp('Goblin A'); d20(15); faces(6); escolhe(FR); toca(4,3); espera(300); pronto()
confere('acerta: 6 + Força + 2 da Fúria, com a ação bônus; a ação fica', (h-hp('Goblin A'),U('Berserker')['bonus'],U('Berserker')['acao']), (6+MOD+2,False,True))
G("G.menu()"); confere('um só por turno', item(FR)[0], False)
confere('os dois ataques da ação continuam', item('Machado Grande')[0], True)
# o primeiro ataque do turno pode ser o do Frenesi: "When you make your first attack on your turn, you can decide to attack recklessly"
passa('Berserker'); G("%s.acao=false;G.menu()"%B); confere('sem a ação, dá para ser descuidado no ataque do Frenesi', item('Ataque Descuidado')[0], True)
escolhe('Ataque Descuidado'); espera(200); confere('e ele sai com vantagem', van('Berserker','Goblin A'), 1)
# ataque corpo a corpo com arma: sem arma na mão, o desarmado também é
passa('Berserker'); G("%s.largadas={};%s.fi.armas.forEach(function(a){%s.largadas[a.id]=1});G.menu()"%(B,B,B)); h=hp('Goblin A'); d20(15); escolhe('Ataque desarmado (Frenesi)'); toca(4,3); espera(300); pronto()
confere('sem arma: o soco (1 + Força + 2)', h-hp('Goblin A'), 1+MOD+2)
passa('Berserker'); poe('Goblin A',6,3); G("%s.largadas={};G.menu()"%B); confere('ninguém ao alcance: apagado', item(FR)[0], False)
# Lentidão: "it can't make more than one melee or ranged attack during its turn"
passa('Berserker'); poe('Goblin A',4,3); G("%s.ef.lentidao={fonte:%s}"%(B,B)); erra('Berserker','Goblin A'); G("%s.bonus=true;G.menu()"%B); confere('com Lentidão, depois de um ataque não há o do Frenesi', item(FR), None)
# "When your rage ends, you suffer one level of exhaustion", acabe como acabar
def frenesi(antes=0):
    zera(); vez('Berserker'); G("%s.ef.exaustao=%s"%(B,'{nv:%d}'%antes if antes else 'undefined')); furia('Fúria Frenética')
def fim_e_exaustao(): return (ef1('Berserker','furiaB'),exa('Berserker'))
frenesi(); limpalog(); fim('Berserker'); confere('turno sem atacar nem sofrer dano: acaba e cobra 1 nível', fim_e_exaustao(), (False,1))
L=[l for l in ev('window.__LOG') if 'Berserker' in l and ('Fúria' in l or 'exaustão' in l)]; confere('no registro, primeiro o fim da Fúria, depois a exaustão, uma vez', [('acaba' in l,'exaustão 1' in l) for l in L], [(True,False),(False,True)])
frenesi(); G("%s.bonus=true;G.menu()"%B); escolhe('Acabar a Fúria'); pronto(); confere('por vontade própria', fim_e_exaustao(), (False,1))
frenesi(); leva('Berserker',60,'fogo'); confere('caindo com 0 PV', (hp('Berserker'),)+fim_e_exaustao(), (0,False,1))
frenesi(); G("%s.ef.furiaB.dur.n=1"%B); continua('Berserker'); vez('Goblin A'); vez('Berserker'); confere('depois de 1 minuto', fim_e_exaustao(), (False,1))
frenesi(); G("G.poeEf(%s,'dormindo',{})"%B); confere('adormecendo', fim_e_exaustao(), (False,1))
frenesi(); G("G.poeEf(%s,'inconsciente',{})"%B); confere('inconsciente', fim_e_exaustao(), (False,1))
frenesi(); G("G.descansa(%s,'curto')"%B); confere('num descanso curto (a Fúria dura 1 minuto)', fim_e_exaustao(), (False,1))
frenesi(); G("G.descansa(%s,'longo')"%B); confere('num longo, que tira um nível', fim_e_exaustao(), (False,0))
zera(); vez('Berserker'); furia(); fim('Berserker'); confere('a Fúria comum não cobra nada', fim_e_exaustao(), (False,0))
# 2º nível: "Speed halved"; a conta do movimento do turno muda uma vez só
frenesi(1); m=mov('Berserker'); G("%s.bonus=true;G.menu()"%B); escolhe('Acabar a Fúria'); pronto()
confere('do 1º para o 2º nível no próprio turno: de 8 casas para 4', (m,mov('Berserker'),exa('Berserker')), (8,4,2))
frenesi(5); leva('Berserker',60,'fogo'); confere('do 5º para o 6º nível: morre', (exa('Berserker'),U('Berserker')['morto']), (6,True))
zera(); G("%s.ef.exaustao={nv:5}"%B); vez('Berserker'); G("G.menu()"); confere('com 5 níveis, o botão avisa que o 6º mata', 'já está com 5: o 6º mata' in item('Fúria Frenética')[2], True)
# jogado pelo mestre (Agir sozinho), ele também usa o ataque do Frenesi: dois da ação e um da ação bônus
frenesi(); continua('Berserker'); fim('Berserker'); passa('Berserker'); limpalog(); d20(15,15,15); Ga("await G.ia(%s)"%B); espera(600); pronto(); confere('Agir sozinho: três ataques no turno', len([l for l in ev('window.__LOG') if 'Berserker (Machado Grande)' in l]), 3)
# de armadura pesada a Fúria não dá os benefícios dela, mas o Frenesi não pede estar sem armadura
zera(); pesada('Berserker'); vez('Berserker'); furia('Fúria Frenética'); continua('Berserker'); fim('Berserker'); passa('Berserker'); G("G.menu()"); confere('de armadura pesada, o ataque do Frenesi continua', item(FR)[0], True)

# ================ Totêmico ================
def totem(k,arm=False):
    zera(totem=k)
    if arm: pesada('Totêmico')
    vez('Totêmico'); furia(); limpalog()
TIPOS=['ácido','contundente','cortante','perfurante','fogo','frio','elétrico','trovejante','energia','necrótico','radiante','veneno','psíquico']
# Urso: "While raging, you have resistance to all damage except psychic damage" (sem pedir nada da armadura)
zera(totem='urso'); G("%s.hp=%s.hpMax=500"%(T,T)); confere('Urso fora da Fúria: dano inteiro', [leva('Totêmico',10,t) for t in ('fogo','cortante')], [10,10])
for arm in (False,True):
    totem('urso',arm); G("%s.hp=%s.hpMax=500"%(T,T)); confere('Urso em Fúria%s: metade de tudo, menos psíquico'%(', de armadura pesada' if arm else ''), [leva('Totêmico',10,t) for t in TIPOS], [5]*12+[10])
totem('lobo'); G("%s.hp=%s.hpMax=500"%(T,T)); confere('os outros totens: só a resistência da Fúria', [leva('Totêmico',10,t) for t in TIPOS], [10]+[5]*3+[10]*9)
# Lobo: "your friends have advantage on melee attack rolls against any creature within 5 feet of you that is hostile to you"
def lobo(a,alvo,dist='false',arma='fi.armas[0]'): return G("return G.vantagemDe(%s,%s,%s,%s).pos.indexOf('Totem do Lobo de Totêmico')>=0"%(u_(a),u_(alvo),arma if arma[0]=='{' else u_(a)+'.'+arma,dist))
zera(); poe('Fanático',4,4); confere('Lobo fora da Fúria: nada', van('Fanático','Goblin B'), 0)
vez('Totêmico'); furia(); confere('Lobo: vantagem do amigo no corpo a corpo contra quem está a 1,5 m dele', (van('Fanático','Goblin B'),lobo('Fanático','Goblin B')), (1,True))
confere('não dá a ele mesmo, nem à distância, nem contra o Goblin A, a 3 m dele', (lobo('Totêmico','Goblin B'),lobo('Fanático','Goblin B','true'),lobo('Berserker','Goblin A')), (False,)*3)
confere('"melee attack rolls": o ataque mágico corpo a corpo do amigo também', lobo('Fanático','Goblin B','false',"{nome:'Toque',dano:'1d8',tipo:'elétrico',magia:1,atk:5}"), True)
confere('os inimigos não ganham nada contra os amigos dele', van('Goblin B','Fanático'), 0)
setu('Totêmico','u.implacavelUsado=true')  # meio-orc: sem a Resistência Implacável, para cair de verdade
leva('Totêmico',60,'psíquico'); confere('ele caiu: acabou', van('Fanático','Goblin B'), 0)
# Águia: "While you're raging and aren't wearing heavy armor, other creatures have disadvantage on opportunity attack rolls against you, and you can use the Dash action as a bonus action on your turn"
def sai(k,arm=False):
    """o Totêmico sai de perto do Goblin B, que faz o ataque de oportunidade com 19 e 3: com desvantagem, o 3 erra"""
    totem(k,arm); G("%s.pvt=0;%s.fi.ca=12"%(T,T)); h=hp('Totêmico'); d20([19,3] if k=='aguia' and not arm else 19); toca(1,5); pronto(); d20(); return (U('Totêmico')['x'],h-hp('Totêmico')>0,G("return %s.reacao"%u_('Goblin B')))
confere('Águia: o ataque de oportunidade contra ele sai com desvantagem e erra', sai('aguia'), (1,False,False))
confere('nos outros totens, sai normal e acerta', sai('lobo'), (1,True,False))
confere('Águia de armadura pesada: normal também', sai('aguia',True), (1,True,False))
totem('aguia'); r=G("return [G.REACOES.oportunidade.prev(%s,{quem:%s}),G.vantagemDe(%s,%s,%s.fi.armas[0],false).v]"%(u_('Goblin B'),T,u_('Goblin B'),T,u_('Goblin B')))
confere('a pergunta da reação já mostra a desvantagem; um ataque comum não a tem', ('desvantagem' in r[0],r[1]), (True,0))
m=mov('Totêmico'); G("%s.bonus=true;G.menu()"%T); escolhe('Disparada (Águia)'); confere('a Disparada como ação bônus dobra o deslocamento, e a ação fica', (mov('Totêmico')-m,U('Totêmico')['bonus'],U('Totêmico')['acao']), (8,False,True))
totem('aguia',True); G("%s.bonus=true;G.menu()"%T); confere('de armadura pesada, sem a Disparada', item('Disparada (Águia)'), None)
confere('e o registro não promete o que não vale', G("return G.descEf(%s,'furiaB')"%T).count('Águia'), 0)
zera(totem='aguia'); vez('Totêmico'); G("G.menu()"); confere('fora da Fúria, também não', item('Disparada (Águia)'), None)
# Alce: "While you are raging and aren't wearing heavy armor, your walking speed increases by 15 feet"
zera(totem='alce'); vez('Totêmico'); m=mov('Totêmico'); furia(); a=mov('Totêmico'); G("%s.bonus=true;G.menu()"%T); escolhe('Acabar a Fúria'); pronto()
confere('Alce: 12 m, 16,5 m no turno em que a Fúria começa, e 12 m quando acaba', (m,a,mov('Totêmico')), (8,11,8))
totem('alce'); continua('Totêmico'); fim('Totêmico'); passa('Totêmico'); confere('no turno seguinte começa com 16,5 m', mov('Totêmico'), 11)
G("%s.ef.voo={fonte:%s,pes:60}"%(T,T)); confere('é o deslocamento a pé: voando (18 m), continua 18 m', G("return G.deslocPes(%s)"%T), 60)
zera(totem='alce'); pesada('Totêmico'); vez('Totêmico'); m=mov('Totêmico'); furia(); confere('de armadura pesada, nada', mov('Totêmico')-m, 0)
# Tigre: "While raging, you can add 10 feet to your long jump distance" (com corrida, a Força em pés; parado, a metade)
fo=G("return %s.fi.atr.for"%T)
zera(totem='tigre'); a=G("return G.saltoPes(%s)"%T); vez('Totêmico'); furia(); d=G("return G.saltoPes(%s)"%T)
confere('Tigre: 3 m a mais com corrida e parado', (a,d), ({'corrida':fo,'parado':fo//2},{'corrida':fo+10,'parado':fo//2+10}))
def pulo(k,comFuria=True):
    """um rio de 6 m (casas 6 a 9): dá para chegar do outro lado?"""
    zera(totem=k); poe('Goblin B',12,9); poe('Totêmico',4,5)
    if True: vez('Totêmico')
    if comFuria: furia()
    G("window.__m=[];for(var x=6;x<10;x++)for(var z=0;z<G.V.ROWS;z++){var t=G.M[x][z];__m.push([t,t.water,t.walk]);t.water=true;t.walk=false}"); poe('Guardião',0,0); poe('Samurai',0,1); poe('Goblin D',12,0); poe('Goblin E',12,1); poe('Dragão',0,2)
    r=G("%s.mov=8;var c=G.caminhosDe(%s)['10,5'];return !!c"%(T,T)); G("__m.forEach(function(q){q[0].water=q[1];q[0].walk=q[2]})"); return r
confere('um vão de 6 m com Força %d: só o Tigre em Fúria pula'%fo, (pulo('lobo'),pulo('tigre',False),pulo('tigre')), (False,False,True))

# ================ Fanático ================
# "While you're raging, the first creature you hit on each of your turns with a weapon attack takes extra damage equal to 1d6 + half your barbarian level"
zera(); vez('Fanático'); base=acerta('Fanático','Goblin C',6); confere('sem Fúria: só o machado', base, 6+MOD)
zera(); vez('Fanático'); furia(); limpalog(); d20(2,15,15); faces(6,5,6); a=[ataca('Fanático','Goblin C') for _ in range(3)]
confere('em Fúria: errar não gasta; o 1º acerto soma 5+2 (e o +2 da Fúria); o 2º, só o +2', a, [0,base+2+7,base+2])
confere('o dano a mais é radiante', G("return %s.fi.furiaDivina"%F), {'dano':'1d6+2','tipo':'radiante'})
G("%s.fi.imune=['radiante']"%u_('Goblin C')); passa('Fanático'); d20(15); faces(6,5); r=ataca('Fanático','Goblin C'); G("%s.fi.imune=undefined"%u_('Goblin C')); confere('no turno seguinte vale de novo; contra quem é imune a radiante, só essa parte some', r, base+2)
passa('Fanático'); d20(20); faces(6,6,5,5); confere('no crítico, os dados dobram (6+6 e 5+5), os números não', ataca('Fanático','Goblin C'), 12+MOD+2+10+2)
passa('Fanático'); poe('Goblin C',6,7); d20(15); faces(6,5); confere('arma arremessada também é ataque com arma (sem o +2 da Fúria)', ataca('Fanático','Goblin C','G.arremessada(%s.fi.armas[2])'%F), 6+MOD+7)
poe('Goblin C',4,7); vez('Goblin C'); confere('num ataque de oportunidade, no turno de outro, não', acerta('Fanático','Goblin C',6), base+2)
# "The extra damage is necrotic or radiant; you choose the type of damage when you gain this feature": a escolha fica no Trocar personagem (decisão do Gabriel, 25/12/2026)
def divina(tipo,imune):
    """o 1º acerto em Fúria de um Fanático que escolheu tipo (None = não escolheu), contra um goblin imune a um dos dois"""
    zera(); G("G.trocaUnidade(%s,{cls:'barbaro',sub:'fanatico',race:'humano',sr:'padrao',lvl:5,nome:'Fanático',ch:%s})"%(F,json.dumps({'divina3':[tipo]} if tipo else {})))
    vez('Fanático'); furia(); G("%s.fi.imune=['%s']"%(u_('Goblin C'),imune)); d20(15); faces(6,5); r=ataca('Fanático','Goblin C'); G("%s.fi.imune=undefined"%u_('Goblin C')); return r
confere('escolheu necrótico: a parte da Fúria Divina some contra quem é imune a necrótico, não contra quem é imune a radiante', (divina('necrotico','necrótico'),divina('necrotico','radiante')), (base+2,base+2+7))
divina('necrotico','psíquico'); passa('Fanático'); d20(15); faces(6,5); r=Ga("var q=await G.atacar(%s,%s,%s.fi.armas[0]);r=q.causado.map(function(c){return [c.tipo,c.q]})"%(F,u_('Goblin C'),F)); pronto(); d20(); semfaces()
confere('o que o goblin sofre, por tipo: o machado (com o +2 da Fúria) e 5+2 de necrótico', r, [['cortante',base+2],['necrótico',7]])
confere('escolheu radiante, ou nada: o contrário', (divina('radiante','radiante'),divina('radiante','necrótico'),divina(None,'radiante'),divina(None,'necrótico')), (base+2,base+2+7)*2)

# ================ Guardião Ancestral ================
# "While you're raging, the first creature you hit with an attack on your turn becomes the target of the warriors ... Until the start of your next turn, that target has disadvantage on any attack roll
# that isn't against you, and when the target hits a creature other than you with an attack, that creature has resistance to the damage dealt by the attack. The effect on the target ends early if your rage ends"
PA='ancestrais'
def cerca():
    zera(); poe('Goblin E',9,4); vez('Guardião'); furia(); acerta('Guardião','Goblin D',6)
zera(); vez('Guardião'); acerta('Guardião','Goblin D',6); confere('sem Fúria, nada', ef1('Goblin D',PA), False)
zera(); poe('Goblin E',9,4); vez('Guardião'); furia(); erra('Guardião','Goblin D'); a=ef1('Goblin D',PA); acerta('Guardião','Goblin D',6); acerta('Guardião','Goblin E',6)
confere('errar não marca; marca o 1º que ele acerta no turno, e só ele', (a,ef1('Goblin D',PA),ef1('Goblin E',PA)), (False,True,False))
confere('o cercado: desvantagem contra os outros, normal contra o Guardião', (van('Goblin D','Samurai'),van('Goblin D','Guardião')), (-1,0))
GD=G("var d=%s.fi.armas[0].dano;return +d.split('+')[1]"%u_('Goblin D'))
TIRO="Object.assign({},%s.fi.armas[0],{distancia:[80,320],base:null})"%u_('Goblin D')
def golpe(alvo,face,arma='fi.armas[0]'): d20([19,18]); faces(face); r=ataca('Goblin D',alvo,arma); d20(); semfaces(); return r
poe('Samurai',9,2); confere('o outro sofre metade (5 + %d, para baixo), também de um tiro'%GD, (golpe('Samurai',5),golpe('Samurai',5,TIRO)), ((5+GD)//2,(5+GD)//2))
G("%s.ef.furiaB.resist=[]"%GU); confere('o Guardião sofre inteiro (aqui, sem a resistência da própria Fúria)', golpe('Guardião',5), 5+GD)
confere('a resistência é do dano do ataque: o fogo do mesmo goblin, não', leva('Samurai',10,'fogo',u_('Goblin D')), 10)
# decisão do Gabriel (25/12/2026): o veneno que depende de uma salvaguarda depois do golpe não é "damage dealt by the attack", nem aqui nem na Esquiva Sobrenatural
def mordida(alvo): d20([19,18,1]); faces(5,4,4); r=ataca('Goblin D',alvo,"Object.assign({},%s.fi.armas[0],{base:null,veneno:{cd:30,dano:'2d6',tipo:'veneno'}})"%u_('Goblin D')); d20(); semfaces(); return r
confere('mordida venenosa: metade do golpe (5 + %d) e o veneno inteiro (4 + 4)'%GD, mordida('Samurai'), (5+GD)//2+8)
# "Multiple instances of resistance ... count as only one instance"
poe('Berserker',10,3); G("%s.ef.furiaB={fonte:%s,dano:2,forca:true,resist:['contundente','cortante','perfurante']}"%(B,B)); confere('contra quem já resiste (outro bárbaro em Fúria), metade uma vez só', golpe('Berserker',5), (5+GD)//2)
G("%s.ef.furiaB=undefined;delete %s.ef.furiaB;%s.ef.protecaoLaminas={}"%(B,B,B)); confere('e com a Proteção contra Lâminas, também', golpe('Berserker',5), (5+GD)//2)
fim('Guardião'); confere('dura além do turno dele', ef1('Goblin D',PA), True)
vez('Goblin D'); vez('Guardião'); confere('e acaba no começo do próximo', (ef1('Goblin D',PA),van('Goblin D','Samurai')), (False,0))
poe('Goblin D',11,3); d20(15); ataca('Guardião','Goblin D','G.arremessada(%s.fi.armas[2])'%GU); confere('"with an attack": a machadinha arremessada também marca', ef1('Goblin D',PA), True)
zera(); poe('Berserker',10,3); G("%s.fi.esquivaSobrenatural=1"%B); vez('Goblin D'); confere('a Esquiva Sobrenatural, igual: metade do golpe, veneno inteiro', mordida('Berserker'), (5+GD)//2+8); G("delete %s.fi.esquivaSobrenatural"%B)
cerca(); vez('Goblin E'); G("delete %s.ef.ancestrais;%s.ancestraisUsado=false"%(u_('Goblin D'),GU)); acerta('Guardião','Goblin D',6); confere('num ataque no turno de outro, não marca', ef1('Goblin D',PA), False)
cerca(); G("%s.bonus=true;G.menu()"%GU); escolhe('Acabar a Fúria'); pronto(); confere('acabou a Fúria: o efeito acaba na hora', ef1('Goblin D',PA), False)
cerca(); leva('Guardião',60,'fogo'); confere('o Guardião caiu', (ef1('Goblin D',PA),van('Goblin D','Samurai')), (False,0))
cerca(); leva('Guardião',5000,'fogo'); confere('ou morreu: não fica etiqueta sobrando', (U('Guardião')['morto'],ef1('Goblin D',PA)), (True,False))
cerca(); G("G.abreFicha(%s)"%u_('Goblin D')); confere('na ficha do goblin, a etiqueta é de efeito ruim', ev("(function(){var t=[].filter.call(document.querySelectorAll('#fichaC .tags span'),function(s){return /Protetores/.test(s.textContent)})[0];return t&&t.className})()"), 'mal'); pg.keyboard.press('Escape'); espera(100)

# ================ Samurai ================
# "As a bonus action on your turn, you can give yourself advantage on weapon attack rolls until the end of the current turn. When you do so, you also gain 5 temporary hit points ... You can use
# this feature three times, and you regain all expended uses of it when you finish a long rest"
EC='Espírito Combativo'
def ec(): return G("var u=%s;return [u.rec.espirito,u.bonus,u.acao,u.pvt]"%S)
zera(); vez('Samurai'); G("G.menu()"); escolhe(EC); espera(300); confere('ação bônus, um dos 3 usos, 5 PV temporários', ec(), [2,False,True,5])
confere('vantagem com a espada, com a besta e desarmado', [G("return G.vantagemDe(%s,%s,%s,%s).pos.indexOf('%s')>=0"%(S,u_('Goblin E'),a,d,EC)) for a,d in ((S+'.fi.armas[0]','false'),(S+'.fi.armas[1]','true'),(S+'.fi.desarmado','false'))], [True]*3)
confere('num ataque mágico, não', G("return G.vantagemDe(%s,%s,{nome:'Raio',dano:'1d10',tipo:'fogo',magia:1,atk:5},true).pos.length"%(S,u_('Goblin E'))), 0)
fim('Samurai'); confere('acaba no fim do turno; os PV temporários ficam', (ef1('Samurai','espirito'),van('Samurai','Goblin E'),G("return %s.pvt"%S)), (False,0,5))
passa('Samurai'); G("%s.pvt=8;G.menu()"%S); escolhe(EC); espera(300); confere('PV temporários não somam: ficam os 8', ec(), [1,False,True,8])
fim('Samurai'); passa('Samurai'); G("G.menu()"); escolhe(EC); espera(300); fim('Samurai'); passa('Samurai'); G("G.menu()"); confere('depois de 3 usos, apagado', (G("return %s.rec.espirito"%S),item(EC)[0]), (0,False))
G("G.descansa(%s,'curto')"%S); a=G("return %s.rec.espirito"%S); G("G.descansa(%s,'longo')"%S); confere('volta no descanso longo, não no curto', (a,G("return %s.rec.espirito"%S)), (0,3))

# ================ Cavaleiro do Dragão Púrpura ================
# "When you use your Second Wind feature, you can choose up to three creatures within 60 feet of you that are allied with you. Each one regains hit points equal to your fighter level, provided that
# the creature can see or hear you"
RF='Retomar o Fôlego'
def grito(prep='',**pv):
    """fere cada um (PV que faltam), usa o Retomar o Fôlego e devolve o que cada um ganhou"""
    zera(); G(prep or 'return 0')
    for n,f in pv.items(): G("%s.hp-=%d"%(u_(NOME[n]),f))
    vez('Dragão'); a={n:hp(NOME[n]) for n in pv}; faces(4); G("G.menu()"); escolhe(RF); espera(300); pronto(); semfaces(); return {n:hp(NOME[n])-a[n] for n in pv}
NOME=dict(b='Berserker',t='Totêmico',f='Fanático',g='Guardião',s='Samurai',d='Dragão')
confere('ele recupera 1d10+5, e três aliados, 5 cada', grito(d=20,g=20,s=20,b=20), dict(d=9,g=5,s=5,b=5))
confere('cura até o máximo: faltavam 2', grito(g=2), dict(g=2))
zera(); G("var g=%s;g.x=g.px=13;g.z=g.pz=5;var u=%s;u.x=u.px=1;u.z=u.pz=5;var o=%s;o.x=o.px=0;o.z=o.pz=5;u.hp-=20;o.hp-=20"%(D,B,F)); confere('alcance: 18 m (12 casas), não 19,5 m', G("return G.alvosGrito(%s).map(function(o){return o.name})"%D), ['Berserker'])
def ouve(js): zera(); G("%s.hp-=20;var o=%s;%s"%(S,S,js)); return G("return G.alvosGrito(%s).length"%D)
confere('surdo, mas vendo: sim; cego, mas ouvindo: sim; surdo e cego: não', (ouve("o.ef.surdo={}"),ouve("o.ef.cego={}"),ouve("o.ef.surdo={};o.ef.cego={}")), (1,1,0))
confere('caído com 0 PV não vê nem ouve: não', ouve("o.hp=0"), 0)
def muro(h): G("for(var x=0;x<G.V.COLS;x++)G.M[x][6].h=%s;G.luzChao.push({tipo:'vela',x:0,z:0});G.ventoApaga(null,[[0,0]],true)"%h)   # a vela que apaga refaz a conta da visão
h0=G("return G.M[8][6].h"); muro(9); a=(ouve(""),ouve("o.ef.surdo={}")); muro(h0); confere('atrás de um muro, ouve; surdo atrás do muro, nem vê nem ouve', a, (1,0))
zera(); vez('Dragão'); G("G.menu()"); a=item(RF)[0]; G("%s.hp-=5;G.menu()"%GU); confere('todos inteiros: apagado; um aliado ferido: serve, mesmo com ele inteiro', (a,item(RF)[0]), (False,True))
# com mais de três feridos, o jogador escolhe quais
zera()
for n,f in (('Berserker',30),('Totêmico',28),('Guardião',26),('Samurai',10),('Fanático',9)): G("%s.hp-=%d"%(u_(n),f))
confere('no automático, os 3 mais feridos', G("return G.alvosGrito(%s).slice(0,3).map(function(o){return o.name})"%D), ['Berserker','Totêmico','Guardião'])
vez('Dragão'); a={n:hp(n) for n in HEROIS}; ev("__G.reacoes(null)"); G("G.menu()"); ev("__G.escolhe('%s');null"%RF); espera(1500)
q=ev("__G.pergunta()"); confere('com 5 feridos, pergunta quem recupera', 'Grito de Guerra · 1 de 3' in (q or ''), True)
for n in ('Samurai','Fanático','Berserker'): toca(*P[n]); ev("__G.responde(true)"); espera(400)
espera(600); pronto(); ev("__G.reacoes('sempre')"); confere('os três escolhidos recuperam 5; os outros, nada', {n:hp(n)-a[n] for n in HEROIS if n!='Dragão'}, {'Berserker':5,'Totêmico':0,'Fanático':5,'Guardião':0,'Samurai':5})

# ================ Voltar a jogada ================
zera(); vez('Berserker'); m=mov('Berserker'); furia('Fúria Frenética'); G("G.menu()"); a=(ef1('Berserker','furiaB'),G("return %s.rec.furia"%B)); G("G.voltaJogada(-1)"); espera(300); pronto()
b2=(ef1('Berserker','furiaB'),G("return %s.rec.furia"%B),exa('Berserker'),mov('Berserker')); G("G.voltaJogada(1)"); espera(300); pronto()
confere('Voltar desfaz a Fúria Frenética sem cobrar exaustão, e Refazer a traz de volta', (a,b2,(ef1('Berserker','furiaB'),G("return %s.ef.furiaB.frenesi"%B))), ((True,2),(False,3,0,m),(True,True)))
print('FIM')
