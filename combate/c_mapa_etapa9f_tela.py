# Etapa 9 (6ª parte): telas: Passo Trovejante, Conjurar Rajada e Luz do Dia
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin C':4}
G("G.U[0].slots={1:4,2:9,3:4,4:2};G.U[0].slotsMax={1:4,2:9,3:4,4:2}")
G("G.U.forEach(function(u,i){if(i>1){u.hp=u.hpMax=200}})")
vez('Maga'); poe('Goblin A',6,5); poe('Goblin B',3,9); poe('Goblin C',8,6); d20(1,1,1)
Ga("await G.conjurar(G.U[0],'conjurar-rajada',null,[9,5],null)"); espera(900); foto('e9f_rajada')
G("G.U[0].acao=true"); poe('Goblin A',4,5); poe('Goblin B',3,7); poe('Goblin C',12,8); d20(1,1)
Ga("await G.conjurar(G.U[0],'passo-trovejante',null,[8,8],null)"); espera(900); G("G.menu()"); foto('e9f_passo')
ev("__G.luz('noite')"); G("G.U[0].acao=true"); poe('Maga',1,5); Ga("await G.conjurar(G.U[0],'luz-dia',null,[2,8],null)"); G("G.menu()"); espera(900); foto('e9f_luz')
print('fotos feitas', TAM)
