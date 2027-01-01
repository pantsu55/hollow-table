exec(open('/tmp/vila/c_base.py').read())
espera(500)
def sob(x,y):
    return ev("""__G.forca(function(G){var V=G.V,r=V.renderer.domElement.getBoundingClientRect(),n=new THREE.Vector2((%f-r.left)/r.width*2-1,-((%f-r.top)/r.height*2-1)),ray=new THREE.Raycaster();ray.setFromCamera(n,V.cam);var h=ray.intersectObjects(V.terrain,false)[0];return h?[+h.point.x.toFixed(2),+h.point.z.toFixed(2),V.C.PX]:null})"""%(x,y))
x,y=900,300
print('antes', sob(x,y))
pg.mouse.move(x,y); pg.mouse.wheel(0,-120); espera(700)
print('depois zoom+', sob(x,y))
pg.mouse.wheel(0,120); espera(700)
print('depois zoom-', sob(x,y))
# arrastar e soltar rápido: inércia
pg.mouse.move(600,500); pg.mouse.down(); 
for i in range(6): pg.mouse.move(600+i*30,500); espera(16)
pg.mouse.up(); t0=ev('[__G.target.tx,__G.target.tz]'); espera(600); t1=ev('[__G.target.tx,__G.target.tz]')
print('inércia: alvo andou depois de soltar', t0, '->', t1)
