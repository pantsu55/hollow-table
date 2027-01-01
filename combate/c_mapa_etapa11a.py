# Etapa 11 (1ª parte): Monge (ki e Artes Marciais), Mão Aberta, Bêbado, Misericórdia, Longa Morte e Kensei
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Mão Aberta':(3,1),'Bêbado':(3,3),'Curandeira':(3,5),'Morte':(3,7),'Kensei':(2,8),'Goblin A':(4,1),'Goblin B':(4,3),'Goblin C':(4,5),'Goblin D':(4,7),'Goblin E':(9,8)}
confere('elenco', sorted(N), sorted(P))
A,B,C,M,K=u_('Mão Aberta'),u_('Bêbado'),u_('Curandeira'),u_('Morte'),u_('Kensei')
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.acaoMonge=null;u.rajada=0;u.maoUsada=false})"); vez(q)
def ataca(q,t,d=15,arma='G.desarmadoDe(%s)'):
    d20(d,d); Ga("await G.atacar(%s,%s,%s)"%(q,t,arma%q)); pronto(); d20()
def acao(q): G("G.consomeAtaque(%s,%s.fi.armas[0])"%(q,q)); G("G.menu()")
def ki(q): return G("return %s.rec.ki"%q)
ev("__G.reacoes('sempre')")

confere('monge 5: CA 16, 12 m, 5 de ki, golpe 1d6+', [G("return [%s.fi.ca>=14,%s.fi.desloc,%s.rec.ki,%s.fi.desarmado.dano.slice(0,3)]"%(A,A,A,A))], [[True,40,5,'1d6']])
zera('Mão Aberta'); it=item('Golpe desarmado (bônus)'); confere('antes de atacar, o golpe bônus não vale', bool(it and it[0]), False)
acao(A); it=item('Golpe desarmado (bônus)'); confere('depois da ação Atacar, vale', bool(it and it[0]), True)
escolhe('Rajada de Golpes'); confere('Rajada: bônus, 1 ki, dois golpes', G("return [%s.bonus,%s.rec.ki,%s.rajada]"%(A,A,A)), [False,4,2])
opcao('derrubar'); d20(18,2,2); Ga("await G.golpeRajada(%s,%s)"%(A,u_('Goblin A'))); pronto(); d20(); confere('Mão Aberta: derruba', [ef1('Goblin A','caido'), G("return %s.rajada"%A)], [True,1])
opcao('reacao'); d20(18,18); Ga("await G.golpeRajada(%s,%s)"%(A,u_('Goblin A'))); pronto(); d20(); confere('Mão Aberta: sem reações', ef1('Goblin A','semReacao'), True)

zera('Mão Aberta'); G("%s.ef.atordoante={}"%A); d20(18,2,2); Ga("await G.atacar(%s,%s,G.desarmadoDe(%s))"%(A,u_('Goblin A'),A)); pronto(); d20()
confere('Golpe Atordoante: 1 ki, falha em Constituição e fica atordoado', [ki(A), ef1('Goblin A','atordoado')], [4,True])

zera('Mão Aberta'); acao(A); escolhe('Defesa Paciente'); confere('Defesa Paciente: esquiva por 1 ki', [ef1('Mão Aberta','esquiva'), ki(A)], [True,4])
zera('Mão Aberta'); mv=G("return %s.mov"%A); escolhe('Passo do Vento (Disparada)'); confere('Passo do Vento: dispara e dobra o salto', [G("return %s.mov"%A)>mv, ef1('Mão Aberta','passoVento'), ki(A)], [True,True,4])

zera('Bêbado'); acao(B); mv=G("return %s.mov"%B); escolhe('Rajada de Golpes'); confere('Bêbado: desengaja e ganha 3 m', [ef1('Bêbado','desengajou'), G("return %s.mov"%B)-mv], [True,2])

zera('Curandeira'); G("%s.ef.maoDanosa={}"%C); limpalog(); ataca(C,u_('Goblin C')); confere('Mão Danosa: necrótico e 1 ki', [logtem('Mão Danosa'), ki(C)], [True,4])
zera('Curandeira'); acao(C); escolhe('Rajada de Golpes'); G("%s.hp=5"%C); G("G.menu()"); escolhe('Mão Curativa'); tocaU('Curandeira'); pronto()
confere('Mão Curativa no lugar de um golpe, sem ki extra', [U('Curandeira')['hp']>5, G("return %s.rajada"%C), ki(C)], [True,1,4])

zera('Morte'); G("%s.hp=1;%s.pvt=0"%(u_('Goblin D'),M)); ataca(M,u_('Goblin D')); confere('Toque da Morte: PV temporários = Sabedoria + nível', G("return %s.pvt===%s.fi.monge.sab+5"%(M,M)), True)

zera('Kensei'); ca=G("return G.ca(%s)"%K); poe('Goblin E',3,8); G("G.consomeAtaque(%s,G.desarmadoDe(%s))"%(K,K)); confere('Aparar do Kensei: +2 de CA', G("return G.ca(%s)"%K)-ca, 2)

zera('Goblin E'); poe('Goblin E',7,3); limpalog(); h=hp('Bêbado'); d20(19); faces(10); arco="{id:'arco',nome:'Arco',distancia:[80,320],ataque:4,dano:'1d6+2',tipo:'perfurante',anim:'tiro',tiro:'flecha'}"
opcao('sim'); Ga("await G.atacar(%s,%s,%s)"%(u_('Goblin E'),B,arco)); pronto(); d20(); semfaces()
confere('Desviar Projéteis: zera o dano, gasta 1 ki e devolve', [hp('Bêbado')==h, ki(B), logtem('Projétil devolvido')], [True,4,True])

zera('Morte'); h=hp('Morte'); faces(6,6); Ga("await G.caiDeAltura(%s,6,2)"%M); pronto(); semfaces(); confere('Queda Lenta: 5 × nível a menos', [hp('Morte')==h, logtem('Queda Lenta')], [True,True])
