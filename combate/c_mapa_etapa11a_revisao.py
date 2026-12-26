# Revisão da etapa 11, 1ª e 2ª partes (26/12/2026): Monge pelo texto do Livro do Jogador, de Xanathar e de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Mão Aberta':(3,1),'Bêbado':(3,3),'Curandeira':(3,5),'Morte':(3,7),'Kensei':(2,8),'Goblin A':(4,1),'Goblin B':(4,3),'Goblin C':(4,5),'Goblin D':(4,7),'Goblin E':(9,8)}
A,B,C,M,K=u_('Mão Aberta'),u_('Bêbado'),u_('Curandeira'),u_('Morte'),u_('Kensei'); GA,GB,GC,GD,GE=[u_('Goblin '+x) for x in 'ABCDE']
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.usouAcao=null;u.rajada=0;u.rajadaCura=false;u.maoUsada=false;u.furtivoUsado=false;u.qtd={};u.fi.armas.forEach(function(a){if(a.consome)u.qtd[a.id]=a.qtd||1})})"); vez(q)
def acao(q,arma='%s.fi.armas[0]'): G("G.consomeAtaque(%s,%s);G.menu()"%(q,arma%q if '%s' in arma else arma))
def ki(q): return G("return %s.rec.ki"%q)
def D(q): return "G.desarmadoDe(%s)"%q
ev("__G.reacoes('sempre')")

# "When you use the Attack action with an unarmed strike or a monk weapon"; armas de monge: "shortswords and any simple melee weapons"
confere('o dardo é arma simples à distância: não é arma de monge', G("return %s.fi.armas.map(function(a){return [a.id,!!a.monge]})"%A), [['espada curta',True],['desarmado',True],['dardo',False]])
zera('Mão Aberta'); acao(A,"%s.fi.armas[2]"); confere('atacou com o dardo: sem o golpe das Artes Marciais, mas a Rajada (qualquer ação de Atacar) vale', (item('Golpe desarmado (bônus)')[0],item('Rajada de Golpes')[0]), (False,True))
acao(A,D('%s')); confere('o segundo ataque desarmado: agora vale', item('Golpe desarmado (bônus)')[0], True)
# "Immediately after you take the Attack action on your turn, you can spend 1 ki point to make two unarmed strikes as a bonus action"
zera('Mão Aberta'); acao(A); confere('com um ataque da ação sobrando, o menu avisa que a Rajada o perde', 'se perde' in item('Rajada de Golpes')[2], True); escolhe('Rajada de Golpes'); confere('e perde', G("return [%s.ataquesRest,%s.rajada]"%(A,A)), [0,2])
# "It can't take reactions until the end of your next turn"
opcao('reacao'); d20(18); Ga("await G.golpeRajada(%s,%s)"%(A,GA)); pronto(); d20(); fim('Mão Aberta'); vez('Goblin A'); confere('no turno do goblin, continua sem reações', G("return G.reacaoLivre(%s)"%GA), False)
fim('Goblin A'); vez('Mão Aberta'); confere('no próximo turno do monge, ainda', G("return G.reacaoLivre(%s)"%GA), False); fim('Mão Aberta'); confere('acabou o turno dele: voltam', G("return G.reacaoLivre(%s)"%GA), True)
# Passo do Vento: "your jump distance is doubled for the turn"; a magia Salto triplica: os dois juntos multiplicam
zera('Mão Aberta'); FA=G("return %s.fi.atr.for"%A); G("%s.ef.passoVento={}"%A); s1=G("return G.saltoPes(%s).corrida"%A); G("%s.ef.salto={}"%A); confere('salto: dobro, e com a magia Salto seis vezes', (s1,G("return G.saltoPes(%s).corrida"%A)), (2*FA,6*FA))

