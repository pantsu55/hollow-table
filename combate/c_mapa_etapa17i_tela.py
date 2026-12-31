# Etapa 17b (muralhas): as telas como o jogador vê: escolher a faixa (com o botão Girar) e as três paredes no mapa. Rode também em 1180x820 e 390x844 com foto.py (toque)
exec(open('/tmp/vila/c_etapa9_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
def cabe(sel): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})})()"%json.dumps(sel))
def txt(sel): return ev("(function(){var e=document.querySelector(%s);return e&&!e.hidden?e.textContent.replace(/\\s+/g,' ').trim():''})()"%json.dumps(sel))
POS={'Maga':(2,5),'Guerreiro':(3,6),'Goblin A':(10,5),'Goblin B':(10,6),'Goblin C':(12,9),'Patrulheira':(2,7),'Corvo':(10,8)}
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
escolhe('Atacar o gelo'); espera(300); aponta(6,5); foto('e17i_gelo_mira'); confere('a mira do gelo cabe na tela', cabe('#pede,#pede .ci'), True); raiz(); vez('Maga')
# longe demais: a barra diz por quê, sem passar da tela
G("%s.conc&&G.fimConc(%s,null)"%(u_('Maga'),u_('Maga'))); poe('Maga',0,0); poe('Guerreiro',1,2); G("var u=G.U[0];u.acao=true;u.slots={3:2};G.menu()"); ev("__G.semConfirma(false)"); ev("R5.MAGIAS['muralha-agua'].alcance=5"); escolhe('Muralha de Água'); espera(200); aponta(2,2); espera(200)
confere('ponto longe demais: o motivo aparece na barra e cabe', ('Longe demais' in txt('#pede .pv'),cabe('#pede,#pede .ci')), (True,True)); foto('e17i_longe'); raiz(); ev("R5.MAGIAS['muralha-agua'].alcance=60"); ev("__G.semConfirma(true)")
# a parede preparada: o painel da reação com três botões (Soltar aqui, Girar, Não soltar)
def espe(f,t=8000):
    for _ in range(int(t/100)):
        if f(): return True
        espera(100)
    return False
volta(POS); poe('Maga',0,5); poe('Goblin A',13,5); ev('__G.reacoes(null)'); ev("R5.MAGIAS['muralha-vento'].alcance=30"); G("G.U[0].slots={3:2}"); vez('Maga'); G("G.menu()"); escolhe('Preparar'); escolhe('Muralha de Vento'); poe('Goblin A',8,5); vez('Goblin A'); escolhe('Mover'); toca(6,5); espe(lambda: ev('__G.pergunta()')); ev('__G.responde(true)'); espe(lambda: ev('__G.pontoR()')); espera(500)
confere('painel da reação com Girar, dentro da tela', (ev("document.querySelectorAll('#reage .ci').length"),cabe('#reage,#reage .ci')), (3,True)); foto('e17i_preparada'); ev('__G.responde(false)'); pronto(); ev("R5.MAGIAS['muralha-vento'].alcance=120"); ev("__G.reacoes('sempre')")
print('fotos feitas', TAM); print('erros:', errs)
