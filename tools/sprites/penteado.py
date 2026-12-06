"""Penteados no boneco em peças.

Cada penteado é UM desenho por direção (frente DL e costas UL) que só muda de
posição junto com a cabeça. Exceção: os quadros especiais (queda e começo do
dano), onde a cabeça gira; ali vale o cabelo que a IA desenhou quadro a quadro.

Fontes (tools/sprites/dados/<conjunto>/penteados/<nome>/):
  penteado.json      nome no app, item do PixelLab, observações
  desenho.png        o desenho: DL e UL lado a lado (60x60 cada, como vem do PixelLab)
  especiais_DL.png   cabelo da IA nos quadros especiais (tira de quadros 64x64), ordem em especiais.json
  especiais_UL.png
  tras_DL.png        parte de trás do cabelo (atrás do corpo), completada pela IA; sem ele, é calculada

Camadas geradas: cabelo_<nome>, cabelo_<nome>_tras, cabelo_<nome>_elmo (as cores o app troca na hora)
"""
import json
import os
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation
import folha as sp
import montar
import boneco
import animacoes
from caminhos import dados
from util import shift, pad60, fill_holes


def _cel(st, l, i):
    g = sp.grid(st, l)
    if g is None:
        return np.zeros((64, 64, 4), np.uint8)
    return g[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64]


def body_mask(st, d, a, k):
    fi = sp.idx(a, d, k)
    m = np.zeros((64, 64), bool)
    for l in ('corpo', 'corpo_fixo', 'roupa', 'corpo_frente', 'corpo_frente_fixo', 'roupa_frente'):
        m |= _cel(st, l, fi)[..., 3] > 0
    return m


def carregar(st, nome):
    pasta = dados(st, 'penteados', nome)
    info = json.load(open(os.path.join(pasta, 'penteado.json')))
    des = np.array(Image.open(os.path.join(pasta, 'desenho.png')).convert('RGBA'))
    rot = [des[:, 0:60], des[:, 60:120]]
    chaves = json.load(open(os.path.join(pasta, 'especiais.json')))
    esp = {}
    for d, ks in chaves.items():
        tira = np.array(Image.open(os.path.join(pasta, f'especiais_{d}.png')).convert('RGBA'))
        esp[d] = {(a, k): tira[:, i * 64:(i + 1) * 64].copy() for i, (a, k) in enumerate(ks)}
    p = os.path.join(pasta, 'tras_DL.png')
    tras = np.array(Image.open(p).convert('RGBA')) if os.path.exists(p) else None
    return dict(info=info, rot=rot, esp=esp, tras=tras)


# ---------- clarão do dano (quadro 0): o cabelo vira as cores do clarão ----------

def _flash_pairs(st, d):
    f0 = sp.cell(st, 'corpo', 'Hurt', d, 0)
    f1 = montar.frame(dict(set=st), 'Hurt', d, 1)
    m = (f0[..., 3] > 0) & (f1[..., 3] > 0)
    return f1[m][:, :3].astype(int), f0[m][:, :3].astype(int)


def whiten(h, st, d):
    src, dst = _flash_pairs(st, d)
    o = h.copy()
    for y, x in zip(*np.nonzero(h[..., 3] > 0)):
        c = h[y, x, :3].astype(int)
        i = np.argmin(np.abs(src - c).sum(1))
        o[y, x, :3] = dst[i]
    return o


# ---------- camada principal ----------

