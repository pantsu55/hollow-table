# Áreas no grid: cone, linha, cubo e esfera com prévia, aliados na área, salvaguarda com metade e com condição, parede protege
exec(open('/tmp/vila/c_cond_base.py').read())
MAG={
 't-cone':{'nome':'Cone de teste','area':{'forma':'cone','tam':15,'de':'si'},'alvo':'direcao','salv':'des','metade':1,'dano':'3d6','tipo':'fogo','fx':'fogo_hit'},
 't-linha':{'nome':'Linha de teste','area':{'forma':'linha','tam':30,'larg':5,'de':'si'},'alvo':'direcao','salv':'con','dano':'2d6','tipo':'elétrico','fx':'choque'},
 't-cubo':{'nome':'Cubo de teste','area':{'forma':'cubo','tam':15,'de':'si'},'alvo':'direcao','salv':'con','cond':{'k':'impedido','n':2,'salva':1},'fx':'arcano_hit'},
 't-esfera':{'nome':'Esfera de teste','area':{'forma':'esfera','tam':10,'de':'ponto'},'alvo':'ponto','alcance':60,'salv':'sab','cond':{'k':'envenenado','n':1},'fx':'arcano_hit'}}
G("""var M=%s;Object.keys(M).forEach(function(k){var m=M[k];m.id=k;m.en='test';m.circ=0;m.tempo='acao';if(m.alcance==null)m.alcance=0;__G.R5.MAGIAS[k]=m});
 var f=Object.assign({},G.U[0].fi,{magias:Object.keys(M),conjurador:{atr:'int',cd:99,ataque:5}});G.U[0].fi=f;G.menu()"""%json.dumps(MAG))
poe(0,X,Z); poe(5,X+2,Z); poe(3,X+3,Z)
def cel(id,x,z): return G("return G.celulas(G.U[0],__G.R5.MAGIAS['%s'],[%d,%d]).length"%(id,x,z))
print('   casas:', {k:cel(k,X+4,Z) for k in MAG})
def lanca(nome,x,z):
    G("G.U[0].acao=true;G.U[0].magiaBonus=false;G.U[5].hp=60;G.U[3].hp=44;G.menu()")
    if not escolhe(nome): print('ERR não conjura '+nome); return
    toca(x,z); espera(150); pronto()
h=lambda n: U(n)['hp']
lanca('Cone de teste',X+4,Z); confere('cone pega inimigo e aliada', (h('Goblin')<60, h('Senna')<44), (True,True))
confere('quem usa fica fora', U('Zarek')['hp'], 49)
lanca('Linha de teste',X+4,Z); confere('linha pega os dois', (h('Goblin')<60, h('Senna')<44), (True,True))
lanca('Linha de teste',X,Z+3 if Z<5 else Z-3); confere('linha para o lado não pega', (h('Goblin'),h('Senna')), (60,44))
lanca('Cubo de teste',X+4,Z); confere('cubo prende quem falha', ('impedido' in U('Goblin')['ef'],'impedido' in U('Senna')['ef']), (True,True)); G("G.tiraEf(G.U[5],'impedido');G.tiraEf(G.U[3],'impedido')")
lanca('Esfera de teste',X+3,Z); confere('esfera envenena', ('envenenado' in U('Goblin')['ef'],'envenenado' in U('Zarek')['ef']), (True,False))
novos()
# a prévia conta quem está na área (passando o mouse) e vale no toque
G("G.U[0].acao=true;G.menu()"); escolhe('Cone de teste'); p=ev("(function(){__G.toca;return document.querySelector('#pede')&&document.querySelector('#pede').innerText})()"); print('   pede:', p)
confere('pede a direção', 'direção' in (p or ''), True); raiz()
# CD 99 falha sempre: metade só quando passa
G("G.U[0].fi.conjurador.cd=-20"); lanca('Linha de teste',X+4,Z); confere('passou: nada', h('Goblin'), 60)
lanca('Cone de teste',X+4,Z); confere('passou: metade', 60-h('Goblin')<=9 and h('Goblin')<60, True)
# parede protege quem está atrás: alguma casa do mapa some do cone de 18 m por cobertura
n=G("var m={area:{forma:'cone',tam:60,de:'si'}},t=0;[[0,0],[G.V.COLS-1,0],[0,G.V.ROWS-1],[G.V.COLS-1,G.V.ROWS-1]].forEach(function(p){var todas=B5.area(m.area,G.U[0],{x:p[0],z:p[1]},G.V.COLS,G.V.ROWS).length;t+=todas-G.celulas(G.U[0],m,p).length});return t"); confere('parede protege', n>0, True)
