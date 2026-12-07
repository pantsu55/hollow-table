"""Animações feitas por regra, sem desenho novo (dados/<conjunto>/animacoes.json):

  "pose" + "respira": todos os quadros saem de um quadro só (a pose); nos quadros com
  respira=1, do peito para cima desce 1 px (as pernas, da linha CORTE para baixo, não mexem).
  É assim no Parado e na Defesa: nada "ferve" entre os quadros.

"caminho_cabeca": posição da cabeça decidida à mão numa animação (quando o desenho da IA mexe a
  cabeça sem o corpo acompanhar, e o cabelo firme ficaria "pulando").
"saltos_cabeca": pulos de 2+ px da cabeça entre dois quadros que foram conferidos e são
  movimento de verdade (o corpo todo se move, ou a cabeça abaixa no desenho original).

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
    u = usados()
    for i in range(len(out)):
        if i not in u:
            out[i] = np.zeros_like(out[i])
    return out