# Misericórdia: "extra necrotic damage equal to one roll of your Martial Arts die + your Wisdom modifier ... only once per turn"
SB=G("return %s.fi.monge.sab"%C); DS=G("return %s.fi.monge.des"%C)
zera('Curandeira'); G("%s.ef.maoDanosa={}"%C); d20(15); faces(4,5); h=hp('Goblin C'); Ga("await G.atacar(%s,%s,%s)"%(C,GC,D(C))); pronto(); d20(); semfaces(); confere('Mão Danosa: 4+%d do golpe e 5+%d de necrótico'%(DS,SB), h-hp('Goblin C'), 4+DS+5+SB)
G("%s.ef.maoDanosa={}"%C); limpalog(); d20(15); Ga("await G.atacar(%s,%s,%s)"%(C,GC,D(C))); pronto(); d20(); confere('segunda vez no mesmo turno, não', logtem('Mão Danosa'), False)
vez('Goblin C'); limpalog(); d20(15); Ga("await G.atacar(%s,%s,%s)"%(C,GC,D(C))); pronto(); d20(); confere('"once per turn": no turno de outro, vale de novo', logtem('Mão Danosa'), True)
# "you can replace one of the unarmed strikes with a use of this feature"
zera('Curandeira'); acao(C); escolhe('Rajada de Golpes'); G("%s.hp=5;%s.acao=false;G.menu()"%(C,C)); escolhe('Mão Curativa'); tocaU('Curandeira'); pronto(); G("G.menu()"); confere('só um dos golpes vira cura', (G("return %s.rajada"%C),item('Mão Curativa')[0]), (1,False))
zera('Curandeira'); G("%s.hp=5;%s.acao=false;%s.acaoExtra=true;G.menu()"%(C,C,C)); confere('a ação extra da Velocidade não serve para a Mão Curativa', item('Mão Curativa')[0], False)

# Longa Morte: "When you reduce a creature within 5 feet of you to 0 hit points"
zera('Morte'); G("%s.hp=3;%s.pvt=0"%(GD,M)); Ga("await G.dano(%s,5,'contundente',%s)"%(GD,M)); pronto(); confere('com qualquer dano dele (não só no ataque)', G("return %s.pvt===%s.fi.monge.sab+5"%(M,M)), True)

# Kensei: "Weapons of the chosen types are monk weapons for you"; "any target you hit with a ranged attack using a kensei weapon takes an extra 1d4 damage of the weapon's type"
confere('Kensei: a arma corpo a corpo e a à distância da ficha; o dardo usa o dado de Artes Marciais (d6)', G("return %s.fi.armas.filter(function(a){return a.kensei}).map(function(a){return [a.id,a.dano.slice(0,3),!!a.monge]})"%K), [['espada curta','1d6',True],['dardo','1d6',True]])
zera('Kensei'); escolhe('Tiro do Kensei'); poe('Goblin E',6,8); d20(15); faces(3,2); h=hp('Goblin E'); DK=G("return %s.fi.monge.des"%K); Ga("await G.atacar(%s,%s,%s.fi.armas.filter(function(a){return a.id==='dardo'})[0])"%(K,GE,K)); pronto(); d20(); semfaces(); confere('Tiro do Kensei com o dardo: 3+%d e 2'%DK, h-hp('Goblin E'), 3+DK+2)
limpalog(); d20(15); Ga("await G.atacar(%s,%s,{nome:'Funda',distancia:[30,120],ataque:7,dano:'1d4',tipo:'contundente',anim:'tiro',id:'funda'})"%(K,GE)); pronto(); d20(); confere('com outra arma à distância, não', logtem('Tiro do Kensei'), False)
# "If you make an unarmed strike as part of the Attack action on your turn and are holding a kensei weapon, ... +2 bonus to AC until the start of your next turn"
zera('Kensei'); c0=G("return G.ca(%s)"%K); acao(K); confere('só a espada: sem Aparar', G("return G.ca(%s)"%K)-c0, 0); acao(K,D('%s')); confere('o segundo ataque da ação desarmado: +2 de CA', G("return G.ca(%s)"%K)-c0, 2)

# Desviar Projéteis: "you can catch the missile if ... you have at least one hand free"
arco="{id:'arco',nome:'Arco',distancia:[80,320],ataque:4,dano:'1d6+2',tipo:'perfurante',anim:'tiro',tiro:'flecha'}"
zera('Goblin E'); poe('Goblin E',7,3); limpalog(); G("G.poeEf(%s,'agarrado',{fonte:%s});%s.luzes=[{tipo:'tocha'}]"%(GB,B,B)); h=hp('Bêbado'); opcao('sim'); d20(19); faces(3); Ga("await G.atacar(%s,%s,%s)"%(GE,B,arco)); pronto(); d20(); semfaces(); confere('com as duas mãos ocupadas, desvia mas não devolve', (hp('Bêbado')==h,logtem('Projétil devolvido')), (True,False))
