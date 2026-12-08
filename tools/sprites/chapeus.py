"""Chapéus: um desenho por direção (frente DL e costas UL), preso à cabeça como o elmo e os penteados:
o desenho do Parado 0 colocado onde a cabeça está em cada quadro (plano.json). Nada "ferve" nem sai do
lugar. A cabeça dos dois corpos tem o mesmo contorno, então o mesmo desenho serve aos dois.

No caído (o único quadro especial, onde a cabeça gira) o chapéu caiu: não aparece, e o cabelo volta
inteiro. Um chapéu desse tamanho não cabe no chão dentro do quadro sem cobrir o corpo; para ele aparecer
caído, só pedindo à IA o caído com o chapéu (dress_animation no grupo da queda).

Fontes (tools/sprites/dados/<conjunto>/chapeus/<nome>/):
  desenho.png   DL e UL lado a lado, 60x60 cada, como vem do PixelLab (make_item no slot "head" da
                base pelada; character_equipment show dá as camadas por direção)
  chapeu.json   "nome" no app, "item" do PixelLab, "tecido" (e "ambiguo"): regras OKLab do que troca
                com a "Cor da roupa" (o feltro); o resto (faixa, fivela, pena) fica como está

Camadas geradas:
  chapeu_<nome>                 o feltro (troca com a "Cor da roupa", como a roupa)
  chapeu_<nome>_fixo            faixa, fivela, pena (não troca)
  cabelo_<nome>, _pele, _fixo   o cabelo padrão com o chapéu: só o que sai por baixo da aba
  cabelo_<penteado>_<nome>      cada penteado com o chapéu (idem)
"""
import json
import os
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation
import folha as sp
import boneco
import animacoes
import penteado
import materiais
from caminhos import dados
from util import centro


def lista(st):
    p = dados(st, 'chapeus')
    return sorted(n for n in os.listdir(p) if os.path.isdir(os.path.join(p, n))) if os.path.isdir(p) else []


def info(st, nome):
    return json.load(open(dados(st, 'chapeus', nome, 'chapeu.json')))


def carregar(st, nome):
    des = np.array(Image.open(dados(st, 'chapeus', nome, 'desenho.png')).convert('RGBA'))
    n = des.shape[1] // 2
    return {'DL': centro(des[:, :n]), 'UL': centro(des[:, n:])}


def especiais(P):
    """índices dos quadros especiais (o caído), nas quatro direções"""
    out = set()
    for d, mir in sp.ESPELHO.items():
        for a, n in sp.ANIMS:
            for k in range(n):
                if P[(d, a, k)]['special']:
                    out |= {sp.idx(a, d, k), sp.idx(a, mir, k)}
    return out


def construir(st, nome, P=None):
    P = P or boneco.carregar_plano(st)
    rot = carregar(st, nome)
    src = [np.zeros((64, 64, 4), np.uint8) for _ in range(sp.N)]
    for d in ('DL', 'UL'):
        src[sp.idx('Idle', d, 0)] = rot[d]          # no caído (quadro especial) fica vazio: o chapéu caiu
    fr = boneco.seguir_cabeca(st, src, P)
    # o feltro (troca de cor) e o resto
    cfg = info(st, nome)
    te, fx = [], []
    for f in fr:
        m = materiais.separar(f, cfg.get('tecido'), cfg.get('ambiguo')) if f[..., 3].any() else np.zeros((64, 64), bool)
        a = f.copy(); a[~m] = 0
        b = f.copy(); b[m] = 0
        te.append(a); fx.append(b)
    sp.save(st, 'chapeu_' + nome, te)
    sp.save(st, 'chapeu_' + nome + '_fixo', fx)
    cabelos(st, nome, fr, especiais(P))


def cabelos(st, nome, fr, esp):
    """o cabelo com o chapéu: só o que sai por baixo da aba (penteado.sob_elmo, a mesma regra do elmo);
    no caído o chapéu está no chão e o cabelo fica inteiro"""
    E = [f[..., 3] > 0 for f in fr]
    Cp = sp.frames(st, 'corpo')

    def sob(h):
        out = []
        for i in range(sp.N):
            if i in esp or not E[i].any() or not h[i][..., 3].any():
                out.append(h[i].copy())
                continue
            cabeca = (Cp[i][..., 3] > 0) & binary_dilation(E[i], iterations=3)
            out.append(penteado.sob_elmo(h[i], E[i], cabeca))
        return animacoes.aplicar(st, out, respiracao=False)

    for p in penteado.lista(st):
        sp.save(st, 'cabelo_' + p + '_' + nome, sob(sp.frames(st, 'cabelo_' + p)))
    for l in ('cabelo', 'cabelo_pele', 'cabelo_fixo'):
        if sp.grid(st, l) is not None:
            sp.save(st, l.replace('cabelo', 'cabelo_' + nome, 1), sob(sp.frames(st, l)))


if __name__ == '__main__':
    import sys
    st = sys.argv[1] if len(sys.argv) > 1 else 'guerreira'
    P = boneco.carregar_plano(st)
    for n in sys.argv[2:] or lista(st):
        construir(st, n, P)
    sp.rehash()
    print('ok', st)
