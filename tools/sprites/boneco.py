"""Boneco em peças: cabeça padrão + braço da frente em camadas próprias.

Fontes (tools/sprites/dados/<conjunto>/):
  originais/corpo.png, roupa.png   corpo e roupa antes da divisão em peças (desenho mestre)
  careca/<dir>_<anim>.png          nossos quadros exatos sem cabelo (os mesmos enviados ao PixelLab)
  cabeca_nua.png                   cabeça sem cabelo do PixelLab (DL e UL, 60x60) para completar o contorno
  esqueleto_DL.json                pontos do braço (ombro, cotovelo, pulso) por quadro, do PixelLab
  plano.json + plano_frente.png + plano_cabeca.png
                                   posição da cabeça em cada quadro e máscaras (saída de plano())

Passos: plano() -> salvar_plano(); construir(carregar_plano()) -> gravar()
"""
import json
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, binary_erosion, label
import folha as sp
from caminhos import dados
from util import shift

_CAB = {}


def cabeca(st):
    """dados/<conjunto>/cabeca.json: linha do queixo em cada direção"""
    if st not in _CAB:
        _CAB[st] = json.load(open(dados(st, 'cabeca.json')))
    return _CAB[st]


def queixo(st, d):
    """linha do queixo da cabeça padrão (Parado 0) na direção d"""
    return cabeca(st)['queixo'][d]


def SPECIAL(d, a, k):
    """quadros onde a cabeça não é trocada pela padrão: a queda (caído no chão) e o clarão do dano
    (que é o quadro 1 do dano em branco). No dano de frente, onde a cabeça girava, ela sai inteira e
    entra a padrão (animacoes.json, "cabeca_girada")."""
    return a == 'KO' or (a == 'Hurt' and k == 0)


def _img(*p):
    return np.array(Image.open(dados(*p)).convert('RGBA'))


def originais(st, l):
    g = _img(st, 'originais', l + '.png')
    return [g[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64].copy() for i in range(sp.N)]


def _k_orig(a, k):
    """número do quadro nas tiras originais (as que foram ao PixelLab): no dano começa no 1
    (o 0 do app é o clarão); a queda agora é só o quadro caído"""
    return k - 1 if a == 'Hurt' else (k + sp.KO_ORIG if a == 'KO' else k)


def careca(st, d, a, k):
    s = _img(st, 'careca', f'{d}_{a}.png')
    kk = _k_orig(a, k)
    return s[:, kk * 64:(kk + 1) * 64]


def cabeca_limpa(st, d):
    """a cabeça desenhada em todos os quadros (menos os especiais): a cabeça pelada do PixelLab, limpa,
    sem sobra de cabelo nem sombra dele no rosto. Tem o mesmo contorno de head_template."""
    nua = _img(st, 'cabeca_nua.png')
    j = 0 if d == 'DL' else 1
    o = nua[:, j * 64:(j + 1) * 64].copy()
    o[queixo(st, d) + 1:] = 0
    return o


def pescoco(st, d):
    """a linha logo abaixo do queixo da cabeça pelada: o começo do pescoço, igual em todos os quadros (o
    contorno do queixo antigo do desenho original ficava ali)"""
    nua = _img(st, 'cabeca_nua.png')
    j = 0 if d == 'DL' else 1
    o = np.zeros((64, 64, 4), np.uint8)
    q = queixo(st, d) + 1
    o[q] = nua[q, j * 64:(j + 1) * 64]
    return o


def head_template(st, d):
    """cabeça padrão da direção, para achar a cabeça nos quadros (plano): a cabeça do Parado 0, com o
    contorno completado pela cabeça nua"""
    g = _img(st, 'originais', 'corpo.png')
    i = sp.idx('Idle', d, 0)
    c = g[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64].copy()
    nua = _img(st, 'cabeca_nua.png')       # DL e UL lado a lado, 64x64 cada, já na posição do quadro
    j = 0 if d == 'DL' else 1
    o = nua[:, j * 64:(j + 1) * 64]
    fill = (o[..., 3] > 0) & (c[..., 3] == 0)
    c[fill] = o[fill]
    c[queixo(st, d) + 1:] = 0
    return c


def _segdist(P, a, b):
    a = np.array(a, float); b = np.array(b, float); ab = b - a
    t = np.clip(((P - a) @ ab) / max(1e-6, ab @ ab), 0, 1)
    return np.linalg.norm(P - (a + t[:, None] * ab), axis=1)


