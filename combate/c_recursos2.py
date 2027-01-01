exec(open('/tmp/vila/c_base.py').read())
print('\n### T1 Ilyra: Passos Longos no meio do turno')
vez('Ilyra'); print('   mov antes', U('Ilyra')['mov'])
if escolhe('Ação','Magia','1º círculo','Passos Longos'): tocaU('Ilyra'); pronto()
print('   mov depois', U('Ilyra')['mov']); novos(); fim()

print('\n### T2 Raio de Gelo até acertar; goblin fica lento')
for k in range(4):
    vez('Ilyra')
    if escolhe('Ação','Magia','Truques','Raio de Gelo'): tocaU('Goblin'); pronto()
    novos(); ef=U('Goblin')['ef']; fim()
    if 'lento' in ef or U('Goblin')['morto']: break
print('   goblin ef', U('Goblin')['ef'])
if not U('Goblin')['morto']: vez('Goblin'); print('   goblin mov (lento: 30-10 pés = 4 casas):', U('Goblin')['mov']); fim(); novos()

print('\n### T3 Queda do telhado')
q=ev("""__G.forca(function(G){var best=null;for(var x=0;x<G.V.COLS;x++)for(var z=0;z<G.V.ROWS;z++){var t=G.M[x][z];if(!t.walk||t.tree||t.barrel||G.occ(x,z))continue;var h=G.H(x,z);
 for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;var nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=G.V.COLS||nz>=G.V.ROWS)continue;var n=G.M[nx][nz];if(!n.walk||n.tree||n.barrel||G.occ(nx,nz))continue;var d=h-G.H(nx,nz);if(d>3&&(!best||d>best[4]))best=[x,z,nx,nz,d]}}return best})""")
print('   telhado e chão:', q)
setu('Senna','u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(%d,%d)'%(q[0],q[1],q[0],q[1])); vez('Senna'); hp0=U('Senna')['hp']
escolhe('Mover'); print('   prévia da casa:', ev("__G.forca(function(G){return null})")); toca(q[2],q[3]); pronto()
print('   Senna hp', hp0, '->', U('Senna')['hp'], 'h', U('Senna')['h']); novos(); fim()

print('\n### T4 Ilyra: Voo em si mesma, sobe sem teste')
setu('Ilyra','u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(%d,%d)'%(q[2],q[3],q[2],q[3])); vez('Ilyra'); print('   mov antes', U('Ilyra')['mov'])
if escolhe('Ação','Magia','3º círculo','Voo'): tocaU('Ilyra'); pronto()
print('   mov depois', U('Ilyra')['mov'], 'ef', U('Ilyra')['ef'])
escolhe('Mover')
cs=ev('(function(){var c=__G.caminhos(),o=[];for(var k in c){var p=k.split(",");o.push([+p[0],+p[1],c[k].custo,c[k].testes,__G.forca(function(G){return G.H(+p[0],+p[1])})])}return o})()')
print('   alcançáveis', len(cs), 'com teste', sum(1 for c in cs if c[3]), 'altura máx', max(c[4] for c in cs))
top=max(cs,key=lambda c:(c[4],-c[2])); toca(top[0],top[1]); pronto(); print('   Ilyra foi para', top, 'h', U('Ilyra')['h']); novos(); fim()

print('\n### T5 concentração ao sofrer dano')
ev("__G.forca(function(G){var u=G.U.filter(function(o){return o.name==='Ilyra'})[0],r=G.U.filter(function(o){return o.name==='Capitão Rask'})[0];window.__p=G.dano(u,23,'perfurante',r,{ataque:true})})"); espera(2500); pronto(); novos()
print('   Ilyra conc', U('Ilyra')['conc'], 'ef', U('Ilyra')['ef'])

print('\n### T6 Mísseis Mágicos e Raio Ardente no Rask')
setu('Ilyra','u.x=u.px=9;u.z=u.pz=3;u.py=G.H(9,3)'); vez('Ilyra')
if escolhe('Ação','Magia','1º círculo','Mísseis Mágicos'): tocaU('Capitão Rask'); pronto()
novos(); fim(); vez('Ilyra')
if escolhe('Ação','Magia','2º círculo','Raio Ardente'): tocaU('Capitão Rask'); pronto()
novos(); fim()

print('\n### T7 Raio Guia e vantagem')
setu('Pip','u.x=u.px=9;u.z=u.pz=4;u.py=G.H(9,4)')
for k in range(3):
    vez('Pip')
    if escolhe('Ação','Magia','1º círculo','Raio Guia'): tocaU('Capitão Rask'); pronto()
    novos(); fim()
    if 'guia' in U('Capitão Rask')['ef']: break
vez('Senna')
if escolhe('Ação','Atacar','Arco Longo'): tocaU('Capitão Rask'); pronto()
novos(); fim()

print('\n### T8 Toque Chocante: sem reação, sai sem ataque de oportunidade')
g=U('Goblin B'); setu('Ilyra','u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(%d,%d)'%(g['x']+1,g['z'],g['x']+1,g['z']))
for k in range(3):
    vez('Ilyra')
    if escolhe('Ação','Magia','Truques','Toque Chocante'): tocaU('Goblin B'); pronto()
    novos()
    if U('Goblin B')['morto'] or 'semReacao' in U('Goblin B')['ef']: break
    fim()
if not U('Goblin B')['morto']:
    escolhe('Mover'); i=U('Ilyra'); toca(i['x']+2,i['z']); pronto(); novos()
fim()

print('\n### T9 paralisado: crítico corpo a corpo')
r=U('Capitão Rask'); setu('Capitão Rask','u.ef.paralisado={cd:15,fonte:null}'); setu('Zarek','u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(%d,%d)'%(r['x']-1,r['z'],r['x']-1,r['z']))
vez('Zarek')
if escolhe('Ação','Atacar','Machado de Batalha'): tocaU('Capitão Rask'); pronto()
novos(); fim(); setu('Capitão Rask','delete u.ef.paralisado')

print('\n### T10 Desengajar: sai sem ataque de oportunidade')
vez('Zarek'); escolhe('Ação','Desengajar'); escolhe('Mover'); z=U('Zarek'); toca(z['x']-2,z['z']); pronto(); novos(); fim()

print('\n### T11 Recuo Acelerado')
vez('Ilyra'); m0=U('Ilyra')['mov']
if escolhe('Ação bônus','Recuo Acelerado'): pronto()
print('   mov', m0, '->', U('Ilyra')['mov']); novos(); fim()
vez('Ilyra'); escolhe('Ação bônus'); print('   bônus:', ev('__G.menu()')); raiz(); fim()

print('\n### T12 Monstros sozinhos')
ev("document.querySelector('#bAuto').click()"); vez('Capitão Rask'); espera(800); pronto(); espera(800); pronto(); novos(); print('   agora:', ev('__G.estado()'))
ev("document.querySelector('#bAuto').click()")
