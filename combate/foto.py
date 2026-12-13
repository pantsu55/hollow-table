import sys, os, json
from playwright.sync_api import sync_playwright
# uso: python3 foto.py pagina.html saida.png LARGURA ALTURA [acoes.py] [toque]
arq, out, W, Hh = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
acoes = sys.argv[5] if len(sys.argv) > 5 and sys.argv[5] != '-' else ''
toque = len(sys.argv) > 6 and sys.argv[6] == 'toque'
THREE = open('/tmp/vila/three-r128/build/three.min.js', 'rb').read()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
                          args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': W, 'height': Hh}, device_scale_factor=1, has_touch=toque, is_mobile=False)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append('ERR ' + str(e)))
    pg.on('console', lambda m: errs.append(m.type + ' ' + m.text) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, body=THREE, headers={'content-type': 'application/javascript'}))
    pg.route('https://fonts.googleapis.com/**', lambda r: r.abort())
    # a tela de preparação (etapa 5b) só aparece nos cenários c_formacao*; nos outros a batalha começa direto
    if not os.path.basename(acoes).startswith('c_formacao'):
        pg.add_init_script('window.__semPrep = true')
    pg.goto('file://' + arq)
    pg.wait_for_timeout(2500)
    if acoes:
        exec(open(acoes).read())
    pg.screenshot(path=out)
    print('\n'.join(errs[:12]) or 'sem erros')
    b.close()
