# Etapa 8 (5ª parte): telas (foto.py): Arma Espiritual, Lâmina Flamejante, Esfera Flamejante, Imagem Espelhada, Escuridão e o card
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin arqueiro':4,'Zumbi':5}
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
G("G.U[2].x=G.U[2].px=6;G.U[2].z=G.U[2].pz=6;G.checaVisao()")
d20(15); conj('Maga','arma-espiritual',None,[6,5]); espera(600); foto('e8e_arma')
d20(3); conj('Maga','esfera-flamejante',None,[7,6]); espera(700); foto('e8e_esfera')
conj('Maga','lamina-flamejante'); G("G.trocaLuzBat('noite')"); espera(600); foto('e8e_lamina_noite')
G("G.trocaLuzBat('dia')"); conj('Maga','imagem-espelhada'); espera(400); foto('e8e_espelho')
conj('Maga','escuridao',None,[8,5]); espera(600); foto('e8e_escuridao')
G("G.U[0].bonus=true;G.U[0].acao=true;G.painel(G.U[0])"); G("G.cardMagia(G.U[0],'escuridao','',true)"); espera(200); foto('e8e_card')
print('fotos feitas', TAM)
