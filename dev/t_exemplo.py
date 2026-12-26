# Cenário de exemplo: liga um ambiente na Mesa, confere que a página não deu erro e tira as fotos nos 3 tamanhos.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from local import servidor, abrir_mesa
RAIZ = sys.argv[1] if len(sys.argv) > 1 else '.'
FOTOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fotos'); os.makedirs(FOTOS, exist_ok=True)
ok = True
with servidor(RAIZ) as base, sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for w, h, nome in [(1200, 900, 'pc'), (1180, 820, 'ipad'), (390, 844, 'cel')]:
        pg = b.new_page(viewport={'width': w, 'height': h})
        erros = abrir_mesa(pg, base)
        pg.evaluate("document.querySelector('[data-action=imp]').click()")   # todos os sons ficam em Improvisar
        pg.get_by_role('button', name='Chuva fina').last.click()
        pg.wait_for_timeout(700)
        ligado = pg.get_by_role('button', name='Chuva fina').last.get_attribute('aria-pressed')
        pg.screenshot(path=os.path.join(FOTOS, 'exemplo_%s.png' % nome))
        print(nome, 'Chuva fina ligada:', ligado, '| erros:', erros[:3])
        ok = ok and ligado == 'true' and not erros
        pg.close()
    b.close()
print('cenário ok' if ok else 'cenário FALHOU')
sys.exit(0 if ok else 1)
