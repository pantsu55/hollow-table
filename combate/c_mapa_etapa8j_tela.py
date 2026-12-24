# Etapa 8 (9ª parte): telas (foto.py): Garra Terrena, Lâmina Sombria e Vento Protetor
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Zumbi':4}
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
G("G.U[0].slots={1:4,2:9,3:3}")
vez('Maga'); poe('Zumbi',7,5); poe('Goblin A',10,3); poe('Goblin B',10,7); d20(2)
Ga("await G.conjurar(G.U[0],'garra-terrena',null,[6,5],null)"); espera(1600); foto('e8j_garra')
G("G.fimConc(G.U[0],'teste')"); G("G.U[0].acao=true;G.U[0].bonus=true;G.U[0].magiaBonus=false;G.U[0].magiaAcao=false")
Ga("await G.conjurar(G.U[0],'lamina-sombria',null,null,null)"); espera(600); G("G.menu()"); espera(600); foto('e8j_lamina')
G("G.fimConc(G.U[0],'teste')"); G("G.U[0].acao=true;G.U[0].bonus=true;G.U[0].magiaBonus=false;G.U[0].magiaAcao=false")
Ga("await G.conjurar(G.U[0],'vento-protetor',null,null,null)"); espera(600); G("G.menu()"); espera(1200); foto('e8j_vento')
print('fotos feitas', TAM)
