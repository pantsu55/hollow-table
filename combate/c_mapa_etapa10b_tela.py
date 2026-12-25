# Etapa 10 (2ª parte): telas: manobras no menu e manobra armada
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
G("G.U.forEach(function(u,i){if(i>1){u.hp=u.hpMax=200}})")
vez('Mestre'); G("G.menu()"); espera(700); foto('e10b_menu')
escolhe('Ataque para Derrubar'); espera(700); G("G.menu()"); espera(900); foto('e10b_armada')
print('fotos feitas', TAM)
