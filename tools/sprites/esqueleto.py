"""Pontos dos braços por quadro (ombro, cotovelo, pulso dos dois braços e o pescoço), do PixelLab
(estimate_skeleton): de frente em esqueleto_DL.json, de costas em esqueleto_UL.json. Coordenadas 0-1.
Usado para achar o antebraço e a mão (luvas coladas no braço)."""
import json
import os
import numpy as np
import folha as sp
from caminhos import dados

_C = {}


def pontos(st, d, a, k):
    """[(ombro, cotovelo, pulso) do braço 1, (...) do braço 2] em pixels, ou None"""
    if (st, d) not in _C:
        p = dados(st, f'esqueleto_{d}.json')
        _C[(st, d)] = json.load(open(p)) if os.path.exists(p) else {}
    key = f'{d}_{a}_{k + sp.KO_ORIG if (a == "KO" and d == "DL") else k}'
    kp = _C[(st, d)].get(key)
    if not kp:
        return None
    P = np.array(kp, float) * 64
    return [(P[0], P[1], P[2]), (P[3], P[4], P[5])]


def _seg(Y, X, a, b):
    P = np.stack([X + .5, Y + .5], -1)
    ab = b - a
    t = np.clip(((P - a) @ ab) / max(1e-6, ab @ ab), 0, 1)
    return np.linalg.norm(P - (a + t[..., None] * ab), axis=-1)


def antebraco(braco, R=2.6, Rmao=3.3, ext=1.5):
    """máscara 64x64 do antebraço (cotovelo -> pulso) e da mão"""
    s, e, w = braco
    v = w - e
    n = np.linalg.norm(v)
    w2 = w + (v / n * ext if n > 0 else 0)
    Y, X = np.mgrid[0:64, 0:64]
    d = _seg(Y, X, e, w2)
    dm = np.hypot(X + .5 - w[0], Y + .5 - w[1])
    return (d <= R) | (dm <= Rmao)
