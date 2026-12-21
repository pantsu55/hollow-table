import sys; sys.argv=['x','.','/tmp/v1','nada']
exec(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/telas.py').read().split("with servidor(RAIZ)")[0])
with servidor('.') as base, sync_playwright() as pw:
    b=pw.chromium.launch()
    for t,w,h in [('cel',390,844),('ipad',1180,820)]:
        c,p=nova(b,w,h); p.goto(base+'jogar.html'); p.wait_for_timeout(900)
        for nome,arq in [('Sinos','dh'),('Cripta','5e')]:
            p.evaluate("n=>[...document.querySelectorAll('[data-camp]')].find(x=>x.textContent.includes(n)).click()",nome); p.wait_for_timeout(300); clica(p,'[data-tab=ficha]'); p.wait_for_timeout(900)
            clica(p,'[data-shed="1"]'); p.wait_for_timeout(300); p.screenshot(path=f'/tmp/v1/{t}_edit_{arq}.png')
            clica(p,'[data-crt]'); p.wait_for_timeout(1200); p.screenshot(path=f'/tmp/v1/{t}_cr_{arq}.png')
            p.evaluate("document.querySelectorAll('.cr-ov').forEach(x=>x.remove())")
            clica(p,'[data-a=lobby]'); p.wait_for_timeout(300)
        c.close()
    print(erros)
