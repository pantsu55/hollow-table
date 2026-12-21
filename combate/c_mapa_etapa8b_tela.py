# Etapa 8 (2ª parte): telas conferidas em 1200x900, 1180x820 e 390x844 (foto.py): Auxílio, Pele de Árvore, Arma Mágica,
# Invisibilidade, Restauração Menor e o card da magia
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Goblin arqueiro':5,'Zumbi':6}
TAM=ev("window.innerWidth")
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def conjL(quem,id,alvo,lista,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,G.U[%d],[%s],null)"%(N[quem],json.dumps(id),N[alvo],','.join('G.U[%d]'%N[a] for a in lista)))
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
G("G.U[0].slots={1:4,2:9,3:3};G.U[1].slots={1:4,2:9,3:3}")
G("G.U[2].hp=30")
vez('Clérigo')
# Auxílio nos três: número flutuante e brilho dourado; ficha do Guerreiro com o efeito
conjL('Clérigo','auxilio','Guerreiro',['Guerreiro','Maga','Clérigo']); espera(250); foto('e8b_auxilio')
# Pele de Árvore na Maga e Arma Mágica no Guerreiro: aura dos efeitos
conj('Clérigo','pele-arvore','Maga'); espera(150)
conj('Maga','arma-magica','Guerreiro'); espera(350); foto('e8b_pele_arma')
# Invisibilidade no Guerreiro (concentração da Maga já ocupada: a Maga larga a Arma Mágica)
conjL('Maga','invisibilidade','Guerreiro',['Guerreiro']); espera(350); foto('e8b_invisivel')
# Restauração Menor: o Clérigo desfaz a cegueira do Guerreiro
G("G.poeEf(G.U[2],'cego',{fonte:G.U[3]})"); espera(150); foto('e8b_cego')
conj('Clérigo','restauracao-menor','Guerreiro'); espera(300); foto('e8b_restaura')
# card da magia no menu e a ficha completa com o Auxílio
vez('Clérigo'); G("G.cardMagia(G.U[1],'auxilio','',true)"); espera(200); foto('e8b_card')
G("G.cardMagia(G.U[0],'arma-magica','',true)"); espera(200); foto('e8b_card2')
print('fotos feitas', TAM)
