# Telas da etapa 7 no mapa de teste (para foto.py nos três tamanhos; no teste.py, em 1200x900): a pergunta do círculo,
# a prévia do cone das Mãos Flamejantes e a lista do que testar
exec(open('/tmp/vila/c_base.py').read())
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
try: tam='%dx%d'%(W,Hh)
except NameError: tam='1200x900'
vez('Maga'); espera(2200)
escolhe('Mísseis Mágicos'); espera(600)
confere('a pergunta do círculo aparece', ev('__G.menu()')[:3], ['1º círculo','2º círculo','3º círculo'])
ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){return /2º círculo/.test(b.textContent)})[0];b.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}))})()")
confere('a dica diz o que muda', '4 dardos' in (ev("document.querySelector('#cmd .aj').textContent") or ''), True)
pg.screenshot(path='/tmp/vila/ui/m7_circulo_%s.png'%tam)
confere('o menu cabe na tela', ev("(function(){var r=document.getElementById('cmd').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1})()"), True)
escolhe('◂ Voltar'); escolhe('Mãos Flamejantes','1º círculo')
def tela(x,z):
    return ev("""__G.forca(function(G){var V=G.V,v=new THREE.Vector3(V.WX(%d)+.5,G.H(%d,%d)*V.LV+.4,V.WZ(%d)+.5).project(V.cam),r=V.renderer.domElement.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]})"""%(x,x,z,z))
p=tela(5,4); pg.mouse.move(p[0],p[1]); espera(150); pg.mouse.move(p[0]+2,p[1]+1); espera(300)
confere('a prévia do cone mostra quem está na área', 'na área' in (ev("(function(){var p=document.querySelector('#pede .pv');return p?p.textContent:''})()") or ''), True)
pg.screenshot(path='/tmp/vila/ui/m7_cone_%s.png'%tam)
raiz()
