"""Animações feitas por regra, sem desenho novo (dados/<conjunto>/animacoes.json):

  "pose" + "respira": todos os quadros saem de um quadro só (a pose); nos quadros com
  respira=1, do peito para cima desce 1 px (as pernas, da linha CORTE para baixo, não mexem).
  É assim no Parado e na Defesa: nada "ferve" entre os quadros.

"caminho_cabeca": posição da cabeça decidida à mão numa animação (quando o desenho da IA mexe a
  cabeça sem o corpo acompanhar, e o cabelo firme ficaria "pulando").
"saltos_cabeca": pulos de 2+ px da cabeça entre dois quadros que foram conferidos e são
  movimento de verdade (o corpo todo se move, ou a cabeça abaixa no desenho original).
"rosto_de": quadros em que a cabeça girava no desenho original e que agora usam a cabeça (com o
  rosto) de outro quadro da mesma animação, no lugar onde a cabeça está (o dano de frente).

Clarão do dano (quadro 0 do dano): é sempre o quadro 1 em branco, em todas as camadas geradas,
com as cores do clarão original (branco()).

O quadro escolhido como pose tem que ter respira=0 (assim aplicar a regra de novo não muda nada).
Quadros que nenhuma animação usa ficam vazios.

Cabelo e tudo que é preso à cabeça seguem o caminho da cabeça (plano), que nos quadros com
respiração já desce 1 px inteiro.
"""
import json
import numpy as np
import folha as sp
from caminhos import dados

CORTE = 44


def regras(st):
    R = {a: r for a, r in json.load(open(dados(st, 'animacoes.json'))).items() if a in sp.A}
    for a, r in R.items():
        for d, p in r['pose'].items():
            assert r['respira'][p] == 0, f'{st} {a} {d}: o quadro da pose ({p}) tem que ter respira=0'
        assert len(r['respira']) == sp.nfr(a, 'DL'), f'{st} {a}: respira com tamanho errado'
    return R


def caminho_fixo(st):
    """"caminho_cabeca": {"Walk UL": {"quadros": [[dy, dx], ...], "motivo": "..."}}: posição da cabeça
    decidida à mão (em vez da que o desenho da IA sugere) -> {(anim, dir): [(dy, dx), ...]}"""
    C = json.load(open(dados(st, 'animacoes.json'))).get('caminho_cabeca', {})
    out = {}
    for k, v in C.items():
        an, d = k.split()
        assert len(v['quadros']) == sp.nfr(an, d), f'{st} {k}: número de quadros errado'
        out[(an, d)] = [tuple(x) for x in v['quadros']]
    return out


def rosto_de(st):
    """"rosto_de": {"Hurt DL": {"quadros": {"1": 3, "2": 3}, "motivo": "..."}} -> {(dir, anim, k): k_origem}"""
    C = json.load(open(dados(st, 'animacoes.json'))).get('rosto_de', {})
    out = {}
    for key, v in C.items():
        an, d = key.split()
        for k, ko in v['quadros'].items():
            out[(d, an, int(k))] = int(ko)
    return out


_BR = {}


def _pares_clarao(st):
    """cores do dano 1 -> cores do clarão, nos desenhos originais (corpo e roupa, DL e UL)"""
    if st not in _BR:
        from PIL import Image
        g = {l: np.array(Image.open(dados(st, 'originais', l + '.png')).convert('RGBA')) for l in ('corpo', 'roupa')}

        def cel(a, i):
            return a[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64]
        src, dst = [], []
        for d in ('DL', 'UL'):
            comp = {}
            for k in (0, 1):
                o = np.zeros((64, 64, 4), np.uint8)
                for l in ('corpo', 'roupa'):
                    f = cel(g[l], sp.idx('Hurt', d, k))
                    m = f[..., 3] > 0
                    o[m] = f[m]
                comp[k] = o
            m = (comp[0][..., 3] > 0) & (comp[1][..., 3] > 0)
            src.append(comp[1][m][:, :3].astype(int))
            dst.append(comp[0][m][:, :3].astype(int))
        _BR[st] = (np.concatenate(src), np.concatenate(dst), {})
    return _BR[st]


def branco(st, f):
    """o quadro em branco do clarão: cada cor vira a cor de clarão da cor mais parecida dos originais"""
    src, dst, memo = _pares_clarao(st)
    o = f.copy()
    for y, x in zip(*np.nonzero(f[..., 3] > 0)):
        c = tuple(int(v) for v in f[y, x, :3])
        if c not in memo:
            memo[c] = dst[np.argmin(np.abs(src - np.array(c)).sum(1))]
        o[y, x, :3] = memo[c]
    return o


def saltos_ok(st):
    return json.load(open(dados(st, 'animacoes.json'))).get('saltos_cabeca', {})


def respirar(f, b):
    if not b:
        return f.copy()
    g = np.zeros_like(f)
    g[1:CORTE] = f[0:CORTE - 1]
    g[CORTE:] = f[CORTE:]
    return g


def usados():
    """índices dos quadros que alguma animação usa"""
    s = set()
    for st_, n, _ in sp.MAN['anims'].values():
        s.update(range(st_, st_ + n))
    return s


def aplicar(st, fr, respiracao=True):
    """fr: os quadros de uma camada (todos). Devolve a camada com as animações por regra.
    respiracao=False: só limpa os quadros sem uso (para camadas que seguem o caminho da cabeça)."""
    out = [f.copy() for f in fr]
    if respiracao:
        for a, r in regras(st).items():
            for d, mir in sp.ESPELHO.items():
                base = fr[sp.idx(a, d, r['pose'][d])]
                for k, b in enumerate(r['respira']):
                    f = respirar(base, b)
                    out[sp.idx(a, d, k)] = f
                    out[sp.idx(a, mir, k)] = f[:, ::-1].copy()
    for d in sp.D:                                 # clarão: o quadro 1 do dano em branco
        out[sp.idx('Hurt', d, 0)] = branco(st, out[sp.idx('Hurt', d, 1)])
    u = usados()
    for i in range(len(out)):
        if i not in u:
            out[i] = np.zeros_like(out[i])
    return out
