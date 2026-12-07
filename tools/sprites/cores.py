"""Troca de cor de pele e de cabelo.

As camadas são desenhadas com pele "clara" e cabelo "castanho"; as outras cores
são calculadas a partir delas com as paletas abaixo.
"""
import numpy as np
import colorsys
from scipy.ndimage import binary_dilation

PELES = {
    'palida': ['8a5a50', 'c8968a', 'e8bcae', 'f6dccf', 'fff0e6'], 'morena': ['5a3424', '8f5a3c', 'b97a52', 'd49a6c', 'e6b487'],
    'marrom': ['3e2418', '6b4028', '8f5a38', 'ad7448', 'c48d5e'], 'escura': ['24140e', '3e2418', '5a3622', '74482e', '8c5c3c'],
    'verde': ['2c4020', '4a6630', '6a8a40', '8aa858', 'a8c474'], 'cinza': ['3a4040', '5c6664', '7e8a86', '9eaaa4', 'bcc6c0'],
    'vermelha': ['4e0e12', '86181c', 'b8262a', 'd8443c', 'ee6a56'], 'roxa': ['3a2048', '5c3470', '7e4c94', '9c68b0', 'b888c8'],
    'azulada': ['2a3458', '405088', '5a70b0', '7890c8', '98acdc']}
CABELOS = {
    'preto': ['0e0d12', '1c1a20', '2a2730', '3a3642', '4c4756'], 'loiro': ['5a3e18', '8a6428', 'b48c3c', 'd4b058', 'ecd080'],
    'ruivo': ['4a160c', '7a2814', 'a83c1c', 'c8582a', 'e07a3e'], 'branco': ['5a5660', '8a8690', 'b4b0ba', 'd4d2da', 'eeeef2'],
    'azul': ['141c3c', '23306a', '34489a', '4c64c0', '7088dc'], 'roxo': ['24143a', '3c2260', '583488', '7448a8', '9468c8'],
    'verde': ['142a1c', '1f4430', '2e6044', '42805a', '62a078']}
# cor do tecido das roupas: troca só a cor principal de cada roupa (a de mais pixels); o resto (metal,
# couro, dourado, pele) fica como está
TECIDOS = {
    'vermelho': ['3c0c10', '6a161a', '9a2426', 'c23a34', 'e0604e'], 'azul': ['101c3e', '1c3270', '2c4ea4', '466ec8', '6e92e0'],
    'verde': ['10281a', '1c442a', '2c643c', '448656', '68a874'], 'roxo': ['24123a', '3c1e5e', '582e86', '7646a8', '9a6cc8'],
    'preto': ['0c0c10', '18181e', '26262e', '363640', '4a4a56'], 'branco': ['6a6c78', '9a9caa', 'c4c6d2', 'e2e4ec', 'f6f6fa'],
    'marrom': ['281608', '432614', '623a20', '82522e', 'a06c40'], 'cinza': ['24262a', '3e4248', '5c6068', '7e848c', 'a4aab2'],
    'amarelo': ['4a3408', '7a5810', 'a67c1c', 'cca030', 'e8c450'], 'rosa': ['4a1428', '7a2444', 'a83a62', 'cc5c84', 'e888a8']}


def hx(h):
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)


def hls(c):
    return colorsys.rgb_to_hls(*(np.asarray(c, float) / 255))


def rgb(h, l, s):
    return np.clip(np.round(np.array(colorsys.hls_to_rgb(h, l, s)) * 255), 0, 255)


def warm(h, s):
    return (h * 360 <= 45 or h * 360 >= 340) and s >= 0.12


