"""Roupas novas: cada uma é um item do PixelLab vestido em todas as animações do boneco pelado.

dados/<conjunto>/roupas/<nome>/
    item_DL.png, item_UL.png   a roupa sozinha, um quadro 64x64 por posição, na ordem de pelado/Todos.json
    roupa.json                 {"nome": "Robe de mago", "item": "<item id>", "descricao": "..."}

Camadas geradas (no lugar de roupa/roupa_pele quando a miniatura usa a roupa):
    roupa_<nome>, roupa_<nome>_fixo, roupa_<nome>_pele                      atrás do cabelo
    roupa_<nome>_pele_frente, roupa_<nome>_frente, roupa_<nome>_fixo_frente braço da frente, por cima do cabelo
roupa_<nome>: o tecido que troca de cor ("Cor da roupa"); _fixo: o resto (couro, metal, dourado, contorno
neutro), nunca muda; _pele: pixels da roupa com a cor da pele do boneco (mão, pescoço) -- mudam com a pele.
Qual material é o tecido: materiais.py e o "tecido" do roupa.json.

    python3 roupas.py <conjunto> [nome]      (o construir.py já chama)
"""
import json
import os
import numpy as np
from PIL import Image
import folha as sp
import boneco
from caminhos import dados


def lista(st):
    p = dados(st, 'roupas')
    if not os.path.isdir(p):
        return []
    return sorted(n for n in os.listdir(p) if os.path.exists(os.path.join(p, n, 'roupa.json')))


def ordem(st):
    """as posições (anim, quadro) das tiras, iguais para DL e UL; a pose da defesa é a de cada direção"""
    L = json.load(open(dados(st, 'pelado', 'Todos.json')))
    an = json.load(open(dados(st, 'animacoes.json')))
    out = {}
    for d in ('DL', 'UL'):
        o = []
        for a, k in L:
            if a == 'Guard':
                k = an['Guard']['pose'][d]
            o.append((a, k))
        out[d] = o
    return out


