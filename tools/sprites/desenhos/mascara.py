"""Máscara de bandido (lenço no rosto), desenhada à mão pixel a pixel.

Grava, nos dois corpos (a cabeça tem o mesmo contorno), dados/<corpo>/chapeus/mascara/:
  desenho.png  frente (DL) e costas (UL) lado a lado, 60x60 cada, no lugar do Parado 0 (como o PixelLab entrega)
  caido.png    o caído de frente (DL) e de costas (UL), 64x64 cada, já no lugar do quadro
Dígitos = posição na rampa de tecido (0 contorno ... 6 brilho; a vermelha de cores.TECIDOS é a cor padrão),
'.' = vazio. Depois: python3 chapeus.py <corpo> mascara (ou construir.py).

    python3 desenhos/mascara.py
"""
import json
import os
import sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from caminhos import dados

RAMPA = ['300810', '520c1b', '7a1424', 'a3212b', 'c44039', 'dd654f', 'f19170']   # cores.TECIDOS['vermelho']

# frente (DL), x0=24: o lenço cobre do nariz ao queixo; a alça passa por baixo da orelha até a nuca
DL = (25, 24, [
    ".............10",     # 25  alça subindo para a nuca
    ".0455555443320",      # 26  barra de cima (sobre o nariz)
    "..04333233220",       # 27
    "..03433323210",       # 28
    "..02333332210",       # 29  (no lugar da linha do queixo)
    "...022322110",        # 30  a ponta caindo sobre o pescoço
    ".....02110",          # 31
    "......000",           # 32
])
# costas (UL), x0=24: a faixa atravessando a nuca, o nó e as pontas
UL = (23, 24, [
    "........00",          # 23  alto do nó
    ".0222232543210",      # 24  faixa
    ".023333343210",       # 25  faixa
    ".0220..0320",         # 26  o lenço cobrindo o queixo (de lado) e o nó
    "..00..030020",        # 27  as duas pontas
    ".....020..010",       # 28
    "......0....0",        # 29
])

# caído: cada corpo cai de um jeito; de costas o rosto fica virado e cada penteado o desenha diferente
KO = {
 # corpo: {direção: (y0, x0, linhas)}
 'guerreiro': {
   'DL': (29, 36, [
     "05555443",      # 29  logo abaixo do olho
     "03333221",      # 30
     ".0233210",      # 31
     "..00000",       # 32
   ]),
   'UL': (36, 41, []),   # de costas, caído: o rosto fica virado (cada penteado desenha diferente); sem máscara
 },
 'guerreira': {
   'DL': (29, 36, [
     "055554432",     # 29
     "033333221",     # 30
     "0233221",       # 31
     ".00000",        # 32
   ]),
   'UL': (36, 41, []),   # de costas, caído: o rosto fica virado (cada penteado desenha diferente); sem máscara
 },
}


def grade(spec):
    y0, x0, linhas = spec
    out = np.zeros((64, 64, 4), np.uint8)
    for j, l in enumerate(linhas):
        for i, ch in enumerate(l):
            if ch.isdigit():
                h = RAMPA[int(ch)]
                out[y0 + j, x0 + i] = (int(h[:2], 16), int(h[2:4], 16), int(h[4:], 16), 255)
    return out


INFO = {'nome': 'Máscara de bandido', 'rosto': True, 'tecido': 'tudo',
        'descricao': 'lenço de bandido cobrindo nariz e boca, com a ponta caindo sobre o pescoço, amarrado atrás da cabeça (nó com duas pontas)',
        'base': 'desenhada à mão (desenhos/mascara.py) sobre a cabeça do Parado 0, nas cores da rampa vermelha; a cabeça dos dois corpos tem o mesmo contorno'}

if __name__ == '__main__':
    frente, costas = grade(DL), grade(UL)
    for st in ('guerreira', 'guerreiro'):
        p = dados(st, 'chapeus', 'mascara')
        os.makedirs(p, exist_ok=True)
        Image.fromarray(np.concatenate([frente[2:62, 2:62], costas[2:62, 2:62]], 1)).save(os.path.join(p, 'desenho.png'))
        Image.fromarray(np.concatenate([grade(KO[st]['DL']), grade(KO[st]['UL'])], 1)).save(os.path.join(p, 'caido.png'))
        json.dump(INFO, open(os.path.join(p, 'chapeu.json'), 'w'), ensure_ascii=False, indent=1)
    print('ok')
