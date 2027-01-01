# Etapa 9 (8ª parte): telas: Tempestade de Granizo, Sinal de Esperança, Fortaleza do Intelecto e Flecha Relâmpago
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin C':4}
G("G.U[0].slots={1:4,2:9,3:4,4:2};G.U[0].slotsMax={1:4,2:9,3:4,4:2}")
G("G.U.forEach(function(u,i){if(i>1){u.hp=u.hpMax=200}})")
vez('Maga'); poe('Goblin A',6,5); poe('Goblin B',9,5); poe('Goblin C',9,7); d20(1,1,1,1,1,1)
Ga("await G.conjurar(G.U[0],'tempestade-granizo',null,[8,6],null)"); G("G.menu()"); espera(900); foto('e9h_granizo')
G("G.fimConc(G.U[0],'t');G.U[0].acao=true"); Ga("await G.conjurar(G.U[0],'sinal-esperanca',null,[G.U[0],G.U[1]],null)"); G("G.menu()"); espera(900); foto('e9h_esperanca')
G("G.fimConc(G.U[0],'t');G.U[0].acao=true"); Ga("await G.conjurar(G.U[0],'fortaleza-intelecto',G.U[1],null,null)"); G("G.menu()"); espera(900); foto('e9h_fortaleza')
G("G.fimConc(G.U[0],'t');G.U[0].bonus=true"); Ga("await G.conjurar(G.U[0],'flecha-relampago',null,null,null)"); G("G.menu()"); espera(900); foto('e9h_flecha')
print('fotos feitas', TAM)
