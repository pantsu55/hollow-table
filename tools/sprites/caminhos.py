"""Onde ficam as coisas.

SPR   = sprites/tactics do app (as folhas que o jogo carrega)
DADOS = tools/sprites/dados (o que é fonte: originais, desenhos, posições da cabeça...)

A variável de ambiente HT_SPRITES troca a pasta de sprites por outra
(usado para testar sem mexer nos arquivos do app).
"""
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(AQUI, '..', '..'))
SPR = os.path.join(os.environ.get('HT_SPRITES') or os.path.join(REPO, 'sprites', 'tactics'), '')
DADOS = os.path.join(AQUI, 'dados')


def dados(*p):
    return os.path.join(DADOS, *p)
