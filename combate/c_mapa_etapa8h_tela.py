# Etapa 8 (altitude): telas (foto.py): voador no ar com sombra, Levitação em inimigo e na Maga
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin':2,'Zumbi':3}
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
ev("__G.rapido()")
ev("__G.poeCriatura('cr_raven',7,5,'b')"); N['Corvo']=4
G("G.U[0].slots={1:4,2:9,3:3};G.U[0].reacao=true")
vez('Maga')
poe('Goblin',6,6)
espera(2500); foto('e8h_corvo')
d20(1); Ga("await G.conjurar(G.U[0],'levitacao',G.U[2],null,null)"); espera(3500); G("G.painel(G.U[2])"); foto('e8h_levita')
print('fotos feitas', TAM)
