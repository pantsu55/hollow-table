#!/usr/bin/env python3
"""Monta a arte do construtor de mapas (../arte.js) a partir das folhas do PixelLab em fontes/.

Saem duas imagens, embutidas em base64: `sprites` (árvores, plantas, objetos, miniaturas e chamas, cada um recortado no
contorno) e `solidos` (texturas que se repetem no chão, nas paredes e nos telhados; 16 pontos por casa do mapa).
As recolorações (grama seca, lama, pântano, ardósia, masmorra...) saem das texturas do PixelLab, trocando a paleta.
Uso: python3 montar_arte.py
"""
import base64, io, json, os, warnings
import numpy as np
from PIL import Image
warnings.filterwarnings('ignore')
AQUI = os.path.dirname(os.path.abspath(__file__)); F = AQUI + '/fontes/'
rng = np.random.default_rng(7)

# ------------------------------------------------------------------ folhas
FOLHAS = {'folhosa': ('arvores_folhosas', 128, 128), 'conifera': ('arvores_coniferas', 128, 128), 'variada': ('arvores_variadas', 128, 128),
          'gigante': ('arvores_gigantes', 168, 168), 'medio': ('medios', 84, 84), 'grande': ('grandes', 64, 64), 'pessoa': ('altura_pessoa', 48, 48),
          'o32': ('objetos32', 32, 32), 'n32': ('natureza32', 32, 32), 'o24': ('objetos24', 24, 24), 'n16': ('natureza16', 16, 16),
          'm16': ('miudezas16', 16, 16), 'porta': ('portas', 16, 40), 'janela': ('janelas', 20, 20)}
