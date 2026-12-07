"""Leitura das imagens que voltam do PixelLab.

O PixelLab devolve folhas (ex.: pixelart_workbench join) com fundo; load() corta
em quadros e apaga o fundo. extrair_especiais() pega o cabelo que a IA desenhou
nos quadros da queda e do dano comparando com os quadros que mandamos para lá:
o boneco pelado (dados/<conjunto>/pelado/, penteados novos) ou, nas himes, o boneco
com a roupa (dados/<conjunto>/careca/).
"""
import numpy as np
from PIL import Image
from caminhos import dados
from util import shift


def load(path, ncols, nrows, cell=64):
    a = np.array(Image.open(path).convert('RGBA')).astype(np.uint8)
    ncols = ncols or a.shape[1] // cell
    H = a.shape[0] - nrows * cell
    bg = a[-1, -1].copy()
    body = a[H:].copy()
    m = np.all(body == bg, axis=-1)
    body[m] = 0
    return [[body[r * cell:(r + 1) * cell, c * cell:(c + 1) * cell] for c in range(ncols)] for r in range(nrows)]


def enviados(st, d, a, base='pelado'):
    """os quadros exatos que foram ao PixelLab para o cabelo ser desenhado neles: o boneco pelado
    (pelado/) ou o boneco com a roupa (careca/). No dano, a tira começa no quadro 1 do app
    (o 0 é o clarão branco); na queda, o último quadro é o caído no chão."""
    s = np.array(Image.open(dados(st, base, f'{d}_{a}.png')).convert('RGBA'))
    return [s[:, i * 64:(i + 1) * 64] for i in range(s.shape[1] // 64)]


def careca(st, d, a):
    return enviados(st, d, a, 'careca')


def match(w, o, R=8):
    """quantos pixels com a mesma cor exata quando 'w' é deslocado sobre 'o' (melhor deslocamento)"""
    best = None
    for dy in range(-R, R + 1):
        for dx in range(-R, R + 1):
            s = shift(w, dy, dx)
            m = (s[..., 3] > 0) & (o[..., 3] > 0)
            sc = int((np.all(s[..., :3] == o[..., :3], -1) & m).sum())
            if best is None or sc > best[0]:
                best = (sc, dy, dx)
    return best


def extrair_especiais(path, st, base='pelado'):
    """path: imagem com 3 linhas de quadros 64x64 (queda DL, queda UL, dano DL) do personagem
    vestindo o penteado. Devolve {'DL': {(anim,k): cabelo}, 'UL': {...}}: do dano, os quadros
    1-4 do app (k=0..3); da queda, só o caído no chão (k=0)."""
    W = load(path, None, 3, 64)
    out = {'DL': {}, 'UL': {}}
    for row, (d, a) in enumerate((('DL', 'KO'), ('UL', 'KO'), ('DL', 'Hurt'))):
        O = enviados(st, d, a, base)
        wf = [f for f in W[row] if f[..., 3].any()]
        for k, o in enumerate(O):
            if a == 'KO' and k != len(O) - 1:
                continue                      # da queda só vale o último quadro: o caído no chão
            (sc, dy, dx), j = max(((match(w, o), j) for j, w in enumerate(wf)), key=lambda t: t[0][0])
            ws = shift(wf[j], dy, dx)
            body = o[..., 3] > 0
            hair = (ws[..., 3] > 0) & (~body | np.any(ws[..., :3] != o[..., :3], -1))
            h = np.zeros_like(ws)
            h[hair] = ws[hair]
            out[d][(a, 0 if a == 'KO' else k)] = h
    return out
