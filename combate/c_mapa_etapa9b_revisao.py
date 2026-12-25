# Revisão da etapa 9 (2ª parte): Lentidão, Medo e Padrão Hipnótico conferidos contra o livro
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(3,5),'Guerreiro':(4,6),'Goblin A':(8,4),'Goblin B':(9,5),'Goblin C':(10,7)}
def lento(n):
    """o alvo falha na Sabedoria contra a Lentidão de um goblin (herói) ou da Maga (inimigo)"""
    d20(1); Ga("await G.conjurar(%s,'lentidao',%s,null,{alvos:[%s]})"%(u_('Maga'),u_(n),u_(n))); d20()

# ---------------- Lentidão ----------------
# "regardless of the creature's abilities or magic items, it can't make more than one melee or ranged attack during its turn"
volta(P); poe('Goblin A',5,6); vez('Guerreiro')
nAt=G("return %s.fi.extra||1"%u_('Guerreiro'))
confere('o Guerreiro de nível 5 tem Ataque Extra', nAt, 2)
d20(15); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Guerreiro'),u_('Goblin A'),u_('Guerreiro'))); pronto()
confere('sem a Lentidão, ainda pode atacar de novo', G("return G.podeAtacar(%s)"%u_('Guerreiro')), True)
volta(P); poe('Goblin A',5,6); lento('Guerreiro'); vez('Guerreiro')
confere('lento e ainda sem atacar: pode atacar', G("return G.podeAtacar(%s)"%u_('Guerreiro')), True)
d20(15); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Guerreiro'),u_('Goblin A'),u_('Guerreiro'))); pronto()
confere('lento: um só ataque no turno, mesmo com Ataque Extra', G("return G.podeAtacar(%s)"%u_('Guerreiro')), False)
# "On its turn, it can use either an action or a bonus action, not both"
volta(P); lento('Guerreiro'); vez('Guerreiro'); G("%s.bonus=false;G.menu()"%u_('Guerreiro'))
ev("__G.menu()"); G("G.menu()")
confere('lento: usou a ação bônus, fica sem a ação', (U('Guerreiro')['acao'],U('Guerreiro')['bonus']), (False,False))
volta(P); vez('Guerreiro'); G("%s.bonus=false;G.menu()"%u_('Guerreiro'))
confere('sem a Lentidão, a ação bônus não gasta a ação', (U('Guerreiro')['acao'],U('Guerreiro')['bonus']), (True,False))
# CA, Destreza e deslocamento, e nada mais: a salvaguarda de Constituição não muda
volta(P); lento('Goblin A'); limpalog(); d20(10); Ga("await G.salvaguarda(%s,'des',100,'t')"%u_('Goblin A'))
L=[l for l in ev('window.__LOG') if 'Lentidão' in l]
confere('−2 na salvaguarda de Destreza, com o sinal certo', (any('−2' in l for l in L),any('+-' in l or '+−' in l for l in L)), (True,False))
limpalog(); d20(10); Ga("await G.salvaguarda(%s,'con',100,'t')"%u_('Goblin A'))
confere('na de Constituição, não', logtem('Lentidão'), False)
# "up to six creatures of your choice in a 40-foot cube": 12 m de lado, então 8 casas; a nona fica de fora
confere('os alvos têm que caber num cubo de 12 m', G("var m=R5.MAGIAS.lentidao,a={x:2,z:2,py:0,ef:{}};a.F=%s.F;function q(x,z){var o=Object.create(%s);o.x=x;o.z=z;return o}return [G.alvosJuntos(m,[q(2,2)],q(9,2)),G.alvosJuntos(m,[q(2,2)],q(10,2)),G.alvosJuntos(m,[q(2,2)],q(9,9))]"%(u_('Goblin A'),u_('Goblin A'))), [True,False,True])
# magia de 1 ação: "roll a d20. On an 11 or higher, the spell doesn't take effect until the creature's next turn, and the creature must use its action on that turn to complete the spell"
volta(P); poe('Goblin A',8,5); G("%s.ef.lentidao={fonte:%s,salva:{atr:'sab',cd:99,quando:'fim',nome:'Lentidão'}}"%(u_('Maga'),u_('Goblin C'))); vez('Maga'); s3=G("return %s.slots[3]"%u_('Maga'))
d20(10,1); conj('Maga','medo',None,[9,5])
confere('10 no d20: a magia sai no mesmo turno', (ef('Goblin A').count('amedrontado'),ef('Maga').count('magiaLenta')), (1,0))
volta(P); poe('Goblin A',8,5); G("%s.ef.lentidao={fonte:%s,salva:{atr:'sab',cd:99,quando:'fim',nome:'Lentidão'}}"%(u_('Maga'),u_('Goblin C'))); vez('Maga')
d20(11); conj('Maga','medo',None,[9,5])
confere('11 no d20: não faz efeito ainda, e o espaço já se gastou', (ef('Goblin A').count('amedrontado'),ef('Maga').count('magiaLenta'),G("return %s.slots[3]"%u_('Maga'))), (0,1,s3-1))
G("G.menu()"); confere('no mesmo turno não dá para completar', 'Completar a magia' in ev('__G.menu()'), False)
d20(1); fim('Maga'); vez('Goblin B'); d20(); vez('Maga'); G("G.menu()")
confere('no turno seguinte, a ação completa a magia', item('Completar a magia')[0], True)
d20(1); escolhe('Completar a magia'); pronto()
confere('completou: a magia faz efeito, gasta a ação e não gasta outro espaço', (ef('Goblin A').count('amedrontado'),U('Maga')['acao'],G("return %s.slots[3]"%u_('Maga')),ef('Maga').count('magiaLenta')), (1,False,s3-1,0))
# "If it can't, the spell is wasted"
volta(P); poe('Goblin A',8,5); G("%s.ef.lentidao={fonte:%s,salva:{atr:'sab',cd:99,quando:'fim',nome:'Lentidão'}}"%(u_('Maga'),u_('Goblin C'))); vez('Maga')
d20(11); conj('Maga','medo',None,[9,5]); d20(1); fim('Maga'); vez('Goblin B'); d20(); vez('Maga'); d20(1); fim('Maga'); vez('Goblin B')
confere('sem completar no turno seguinte, a magia se perde', (ef('Maga').count('magiaLenta'),ef('Goblin A').count('amedrontado')), (0,0))

