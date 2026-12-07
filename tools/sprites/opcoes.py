"""Prévia das opções de um penteado novo, para escolher antes de gastar com a queda e o dano.

    python3 opcoes.py opcoes.json [saida.html] [rodada.json]

opcoes.json: {"intro": "...", "conjuntos": {"<conjunto>": [{"chave": "curtoA", "nome": "Curto A: chanel",
              "texto": "inspiração, observações", "desenho": "caminho/desenho.png"}, ...]}}
  desenho.png: DL e UL lado a lado (as rotações SW e NW do item do PixelLab, 60x60 cada)

Cada opção vira um penteado de verdade (o desenho seguindo a cabeça, com a parte de trás calculada e
a versão com elmo), numa CÓPIA dos sprites: nada muda no app nem em dados/. A página de revisão sai
com todas as opções no testador. Na queda e no começo do dano a opção fica sem cabelo, porque esses
quadros só são feitos (dress_animation) depois da escolha.

No topo da página vai um cartão por opção: parada de frente e de costas, nas cores padrão e de contraste
(sem rodada.json, os cartões são montados a partir do opcoes.json).
"""
import json
import os
import shutil
import sys
import tempfile
from collections import defaultdict

AQUI = os.path.dirname(os.path.abspath(__file__))
REAL = os.path.join(AQUI, '..', '..', 'sprites', 'tactics')
TMP = tempfile.mkdtemp(prefix='ht_opcoes_')
shutil.copytree(REAL, TMP, dirs_exist_ok=True)
os.environ['HT_SPRITES'] = TMP          # antes de importar: tudo lê e grava na cópia

import numpy as np                        # noqa: E402
from PIL import Image                     # noqa: E402
import folha as sp                        # noqa: E402
import boneco                             # noqa: E402
import montar                             # noqa: E402
import penteado                           # noqa: E402
import revisao                            # noqa: E402

CONTRASTE = dict(pele='azulada', cabelo='ruivo')


def montar_opcao(st, chave, desenho, P):
    des = np.array(Image.open(desenho).convert('RGBA'))
    n = des.shape[1] // 2
    vazio = defaultdict(lambda: np.zeros((64, 64, 4), np.uint8))
    fonte = penteado.preparar(st, dict(info={'base': 'pelado'}, rot=[des[:, :n], des[:, n:]], esp={}, tras=None))
    fonte['esp'] = {'DL': vazio, 'UL': vazio}
    penteado.principal(st, chave, P, fonte)
    penteado.tras(st, chave, P, fonte)
    penteado.com_elmo(st, chave)


def quadro_parado(st, chave, d, extra=None):
    c = dict(set=st, pent=chave, **(extra or {}))
    f = montar.frame(c, 'Idle', d, 0)
    return f[4:56, 8:56]


def imagem_da_opcao(st, chave, saida):
    """frente e costas nas cores padrão, depois nas de contraste (pele azulada, cabelo ruivo)"""
    tiles = [quadro_parado(st, chave, d) for d in ('DL', 'UL')] + \
            [quadro_parado(st, chave, d, CONTRASTE) for d in ('DL', 'UL')]
    im = Image.fromarray(np.concatenate(tiles, 1))
    fundo = Image.new('RGBA', im.size, (43, 41, 48, 255))
    fundo.alpha_composite(im)
    fundo.resize((im.width * 4, im.height * 4), Image.NEAREST).save(saida)
    return saida


def main(spec_path, saida='/tmp/revisao/opcoes.html', rodada=None):
    spec = json.load(open(spec_path))
    conj = spec['conjuntos']
    for st, lista in conj.items():
        P = boneco.carregar_plano(st)
        for o in lista:
            montar_opcao(st, o['chave'], o['desenho'], P)
    sp.rehash()
    pasta = os.path.dirname(saida)
    os.makedirs(pasta, exist_ok=True)
    cartoes = []
    for st, lista in conj.items():
        for o in lista:
            img = imagem_da_opcao(st, o['chave'], os.path.join(pasta, f'opcao_{st}_{o["chave"]}.png'))
            cartoes.append(dict(titulo=f'{st.capitalize()}: {o["nome"]}', texto=o.get('texto', ''), imagem=img))
        revisao.PENTS_TODOS[st] = revisao.PENTS_TODOS[st] + [[o['chave'], o['nome']] for o in lista]
    if not rodada:
        rodada = os.path.join(pasta, 'opcoes_rodada.json')
        json.dump(dict(intro=spec.get('intro', ''), cartoes=cartoes), open(rodada, 'w'), ensure_ascii=False, indent=1)
    revisao.montar(saida, rodada)
    print('cópia dos sprites:', TMP)


if __name__ == '__main__':
    main(*sys.argv[1:])
