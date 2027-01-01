# Etapa 10 (6ª parte): telas: a escolha do ambiente, a forma da fera e os menus
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
G("G.U.forEach(function(u){if(u.team==='b')u.hp=u.hpMax=200})")
N=dict((n,i) for i,n in enumerate(G("return G.U.map(function(u){return u.name})")))
def i(n): return 'G.U[%d]'%N[n]
vez('Arauto'); ev("__G.reacoes(null)"); G("G.menu()"); ev("__G.escolhe('Fúria');null"); espera(1800); foto('e10f_ambiente')
ev("(function(){var b=document.querySelector('#reage [data-i]');if(b)b.click()})()"); espera(1500); pronto(); G("G.menu()"); espera(400); foto('e10f_arauto')
vez('Fera'); G("G.menu()"); ev("__G.escolhe('Fúria');null"); espera(1800); foto('e10f_forma'); ev("(function(){var b=document.querySelector('#reage [data-i]');if(b)b.click()})()"); espera(1200); pronto(); G("G.menu()"); espera(300); foto('e10f_fera')
def dentro(sel): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1})})()"%json.dumps(sel))
confere('os botões cabem na largura', dentro('#reage button, #menu button'), True)
print('fotos feitas', TAM)