def tira(path):
    s = np.array(Image.open(path).convert('RGBA'))
    return [s[:, i * 64:(i + 1) * 64] for i in range(s.shape[1] // 64)]


def cores_pele(st):
    """as cores claras da pele do boneco (as que trocam de cor no app)"""
    g = np.array(Image.open(sp.SPR + st + '/corpo.png').convert('RGBA'))
    px = g[g[..., 3] > 0][:, :3]
    px = px[px.astype(int).sum(-1) >= 250]
    return {tuple(c) for c in np.unique(px, axis=0)}


def neutralizar(f, h0, h1, alvo=215):
    import colorsys
    out = f.copy()
    for c in {tuple(x) for x in f[f[..., 3] > 0][:, :3]}:
        h, l, sat = colorsys.rgb_to_hls(*(v / 255 for v in c))
        if sat > 0.05 and h0 <= h * 360 <= h1:
            r, g, b = colorsys.hls_to_rgb(alvo / 360, l, min(sat, 0.14))
            m = (f[..., :3] == c).all(-1) & (f[..., 3] > 0)
            out[m, :3] = (round(r * 255), round(g * 255), round(b * 255))
    return out


def frames_limpos(st, nome, d):
    """os quadros da roupa numa direção, prontos: extras (luvas) por cima, pedaços soltos fora, cores
    corrigidas, alfa 0/255"""
    pasta = dados(st, 'roupas', nome)
    cfg = json.load(open(os.path.join(pasta, 'roupa.json')))
    O = ordem(st)
    fr = tira(os.path.join(pasta, f'item_{d}.png'))
    assert len(fr) == len(O[d]), f'{nome} {d}: {len(fr)} quadros, esperava {len(O[d])}'
    nu = tira(dados(st, 'pelado', f'{d}_Todos.png'))
    # peças extras (ex. luvas) por cima; "colar": só onde há corpo, sem engrossar o braço
    for ex, ecfg in cfg.get('extras', {}).items():
        ef = tira(os.path.join(pasta, f'extra_{ex}_{d}.png'))
        for q, (f, e) in enumerate(zip(fr, ef)):
            m = e[..., 3] >= 128
            if ecfg.get('colar'):
                m &= nu[q][..., 3] > 0
            f = f.copy()
            f[m] = e[m]
            fr[q] = f
    out = []
    P = boneco.carregar_plano(st)
    tr = cfg.get('tronco')
    if tr and tr.get('direcao', 'DL') == d:
        qm = tr.get('modelo', 0)
        modelo = limpar(fr[qm], nu[qm], P[(d,) + tuple(O[d][qm])], boneco.queixo(st, d))
        pos_emb = None
        if cfg.get('emblema'):
            # onde o emblema fica no quadro modelo pronto (a IA pode tê-lo esquecido ali também)
            me = emblema(modelo, P[(d,) + tuple(O[d][qm])], qm, cfg['emblema'], pasta, d)
            ce = {tuple(_hexrgb(h)) for h in cfg['emblema']['cores']}
            pe = [(y, x) for y, x in zip(*np.nonzero(me[..., 3])) if tuple(int(v) for v in me[y, x, :3]) in ce]
            if pe:
                pos_emb = (min(y for y, _ in pe), min(x for _, x in pe))
    else:
        tr = None
    for q, f in enumerate(fr):
        p = P[(d,) + tuple(O[d][q])]
        f = limpar(f, nu[q], p, boneco.queixo(st, d))
        fixo = None
        if tr and O[d][q][0] in tr['animacoes']:
            import esqueleto
            f = tronco(f, nu[q], p, esqueleto.pontos(st, d, *O[d][q]), modelo)
            fixo = pos_emb
        if cfg.get('prata'):
            f = trocar(f, prata(cfg['prata']))
        if cfg.get('apagar'):
            f = apagar(f, cfg['apagar'])
        if cfg.get('emblema') and cfg['emblema'].get('direcao', d) == d:
            f = emblema(f, p, q, cfg['emblema'], pasta, d, fixo)
        for peca in cfg.get('bracos', []):
            import esqueleto
            f = braco(f, nu[q], esqueleto.pontos(st, d, *O[d][q]), p, dict(peca, tabela=aprender(st, nome, peca)))
        if cfg.get('neutralizar'):
            f = neutralizar(f, *cfg['neutralizar'])
        if cfg.get('trocar'):
            f = trocar(f, cfg['trocar'])
        out.append(f)
    return out


def limpar(f, nu, p, queixo):
    """limpeza que vale para toda roupa:
    - pedaços soltos longe do corpo (a IA às vezes desenha uma bola de magia, um fiapo);
    - sujeira de 1-2 pixels solta;
    - marcas da roupa caídas em cima da cabeça (um pedaço inteiro dentro da cabeça; manga passando na
      frente do rosto fica);
    - furinhos de 1 pixel no meio do tecido (mostravam a pele por baixo)."""
    from scipy.ndimage import label as _lab, binary_dilation as _dil
    f = f.copy()
    f[f[..., 3] < 128] = 0
    f[..., 3][f[..., 3] > 0] = 255
    corpo = nu[..., 3] > 0
    perto = _dil(corpo, iterations=2)
    cab = np.zeros(corpo.shape, bool)
    if not p['special']:
        cab = p['head'].copy()
        cab[queixo + p['dy'] + 1:] = False
    lab, n = _lab(f[..., 3] > 0, np.ones((3, 3)))
    for j in range(1, n + 1):
        m = lab == j
        if not (perto & m).any() or m.sum() <= 2 or not (m & ~cab).any():
            f[m] = 0
    a = f[..., 3] > 0
    for y, x in zip(*np.nonzero(~a & corpo)):
        if 0 < y < 63 and 0 < x < 63 and a[y - 1, x] and a[y + 1, x] and a[y, x - 1] and a[y, x + 1]:
            viz = [tuple(f[yy, xx]) for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1))]
            f[y, x] = max(set(viz), key=viz.count)
    return f


