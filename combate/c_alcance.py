# Armas de haste (3 m), recarga (um disparo por ação) e arma pesada para criatura pequena
exec(open('/tmp/vila/c_base.py').read())
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def poe(i,x,z): ev("__G.forca(function(G){var u=G.U[%d];u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(%d,%d)})"%(i,x,z,x,z))
vez('Zarek')
cfg={'nome':'Zarek','cls':'guerreiro','race':'humano','sr':'padrao','lvl':5,'itens':[{'n':'Glaive'},{'n':'Besta leve'}]}
ev("__G.forca(function(G){G.trocaUnidade(G.U[0],%s)})"%json.dumps(cfg))
# casas planas em fila para o teste
f=ev("""__G.forca(function(G){var L=[];for(var z=0;z<G.V.ROWS;z++)for(var x=0;x+3<G.V.COLS;x++){var ok=true,h=G.H(x,z);for(var k=0;k<4;k++){var t=G.info(x+k,z),o=G.occ(x+k,z);if(!t.andar||t.obstaculo||t.agua||G.H(x+k,z)!==h||(o&&o!==G.U[0]))ok=false}if(ok)L.push([x,z])}return L})""")
x,z=f[0]; print('   fila', x, z)
for i in range(1,10):
    if i!=8: ev("__G.forca(function(G){G.U[%d].hp=0;G.U[%d].morto=true})"%(i,i))
poe(0,x,z); poe(8,x+2,z); ev("__G.forca(function(G){G.U[8].hp=G.U[8].hpMax=200;G.menu()})")
mov=U('Zarek')['mov']
confere('ataca a 3 m', escolhe('Glaive'), True); tocaU('Zumbi'); pronto()
confere('não precisou andar', (U('Zarek')['x'],U('Zarek')['mov']), (x,mov)); raiz()
novos()
# recarga: com Ataque Extra a besta dispara uma vez por ação
ev("__G.forca(function(G){var u=G.U[0];u.acao=true;u.ataquesRest=0;G.U[8].x=G.U[8].px=%d;G.menu()})"%(x+3))
if escolhe('Besta Leve'): tocaU('Zumbi'); pronto(); raiz()
confere('um disparo por ação', ev("[__G.U[0].acao,__G.U[0].ataquesRest]"), [False,0])
novos()
# ataque de oportunidade do alcance de 3 m: sair de 2 para 3 casas
poe(8,x+2,z); ev("__G.forca(function(G){G.U[0].reacao=true})")
vez('Zumbi'); ev("__G.forca(function(G){G.U[8].mov=4;G.menu()})"); toca(x+3,z); toca(x+3,z); pronto()
L=ev('window.__LOG')[-8:]
for l in L: print('   |', l)
confere('oportunidade', any('ataque de oportunidade' in l for l in L), True)
# pequeno com arma pesada: desvantagem
cfg['race']='halfling'; cfg['sr']='robusto'
ev("__G.forca(function(G){G.trocaUnidade(G.U[0],%s)})"%json.dumps(cfg)); vez('Zarek'); poe(8,x+2,z)
ev("__G.forca(function(G){G.menu()})"); ev("window.__LOG.length=0")
if escolhe('Glaive'): tocaU('Zumbi'); pronto()
L=ev('window.__LOG'); print('   ', L); import re
confere('dois dados (desvantagem)', any(re.search(r'd20 \d+ e \d+ → \d+ \(desvantagem', l) for l in L), True)   # o registro mostra os dois dados e qual ficou
ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
