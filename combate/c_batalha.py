import json
def ev(js): return pg.evaluate(js)
def espera(ms): pg.wait_for_timeout(ms)
def pronto(t=40000):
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
        espera(60)
    return True
def unid(nome): return ev("(function(){var u=__G.U.filter(function(o){return o.name===%s})[0];return u&&{x:u.x,z:u.z,hp:u.hp,morto:!!u.morto}})()"%json.dumps(nome))
def toca(x,z): ev('__G.toca(%d,%d)'%(x,z))
def alvo_perto(times='b'):
    return ev("""(function(){var a=__G.U.filter(function(o){return o.name===__G.estado().ativo})[0];var L=__G.U.filter(function(o){return o.team!==a.team&&!o.morto&&o.hp>0});L.sort(function(p,q){return __G.R5.dist(a.x,a.z,p.x,p.z)-__G.R5.dist(a.x,a.z,q.x,q.z)});return L.map(function(o){return {n:o.name,x:o.x,z:o.z}})})()""")
def mover_perto_de(x,z):
    if not escolhe('Mover'): return
    cs=ev('(function(){var c=__G.caminhos(),o=[];for(var k in c)o.push([k,c[k].custo,c[k].testes]);return o})()')
    best=None
    for k,c,t in cs:
        a,b=map(int,k.split(','))
        d=max(abs(a-x),abs(b-z))
        sc=(d,t,c)
        if best is None or sc<best[0]: best=(sc,a,b)
    if best: print('   anda para',best[1],best[2],'custo',best[0][2],'testes',best[0][1]); toca(best[1],best[2]); pronto()
ev('__G.rapido()')
pronto()
for volta in range(22):
    e=pronto(); nome=e['ativo']
    if not nome: print('fim de jogo'); break
    print('== rodada',e['rodada'],'vez de',nome,'menu',ev('__G.menu()'))
    a=alvo_perto()
    if nome in ('Goblin','Goblin B','Zumbi','Zumbi B','Capitão Rask'):
        escolhe('Agir sozinho'); espera(300); pronto(); continue
    if nome=='Ilyra' and volta<12:
        z=[o for o in a if o['n'].startswith('Zumbi')]
        if z and escolhe('Ação','Magia','3º círculo','Bola de Fogo'):
            toca(z[0]['x'],z[0]['z']); pronto()
        escolhe('Encerrar turno'); pronto(); continue
    if nome=='Pip':
        if escolhe('Ação','Expulsar Mortos-Vivos'): pronto()
        else:
            escolhe('◂ Voltar','◂ Voltar') if False else None
        escolhe('Encerrar turno'); pronto(); continue
    if nome=='Senna':
        r=unid('Capitão Rask')
        if r and not r['morto'] and escolhe('Ação bônus','Marca do Caçador'): toca(r['x'],r['z']); pronto()
        if escolhe('Ação','Atacar','Arco Longo'):
            t=r if (r and not r['morto']) else a[0]; toca(t['x'],t['z']); pronto()
            if escolhe('Atacar de novo','Arco Longo'): t2=unid('Capitão Rask') or t; toca(t2['x'],t2['z']); pronto()
        escolhe('Encerrar turno'); pronto(); continue
    # corpo a corpo: Zarek, Vesh
    if a:
        t=a[0]; mover_perto_de(t['x'],t['z'])
        arma={'Zarek':'Machado de Batalha','Vesh':'Rapieira'}.get(nome)
        if arma and escolhe('Ação','Atacar',arma):
            toca(t['x'],t['z']); pronto()
            if escolhe('Atacar de novo',arma): toca(t['x'],t['z']); pronto()
        else:
            ev('__G.forca(function(g){g.menu()})')
    escolhe('Encerrar turno'); pronto()
    if volta in (2,6,10): pg.locator('#stage').screenshot(path='/tmp/vila/bt%d.png'%volta)
print(ev("[].map.call(document.querySelectorAll('#reg li'),function(l){return l.textContent}).join('\\n')")[-2500:])
