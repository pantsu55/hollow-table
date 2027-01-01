# Etapa 8 (13ª parte): telas: Raio Lunar movido e Teia em chamas
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3}
G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2}")
G("G.U.forEach(function(u,i){if(i>1){u.hp=u.hpMax=200}})")
vez('Maga')
Ga("await G.conjurar(G.U[0],'raio-lua',null,[8,5],null)"); espera(1200); foto('e8n_lua1')
G("G.U[0].acao=true"); Ga("await G.moveLua(G.U[0],8,7)"); espera(1200); foto('e8n_lua2')
G("G.fimConc(G.U[0],'t')")
vez('Maga'); G("G.U[0].acao=true;G.U[0].magiaAcao=false")
Ga("await G.conjurar(G.U[0],'teia',null,[7,6],null)"); espera(1200)
G("var a=G.U[2];a.x=a.px=7;a.z=a.pz=6;G.checaVisao()")
Ga("await G.dano(G.U[2],3,'fogo',G.U[0])"); espera(1500); foto('e8n_teia')
G("G.proxRodada()"); vez('Maga'); espera(1500); foto('e8n_teia2')   # uma rodada depois, na vez de quem acendeu: a casa some e o fogo passa às vizinhas
print('fotos feitas', TAM)