# ---------------- Medo ----------------
# "drop whatever it is holding": a arma também
volta(P); poe('Goblin A',5,5); G("G.chao().length=0"); vez('Maga'); d20(1); conj('Maga','medo',None,[9,5])
arma=G("return %s.fi.armas.filter(function(a){return a.distancia==null})[0].nome.toLowerCase()"%u_('Goblin A'))
confere('quem falha larga a arma que tem na mão', (len(G("return G.chao()"))>0,logtem('larga')), (True,True))
# "must take the Dash action and move away from you by the safest available route on each of its turns, unless there is nowhere to move"
def dist(n): return G("return R5.dist(%s.x,%s.z,%s.x,%s.z)"%(u_(n),u_(n),u_('Maga'),u_('Maga')))
d=dist('Goblin A'); d20(1); vez('Goblin A'); d1=dist('Goblin A')
confere('no turno dele, foge com a Disparada (gasta a ação)', (d1>d,U('Goblin A')['acao']), (True,False))
# "If the creature ends its turn in a location where it doesn't have line of sight to you, the creature can make a Wisdom saving throw"
limpalog(); d20(20); fim('Goblin A')
confere('terminou o turno vendo a Maga: não repete a salvaguarda (nem com 20)', ef('Goblin A').count('amedrontado'), 1)
volta(P); poe('Goblin A',5,5); vez('Maga'); d20(1); conj('Maga','medo',None,[9,5]); d20(1); vez('Goblin A')
G("%s.slots={1:4};%s.fi.conjurador={atr:'int',cd:12,ataque:4}"%(u_('Goblin C'),u_('Goblin C'))); poe('Goblin C',0,0); Ga("await G.conjurar(%s,'nevoa-obscurecente',null,[%s.x,%s.z],null)"%(u_('Goblin C'),u_('Goblin A'),u_('Goblin A'))); pronto()
d20(20); fim('Goblin A'); confere('terminou o turno na névoa, sem ver a Maga: repete a salvaguarda, e com 20 se livra', ef1('Goblin A','amedrontado'), False); G("G.fimConc(%s,'t')"%u_('Goblin C'))
# encurralado: "unless there is nowhere to move"
volta(P); poe('Maga',10,5); poe('Goblin A',13,0); G("%s.ef.amedrontado={fonte:%s,foge:1,salva:{atr:'sab',cd:99,quando:'fim',semVer:1}}"%(u_('Goblin A'),u_('Maga'))); poe('Maga',4,9); vez('Goblin A')
confere('no canto, sem para onde fugir: o turno é livre', U('Goblin A')['acao'], True)

# ---------------- Padrão Hipnótico ----------------
# "Each creature in the area who sees the pattern must make a Wisdom saving throw"
volta(P); G("%s.ef.cego={}"%u_('Goblin A')); vez('Maga'); d20(1,1); conj('Maga','padrao-hipnotico',None,[8,5])
confere('quem está cego não vê o padrão e não é afetado; quem vê, sim', (ef('Goblin A').count('incapacitado'),ef('Goblin B').count('incapacitado')), (0,1))
print('FIM')
