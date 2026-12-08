"""Monta um quadro igual ao app (mesma ordem de camadas e mesmas variações do tactics.js)."""
import os
import numpy as np
import folha as sp

_SEM_FECHAR = bool(os.environ.get('HT_SEM_FECHAR'))   # só para mostrar o antes nas comparações

RACAS = {'humano': [], 'elfo': ['orelha_elfo'], 'meio-elfo': ['orelha_elfo'], 'orc': ['orelha_orc', 'presas'],
         'meio-orc': ['presas'], 'tiefling': ['chifres']}
W = ['espada', 'machado', 'maca', 'cajado', 'arco', 'besta', 'pistola']
SKIN = {'orelha_elfo_elmo_p', 'orelha_orc_elmo_p', 'corpo', 'mao', 'pele_elmo', 'orelha_elfo', 'orelha_orc',
        'orelha_elfo_elmo', 'orelha_orc_elmo', 'roupa_pele', 'cabelo_pele', 'cabelo_elmo_pele', 'corpo_frente',
        'roupa_pele_frente'} | {w + '_pele' for w in W}
HAIR = {'cabelo', 'cabelo_elmo'} | {w + '_cabelo' for w in W}
RANGED = {'arco', 'besta', 'pistola'}


def cfgn(c):
    return dict({'pent': '', 'set': 'guerreira', 'raca': 'humano', 'pele': 'clara', 'cabelo': 'castanho',
                 'elmo': False, 'arma': 'nenhuma', 'nu': False, 'roupa': '', 'tecido': '', 'chapeu': ''}, **c)   # nu: sem roupa (só na revisão); roupa '': a armadura; chapeu: no lugar do elmo


def layers(c):
    ex = RACAS[c['raca']]
    L = (['cabelo_' + c['pent'] + '_tras'] if c['pent'] else []) + ['corpo', 'corpo_fixo']   # cabelo de trás: atrás do corpo; _fixo: olho (não muda de cor)
    ch = '' if c['elmo'] else c['chapeu']
    ro = rosto(c['set'], ch)   # peça do rosto (máscara): o cabelo fica inteiro e passa por cima dela
    if 'presas' in ex and not ro:   # com a máscara as presas ficam por baixo do lenço
        L.append('presas')
    R = 'roupa_' + c['roupa'] if c['roupa'] else 'roupa'
    if not c['nu']:
        L += [R, R + '_fixo', R + '_pele']   # R: o tecido (troca de cor); _fixo: couro, metal, dourado
    cob = '_elmo' if c['elmo'] else '_' + ch if ch and not ro else ''   # cabelo com elmo ou chapéu: só o que sai por baixo
    if ro:
        L += ['chapeu_' + ch, 'chapeu_' + ch + '_fixo']   # de frente: sobre a pele e a roupa, por baixo do cabelo e dos braços
    if c['pent']:
        L += ['cabelo_' + c['pent'] + cob]
    else:
        L += ['cabelo' + cob, 'cabelo' + cob + '_pele', 'cabelo' + cob + '_fixo']
    if ro:
        L += ['chapeu_' + ch + '_costas', 'chapeu_' + ch + '_costas_fixo']   # de costas (o nó): por cima do cabelo
    L += ['corpo_frente', 'corpo_frente_fixo'] + ([] if c['nu'] else [R + '_pele_frente', R + '_frente', R + '_fixo_frente'])   # braço da frente: por cima do cabelo
    ears = [x for x in ex if x.startswith('orelha_')]
    if not c['elmo']:
        L += ears
    if c['arma'] != 'nenhuma':
        L += [c['arma'], c['arma'] + '_pele'] + ([] if c['pent'] else [c['arma'] + '_cabelo'])
    else:
        L += ['mao']
    if c['elmo']:
        L += ['pele_elmo', 'elmo'] + (['elmo_p'] if c['pent'] else []) + \
             [x + '_elmo' + ('_p' if c['pent'] and c['set'] == 'guerreira' else '') for x in ears]
    if 'chifres' in ex:
        L.append('chifres_elmo' if c['elmo'] else 'chifres')
    if ch and not ro:
        L += ['chapeu_' + ch, 'chapeu_' + ch + '_fixo']   # por cima de tudo: orelha e chifre ficam por baixo da aba
    return L


_ro = {}


def rosto(st, ch):
    """o chapéu é uma peça do rosto ("rosto": true no chapeu.json)?"""
    if not ch:
        return False
    if (st, ch) not in _ro:
        import chapeus
        try:
            _ro[(st, ch)] = bool(chapeus.info(st, ch).get('rosto'))
        except FileNotFoundError:
            _ro[(st, ch)] = False
    return _ro[(st, ch)]


_tg = {}


def folha_da_camada(c, l):
    """a folha da camada já na cor escolhida (a troca de cor é feita aqui, igual ao app)"""
    sd = sp.MAN['sets'][c['set']]
    k = sd.get('tinge', {}).get(l)
    v = None
    if k == 'pele' and c['pele'] != 'clara':
        v = c['pele']
    elif k == 'cabelo' and c['cabelo'] != 'castanho':
        v = c['cabelo']
    elif k and k.startswith(('roupa', 'chapeu')) and c['tecido']:
        v = c['tecido']
    g = sp.grid(c['set'], l)
    if v is None or g is None:
        return g
    key = (c['set'], l, v)
    if key not in _tg:
        import cores
        mapa = cores.ler_mapa(sp.MAN['cores'][c['set']][k][v])
        _tg[key] = cores.aplicar(g, mapa, sd.get('clarao', {}).get(l, []))
    return _tg[key]


def frame(c, anim, d, k, src=False):
    c = cfgn(c)
    if anim == 'Attack' and c['arma'] in RANGED:
        anim = 'Shoot'
    fi = sp.idx(anim, d, k)
    C = sp.C
    out = np.zeros((64, 64, 4), np.uint8)
    who = np.full((64, 64), '', object)
    for l in layers(c):
        g = folha_da_camada(c, l)
        if g is None:
            continue
        f = g[(fi // C) * 64:(fi // C + 1) * 64, (fi % C) * 64:(fi % C + 1) * 64]
        m = f[..., 3] > 0
        out[m] = f[m]
        who[m] = l
    if not _SEM_FECHAR:
        fechar_furos_quadro(out, who)
    return (out, who) if src else out


def fechar_furos_quadro(out, who=None):
    """furo de 1 pixel (vazio com os 4 vizinhos cheios, onde duas peças quase se encostam): vira a cor
    mais escura entre os vizinhos, como um contorno. Igual ao app (tactics.js, fillHoles)."""
    from util import furos
    h = furos(out[..., 3] > 0)
    if not h.any():
        return 0
    src = out.copy()
    for y, x in zip(*np.nonzero(h)):
        viz = ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1))
        p = min(range(4), key=lambda j: (int(src[viz[j]][0]) + int(src[viz[j]][1]) + int(src[viz[j]][2]), j))
        out[y, x, :3] = src[viz[p]][:3]
        out[y, x, 3] = 255
        if who is not None:
            who[y, x] = 'furo'
    return int(h.sum())
