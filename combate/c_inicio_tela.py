# Tela inicial (escolha do mapa): aparece sem __mapa; escolher abre o mapa; Recomeçar volta ao mesmo mapa; Trocar de mapa volta à tela
import json
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
ev=pg.evaluate
confere('a tela aparece com os mapas', ev("[].map.call(document.querySelectorAll('#inicio [data-m]'),function(b){return b.dataset.m})"), ['vila','etapa6','etapa7','etapa7f','etapa7g','etapa8a','etapa8b','etapa8c','etapa8d','etapa8e','etapa8f','etapa8g','etapa8h'])
confere('o jogo ainda não começou', ev("!!window.__G"), False)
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
