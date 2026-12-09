exec(open('/tmp/vila/c_base.py').read())
vp=pg.viewport_size; tag='%dx%d'%(vp['width'],vp['height'])
def foto(n): pg.screenshot(path='/tmp/vila/ui/b_%s_%s.png'%(tag,n))
def tela(x,z):
    return ev("""__G.forca(function(G){var V=G.V,v=new THREE.Vector3(V.WX(%d)+.5,G.H(%d,%d)*V.LV+.4,V.WZ(%d)+.5).project(V.cam),r=V.renderer.domElement.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]})"""%(x,x,z,z))
def livre(p): return ev("(function(){var e=document.elementFromPoint(%f,%f);return e&&e.tagName})()"%(p[0],p[1]))
vez('Senna'); espera(1300)
alvo=None
for n in ['Goblin','Goblin B','Zumbi','Zumbi B','Capitão Rask']:
    u=U(n)
    if not u or u.get('morto'): continue
    p=tela(u['x'],u['z']); print(n, [round(v) for v in p], livre(p))
    if livre(p)=='CANVAS' and 300<p[0]<1380 and 120<p[1]<760: alvo=(n,p); break
print('alvo', alvo)
n,p=alvo
pg.mouse.move(p[0],p[1]-10); espera(300)
print('dica:', ev("document.querySelector('#dica').innerText.replace(/\\n+/g,' | ')"))
foto('6b_hover')
pg.mouse.click(p[0],p[1]-10)
for i,ms in enumerate([500,200,250,300,900]):
    espera(ms); foto('7_rola%d'%i)
pronto(); espera(600); foto('8_fim')
