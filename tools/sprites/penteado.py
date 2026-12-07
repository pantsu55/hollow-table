"""Penteados no boneco em peças.

Cada penteado é UM desenho por direção (frente DL e costas UL) que só muda de
posição junto com a cabeça. Exceção: o caído no chão, onde a cabeça gira; ali vale o
cabelo genérico (ou, nas himes, o que a IA desenhou). O clarão do dano é o quadro 1
em branco (animacoes.aplicar).

Fontes (tools/sprites/dados/<conjunto>/penteados/<nome>/):
  penteado.json      nome no app, item do PixelLab, base em que foi desenhado, observações
  desenho.png        o desenho: DL e UL lado a lado (60x60 cada, como vem do PixelLab)
  especiais_DL.png   cabelo da IA no caído (tira de quadros 64x64), ordem em especiais.json; sem eles
  especiais_UL.png   (penteados do boneco pelado), o caído usa o cabelo genérico (caido_generico)
  tras_DL.png        parte de trás do cabelo (atrás do corpo), completada pela IA; sem ele, é calculada

Camadas geradas: cabelo_<nome>, cabelo_<nome>_tras, cabelo_<nome>_elmo (as cores o app troca na hora)

Base ("base" no penteado.json): "pelado" = desenhado no boneco pelado (dados/<conjunto>/pelado/), e aí
nada aqui depende da roupa, e as cores passam para o castanho do cabelo padrão (cores.CASTANHO);
"careca" (as himes) = desenhado no boneco com a roupa de guerreiro, nas cores em que veio.
"""
import json
import os
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, label
import folha as sp
import montar
import boneco
import animacoes
from caminhos import dados
from util import shift, centro, fill_holes


def _cel(st, l, i):
    g = sp.grid(st, l)
    if g is None:
        return np.zeros((64, 64, 4), np.uint8)
    return g[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64]


CORPO = ('corpo', 'corpo_fixo', 'corpo_frente', 'corpo_frente_fixo')      # o boneco pelado
ROUPA = ('roupa', 'roupa_fixo', 'roupa_frente', 'roupa_fixo_frente')   # a armadura: tecido + o resto


def body_mask(st, d, a, k, roupa=True):
    fi = sp.idx(a, d, k)
    m = np.zeros((64, 64), bool)
    for l in CORPO + (ROUPA if roupa else ()):
        m |= _cel(st, l, fi)[..., 3] > 0
    return m


def carregar(st, nome):
    pasta = dados(st, 'penteados', nome)
    info = json.load(open(os.path.join(pasta, 'penteado.json')))
    des = np.array(Image.open(os.path.join(pasta, 'desenho.png')).convert('RGBA'))
    n = des.shape[1] // 2
    rot = [des[:, :n], des[:, n:]]
    p = os.path.join(pasta, 'especiais.json')
    chaves = json.load(open(p)) if os.path.exists(p) else {}
    esp = {}
    for d, ks in chaves.items():
        tira = np.array(Image.open(os.path.join(pasta, f'especiais_{d}.png')).convert('RGBA'))
        esp[d] = {(a, k): tira[:, i * 64:(i + 1) * 64].copy() for i, (a, k) in enumerate(ks)}
    p = os.path.join(pasta, 'tras_DL.png')
    tras = np.array(Image.open(p).convert('RGBA')) if os.path.exists(p) else None
    return preparar(st, dict(info=info, rot=rot, esp=esp, tras=tras))


def caido_generico(st):
    """o cabelo do caído dos penteados do boneco pelado: o do cabelo padrão do conjunto, que já está no
    app. O resto do penteado fica, por assim dizer, escondido no chão, embaixo do corpo. Sem o prendedor."""
    O = boneco.originais(st, 'cabelo')
    return {d: fill_holes(O[sp.idx('KO', d, 0)].copy(), np.ones((64, 64), bool)) for d in ('DL', 'UL')}


