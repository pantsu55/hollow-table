# Etapa 9 (3ª parte): telas: Fome de Hadar e Névoa Fétida
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3}
G("G.U[0].slots={1:4,2:9,3:4,4:2};G.U[0].slotsMax={1:4,2:9,3:4,4:2}")
G("G.U.forEach(function(u,i){if(i>1){u.hp=u.hpMax=200}})")
poe('Guerreiro',8,5); poe('Goblin A',9,5); poe('Goblin B',12,8)
vez('Maga'); Ga("await G.conjurar(G.U[0],'fome-hadar',null,[8,5],null)"); G("G.menu()"); espera(900); foto('e9c_hadar')
d20(1); vez('Guerreiro'); espera(900); foto('e9c_hadar_turno')
G("G.fimConc(G.U[0],'t')"); G("G.U[0].acao=true"); vez('Maga'); Ga("await G.conjurar(G.U[0],'nevoa-fetida',null,[8,5],null)"); G("G.menu()"); espera(900); foto('e9c_fetida')
d20(1); vez('Goblin A'); espera(900); foto('e9c_fetida_turno')
print('fotos feitas', TAM)
