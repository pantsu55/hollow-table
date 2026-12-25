# Etapa 12 (1ª parte): Paladino
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Devota':(3,1),'Vingador':(3,3),'Ancião':(3,5),'Conquista':(3,7),'Coroa':(3,9),'Goblin A':(4,1),'Goblin B':(4,3),'Goblin C':(4,5),'Zumbi':(6,2),'Goblin D':(4,7)}
confere('elenco', sorted(N), sorted(P))
D,V,A,C,K=u_('Devota'),u_('Vingador'),u_('Ancião'),u_('Conquista'),u_('Coroa')
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.podeInspirar=null})"); slots(q); vez(q)
def can(q): return G("return %s.rec.canalizar"%q)
def ataca(q,t,d=15):
    d20(d,d); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_(q),u_(t),u_(q))); pronto(); d20()
ev("__G.reacoes('sempre')")

confere('paladino 5: reserva 25 e Canalizar', G("return [%s.rec.maos,%s.rec.canalizar,%s.fi.jura.k]"%(D,D,D)), [25,1,'devocao'])
zera('Devota'); limpalog(); opcao(1); faces(4,4,4); ataca('Devota','Goblin A'); semfaces(); confere('Destruição Divina de 1º: 2d8', [logtem('Destruição Divina'), G("return %s.slots[1]"%D)], [True,3])
zera('Devota'); limpalog(); opcao(0); ataca('Devota','Goblin A'); confere('sem destruir, nada gasta', [logtem('Destruição Divina'), G("return %s.slots[1]"%D)], [False,4])
zera('Devota'); G("%s.hp=10;G.curaMaos(%s,%s,15)"%(D,D,D)); confere('Cura pelas Mãos gasta da reserva', [U('Devota')['hp'], G("return %s.rec.maos"%D)], [25,10])
zera('Devota'); antes=G("return G.bonusAtaque(%s,%s.fi.armas[0])"%(D,D)); escolhe('Arma Sagrada'); pronto(); confere('Arma Sagrada: +Carisma, ação e canalizar', [G("return G.bonusAtaque(%s,%s.fi.armas[0])"%(D,D))-antes>0, can(D), U('Devota')['acao']], [True,0,False])
zera('Devota'); d20(2,2); escolhe('Expulsar o Profano'); pronto(); d20(); confere('Expulsar o Profano pega o zumbi', [ef1('Zumbi','expulso'), ef1('Goblin A','expulso')], [True,False])
zera('Vingador'); escolhe('Voto de Inimizade'); tocaU('Goblin B'); pronto(); limpalog(); ataca('Vingador','Goblin B'); confere('Voto: vantagem, ação bônus', [logtem('Voto de Inimizade'), U('Vingador')['bonus']], [True,False])
zera('Vingador'); d20(2); escolhe('Abjurar Inimigo'); tocaU('Goblin B'); pronto(); d20(); confere('Abjurar: amedrontado', ef1('Goblin B','amedrontado'), True)
zera('Ancião'); d20(2); escolhe('Ira da Natureza'); tocaU('Goblin C'); pronto(); d20(); confere('vinhas prendem', ef1('Goblin C','impedido'), True)
zera('Conquista'); d20(2,2,2,2,2); escolhe('Presença Conquistadora'); pronto(); d20(); confere('Presença: medo em volta', ef1('Goblin D','amedrontado'), True)
zera('Conquista'); limpalog(); G("%s.acao=true"%C); ataca('Conquista','Goblin D',4); confere('Golpe Guiado: +10 quando erraria', [logtem('Golpe Guiado'), can(C)], [True,0])
zera('Coroa'); G("%s.hp=5;G.menu()"%K); escolhe('Reverter a Maré'); pronto(); confere('Reverter a Maré cura quem está na metade', U('Coroa')['hp']>5, True)
zera('Coroa'); d20(2,2,2,2,2); escolhe('Desafio do Campeão'); pronto(); d20(); confere('Desafio marca os inimigos', ef1('Goblin D','desafiado'), True)

def troca(q,sub):
    G("G.trocaUnidade(%s,{cls:'paladino',sub:'%s',race:'humano',sr:'padrao',lvl:5,nome:'%s'})"%(u_(q),sub,q))
troca('Coroa','gloria'); zera('Coroa'); escolhe('Atleta Inigualável'); pronto(); confere('Atleta Inigualável', ef1('Coroa','atleta'), True)
zera('Coroa'); opcao(1); ataca('Coroa','Goblin D'); G("G.menu()"); it=item('Destruição Inspiradora'); confere('Inspiradora depois da Destruição', bool(it and it[0]), True); escolhe('Destruição Inspiradora'); pronto(); confere('reparte PV temporários', G("return G.U.some(function(u){return u.pvt>0})"), True)
troca('Coroa','vigilantes'); zera('Coroa'); poe('Ancião',3,8); escolhe('Vontade do Vigilante'); pronto(); confere('aliados a 9 m ganham vigília', ef1('Ancião','vigilia'), True)
troca('Coroa','quebrajuramento'); zera('Coroa'); poe('Zumbi',4,9); G("G.menu()"); d20(2); escolhe('Controlar Morto-Vivo'); tocaU('Zumbi'); pronto(); d20(); confere('o zumbi passa a obedecer', G("return %s.team"%u_('Zumbi')), 'a'); G("%s.team='b'"%u_('Zumbi'))
troca('Coroa','redencao'); zera('Coroa'); poe('Goblin A',4,8); poe('Ancião',3,8); G("%s.hp=44;var g=G.U.filter(function(u){return u.name==='Goblin A'})[0];g.hp=g.hpMax=100"%A); limpalog(); d20(2,2)
Ga("await G.dano(%s,7,'cortante',%s,{ataque:true})"%(A,u_('Goblin A'))); pronto(); d20(); confere('Repreender os Violentos devolve o dano', [logtem('Repreender os Violentos'), U('Goblin A')['hp'], can(K)], [True,93,0])
