"""Conferência completa das miniaturas. Rodar antes de publicar qualquer mudança:

    python3 conferir.py            (tudo, ~1 min)
    python3 conferir.py rapido     (sem o navegador e sem refazer os gerados)

Cada item sai como OK, FALHA (tem que ser corrigido antes de publicar) ou ATENÇÃO
(defeito conhecido, ainda não corrigido). O comando termina com erro se houver FALHA.
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import numpy as np
from PIL import Image
from scipy.ndimage import label, binary_dilation
from caminhos import SPR, AQUI, dados
import folha as sp
import montar
import cores
from boneco import CORPO
from util import furos

RES = []


def item(estado, titulo, detalhe=''):
    RES.append((estado, titulo, detalhe))
    print(f'[{estado}] {titulo}' + (f'\n        {detalhe}' if detalhe else ''), flush=True)


def penteados(st):
    return [p for p, _ in __import__('revisao').PENTS_TODOS[st]]


def em_pecas(st):
    return os.path.exists(dados(st, 'plano.json'))


# ---------------- arquivos e manifesto ----------------

def conferir_arquivos():
    problemas = []
    tam = None
    for st in sp.MAN['sets']:
        sd = sp.MAN['sets'][st]
        files = sorted(f[:-4] for f in os.listdir(SPR + st) if f.endswith('.png'))
        outros = sorted(f for f in os.listdir(SPR + st) if not f.endswith('.png'))
        if outros:
            problemas.append(f'{st}: arquivos que não são PNG: {outros}')
        for f in files:
            if not re.fullmatch(r'[a-z0-9_]+', f):
                problemas.append(f'{st}/{f}.png: nome inválido')
            h = hashlib.md5(open(f'{SPR}{st}/{f}.png', 'rb').read()).hexdigest()[:10]
            if sd['hash'].get(f) != h:
                problemas.append(f'{st}/{f}.png: hash do manifesto desatualizado')
            a = np.array(Image.open(f'{SPR}{st}/{f}.png').convert('RGBA'))
            tam = tam or a.shape
            if a.shape != tam:
                problemas.append(f'{st}/{f}.png: tamanho {a.shape[:2]} diferente de {tam[:2]}')
            if ((a[..., 3] > 0) & (a[..., 3] < 255)).any():
                problemas.append(f'{st}/{f}.png: tem pixel meio transparente')
        if sorted(sd['layers']) != files:
            problemas.append(f'{st}: lista de camadas do manifesto não bate com os arquivos')
        for l in sd['layers']:
            if cores.tipo(l) != sd.get('tinge', {}).get(l):
                problemas.append(f'{st}/{l}: troca de cor do manifesto desatualizada')
    # mapas de cor e quadros de clarão: o manifesto tem que ser exatamente o que rehash() geraria
    for st in sp.MAN['sets']:
        sd = sp.MAN['sets'][st]
        clar = {l: c for l in sd['tinge'] for c in [cores.clarao(st, l)] if c}
        if clar != sd.get('clarao'):
            problemas.append(f'{st}: quadros de clarão do manifesto desatualizados')
        if cores.mapas(st, sd['tinge'], clar) != sp.MAN.get('cores', {}).get(st):
            problemas.append(f'{st}: mapas de cor do manifesto desatualizados')
    if problemas:
        item('FALHA', 'Arquivos e manifesto', '; '.join(problemas[:8]) + (' ...' if len(problemas) > 8 else ''))
    else:
        item('OK', 'Arquivos e manifesto', 'nomes, tamanhos, hashes, troca de cor e mapas de cor batem')


# ---------------- gerados: refazer do zero e comparar ----------------

def conferir_gerados():
    tmp = tempfile.mkdtemp(prefix='htger_')
    dst = os.path.join(tmp, 'tactics')
    shutil.copytree(SPR.rstrip('/'), dst)
    env = dict(os.environ, HT_SPRITES=dst)
    for st in sp.MAN['sets']:
        if not em_pecas(st):
            continue
        for cmd in (['boneco.py', st], ['penteado.py', st]):
            r = subprocess.run([sys.executable, os.path.join(AQUI, cmd[0])] + cmd[1:], env=env, cwd=AQUI,
                               capture_output=True, text=True)
            if r.returncode:
                item('FALHA', 'Refazer os gerados', f'{cmd}: {r.stderr.strip()[-300:]}')
                return
    dif = []
    for st in sp.MAN['sets']:
        for f in sorted(os.listdir(SPR + st)):
            a = np.array(Image.open(f'{SPR}{st}/{f}').convert('RGBA'))
            b = np.array(Image.open(f'{dst}/{st}/{f}').convert('RGBA'))
            if a.shape != b.shape or not np.array_equal(a, b):
                dif.append(f'{st}/{f}')
        novos = set(os.listdir(f'{dst}/{st}')) - set(os.listdir(SPR + st))
        dif += [f'{st}/{f} (novo)' for f in sorted(novos)]
    shutil.rmtree(tmp, ignore_errors=True)
    if dif:
        item('FALHA', 'Arquivos gerados batem com as fontes',
             'refazendo do zero mudaria: ' + ', '.join(dif[:8]) + ' (alguém mexeu no arquivo gerado ou esqueceu de rodar o passo)')
    else:
        item('OK', 'Arquivos gerados batem com as fontes', 'refazendo do zero dá exatamente os mesmos arquivos')


# ---------------- app x montagem ----------------

def conferir_navegador():
    import conferir_app
    n, bad = conferir_app.conferir()
    if bad:
        item('FALHA', 'App desenha igual à montagem', f'{len(bad)} de {n} combinações diferentes, ex.: {bad[0][0]}')
    else:
        item('OK', 'App desenha igual à montagem', f'{n} combinações, todas iguais pixel a pixel')


# ---------------- peças: folha inteira montada de uma vez ----------------

def folha_montada(c):
    """todas as camadas da combinação, na folha inteira (todos os quadros de uma vez)"""
    c = montar.cfgn(c)
    out = None
    for l in montar.layers(c):
        g = montar.folha_da_camada(c, l)
        if g is None:
            continue
        if out is None:
            out = np.zeros_like(g)
        m = g[..., 3] > 0
        out[m] = g[m]
    return out


def quadros(d):
    """índices dos quadros de uma direção (DL ou UL), sem o clarão do dano"""
    return [(a, k, sp.idx(a, d, k)) for a, n in sp.ANIMS for k in range(n) if not (a == 'Hurt' and k == 0)]


def cel(g, i):
    return g[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64]


def conferir_pecas():
    soltos, furos = [], []
    for st in sp.MAN['sets']:
        for pent in penteados(st):
            for elmo in (False, True):
                for raca in ('humano', 'elfo', 'orc', 'tiefling'):
                    for arma in ('nenhuma', 'espada', 'arco', 'cajado'):
                        c = dict(set=st, pent=pent, elmo=elmo, raca=raca, arma=arma)
                        G = folha_montada(c)
                        longe = arma in montar.RANGED   # arma de longe: o ataque é o tiro
                        for d in ('DL', 'UL'):
                            for a, k, i in quadros(d):
                                if a == ('Attack' if longe else 'Shoot'):
                                    continue
                                al = cel(G, i)[..., 3] > 0
                                lab, n = label(al, np.ones((3, 3)))
                                if n > 1:
                                    sz = np.bincount(lab.ravel())[1:]
                                    for j in np.nonzero(sz <= 3)[0]:
                                        soltos.append((st, pent or 'padrão', 'elmo' if elmo else '', raca, arma, a, d, k, int(sz[j])))
                                h = ~al
                                h[1:-1, 1:-1] &= al[:-2, 1:-1] & al[2:, 1:-1] & al[1:-1, :-2] & al[1:-1, 2:]
                                h[0, :] = h[-1, :] = h[:, 0] = h[:, -1] = False
                                if h.any():
                                    furos.append((st, pent or 'padrão', 'elmo' if elmo else '', raca, arma, a, d, k, int(h.sum())))
    for nome, lst, expl in (('Pedaços soltos (até 3 pixels longe do resto)', soltos, 'pedaço'),
                            ('Furos de 1 pixel no meio do boneco', furos, 'furo')):
        if lst:
            uniq = sorted({x[5:8] for x in lst})
            item('ATENÇÃO', nome, f'{len(lst)} casos em {len(uniq)} quadros; ex.: ' +
                 '; '.join(' '.join(str(v) for v in x if v != '') for x in lst[:4]))
        else:
            item('OK', nome, 'nenhum, em todas as combinações de penteado, elmo, raça e arma')


# ---------------- cabeça: caminho e acessórios ----------------

def plano(st):
    js = json.load(open(dados(st, 'plano.json')))
    return {(d, a, k): e for d in js for a in js[d] for k, e in enumerate(js[d][a])}


def conferir_caminho():
    for st in sp.MAN['sets']:
        if not em_pecas(st):
            item('ATENÇÃO', f'Caminho da cabeça ({st})', 'ainda não está em peças')
            continue
        P = plano(st)
        import animacoes
        ok = animacoes.saltos_ok(st)
        pulos = []
        for d in ('DL', 'UL'):
            for a, n in sp.ANIMS:
                loop = sp.MAN['anims'][f'{a}_{d}'][2] == 'loop'
                pares = [(k - 1, k) for k in range(1, n)] + ([(n - 1, 0)] if loop and n > 1 else [])
                for p, k in pares:
                    e0, e1 = P[(d, a, p)], P[(d, a, k)]
                    if e0['especial'] or e1['especial']:
                        continue
                    dy, dx = e1['dy'] - e0['dy'], e1['dx'] - e0['dx']
                    if max(abs(dy), abs(dx)) > 1 and f'{a} {d} {p}-{k}' not in ok:
                        pulos.append(f'{a} {d} {p}→{k} ({dy:+d},{dx:+d})')
        if pulos:
            item('ATENÇÃO', f'Caminho da cabeça sem pulos ({st})', f'{len(pulos)} pulos de 2+ px: ' + ', '.join(pulos[:8]))
        else:
            item('OK', f'Caminho da cabeça sem pulos ({st})', f'no máximo 1 px por quadro, inclusive na volta dos laços ({len(ok)} pulos conferidos: movimento do corpo todo)')


def conferir_acessorios():
    for st in sp.MAN['sets']:
        if not em_pecas(st):
            continue
        P = plano(st)
        fora = []
        for lay in ('orelha_elfo', 'orelha_orc', 'chifres', 'presas', 'elmo', 'orelha_elfo_elmo', 'orelha_orc_elmo', 'chifres_elmo'):
            g = sp.grid(st, lay)
            if g is None:
                continue
            for d in ('DL', 'UL'):
                rel = {}
                for a, k, i in quadros(d):
                    e = P[(d, a, k)]
                    if e['especial']:
                        continue
                    m = cel(g, i)[..., 3] > 0
                    if not m.any():
                        continue
                    ys, xs = np.nonzero(m)
                    rel[(a, k)] = (int(ys.min() - e['dy']), int(xs.min() - e['dx']))
                if not rel:
                    continue
                ref = rel.get(('Idle', 0)) or max(set(rel.values()), key=list(rel.values()).count)
                for ak, v in rel.items():
                    if v != ref:
                        fora.append(f'{lay} {d} {ak[0]} {ak[1]} ({v[0] - ref[0]:+d},{v[1] - ref[1]:+d})')
        if fora:
            item('ATENÇÃO', f'Orelhas, chifres, presas e elmo presos à cabeça ({st})',
                 f'{len(fora)} quadros fora do lugar em relação à cabeça: ' + ', '.join(fora[:6]))
        else:
            item('OK', f'Orelhas, chifres, presas e elmo presos à cabeça ({st})', 'mesma posição em relação à cabeça em todos os quadros')


def conferir_cabelo_mexendo():
    for st in sp.MAN['sets']:
        if not em_pecas(st):
            continue
        P = plano(st)
        for pent in penteados(st):
            lay = 'cabelo_' + pent if pent else 'cabelo'
            extras = ('cabelo_' + pent + '_tras',) if pent else ('cabelo_pele', 'cabelo_fixo')
            g = sp.grid(st, lay)
            if g is None:
                continue
            ruins = {}
            for d in ('DL', 'UL'):
                for a, n in sp.ANIMS:
                    for k in range(1, n):
                        e0, e1 = P[(d, a, k - 1)], P[(d, a, k)]
                        if e0['especial'] or e1['especial']:
                            continue
                        from util import shift
                        f0 = cel(g, sp.idx(a, d, k - 1))
                        f1 = cel(g, sp.idx(a, d, k))
                        s = shift(f0, e1['dy'] - e0['dy'], e1['dx'] - e0['dx'])
                        # costura: pixel de contorno que fecha o vão entre o cabelo e o corpo (aparece num quadro e
                        # não no outro, colado no corpo): não é redesenho. Redesenho é mudança no meio do cabelo.
                        al = s[..., 3] > 0
                        viz = np.zeros((64, 64), bool)
                        for cl in CORPO + extras:
                            if sp.grid(st, cl) is not None:
                                for kk in (k - 1, k):
                                    m = cel(sp.grid(st, cl), sp.idx(a, d, kk))[..., 3] > 0
                                    viz |= m
                                    if kk == k:
                                        al |= m
                        costura = furos(al) | binary_dilation(viz, np.ones((3, 3)))
                        r = int((np.any(s != f1, -1) & ~costura).sum())
                        if r:
                            ruins[f'{a} {d}'] = ruins.get(f'{a} {d}', 0) + r
            nome = pent or 'padrão'
            if ruins:
                pior = sorted(ruins.items(), key=lambda t: -t[1])[:5]
                item('ATENÇÃO', f'Cabelo firme: {nome} ({st})',
                     'redesenhado entre quadros (pixels): ' + ', '.join(f'{k} {v}' for k, v in pior))
            else:
                item('OK', f'Cabelo firme: {nome} ({st})', 'só acompanha a cabeça, sem redesenho entre quadros')


# ---------------- animações por regra ----------------

def conferir_regras():
    import animacoes
    ruins = []
    for st in sp.MAN['sets']:
        R = animacoes.regras(st)
        u = animacoes.usados()
        for f in sorted(os.listdir(SPR + st)):
            l = f[:-4]
            fr = sp.frames(st, l)
            vazios = [i for i in range(sp.N) if i not in u and fr[i][..., 3].any()]
            if vazios:
                ruins.append(f'{st}/{l}: quadros sem uso com desenho {vazios[:3]}')
            if l.startswith('cabelo') and not l.endswith(('_pele', '_fixo')) or l in ('elmo_p',):
                continue   # cabelo segue o caminho da cabeça (desce inteiro)
            for a, r in R.items():
                for d in ('DL', 'UL'):
                    base = fr[sp.idx(a, d, r['pose'][d])]
                    for k, b in enumerate(r['respira']):
                        if not np.array_equal(fr[sp.idx(a, d, k)], animacoes.respirar(base, b)):
                            ruins.append(f'{st}/{l} {a} {d} {k}')
    if ruins:
        item('FALHA', 'Animações por regra (parado e defesa: pose + respiração)', f'{len(ruins)} fora da regra: ' + ', '.join(ruins[:6]))
    else:
        item('OK', 'Animações por regra (parado e defesa: pose + respiração)', 'todas as camadas seguem a regra; quadros sem uso vazios')


# ---------------- revisão ----------------

def conferir_revisao():
    import revisao
    mb = revisao.montar('/tmp/revisao/conferir.html')
    if mb > revisao.LIMITE_MB:
        item('FALHA', 'Página de revisão', f'{mb:.1f} MB, passa do limite de {revisao.LIMITE_MB} MB')
    elif mb > 12:
        item('ATENÇÃO', 'Página de revisão', f'{mb:.1f} MB, perto do limite de {revisao.LIMITE_MB} MB')
    else:
        item('OK', 'Página de revisão', f'{mb:.1f} MB de {revisao.LIMITE_MB} MB')


if __name__ == '__main__':
    rapido = 'rapido' in sys.argv
    conferir_arquivos()
    if not rapido:
        conferir_gerados()
        conferir_navegador()
    conferir_regras()
    conferir_pecas()
    conferir_caminho()
    conferir_acessorios()
    conferir_cabelo_mexendo()
    conferir_revisao()
    f = sum(1 for r in RES if r[0] == 'FALHA')
    a = sum(1 for r in RES if r[0] == 'ATENÇÃO')
    print(f'\nResumo: {len(RES) - f - a} OK, {a} ATENÇÃO, {f} FALHA')
    sys.exit(1 if f else 0)
