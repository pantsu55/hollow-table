"""Materiais das roupas: separa cada roupa em peças pelo material (tecido que troca de cor x o resto:
couro, metal, dourado, contorno neutro) e mostra a análise para conferir.

Regras ficam no roupa.json ("tecido": lista de regras) ou em ARMADURA (por conjunto). Uma regra:
    {"h": [h0, h1]}  matiz OKLab em graus (pode dar a volta: [330, 20])
    {"c": [c0, c1]}  croma OKLab (0 = cinza)
    {"l": [l0, l1]}  luz OKLab (0 = preto, 1 = branco)
    {"cores": ["rrggbb", ...]}  cores exatas
Uma cor é do tecido se cumpre alguma regra. "ambiguo" (mesmo formato) marca cores usadas em mais de um
material (ex.: um cinza que é sombra do tecido branco e também da cota de malha): pixel a pixel, elas
ficam com o material da maioria dos vizinhos.

    python3 materiais.py <conjunto> <roupa|armadura> [saida.png]
"""
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw
from caminhos import dados


def srgb_lin(c):
    c = np.asarray(c, float) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def oklab(rgb):
    r, g, b = np.moveaxis(srgb_lin(rgb), -1, 0)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = np.cbrt(l), np.cbrt(m), np.cbrt(s)
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    b2 = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return np.stack([L, a, b2], -1)


def oklab_rgb(lab):
    L, a, b = np.moveaxis(np.asarray(lab, float), -1, 0)
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    lin = np.clip(np.stack([r, g, bb], -1), 0, 1)
    srgb = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - 0.055)
    return np.clip(np.round(srgb * 255), 0, 255).astype(int)


def lch(rgb):
    L, a, b = np.moveaxis(oklab(rgb), -1, 0)
    return L, np.hypot(a, b), (np.degrees(np.arctan2(b, a)) % 360)


def hx(c):
    return '%02x%02x%02x' % tuple(int(v) for v in c)


def cumpre(c, regra):
    if 'cores' in regra:
        return hx(c) in regra['cores']
    L, C, H = (float(v) for v in lch(np.array(c)))
    h0, h1 = regra.get('h', [0, 360])
    okh = (h0 <= H <= h1) if h0 <= h1 else (H >= h0 or H <= h1)
    c0, c1 = regra.get('c', [0, 1]); l0, l1 = regra.get('l', [0, 1])
    return okh and c0 <= C <= c1 and l0 <= L <= l1


def classe(c, regras, amb):
    """'t' tecido, 'a' ambíguo, 'f' fixo"""
    if any(cumpre(c, r) for r in amb or []):
        return 'a'
    return 't' if any(cumpre(c, r) for r in regras or []) else 'f'


def separar(f, regras, amb, semente=None):
    """quadro RGBA -> máscara do tecido (resolve as cores ambíguas pela vizinhança). semente: só ficam
    os pedaços de tecido (ligados, 8 vizinhos) que encostam nela"""
    a = f[..., 3] > 0
    cache = {}
    cl = np.full(a.shape, '', '<U1')
    for y, x in zip(*np.nonzero(a)):
        c = tuple(int(v) for v in f[y, x, :3])
        if c not in cache:
            cache[c] = classe(c, regras, amb)
        cl[y, x] = cache[c]
    for _ in range(6):
        amb_px = list(zip(*np.nonzero(cl == 'a')))
        if not amb_px:
            break
        novo = cl.copy()
        for y, x in amb_px:
            viz = cl[max(0, y - 1):y + 2, max(0, x - 1):x + 2]
            t, fx = (viz == 't').sum(), (viz == 'f').sum()
            if t or fx:
                novo[y, x] = 't' if t > fx else 'f'
        cl = novo
    cl[cl == 'a'] = 'f'
    m = cl == 't'
    if semente is not None and m.any():
        from scipy.ndimage import label
        lab, _ = label(m, np.ones((3, 3)))
        ok = set(lab[m & semente].tolist()) - {0}
        m = np.isin(lab, list(ok)) if ok else np.zeros_like(m)
    return m


