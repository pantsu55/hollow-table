# Etapa 11 (2ª parte): telas: os menus do monge elemental e da sombra
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
vez('Elemental'); G("G.menu()"); espera(2000); foto('e11b_elemental'); vez('Sombra'); G("G.menu()"); espera(2000); foto('e11b_sombra')
def dentro(sel): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1})})()"%json.dumps(sel))
confere('os botões cabem na largura', dentro('#reage button, #menu button'), True)
print('fotos feitas', TAM)