def tronco(f, nu, p, bracos, modelo):
    """o peito que a IA deixou à mostra (no corpo masculino, na magia, ela vestiu só o braço dobrado e a
    saia). O tronco não sai do lugar nessa animação, então onde o peito do boneco aparece sem roupa entra a
    roupa do quadro modelo (parado) no mesmo pixel (ou a cor do pixel do modelo mais perto).
    O peito: a pele ligada à linha do meio do tronco (entre os ombros, até a cintura), sem atravessar
    contorno escuro, mais as linhas escuras de músculo cercadas por ela. A mão e o antebraço que passam na
    frente (perto da linha cotovelo-pulso e do pulso) ficam de fora, e a cabeça e o pescoço também."""
    from scipy.ndimage import label as _lab, binary_dilation as _dil
    import materiais as M
    if not bracos or p['special']:
        return f
    f = f.copy()
    corpo = nu[..., 3] > 0
    L = M.oklab(nu[..., :3].astype(float))[..., 0]
    cab = _dil(p['head'], iterations=1)
    pele = corpo & (L >= .33) & ~cab
    lab, _ = _lab(pele)
    Y, X = np.mgrid[0:64, 0:64]
    PX, PY = X + .5, Y + .5

    def dseg(a, b):
        ab = b - a
        n2 = max(1e-6, float(ab @ ab))
        t = np.clip(((PX - a[0]) * ab[0] + (PY - a[1]) * ab[1]) / n2, 0, 1)
        return np.hypot(PX - (a[0] + t * ab[0]), PY - (a[1] + t * ab[1]))

    mao = np.zeros(corpo.shape, bool)
    for s, e, w in bracos:
        mao |= (np.hypot(PX - w[0], PY - w[1]) <= 2.8) | (dseg(e, w) <= 1.6)
    s1, s2 = bracos[0][0], bracos[1][0]
    mx, sy = (s1[0] + s2[0]) / 2, (s1[1] + s2[1]) / 2
    meio = (np.abs(PX - mx) <= 2.5) & (PY >= sy + 1) & (PY <= sy + 9)
    js = set(lab[meio & pele & ~mao].tolist()) - {0}
    alvo = np.isin(lab, list(js)) & ~mao
    for _ in range(2):
        viz = sum(np.roll(alvo, k, a) for k in (-1, 1) for a in (0, 1))
        alvo |= corpo & ~pele & ~cab & ~mao & (viz >= 3)
    alvo &= f[..., 3] == 0
    mod = modelo[..., 3] > 0
    my, mx_ = np.nonzero(mod)
    for y, x in zip(*np.nonzero(alvo)):
        if mod[y, x]:
            f[y, x] = modelo[y, x]
        else:
            k = int(np.argmin((my - y) ** 2 + (mx_ - x) ** 2))
            f[y, x] = modelo[my[k], mx_[k]]
    return f


def _hexrgb(h):
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


_APR = {}


def aprender(st, nome, peca):
    """como a IA sombreou essa peça sobre este boneco: para cada nível de luz do boneco (de 0.05 em 0.05),
    a cor da peça que a IA mais usou em cima dele, em todos os quadros. peca["extra"]: aprende da camada
    extra (ex. "luvas"); peca["cores"]: aprende dos pixels dessas cores na roupa."""
    import collections
    import json as _json
    import materiais as M
    key = (st, nome, _json.dumps({k: peca.get(k) for k in ('extra', 'cores')}, sort_keys=True))
    if key in _APR:
        return _APR[key]
    pasta = dados(st, 'roupas', nome)
    cores = set(peca.get('cores', []))
    tab = collections.defaultdict(collections.Counter)
    for d in ('DL', 'UL'):
        nu = tira(dados(st, 'pelado', f'{d}_Todos.png'))
        fonte = f'extra_{peca["extra"]}_{d}.png' if peca.get('extra') else f'item_{d}.png'
        for q, f in enumerate(tira(os.path.join(pasta, fonte))):
            L = M.oklab(nu[q][..., :3])[..., 0]
            m = (f[..., 3] >= 128) & (nu[q][..., 3] > 0)
            for y, x in zip(*np.nonzero(m)):
                h = '%02x%02x%02x' % tuple(int(v) for v in f[y, x, :3])
                if peca.get('extra') or h in cores:
                    tab[int(round(float(L[y, x]) * 20))][h] += 1
    ok = sorted(b for b in tab if sum(tab[b].values()) >= 8)
    T = np.zeros((21, 3), np.uint8)
    for b in range(21):
        bb = min(ok, key=lambda o: abs(o - b))
        T[b] = _hexrgb(tab[bb].most_common(1)[0][0])
    _APR[key] = T
    return T