_im = {}
def quadro(folha, i):
    nome, w, h = FOLHAS[folha]
    im = _im.setdefault(nome, Image.open(F + nome + '.png').convert('RGBA'))
    c = im.width // w
    q = im.crop((i % c * w, i // c * h, i % c * w + w, i // c * h + h))
    a = np.array(q); a[a[..., 3] < 128] = 0; a[a[..., 3] >= 128, 3] = 255
    return Image.fromarray(a)

# ------------------------------------------------------------------ catálogo dos sprites
# nome: (folha, índice, base) - base: quantos pontos do pé ficam na frente do centro da casa (a metade da "sola" do objeto)
S = {
 # árvores (de 78 a 162 pontos de altura; uma pessoa tem 40)
 'carvalho': ('folhosa', 0, 14), 'carvalho_alto': ('folhosa', 1, 8), 'carvalho_torto': ('folhosa', 2, 12), 'tilia': ('folhosa', 3, 6),
 'pinheiro': ('conifera', 0, 4), 'abeto': ('conifera', 1, 5), 'pinho': ('conifera', 2, 4), 'abeto_azul': ('conifera', 3, 4),
 'arvore_morta': ('variada', 0, 8), 'salgueiro': ('variada', 1, 8), 'betula': ('variada', 2, 5), 'bordo': ('variada', 3, 7),
 'anciao': ('gigante', 0, 20), 'faia': ('gigante', 1, 9), 'sequoia': ('gigante', 2, 12), 'arvore_oca': ('gigante', 3, 14),
 'macieira': ('medio', 0, 7), 'arvorinha': ('medio', 1, 4), 'betulinha': ('medio', 2, 3), 'pinheirinho': ('medio', 3, 3), 'galho_seco': ('medio', 4, 4),
 'cipreste': ('medio', 5, 2), 'outono': ('medio', 6, 3), 'cerejeira': ('medio', 7, 5), 'palmeira': ('medio', 8, 4),
 # plantas
 'arbusto': ('n32', 0, 6), 'arbusto_baixo': ('n32', 1, 5), 'arbusto_escuro': ('n32', 2, 6), 'arbusto_frutas': ('n32', 3, 6), 'arbusto_flor': ('n32', 4, 6),
 'roseira': ('n32', 5, 6), 'espinheiro': ('n32', 6, 5), 'moita_seca': ('n32', 7, 5), 'samambaia': ('n32', 8, 6), 'capim': ('n32', 10, 4), 'capim_seco': ('n32', 11, 4),
 'taboa': ('n32', 12, 4), 'hortensia': ('n32', 62, 6), 'pinheiro_anao': ('n32', 61, 4), 'planta_brejo': ('n32', 60, 6), 'arbusto_vermelho': ('n32', 58, 6),
 'arbusto_laranja': ('n32', 59, 6), 'arbusto_neve': ('n32', 56, 6), 'hera': ('n32', 53, 8), 'silvado': ('grande', 8, 9), 'arbusto_morto': ('n32', 45, 3),
 'tufo': ('n16', 0, 2), 'capinzinho': ('n16', 1, 2), 'tufo_seco': ('n16', 2, 2), 'papoulas': ('n16', 3, 2), 'flores_amarelas': ('n16', 4, 2), 'flores_azuis': ('n16', 5, 2),
 'margaridas': ('n16', 6, 2), 'lavanda': ('n16', 7, 2), 'flores_rosa': ('n16', 8, 2), 'flores_laranja': ('n16', 9, 2), 'cogumelo': ('n16', 10, 2), 'cogumelos': ('n16', 11, 2),
 'cogumelos_marrons': ('n16', 12, 3), 'cogumelos_azuis': ('n16', 13, 3), 'cogumelos_palidos': ('n16', 14, 2), 'samambainha': ('n16', 15, 3), 'trevo': ('n16', 16, 4),
 'moitinha': ('n16', 17, 3), 'moitinha_frutas': ('n16', 18, 3), 'graveto_seco': ('n16', 19, 2), 'juncos': ('n16', 33, 2), 'planta_escura': ('n16', 52, 3),
 'cogumelo_gigante': ('grande', 10, 5), 'cogumelos_gigantes': ('medio', 13, 8),
 # pedras, troncos, cristais
 'pedra': ('n32', 23, 7), 'pedras': ('n32', 24, 7), 'pedra_musgo': ('n32', 25, 8), 'pedra_chata': ('n32', 26, 8), 'pedregulhos': ('n32', 27, 7), 'arenito': ('n32', 28, 7),
 'pedra_neve': ('n32', 57, 7), 'rochedo': ('grande', 0, 16), 'rochedo_musgo': ('grande', 1, 15), 'rocha_pontuda': ('grande', 2, 10), 'rochedos': ('grande', 3, 13), 'pico': ('medio', 14, 12),
 'pedrinha': ('n16', 20, 3), 'pedrinhas': ('n16', 21, 3), 'pedrinha_musgo': ('n16', 22, 4), 'pedrinha_marrom': ('n16', 24, 3),
 'toco': ('n32', 29, 7), 'toco_musgo': ('n32', 30, 7), 'toco_machado': ('n32', 31, 7), 'tronco': ('n32', 32, 6), 'tronco_caido': ('grande', 4, 9), 'toco_oco': ('grande', 7, 13),
 'galho': ('n16', 26, 5), 'folhas_secas': ('n16', 29, 6), 'raizes': ('n32', 38, 9),
 'cristal_verde': ('n32', 46, 5), 'cristal_roxo': ('n32', 47, 5), 'cristal_azul': ('n32', 48, 5), 'cristais_grandes': ('medio', 15, 10),
 'nenufar': ('n32', 33, 12), 'nenufares': ('n32', 34, 11), 'nenufar1': ('n16', 30, 5), 'nenufar2': ('n16', 31, 5),
 'estalagmite': ('n32', 49, 4), 'estalagmites': ('n32', 50, 4), 'menir': ('grande', 11, 5), 'runa': ('o24', 36, 4), 'cacto': ('n16', 47, 2),
 # roça
 'trigo': ('n32', 41, 3), 'milho': ('n32', 42, 3), 'parreira': ('n32', 43, 3), 'tomates': ('n32', 52, 3), 'girassois': ('n32', 55, 3),
 'repolho': ('n16', 34, 4), 'abobora': ('n16', 35, 4), 'cenouras': ('n16', 36, 3), 'triguinho': ('n16', 37, 2), 'brotos': ('n16', 38, 2), 'alface': ('n16', 57, 4), 'morangos': ('n16', 56, 3),
 # vila
 'barril': ('o24', 0, 3), 'barril_agua': ('o24', 1, 3), 'barril_deitado': ('o24', 2, 4), 'barril_macas': ('o24', 3, 3), 'barris': ('pessoa', 6, 5), 'caixotes': ('pessoa', 7, 7),
 'saco': ('o24', 4, 4), 'sacos': ('o24', 5, 5), 'saco_batatas': ('o24', 6, 4), 'sacaria': ('pessoa', 8, 9), 'pote': ('o24', 7, 4), 'anfora': ('o24', 8, 2), 'pote_quebrado': ('o24', 9, 5),
 'lenha': ('o24', 14, 5), 'toras': ('pessoa', 13, 9), 'fardo': ('o24', 15, 6), 'feno': ('o24', 16, 6), 'palheiro': ('grande', 9, 9), 'roda': ('o24', 42, 2),
 'cocho': ('o24', 43, 4), 'tina': ('o24', 44, 4), 'batedeira': ('o24', 45, 2), 'roca': ('o24', 46, 3), 'cx_verdura': ('o24', 48, 5), 'cx_peixe': ('o24', 49, 5), 'cx_garrafas': ('o24', 50, 5),
 'cesto_roupa': ('o24', 52, 4), 'galinheiro': ('o24', 53, 5), 'colmeia': ('o24', 33, 4), 'rebolo': ('o24', 13, 3), 'bigorna': ('o24', 12, 4), 'fole': ('o24', 63, 4), 'pa_terra': ('o24', 61, 5),
 'placa': ('pessoa', 0, 2), 'boneco_treino': ('pessoa', 1, 2), 'estandarte_v': ('pessoa', 3, 2), 'estandarte_a': ('pessoa', 4, 2), 'espantalho': ('pessoa', 5, 2),
 'poco_baixo': ('pessoa', 11, 10), 'poco': ('grande', 6, 9), 'fonte': ('grande', 14, 14), 'poste': ('grande', 15, 1), 'forno': ('pessoa', 15, 9), 'alvo': ('o24', 26, 2),
 'galinha': ('o24', 54, 1), 'galinha_marrom': ('o24', 55, 1), 'porco': ('o24', 56, 3), 'ovelha': ('o24', 57, 3), 'cabra': ('o24', 58, 3), 'gato': ('o24', 59, 4), 'cachorro': ('o24', 60, 4),
 'vaso_planta': ('o24', 31, 3), 'arvore_vaso': ('o24', 32, 2), 'vaso_flores': ('m16', 53, 2),
 # estátuas, ruínas e cemitério
 'estatua': ('grande', 5, 5), 'anjo': ('medio', 10, 5), 'demonio': ('medio', 12, 6), 'obelisco': ('medio', 11, 7), 'coluna': ('grande', 13, 4), 'coluna_quebrada': ('grande', 12, 10),
 'toco_coluna': ('n32', 51, 5), 'entulho': ('o24', 34, 5), 'tabuas_quebradas': ('o24', 35, 6), 'lapide': ('o24', 27, 2), 'cruz': ('o24', 28, 2), 'lapide_torta': ('o24', 29, 3),
 'urna': ('o24', 30, 2), 'pedestal': ('o24', 37, 4), 'totem': ('pessoa', 14, 4),
 # masmorra e interiores
 'candelabro': ('o24', 17, 2), 'atril': ('o24', 18, 2), 'tesouro': ('o24', 19, 5), 'cranios': ('o24', 20, 4), 'esqueleto': ('o24', 21, 8), 'braseiro': ('o24', 22, 5), 'braseiro_pe': ('o24', 23, 3),
 'fogueira': ('o24', 24, 6), 'caldeirao': ('o24', 10, 4), 'caldeirao_verde': ('o24', 11, 4), 'tripe': ('o24', 25, 3), 'ovos': ('o24', 38, 5), 'gaiola': ('o24', 39, 3), 'gaiola_esqueleto': ('pessoa', 9, 5),
 'armadura': ('pessoa', 2, 3), 'tocheiro': ('pessoa', 10, 3), 'grilhoes': ('pessoa', 12, 2), 'armas': ('o24', 41, 3), 'mesinha': ('o24', 40, 3), 'tapete_rolo': ('o24', 51, 6),
 'caveira_chifre': ('n32', 35, 4), 'ossada': ('n32', 37, 7), 'ossos': ('m16', 33, 5), 'cranio': ('m16', 31, 3), 'teia': ('m16', 59, 6),
 # em cima da mesa e pelo chão
 'balde': ('m16', 0, 2), 'cesto_pao': ('m16', 1, 3), 'cesto_macas': ('m16', 2, 3), 'jarro': ('m16', 6, 2), 'vaso_azul': ('m16', 5, 2), 'garrafa': ('m16', 7, 1), 'caneca': ('m16', 8, 2), 'canecas': ('m16', 9, 2),
 'assado': ('m16', 10, 4), 'queijo_pao': ('m16', 11, 4), 'sopa': ('m16', 12, 3), 'pao': ('m16', 14, 4), 'queijo': ('m16', 15, 4), 'pocao_v': ('m16', 16, 2), 'pocao_a': ('m16', 17, 2), 'pocao_g': ('m16', 18, 2),
 'pocoes': ('m16', 19, 3), 'vela': ('m16', 20, 2), 'velas': ('m16', 21, 3), 'lampiao': ('m16', 22, 2), 'livros': ('m16', 23, 3), 'livro': ('m16', 24, 4), 'livro_aberto': ('m16', 25, 4), 'pergaminho': ('m16', 26, 4),
 'mapa': ('m16', 27, 5), 'pena': ('m16', 28, 3), 'ampulheta': ('m16', 29, 2), 'bola_cristal': ('m16', 30, 2), 'moedas': ('m16', 34, 4), 'saco_ouro': ('m16', 35, 3), 'calice': ('m16', 36, 1), 'coroa': ('m16', 37, 3),
 'elmo': ('m16', 41, 3), 'escudo': ('m16', 42, 5), 'espada': ('m16', 43, 6), 'banquinho': ('m16', 49, 3), 'cacos': ('m16', 58, 5), 'correntes': ('m16', 48, 6), 'alaude': ('m16', 54, 6), 'mochila': ('m16', 63, 3),
}
def recorta(q):
    b = q.getbbox(); return q.crop(b)
SPR = {}
for k, (f, i, b) in S.items(): SPR[k] = (recorta(quadro(f, i)), b, 1)

# miniaturas do jogo (só o quadro parado, de frente e de costas) e a chama dos efeitos do combate
COMB = AQUI + '/../../combate/'
sh = json.load(open(COMB + 'sheets.json'))
MINI = {}
for k in ['zarek', 'vesh', 'ilyra', 'senna', 'pip', 'rask', 'goblin', 'zumbi']:
    im = Image.open(io.BytesIO(base64.b64decode(sh[k]['src'].split(',')[1]))).convert('RGBA')
    n = sh[k]['n']['idle']; passo = max(1, n // 4); idx = list(range(0, n, passo))
    qs = [[im.crop((c * 64, l * 64, c * 64 + 64, l * 64 + 64)) for c in idx] for l in (0, 1)]
    bb = [q.getbbox() for l in qs for q in l]; bx = (min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb))
    for l, nome in ((0, 'F'), (1, 'C')):
        t = Image.new('RGBA', ((bx[2] - bx[0]) * len(idx), bx[3] - bx[1]))
        for j, q in enumerate(qs[l]): t.paste(q.crop(bx), (j * (bx[2] - bx[0]), 0))
        SPR['mini_%s_%s' % (k, nome)] = (t, bx[3] - 49, len(idx))
    MINI[k] = {'px': 32 - bx[0], 'dur': sum(sh[k]['dur']['idle']) // len(idx)}
fx = json.load(open(COMB + 'fx/meta.json'))['chama']
_c = Image.open(COMB + 'fx/chama.png').convert('RGBA'); _k = _c.width // fx['w']; _t = Image.new('RGBA', (fx['w'] * fx['n'], fx['h']))
for i in range(fx['n']): _t.paste(_c.crop((i % _k * fx['w'], i // _k * fx['h'], (i % _k + 1) * fx['w'], (i // _k + 1) * fx['h'])), (i * fx['w'], 0))
SPR['chama'] = (_t, fx['h'] - fx['ay'], fx['n'])

# ------------------------------------------------------------------ texturas dos sólidos
def tex(n): return np.array(Image.open(F + 'tx_' + n + '.png').convert('RGB'))
def hexa(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def recor(a, novas):
    """troca a paleta: as cores da textura, da mais escura para a mais clara, viram as da lista (interpolando)"""
    cs = sorted({tuple(c) for c in a.reshape(-1, 3)}, key=lambda c: c[0] * .3 + c[1] * .59 + c[2] * .11)
    nv = np.array([hexa(c) for c in novas], float); out = np.zeros_like(a)
    for i, c in enumerate(cs):
        t = i / max(1, len(cs) - 1) * (len(nv) - 1); j = min(int(t), len(nv) - 2); k = nv[j] + (nv[j + 1] - nv[j]) * (t - j)
        out[(a == c).all(-1)] = np.round(k)
    return out
def mult(a, k): return np.clip(a * np.array(k), 0, 255).astype(np.uint8)
X = {}
for n in ['grama', 'mata', 'terra', 'areia', 'neve', 'rocha', 'calcada', 'laje', 'assoalho', 'lavoura', 'agua', 'telha', 'palha', 'pedra', 'tabua', 'solo']: X[n] = tex(n)
X['grama'] = recor(X['grama'], ['#477f2e', '#5a9839', '#74b346', '#97cc5a'])   # um tom mais clara, perto da grama do combate
X['mata'] = mult(X['mata'], (1.5, 1.42, 1.3))                     # a original é escura demais ao lado da grama
X['seca'] = recor(X['grama'], ['#7f7334', '#a29047', '#bba65a', '#d8c679'])
X['lama'] = recor(X['terra'], ['#3a2c22', '#4a3829', '#594432', '#6d5742'])
X['pantano'] = recor(X['agua'], ['#2c4030', '#3a5238', '#4f6a46', '#7d9860'])
X['lava'] = recor(X['agua'], ['#a82a10', '#d9501a', '#f08a2a', '#ffd76a'])
X['gelo'] = recor(X['neve'], ['#9cc4dc', '#b4d6e8', '#cfe8f4', '#f2fbff'])
X['ardosia'] = recor(X['telha'], ['#1c2430', '#33435a', '#3f526d', '#4a5f7c', '#58708f', '#7089a6'])
X['madeirite'] = recor(X['telha'], ['#24170f', '#4a3220', '#5a3d27', '#66472e', '#735236', '#8a6644'])
X['telha_verde'] = recor(X['telha'], ['#1b2a20', '#33503a', '#3f6146', '#4a7050', '#577f5c', '#6f976f'])
X['masmorra'] = recor(X['pedra'], ['#1b1a22', '#35333f', '#3f3d4a', '#4b4957', '#595766', '#6c6a79'])
X['laje_escura'] = recor(X['laje'], ['#26242e', '#45434f', '#4e4c59', '#585664', '#67656f'])
X['solo_areia'] = recor(X['solo'], ['#8a6f45', '#a78a58', '#b99b66', '#c8ac78', '#dcc595'])
X['rocha_escura'] = mult(X['rocha'], (.62, .6, .72))
X['muralha'] = X['pedra']

def ruido(w, h, cel, n=1):
    """ruído de valor que se repete nas bordas, de 0 a 1"""
    g = rng.random((h // cel, w // cel)); out = np.zeros((h, w))
    for y in range(h):
        for x in range(w):
            fx, fy = x / cel, y / cel; x0, y0 = int(fx), int(fy); tx, ty = fx - x0, fy - y0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty)
            a = g[y0 % g.shape[0], x0 % g.shape[1]]; b = g[y0 % g.shape[0], (x0 + 1) % g.shape[1]]; c = g[(y0 + 1) % g.shape[0], x0 % g.shape[1]]; d = g[(y0 + 1) % g.shape[0], (x0 + 1) % g.shape[1]]
            out[y, x] = (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty
    return out
def reboco(w, h, cores):
    r = ruido(w, h, 8) * .65 + ruido(w, h, 4) * .35; a = np.zeros((h, w, 3), np.uint8); c = [hexa(k) for k in cores]
    a[:] = c[1]; a[r < .36] = c[0]; a[r > .64] = c[2]
    return a
CAL = ['#cdbd98', '#ddcfac', '#e9ddbf']
X['reboco'] = reboco(48, 48, CAL)
X['reboco_int'] = reboco(48, 48, ['#b9a888', '#c7b797', '#d2c4a5'])
MAD = [hexa(c) for c in ('#241509', '#3d2616', '#573822', '#6f4c2f', '#8a6240')]      # viga: contorno, sombra, meio, claro, fio de luz
def viga(a, x0, y0, x1, y1):
    """viga de madeira escura: contorno embaixo e à direita, luz em cima e à esquerda, veios"""
    h, w = a.shape[:2]
    for y in range(max(0, y0), min(h, y1 + 1)):
        for x in range(max(0, x0), min(w, x1 + 1)):
            c = MAD[2]
            if y == y0 or x == x0: c = MAD[3]
            if y == y1 or x == x1: c = MAD[1]
            deit = (x1 - x0) > (y1 - y0); v = (x * 7 + y * 3) % 11 if deit else (y * 7 + x * 3) % 11
            if c == MAD[2] and v == 0: c = MAD[1]
            a[y, x] = c
def diagonal(a, x0, y0, x1, y1):
    n = max(abs(x1 - x0), abs(y1 - y0))
    for i in range(n + 1):
        x = round(x0 + (x1 - x0) * i / n); y = round(y0 + (y1 - y0) * i / n)
        for k, c in ((-1, MAD[3]), (0, MAD[2]), (1, MAD[2]), (2, MAD[1])):
            if 0 <= y + k < a.shape[0] and 0 <= x < a.shape[1]: a[y + k, x] = c
def enxaimel(kind, terreo):
    """módulo de parede de 1 casa de largura (16) por 1 andar (48): barrote em cima, travessa, esteios nos lados e base de pedra no térreo"""
    a = reboco(16, 48, CAL); fim = 40 if terreo else 48
    a[5:7, :] = hexa('#b9a883')                                    # sombra embaixo do barrote
    if kind == 'esq': diagonal(a, 2, fim - 5, 13, 26)
    if kind == 'dir': diagonal(a, 2, 26, 13, fim - 5)
    viga(a, 0, 23, 15, 25); a[26, :] = hexa('#b9a883')
    viga(a, 0, fim - 4, 15, fim - 1)
    a[4:fim, 0] = MAD[2]; a[4:fim, 1] = MAD[1]; a[4:fim, 14] = MAD[3]; a[4:fim, 15] = MAD[2]
    a[4:fim, 2] = np.where((a[4:fim, 2] == MAD[2]).all(-1, keepdims=True) | (a[4:fim, 2] == MAD[3]).all(-1, keepdims=True), a[4:fim, 2], np.array(hexa('#b9a883')))
    viga(a, 0, 0, 15, 4)
    if terreo:
        a[40:48] = X['pedra'][0:8, 0:16]; a[40] = hexa('#a3a5ab')
    return a
for t, s in ((1, ''), (0, '_a')):
    for k in ('liso', 'esq', 'dir'): X['enx_%s%s' % (k, s)] = enxaimel(k, t)
def tabuado(terreo):
    a = np.zeros((48, 16, 3), np.uint8); b = X['tabua']
    for y in range(48): a[y] = b[y % 32, 0:16]
    viga(a, 0, 0, 15, 4); a[5] = MAD[0]
    if terreo: a[40:48] = X['pedra'][0:8, 0:16]; a[40] = hexa('#a3a5ab'); a[39] = MAD[0]
    return a
X['tab_t'] = tabuado(1); X['tab_a'] = tabuado(0)
def pedraria(terreo):
    a = np.zeros((48, 16, 3), np.uint8); a[:] = X['pedra'][0:48, 0:16]; viga(a, 0, 0, 15, 3); a[4] = hexa('#3a3b40')
    return a
X['ped_t'] = pedraria(1)
# interior: reboco com rodapé e barrote
a = np.zeros((48, 16, 3), np.uint8); a[:] = X['reboco_int'][:, 0:16]; viga(a, 0, 0, 15, 3); a[4:6] = hexa('#a39272'); viga(a, 0, 43, 15, 47); X['int_reboco'] = a
a = tabuado(0).copy(); viga(a, 0, 44, 15, 47); X['int_tab'] = a
# madeira de móvel: clara e escura, com veios, e topos de corte
def madeira(w, h, cs, deit=True):
    a = np.zeros((h, w, 3), np.uint8); c = [hexa(k) for k in cs]; r = ruido(w, h, 4)
    for y in range(h):
        for x in range(w):
            u, v = (x, y) if deit else (y, x); f = v % 8; k = 1
            if f == 7: k = 0
            elif f == 0: k = 2
            elif (u * 5 + (v // 8) * 13) % 23 < 5 and f == 4: k = 0 if r[y, x] > .5 else 1
            a[y, x] = c[k]
    return a
X['movel'] = madeira(32, 32, ['#6a4526', '#94673a', '#ab7c4a']); X['movel_v'] = madeira(32, 32, ['#5f3d21', '#855a32', '#9a6d40'], False)
X['escura'] = madeira(32, 32, ['#2f1d10', '#4a301c', '#5d3f27']); X['escura_v'] = madeira(32, 32, ['#2b1a0e', '#432b19', '#553921'], False)
def liso(*cs):
    a = np.zeros((16, 16, 3), np.uint8); c = [hexa(k) for k in cs]; a[:] = c[0]
    r = ruido(16, 16, 4); a[r > .68] = c[1]; a[r < .3] = c[2 if len(c) > 2 else 0]
    return a
X['topo_pedra'] = liso('#8f9298', '#a0a3a9', '#7f8288'); X['topo_mad'] = liso('#6f4c2f', '#80593a', '#5f4026'); X['topo_escuro'] = liso('#4b4957', '#595766', '#3f3d4a')
X['pano_v'] = liso('#a32a2c', '#b93a37', '#8a2026'); X['pano_a'] = liso('#33508f', '#4465a8', '#283f73'); X['pano_g'] = liso('#3d6f45', '#4d8353', '#305a38'); X['pano_c'] = liso('#d9caa6', '#e8dcbf', '#c6b48d')
X['ferro'] = liso('#4b4f59', '#666b77', '#363a43'); X['ouro'] = liso('#d0a038', '#ecc45c', '#a87a24'); X['breu'] = liso('#14121a', '#1a1822', '#100e15')
def listras(c1, c2):
    a = np.zeros((16, 16, 3), np.uint8)
    for x in range(16): a[:, x] = hexa(c1 if x // 4 % 2 == 0 else c2)
    a[15] = (a[15] * .7).astype(np.uint8); return a
X['toldo_v'] = listras('#b8383a', '#ece0c4'); X['toldo_a'] = listras('#3d64a8', '#ece0c4'); X['toldo_g'] = listras('#4a8050', '#ece0c4')
def estante():
    a = np.zeros((40, 16, 3), np.uint8); a[:] = MAD[1]; cs = [hexa(c) for c in ('#8a2f2a', '#3a5a86', '#4a7048', '#b08a3a', '#6a4a7a', '#c9b98e', '#7a4a2a', '#2f6a6a')]
    for p in range(4):
        y0 = 2 + p * 9; a[y0:y0 + 8, 1:15] = MAD[0]; x = 1
        while x < 15:
            w = int(rng.integers(1, 3)); h = int(rng.integers(5, 8)); c = cs[int(rng.integers(0, len(cs)))]
            if rng.random() < .13: x += w; continue
            for k in range(w):
                if x + k < 15: a[y0 + 8 - h:y0 + 8, x + k] = c if k == 0 else tuple(int(v * .72) for v in c)
            x += w
        a[y0 + 8, :] = MAD[3]
    a[:, 0] = MAD[3]; a[:, 15] = MAD[1]; a[0:2] = MAD[3]; return a
X['estante'] = estante()
def frente_bau():
    a = np.zeros((14, 16, 3), np.uint8); a[:] = X['movel'][0:14, 0:16]
    a[0:14, 2:4] = hexa('#4b4f59'); a[0:14, 12:14] = hexa('#4b4f59'); a[5] = hexa('#33220f'); a[4:9, 7:9] = hexa('#d0a038'); a[6, 7:9] = hexa('#5a3a10'); return a
X['bau'] = frente_bau()
def caixote():
    a = np.zeros((16, 16, 3), np.uint8); a[:] = X['movel'][0:16, 0:16]
    e, m, c = MAD[1], hexa('#7a5230'), hexa('#a77a4a')
    for i in range(16):
        a[i, i] = m; a[i, max(0, i - 1)] = e
    a[0:2] = c; a[14:16] = m; a[:, 0:2] = c; a[:, 14:16] = m; a[2, 2:14] = e; a[:, 15] = e; a[15] = e; return a
X['caixote'] = caixote()
a = np.zeros((16, 16, 3), np.uint8); a[:] = X['laje'][0:16, 0:16]; X['pedra_lisa'] = liso('#878a90', '#989ba1', '#75787e')
def colcha(c):
    b = np.array(hexa(c), float); a = np.zeros((32, 16, 3), np.uint8)
    for y in range(32):
        for x in range(16):
            k = 1.0
            if (x + y) % 8 == 0 or (x - y) % 8 == 0: k = .84
            if y < 3: k = 1.25
            a[y, x] = np.clip(b * k, 0, 255)
    return a
X['colcha_v'] = colcha('#9a3233'); X['colcha_a'] = colcha('#3a5590'); X['colcha_g'] = colcha('#487548'); X['lencol'] = liso('#e6ddc8', '#f2ebda', '#d2c7ae')

# franjas (com transparência): grama, neve e palha pendurada na borda do barranco
def franja(t, alt, esc):
    a = np.zeros((alt + 2, 48, 4), np.uint8); src = X[t]; r = ruido(48, 4, 4)[0]
    for x in range(48):
        h = 2 + int(round(r[x] * (alt - 2))) + (1 if (x * 5) % 7 == 0 else 0); h = min(h, alt + 1)
        for y in range(h): a[y, x] = (*src[y % src.shape[0], x % src.shape[1]], 255)
        a[h - 1, x] = (*[int(v * esc) for v in src[1, x % src.shape[1]]], 255)
    return a
XA = {'franja_grama': franja('grama', 6, .72), 'franja_seca': franja('seca', 6, .74), 'franja_neve': franja('neve', 5, .86), 'franja_mata': franja('mata', 4, .7)}

# portas: as do PixelLab têm 27 pontos; esticadas para 40 repetindo só as linhas de tábua lisa (uma pessoa tem 34 nessa medida)
def estica(q, alvo):
    a = np.array(q).astype(int); vezes = [1] * len(a)
    while sum(vezes) < alvo:
        m = None
        for i in range(7, len(a) - 3):
            if vezes[i] >= 4: continue
            d = np.abs(a[i] - a[i + 1]).sum() + np.abs(a[i] - a[i - 1]).sum() * .5 + vezes[i] * 160
            if m is None or d < m[0]: m = (d, i)
        vezes[m[1]] += 1
    return np.concatenate([np.repeat(a[i:i + 1], v, 0) for i, v in enumerate(vezes)]).astype(np.uint8)
for nome, i in (('porta', 0), ('porta_escura', 33), ('porta_pedra', 35), ('porta_nobre', 22), ('porta_verde', 39), ('porta_clara', 61), ('porta_cinza', 44), ('porta_vermelha', 10)):
    XA[nome] = estica(recorta(quadro('porta', i)), 40)
def janela(i, acesa=False):
    q = recorta(quadro('janela', i)); a = np.array(q)
    if a.shape[1] > 16: c = (a.shape[1] - 16) // 2; a = a[:, c:c + 16]
    if acesa:
        v = (a[..., 3] > 0) & (a[..., 2].astype(int) > a[..., 0].astype(int) + 12); l = a[..., :3].mean(-1)
        a[v, 0] = np.clip(170 + l[v] * .5, 0, 255); a[v, 1] = np.clip(95 + l[v] * .62, 0, 235); a[v, 2] = np.clip(20 + l[v] * .3, 0, 140)
    return a
for nome, i in (('jan_marrom', 0), ('jan_verde', 3), ('jan_cinza', 13), ('jan_vermelha', 29), ('jan_flor', 15), ('jan_arco', 55), ('jan_pedra', 20)):
    XA[nome] = janela(i); XA[nome + '_n'] = janela(i, True)
# grade de ferro (cela) e janela estreita de torre
g = np.zeros((40, 16, 4), np.uint8)
for x in range(1, 16, 4): g[:, x] = (*hexa('#666b77'), 255); g[:, x + 1] = (*hexa('#363a43'), 255)
for y in (2, 20, 37): g[y] = (*hexa('#666b77'), 255); g[y + 1] = (*hexa('#363a43'), 255)
XA['grade'] = g
s = np.zeros((14, 6, 4), np.uint8); s[:] = (*hexa('#5a5c62'), 255); s[1:13, 2:4] = (*hexa('#14121a'), 255); s[0] = (*hexa('#a9acb0'), 255); XA['seteira'] = s

XA['roda_t'] = np.array(recorta(quadro('o24', 42)))
for k, v in X.items(): XA[k] = np.dstack([v, np.full(v.shape[:2], 255, np.uint8)])

# ------------------------------------------------------------------ empacota
def empacota(itens, larg):
    """prateleiras, do mais alto para o mais baixo, com 1 ponto de folga"""
    ordem = sorted(itens, key=lambda k: (-itens[k].shape[0], -itens[k].shape[1], k)); x = y = lin = 0; pos = {}
    for k in ordem:
        h, w = itens[k].shape[:2]
        if x + w > larg: x = 0; y += lin + 1; lin = 0
        pos[k] = (x, y, w, h); x += w + 1; lin = max(lin, h)
    alt = y + lin; im = np.zeros((alt, larg, 4), np.uint8)
    for k, (x, y, w, h) in pos.items(): im[y:y + h, x:x + w] = itens[k]
    return Image.fromarray(im), pos
sp = {k: np.array(v[0]) for k, v in SPR.items()}
at, ps = empacota(sp, 1024); so, pt = empacota(XA, 512)
def uri(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
J = {k: [*ps[k][:2], ps[k][2] // SPR[k][2], ps[k][3], SPR[k][1]] + ([SPR[k][2]] if SPR[k][2] > 1 else []) for k in ps}
open(AQUI + '/../arte.js', 'w').write('/* gerado por arte/montar_arte.py: não edite à mão */\nvar ARTE=' + json.dumps(
    {'sprites': {'src': uri(at), 'w': at.width, 'h': at.height, 'q': J}, 'solidos': {'src': uri(so), 'w': so.width, 'h': so.height, 'q': {k: list(v) for k, v in pt.items()}}, 'mini': MINI},
    separators=(',', ':')) + ';\n')
at.save('/home/claude/arte-mapas/at_sprites.png'); so.save('/home/claude/arte-mapas/at_solidos.png')
print('sprites', at.size, len(J), 'solidos', so.size, len(pt), os.path.getsize(AQUI + '/../arte.js') // 1024, 'KB')
