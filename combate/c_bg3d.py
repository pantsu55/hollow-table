exec(open('/tmp/vila/c_base.py').read())
vp=pg.viewport_size; tag='%dx%d'%(vp['width'],vp['height'])
vez('Zarek'); espera(1300)
for m in ['esq-baixo','dir-meio','lado','esq-cima']:
    ev("__G.forca(function(G){G.menuModo('%s')})"%m); espera(900); pg.screenshot(path='/tmp/vila/ui/d_%s_%s.png'%(tag,m))