def braco(f, nu, bracos, p, cfg):
    """completa uma peça do braço (luva ou manga) onde a IA a esqueceu ou pintou com a cor errada.
    O braço sai do próprio boneco: a partir da linha do esqueleto (ombro-cotovelo-pulso), a pele do braço
    (todos os tons de pele, sombra inclusive) ligada a essa linha, sem atravessar contorno escuro -- então
    não vaza para o tronco, a coxa ou o rosto, que são separados do braço por contorno -- mais o
    contorno em volta dela.
    cfg["de"]: "ombro" ou "cotovelo"; cfg["ate"]: "pulso" (manga: a mão fica de fora) ou "mao" (luva).
    Dentro desse braço, viram a peça: a pele à mostra e as cores de cfg["trocar"] (a cor errada que a IA
    usou ali). Cada pixel recebe o tom da peça do mesmo nível do sombreado do boneco: contorno -> contorno,
    sombra -> sombra, pele -> tom da peça, do jeito que a própria IA sombreou essa peça nos outros quadros
    (cfg["tabela"], de aprender). Onde a peça termina na pele (cotovelo da luva, punho da manga), uma
    linha de contorno da peça."""
    if not bracos:
        return f
    from scipy.ndimage import label as _lab
    import materiais as M
    f = f.copy()
    corpo = nu[..., 3] > 0
    cab = p['head'] if not p['special'] else np.zeros(corpo.shape, bool)
    L = M.oklab(nu[..., :3])[..., 0]
    if cfg.get('de') == 'ombro' and cab.any():
        from scipy.ndimage import binary_dilation as _dil
        cab = _dil(cab, np.ones((5, 5)))     # o pescoço e o alto dos ombros, logo abaixo da cabeça, ficam
    pele_ok = corpo & (L >= 0.33) & ~cab
    T = cfg['tabela']
    bins = np.clip(np.round(L * 20).astype(int), 0, 20)
    borda = T[5]
    trocar = {tuple(_hexrgb(h)) for h in cfg.get('trocar', [])}
    errado = np.zeros(corpo.shape, bool)
    if trocar:
        for y, x in zip(*np.nonzero(f[..., 3])):
            errado[y, x] = tuple(int(v) for v in f[y, x, :3]) in trocar
    nua = corpo & (f[..., 3] == 0)
    Y, X = np.mgrid[0:64, 0:64]
    PX, PY = X + .5, Y + .5

    def seg(a, b, t0=None, t1=None):
        ab = b - a
        n2 = max(1e-6, float(ab @ ab))
        t = ((PX - a[0]) * ab[0] + (PY - a[1]) * ab[1]) / n2
        tc = np.clip(t, 0, 1)
        dist = np.hypot(PX - (a[0] + tc * ab[0]), PY - (a[1] + tc * ab[1]))
        return dist, t * np.sqrt(n2)

    pintar = np.zeros(corpo.shape, bool)
    for s, e, w in bracos:
        if cfg.get('de', 'cotovelo') == 'ombro':
            s2 = s + (e - s) * 0.3
            d1, t1 = seg(s2, e)
            d2, t2 = seg(e, w)
            dist = np.minimum(d1, d2)
            dentro = (t1 >= -0.5) | (d2 < d1)
        else:
            dist, t2 = seg(e, w)
            dentro = t2 >= -0.5
        n = float(np.hypot(*(w - e)))
        if cfg.get('ate', 'mao') == 'pulso':
            dentro &= (t2 <= n - 1.0)
            faixa = dist <= 3.5
        else:
            v = (w - e) / (n or 1)
            dm, _ = seg(w, w + v * 2.5)
            faixa = (dist <= 3.5) | (dm <= 3.2)
        dom = pele_ok & faixa & dentro
        nucleo = dom & (dist <= 1.3)
        lab, _ = _lab(dom)
        js = set(lab[nucleo].tolist()) - {0}
        if not js:
            continue
        reg = np.isin(lab, list(js))
        viz = np.zeros(corpo.shape, bool)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                viz |= np.roll(np.roll(reg, dy, 0), dx, 1)
        reg |= viz & corpo & ~pele_ok & ~cab & faixa & dentro
        alvo = reg & ((nua if cfg.get('pele', True) else False) | errado)
        if alvo.sum() >= cfg.get('minimo', 2):
            pintar |= alvo
    if not pintar.any():
        return f
    f[pintar, :3] = T[bins[pintar]]
    f[pintar, 3] = 255
    nua = corpo & (f[..., 3] == 0)
    for y, x in zip(*np.nonzero(pintar)):
        if any(0 <= y + dy < 64 and 0 <= x + dx < 64 and nua[y + dy, x + dx]
               for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1))):
            f[y, x, :3] = borda
    return f


