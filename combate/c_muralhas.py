# Revisão das muralhas (31/12/2026), na vila, por causa dos barris, das casas e do rio: a parede é contínua; e o ponto de uma área precisa de caminho livre
exec(open('/tmp/vila/c_etapa9_base.py').read())
IL=u_('Ilyra')
for n in ('Zarek','Vesh','Senna','Pip','Goblin B','Capitão Rask','Zumbi','Zumbi B'): G("var u=%s;u.fora=true;u.spr.visible=false"%u_(n))   # fora do mapa: ninguém no caminho
G("var u=%s;u.fi=Object.assign({},u.fi,{magias:u.fi.magias.concat(['muralha-vento','muralha-agua','muralha-areia','servo-invisivel'])});u.slots={1:4,2:3,3:9};u.slotsMax={1:4,2:3,3:9}"%IL)
def cels(id,x,z,giro=0): return sorted(tuple(q) for q in G("var u=%s;u.giroArea=%d;return G.celulas(u,G.mgDe(u,%s),[%d,%d])"%(IL,giro,json.dumps(id),x,z)))
def tipo(x,z): return G("var t=G.V.M[%d][%d];return t.tree?'árvore':t.barrel?'barril':t.water?'rio':t.walk?(/roof/i.test(t.top)?'telhado':'chão'):'fechada'"%(x,z))
# "You can shape the wall in any way you choose so long as it makes one continuous path along the ground": barril, árvore, caixote e rio não abrem furo nem encurtam a parede
confere('o caminho da parede em z=5: barril em x=3, rio em 9 e 10, barril em 11', [tipo(x,5) for x in (3,9,10,11)], ['barril','rio','rio','barril'])
confere('Muralha de Vento: os 15 m inteiros, por cima dos barris e do rio', cels('muralha-vento',6,5), [(x,5) for x in range(2,12)])
confere('com uma árvore no meio, também', (tipo(8,4),cels('muralha-vento',6,4)), ('árvore',[(x,4) for x in range(2,12)]))
confere('Muralha de Areia (2 casas de espessura) com um barril dentro: 12 casas', (tipo(8,8),len(cels('muralha-areia',6,8))), ('barril',12))
# telhado (mais de 2,25 m acima do chão) interrompe: a parede corre pelo chão
confere('ao lado de uma casa, ela para na parede da casa', (tipo(4,3),cels('muralha-agua',6,3)), ('telhado',[(x,3) for x in range(5,10)]))
confere('o poço, baixo, fica dentro dela', (tipo(6,9),cels('muralha-agua',5,9)), ('fechada',[(x,9) for x in range(3,9)]))
# a flecha não passa por cima do barril que está dentro da parede
poe('Ilyra',2,7); poe('Goblin',8,6); G("%s.giroArea=0"%IL); vez('Ilyra'); conj('Ilyra','muralha-vento',None,[6,8])
G("var g=%s;g.fi=Object.assign({},g.fi,{armas:g.fi.armas.concat([{id:'arco-curto',nome:'Arco curto',distancia:[80,320],ataque:4,dano:'1d6+2',tipo:'perfurante',anim:'tiro',tiro:'flecha'}])})"%u_('Goblin'))
poe('Ilyra',8,10); confere('tiro por cima do barril (8,8): o vento está lá', G("return G.ventoDesvia(%s,%s,%s.fi.armas.filter(function(a){return a.id==='arco-curto'})[0])"%(u_('Goblin'),IL,u_('Goblin'))), True)
G("G.fimConc(%s,null)"%IL)
# ---------------- a altura dos olhos: quem está no rio enxerga a margem; quem está no alto não vê através das casas ----------------
def lugares(id): return G("var u=%s;return G.casasLugar(u,G.mgDe(u,%s))"%(IL,json.dumps(id)))
def ve(x,z): return G("return G.veLugar(%s,%d,%d)"%(IL,x,z))
poe('Ilyra',9,5); L=lugares('servo-invisivel'); confere('do rio, a Ilyra vê a margem (antes, nenhuma casa servia): magia num lugar e teleporte', (len(L)>40,'7,6' in L,ve(7,6)), (True,True,True))
poe('Ilyra',12,1); confere('da torre (4,5 m), vê a praça, mas não o chão colado atrás da casa', (ve(7,6),ve(2,4)), (True,False))
# ---------------- "A Clear Path to the Target" (Livro do Jogador, p. 204): o ponto da área não pode estar atrás de cobertura total ----------------
def motivo(id,x,z): return G("return G.motivoPonto(%s,G.mgDe(%s,%s),%d,%d)"%(IL,IL,json.dumps(id),x,z))
poe('Ilyra',7,2); confere('atrás da casa não dá para explodir a Bola de Fogo; na praça, dá', (motivo('bola-fogo',0,2),motivo('bola-fogo',7,7)), ('Sem caminho livre até aí: tem cobertura total na frente.',''))
confere('mirar o barril ou a árvore vale: basta chegar na frente deles', (motivo('bola-fogo',8,8),motivo('bola-fogo',8,4)), ('',''))
print('erros:', errs)
