import json
def ev(js): return pg.evaluate(js)
def espera(ms): pg.wait_for_timeout(ms)
def pronto(t=30000):
    for _ in range(int(t/100)):
        e=ev('__G.estado()')
        if not e['busy']: return e
        espera(100)
    print('!! travou', ev('__G.estado()')); return ev('__G.estado()')
def raiz():
    for _ in range(4): pg.keyboard.press('Escape'); espera(40)
def escolhe(*rots):
    for r in rots:
        ok=ev('__G.escolhe(%s)'%json.dumps(r))
        if not ok: print('   (sem opção: %s; menu=%s)'%(r, ev('__G.menu()'))); raiz(); return False
        espera(80)
    return True
def vez(n): ev('__G.vez(%s)'%json.dumps(n)); espera(400); e=pronto(); print('== vez de', e['ativo'], ev('__G.menu()')); return e
def U(n): return ev("(function(){var u=__G.U.filter(function(o){return o.name===%s})[0];return {x:u.x,z:u.z,hp:u.hp,hpMax:u.hpMax,mov:u.mov,acao:u.acao,bonus:u.bonus,ef:Object.keys(u.ef),conc:u.conc&&u.conc.magia,mortes:u.mortes,morto:!!u.morto,slots:u.slots,acaoExtra:u.acaoExtra,h:__G.forca(function(G){return G.H(u.x,u.z)})}})()"%json.dumps(n))
def setu(n,js): ev("__G.forca(function(G){var u=G.U.filter(function(o){return o.name===%s})[0];%s;G.painel(u);G.orderBar()})"%(json.dumps(n),js))
nlog=0
def novos():
    global nlog
    L=ev('window.__LOG'); r=L[nlog:]; nlog=len(L)
    for l in r: print('   |',l)
def toca(x,z): ev('__G.toca(%d,%d)'%(x,z)); espera(100)
def tocaU(n): u=U(n); toca(u['x'],u['z'])
def clica(rot): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){var s=b.querySelector('span');return s&&s.textContent===%s})[0];if(b)b.click();return !!b})()"%json.dumps(rot))
def ajuda(): return ev("(function(){var a=document.querySelector('#cmd .aj');return a?a.textContent:null})()")
def confirma(): ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){return /Confirmar/.test(b.textContent)})[0];if(b)b.click()})()"); espera(100)
def fim(): escolhe('Encerrar turno'); espera(300); pronto()

ev("window.__LOG=[];new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.tagName==='LI')__LOG.push(n.textContent)})})}).observe(document.querySelector('#reg'),{childList:true})")
ev('__G.rapido()')
pronto(); novos()

print('\n### S1 Zarek: Fôlego, Surto, Esconder')
setu('Zarek','u.hp=20'); vez('Zarek')
clica('Surto de Ação'); print('   ajuda Surto:', ajuda())
escolhe('Ação bônus','Retomar o Fôlego'); pronto(); print('   hp', U('Zarek')['hp'])
escolhe('Ação','Disparada'); print('   mov depois da disparada', U('Zarek')['mov'])
escolhe('Surto de Ação'); print('   ação de novo?', U('Zarek')['acao'], ev('__G.menu()'))
escolhe('Ação','Esconder'); pronto(); novos(); fim()

print('\n### S2 Vesh: Esconder ardilosa e ataque com vantagem')
vez('Vesh'); escolhe('Ação bônus','Esconder (ardilosa)'); pronto(); print('   ef', U('Vesh')['ef'])
g=U('Goblin'); escolhe('Mover')
cs=ev('(function(){var c=__G.caminhos(),o=[];for(var k in c)o.push([k,c[k].custo]);return o})()')
alvo=min(cs,key=lambda kc:(max(abs(int(kc[0].split(',')[0])-g['x']),abs(int(kc[0].split(',')[1])-g['z'])),kc[1]))
x,z=map(int,alvo[0].split(',')); toca(x,z); pronto()
if escolhe('Ação','Atacar','Rapieira'): tocaU('Goblin'); pronto()
novos(); fim()

