"""Corta, nivela e grava os sons: python3 fazer.py <pasta dos brutos>/bruto <pasta pronta>/sons [nomes…]. Sem nomes, faz todos."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audio import *; from receita import LACOS, GOLPES
BRUTO, SAIDA = sys.argv[1], sys.argv[2]; SO = set(sys.argv[3:])
def fonte(f): return f"{BRUTO}/../atlas-sons/{f[6:]}.opus" if isinstance(f, str) else f'{BRUTO}/{f}.ogg'
def largo(x):  # gravação mono vira estéreo: cada lado usa um trecho diferente
    n = len(x) // 2; k = int(len(x) * .43); return np.stack([x[:, 0], np.roll(x[:, 0], k)], axis=1)
def ganho(y, alvo, medida, teto=-1.5, folga=6): return 10 ** (min(alvo - medida, teto - pico(y) + folga) / 20)
cat_f = f'{SAIDA}/medidas.json'; M = json.load(open(cat_f)) if os.path.exists(cat_f) else {}
os.makedirs(f'{SAIDA}/amb', exist_ok=True); os.makedirs(f'{SAIDA}/fx', exist_ok=True)
for nome, (f, dur, o) in LACOS.items():
    if SO and nome not in SO: continue
    o = dict(o); x = le(fonte(f)); l = o.pop('largo', 0)
    if l: x = largo(x)
    alvo = o.pop('alvo', -24); folga = o.pop('folga', 6); xf = o.get('xf', 2.5)
    y, d, ini = laco(x, dur, alvo=-30, teto=0, **o)
    y = y * ganho(y, alvo, lufs(y), -2, folga); y = segura(y, -2)
    n = int(round(d * SR)); y[n:] = y[:len(y) - n]
    grava(y, f'{SAIDA}/amb/{nome}.mp3', '128k')
    M['amb/' + nome] = dict(dur=round(d, 3), lufs=round(lufs(y), 1), pico=round(pico(y), 1), ini=ini, kb=os.path.getsize(f'{SAIDA}/amb/{nome}.mp3') // 1024)
    print(nome, M['amb/' + nome], flush=True)
def monta(v):
    if isinstance(v, list):  # vários trechos em sequência: (fonte, início, fim, posição)
        P = [(golpe(le(fonte(f)), a, b, alvo=-18, teto=-1.5), p) for f, a, b, p in v]; n = max(int(p * SR) + len(g) for g, p in P); y = np.zeros((n, 2))
        for g, p in P: k = int(p * SR); y[k:k + len(g)] += g
        return y
    f, a, b = v[:3]; o = dict(v[3]) if len(v) > 3 else {}; x = le(fonte(f)); tom = o.pop('tom', 1)
    y = golpe(x, a, b, alvo=-18, teto=0, **{**dict(desce=min(.25, (b - a) * .25)), **o})
    if tom != 1: y = signal.resample(y, int(len(y) / tom), axis=0)
    return y
VAO = .3  # silêncio entre as variações: todas ficam num arquivo só, e o app toca o pedaço
for nome, V in GOLPES.items():
    if SO and nome not in SO: continue
    L, P, t, mono = [], [np.zeros((int(.05 * SR), 2))], .05, True
    for v in V:
        y = monta(v); y = y * ganho(y, -17, lufs_max(y)); y = segura(y, -1.5)
        lado = float(np.sqrt(np.mean((y[:, 0] - y[:, 1]) ** 2)) / (np.sqrt(np.mean(y ** 2)) + 1e-9)); mono = mono and lado < .02
        L.append([round(t, 3), round(len(y) / SR, 3)]); P += [y, np.zeros((int(VAO * SR), 2))]; t += (len(y) + int(VAO * SR)) / SR
    a = f'{SAIDA}/fx/{nome}.mp3'; grava(np.vstack(P), a, '80k' if mono else '128k', mono)
    M['fx/' + nome] = L; print(nome, len(L), 'mono' if mono else 'estéreo', os.path.getsize(a) // 1024, 'KB', flush=True)
json.dump(M, open(cat_f, 'w'), ensure_ascii=False, indent=0)