def arm_mask(frame, kp, R=2.6, Rh=3.2, start=0.35, ext=2.0):
    """pixels do quadro perto da linha ombro-cotovelo-pulso (o braço)"""
    s, e, w = [np.array(p) * 64 for p in kp[:3]]
    s2 = s + (e - s) * start
    v = w - e
    n = np.linalg.norm(v)
    w2 = w + (v / n * ext if n > 0 else 0)
    al = frame[..., 3] > 0
    ys, xs = np.nonzero(al)
    P = np.stack([xs + .5, ys + .5], 1)
    d = np.minimum(_segdist(P, s2, e), _segdist(P, e, w2))
    dh = np.linalg.norm(P - w, axis=1)
    sel = (d <= R) | (dh <= Rh)
    m = np.zeros(al.shape, bool)
    m[ys[sel], xs[sel]] = True
    return m


_SK = {}


def esqueleto(st):
    if st not in _SK:
        _SK[st] = json.load(open(dados(st, 'esqueleto_DL.json')))
    return _SK[st]


def frontmask(st, d, a, k, frame):
    key = f'{d}_{a}_{k + sp.KO_ORIG if a == "KO" else k}'
    SK = esqueleto(st)
    if d != 'DL' or key not in SK:
        return np.zeros(frame.shape[:2], bool)
    kp = SK[key]
    m = arm_mask(frame, kp[:3])
    neck = kp[6]
    if kp[5][0] < neck[0] - 0.01:   # braço de trás cruzando na frente do corpo
        m |= arm_mask(frame, kp[3:6])
    return m


def ombro(st, d, a, k, R=3.5):
    """o ombro do braço da frente (raio R em volta do ponto do ombro): fica embaixo do cabelo, que cai
    por cima dele; o braço da frente só passa por cima do cabelo dali para baixo"""
    m = np.zeros((64, 64), bool)
    key = f'{d}_{a}_{k + sp.KO_ORIG if a == "KO" else k}'
    SK = esqueleto(st)
    if d != 'DL' or key not in SK:
        return m
    sx, sy = (np.array(SK[key][0]) * 64)
    yy, xx = np.mgrid[0:64, 0:64]
    return (xx + .5 - sx) ** 2 + (yy + .5 - sy) ** 2 <= R * R


def track(T, frame, excl, R=4):
    """onde a cabeça padrão T encaixa melhor no quadro (fração de pixels com a mesma cor)"""
    tm = T[..., 3] > 0
    ty, tx = np.nonzero(tm)
    col = T[ty, tx, :3].astype(int)
    best = (-1, 0, 0)
    for dy in range(-R, R + 1):
        for dx in range(-R, R + 1):
            y = ty + dy; x = tx + dx
            ok = (y >= 0) & (y < 64) & (x >= 0) & (x < 64)
            yy, xx, cc = y[ok], x[ok], col[ok]
            f = frame[yy, xx]
            use = ~excl[yy, xx]
            good = (f[:, 3] > 0) & (np.abs(f[:, :3].astype(int) - cc).sum(1) < 45) & use
            s = good.sum() / max(1, use.sum())
            if s > best[0]:
                best = (round(float(s), 3), dy, dx)
    return best