print('\n### S3 Ilyra: Passo Nebuloso, regra da magia bônus, Raio de Gelo')
vez('Ilyra'); i0=U('Ilyra')
dst=ev("__G.forca(function(G){var u=G.U.filter(function(o){return o.name==='Ilyra'})[0],b=null,bd=-1;for(var x=0;x<G.V.COLS;x++)for(var z=0;z<G.V.ROWS;z++){var t=G.M[x][z];if(!t.walk||t.tree||t.barrel||G.occ(x,z))continue;var d=__G.R5.dist(u.x,u.z,x,z);if(d*5<=30&&d>bd&&x>u.x){bd=d;b=[x,z]}}return b})")
if escolhe('Ação bônus','Passo Nebuloso'): toca(dst[0],dst[1]); pronto()
print('   de',(i0['x'],i0['z']),'para',(U('Ilyra')['x'],U('Ilyra')['z']),'espaços 2º:',U('Ilyra')['slots'])
escolhe('Ação','Magia','1º círculo'); print('  ',ev('__G.menu()')); clica('Passos Longos'); print('   ajuda:', ajuda()); raiz()
alvo='Goblin' if not U('Goblin')['morto'] else 'Zumbi'
if escolhe('Ação','Magia','Truques','Raio de Gelo'): tocaU(alvo); pronto()
print('  ',alvo,'ef',U(alvo)['ef']); novos(); fim()

print('\n### S4 Ilyra: Velocidade em Zarek')
vez('Ilyra')
if escolhe('Ação','Magia','3º círculo','Velocidade'): tocaU('Zarek'); pronto()
print('   Zarek ef', U('Zarek')['ef'], 'conc Ilyra', U('Ilyra')['conc']); novos(); fim()
vez('Zarek'); z=U('Zarek'); print('   Zarek mov', z['mov'], 'acaoExtra', z['acaoExtra'])
escolhe('Ação extra'); print('   ação extra:', ev('__G.menu()')); escolhe('Disparada'); print('   mov', U('Zarek')['mov']); novos(); fim()

print('\n### S5 Ilyra: Voo em Senna (Velocidade termina: letargia)')
vez('Ilyra')
if escolhe('Ação','Magia','3º círculo','Voo'): tocaU('Senna'); pronto()
print('   Senna ef', U('Senna')['ef'], 'Zarek ef', U('Zarek')['ef']); novos(); fim()
vez('Zarek'); novos()

print('\n### S6 Senna voando até o telhado mais alto')
e=vez('Senna'); print('   mov', U('Senna')['mov'])
escolhe('Mover')
cs=ev('(function(){var c=__G.caminhos(),o=[];for(var k in c){var p=k.split(",");o.push([+p[0],+p[1],c[k].custo,c[k].testes,__G.forca(function(G){return G.H(+p[0],+p[1])})])}return o})()')
print('   casas alcançáveis', len(cs), 'altura máx', max(c[4] for c in cs))
top=max(cs,key=lambda c:(c[4],-c[2])); toca(top[0],top[1]); pronto(); print('   Senna em', top, 'h', U('Senna')['h']); novos(); fim()

print('\n### S7 Ilyra: Patas de Aranha (Voo termina) e Senna desce')
vez('Ilyra')
if escolhe('Ação','Magia','2º círculo','Patas de Aranha'): tocaU('Ilyra'); pronto()
novos(); fim()
vez('Senna'); s0=U('Senna'); escolhe('Mover')
cs=ev('(function(){var c=__G.caminhos(),o=[];for(var k in c){var p=k.split(",");o.push([+p[0],+p[1],c[k].custo,c[k].queda])}return o})()')
q=[c for c in cs if c[3]>0]
print('   casas com queda:', len(q))
if q: c=min(q,key=lambda c:c[2]); print('   desce para',c); toca(c[0],c[1]); pronto()
else: raiz()
print('   Senna hp', s0['hp'],'->',U('Senna')['hp']); novos(); fim()

print('\n### S8 Pip: Bênção e regra da magia bônus')
vez('Pip')
if escolhe('Ação','Magia','1º círculo','Bênção'):
    alvos=ev("(function(){var a=__G.U.filter(function(o){return o.name==='Pip'})[0];return __G.U.filter(function(o){return o.team==='a'&&!o.morto&&__G.R5.dist(a.x,a.z,o.x,o.z)<=6}).map(function(o){return o.name})})()")
    print('   aliados a 9 m:', alvos)
    for n in alvos[:3]: tocaU(n)
    confirma(); pronto()
