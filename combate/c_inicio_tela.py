# Tela inicial (escolha do mapa): aparece sem __mapa; escolher abre o mapa; Recomeçar volta ao mesmo mapa; Trocar de mapa volta à tela
import json
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
ev=pg.evaluate
confere('a tela aparece com os mapas', ev("[].map.call(document.querySelectorAll('#inicio [data-m]'),function(b){return b.dataset.m})"), ['vila','etapa6','etapa7','etapa7f','etapa7g','etapa8a','etapa8b','etapa8c','etapa8d','etapa8e','etapa8f','etapa8g','etapa8h','etapa8i','etapa8j','etapa8k','etapa8l','etapa8m','etapa8n','etapa8o','etapa9a','etapa9b','etapa9c','etapa9d','etapa9e','etapa9f','etapa9g','etapa9h','etapa9i','etapa10a','etapa10b','etapa10c','etapa10d','etapa10e','etapa10f','etapa10g','etapa11a','etapa11b','etapa11c','etapa12a','etapa12b','etapa12c','etapa12d','etapa13a','etapa14a','etapa15a','etapa15b','etapa16a','etapa17a','etapa17b','etapa17c','etapa17d','etapa17e','etapa17f','etapa17g','etapa17h','etapa17i','etapa17j','etapa17k','etapa17l', 'etapa17m'])
confere('o jogo ainda não começou', ev("!!window.__G"), False)
# a lista cresce a cada etapa: cada botão tem que caber o próprio texto (a lista rola), sem um cobrir o outro
def lista():
    return ev("""(function(){var L=[].slice.call(document.querySelectorAll('#inicio [data-m]')),q=L.map(function(b){return b.getBoundingClientRect()}),p=document.querySelector('#inicio .opcoes');
     p.scrollTop=1e6;var u=L[L.length-1].getBoundingClientRect(),v=p.getBoundingClientRect(),r=[L.filter(function(b){return b.scrollHeight>b.clientHeight+1}).length,q.filter(function(b,i){return i&&b.top<q[i-1].bottom}).length,u.bottom<=v.bottom+1&&v.bottom<=innerHeight];p.scrollTop=0;return r})()""")
for w,h in ((1200,900),(1180,820),(390,844)):
    pg.set_viewport_size({'width':w,'height':h}); pg.wait_for_timeout(300)
    confere('%dx%d: nenhum texto vaza do botão, nenhum botão cobre outro, e dá para rolar até o último mapa'%(w,h), lista(), [0,0,True])
    pg.screenshot(path='/tmp/vila/ui/inicio_%d.png'%w)
pg.set_viewport_size({'width':1200,'height':900}); pg.wait_for_timeout(300)
pg.locator('#stage').screenshot(path='/tmp/vila/ui/inicio.png')
pg.click('#inicio [data-m=etapa6]'); pg.wait_for_timeout(2500)
confere('escolher abre o mapa de teste', ev("!!window.__G&&!document.getElementById('inicio')"), True)
confere('o elenco do mapa', ev("__G.U.map(function(u){return u.name})"), ['Maga','Clérigo','Guerreiro','Goblin com tocha','Goblin B','Zumbi','Goblin arqueiro'])
ev("window.__recomeca()"); pg.wait_for_timeout(3500)
confere('Recomeçar volta ao mesmo mapa, sem a tela', ev("!!window.__G&&!document.getElementById('inicio')&&__G.U[0].name"), 'Maga')
ev("document.getElementById('bMapa').click()"); pg.wait_for_timeout(2500)
confere('Trocar de mapa volta à tela', ev("!!document.getElementById('inicio')"), True)
pg.click('#inicio [data-m=vila]'); pg.wait_for_timeout(2500)
confere('a vila continua igual', ev("__G.U.map(function(u){return u.name}).slice(0,3)"), ['Zarek','Vesh','Ilyra'])