def plano(st='guerreira'):
    import animacoes
    R = animacoes.regras(st)
    fixo = animacoes.caminho_fixo(st)
    girada = animacoes.cabeca_girada(st)
    P = {}
    for d in ('DL', 'UL'):
        T = head_template(st, d)
        for a, n in sp.ANIMS:
            for k in range(n):
                if a in R and k != R[a]['pose'][d]:
                    continue                      # sai da pose (segunda passada)
                if a == 'Hurt' and k == 0:
                    P[(d, a, k)] = dict(special=True, front=np.zeros((64, 64), bool))
                    continue
                f = careca(st, d, a, k)
                fm = frontmask(st, d, a, k, f)
                if SPECIAL(d, a, k):
                    P[(d, a, k)] = dict(special=True, front=fm)
                    continue
                s, dy, dx = track(T, f, fm)
                if (a, d) in fixo:                    # caminho da cabeça corrigido à mão (animacoes.json)
                    dy, dx = fixo[(a, d)][k]
                Ts = shift(T, dy, dx)[..., 3] > 0
                body = f[..., 3] > 0
                chin = queixo(st, d) + dy
                above = body & ~binary_dilation(Ts, iterations=1)
                above[chin:] = False
                lab, nn = label(above, np.ones((3, 3)))
                near = binary_dilation(fm, iterations=1)
                above = np.isin(lab, [j for j in range(1, nn + 1) if (near & (lab == j)).any()])   # só pedaços ligados ao braço
                if (d, a, k) in girada:
                    above[:] = False                  # cabeça girada: o que sobra dela não é braço
                P[(d, a, k)] = dict(special=False, dy=dy, dx=dx, score=s,
                                    front=(fm | above) if d == 'DL' else np.zeros_like(fm), head=Ts)
        for a, r in R.items():                    # pose + respiração: a cabeça desce 1 px inteira
            base = P[(d, a, r['pose'][d])]
            for k, bb in enumerate(r['respira']):
                if k == r['pose'][d]:
                    continue
                p = dict(base)
                p['dy'] = base['dy'] + bb
                p['front'] = animacoes.respirar(base['front'].astype(np.uint8), bb).astype(bool)
                p['head'] = shift(base['head'].astype(np.uint8), bb, 0).astype(bool)
                P[(d, a, k)] = p
    return P


def seguir_cabeca(st, src, P):
    """peça presa à cabeça (cabelo, orelha, chifre, elmo...): o desenho do Parado 0 de cada direção,
    colocado em cada quadro onde a cabeça está (plano). Nos quadros especiais (queda e começo do dano,
    onde a cabeça gira) fica o desenho original daquele quadro. src: os quadros originais da peça."""
    import animacoes
    out = [np.zeros((64, 64, 4), np.uint8) for _ in range(sp.N)]
    for d, mir in sp.ESPELHO.items():
        base = src[sp.idx('Idle', d, 0)]
        for a, n in sp.ANIMS:
            for k in range(n):
                p = P[(d, a, k)]
                i = sp.idx(a, d, k)
                f = src[i].copy() if p['special'] else shift(base, p['dy'], p['dx'])
                out[i] = f
                out[sp.idx(a, mir, k)] = f[:, ::-1].copy()
    return animacoes.aplicar(st, out, respiracao=False)


# ---------- guardar / ler o plano ----------

def salvar_plano(P, st='guerreira'):
    js = {}
    fr = [np.zeros((64, 64), np.uint8) for _ in range(sp.N)]
    hd = [np.zeros((64, 64), np.uint8) for _ in range(sp.N)]
    for (d, a, k), p in P.items():
        e = {'especial': bool(p['special'])}
        if not p['special']:
            e.update(dy=int(p['dy']), dx=int(p['dx']), nota=float(p['score']))
        js.setdefault(d, {}).setdefault(a, []).append(e)
        i = sp.idx(a, d, k)
        fr[i] = p['front'].astype(np.uint8) * 255
        if 'head' in p:
            hd[i] = p['head'].astype(np.uint8) * 255
    json.dump(js, open(dados(st, 'plano.json'), 'w'), ensure_ascii=False, indent=1)
    Image.fromarray(sp.montar_grade(fr)).save(dados(st, 'plano_frente.png'), optimize=True)
    Image.fromarray(sp.montar_grade(hd)).save(dados(st, 'plano_cabeca.png'), optimize=True)