def principal(st, nome, P, fonte):
    fr = [np.zeros((64, 64, 4), np.uint8) for _ in range(sp.N)]
    for (d, mir), ri in zip(sp.ESPELHO.items(), (0, 1)):
        base = fill_holes(pad60(fonte['rot'][ri]), body_mask(st, d, 'Idle', 0))
        AI = fonte['esp'][d]
        for a, n in sp.ANIMS:
            for k in range(n):
                p = P[(d, a, k)]
                if not p['special']:
                    h = shift(base, p['dy'], p['dx'])
                elif a == 'Hurt' and k == 0:
                    continue
                else:
                    j = k - 1 if a == 'Hurt' else k
                    h = AI[(a, j)].copy()
                    if a == 'KO':                    # caído no chão: só o cabelo que sai do corpo
                        fi = sp.idx('KO', d, k)
                        body = np.zeros((64, 64), bool)
                        for l in ('corpo', 'corpo_fixo', 'roupa'):
                            body |= _cel(st, l, fi)[..., 3] > 0
                        dh = np.zeros((64, 64), bool)
                        for l in ('cabelo', 'cabelo_fixo', 'cabelo_pele'):
                            dh |= _cel(st, l, fi)[..., 3] > 0
                        h[body & ~binary_dilation(dh, iterations=2)] = 0
                if p['special']:
                    bm = body_mask(st, d, a, k)
                    h = fill_holes(h, bm)
                    hm = h[..., 3] > 0
                    if hm.any() and a != 'KO':
                        top = np.nonzero(hm.any(1))[0].min()
                        dk = h[hm][:, :3]
                        dk = dk[np.argmin(dk.astype(int).sum(1))]
                        for y, x in zip(*np.nonzero(bm & ~hm)):
                            if y < top + 3 and hm[max(0, y - 1):y + 2, max(0, x - 1):x + 2].any():
                                h[y, x, :3] = dk
                                h[y, x, 3] = 255
                fr[sp.idx(a, d, k)] = h
        fr[sp.idx('Hurt', d, 0)] = whiten(fr[sp.idx('Hurt', d, 1)], st, d)
        for a, n in sp.ANIMS:
            for k in range(n):
                fr[sp.idx(a, mir, k)] = fr[sp.idx(a, d, k)][:, ::-1].copy()
    sp.save(st, 'cabelo_' + nome, animacoes.aplicar(st, fr, respiracao=False))


# ---------- cabelo de trás (atrás do corpo) ----------

