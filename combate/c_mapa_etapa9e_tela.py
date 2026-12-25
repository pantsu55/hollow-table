# Etapa 9 (5ª parte): telas: Toque Vampírico, Rogar Maldição e Dissipar Magia
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3}
G("G.U[0].slots={1:4,2:9,3:4,4:2};G.U[0].slotsMax={1:4,2:9,3:4,4:2};G.U[3].slots={3:4}")
G("G.U.forEach(function(u,i){if(i>1){u.hp=u.hpMax=200}})")
vez('Maga'); G("G.U[0].hp=18"); d20(15); Ga("await G.conjurar(G.U[0],'toque-vampirico',G.U[2],null,null)"); G("G.menu()"); espera(800); foto('e9e_vampirico')
G("G.fimConc(G.U[0],'t')"); G("G.U[0].acao=true"); ev("window.__opcaoR=['atq']"); d20(1); Ga("await G.conjurar(G.U[0],'rogar-maldicao',G.U[2],null,null)"); G("G.menu()"); espera(800); foto('e9e_maldicao')
G("G.fimConc(G.U[0],'t')"); G("G.U[0].acao=true"); d20(1); Ga("await G.conjurar(G.U[3],'lentidao',G.U[1],null,{alvos:[G.U[1]]})"); espera(400)
Ga("await G.conjurar(G.U[0],'dissipar-magia',G.U[1],null,null)"); G("G.menu()"); espera(800); foto('e9e_dissipar')
print('fotos feitas', TAM)
