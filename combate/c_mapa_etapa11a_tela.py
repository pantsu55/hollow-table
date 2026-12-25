# Etapa 11 (1ª parte): telas: o menu do monge
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
vez('Curandeira'); G("G.consomeAtaque(G.U[2],G.U[2].fi.armas[0])"); G("G.menu()"); espera(300); foto('e11a_menu'); ev("__G.escolhe('Rajada de Golpes')"); espera(600); foto('e11a_rajada')
def dentro(sel): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1})})()"%json.dumps(sel))
confere('os botões cabem na largura', dentro('#reage button, #menu button'), True)
print('fotos feitas', TAM)
