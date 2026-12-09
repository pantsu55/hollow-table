exec(open('/tmp/vila/c_base.py').read())
vp=pg.viewport_size; tag='%dx%d'%(vp['width'],vp['height'])
def foto(n): pg.screenshot(path='/tmp/vila/ui/b_%s_%s.png'%(tag,n))
def tela(x,z):
    return ev("""__G.forca(function(G){var V=G.V,v=new THREE.Vector3(V.WX(%d)+.5,G.H(%d,%d)*V.LV+.4,V.WZ(%d)+.5).project(V.cam),r=V.renderer.domElement.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]})"""%(x,x,z,z))
vez('Zarek'); espera(1200)
print('menu:', ev('__G.menu()'))
foto('1_menu')
z=U('Zarek'); r=U('Capitão Rask'); g=U('Goblin')
# passar o mouse num inimigo longe: mostra o caminho e a chance
p=tela(g['x'],g['z']); pg.mouse.move(p[0],p[1]); espera(300); foto('2_hover_inimigo')
print('dica:', ev("document.querySelector('#dica').innerText.replace(/\\n+/g,' | ')"))
# chão
p2=tela(z['x']+1,z['z']+2); pg.mouse.move(p2[0],p2[1]); espera(300); foto('3_hover_chao')
print('dica chão:', ev("document.querySelector('#dica').innerText.replace(/\\n+/g,' | ')"))
# clicar no goblin: anda e ataca
pg.mouse.click(p[0],p[1]); espera(2400); foto('4_rolagem')
pronto(); espera(900); foto('5_depois')
print('estado:', ev('__G.estado()'), 'menu:', ev('__G.menu()'))
print('cartão:', ev("document.querySelector('#ultimo').hidden+' | '+document.querySelector('#ultimo').innerText.replace(/\\n+/g,' | ')"))
