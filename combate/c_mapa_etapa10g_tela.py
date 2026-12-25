# Etapa 10 (7ª parte): telas: o menu das manobras e a escolha de alvo
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
vez('Mestre'); G("G.menu()"); espera(300); foto('e10g_menu'); ev("__G.escolhe('Finta')"); espera(600); foto('e10g_finta')
def dentro(sel): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1})})()"%json.dumps(sel))
confere('os botões cabem na largura', dentro('#reage button, #menu button'), True)
print('fotos feitas', TAM)