class Tint:
    def __init__(self, kind, anchors, dark):
        self.kind = kind
        self.A = np.array(anchors)
        self.dark = dark
        self.full = False

    def map_color(self, c, R):
        h, l, s = hls(c)
        if self.kind != 'cabelo' and not warm(h, s):
            return None
        cc = np.asarray(c, int)
        chroma = int(cc.max() - cc.min())
        if self.kind == 'cabelo' and l > 0.9:
            top = np.asarray(R[4], float)
            return np.round(top + (255 - top) * min(0.6, (l - 0.9) * 4 + 0.2))
        if l > 0.9:
            if self.kind != 'pele' or chroma < 15:
                return None
            top = np.asarray(R[4], float)
            k = min(0.55, (l - 0.9) * 4 + 0.2)
            return np.round(top + (255 - top) * k)
        if self.kind == 'pele' and l > 0.78 and chroma < 15:
            return None
        RL = [hls(r) for r in R]
        if l >= self.dark:
            if l <= self.A[0]:
                t = 0.0
            elif l >= self.A[-1]:
                t = 4.0
            else:
                i = np.searchsorted(self.A, l) - 1
                t = i + (l - self.A[i]) / (self.A[i + 1] - self.A[i])
            i = min(3, int(t))
            f = t - i
            return np.round(R[i] + (R[i + 1] - R[i]) * f)
        h0, l0, s0 = RL[0]
        nl = min(l * (l0 / max(self.A[0], 1e-3)), l0 * 0.6)
        return rgb(h0, nl, min(s0, 0.55))

    @staticmethod
    def is_flash(f):
        a = f[..., 3] > 0
        if a.sum() < 50:
            return False
        c = f[a][:, :3].astype(int)
        L = (c.max(-1) + c.min(-1)) / 510.0
        return (L > 0.8).mean() > 0.6

    def apply_frame(self, f, R, memo):
        """troca pura por cor: cada cor vira sempre a mesma cor. O que não deve mudar de cor
        (olho, prendedor...) fica na camada <nome>_fixo. Quadro de clarão (dano 0) não muda."""
        o = f.copy()
        a = f[..., 3] > 0
        if not a.any() or self.is_flash(f):
            return o
        for y, x in zip(*np.nonzero(a)):
            c = tuple(f[y, x, :3])
            if c not in memo:
                memo[c] = self.map_color(c, R)
            m = memo[c]
            if m is not None:
                o[y, x, :3] = m
        return o

    def olho(self, f):
        """pixels escuros encostados no branco do olho (pupila, cílio): não trocam de cor.
        Usado só para separar a camada _fixo de uma camada de pele gerada."""
        k = np.zeros(f.shape[:2], bool)
        a = f[..., 3] > 0
        if not a.any() or self.is_flash(f):
            return k
        rgbf = f[..., :3].astype(int)
        L = (rgbf.max(-1) + rgbf.min(-1)) / 510.0
        C_ = rgbf.max(-1) - rgbf.min(-1)
        eye = binary_dilation(a & (L > 0.82) & (C_ < 15), np.ones((3, 3)))
        R = [hx(h) for h in PELES['azulada']]
        for y, x in zip(*np.nonzero(a & eye)):
            c = tuple(f[y, x, :3])
            if hls(c)[1] < self.dark and self.map_color(c, R) is not None:
                k[y, x] = True
        return k


ANC = {'guerreira': {'pele': [0.31, 0.45, 0.60, 0.70, 0.79], 'cabelo': [0.13, 0.18, 0.25, 0.31, 0.41]},
       'guerreiro': {'pele': [0.31, 0.45, 0.60, 0.70, 0.79], 'cabelo': [0.13, 0.19, 0.25, 0.33, 0.40]}}


# O castanho do cabelo padrão de cada conjunto, nas luzes de ANC. Todo penteado novo (desenho da IA)
# passa para esta rampa ao ser montado, para o castanho ser o mesmo em todos os penteados.
CASTANHO = {'guerreira': ['291e1b', '41241a', '583525', '6c4532', '885c45'],
            'guerreiro': ['2e1912', '452519', '5a3222', '794a31', '7e4f34']}


def castanho(st, f):
    """cabelo desenhado pela IA na rampa de castanho do conjunto (troca pura por luz, igual às outras cores)"""
    _, th = tints(st)
    R = [hx(h) for h in CASTANHO[st]]
    o = f.copy()
    memo = {}
    for y, x in zip(*np.nonzero(f[..., 3] > 0)):
        c = tuple(int(v) for v in f[y, x, :3])
        if c not in memo:
            memo[c] = th.map_color(c, R)
        if memo[c] is not None:
            o[y, x, :3] = memo[c]
    return o


