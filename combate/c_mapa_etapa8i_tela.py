# Etapa 8 (8ª parte): telas (foto.py): Espírito Curativo, Redemoinho de Poeira e Lufada de Vento
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Zumbi':5}
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
G("G.U[0].slots={1:4,2:9,3:3};G.U[1].slots={1:4,2:9,3:3};G.U[0].reacao=true")
vez('Clérigo')
poe('Guerreiro',4,7); G("G.U[2].hp=9;G.painel(G.U[2])")
Ga("await G.conjurar(G.U[1],'espirito-curativo',null,[5,6],null)"); espera(1500); foto('e8i_espirito')
G("G.fimConc(G.U[1],'teste')")
vez('Maga'); poe('Goblin A',8,4); poe('Goblin B',8,6); poe('Zumbi',10,5)
Ga("await G.conjurar(G.U[0],'redemoinho-poeira',null,[8,5],null)"); espera(1500); foto('e8i_redemoinho')
G("G.moveRedemoinho(G.U[0],G.magico().filter(function(a){return a.tipo==='redemoinho'})[0],8,2)"); espera(1500); foto('e8i_poeira')   # sobre a terra solta
G("G.fimConc(G.U[0],'teste')")
poe('Zumbi',8,5); poe('Goblin A',10,4); poe('Goblin B',6,6)
Ga("await G.conjurar(G.U[0],'lufada-vento',null,[8,5],null)"); espera(1600); foto('e8i_vento')
print('fotos feitas', TAM)
