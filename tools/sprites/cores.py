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
# cor do tecido das roupas: rampas de 7 tons (OKLab, com o matiz puxado para frio na sombra e para quente
# na luz, como na pixel art): contorno, sombra 2, sombra 1, base, meio-claro, claro, brilho
TECIDOS = {
    'vermelho': ['300810', '520c1b', '7a1424', 'a3212b', 'c44039', 'dd654f', 'f19170'],
    'azul': ['131433', '1d2655', '243b79', '2b559f', '3975c2', '5497d9', '7cbcec'],
    'verde': ['001f12', '00361b', '0b5022', '2a6b28', '508836', '79a54b', 'a5c569'],
    'roxo': ['1a1133', '301a51', '4a2870', '6a3b91', '8c56ad', 'af75c0', 'd49ad1'],
    'preto': ['05050a', '0b0d13', '13161d', '1d222a', '2a313a', '3b434c', '525c64'],
    'branco': ['2a2d39', '7b808d', 'a5abb5', 'cfd5dc', 'e0e5e9', 'f3f2ed', 'fdfcf8'],
    'marrom': ['210e08', '381b0f', '502a15', '6b3d1e', '84532c', '9e6f42', 'b79060'],
    'cinza': ['13161c', '282b32', '3d434b', '575e67', '737b84', '909aa2', 'b3bcc3'],
    'amarelo': ['47230c', '6d3d0a', '925b00', 'b37e00', 'cea116', 'e1c34b', 'f0e07f'],
    'rosa': ['360e24', '601f3e', '8c3458', 'b74e71', 'd77089', 'ee939e', 'ffb8b5']}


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
    roupa), 'chapeu_<nome>' (o feltro do chapéu) ou None (igual ao app). As camadas _fixo (couro, metal,
    dourado, pena...) não trocam."""
    import montar
    if l in montar.SKIN or (l.startswith('roupa_') and l.endswith(('_pele', '_pele_frente'))):
        return 'pele'
    if l.startswith('roupa') and l.endswith(('_fixo', '_fixo_frente')):
        return None
    if l.startswith('chapeu_'):                 # o feltro do chapéu troca com a "Cor da roupa"; _fixo não
        return None if l.endswith('_fixo') else l[:-len('_costas')] if l.endswith('_costas') else l   # _costas: a mesma troca da frente
    if l.startswith('cabelo_') and l.endswith('_pele'):   # pele desenhada na camada do cabelo (com chapéu)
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


# o tecido de cada roupa: as regras (roupa.json "tecido", ou TECIDO_ARMADURA) separam, ao montar, o
# tecido (camada roupa_<nome>, que troca de cor) do resto (roupa_<nome>_fixo: couro, metal, dourado...)
TECIDO_ARMADURA = {
    'guerreira': {'tecido': [{'h': [0, 28], 'c': [0.055, 1]}, {'h': [330, 360], 'c': [0.05, 1]}],
                  'ambiguo': [{'h': [0, 32], 'c': [0.035, 0.055], 'l': [0, 0.32]}]},
    'guerreiro': {'tecido': [{'h': [0, 24], 'c': [0.045, 1], 'l': [0, 0.6]}, {'h': [330, 360], 'c': [0.045, 1]}],
                  'ambiguo': [{'h': [0, 30], 'c': [0.035, 0.045], 'l': [0, 0.32]}]}}


def _lab(c):
    import materiais
    return materiais.oklab(np.asarray(c, float))


class Tecido:
    """o tecido de uma roupa (todas as cores da camada de tecido) pintado com uma rampa de TECIDOS.
    Cada cor vai para a rampa pela luz (OKLab L), contada a partir da cor base do tecido (a mediana da
    luz, pesada pelos pixels):
    - a base vai para o tom base da rampa;
    - para baixo: se o tecido tem contorno (a cor mais escura com L < 0.30), ela vai para o contorno da
      rampa e as do meio ficam proporcionais -- o contorno continua contorno e escuro em toda cor, nunca
      clareia; sem contorno, a diferença de luz do desenho fica (x1.2), sem passar da sombra 2;
    - para cima: a diferença de luz fica (apertada se não couber até o brilho).
    O croma e o matiz saem da rampa naquela luz."""
    def __init__(self, contagem):
        cs = [(c, n) for c, n in contagem.items() if n > 0]
        if not cs:
            self.Lb, self.Lmin, self.Lmax = 0.4, 0.2, 0.6
        else:
            L = _lab(np.array([c for c, _ in cs]))[:, 0]
            w = np.array([n for _, n in cs], float)
            o = np.argsort(L); L, w = L[o], w[o]
            acc = np.cumsum(w) / w.sum()

            def pct(p):
                return float(L[min(len(L) - 1, np.searchsorted(acc, p))])
            self.Lb, self.Lmin, self.Lmax = pct(0.5), pct(0.015), pct(0.99)
        self.contorno = self.Lmin < 0.30

    def luz(self, L, RL):
        """luz da cor nova, na escala da rampa (RL: luz dos 7 tons)"""
        if L <= self.Lb:
            if self.contorno:
                k = (RL[3] - RL[0]) / max(0.02, self.Lb - self.Lmin)
                return max(RL[0], RL[3] - (self.Lb - L) * k)
            return max(RL[1], RL[3] - (self.Lb - L) * 1.2)
        span = self.Lmax - self.Lb
        k = 1.0 if span <= 1e-3 else min(1.3, (RL[6] - RL[3]) / span)
        return min(RL[6], RL[3] + (L - self.Lb) * k)

    def map_color(self, c, R):
        import materiais
        lab = _lab(np.array([hx(h) for h in R]))
        RL = lab[:, 0]
        Lt = self.luz(float(_lab(np.array(c, float))[0]), RL)
        j = int(np.clip(np.searchsorted(RL, Lt), 1, len(RL) - 1))
        t = (Lt - RL[j - 1]) / max(1e-6, RL[j] - RL[j - 1])
        return materiais.oklab_rgb(lab[j - 1] + (lab[j] - lab[j - 1]) * np.clip(t, 0, 1)).astype(float)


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
        trab.append((k, Tecido(cc), TECIDOS))
    for k, T, PAL in trab:
        out[k] = {}
        for v, hexes in PAL.items():
            R = hexes if PAL is TECIDOS else [hx(h) for h in hexes]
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
