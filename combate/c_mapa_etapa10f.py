# Etapa 10 (6ª parte): Arauto da Tempestade, Fera, Magia Selvagem e Furioso de Batalha
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Arauto':(3,3),'Fera':(3,5),'Selvagem':(3,7),'Furioso':(8,5),'Goblin A':(4,3),'Goblin B':(4,5),'Goblin C':(4,7),'Goblin D':(9,5),'Goblin E':(9,7)}
confere('elenco', sorted(N), sorted(P))
A,F,S,B=u_('Arauto'),u_('Fera'),u_('Selvagem'),u_('Furioso')
def zera():
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.mordidaUsada=u.garraExtra=false;u.atqTurno=0;u.fi.armas=u.fi.armas.filter(function(a){return !a.fera})})")
def furia(n): Ga("await G.entraFuria(%s)"%u_(n)); pronto()
def passa(n): G("G.proxRodada()"); vez(n)
ev("__G.reacoes('sempre')")

zera(); vez('Arauto'); ha,hb=hp('Goblin A'),hp('Fera'); poe('Fera',3,4); furia('Arauto')
confere('"all other creatures in your aura take fire damage": 3 no 5º nível, aliados também', [ha-hp('Goblin A'), hb-hp('Fera')], [3,3])
passa('Arauto'); G("%s.atacouDesde=true;G.menu()"%A); escolhe('Aura da Tempestade'); espera(600); pronto()
confere('a cada turno, ação bônus', [ha-hp('Goblin A'), U('Arauto')['bonus']], [6,False])
G("%s.fi.tempestade.amb='mar'"%A); zera(); vez('Arauto'); d20(2); faces(6); furia('Arauto'); d20(); semfaces(); confere('mar: 1d6 elétrico, Destreza', 200-hp('Goblin A'), 6)
G("%s.fi.tempestade.amb='tundra'"%A); zera(); vez('Arauto'); poe('Fera',3,4); furia('Arauto'); confere('tundra: 3 PV temporários em si e no aliado', G("return [%s.pvt,%s.pvt,%s.pvt]"%(A,F,u_('Goblin A'))), [3,3,0])

zera(); vez('Fera'); opcao('garras'); furia('Fera'); confere('garras na mão', G("return %s.fi.armas[0].nome"%F), 'Garras')
d20(2); Ga("await G.atacar(%s,%s,%s.fi.armas[0],{daAcao:1})"%(F,u_('Goblin B'),F)); pronto(); d20()
confere('"one additional claw attack as part of the same action"', G("return %s.ataquesRest"%F), 1)
Ga("G.acabaFuria(%s,'fim do teste')"%F); confere('acabou a Fúria, as garras somem', G("return %s.fi.armas[0].fera||null"%F), None)
zera(); vez('Fera'); opcao('mordida'); furia('Fera'); G("%s.hp=10"%F); d20(15); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(F,u_('Goblin B'),F)); pronto(); d20()
confere('mordida: abaixo da metade, recupera PV = proficiência', U('Fera')['hp'], 13)
zera(); vez('Fera'); opcao('cauda'); furia('Fera'); h=hp('Fera'); ca=G("return G.ca(%s)"%F); d20(ca-4); faces(8); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin B'),F,u_('Goblin B'))); pronto(); d20(); semfaces()
confere('cauda: reação soma 1d8 na CA', [logtem('bate a cauda'), G("return %s.reacao"%F)], [True,False])

def surto(n):
    zera(); vez('Selvagem'); ev("(function(){R5.__d=R5.d;R5.d=function(f){if(f===8){R5.d=R5.__d;return %d}return R5.__d(f)}})()"%n)
d0=None
surto(6); ca0=G("return G.ca(%s)"%S); furia('Selvagem'); confere('surto 6: +1 de CA', G("return G.ca(%s)"%S)-ca0, 1)
surto(4); furia('Selvagem'); d20(15); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(S,u_('Goblin C'),S)); pronto(); d20(); confere('surto 4: a arma causa dano de energia', logtem('energia'), True)
surto(5); furia('Selvagem'); h=hp('Goblin C'); d20(20); faces(4); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin C'),S,u_('Goblin C'))); pronto(); d20(); confere('surto 5: quem acerta sofre 1d6', h-hp('Goblin C')>0, True); semfaces()
surto(1); d20(2,2,2,2,2); furia('Selvagem'); confere('surto 1: inimigos a 9 m sofrem e ganha PV temporários', [hp('Goblin C')<200, G("return %s.pvt>0"%S)], [True,True]); d20()
surto(2); casa('3,9'); furia('Selvagem'); confere('surto 2: teleporta', [U('Selvagem')['x'],U('Selvagem')['z']], [3,9])
surto(8); furia('Selvagem'); d20(2); Ga("await G.raioSelvagem(%s,%s)"%(S,u_('Goblin C'))); pronto(); d20(); confere('surto 8: raio de luz cega', ef1('Goblin C','cego'), True)

zera(); vez('Furioso'); furia('Furioso'); G("G.menu()"); it=item('Espinhos da armadura'); confere('espinhos como ação bônus', bool(it and it[0]), True)
h=hp('Goblin D'); d20(15); Ga("await G.atacar(%s,%s,G.armaEspinhos(%s))"%(B,u_('Goblin D'),B)); pronto(); d20(); confere('1d4 + Força + Fúria', 1+3+2<=h-hp('Goblin D')<=4+4+2, True)
surto(3); h=hp('Goblin C'); furia('Selvagem'); confere('surto 3: o espírito espera o fim do turno', hp('Goblin C')==h and G("return !!%s.ef.furiaB.espirito"%S), True)
d20(2,2,2,2,2); Ga("await G.fimDeTurno(%s)"%S); pronto(); d20(); confere('e explode no fim do turno', logtem('espírito') and not G("return !!%s.ef.furiaB.espirito"%S), True)
