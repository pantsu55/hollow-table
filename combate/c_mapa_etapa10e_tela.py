# Etapa 10 (5ª parte): telas: menus do Psiônico e do Rúnico e a reação Campo Protetor
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
N=dict((n,i) for i,n in enumerate(G("return G.U.map(function(u){return u.name})")))
def i(n): return 'G.U[%d]'%N[n]
ev("__G.rapido()")
G("G.U.forEach(function(u){if(u.team==='b')u.hp=u.hpMax=200})")
vez('Psiônico'); G("G.menu()"); espera(900); foto('e10e_psi')
vez('Rúnico'); G("G.menu()"); escolhe('Poder do Gigante'); escolhe('Runa do Fogo'); espera(600); foto('e10e_runico')
ev("__G.reacoes(null)"); d20(20); ev("(function(){var G=__G.forca(function(g){return g});window.__p=G.atacar(%s,%s,%s.fi.armas[0])})();null"%(i('Goblin B'),i('Rúnico'),i('Goblin B'))); espera(1500); foto('e10e_reacao')
confere('a reação aparece', ev("!document.querySelector('#reage').hidden"), True)
ev("__G.responde(true)"); espera(1500); d20(); pronto()
print('fotos feitas', TAM)