print('   conc Pip', U('Pip')['conc'])
escolhe('Ação bônus'); print('  ',ev('__G.menu()')); clica('Palavra Curativa'); print('   ajuda:', ajuda()); raiz(); novos(); fim()

print('\n### S9 Pip: Palavra Curativa, depois só truque')
setu('Vesh','u.hp=12'); vez('Pip')
if escolhe('Ação bônus','Palavra Curativa'): tocaU('Vesh'); pronto()
print('   Vesh hp', U('Vesh')['hp'])
escolhe('Ação','Magia','1º círculo'); print('  ',ev('__G.menu()')); clica('Curar Ferimentos'); print('   ajuda:', ajuda()); raiz()
inim=ev("(function(){var a=__G.U.filter(function(o){return o.name==='Pip'})[0];return __G.U.filter(function(o){return o.team==='b'&&!o.morto&&__G.R5.dist(a.x,a.z,o.x,o.z)<=12}).map(function(o){return o.name})})()")
print('   inimigos a 18 m:', inim)
if inim and escolhe('Ação','Magia','Truques','Chama Sagrada'): tocaU(inim[0]); pronto()
novos(); fim()

print('\n### S10 Pip: Imobilizar Pessoa no Capitão Rask')
setu('Pip','u.x=u.px=10;u.z=u.pz=3;u.py=G.H(10,3)'); vez('Pip')
if escolhe('Ação','Magia','2º círculo','Imobilizar Pessoa'): tocaU('Capitão Rask'); pronto()
print('   Rask ef', U('Capitão Rask')['ef'], 'conc Pip', U('Pip')['conc']); novos(); fim()

print('\n### S11 Ilyra: Sono')
vez('Ilyra'); g=U('Goblin B')
if escolhe('Ação','Magia','1º círculo','Sono'): toca(g['x'],g['z']); pronto()
print('   Goblin B ef', U('Goblin B')['ef']); novos(); fim()

print('\n### S12 Vesh caída: salvaguarda contra a morte; Pip levanta')
setu('Vesh','u.hp=0;u.mortes={s:0,f:0};u.estavel=false'); vez('Vesh'); novos()
setu('Pip','u.x=u.px=4;u.z=u.pz=8;u.py=G.H(4,8)')
vez('Pip'); print('  ', ev('__G.menu()'))
escolhe('Ação','Magia','Truques'); print('   truques:', ev('__G.menu()')); raiz()
if escolhe('Ação bônus','Palavra Curativa'): tocaU('Vesh'); pronto()
print('   Vesh hp', U('Vesh')['hp']); novos(); fim()

print('\n### S13 Expulsar com zumbis perto')
setu('Pip','u.x=u.px=11;u.z=u.pz=8;u.py=G.H(11,8)'); vez('Pip')
print('  ', ev('__G.menu()'))
if escolhe('Ação','Expulsar Mortos-Vivos'): pronto()
novos(); fim()

print('\n### S14 WASD')
t0=ev('({x:__G.target.tx,z:__G.target.tz})'); pg.keyboard.down('d'); espera(500); pg.keyboard.up('d'); pg.keyboard.down('w'); espera(300); pg.keyboard.up('w')
print('   alvo da câmera', t0, '->', ev('({x:__G.target.tx,z:__G.target.tz})'))

print('\n### S15 Monstros sozinhos')
ev("document.querySelector('#bAuto').click()"); print('   botão:', ev("document.querySelector('#bAuto').textContent"))
vez('Zumbi'); espera(500); pronto(); novos()
ev("document.querySelector('#bAuto').click()")

print('\n### S16 Fim de jogo')
setu('Zarek','G.U.forEach(function(o){if(o.team==="b"){o.morto=true;o.hp=0}})'); vez('Zarek'); espera(600)
print('   banner:', ev("document.querySelector('#banner').textContent"), '| menu:', ev('__G.menu()')); novos()
