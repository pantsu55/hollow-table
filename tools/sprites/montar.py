"""Monta um quadro igual ao app (mesma ordem de camadas e mesmas variações do tactics.js)."""
import numpy as np
import folha as sp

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
                 'elmo': False, 'arma': 'nenhuma'}, **c)


def layers(c):
    ex = RACAS[c['raca']]
    L = (['cabelo_' + c['pent'] + '_tras'] if c['pent'] else []) + ['corpo', 'corpo_fixo']   # cabelo de trás: atrás do corpo; _fixo: olho (não muda de cor)
    if 'presas' in ex:
        L.append('presas')
    L += ['roupa', 'roupa_pele']
    hair = 'cabelo_elmo' if c['elmo'] else 'cabelo'
    if c['pent']:
        L += ['cabelo_' + c['pent'] + ('_elmo' if c['elmo'] else '')]
    else:
        L += [hair, hair + '_pele', hair + '_fixo']
    L += ['corpo_frente', 'corpo_frente_fixo', 'roupa_pele_frente', 'roupa_frente']   # braço da frente: por cima do cabelo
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
    return L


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
    return (out, who) if src else out
