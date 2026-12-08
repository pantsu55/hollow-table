"""Refaz tudo que é gerado, na ordem certa:

    python3 construir.py guerreira [plano]

1. boneco: corpo e roupa em peças (com "plano": recalcula antes a posição da cabeça)
2. acessórios: orelhas, presas, chifres e elmo seguindo a cabeça
3. penteados: cabelo padrão, borda do elmo e todos os penteados de dados/<conjunto>/penteados
4. roupas (dados/<conjunto>/roupas) e chapéus (dados/<conjunto>/chapeus, com o cabelo de cada penteado)
5. manifest.json
Depois: python3 conferir.py
"""
import sys
import folha as sp
import boneco
import acessorios
import penteado
import roupas
import chapeus


def construir(st, plano=False):
    if plano:
        boneco.salvar_plano(boneco.plano(st), st)
    P = boneco.carregar_plano(st)
    out, outF = boneco.construir(P, st)
    boneco.gravar(out, outF, st)
    acessorios.construir(st, P)
    import os
    from caminhos import dados
    if os.path.exists(dados(st, 'originais', 'cabelo.png')):
        penteado.padrao(st, P)
    penteado.elmo_p(st)
    for n in penteado.lista(st):
        penteado.construir(st, n, P)
    for n in roupas.lista(st):
        roupas.construir(st, n, P)
    for n in chapeus.lista(st):        # depois dos penteados: faz o cabelo de cada um com o chapéu
        chapeus.construir(st, n, P)
    sp.rehash()


if __name__ == '__main__':
    st = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != 'plano' else 'guerreira'
    construir(st, 'plano' in sys.argv)
    print('ok', st)
