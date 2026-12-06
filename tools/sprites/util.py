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


def pad60(f):
    """desenho do PixelLab (60x60) no quadro do app (64x64): borda de 2 pixels"""
    o = np.zeros((64, 64, 4), np.uint8)
    o[2:62, 2:62] = f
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


def fechar_furos(camadas, ordem, alvos):
    """camadas: {nome: lista de quadros}. Fecha os furos de 1 pixel do conjunto (todas as camadas de
    'ordem' juntas) pintando o pixel na primeira camada de 'alvos' que encosta nele, com a cor mais
    escura dessa camada entre os vizinhos (vira contorno). Muda as camadas-alvo no lugar."""
    tot = 0
    n = len(camadas[ordem[0]])
    for i in range(n):
        for _ in range(3):
            al = np.zeros((64, 64), bool)
            for l in ordem:
                al |= camadas[l][i][..., 3] > 0
            h = furos(al)
            if not h.any():
                break
            for y, x in zip(*np.nonzero(h)):
                for t in alvos:
                    f = camadas[t][i]
                    viz = [f[p] for p in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)) if f[p][3] > 0]
                    if viz:
                        f[y, x] = min(viz, key=lambda v: int(v[0]) + int(v[1]) + int(v[2]))
                        tot += 1
                        break
    return tot