def preparar(st, fonte):
    """penteado do boneco pelado: cores no castanho padrão do conjunto e, no caído, o cabelo genérico
    (caido_generico). O das himes fica como veio."""
    import cores
    fonte['roupa'] = fonte['info'].get('base', 'careca') == 'careca'
    if not fonte['roupa']:
        G = caido_generico(st)
        for d in ('DL', 'UL'):
            fonte['esp'].setdefault(d, {}).setdefault(('KO', 0), G[d])
        fonte['rot'] = [cores.castanho(st, r) for r in fonte['rot']]
        fonte['esp'] = {d: {k: cores.castanho(st, f) for k, f in v.items()} for d, v in fonte['esp'].items()}
        if fonte['tras'] is not None:
            fonte['tras'] = cores.castanho(st, fonte['tras'])
    return fonte


# ---------- camada principal ----------

def principal(st, nome, P, fonte):
    fr = [np.zeros((64, 64, 4), np.uint8) for _ in range(sp.N)]
    for (d, mir), ri in zip(sp.ESPELHO.items(), (0, 1)):
        roupa = fonte['roupa']        # desenhado no boneco com roupa (himes) ou no pelado
        base = fill_holes(centro(fonte['rot'][ri]), body_mask(st, d, 'Idle', 0, roupa))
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
                        for l in ('corpo', 'corpo_fixo') + (('roupa', 'roupa_fixo') if roupa else ()):
                            body |= _cel(st, l, fi)[..., 3] > 0
                        dh = np.zeros((64, 64), bool)
                        for l in ('cabelo', 'cabelo_fixo', 'cabelo_pele'):
                            dh |= _cel(st, l, fi)[..., 3] > 0
                        h[body & ~binary_dilation(dh, iterations=2)] = 0
                if p['special']:
                    bm = body_mask(st, d, a, k, roupa)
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
    chin = boneco.queixo(st, d) + dy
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

def sob_elmo(h, e, cabeca):
    """o cabelo que aparece com o elmo. Na largura do elmo: só o que fica abaixo dele. Do lado do elmo:
    o que sai por baixo da aba (abaixo da aba da coluna do elmo mais perto) e o que cobre a cabeça onde
    ela passa do elmo; mecha subindo pelo lado do elmo, no ar, sai. Sobras pequenas (até 3 pixels) saem.
    cabeca: pixels do corpo junto do elmo (a cabeça que o elmo não cobre)."""
    h = h.copy()
    xs = np.nonzero(e.any(0))[0]
    aba = {x: np.nonzero(e[:, x])[0].max() for x in xs}
    for x in range(64):
        if x in aba:
            h[:aba[x] + 1, x] = 0
        else:
            xa = xs[np.argmin(np.abs(xs - x))]
            corta = np.zeros(64, bool)
            corta[:aba[xa] + 1] = True
            h[corta & ~cabeca[:, x], x] = 0
    lab, n = label(h[..., 3] > 0, np.ones((3, 3)))
    if n:
        sz = np.bincount(lab.ravel())
        h[(sz[lab] <= 3) & (lab > 0)] = 0
    return h


def com_elmo(st, nome):
    hair = sp.frames(st, 'cabelo_' + nome)
    E = sp.frames(st, 'elmo')
    Cp = sp.frames(st, 'corpo')
    out = []
    for i in range(sp.N):
        e = E[i][..., 3] > 0
        if not e.any() or not hair[i][..., 3].any():
            out.append(hair[i].copy())
            continue
        cabeca = (Cp[i][..., 3] > 0) & binary_dilation(e, iterations=3)
        out.append(sob_elmo(hair[i], e, cabeca))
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
        sp.save(st, l, boneco.seguir_cabeca(st, boneco.originais(st, l), P))


def construir(st, nome, P=None):
    P = P or boneco.carregar_plano(st)
    fonte = carregar(st, nome)
    principal(st, nome, P, fonte)
    tras(st, nome, P, fonte)
    com_elmo(st, nome)


def lista(st):
    p = dados(st, 'penteados')
    return sorted(n for n in os.listdir(p) if os.path.isdir(os.path.join(p, n))) if os.path.isdir(p) else []


if __name__ == '__main__':
    import sys
    st = sys.argv[1] if len(sys.argv) > 1 else 'guerreira'
    nomes = sys.argv[2:] or lista(st)
    P = boneco.carregar_plano(st)
    if os.path.exists(dados(st, 'originais', 'cabelo.png')):
        padrao(st, P)
    elmo_p(st)
    for n in nomes:
        construir(st, n, P)
    sp.rehash()
    print('ok', nomes)