def tints(st):
    a = ANC[st]
    th = Tint('cabelo', a['cabelo'], 0.12)
    th.full = True
    return Tint('pele', a['pele'], 0.28), th


def tipo(l):
    """que troca de cor a camada recebe: 'pele', 'cabelo', 'roupa' / 'roupa_<nome>' (o tecido de cada
    roupa) ou None (igual ao app)"""
    import montar
    if l in montar.SKIN or (l.startswith('roupa_') and l.endswith(('_pele', '_pele_frente'))):
        return 'pele'
    if l == 'roupa' or l.startswith('roupa_'):
        return l[:-len('_frente')] if l.endswith('_frente') else l
    if l in montar.HAIR or (l.startswith('cabelo_') and not l.endswith(('_pele', '_fixo'))):
        return 'cabelo'
    return None


def _cores_usadas(g, flash):
    """cores (r,g,b) dos pixels visíveis da folha, sem os quadros de clarão"""
    import folha as sp
    a = g[..., 3] > 0
    for i in flash:
        a[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64] = False
    c = g[a][:, :3].astype(np.int64)
    return {tuple(int(v) for v in x) for x in np.unique(c, axis=0)}


def clarao(st, layer):
    """quadros de clarão de uma camada (o quadro 0 do dano, em branco): esses não trocam de cor"""
    import folha as sp
    fr = sp.frames(st, layer)
    return sorted(i for i in (sp.idx('Hurt', d, 0) for d in sp.D) if fr[i][..., 3].any())


# cor do tecido: alvo (matiz em graus, saturação, luz média). O tecido escolhido de cada roupa
# (roupa.json "tecido", ou TECIDO_ARMADURA) muda de matiz e vai para essa luz média, mantendo o
# sombreado do desenho (claro continua claro, escuro continua escuro); o resto da roupa não muda.
TECIDO_ALVOS = {
    'vermelho': (355, 0.62, 0.40), 'azul': (218, 0.58, 0.42), 'verde': (135, 0.42, 0.36), 'roxo': (275, 0.42, 0.40),
    'preto': (230, 0.10, 0.17), 'branco': (220, 0.10, 0.84), 'marrom': (25, 0.45, 0.32), 'cinza': (220, 0.07, 0.50),
    'amarelo': (45, 0.72, 0.50), 'rosa': (335, 0.52, 0.58)}
# armadura: o tecido vermelho-escuro (saia, túnica)
TECIDO_ARMADURA = [{'h': [315, 360], 's': [0.25, 1]}]


class Tecido:
    """regras: lista de {"h": [h0, h1] graus, "s": [min, max], "l": [min, max]}; uma cor é tecido se
    cumpre alguma regra"""
    def __init__(self, contagem, regras):
        self.regras = regras or []
        mem = [(hls(c), n) for c, n in contagem.items() if self.dentro(c)]
        w = np.array([n for _, n in mem], float)
        if len(mem):
            L = np.array([x[1] for x, _ in mem]); S = np.array([x[2] for x, _ in mem])
            self.Lg = float((L * w).sum() / w.sum()); self.Sg = float((S * w).sum() / w.sum())
            self.Ld = float(np.sqrt(((L - self.Lg) ** 2 * w).sum() / w.sum())) or 0.1
        else:
            self.Lg, self.Sg, self.Ld = 0.4, 0.4, 0.1

    def dentro(self, c):
        h, l, s = hls(c)
        h *= 360
        for r in self.regras:
            h0, h1 = r.get('h', [0, 360])
            okh = (h0 <= h <= h1) if h0 <= h1 else (h >= h0 or h <= h1)
            s0, s1 = r.get('s', [0, 1]); l0, l1 = r.get('l', [0.04, 0.97])
            c0, c1 = r.get('c', [0, 1])          # croma (max-min): separa branco/cinza de cor clara
            cr = (max(c) - min(c)) / 255
            if okh and s0 <= s <= s1 and l0 <= l <= l1 and c0 <= cr <= c1:
                return True
        return False

    def map_color(self, c, alvo):
        if not self.dentro(c):
            return None
        import colorsys
        ht, st_, lt = alvo
        h, l, s = hls(c)
        # o contraste do desenho fica, mas num tecido escuro ou claro demais ele aperta para caber
        k = min(1.0, 0.16 / max(self.Ld, 1e-3)) if lt < 0.25 or lt > 0.75 else 1.0
        l2 = min(0.97, max(0.03, lt + (l - self.Lg) * k))
        s2 = st_ if self.Sg < 0.12 else min(1.0, st_ * (s / self.Sg) ** 0.5)
        r, g, b = colorsys.hls_to_rgb(ht / 360, l2, s2)
        return np.round(np.array([r, g, b]) * 255)


