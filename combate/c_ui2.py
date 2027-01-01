exec(open('/tmp/vila/c_base.py').read())
vp=pg.viewport_size; tag='%dx%d'%(vp['width'],vp['height'])
def foto(n): pg.screenshot(path='/tmp/vila/ui/%s_%s.png'%(tag,n))
ev('__G.rapido()')
# crítico forçado: a próxima d20 sai 20
vez('Zarek'); espera(900)
z=U('Zarek'); g=[u for u in ['Goblin','Goblin B','Zumbi','Zumbi B','Capitão Rask']]
ev("__G.forca(function(G){var o=G.U.filter(function(u){return u.name==='Goblin'})[0],z=G.U.filter(function(u){return u.name==='Zarek'})[0];o.x=z.x+1;o.z=z.z;o.px=o.x;o.pz=o.z;o.py=G.H(o.x,o.z)})")
ev("(function(){var R=__G.R5,f=R.d20;R.d20=function(v){R.d20=f;var r=f(v);r.v=20;return r}})()")
escolhe('Ação','Atacar','Machado de Batalha'); gb=U('Goblin'); toca(gb['x'],gb['z']); espera(1500); foto('9a_critico'); espera(500); foto('9_critico'); pronto()
fim()
# cura: Pip com Palavra Curativa em alguém ferido
ev("__G.forca(function(G){var v=G.U.filter(function(u){return u.name==='Vesh'})[0];v.hp=9})")
vez('Pip'); espera(900)
if escolhe('Ação bônus','Palavra Curativa'):
    vs=U('Vesh'); toca(vs['x'],vs['z']); espera(1900); foto('10_cura'); pronto()
fim()
# caído: Ilyra com 0 PV na faixa e na ficha
ev("__G.forca(function(G){var v=G.U.filter(function(u){return u.name==='Ilyra'})[0];v.hp=0;G.orderBar()})")
vez('Ilyra'); espera(2500); foto('11_caida'); pronto()
