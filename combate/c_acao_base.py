# base dos testes das ações (etapa 3): o mapa inteiro, com o d20 escolhido na hora e quem não participa fora da batalha
exec(open('/tmp/vila/c_base.py').read())
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def G(js): return ev("__G.forca(function(G){%s})"%js)
def Ga(js): return ev("(async function(){var G=__G.forca(function(g){return g}),r=null;%s;return r})()"%js)
N={'Zarek':0,'Vesh':1,'Ilyra':2,'Senna':3,'Pip':4,'Goblin':5,'Goblin B':6,'Capitão Rask':7,'Zumbi':8,'Zumbi B':9}
def poe(n,x,z): G("var u=G.U[%d];u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(%d,%d);G.checaVisao();G.painel(u)"%(N[n],x,z,x,z))
def so(*ns):
    """deixa na batalha só quem foi citado (e o Capitão Rask, longe, para ela não acabar)"""
    fica=[N[n] for n in ns]+[7]
    G("G.U.forEach(function(u,i){if(%s.indexOf(i)<0){u.hp=0;u.morto=true;u.spr.visible=false}});G.checaVisao();G.orderBar()"%json.dumps(fica))
def pv(n,v): G("var u=G.U[%d];u.hp=u.hpMax=u.fi.pv=%d"%(N[n],v))
def d20(*v):
    """os próximos d20 saem nesta ordem (um número, ou [a,b] com vantagem/desvantagem); depois voltam ao acaso"""
    ev("(function(){window.__fila=%s;if(!R5._d20){R5._d20=R5.d20;R5.d20=function(v){if(window.__fila&&__fila.length){var x=__fila.shift();if(Array.isArray(x))return {dados:x,v:v>0?Math.max(x[0],x[1]):Math.min(x[0],x[1])};return {dados:[x],v:x}}return R5._d20(v)}}})()"%json.dumps(list(v)))
def ef(n): return sorted(U(n)['ef'])
def item(rot):
    """o item do menu como está agora: [habilitado, detalhe, dica]"""
    return ev("__G.item(%s)"%json.dumps(rot))
def prev(): return ev("(function(){var p=document.querySelector('#pede .pv');return p?p.textContent:''})()")
def tela(nome): pg.locator('#stage').screenshot(path='/tmp/vila/ui/%s.png'%nome)
def semMagiaRaca(n='Zarek'):
    """para os cenários que medem outra coisa: sem as magias da raça (Repreensão Infernal e Escuridão do tiefling), que abrem reação e entram no menu"""
    G("var u=G.U[%d];u.fi.magias=[];u.fi.racaMagias=null"%N[n])
