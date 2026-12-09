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
def confirma(): ev("(function(){var b=[].filter.call(document.querySelectorAll('#pede .ci,#cmd .ci'),function(b){return /Confirmar/.test(b.textContent)})[0];if(b)b.click()})()"); espera(100)
def fim(): escolhe('Encerrar turno'); espera(300); pronto()
ev("window.__LOG=[];new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.tagName==='LI')__LOG.push(n.textContent)})})}).observe(document.querySelector('#reg'),{childList:true})")
ev('__G.rapido()')
pronto(); novos()
