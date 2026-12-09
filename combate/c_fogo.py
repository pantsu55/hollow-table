exec(open('/tmp/vila/c_base.py').read())
# 1) menu: o botão não pode sair de baixo do mouse
vez('Zarek'); espera(800)
caixa=lambda: ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){return /Encerrar turno/.test(b.textContent)})[0];var r=b.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]})()")
c0=caixa(); pg.mouse.move(c0[0]+c0[2]/2,c0[1]+c0[3]/2); espera(200); c1=caixa(); print('   Encerrar turno antes/depois do mouse:',c0,c1,'| ajuda:',ajuda())
pg.mouse.move(c0[0]+c0[2]/2,c0[1]+c0[3]/2+4); espera(150); pg.mouse.move(c0[0]+c0[2]/2+3,c0[1]+c0[3]/2); espera(150); c2=caixa(); print('   mexendo o mouse em cima:',c2)
pg.mouse.click(c0[0]+c0[2]/2,c0[1]+c0[3]/2); espera(200); print('   clique de verdade ->', ev('__G.estado()')['modo']); raiz()
pg.mouse.move(5,5); espera(100); fim()
# 2) Pip conjura com Levantar
setu('Zarek','u.hp=30'); vez('Pip')
if escolhe('Ação','Magia','1º círculo','Curar Ferimentos'):
    ev("__G.toca(%d,%d)"%(U('Zarek')['x'],U('Zarek')['z'])); espera(250)
    print('   animação do Pip:', ev("__G.U.filter(function(o){return o.name==='Pip'})[0].cur"))
    pronto()
novos(); fim()
# 3) Bola de Fogo perto dos caixotes, com o Rask em cima de um
setu('Capitão Rask','u.x=u.px=12;u.z=u.pz=3;u.py=G.H(12,3)')
vez('Ilyra')
if escolhe('Ação','Magia','3º círculo','Bola de Fogo'): toca(12,5); espera(300); print('   animação da Ilyra:', ev("__G.U.filter(function(o){return o.name==='Ilyra'})[0].cur")); pronto()
novos(); print('   em chamas:', ev("__G.forca(function(G){return Object.keys(G.FOGO)})"))
pg.locator('#stage').screenshot(path='/tmp/vila/fogo1.png'); fim()
# 4) ninguém entra no fogo
vez('Zumbi B'); escolhe('Mover'); cs=ev('(function(){return Object.keys(__G.caminhos())})()'); fg=ev("__G.forca(function(G){return Object.keys(G.FOGO)})")
print('   casas em chamas no caminho do zumbi:', [k for k in fg if k in cs]); raiz(); fim()
# 5) Rask começa o turno em cima do caixote em chamas
vez('Capitão Rask'); novos(); fim()
# 6) Raio de Fogo num barril
for k in range(5):
    vez('Ilyra')
    if escolhe('Ação','Magia','Truques','Raio de Fogo'):
        print('   ', ev('__G.estado()')['modo'], ev("document.querySelector('#pede .ms').textContent"))
        toca(8,8); pronto()
    novos(); fim()
    if '8,8' in ev("__G.forca(function(G){return Object.keys(G.FOGO)})"): break
pg.locator('#stage').screenshot(path='/tmp/vila/fogo2.png')
# 7) três rodadas depois
for i in range(3): ev("__G.forca(function(G){G.rodadaFogo()})")
novos(); print('   ainda em chamas:', ev("__G.forca(function(G){return Object.keys(G.FOGO)})"), 'carbonizados:', ev("__G.forca(function(G){return Object.keys(G.QUEIMADO)})"))
espera(400); pg.locator('#stage').screenshot(path='/tmp/vila/fogo3.png')
