# Etapa 17b (muralhas): as telas como o jogador vê: escolher a faixa (com o botão Girar) e as três paredes no mapa. Rode também em 1180x820 e 390x844 com foto.py (toque)
exec(open('/tmp/vila/c_etapa9_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
def cabe(sel): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})})()"%json.dumps(sel))
def txt(sel): return ev("(function(){var e=document.querySelector(%s);return e&&!e.hidden?e.textContent.replace(/\\s+/g,' ').trim():''})()"%json.dumps(sel))
POS={'Maga':(2,5),'Guerreiro':(3,6),'Goblin A':(10,5),'Goblin B':(10,6),'Goblin C':(12,9)}
volta(POS); vez('Maga'); ev("__G.semConfirma(false)"); G("G.menu()")
def aponta(x,z):
    q=ev("(function(){var V=__V,v=new THREE.Vector3(V.WX(%d)+.5,0,V.WZ(%d)+.5).project(V.cam),r=V.renderer.domElement.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]})()"%(x,z)); pg.mouse.move(q[0],q[1]); espera(300)
ok=escolhe('Muralha de Vento','3º círculo'); espera(600); aponta(6,5)
print('escolheu',ok,ev("__G.menu()"),ev("var p=document.querySelector('#pede');p.hidden+' '+p.innerHTML.slice(0,300)"))
confere('a barra tem Girar e cabe na tela', (ev("!!document.querySelector('#pede [data-i=gira]')"), cabe('#pede,#pede .ci')), (True,True))
foto('e17i_mira'); ev("(function(){var g=document.querySelector('#pede [data-i=gira]');if(g)g.click()})()"); aponta(6,4); foto('e17i_mira_girada'); raiz()
ev("__G.semConfirma(true)")
def muro(id,x,z):
    Ga("var u=G.U[0];if(u.conc)G.fimConc(u,null);u.giroArea=1;u.acao=true;u.slots={3:9};await G.conjurar(u,%s,null,[%d,%d])"%(json.dumps(id),x,z))
for id,nome in (('muralha-vento','vento'),('muralha-agua','agua'),('muralha-areia','areia')):
    muro(id,6,5); poe('Guerreiro',4,6); espera(1400); G("G.menu()"); espera(600); foto('e17i_'+nome)
    confere('parede de %s no mapa'%nome, G("return G.magico().filter(function(a){return /^muro/.test(a.tipo)}).length>0"), True)
muro('muralha-agua',6,5); poe('Guerreiro',5,5); G("G.congelaMuro([[6,4],[6,5],[6,6]]);G.U[1].acao=true"); vez('Guerreiro'); espera(900); G("G.menu()"); espera(600); foto('e17i_gelo')
confere('o menu oferece Atacar o gelo', 'Atacar o gelo' in ev('__G.menu()'), True)
print('fotos feitas', TAM); print('erros:', errs)
