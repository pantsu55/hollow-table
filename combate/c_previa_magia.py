# Magia com jogada de ataque (revisão de 29/12/2026): a vantagem do Toque Chocante contra armadura de metal, e a chance que a dica do mapa mostra, pelo Livro do Jogador
exec(open('/tmp/vila/c_etapa9_base.py').read())
def previa(n): return G("return G.previa({u:%s})"%u_(n))
def mira(magia,quem='Ilyra'):
    """a vez de quem conjura, com a magia escolhida no menu (à espera do alvo)"""
    ev("__G.sai&&__G.sai()"); vez(quem); G("G.menu()"); escolhe(magia); espera(150); return G("return G.modo()&&G.modo().tipo")
def chance(quem,alvo,vant=0,cob=0,mais=0):
    """a conta do livro: d20 + bônus de ataque de magia contra a CA; 1 sempre erra, 20 sempre acerta; com vantagem, basta um dos dois dados"""
    at,c=G("return [%s.fi.conjurador.ataque,G.ca(%s)]"%(u_(quem),u_(alvo))); p1=min(.95,max(.05,(21-(c+cob-at-mais))/20)); p2=1-(1-p1)**2 if vant>0 else p1*p1 if vant<0 else p1; return int(p2*100+.5)
ev("__G.reacoes('nunca')")
POSTOS={'Ilyra':(4,7),'Zarek':(5,7),'Vesh':(4,8),'Senna':(1,9),'Pip':(1,10),'Goblin':(3,7),'Goblin B':(9,7)}
volta(POSTOS)

# "You have advantage on the attack roll if the target is wearing armor made of metal": Zarek veste cota de malha; Vesh, couro batido
G("['Zarek','Vesh'].forEach(function(n){G.U.filter(function(u){return u.name===n})[0].team='b'})")   # os dois do outro lado, só para servirem de alvo
confere('o que cada um veste', G("return [%s,%s].map(function(u){return u.fi.vestes.arm.nome})"%(u_('Zarek'),u_('Vesh'))), ['Cota de malha','Couro batido'])
def toque(alvo,dado,magia='toque-chocante'):
    """[feriu?, o que o registro diz do d20]"""
    G("var g=%s;g.hp=g.hpMax=200;g.ef={}"%u_(alvo)); limpalog(); d20(dado); conj('Ilyra',magia,alvo); d20(); L=[l for l in ev('window.__LOG') if 'acerta '+alvo in l or 'erra '+alvo in l]; return [200-hp(alvo)>0,L[0].split('d20 ')[1].split(' + ')[0]]
confere('Toque Chocante no Zarek: 4 e 17 no d20, fica o 17', toque('Zarek',[4,17]), [True,'4 e 17 → 17 (vantagem: armadura de metal)'])
confere('e ele não reage até o começo do próximo turno dele', G("var z=%s;return [G.reacaoLivre?G.reacaoLivre(z):!z.ef.semReacao,!!z.ef.semReacao]"%u_('Zarek')), [False,True])
confere('na Vesh (couro) e no goblin, um d20 só', [toque('Vesh',4),toque('Goblin',4)], [[False,'4']]*2)
confere('outra magia no Zarek: a armadura não conta (Raio de Fogo colado nele: desvantagem)', toque('Zarek',[4,17],'raio-fogo'), [False,'4 e 17 → 4 (desvantagem: inimigo ao lado)'])

# a dica do mapa: mesma conta da jogada
volta(POSTOS)
confere('Toque Chocante à espera do alvo', mira('Toque Chocante'), 'magia')
confere('no Zarek, com vantagem', previa('Zarek'), 'acerto %d%% · dano 2d8 · vantagem'%chance('Ilyra','Zarek',1))
confere('na Vesh, sem', previa('Vesh'), 'acerto %d%% · dano 2d8'%chance('Ilyra','Vesh'))
# Bênção: "roll a d4 and add the number rolled to the attack roll" (em média 2,5)
G("%s.ef.bencao={fonte:%s}"%(u_('Ilyra'),u_('Pip'))); x=int(previa('Vesh').split()[1][:-1])-chance('Ilyra','Vesh'); confere('com a Bênção, uns 12 pontos a mais', 10<=x<=13, True); G("delete %s.ef.bencao"%u_('Ilyra'))
# Enregelar: "disadvantage on the next weapon attack roll it makes": a magia não é ataque com arma
G("%s.ef.enregelado={ate:{u:%s,quando:'fim'}}"%(u_('Ilyra'),u_('Ilyra'))); confere('Enregelar só atrapalha ataque com arma', [previa('Vesh'),'desvantagem' in G("return G.chanceTxt(%s,%s,%s.fi.armas[0])"%(u_('Ilyra'),u_('Vesh'),u_('Ilyra')))], ['acerto %d%% · dano 2d8'%chance('Ilyra','Vesh'),True]); G("delete %s.ef.enregelado"%u_('Ilyra'))
# Raio do Enfraquecimento não causa dano
G("var i=%s;i.fi=JSON.parse(JSON.stringify(i.fi));i.fi.magias.push('raio-enfraquecimento');i.slots={2:1}"%u_('Ilyra')); mira('Raio do Enfraquecimento'); confere('sem dano (e sem "undefined"); com o Zarek inimigo ao lado e no caminho, desvantagem e meia cobertura', previa('Goblin B'), 'acerto %d%% · sem dano · desvantagem · cobertura +2'%chance('Ilyra','Goblin B',-1,2))

# Explosão Agonizante: "when you cast eldritch blast, add your Charisma modifier to the damage it deals on a hit"; Atirador de Magias: "Your ranged spell attacks ignore half cover and three-quarters cover"
def bruxa(**x): c=dict(cls='bruxo',sub='arquifada',race='humano',sr='variante',ra=['car','con'],rfeat={'f':'robusto'},lvl=5,nome='Ilyra',ch={'inv':['explosao-agonizante','visao-diabo']}); c.update(x); G("%s.team='a';%s.team='a'"%(u_('Zarek'),u_('Vesh'))); G("G.trocaUnidade(%s,%s)"%(u_('Ilyra'),json.dumps(c))); espera(200); pronto()
bruxa(); volta(POSTOS); poe('Goblin',7,7); poe('Zarek',2,9); car=G("return %s.fi.atr.car"%u_('Ilyra')); mira('Rajada Mística'); confere('Rajada Mística com o Carisma no dano; o Goblin no caminho dá meia cobertura ao Goblin B', previa('Goblin B'), 'acerto %d%% · dano 1d10+%d · cobertura +2'%(chance('Ilyra','Goblin B',0,2),(car-10)//2))
bruxa(rfeat={'f':'atirador-magias'}); volta(POSTOS); poe('Goblin',7,7); poe('Zarek',2,9); mira('Rajada Mística'); confere('com Atirador de Magias, a cobertura não conta', previa('Goblin B').split(' · ')[0::2], ['acerto %d%%'%chance('Ilyra','Goblin B')])
ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