def carregar_plano(st='guerreira'):
    js = json.load(open(dados(st, 'plano.json')))
    F = np.array(Image.open(dados(st, 'plano_frente.png'))) > 0
    Hd = np.array(Image.open(dados(st, 'plano_cabeca.png'))) > 0
    P = {}
    for d in js:
        for a in js[d]:
            for k, e in enumerate(js[d][a]):
                i = sp.idx(a, d, k)
                sl = np.s_[(i // sp.C) * 64:(i // sp.C + 1) * 64, (i % sp.C) * 64:(i % sp.C + 1) * 64]
                p = {'special': e['especial'], 'front': F[sl].copy()}
                if not e['especial']:
                    p.update(dy=e['dy'], dx=e['dx'], score=e['nota'], head=Hd[sl].copy())
                P[(d, a, k)] = p
    return P


# ---------- camadas ----------

def construir(P, st='guerreira'):
    import animacoes
    girada = animacoes.cabeca_girada(st)
    L = {l: animacoes.aplicar(st, originais(st, l)) for l in ('corpo', 'roupa')}
    out = {l: [f.copy() for f in L[l]] for l in L}
    outF = {l: [np.zeros_like(f) for f in L[l]] for l in L}
    T = {d: cabeca_limpa(st, d) for d in ('DL', 'UL')}
    for d, mir in sp.ESPELHO.items():
        for a, n in sp.ANIMS:
            for k in range(n):
                p = P[(d, a, k)]
                i = sp.idx(a, d, k)
                j = sp.idx(a, mir, k)
                c = out['corpo'][i]
                if not p['special']:
                    Ts = shift(T[d], p['dy'], p['dx'])
                    hm = Ts[..., 3] > 0
                    chin = queixo(st, d) + p['dy']
                    # cabeça antiga: pixels do corpo acima do queixo que não são braço
                    old = (c[..., 3] > 0) & ~p['front']
                    old[chin + 1:] = False
                    keep = c.copy()
                    if (d, a, k) in girada:           # a cabeça girada sai inteira
                        c[old] = 0
                    ring = binary_dilation(hm, iterations=3) & ~hm
                    ys, xs = np.nonzero(hm)
                    cx = (xs.min() + xs.max()) / 2
                    top = ys.min()
                    zone = np.zeros_like(hm)
                    if d == 'DL':
                        zone[:, int(cx):] = True
                        zone[:top + 3] = True    # nuca/topo: onde o cabelo encosta
                    ring &= zone                 # de costas não apaga nada
                    c[old & ring] = 0
                    c[hm] = Ts[hm]               # a cabeça limpa inteira, rosto junto: igual em todos os quadros
                    # começo do pescoço: a linha da cabeça pelada logo abaixo do queixo, e o contorno antigo que
                    # sobrava encostado nela do lado do rosto sai
                    N = shift(pescoco(st, d), p['dy'], p['dx'])
                    nm = (N[..., 3] > 0) & (c[..., 3] > 0) & ~p['front']
                    c[nm] = N[nm]
                    q1 = chin + 1
                    xs_ = np.nonzero(N[q1, :, 3] > 0)[0]
                    if d == 'DL' and len(xs_) and 0 <= q1 < 64:
                        for x in (xs_.min() - 1, xs_.min() - 2):
                            px = c[q1, x]
                            if px[3] and int(px[:3].astype(int).sum()) < 250 and not p['front'][q1, x] \
                                    and c[q1, x - 1, 3] == 0:
                                c[q1, x] = 0
                    # contorno da cabeça antiga que sobrou em volta da padrão: pedaço que fica todo a até 2 px
                    # dela (braço e ombro vão além e ficam)
                    resto = (c[..., 3] > 0) & ~hm & ~p['front']
                    resto[chin + 1:] = False
                    lab, nn = label(resto, np.ones((3, 3)))
                    perto = binary_dilation(hm, iterations=2)
                    for jj in range(1, nn + 1):
                        pd = lab == jj
                        if not (pd & ~perto).any():
                            c[pd] = 0
                    fr_ = p['front']
                    c[fr_] = keep[fr_]          # o braço na frente do rosto continua o desenho original
                    # a máscara do braço (esqueleto) é larga e pega pedaços do rosto original, que estava em outro
                    # lugar: dentro da cabeça limpa só fica do original o que é braço de verdade -- pele ligada ao
                    # braço de fora da cabeça e o contorno encostado nela; o resto (olho, bochecha antiga) volta a
                    # ser a cabeça limpa e sai da camada da frente
                    L_ = keep[..., :3].astype(int).sum(-1)
                    a_ = keep[..., 3] > 0
                    dentro = fr_ & hm & a_
                    pele = fr_ & a_ & (L_ >= 250) & (L_ <= 660)
                    lab, nn = label(pele)
                    fora = fr_ & ~hm & a_
                    bracos = [jj for jj in range(1, nn + 1) if ((lab == jj) & ~hm).any()]
                    braco = np.isin(lab, bracos) & pele
                    cruz = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], bool)
                    contorno = dentro & (L_ < 250) & binary_dilation(braco | fora & (L_ < 250), cruz)
                    tira = dentro & ~(braco | contorno)
                    c[tira] = Ts[tira]
                    out['roupa'][i][hm & (c[..., 3] > 0) & (np.arange(64)[:, None] < chin - 3)] = 0   # nada de roupa por cima do rosto
                    # sobra da cabeça antiga: pedacinho (até 3 px) solto acima do queixo, longe do resto do boneco
                    lab, nn = label((c[..., 3] > 0) | (out['roupa'][i][..., 3] > 0), np.ones((3, 3)))
                    sobra = (np.bincount(lab.ravel())[lab] <= 3) & (lab > 0)
                    sobra[chin + 1:] = False
                    c[sobra] = 0
                    out['roupa'][i][sobra] = 0
                fm = p['front'] & ~ombro(st, d, a, k)
                if not p['special']:
                    fm &= ~tira
                for l in L:
                    src = out[l][i]
                    m = fm & (src[..., 3] > 0)
                    outF[l][i][m] = src[m]
                    src[m] = 0
                for l in L:
                    out[l][j] = out[l][i][:, ::-1].copy()
                    outF[l][j] = outF[l][i][:, ::-1].copy()
    return out, outF


