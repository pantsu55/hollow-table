# Arte do corvo (PixelLab, aprovada para fazer em 16/12/2026): o Corvo do SRD com a folha nova, ao lado de um goblin
exec(open('/tmp/vila/c_base.py').read())
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def G(js): return ev("__G.forca(function(G){%s})"%js)
try: tam='%dx%d'%(W,Hh)
except NameError: tam='1200x900'
c=ev("__G.poeCriatura('cr_raven',6,8,'a')"); print('pôs',c)
confere('o corvo usa a folha de verdade (não o marcador)', G("var u=G.U.filter(function(o){return o.id==='cr_raven'})[0];return !u.F.marcador&&u.F.n.idle"), 4)
G("var g=G.U[5];g.x=g.px=7;g.z=g.pz=8;g.py=G.H(7,8);G.checaVisao()")
espera(1500)
def tela(x,z):
    return ev("""__G.forca(function(G){var V=G.V,v=new THREE.Vector3(V.WX(%d)+.5,G.H(%d,%d)*V.LV+.4,V.WZ(%d)+.5).project(V.cam),r=V.renderer.domElement.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]})"""%(x,x,z,z))
for i in range(3):
    p=tela(6,8); pg.mouse.move(p[0],p[1]); pg.mouse.wheel(0,-120); espera(500)
pg.mouse.move(1150,880); espera(900); pg.screenshot(path='/tmp/vila/ui/corvo_%s.png'%tam)
print('fim')