def perto_da_cabeca(f, nu, p, R=2):
    """os pixels até R da cabeça: a cabeça do plano ou, nos quadros especiais (caído), o maior pedaço de
    pele à mostra (o resto do corpo está vestido)"""
    from scipy.ndimage import label, binary_dilation
    if not p['special']:
        cab = p['head']
    else:
        L = oklab(nu[..., :3])[..., 0]
        pele = (nu[..., 3] > 0) & (f[..., 3] == 0) & (L >= 0.45)
        lab, n = label(pele)
        if not n:
            return np.zeros(pele.shape, bool)
        cab = lab == (np.argmax(np.bincount(lab.ravel())[1:]) + 1)
    return binary_dilation(cab, np.ones((2 * R + 1, 2 * R + 1)))


def mascara(st, nome, f, p, nu):
    """o tecido de um quadro da roupa, com as regras dela; "semente": "cabeca" no roupa.json = só o
    tecido ligado à cabeça (ex. o cachecol da ladina; as calças, da mesma cor do couro, ficam)"""
    regras, amb = regras_de(st, nome)
    sem = None
    if nome != 'armadura':
        cfg = json.load(open(dados(st, 'roupas', nome, 'roupa.json')))
        if cfg.get('semente') == 'cabeca':
            sem = perto_da_cabeca(f, nu, p)
    return separar(f, regras, amb, sem)


def regras_de(st, nome):
    if nome == 'armadura':
        import cores
        r = cores.TECIDO_ARMADURA.get(st, {})
        return r.get('tecido'), r.get('ambiguo')
    j = json.load(open(dados(st, 'roupas', nome, 'roupa.json')))
    return j.get('tecido'), j.get('ambiguo')