def separar_fixo(fr, st):
    """pele: o que não pode mudar de cor (pupila e cílio encostados no branco do olho) vai para <nome>_fixo"""
    import cores
    tp, _ = cores.tints(st)
    base, fixo = [], []
    for f in fr:
        k = tp.olho(f)
        b = f.copy(); b[k] = 0
        x = np.zeros_like(f); x[k] = f[k]
        base.append(b); fixo.append(x)
    return base, fixo


CORPO = ('corpo', 'corpo_fixo', 'roupa', 'roupa_fixo', 'corpo_frente', 'corpo_frente_fixo', 'roupa_frente',
         'roupa_fixo_frente')


def soltos(cam, R=1):
    """pedacinhos da roupa que ficaram soltos no ar, longe do corpo (ex. um resto do cabo da espada
    original perto da cabeça num quadro do ataque): saem"""
    from scipy.ndimage import label
    for i in range(sp.N):
        tudo = np.zeros((64, 64), bool)
        for l in ('corpo', 'corpo_frente', 'roupa', 'roupa_frente'):
            tudo |= cam[l][i][..., 3] > 0
        lab, n = label(tudo, np.ones((3, 3)))
        if n <= 1:
            continue
        maior = np.argmax(np.bincount(lab.ravel())[1:]) + 1
        for j in range(1, n + 1):
            m = lab == j
            if j == maior or m.sum() > 12:
                continue
            for l in ('roupa', 'roupa_frente'):
                f = cam[l][i]
                if (f[..., 3][m] > 0).all() or not (cam['corpo'][i][..., 3][m] > 0).any():
                    f[m & (f[..., 3] > 0)] = 0


def dividir_tecido(fr, st):
    """a roupa da armadura em duas camadas: o tecido (troca de cor, cores.TECIDO_ARMADURA) e o resto
    (couro, metal: _fixo). No clarão do dano (branco) não há tecido; fica tudo no _fixo"""
    import materiais
    regras, amb = materiais.regras_de(st, 'armadura')
    te, fx = [], []
    for f in fr:
        m = materiais.separar(f, regras, amb) if f[..., 3].any() else np.zeros(f.shape[:2], bool)
        a = f.copy(); a[~m] = 0
        b = f.copy(); b[m] = 0
        te.append(a); fx.append(b)
    return te, fx


def gravar(out, outF, st='guerreira'):
    import animacoes
    cam = {}
    for l in ('corpo', 'roupa'):
        pele = l != 'roupa'
        for nome, fr in ((l, out[l]), (l + '_frente', outF[l])):
            fr = animacoes.aplicar(st, fr)
            if pele:
                fr, cam[nome + '_fixo'] = separar_fixo(fr, st)
            cam[nome] = fr
    soltos(cam)
    for nome in ('roupa', 'roupa_frente'):
        cam[nome], cam[nome.replace('roupa', 'roupa_fixo')] = dividir_tecido(cam[nome], st)
    for nome in CORPO:
        sp.save(st, nome, animacoes.aplicar(st, cam[nome]))
    sp.rehash()


if __name__ == '__main__':
    import sys
    st = sys.argv[1] if len(sys.argv) > 1 else 'guerreira'
    if 'plano' in sys.argv:
        salvar_plano(plano(st), st)
    out, outF = construir(carregar_plano(st), st)
    gravar(out, outF, st)
    print('ok')
