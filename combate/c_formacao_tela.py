# Etapa 5b: a preparação nas três telas (rodado também pelo foto.py com 1180x820 e 390x844 com toque),
# a formação guardada que volta no Recomeçar, Trocar personagem e Pôr criatura antes da batalha
import json
def ev(js): return pg.evaluate(js)
def espera(ms): pg.wait_for_timeout(ms)
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def P(): return ev('__G.prep()')
def botao(rot): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){var s=b.querySelector('span');return s&&s.textContent===%s})[0];if(b&&!b.getAttribute('aria-disabled'))b.click();return !!b&&!b.getAttribute('aria-disabled')})()"%json.dumps(rot))
def heroi(n): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci.hr'),function(b){return b.querySelector('span').textContent===%s})[0];if(b)b.click();return !!b})()"%json.dumps(n))
W=ev('innerWidth'); Hh=ev('innerHeight'); nome='%dx%d'%(W,Hh)
def foto(k): pg.screenshot(path='/tmp/vila/ui/formacao_%s_%s.png'%(nome,k))
def dentro_da_tela(sel):
    return ev("(function(){var r=document.querySelector(%s).getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5})()"%json.dumps(sel))
# formação guardada de outra vez: Pip fora, Zarek em 3,9, Vesh numa casa fora da área (vai para a primeira livre)
ev("localStorage.setItem('vila.prep',JSON.stringify({fora:['pip'],pos:{zarek:[3,9],vesh:[12,12],ilyra:[4,7],senna:[5,6]}}))")
pg.reload(); espera(2500)
p=P(); na={n[0]:(n[1],n[2]) for n in p['na']}
confere('Pip continua fora', p['fora'], ['Pip']); confere('Zarek volta para 3,9', na.get('Zarek'), (3,9))
confere('Vesh numa casa azul', abs(na['Vesh'][0]-5)<=2 and abs(na['Vesh'][1]-7)<=2, True)
confere('ninguém na mesma casa', len(set(na.values())), len(na))
confere('menu na tela', dentro_da_tela('#cmd'), True)
confere('ajuda na tela', dentro_da_tela('#cmd .aj'), True)
confere('sem sobrepor a ficha de baixo', ev("(function(){var a=document.querySelector('#cmd').getBoundingClientRect(),b=document.querySelector('#upanel').getBoundingClientRect();return a.bottom<=b.top+1||a.right<=b.left||a.left>=b.right})()"), True)
foto('a')
# toque/clique de verdade numa casa azul: a casa 7,5 na tela
heroi('Senna'); espera(1200)   # a câmera vai até a Senna; a casa é medida depois
pos=ev("(function(){var V=window.__V,cam=V.cam,v=new THREE.Vector3(V.WX(7)+.5,V.centerH(V.M[7][5])*V.LV,V.WZ(5)+.5).project(cam),r=V.renderer.domElement.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]})()")
if ev("'ontouchstart' in window"):
    pg.touchscreen.tap(pos[0],pos[1]); espera(150)
else:
    pg.mouse.click(pos[0],pos[1]); espera(150)
na={n[0]:(n[1],n[2]) for n in P()['na']}
confere('tocar no mapa leva Senna para 7,5', na['Senna'], (7,5))
# Trocar personagem antes da batalha
heroi('Ilyra'); confere('Trocar personagem', botao('Trocar personagem'), True); espera(300)
confere('tela de troca aberta', ev("!!document.querySelector('.tp h2')&&document.querySelector('.tp h2').textContent"), 'Trocar personagem')
ev("(function(){var s=document.querySelector('.tp [data-t=cls]');s.value='barbaro';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); espera(150)
foto('troca')
ev("document.querySelector('.tp button[data-t=ok]').click()"); espera(400)
p=P(); confere('a Ilyra virou bárbara (mesma vaga)', ev("__G.U[2].cls.indexOf('Bárbar')===0"), True)
confere('a lista mostra a troca', ev("[].some.call(document.querySelectorAll('#cmd .ci.hr .det'),function(d){return /^Bárbar/.test(d.textContent)})"), True)
confere('continua na preparação', ev('__G.estado()')['prep'], True)
confere('a ficha de baixo mostra a troca', ev("/Bárbar/.test(document.querySelector('#upanel').textContent)"), True)
# Pôr criatura antes da batalha: depois de pôr, a preparação continua
ev("__G.poeCriatura('cr_wolf',12,10,'b')"); espera(100)
confere('lobo no mapa', ev("__G.U.some(function(u){return u.name==='Lobo'})"), True)
confere('lobo não entra na lista dos heróis', ev("[].some.call(document.querySelectorAll('#cmd .ci.hr span'),function(s){return s.textContent==='Lobo'})"), False)
confere('faixa de iniciativa continua vazia', ev("document.querySelectorAll('#order li').length"), 0)
foto('b')
# começar: Pip fica fora, o lobo entra na iniciativa
botao('Começar a batalha'); espera(2500)
for _ in range(100):
    if ev('__G.estado()')['ativo']: break
    espera(100)
confere('batalha começou', ev('__G.estado()')['prep'], False)
confere('Pip fora da batalha', ev("__G.U.some(function(u){return u.name==='Pip'})"), False)
confere('lobo na iniciativa', ev("[].some.call(document.querySelectorAll('#order li[data-u]'),function(l){return __G.U[+l.dataset.u].name==='Lobo'})"), True)
confere('rodada aparece de novo', ev("getComputedStyle(document.querySelector('.rodada')).display!=='none'"), True)
foto('c')
