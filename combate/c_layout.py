exec(open('/tmp/vila/c_base.py').read())
ev("document.querySelector('#bRap').click()")
for (w,h,nome) in [(1180,820,'ipad_h'),(820,1180,'ipad_v'),(390,844,'fone')]:
    pg.set_viewport_size({'width':w,'height':h}); espera(600)
    vez('Senna'); espera(900)
    escolhe('Ação','Atacar','Arco Longo')
    r=U('Capitão Rask'); ev('__G.toca(%d,%d)'%(r['x'],r['z']))
    for _ in range(60):
        if ev("!document.querySelector('#dado').hidden"): break
        espera(50)
    espera(900)
    pg.locator('#stage').screenshot(path='/tmp/vila/lay_%s_dado.png'%nome)
    pronto(); raiz()
    pg.locator('#stage').screenshot(path='/tmp/vila/lay_%s_menu.png'%nome)
    fim()
