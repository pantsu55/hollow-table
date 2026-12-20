"""Monta a folha de sprites (sheets.json) de um familiar a partir do que o PixelLab devolveu.

Como os dados chegam: o shell desta sessão não alcança os servidores do PixelLab, então as animações saem do
pixelart_workbench (`join --as rows` de cada direção devolve uma folha de 6 colunas x 5 linhas, uma linha por
animação: parado, andando, golpe, dano, caído; o quadro vem num PNG de 1x, com 18 px de cabeçalho em cima e o
fundo #1f252c no lugar do transparente). `extrai()` corta os quadros, `coloca()` põe cada quadro numa célula de
64x64 com os pés na linha 49 (o mesmo jeito das outras folhas), `reduz()` encolhe pela moda de cada bloco e
refaz o contorno de 1 pixel (o mesmo método de reduz.py, que serviu para o corvo), e `folha()` monta o PNG e
as informações do sheets.json (linhas: 2 por animação, DL e UL).
"""
from PIL import Image
from collections import Counter
import json, base64, io, math

BG = (31, 37, 44)
ANIMS = ['idle', 'walk', 'atk', 'hurt', 'ko']
OUT = (2, 1, 1, 255)

def extrai(png, cell, cols=6, nanim=5, cab=18):
    im = Image.open(png).convert('RGBA')
    px = im.load()
    sheet = Image.new('RGBA', (cols * cell, nanim * cell), (0, 0, 0, 0))
    sp = sheet.load()
    for y in range(nanim * cell):
        for x in range(cols * cell):
            p = px[x, y + cab]
            if p[:3] != BG:
                sp[x, y] = p[:3] + (255,)
    return sheet

def quadros(sheet, cell, contagem):
    out = {}
    for i, a in enumerate(ANIMS):
        out[a] = [sheet.crop((k * cell, i * cell, (k + 1) * cell, (i + 1) * cell)) for k in range(contagem[a])]
    return out

def bbox_de(fs):
    xs0 = ys0 = 10 ** 9; xs1 = ys1 = -1
    for f in fs:
        b = f.getbbox()
        if b:
            xs0 = min(xs0, b[0]); ys0 = min(ys0, b[1]); xs1 = max(xs1, b[2]); ys1 = max(ys1, b[3])
    return (xs0, ys0, xs1, ys1)

def ancora(idle_frames):
    """desloca para os pés ficarem na linha 49 e o corpo no meio (coluna 32): usa a mediana dos quadros parados"""
    bs = [f.getbbox() for f in idle_frames if f.getbbox()]
    bots = sorted(b[3] for b in bs); cxs = sorted((b[0] + b[2]) / 2 for b in bs)
    bot = bots[len(bots) // 2]; cx = cxs[len(cxs) // 2]
    return round(32 - cx), 50 - bot          # dx, dy (a linha de baixo, exclusiva, cai em 50: pés na 49)

def cela(f, cell, dx, dy):
    """quadro (cell x cell) numa célula 64x64, com o deslocamento já calculado sobre as coordenadas do quadro"""
    c = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
    _corta(c, f, dx, dy)
    return c

def _corta(c, f, dx, dy):
    for y in range(f.height):
        for x in range(f.width):
            X, Y = x + dx, y + dy
            if 0 <= X < 64 and 0 <= Y < 64:
                p = f.getpixel((x, y))
                if p[3]:
                    c.putpixel((X, Y), p)

def cinza(p):
    r, g, b = p[:3]
    return abs(r - g) < 12 and abs(g - b) < 12 and r > 40

def acento(p):
    r, g, b = [v / 255 for v in p[:3]]
    mx, mn = max(r, g, b), min(r, g, b)
    return mx > .6 and (mx - mn) / (mx or 1) > .55

def reduz(f, s):
    """encolhe uma célula 64x64 pelo fator s (<1) em volta dos pés (32,49); moda de cada janela, olho preservado, contorno refeito"""
    if s >= .999:
        return f.copy()
    W = H = 64
    ox, oy = 32 - 32 * s, 49 - 49 * s
    o = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    src = f.load()
    for j in range(H):
        for i in range(W):
            x0, x1 = (i - ox) / s, (i + 1 - ox) / s
            y0, y1 = (j - oy) / s, (j + 1 - oy) / s
            px = []
            for yy in range(math.floor(y0), math.ceil(y1)):
                for xx in range(math.floor(x0), math.ceil(x1)):
                    if 0 <= xx < W and 0 <= yy < H:
                        px.append(src[xx, yy])
            if not px:
                continue
            op = [p for p in px if p[3]]
            if len(op) * 100 < len(px) * 45:
                continue
            ac = [p for p in op if acento(p)]
            mi = [p[:3] for p in op if p[:3] != OUT[:3]]
            tem = Counter(mi if len(mi) * 2 >= len(op) else [p[:3] for p in op]).most_common(1)[0][0]
            if ac and not acento(tem + (255,)) and len(ac) * 100 >= len(op) * 18:
                tem = Counter([p[:3] for p in ac]).most_common(1)[0][0]
            o.putpixel((i, j), tem + (255,))
    o2 = o.copy()
    a = lambda x, y: 0 <= x < W and 0 <= y < H and o.getpixel((x, y))[3] > 0
    for y in range(H):
        for x in range(W):
            p = o.getpixel((x, y))
            if not p[3]:
                continue
            borda = not (a(x - 1, y) and a(x + 1, y) and a(x, y - 1) and a(x, y + 1))
            if not borda or acento(p):
                continue
            fino = (not a(x - 1, y) and not a(x + 1, y)) or (not a(x, y - 1) and not a(x, y + 1))
            if cinza(p) and fino:
                continue
            o2.putpixel((x, y), OUT)
    return o2

def folha(fr_dl, fr_ul, s, dur, cols=6):
    """fr_*: {anim: [células 64x64]}; devolve (imagem, meta)"""
    img = Image.new('RGBA', (cols * 64, 10 * 64), (0, 0, 0, 0))
    n = {}
    for i, a in enumerate(ANIMS):
        n[a] = len(fr_dl[a])
        for d, fr in enumerate((fr_dl, fr_ul)):
            for k, c in enumerate(fr[a]):
                img.alpha_composite(reduz(c, s), (k * 64, (2 * i + d) * 64))
    idle = [img.crop((k * 64, 0, k * 64 + 64, 64)) for k in range(n['idle'])]
    bb = bbox_de(idle)
    top = bb[1]
    cx = round((bb[0] + bb[2]) / 2)
    meta = {'cols': cols, 'n': n, 'dur': dur, 'top': top, 'por': [cx - 12, max(0, bb[3] - 24)]}
    return img, meta, bb

DUR = {'idle': [220, 220, 220, 220], 'walk': [100] * 6, 'atk': [90, 90, 120, 150], 'hurt': [80, 100, 110, 130], 'ko': [110, 120, 130, 400]}

def codifica(img):
    b = io.BytesIO(); img.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
