# Etapa 8 (10ª parte): telas: Coroa da Loucura, Acalmar Emoções e Pirotecnia
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
vez('Clérigo'); d20(2,2); Ga("await G.conjurar(G.U[1],'acalmar-emocoes',null,[9,4],null)"); espera(1200); foto('e8k_calma')
vez('Maga'); G("G.U[3].luzes=[{tipo:'tocha'}]"); ev("window.__opcaoR=['fumaca']"); Ga("await G.conjurar(G.U[0],'pirotecnia',null,[9,4],null)"); espera(1600); G("G.menu()"); foto('e8k_fumaca')
print('fotos feitas', TAM)
