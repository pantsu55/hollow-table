"""Fotos de todas as telas com o banco falso. Uso: python3 dev/telas.py <raiz> <pasta-das-fotos> [filtro]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from local import servidor
RAIZ = sys.argv[1]; OUT = sys.argv[2]; FIL = sys.argv[3] if len(sys.argv) > 3 else ''
os.makedirs(OUT, exist_ok=True)
AQUI = os.path.dirname(os.path.abspath(__file__))
FALSO = open(AQUI + '/falso-dados.js').read() + open(AQUI + '/falso.js').read()
erros = []
def nova(b, w, h, toque=False):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=toque, service_workers='block')
    c.add_init_script(FALSO + ";try{sessionStorage.setItem('cdm-lobby','1')}catch(e){}")
    p = c.new_page()
    p.on('pageerror', lambda e: erros.append(str(e)[:300]))
    p.on('console', lambda m: erros.append('console: ' + m.text[:300]) if m.type == 'error' and 'net::ERR' not in m.text and 'Failed to load' not in m.text else None)
    return c, p
def clica(p, sel):
    p.evaluate("s=>{const e=document.querySelector(s); if(!e) throw new Error('não achei '+s); e.click()}", sel)
def mestre(b, base, t, w, h):
    c, p = nova(b, w, h)
    s = lambda n: (p.wait_for_timeout(500), p.screenshot(path=f'{OUT}/{t}_{n}.png'))
    p.goto(base + 'index.html'); p.wait_for_timeout(1800); s('narrar')
    clica(p, '[data-action=beatGo]'); s('narrar_clima'); clica(p, '.bn-x'); p.wait_for_timeout(700); s('narrar_2'); clica(p, '.bn-x'); p.wait_for_timeout(700)
    p.evaluate("document.querySelectorAll('.rc-foe')[1].open = true"); s('narrar_luta')
    clica(p, '.imp-b')
    for k in ['snd', 'img', 'adv', 'dado']:
        if k != 'snd': clica(p, f'.imp .tabs2 [data-id={k}]')
        s('improvisar_' + k)
    clica(p, '.imp-h .icon-btn')
    clica(p, '[data-action=mode][data-mode=jogo]'); p.wait_for_timeout(1500); s('mapa')
    clica(p, '[data-action=mode][data-mode=prep]'); s('prep')
    for k in ['img', 'adv', 'cena']: clica(p, f'.estante .tabs2 [data-id={k}]'); s('prep_' + k)
    clica(p, '.estante .tabs2 [data-id=adv]'); clica(p, '.sh-r [data-action=sheet]'); s('prep_ficha'); clica(p, 'header [data-action=sheetX]')
    for m in ['lib', 'online', 'ajustes']:
        clica(p, '[data-action=menu]')
        if m == 'lib': s('menu')
        clica(p, f'[data-action=mode][data-mode={m}]'); s(m)
    clica(p, '[data-action=menu]'); clica(p, '[data-action=advOpen]'); s('aventuras')
    c.close()
def jogador(b, base, t, w, h):
    c, p = nova(b, w, h)
    s = lambda n, f=False: (p.wait_for_timeout(500), p.screenshot(path=f'{OUT}/{t}_{n}.png', full_page=f))
    p.goto(base + 'jogar.html'); p.wait_for_timeout(1000); s('j_mesas')
    clica(p, '[data-camp]'); p.wait_for_timeout(900); s('j_ficha'); s('j_ficha_toda', True)
    for k in ['mochila', 'memoria', 'jogo', 'notas', 'dados']:
        clica(p, f'[data-tab={k}]'); p.wait_for_timeout(900 if k == 'jogo' else 500); s('j_' + k)
    clica(p, '[data-die="20"]'); s('j_dados_r')
    if p.query_selector('[data-a=lobby]'):
        clica(p, '[data-a=lobby]'); p.wait_for_timeout(300); p.evaluate("document.querySelectorAll('[data-camp]')[1].click()"); clica(p, '[data-tab=ficha]') if p.query_selector('[data-tab=ficha]') else None; p.wait_for_timeout(900); s('j_ficha5e'); s('j_ficha5e_toda', True)
    c.close()
def tv(b, base, w=1920, h=1080):
    c, p = nova(b, w, h)
    s = lambda n: (p.wait_for_timeout(1300), p.screenshot(path=f'{OUT}/tv_{n}.png'))
    p.goto(base + 'tv.html'); p.wait_for_timeout(800); s('entrada')
    m = c.new_page(); m.set_viewport_size({'width': 1180, 'height': 820}); m.goto(base + 'index.html'); m.wait_for_timeout(1500)
    p.click('#start-btn'); p.wait_for_timeout(1500); clica(m, '[data-action=mode][data-mode=jogo]'); m.wait_for_timeout(2500); s('mapa')
    clica(m, '[data-action=tvOpen]'); m.wait_for_timeout(400); m.screenshot(path=f'{OUT}/ipad_tvdlg.png')
    clica(m, '[data-action=tvView][data-id=idle]'); s('descanso')
    clica(m, '[data-action=tvView][data-id=auto]'); clica(m, '[data-action=tvClose]'); clica(m, '[data-action=mode][data-mode=mesa]'); clica(m, '[data-action=reveal]'); m.wait_for_timeout(2500); s('imagem'); m.screenshot(path=f'{OUT}/ipad_mesa_revelada.png')
    c.close()
with servidor(RAIZ) as base, sync_playwright() as pw:
    b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for t, w, h in [('ipad', 1180, 820), ('pc', 1600, 900), ('cel', 390, 844)]:
        if not FIL or FIL in ('m', 'm' + t): mestre(b, base, t, w, h)
        if not FIL or FIL in ('j', 'j' + t): jogador(b, base, t, w, h)
    if not FIL or FIL == 'tv': tv(b, base)
    b.close()
print('erros:', len(erros)); [print('  ', e) for e in list(dict.fromkeys(erros))[:12]]