def prata(cores):
    """detalhes que a descrição pede em prata (fechos, bordado) e a IA pintou de lilás: cinza-prata
    levemente frio, com a mesma luz (OKLab L) de cada cor"""
    import materiais as M
    mapa = {}
    for h in cores:
        L = float(M.oklab(np.array(_hexrgb(h), float))[0])
        lab = np.array([L, 0.012 * np.cos(np.radians(255)), 0.012 * np.sin(np.radians(255))])
        mapa[h] = M.hx(M.oklab_rgb(lab))
    return mapa


_EMB = {}


def emblema(f, p, q, cfg, pasta, d, fixo=None):
    """o emblema do peito (ex. o sol dourado do clérigo) em todos os quadros: a IA desenhou em alguns e
    esqueceu em outros (pisca ao animar). Onde falta (menos de cfg["minimo"] pixels dele), sai o pedaço
    que houver e entra o emblema do quadro modelo (cfg["modelo"]), no lugar do peito: perto de
    cfg["lugar"] (mais metade do quanto a cabeça se mexeu), onde ele cai inteiro sobre o tecido do peito
    (cfg["sobre"]). fixo=(y, x): o peito não saiu do lugar (quadros do "tronco"): o emblema entra nessa
    posição, só no que cair sobre o tecido (o braço que passa na frente o cobre em parte)."""
    cores = {tuple(_hexrgb(h)) for h in cfg['cores']}
    sobre = {tuple(_hexrgb(h)) for h in cfg['sobre']}
    key = (pasta, d)
    if key not in _EMB:
        g = tira(os.path.join(pasta, f'item_{d}.png'))[cfg['modelo']]
        pts = [(y, x, tuple(int(v) for v in g[y, x, :3])) for y, x in zip(*np.nonzero(g[..., 3]))
               if tuple(int(v) for v in g[y, x, :3]) in cores]
        y0 = min(y for y, _, _ in pts); x0 = min(x for _, x, _ in pts)
        _EMB[key] = [(y - y0, x - x0, c) for y, x, c in pts]
    T = _EMB[key]
    em = [(y, x) for y, x in zip(*np.nonzero(f[..., 3])) if tuple(int(v) for v in f[y, x, :3]) in cores]
    if len(em) >= cfg.get('minimo', 10) or p['special']:
        return f
    f = f.copy()
    fundo = np.array(_hexrgb(cfg['sobre'][0]))
    for y, x in em:
        f[y, x, :3] = fundo
    if fixo:
        for ty, tx, c in T:
            y, x = fixo[0] + ty, fixo[1] + tx
            if 0 <= y < 64 and 0 <= x < 64 and f[y, x, 3] and tuple(int(v) for v in f[y, x, :3]) in sobre:
                f[y, x, :3] = c
        return f
    ey, ex = cfg['lugar']
    ey += int(round(p.get('dy', 0) / 2)); ex += int(round(p.get('dx', 0) / 2))
    melhor = None
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            ok = 0
            for ty, tx, _ in T:
                y, x = ey + dy + ty, ex + dx + tx
                if 0 <= y < 64 and 0 <= x < 64 and f[y, x, 3] and tuple(int(v) for v in f[y, x, :3]) in sobre:
                    ok += 1
            sc = (ok, -(abs(dy) + abs(dx)))
            if melhor is None or sc > melhor[0]:
                melhor = (sc, dy, dx)
    (ok, _), dy, dx = melhor
    if ok >= 0.9 * len(T):
        for ty, tx, c in T:
            f[ey + dy + ty, ex + dx + tx, :3] = c
    return f