def _regras_tecido(st, k):
    import json, os
    from caminhos import dados
    if k == 'roupa':
        return TECIDO_ARMADURA
    p = dados(st, 'roupas', k[len('roupa_'):], 'roupa.json')
    return json.load(open(p)).get('tecido') if os.path.exists(p) else None


def _contagem(g, flash):
    import folha as sp
    a = g[..., 3] > 0
    for i in flash:
        a[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64] = False
    c = g[a][:, :3].astype(np.int64)
    u, n = np.unique(c, axis=0, return_counts=True)
    return {tuple(int(v) for v in x): int(k) for x, k in zip(u, n)}


def mapas(st, tinge, clar):
    """para cada tipo e cor escolhida: 'rrggbbRRGGBB...' (cor do desenho -> cor nova), só das cores usadas"""
    import folha as sp
    tp, th = tints(st)
    usadas = {'pele': set(), 'cabelo': set()}
    cont = {}
    for l, k in tinge.items():
        if k in usadas:
            usadas[k] |= _cores_usadas(sp.grid(st, l), clar.get(l, []))
        else:
            for c, n in _contagem(sp.grid(st, l), clar.get(l, [])).items():
                cont.setdefault(k, {})[c] = cont.get(k, {}).get(c, 0) + n
    out = {}
    trab = [('pele', tp, PELES), ('cabelo', th, CABELOS)]
    for k, cc in sorted(cont.items()):
        usadas[k] = set(cc)
        trab.append((k, Tecido(cc, _regras_tecido(st, k)), TECIDO_ALVOS))
    for k, T, PAL in trab:
        out[k] = {}
        for v, hexes in PAL.items():
            R = hexes if PAL is TECIDO_ALVOS else [hx(h) for h in hexes]
            s = []
            for c in sorted(usadas[k]):
                m = T.map_color(c, R)
                if m is None:
                    continue
                m = tuple(int(x) for x in m)
                if m != c:
                    s.append('%02x%02x%02x%02x%02x%02x' % (c + m))
            out[k][v] = ''.join(s)
    return out


def ler_mapa(s):
    """'rrggbbRRGGBB...' -> {0xrrggbb: 0xRRGGBB}"""
    return {int(s[i:i + 6], 16): int(s[i + 6:i + 12], 16) for i in range(0, len(s) - 11, 12)}


def aplicar(g, mapa, flash):
    """troca as cores da folha g pelo mapa (como o app faz), sem mexer nos quadros de clarão"""
    import folha as sp
    o = g.copy()
    a = g[..., 3] > 0
    for i in flash:
        a[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64] = False
    if not mapa or not a.any():
        return o
    ys, xs = np.nonzero(a)
    px = g[ys, xs, :3].astype(np.int64)
    key = (px[:, 0] << 16) | (px[:, 1] << 8) | px[:, 2]
    uk, inv = np.unique(key, return_inverse=True)
    new = np.array([mapa.get(int(k), int(k)) for k in uk], np.int64)[inv]
    o[ys, xs, 0] = new >> 16
    o[ys, xs, 1] = (new >> 8) & 255
    o[ys, xs, 2] = new & 255
    return o
