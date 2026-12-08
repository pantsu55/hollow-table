"""Confere o app: o tactics.js, rodando num navegador de verdade, tem que desenhar
exatamente o mesmo que montar.py, pixel a pixel, em milhares de combinações
(corpo, raça, pele, cabelo, penteado, elmo ou chapéu, arma, animação, direção, quadro).

python3 conferir_app.py      -> imprime quantas combinações deram diferente (tem que ser 0)
"""
import base64
import functools
import http.server
import os
import random
import chapeus
import tempfile
import threading
import numpy as np
import cores
from caminhos import SPR
import folha as sp
import montar
from revisao import tactics_com_penteados, PENTS_TODOS, ROUPAS_TODOS

CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
PAGINA = '''<!doctype html><meta charset="utf-8"><body><script src="/tactics.js?x=1"></script>
<script>
window.renderAll = async function(cfgs){
  await HTTac.load();
  const cv=document.createElement('canvas'); cv.width=64; cv.height=64;
  const out=[];
  for (const it of cfgs){ HTTac.drawIndex(cv,it.c,it.a,it.d,it.k); }   // pede as imagens
  await new Promise(r=>setTimeout(r,1500));
  for (const it of cfgs){
    HTTac.drawIndex(cv,it.c,it.a,it.d,it.k);
    const d=cv.getContext('2d').getImageData(0,0,64,64).data;
    out.push(btoa(String.fromCharCode.apply(null,d)));
  }
  return out;
};
</script>'''


def configs(seed=7):
    random.seed(seed)
    PE = ['clara', 'verde', 'azulada', 'escura', 'palida']
    CA = ['castanho', 'azul', 'branco', 'loiro', 'preto']
    AR = ['nenhuma', 'nenhuma', 'espada', 'arco', 'cajado', 'machado', 'pistola']
    out = []
    for st in ('guerreira', 'guerreiro'):
        PT = [p[0] for p in PENTS_TODOS[st]]
        RO = [p[0] for p in ROUPAS_TODOS[st]]
        TE = [''] * 4 + list(cores.TECIDOS)
        CH = ['', ''] + chapeus.lista(st)
        for r in ('humano', 'elfo', 'meio-elfo', 'orc', 'meio-orc', 'tiefling'):
            for el in (False, True):
                for a in sp.A:
                    for d in sp.D:
                        for k in range(sp.nfr(a, d)):
                            if a == 'Shoot':
                                continue
                            c = {'set': st, 'raca': r, 'elmo': el, 'pele': random.choice(PE), 'cabelo': random.choice(CA),
                                 'arma': random.choice(AR), 'pent': random.choice(PT), 'roupa': random.choice(RO), 'tecido': random.choice(TE), 'nu': random.random() < 0.15,
                                 'chapeu': '' if el else random.choice(CH)}
                            out.append({'c': c, 'a': a, 'd': d, 'k': k})
    return out


def _servir(pasta):
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=pasta)
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def renderizar_no_app(cfgs):
    from playwright.sync_api import sync_playwright
    pasta = tempfile.mkdtemp(prefix='htapp_')
    open(os.path.join(pasta, 'tactics.js'), 'w').write(tactics_com_penteados())
    open(os.path.join(pasta, 'zz_check.html'), 'w').write(PAGINA)
    os.makedirs(os.path.join(pasta, 'sprites'))
    os.symlink(SPR.rstrip('/'), os.path.join(pasta, 'sprites', 'tactics'))
    srv = _servir(pasta)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME)
            pg = b.new_page()
            pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/zz_check.html')
            pg.wait_for_timeout(500)
            res = []
            for i in range(0, len(cfgs), 600):
                res += pg.evaluate('c=>renderAll(c)', cfgs[i:i + 600])
            b.close()
    finally:
        srv.shutdown()
    return [np.frombuffer(base64.b64decode(s), np.uint8).reshape(64, 64, 4) for s in res]


def conferir(cfgs=None):
    cfgs = cfgs or configs()
    js = renderizar_no_app(cfgs)
    bad = []
    for it, a in zip(cfgs, js):
        py = montar.frame(it['c'], it['a'], it['d'], it['k'])
        m1 = a[..., 3] > 0
        m2 = py[..., 3] > 0
        if not ((m1 == m2).all() and (a[m1][:, :3] == py[m2][:, :3]).all()):
            bad.append((it, int((m1 != m2).sum())))
    return len(cfgs), bad


if __name__ == '__main__':
    n, bad = conferir()
    print(f'app x montagem: {len(bad)} diferentes de {n}')
    for b in bad[:5]:
        print('  ', b)
