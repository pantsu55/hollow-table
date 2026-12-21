"""Ajuda para os testes do app: serve a pasta do repositório e abre o app do Mestre no modo local
(sem login), na aventura de exemplo "Os Sinos de Sinoeira", que tem sons sintetizados.

Uso num cenário:
    from local import servidor, abrir_mesa
    with servidor('.') as base:
        with sync_playwright() as p:
            b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1180, 'height': 820})
            erros = abrir_mesa(pg, base)   # já está na Mesa; erros = lista de erros de JS
"""
import contextlib, subprocess, sys, time, socket


@contextlib.contextmanager
def servidor(raiz):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); porta = s.getsockname()[1]; s.close()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(porta), '--bind', '127.0.0.1'], cwd=raiz,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        yield 'http://127.0.0.1:%d/' % porta
    finally:
        srv.terminate()


def abrir_mesa(pg, base, pagina='index.html'):
    erros = []
    pg.on('pageerror', lambda e: erros.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: erros.append('console: ' + m.text) if m.type == 'error' and 'net::ERR' not in m.text and 'Failed to load resource' not in m.text else None)
    pg.goto(base + pagina)
    pg.wait_for_timeout(1000)
    pg.get_by_text('Continuar sem entrar').click()
    pg.wait_for_timeout(800)
    pg.get_by_text('Continuar em ', exact=False).first.click()
    pg.wait_for_timeout(600)
    pg.get_by_role('radio', name='Narrar', exact=True).first.click()   # modos: Preparar, Narrar, Mapa (role radio)
    pg.wait_for_timeout(800)
    return erros
