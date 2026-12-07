"""Folhas de sprite do app.

Cada camada é um PNG em sprites/tactics/<conjunto>/<camada>.png: uma grade de
17 colunas com quadros de 64x64, na ordem do manifest.json ("anims" diz em que
quadro começa cada animação de cada direção).
"""
import json
import re
import os
import hashlib
import numpy as np
from PIL import Image
from caminhos import SPR

MAN = json.load(open(SPR + 'manifest.json'))
C = MAN['cols']
N = MAN['count']
A = ['Idle', 'Walk', 'Cast', 'Attack', 'Hurt', 'Guard', 'KO', 'Raise', 'Shoot']
D = ['DL', 'DR', 'UL', 'UR']
ANIMS = tuple((a, MAN['anims'][a + '_DL'][1]) for a in A)   # (animação, nº de quadros)
KO_ORIG = 6   # a queda original tinha 7 quadros (tiras carecas, PixelLab); o caído no chão é o 6
ESPELHO = {'DL': 'DR', 'UL': 'UR'}   # DR e UR são DL e UL espelhados

_c = {}


def grid(st, name):
    k = (st, name)
    if k not in _c:
        p = f'{SPR}{st}/{name}.png'
        _c[k] = np.array(Image.open(p).convert('RGBA')) if os.path.exists(p) else None
    return _c[k]


def frames(st, name):
    g = grid(st, name)
    if g is None:
        return [np.zeros((64, 64, 4), np.uint8) for _ in range(N)]
    return [g[(i // C) * 64:(i // C + 1) * 64, (i % C) * 64:(i % C + 1) * 64].copy() for i in range(N)]


def idx(anim, d, k):
    s, n, _ = MAN['anims'][anim + '_' + d]
    return s + min(k, n - 1)


def nfr(anim, d):
    return MAN['anims'][anim + '_' + d][1]


def cell(st, name, a, d, k):
    g = grid(st, name)
    fi = idx(a, d, k)
    return g[(fi // C) * 64:(fi // C + 1) * 64, (fi % C) * 64:(fi % C + 1) * 64]


def montar_grade(fr):
    rows = (N + C - 1) // C
    im = np.zeros((rows * 64, C * 64) + fr[0].shape[2:], fr[0].dtype)
    for i, f in enumerate(fr):
        im[(i // C) * 64:(i // C + 1) * 64, (i % C) * 64:(i % C + 1) * 64] = f
    return im


def save(st, name, fr):
    assert re.fullmatch(r'[a-z0-9_]+', name or ''), f'nome de camada inválido (só minúsculas, números e _): {name!r}'
    im = montar_grade(fr)
    p = f'{SPR}{st}/{name}.png'
    if not im[..., 3].any():
        if os.path.exists(p):
            os.remove(p)
        return None
    Image.fromarray(im).save(p, optimize=True)
    _c.pop((st, name), None)
    return hashlib.md5(open(p, 'rb').read()).hexdigest()[:10]


def rehash():
    """refaz o manifest.json: camadas, hash de cada arquivo (para o navegador não usar cópia velha),
    que troca de cor cada camada recebe ('tinge'), quadros de clarão ('clarao') e os mapas de cor ('cores')"""
    import cores
    MAN.setdefault('cores', {})
    for st in MAN['sets']:
        H = {}
        for f in sorted(os.listdir(SPR + st)):
            if f.endswith('.png'):
                H[f[:-4]] = hashlib.md5(open(SPR + st + '/' + f, 'rb').read()).hexdigest()[:10]
        sd = MAN['sets'][st]
        sd['hash'] = H
        sd['layers'] = [k for k in H if '~' not in k]
        sd['tinge'] = {l: cores.tipo(l) for l in sd['layers'] if cores.tipo(l)}
        sd['clarao'] = {l: c for l in sd['tinge'] for c in [cores.clarao(st, l)] if c}
        MAN['cores'][st] = cores.mapas(st, sd['tinge'], sd['clarao'])
    json.dump(MAN, open(SPR + 'manifest.json', 'w'), separators=(',', ':'))
