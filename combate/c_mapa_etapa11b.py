# Etapa 11 (2ª parte): Monge da Sombra, dos Quatro Elementos, da Alma Solar e do Eu Astral
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Sombra':(3,2),'Elemental':(3,4),'Solar':(3,6),'Astral':(3,8),'Goblin A':(6,2),'Goblin B':(6,4),'Goblin C':(7,6),'Goblin D':(4,8)}
confere('elenco', sorted(N), sorted(P))
S,E,L,A=u_('Sombra'),u_('Elemental'),u_('Solar'),u_('Astral')
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.usouAcao=null;u.raios=0})"); vez(q)
def ki(q): return G("return %s.rec.ki"%q)
ev("__G.reacoes('sempre')")

confere('Sombra: magias da Sombra pagas com ki', G("return [Object.keys(%s.fi.kiMagias).length,%s.fi.magias.indexOf('silencio')>=0,%s.fi.conjurador.atr]"%(S,S,S)), [4,True,'sab'])
zera('Sombra'); confere('2 ki por magia; sem ki, não dá', G("var u=%s,a=G.circulosPossiveis(u,'silencio').length;u.rec.ki=1;var b=G.circulosPossiveis(u,'silencio').length;u.rec.ki=5;G.gastaEspaco(u,G.mgDe(u,'silencio'));return [a,b,u.rec.ki]"%S), [1,0,3])

zera('Elemental'); G("G.menu()"); confere('disciplinas no menu', [bool(item(n)) for n in ['Punho de Ar Ininterrupto','Chicote d’Água','Presas da Serpente de Fogo']], [True]*3)
opcao('nao'); d20(2); faces(5,5,5); h=hp('Goblin B'); Ga("await G.disciplina(%s,%s,'punho-ar')"%(E,u_('Goblin B'))); pronto(); d20(); semfaces()
confere('Punho de Ar: 3d10, empurra e derruba, 2 ki', [h-hp('Goblin B'), U('Goblin B')['x']>6, ef1('Goblin B','caido'), ki(E)], [15,True,True,3])
zera('Elemental'); opcao('nao','puxar'); d20(2); faces(5,5,5); Ga("await G.disciplina(%s,%s,'chicote-agua')"%(E,u_('Goblin B'))); pronto(); d20(); semfaces()
confere('Chicote d’Água puxa', U('Goblin B')['x']<6, True)
zera('Elemental'); escolhe('Presas da Serpente de Fogo'); confere('Presas: 1 ki e golpes de fogo (alcance 4,5 m; a 6 m não chega)', [ki(E), G("return G.alcanca(%s,%s,G.desarmadoDe(%s))"%(E,u_('Goblin D'),E)), G("return G.desarmadoDe(%s).tipo"%E)], [4,False,'fogo'])
poe('Goblin D',6,4); poe('Goblin B',9,4); confere('a 4,5 m alcança ("Your reach with your unarmed strikes increases by 10 feet")', G("return G.alcanca(%s,%s,G.desarmadoDe(%s))"%(E,u_('Goblin D'),E)), True)
escolhe('Fogo das Presas'); limpalog(); d20(15); Ga("await G.atacar(%s,%s,%s.fi.armas.filter(function(a){return a.id==='desarmado'})[0])"%(E,u_('Goblin D'),E)); pronto(); d20()
confere('1d10 a mais por 1 ki no acerto', [logtem('Presas de Fogo'), ki(E)], [True,3])

zera('Solar'); confere('Raio Solar na lista de armas', G("return %s.fi.armas.some(function(a){return a.id==='raio-solar'&&a.distancia})"%L), True)
G("G.consomeAtaque(%s,%s.fi.armas.filter(function(a){return a.id==='raio-solar'})[0])"%(L,L)); G("G.menu()"); d20(15); escolhe('Dois Raios Solares (1 ki)'); toca(7,6); pronto()
confere('dois raios como ação bônus: um sai na hora e sobra um', [U('Solar')['bonus'], ki(L), G("return %s.raios"%L)], [False,4,1]); d20()

zera('Astral'); d20(2); faces(3,3); h=hp('Goblin D'); escolhe('Braços do Eu Astral'); pronto(); d20(); semfaces()
confere('Braços: 1 ki, Destreza ou 2 dados de dano', [ki(A), h-hp('Goblin D'), ef1('Astral','bracos')], [4,6,True])
confere('golpes com 3 m e dano de energia', G("var d=G.desarmadoDe(%s);return [d.alcance,d.tipo]"%A), [10,'energia'])