def back_from(st, h, d, dy, dx):
    """preenche, atrás do corpo, o vão entre a cabeça e o cabelo comprido"""
    o = np.zeros_like(h)
    hm = h[..., 3] > 0
    if not hm.any():
        return o
    T = shift(boneco.head_template(st, d), dy, dx)[..., 3] > 0
    ys, xs = np.nonzero(T)
    cx = int(round(xs.mean()))
    chin = boneco.CHIN[d] + dy
    for y in range(chin - 2, 64):
        xx = np.nonzero(hm[y])[0]
        if not len(xx):
            continue
        x0 = min(xx.min(), cx)
        x1 = xx.max()
        cols = h[y, xx, :3].astype(int)
        c = cols[np.argsort(cols.sum(1))[len(cols) // 4]]   # o tom escuro do cabelo nessa linha
        for x in range(x0, x1 + 1):
            if not hm[y, x]:
                o[y, x, :3] = c
                o[y, x, 3] = 255
    return o


def tras(st, nome, P, fonte):
    fr = sp.frames(st, 'cabelo_' + nome)
    out = [np.zeros((64, 64, 4), np.uint8) for _ in range(sp.N)]
    gen = fonte['tras']
    for d, mir in sp.ESPELHO.items():
        for a, n in sp.ANIMS:
            for k in range(n):
                p = P[(d, a, k)]
                if p['special']:
                    continue          # queda e dano: o cabelo já vem desenhado no quadro
                if gen is not None and d == 'DL':
                    b = shift(gen, p['dy'], p['dx'])
                else:
                    b = back_from(st, fr[sp.idx(a, d, k)], d, p['dy'], p['dx'])
                out[sp.idx(a, d, k)] = b
                out[sp.idx(a, mir, k)] = b[:, ::-1].copy()
    sp.save(st, 'cabelo_' + nome + '_tras', animacoes.aplicar(st, out, respiracao=False))


# ---------- versão com elmo ----------

def com_elmo(st, nome):
    hair = sp.frames(st, 'cabelo_' + nome)
    E = sp.frames(st, 'elmo')
    out = []
    for i in range(sp.N):
        h = hair[i].copy()
        e = E[i][..., 3] > 0
        if not e.any() or not h[..., 3].any():
            out.append(h)
            continue
        ys, xs = np.nonzero(e)
        top = ys.min()
        for x in range(64):
            col = np.nonzero(e[:, x])[0]
            if len(col):
                h[:col.max() + 1, x] = 0            # dentro/por cima do elmo: escondido
            else:
                h[:top + 4, x] = 0                   # fora do elmo: o cabelo sai por baixo da aba, não por cima
        out.append(h)
    sp.save(st, 'cabelo_' + nome + '_elmo', animacoes.aplicar(st, out, respiracao=False))


def elmo_p(st='guerreira'):
    """tampa a parte da cabeça padrão que fica fora do elmo (nuca/topo): vira borda do elmo"""
    E = sp.frames(st, 'elmo')
    Cp = sp.frames(st, 'corpo')
    Cf = sp.frames(st, 'corpo_fixo')
    out = []
    for i in range(sp.N):
        e = E[i][..., 3] > 0
        o = np.zeros((64, 64, 4), np.uint8)
        if e.any():
            ys, xs = np.nonzero(e)
            bottom = ys.max()
            c = (Cp[i][..., 3] > 0) | (Cf[i][..., 3] > 0)
            m = c & ~e & binary_dilation(e, iterations=2)
            m[bottom - 3:] = False
            for y in range(64):                      # só o que está fora da largura do elmo (o rosto fica dentro)
                xx = np.nonzero(e[y])[0]
                if len(xx):
                    m[y, xx.min():xx.max() + 1] = False
            dk = E[i][e][:, :3]
            dk = dk[np.argmin(dk.astype(int).sum(1))]
            o[m, :3] = dk
            o[m, 3] = 255
        out.append(o)
    sp.save(st, 'elmo_p', animacoes.aplicar(st, out, respiracao=False))


# ---------- cabelo padrão (rabo de cavalo / clássico) ----------

PADRAO = ('cabelo', 'cabelo_pele', 'cabelo_fixo', 'cabelo_elmo', 'cabelo_elmo_pele', 'cabelo_elmo_fixo')


def padrao(st, P):
    """o cabelo que vem com o corpo: o desenho do Parado 0 de cada direção, firme, seguindo a
    cabeça. Nos quadros especiais (queda e começo do dano) fica o desenho original do quadro.
    Fontes: dados/<conjunto>/originais/<camada>.png (as camadas originais, quadro a quadro)."""
    for l in PADRAO:
        src = boneco.originais(st, l)
        out = [np.zeros((64, 64, 4), np.uint8) for _ in range(sp.N)]
        for d, mir in sp.ESPELHO.items():
            base = src[sp.idx('Idle', d, 0)]
            for a, n in sp.ANIMS:
                for k in range(n):
                    p = P[(d, a, k)]
                    i = sp.idx(a, d, k)
                    f = src[i].copy() if p['special'] else shift(base, p['dy'], p['dx'])
                    out[i] = f
                    out[sp.idx(a, mir, k)] = f[:, ::-1].copy()
        sp.save(st, l, animacoes.aplicar(st, out, respiracao=False))
    fechar(st, ('cabelo', 'cabelo_pele', 'cabelo_fixo'), 'cabelo')


def fechar(st, camadas_cabelo, alvo):
    """furos de 1 pixel entre o cabelo e o corpo: vira contorno do cabelo (camada 'alvo')"""
    from util import fechar_furos
    cam = {l: sp.frames(st, l) for l in boneco.CORPO + tuple(camadas_cabelo)}
    n = fechar_furos(cam, boneco.CORPO + tuple(camadas_cabelo), (alvo,))
    if n:
        sp.save(st, alvo, cam[alvo])
    return n


def construir(st, nome, P=None):
    P = P or boneco.carregar_plano(st)
    fonte = carregar(st, nome)
    principal(st, nome, P, fonte)
    tras(st, nome, P, fonte)
    fechar(st, ('cabelo_' + nome + '_tras', 'cabelo_' + nome), 'cabelo_' + nome)
    com_elmo(st, nome)


def lista(st):
    p = dados(st, 'penteados')
    return sorted(n for n in os.listdir(p) if os.path.isdir(os.path.join(p, n))) if os.path.isdir(p) else []


if __name__ == '__main__':
    import sys
    st = sys.argv[1] if len(sys.argv) > 1 else 'guerreira'
    nomes = sys.argv[2:] or lista(st)
    P = boneco.carregar_plano(st)
    import os as _os
    if _os.path.exists(dados(st, 'originais', 'cabelo.png')):
        padrao(st, P)
    elmo_p(st)
    for n in nomes:
        construir(st, n, P)
    sp.rehash()
    print('ok', nomes)
