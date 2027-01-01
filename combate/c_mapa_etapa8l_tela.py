# Etapa 8 (11ª parte): telas: Alterar-se, Chama Contínua e Força Fantasmagórica
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
vez('Maga'); ev("window.__opcaoR=['garras']"); Ga("await G.conjurar(G.U[0],'alterar-se',null,null,null)"); espera(1000); G("G.menu()"); foto('e8l_alterar')
vez('Clérigo'); G("G.trocaLuzBat('noite')"); Ga("await G.conjurar(G.U[1],'chama-continua',G.U[1],null,null)"); espera(1500); G("G.menu()"); foto('e8l_chama')
G("G.U[0].acao=true;G.U[0].magiaAcao=false"); vez('Maga'); d20(2); ev("window.__opcaoR=[1]"); Ga("await G.conjurar(G.U[0],'forca-fantasma',G.U[2],null,null)"); espera(1000); vez('Goblin A'); espera(800); foto('e8l_fantasma')
print('fotos feitas', TAM)
