# Etapa 8 (3ª parte): telas conferidas em 1200x900, 1180x820 e 390x844 (foto.py): Auxílio, Pele de Árvore, Arma Mágica,
# Nublar, Visão no Escuro, Raio do Enfraquecimento, Teia, Agulha Mental, Destruição Marcante e o card da magia
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Paladino':1,'Goblin A':2,'Goblin B':3,'Goblin arqueiro':4,'Zumbi':5}
TAM=ev("window.innerWidth")
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def conjL(quem,id,alvo,lista,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,G.U[%d],[%s],null)"%(N[quem],json.dumps(id),N[alvo],','.join('G.U[%d]'%N[a] for a in lista)))
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
def atq(quem,alvo,i=0):
    return Ga("r=await G.atacar(G.U[%d],G.U[%d],G.U[%d].fi.armas[%d]);r={acerto:r.acerto,dano:r.dano,crit:r.crit}"%(N[quem],N[alvo],N[quem],i))
ev("__G.rapido()")
G("G.U[0].slots={1:4,2:9,3:3};G.U[1].slots={1:4,2:9,3:3}")
vez('Maga')
G("G.U[0].conc=null")
# Nublar na Maga e Visão no Escuro no Paladino, de noite
conj('Maga','nublar'); espera(250); foto('e8c_nublar')
G("G.trocaLuzBat('noite')"); espera(300)
conj('Maga','visao-escuro','Paladino'); espera(350); foto('e8c_visao_noite')
G("G.trocaLuzBat('dia')"); espera(200)
# Raio do Enfraquecimento no zumbi (dado forçado: acerta)
d20(15); conj('Maga','raio-enfraquecimento','Zumbi'); espera(450); foto('e8c_enfraquece')
# Teia em cima dos goblins
G("G.U[2].x=G.U[2].px=7;G.U[2].z=G.U[2].pz=6;G.U[3].x=G.U[3].px=8;G.U[3].z=G.U[3].pz=6;G.checaVisao()")
conj('Maga','teia',None,[7,6]); d20(3); vez('Goblin A'); espera(700); foto('e8c_teia')   # começa o turno na teia, falha e fica preso
# Agulha Mental: quem falhou é rastreado; invisível, aparece pontilhado na vez da Maga mesmo com "Invisíveis: Somem"
vez('Maga'); G("G.U[3].hp=G.U[3].hpMax=60"); d20(3); conj('Maga','cravo-mental','Goblin B'); G("G.U[3].ef.invisivel={};G.checaVisao();G.painel(G.U[3])"); espera(900); foto('e8c_agulha')
G("delete G.U[3].ef.invisivel;G.checaVisao()")
# Destruição Marcante do Paladino num goblin invisível
vez('Paladino'); G("G.U[0].conc=null;G.U[2].ef.invisivel={fonte:G.U[0],mag:1};G.U[2].x=G.U[2].px=5;G.U[2].z=G.U[2].pz=6;G.U[2].ef.impedido=undefined;delete G.U[2].ef.impedido")
conj('Paladino','golpe-marcador'); espera(250); d20(15); atq('Paladino','Goblin A'); espera(450); foto('e8c_marca')
vez('Maga'); G("G.cardMagia(G.U[0],'teia','',true)"); espera(200); foto('e8c_card')
G("G.cardMagia(G.U[0],'raio-enfraquecimento','',true)"); espera(200); foto('e8c_card2')
print('fotos feitas', TAM)