def apagar(f, cores):
    """pontinhos soltos de uma cor que não é da roupa (ex. verde-água no punho em alguns quadros, ruído
    da IA): cada um vira a cor mais comum entre os vizinhos que são da roupa (ou some, se não houver)"""
    alvo = {tuple(_hexrgb(h)) for h in cores}
    f = f.copy()
    m = np.zeros(f.shape[:2], bool)
    for y, x in zip(*np.nonzero(f[..., 3])):
        m[y, x] = tuple(int(v) for v in f[y, x, :3]) in alvo
    for _ in range(4):
        if not m.any():
            break
        novo = f.copy()
        for y, x in zip(*np.nonzero(m)):
            viz = [tuple(f[yy, xx]) for yy in range(max(0, y - 1), min(64, y + 2))
                   for xx in range(max(0, x - 1), min(64, x + 2))
                   if (yy, xx) != (y, x) and f[yy, xx, 3] and not m[yy, xx]]
            if viz:
                novo[y, x] = max(set(viz), key=viz.count)
                m[y, x] = False
        f = novo
    f[m] = 0
    return f


def trocar(f, mapa):
    """cores trocadas à mão, "rrggbb": "rrggbb" (sujeira de cor estranha, bordado da cor errada)"""
    out = f.copy()
    for a_, b_ in mapa.items():
        c = tuple(int(a_[i:i + 2], 16) for i in (0, 2, 4))
        m = (f[..., :3] == c).all(-1) & (f[..., 3] > 0)
        out[m, :3] = [int(b_[i:i + 2], 16) for i in (0, 2, 4)]
    return out


def construir(st, nome, P=None):
    import animacoes
    import materiais
    P = P or boneco.carregar_plano(st)
    vazio = lambda: [np.zeros((64, 64, 4), np.uint8) for _ in range(sp.N)]
    K = ('t', 'x', 'p', 'tf', 'xf', 'pf')
    out = {k: vazio() for k in K}
    pele = cores_pele(st)
    O = ordem(st)
    nu = {d: tira(dados(st, 'pelado', f'{d}_Todos.png')) for d in ('DL', 'UL')}
    for d in ('DL', 'UL'):
        mir = sp.ESPELHO[d]
        for (a, k), f in zip(O[d], frames_limpos(st, nome, d)):
            i, j = sp.idx(a, d, k), sp.idx(a, mir, k)
            p = P[(d, a, k)]
            cor = f[..., :3]
            al = f[..., 3] > 0
            ep = np.zeros(f.shape[:2], bool)
            for y, x in zip(*np.nonzero(al)):
                ep[y, x] = tuple(int(v) for v in cor[y, x]) in pele
            g0 = f.copy()
            g0[ep] = 0
            te = materiais.mascara(st, nome, g0, p, nu[d][O[d].index((a, k))]) & al & ~ep
            fx = al & ~ep & ~te
            fm = p['front'] & ~boneco.ombro(st, d, a, k)
            for nm, m in (('t', te & ~fm), ('x', fx & ~fm), ('p', ep & ~fm), ('tf', te & fm), ('xf', fx & fm), ('pf', ep & fm)):
                g = np.zeros_like(f)
                g[m] = f[m]
                out[nm][i] = g
                out[nm][j] = g[:, ::-1].copy()
    nomes = {'t': f'roupa_{nome}', 'x': f'roupa_{nome}_fixo', 'p': f'roupa_{nome}_pele',
             'tf': f'roupa_{nome}_frente', 'xf': f'roupa_{nome}_fixo_frente', 'pf': f'roupa_{nome}_pele_frente'}
    for k, l in nomes.items():
        sp.save(st, l, animacoes.aplicar(st, out[k]))


if __name__ == '__main__':
    import sys
    st = sys.argv[1]
    for n in (sys.argv[2:] or lista(st)):
        construir(st, n)
        print('ok', st, n)
    sp.rehash()
