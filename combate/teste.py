import sys, os, time
from playwright.sync_api import sync_playwright
arq = sys.argv[1]; out = sys.argv[2]
acoes = sys.argv[3] if len(sys.argv) > 3 else ''
THREE = open('/tmp/vila/three-r128/build/three.min.js','rb').read()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=(os.path.exists('/opt/pw-browsers/chromium-1243/chrome-linux64/chrome') and '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' or None),
                          args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1200, 'height': 900})
    errs = []
    pg.on('pageerror', lambda e: errs.append('ERR ' + str(e)))
    pg.on('console', lambda m: errs.append(m.type + ' ' + m.text) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(status=200, body=THREE, headers={'content-type': 'application/javascript'}))
    pg.route('https://fonts.googleapis.com/**', lambda r: r.abort())
    # a tela de preparação (etapa 5b) só aparece nos cenários c_formacao* ou com 'formacao' no nome (c_mapa_<id>_formacao*); nos outros a batalha começa direto
    if 'formacao' not in os.path.basename(acoes):
        pg.add_init_script('window.__semPrep = true')
    # mapas (tela inicial): c_mapa_<id>*.py abre o mapa <id>; c_inicio*.py mostra a tela de escolha; os outros abrem a vila
    _nm = os.path.basename(acoes)
    if _nm.startswith('c_mapa_'):
        pg.add_init_script('window.__mapa = %r' % _nm[7:].split('.')[0].split('_')[0])
    elif not _nm.startswith('c_inicio'):
        pg.add_init_script("window.__mapa = 'vila'")
    pg.goto('file://' + arq)
    pg.wait_for_timeout(2500)
    if acoes:
        exec(open(acoes).read())
    pg.locator('#stage').screenshot(path=out)
    print('\n'.join(errs[:12]) or 'sem erros')
    b.close()
