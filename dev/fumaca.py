# Teste de fumaça do app: abre as páginas servidas localmente nos tamanhos de uso e falha se houver erro de JS.
# Uso, na raiz do repositório:  python3 dev/fumaca.py .   ->  tem que terminar com "fumaça ok".
# Erros de rede (Supabase, Spotify, sites de fora) são ignorados: daqui eles são bloqueados.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from local import servidor, abrir_mesa

RAIZ = sys.argv[1] if len(sys.argv) > 1 else '.'
FOTOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fotos')
os.makedirs(FOTOS, exist_ok=True)
TAM = [(1200, 900, 'pc'), (1180, 820, 'ipad'), (390, 844, 'cel')]
falhas = []


def olha(pg, nome, erros):
    pg.screenshot(path=os.path.join(FOTOS, nome + '.png'))
    print('%-22s erros de JS: %d' % (nome, len(erros)))
    for e in erros[:5]:
        print('    ', e[:220])
    if erros:
        falhas.append(nome)


def ouve(pg):
    erros = []
    pg.on('pageerror', lambda e: erros.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: erros.append('console: ' + m.text) if m.type == 'error' and 'net::ERR' not in m.text and 'Failed to load resource' not in m.text else None)
    return erros


with servidor(RAIZ) as base, sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for w, h, t in TAM:
        pg = b.new_page(viewport={'width': w, 'height': h})
        erros = abrir_mesa(pg, base)
        olha(pg, 'mesa_' + t, erros)
        pg.close()
    for pagina, tamanhos in [('tv.html', [(1920, 1080, 'tv')] + TAM), ('jogar.html', TAM)]:
        for w, h, t in tamanhos:
            pg = b.new_page(viewport={'width': w, 'height': h})
            erros = ouve(pg)
            pg.goto(base + pagina)
            pg.wait_for_timeout(2000)
            olha(pg, pagina.replace('.html', '') + '_' + t, erros)
            pg.close()
    b.close()

print('fumaça ok' if not falhas else 'fumaça FALHOU: ' + ', '.join(falhas))
sys.exit(1 if falhas else 0)
