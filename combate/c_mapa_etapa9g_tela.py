# Etapa 9 (7ª parte): telas: Terra Eruptiva, Espíritos Guardiões, Convocar Relâmpago
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin C':4}
import json
def opcao(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
G("G.U[0].slots={1:4,2:9,3:4,4:2};G.U[0].slotsMax={1:4,2:9,3:4,4:2}")
G("G.U.forEach(function(u,i){if(i>1){u.hp=u.hpMax=200}})")
vez('Maga'); poe('Goblin A',6,5); poe('Goblin B',9,5); poe('Goblin C',9,7); d20(1,1,1)
Ga("await G.conjurar(G.U[0],'terra-eruptiva',null,[9,6],null)"); espera(900); foto('e9g_terra')
G("G.U[0].acao=true"); opcao('radiante'); d20(1,1,1)
Ga("await G.conjurar(G.U[0],'espiritos-guardioes',G.U[0],null,null)"); G("G.menu()"); espera(900); foto('e9g_guardioes')
G("G.fimConc(G.U[0],'t');G.U[0].acao=true"); poe('Goblin B',9,5); d20(1,1,1)
Ga("await G.conjurar(G.U[0],'convocar-relampago',null,[9,5],null)"); G("G.menu()"); espera(900); foto('e9g_relampago')
print('fotos feitas', TAM)
