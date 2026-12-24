# Etapa 8 (14ª parte): telas: Esquentar Metal (menu e metal em brasa) e Sugestão
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3}
G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2}")
G("G.U.forEach(function(u,i){if(i>1){u.hp=u.hpMax=200}})")
vez('Maga')
ev("window.__opcaoR=[1]"); d20(1)
poe('Goblin A',6,5)
Ga("await G.conjurar(G.U[0],'esquentar-metal',G.U[2],null,null)"); espera(1500); foto('e8o_metal')
G("G.menu()"); espera(300); foto('e8o_menu')
G("G.fimConc(G.U[0],'t')"); G("G.U[0].acao=true;G.U[0].magiaAcao=false")
ev("__G.reacoes(null)"); ev("__G.forca(function(G){G.conjurar(G.U[0],'sugestao',G.U[3],null,null)});null"); espera(1200); foto('e8o_painel')   # as oito ordens, com os botões de verdade
d20(20); ev("document.querySelector('#reage [data-i]').click()"); espera(2500); ev("__G.rapido()"); G("if(G.U[0].conc)G.fimConc(G.U[0],'t');G.U[0].acao=true;G.U[0].magiaAcao=false")
ev("window.__opcaoR=['durma']"); d20(1)
Ga("await G.conjurar(G.U[0],'sugestao',G.U[3],null,null)"); espera(1500); G("G.menu()"); foto('e8o_sug')
print('fotos feitas', TAM)
