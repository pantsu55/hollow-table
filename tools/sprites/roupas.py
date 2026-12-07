"""Roupas novas: cada uma é um item do PixelLab vestido em todas as animações do boneco pelado.

dados/<conjunto>/roupas/<nome>/
    item_DL.png, item_UL.png   a roupa sozinha, um quadro 64x64 por posição, na ordem de pelado/Todos.json
    roupa.json                 {"nome": "Robe de mago", "item": "<item id>", "descricao": "..."}

Camadas geradas (no lugar de roupa/roupa_pele quando a miniatura usa a roupa):
    roupa_<nome>, roupa_<nome>_pele                 atrás do cabelo
    roupa_<nome>_pele_frente, roupa_<nome>_frente   braço da frente, por cima do cabelo
*_pele: pixels da roupa com a cor da pele do boneco (mão, pescoço) -- trocam de cor com a pele.

    python3 roupas.py <conjunto> [nome]      (o construir.py já chama)
"""
import json
import os
import numpy as np
from PIL import Image
import folha as sp
import boneco
from caminhos import dados


def lista(st):
    p = dados(st, 'roupas')
    if not os.path.isdir(p):
        return []
    return sorted(n for n in os.listdir(p) if os.path.exists(os.path.join(p, n, 'roupa.json')))


def ordem(st):
    """as posições (anim, quadro) das tiras, iguais para DL e UL; a pose da defesa é a de cada direção"""
    L = json.load(open(dados(st, 'pelado', 'Todos.json')))
    an = json.load(open(dados(st, 'animacoes.json')))
    out = {}
    for d in ('DL', 'UL'):
        o = []
        for a, k in L:
            if a == 'Guard':
                k = an['Guard']['pose'][d]
            o.append((a, k))
        out[d] = o
    return out


def tira(path):
    s = np.array(Image.open(path).convert('RGBA'))
    return [s[:, i * 64:(i + 1) * 64] for i in range(s.shape[1] // 64)]


def cores_pele(st):
    """as cores claras da pele do boneco (as que trocam de cor no app)"""
    g = np.array(Image.open(sp.SPR + st + '/corpo.png').convert('RGBA'))
    px = g[g[..., 3] > 0][:, :3]
    px = px[px.astype(int).sum(-1) >= 250]
    return {tuple(c) for c in np.unique(px, axis=0)}


def neutralizar(f, h0, h1, alvo=215):
    import colorsys
    out = f.copy()
    for c in {tuple(x) for x in f[f[..., 3] > 0][:, :3]}:
        h, l, sat = colorsys.rgb_to_hls(*(v / 255 for v in c))
        if sat > 0.05 and h0 <= h * 360 <= h1:
            r, g, b = colorsys.hls_to_rgb(alvo / 360, l, min(sat, 0.14))
            m = (f[..., :3] == c).all(-1) & (f[..., 3] > 0)
            out[m, :3] = (round(r * 255), round(g * 255), round(b * 255))
    return out


def construir(st, nome, P=None):
    import animacoes
    P = P or boneco.carregar_plano(st)
    pasta = dados(st, 'roupas', nome)
    vazio = lambda: [np.zeros((64, 64, 4), np.uint8) for _ in range(sp.N)]
    out = {k: vazio() for k in ('r', 'p', 'rf', 'pf')}
    pele = cores_pele(st)
    O = ordem(st)
    cfg = json.load(open(os.path.join(pasta, 'roupa.json')))
    neutro = cfg.get('neutralizar')     # [h0, h1] em graus: cores dessa faixa (contorno esverdeado da IA) viram cinza azulado
    for d in ('DL', 'UL'):
        mir = sp.ESPELHO[d]
        fr = tira(os.path.join(pasta, f'item_{d}.png'))
        assert len(fr) == len(O[d]), f'{nome} {d}: {len(fr)} quadros, esperava {len(O[d])}'
        # peças extras (ex. luvas) por cima; "colar": só onde há corpo, sem engrossar o braço
        nu = tira(dados(st, 'pelado', f'{d}_Todos.png'))
        for ex, ecfg in cfg.get('extras', {}).items():
            ef = tira(os.path.join(pasta, f'extra_{ex}_{d}.png'))
            for q, (f, e) in enumerate(zip(fr, ef)):
                m = e[..., 3] >= 128
                if ecfg.get('colar'):
                    m &= nu[q][..., 3] > 0
                f = f.copy()
                f[m] = e[m]
                fr[q] = f
        # pedaços soltos longe do corpo (a IA às vezes desenha uma bola de magia, um fiapo) saem
        from scipy.ndimage import label as _lab, binary_dilation as _dil
        for q, f in enumerate(fr):
            corpo = _dil(nu[q][..., 3] > 0, iterations=2)
            lab, n = _lab(f[..., 3] > 0, np.ones((3, 3)))
            f = f.copy()
            for j in range(1, n + 1):
                if not (corpo & (lab == j)).any():
                    f[lab == j] = 0
            fr[q] = f
        for (a, k), f in zip(O[d], fr):
            i, j = sp.idx(a, d, k), sp.idx(a, mir, k)
            p = P[(d, a, k)]
            f = f.copy()
            if neutro:
                f = neutralizar(f, *neutro)
            f[f[..., 3] < 128] = 0
            f[..., 3][f[..., 3] > 0] = 255
            cor = f[..., :3]
            ep = np.zeros(f.shape[:2], bool)
            for y, x in zip(*np.nonzero(f[..., 3])):
                ep[y, x] = tuple(cor[y, x]) in pele
            fm = p['front'] & ~boneco.ombro(st, d, a, k)
            for nm, m in (('r', ~ep & ~fm), ('p', ep & ~fm), ('rf', ~ep & fm), ('pf', ep & fm)):
                g = np.zeros_like(f)
                mm = m & (f[..., 3] > 0)
                g[mm] = f[mm]
                out[nm][i] = g
                out[nm][j] = g[:, ::-1].copy()
    nomes = {'r': f'roupa_{nome}', 'p': f'roupa_{nome}_pele', 'rf': f'roupa_{nome}_frente', 'pf': f'roupa_{nome}_pele_frente'}
    for k, l in nomes.items():
        sp.save(st, l, animacoes.aplicar(st, out[k]))


if __name__ == '__main__':
    import sys
    st = sys.argv[1]
    for n in (sys.argv[2:] or lista(st)):
        construir(st, n)
        print('ok', st, n)
    sp.rehash()
