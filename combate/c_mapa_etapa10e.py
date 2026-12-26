# Etapa 10 (5ª parte): Guerreiro Psiônico e Cavaleiro Rúnico
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Psiônico':(3,3),'Rúnico':(3,5),'Gélido':(3,7),'Goblin A':(4,3),'Goblin B':(4,5),'Goblin C':(4,7),'Goblin D':(9,4),'Goblin E':(9,6)}
confere('elenco', sorted(N), sorted(P))
Q,R,Z=u_('Psiônico'),u_('Rúnico'),u_('Gélido')
def zera():
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.psiUsado=u.giganteUsado=false;u.atqTurno=0})")
def ataca(q,alvo,opt='{}'):
    h=hp(alvo); Ga("await G.atacar(%s,%s,%s.fi.armas[0],%s)"%(u_(q),u_(alvo),u_(q),opt)); pronto(); return h-hp(alvo)
def rec(n,k): return G("return %s.rec['%s']"%(u_(n),k))
def passa(n): G("G.proxRodada()"); vez(n)
ev("__G.reacoes('sempre')")

zera()
confere('dados psiônicos: 2 x proficiência, d8 no 5º nível', G("return [%s.rec.psi,%s.fi.psi.dado]"%(Q,Q)), [6,8])
vez('Psiônico'); escolhe('Golpe Psíquico'); d20(2); ataca('Psiônico','Goblin A'); d20(); confere('errando, o dado fica', [rec('Psiônico','psi'),ef1('Psiônico','golpePsi')], [6,True])
d20(15); faces(3,5); a=ataca('Psiônico','Goblin A'); d20(); semfaces()
confere('"deal extra force damage" no acerto, e gasta o dado', [rec('Psiônico','psi'), logtem('Golpe Psíquico')], [5,True])
G("G.menu()"); confere('"once per turn"', bool(item('Golpe Psíquico')[0]), False)
G("%s.rec.runa_nuvem=0"%Z)   # sem a Runa da Nuvem, que tiraria o golpe do Rúnico antes do dano
h=hp('Rúnico'); d20(20); faces(6); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin B'),R,u_('Goblin B'))); pronto(); d20(); semfaces()
confere('Campo Protetor: reação reduz o dano do aliado e gasta um dado', [rec('Psiônico','psi'), logtem('Campo Protetor')], [4,True])
passa('Psiônico'); G("G.menu()"); escolhe('Recuperar dado psiônico'); confere('"as a bonus action, regain one expended die"', [rec('Psiônico','psi'),rec('Psiônico','psiRec')], [5,0])
poe('Gélido',3,8); casa('6,3'); Ga("await G.telecinese(%s,%s)"%(Q,Z)); pronto()
confere('Telecinese move o aliado, grátis a primeira vez', [U('Gélido')['x'],U('Gélido')['z'],rec('Psiônico','psiTele'),rec('Psiônico','psi')], [6,3,0,5])

zera()
confere('duas runas no 3º nível, CD 8+prof+Con', G("return [%s.fi.runas,%s.fi.cdRuna===11+R5.mod(%s.fi.atr.con),%s.rec.gigante]"%(R,R,R,R)), [['fogo','pedra'],True,3])
vez('Rúnico'); G("G.menu()"); escolhe('Poder do Gigante'); confere('Poder do Gigante: ação bônus, gasta um uso', [ef1('Rúnico','gigante'),rec('Rúnico','gigante'),U('Rúnico')['bonus']], [True,2,False])
confere('"advantage on Strength checks and Strength saving throws"', G("return G.vantTeste(%s,'for')"%R), 1)
d20(15); ataca('Rúnico','Goblin B'); d20(); confere('"once on each of your turns... an extra 1d6 damage"', logtem('Poder do Gigante 1d6'), True)
passa('Rúnico'); G("G.menu()"); escolhe('Runa do Fogo'); d20(15,2); faces(4,3,3); ataca('Rúnico','Goblin B'); d20(); semfaces()
confere('Runa do Fogo: falhando na Força, impedido', [ef1('Goblin B','impedido'),rec('Rúnico','runa_fogo')], [True,0])
h=hp('Goblin B'); faces(3,4); d20(2); vez('Goblin B'); pronto(); d20(); semfaces()
confere('"takes 2d6 fire damage at the start of each of its turns"', h-hp('Goblin B')>=7, True)
zera(); d20(2); Ga("await G.fimDeTurno(%s)"%u_('Goblin A')); pronto(); d20()
confere('Runa da Pedra: quem termina o turno perto e falha fica incapacitado e parado', [ef1('Goblin A','incapacitado'), G("return G.deslocPes(%s)"%u_('Goblin A'))], [True,0])

zera(); vez('Gélido'); G("G.menu()"); escolhe('Runa do Gelo')
confere('Runa do Gelo: +2 em salvaguardas de Força', ef1('Gélido','runaGelo'), True)
limpalog(); d20(10); Ga("await G.salvaguarda(%s,'for',10)"%Z); pronto(); d20(); confere('o registro mostra o +2', logtem('Runa do Gelo +2'), True)
poe('Goblin C',4,7); ha,hz=hp('Gélido'),sum(hp(n) for n in ('Goblin A','Goblin B','Goblin C','Goblin D','Goblin E')); d20(20); faces(4); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin C'),Z,u_('Goblin C'))); pronto(); d20(); semfaces()
confere('Runa da Nuvem: o golpe vai para outra criatura', [hp('Gélido')==ha, sum(hp(n) for n in ('Goblin A','Goblin B','Goblin C','Goblin D','Goblin E'))<hz, rec('Gélido','runa_nuvem')], [True,True,0])
