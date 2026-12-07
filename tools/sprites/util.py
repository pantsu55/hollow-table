"""Pequenas ferramentas de imagem usadas em vários passos."""
import numpy as np


def shift(f, dy, dx):
    """desloca a imagem (dy linhas, dx colunas) sem dar a volta: o que sai pela borda some"""
    o = np.zeros_like(f)
    H, W = f.shape[:2]
    ys = slice(max(0, dy), H + min(0, dy)); xs = slice(max(0, dx), W + min(0, dx))
    yd = slice(max(0, -dy), H + min(0, -dy)); xd = slice(max(0, -dx), W + min(0, -dx))
    o[ys, xs] = f[yd, xd]
    return o


def centro(f):
    """desenho do PixelLab (rotação de 60x60) no quadro do app (64x64), centralizado: borda de 2 pixels"""
    o = np.zeros((64, 64, 4), np.uint8)
    h, w = f.shape[:2]
    y, x = (64 - h) // 2, (64 - w) // 2
    o[y:y + h, x:x + w] = f
    return o


def fill_holes(h, who_body):
    """buraco de 1 pixel no desenho do cabelo por onde aparece o corpo: fecha com a cor vizinha"""
    for _ in range(3):
        hm = h[..., 3] > 0
        for y, x in zip(*np.nonzero(~hm & who_body)):
            if 0 < y < 63 and 0 < x < 63:
                nb = [(y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)]
                if sum(int(hm[p]) for p in nb) >= 3:
                    h[y, x] = h[[p for p in nb if hm[p]][0]]
    return h


def tiras(img, n, cell=64):
    """tira horizontal de n quadros -> lista de quadros"""
    return [img[:, i * cell:(i + 1) * cell].copy() for i in range(n)]


def furos(alfa):
    """furo de 1 pixel: pixel vazio com os 4 vizinhos (cima, baixo, lados) cheios"""
    h = ~alfa
    h[1:-1, 1:-1] &= alfa[:-2, 1:-1] & alfa[2:, 1:-1] & alfa[1:-1, :-2] & alfa[1:-1, 2:]
    h[0, :] = h[-1, :] = False
    h[:, 0] = h[:, -1] = False
    return h
