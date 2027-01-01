"""A TV não pode parar o som com o Mestre parado, só quando ele sai. Roda em tempo real (uns 4 min):
python3 dev/t_tv_presenca.py <raiz>"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from local import servidor

AQUI = os.path.dirname(os.path.abspath(__file__))
FALSO = open(AQUI + '/falso-dados.js').read() + open(AQUI + '/falso.js').read() + ";try{sessionStorage.setItem('cdm-lobby','1')}catch(e){}"
# anota o que passa pelo canal, visto de uma terceira página
ESCUTA = "window.__l=[];new BroadcastChannel('falso-canal').onmessage=e=>{const m=JSON.parse(e.data).payload.payload;window.__l.push({t:m.t,need:!!m.need,amb:m.dg?m.dg.ambOn:null,h:Date.now()})};0"
falhas = []; n = 0


def ok(c, t):
    global n; n += 1
    if not c: falhas.append(t); print('FALHOU', t)


with servidor(sys.argv[1]) as base, sync_playwright() as pw:
    b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    c = b.new_context(viewport={'width': 1180, 'height': 820}, service_workers='block'); c.add_init_script(FALSO)
    erros = []
    ear = c.new_page(); ear.goto(base + 'dev/GUIA.md'); ear.evaluate(ESCUTA)
    tv = c.new_page(); tv.on('pageerror', lambda e: erros.append(str(e)[:300])); tv.goto(base + 'tv.html'); tv.wait_for_timeout(800)
    gm = c.new_page(); gm.on('pageerror', lambda e: erros.append(str(e)[:300])); gm.goto(base + 'index.html'); gm.wait_for_timeout(1500)
    tv.click('#g-start button'); tv.wait_for_timeout(2000)
    log = lambda: ear.evaluate('window.__l')
    ok(any(m['t'] == 'tv' for m in log()) and any(m['t'] == 'sync' for m in log()), 'Mestre e TV se encontram')

    ear.evaluate('window.__l=[]'); gm.wait_for_timeout(150000)   # 2,5 min sem tocar em nada
    l = log()
    sem = [m for m in l if m['t'] == 'tv' and m['need']]
    ok(not sem, 'com o Mestre parado a TV não perde o Mestre (%d vezes)' % len(sem))
    ok('Ligada ao app' in tv.inner_text('#status-t'), 'TV segue ligada: ' + tv.inner_text('#status-t'))

    gm.close(); ear.evaluate('window.__l=[]'); tv.wait_for_timeout(110000)
    ok(any(m['t'] == 'tv' and m['need'] for m in log()), 'sem o Mestre, a TV percebe a ausência')
    ok(not erros, 'sem erro de JS: ' + str(erros[:3]))
    b.close()

print('tv ok (%d)' % n if not falhas else 'tv FALHOU %d de %d' % (len(falhas), n))
sys.exit(1 if falhas else 0)