def quadros(st, nome):
    """os quadros-fonte de uma roupa: {dir: [64x64x4]} (a tira do item, já limpa) ou, na armadura, as camadas"""
    import roupas
    if nome == 'armadura':
        import folha as sp
        out = {}
        for d in ('DL', 'UL'):
            G = [sp.grid(st, l) for l in ('roupa', 'roupa_fixo', 'roupa_frente', 'roupa_fixo_frente')]
            G = [g for g in G if g is not None]       # tecido e resto (depois de dividir) ou tudo junto
            fr = []
            for a, n in sp.ANIMS:
                for k in range(n):
                    i = sp.idx(a, d, k)
                    y, x = (i // sp.C) * 64, (i % sp.C) * 64
                    q = np.zeros((64, 64, 4), np.uint8)
                    for g in G:
                        m = g[y:y + 64, x:x + 64, 3] > 0
                        q[m] = g[y:y + 64, x:x + 64][m]
                    fr.append(q)
            out[d] = fr
        return out
    return {d: roupas.frames_limpos(st, nome, d) for d in ('DL', 'UL')}


def paleta(fr):
    px = np.concatenate([f[f[..., 3] > 0][:, :3] for f in fr])
    u, n = np.unique(px, axis=0, return_counts=True)
    return [(tuple(int(v) for v in c), int(k)) for c, k in zip(u, n)]


def relatorio(st, nome, out):
    regras, amb = regras_de(st, nome)
    Q = quadros(st, nome)
    pal = paleta(Q['DL'] + Q['UL'])
    tot = sum(n for _, n in pal)
    grupos = {'t': [], 'a': [], 'f': []}
    for c, n in pal:
        grupos[classe(c, regras, amb)].append((c, n))
    # quadros para ver: tecido em cor, o resto apagado
    idx = [0, 2, 8, 13, 19, 30, 35]
    tiles = []
    for d in ('DL', 'UL'):
        for i in idx:
            f = Q[d][i]
            m = separar(f, regras, amb)
            g = f.copy()
            cinza = (f[..., :3].astype(int).sum(-1) // 3 * 0.35 + 40).astype(np.uint8)
            g[~m, 0] = g[~m, 1] = g[~m, 2] = cinza[~m]
            tiles.append(np.concatenate([f[6:58, 8:56], g[6:58, 8:56]], 0))
    strip = np.concatenate(tiles, 1)
    im = Image.new('RGBA', (strip.shape[1] * 4, strip.shape[0] * 4 + 300), (40, 40, 46, 255))
    s = Image.fromarray(strip)
    bg = Image.new('RGBA', s.size, (110, 120, 140, 255)); bg.alpha_composite(s)
    im.paste(bg.resize((s.width * 4, s.height * 4), Image.NEAREST), (0, 0))
    dr = ImageDraw.Draw(im)
    y0 = s.height * 4 + 8
    for row, (k, nomek) in enumerate((('t', 'TECIDO (troca)'), ('a', 'ambíguo'), ('f', 'fixo'))):
        cs = sorted(grupos[k], key=lambda t: (round(float(lch(np.array(t[0]))[2]) / 30), float(lch(np.array(t[0]))[0])))
        pct = 100 * sum(n for _, n in cs) / tot
        dr.text((6, y0 + row * 95), f'{nomek} {pct:.0f}% ({len(cs)} cores)', fill=(255, 255, 0))
        for j, (c, n) in enumerate(cs[:90]):
            x = 6 + (j % 45) * 24; yy = y0 + row * 95 + 16 + (j // 45) * 38
            dr.rectangle([x, yy, x + 20, yy + 20], fill=c)
            dr.text((x, yy + 22), hx(c)[:6], fill=(200, 200, 200))
    im.save(out)
    return out


if __name__ == '__main__':
    st, nome = sys.argv[1], sys.argv[2]
    print(relatorio(st, nome, sys.argv[3] if len(sys.argv) > 3 else f'/tmp/mat/{st}_{nome}.png'))


def grupos_auto(pal):
    """agrupa as cores para análise: cinzas por luz; coloridas por faixa de matiz OKLab de 30 graus"""
    G = {}
    for c, n in pal:
        L, C, H = (float(v) for v in lch(np.array(c)))
        if C < 0.035:
            k = 'cinza ' + ('escuro' if L < 0.35 else 'claro' if L > 0.78 else 'medio')
        else:
            k = 'h%03d' % (int(H // 30) * 30) + (' escuro' if L < 0.3 else '')
        G.setdefault(k, []).append((c, n))
    return G


def analise(st, nome, out):
    Q = quadros(st, nome)
    pal = paleta(Q['DL'] + Q['UL'])
    tot = sum(n for _, n in pal)
    G = grupos_auto(pal)
    sel = [('DL', 0), ('DL', 13), ('DL', 21), ('UL', 0), ('UL', 2), ('UL', 21)]
    rows = []
    ordem_g = sorted(G, key=lambda k: -sum(n for _, n in G[k]))
    for k in ordem_g:
        cs = set(c for c, _ in G[k])
        tiles = []
        for d, i in sel:
            f = Q[d][i]
            m = np.zeros(f.shape[:2], bool)
            for y, x in zip(*np.nonzero(f[..., 3])):
                m[y, x] = tuple(int(v) for v in f[y, x, :3]) in cs
            g = f.copy()
            cz = (f[..., :3].astype(int).sum(-1) // 3 * 0.3 + 60).astype(np.uint8)
            g[~m, 0] = g[~m, 1] = g[~m, 2] = cz[~m]
            g[m] = f[m]
            tiles.append(g[8:56, 10:54])
        rows.append((k, G[k], np.concatenate(tiles, 1)))
    S = 3
    W = rows[0][2].shape[1] * S + 560
    H = sum(r[2].shape[0] * S + 8 for r in rows)
    im = Image.new('RGBA', (W, H), (40, 40, 46, 255))
    dr = ImageDraw.Draw(im)
    y = 0
    for k, cs, t in rows:
        ti = Image.fromarray(t)
        bg = Image.new('RGBA', ti.size, (150, 160, 175, 255)); bg.alpha_composite(ti)
        im.paste(bg.resize((ti.width * S, ti.height * S), Image.NEAREST), (0, y))
        x0 = ti.width * S + 8
        pct = 100 * sum(n for _, n in cs) / tot
        dr.text((x0, y + 2), f'{k}  {pct:.1f}%  ({len(cs)})', fill=(255, 255, 0))
        cs = sorted(cs, key=lambda t: float(lch(np.array(t[0]))[0]))
        for j, (c, n) in enumerate(cs[:40]):
            xx = x0 + (j % 10) * 54; yy = y + 16 + (j // 10) * 32
            dr.rectangle([xx, yy, xx + 16, yy + 16], fill=c)
            dr.text((xx + 18, yy + 3), hx(c), fill=(210, 210, 210))
        y += t.shape[0] * S + 8
    im.save(out)
    return out
