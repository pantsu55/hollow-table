# Etapa 17, 3º mapa de talentos: os menus da metamagia, do Cozinheiro e do Envenenador nas telas
exec(open('/tmp/vila/c_etapa9_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
def dentro(sel): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.top<innerHeight})})()"%json.dumps(sel))
ev("__G.rapido()")
for q,it,nome in (('Arcana','Magia Sutil','arcana'),('Cozinheira','Comer um petisco','cozinheira'),('Envenenadora','Envenenar: rapieira','envenenadora'),('Marcial','Derrubar','marcial')):
    vez(q); G("G.menu()"); espera(500); foto('e17e_'+nome); confere(q+': o menu cabe na largura', dentro('#menu button'), True)
print('fotos feitas', TAM)
