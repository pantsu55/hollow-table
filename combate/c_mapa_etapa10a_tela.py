# Etapa 10 (1ª parte): telas: Fúria do Bárbaro
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
G("G.U.forEach(function(u,i){if(i>0){u.hp=u.hpMax=200}})")
vez('Bárbaro'); G("G.menu()"); espera(700); foto('e10a_menu')
escolhe('Fúria'); espera(900); pronto(); G("G.menu()"); espera(900); foto('e10a_furia')
print('fotos feitas', TAM)
