"""Peças presas à cabeça que não são cabelo: orelhas, presas, chifres e elmo.

Cada uma é o desenho do Parado 0 de cada direção seguindo o caminho da cabeça (boneco.seguir_cabeca),
como os penteados: nada fica fora do lugar nem "pula" em relação à cabeça.
Fontes: dados/<conjunto>/originais/<camada>.png (as camadas originais, quadro a quadro; dos quadros
especiais vale o desenho original).
"""
import os
import folha as sp
import boneco
from caminhos import dados

CAMADAS = ('orelha_elfo', 'orelha_orc', 'presas', 'chifres', 'elmo', 'chifres_elmo',
           'orelha_elfo_elmo', 'orelha_orc_elmo', 'orelha_elfo_elmo_p', 'orelha_orc_elmo_p', 'pele_elmo')


def construir(st, P=None):
    P = P or boneco.carregar_plano(st)
    feitas = []
    for l in CAMADAS:
        if os.path.exists(dados(st, 'originais', l + '.png')):
            sp.save(st, l, boneco.seguir_cabeca(st, boneco.originais(st, l), P))
            feitas.append(l)
    return feitas


if __name__ == '__main__':
    import sys
    st = sys.argv[1] if len(sys.argv) > 1 else 'guerreira'
    print('ok', construir(st))
    sp.rehash()
