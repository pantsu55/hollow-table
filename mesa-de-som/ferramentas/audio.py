"""Ferramentas de áudio do teste de sons: ler, medir, cortar, fazer laço sem emenda e gravar em MP3."""
import subprocess, numpy as np
from scipy import signal
SR = 44100

def le(arq, ini=None, dur=None):
    a = ['ffmpeg', '-v', 'error'] + (['-ss', str(ini)] if ini else []) + (['-t', str(dur)] if dur else [])
    r = subprocess.run(a + ['-i', arq, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)

def grava(x, arq, k=None, mono=False):
    k = k or '128k'
    x = np.clip(x, -1, 1).astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-map_metadata', '-1'] +
                   (['-ac', '1'] if mono else []) + ['-c:a', 'libmp3lame', '-b:a', k, arq], input=x.tobytes(), check=True)

# ponderação K da norma ITU-R BS.1770, para 44,1 kHz
def _k():
    def shelf(f0, G, Q):
        K = np.tan(np.pi * f0 / SR); Vh = 10 ** (G / 20); Vb = Vh ** 0.4996667741545416; a0 = 1 + K / Q + K * K
        return [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    def hp(f0, Q):
        K = np.tan(np.pi * f0 / SR); a0 = 1 + K / Q + K * K
        return [1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    return shelf(1681.974450955533, 3.999843853973347, 0.7071752369554196), hp(38.13547087602444, 0.5003270373238773)
_S, _H = _k()

def blocos(x, bl=0.4, passo=0.1):
    y = signal.lfilter(*_H, signal.lfilter(*_S, x, axis=0), axis=0)
    e = np.vstack([np.zeros((1, 2)), np.cumsum(y * y, axis=0)])
    n, p = int(bl * SR), int(passo * SR)
    if len(x) < n: n = len(x)
    i = np.arange(0, len(x) - n + 1, p)
    m = ((e[i + n] - e[i]) / n).sum(axis=1)
    return -0.691 + 10 * np.log10(m + 1e-12)

def lufs(x):
    b = blocos(x); g = b[b > -70]
    if not len(g): return -99.0
    m = lambda v: 10 * np.log10(np.mean(10 ** (v / 10)))
    r = g[g > m(g) - 10]
    return float(m(r if len(r) else g))

def lufs_max(x):
    return float(np.max(blocos(x)))

def pico(x):
    return float(20 * np.log10(np.max(np.abs(signal.resample_poly(x, 2, 1, axis=0))) + 1e-9)) if len(x) < SR * 30 else float(20 * np.log10(np.max(np.abs(x)) + 1e-9))

def passa_alta(x, f):
    return signal.sosfiltfilt(signal.butter(2, f, 'high', fs=SR, output='sos'), x, axis=0)

def passa_baixa(x, f):
    return signal.sosfiltfilt(signal.butter(2, f, 'low', fs=SR, output='sos'), x, axis=0)

def segura(x, teto=-1.5):
    """Limitador suave com antecipação de 5 ms: só atua nos picos acima do teto."""
    t = 10 ** (teto / 20); p = np.max(np.abs(x), axis=1)
    if p.max() <= t: return x
    g = np.minimum(1, t / np.maximum(p, 1e-9)); w = int(.005 * SR)
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(g, 2 * w + 1)
    a = np.exp(-1 / (.08 * SR)); r = g.copy()
    env = signal.lfilter([1 - a], [1, -a], 1 - g[::-1])[::-1]  # solta devagar
    r = np.minimum(g, 1 - np.maximum(env, 0))
    k = np.hanning(2 * w + 1); k /= k.sum()
    r = np.minimum(signal.fftconvolve(np.pad(r, w, mode='edge'), k, 'valid'), 1)
    return np.clip(x * r[:, None], -t, t)

def melhor_trecho(x, dur, folga=0.0):
    """Começo do trecho mais parelho: sem estouros, sem subida nem queda entre as pontas."""
    b = blocos(x, .4, .5); n = int(dur / .5)
    if len(b) <= n: return 0.0
    best = (1e9, 0)
    for i in range(0, len(b) - n):
        s = b[i:i + n]; med = np.median(s)
        nota = np.std(s) + .5 * max(0, s.max() - med - 4) + .5 * max(0, med - s.min() - 8) + .6 * abs(np.median(s[:8]) - np.median(s[-8:]))
        if nota < best[0]: best = (nota, i)
    return best[1] * .5

def laco(x, dur, xf=2.5, ini=None, corte=35, alvo=-24, teto=-2, margem=1.0):
    """Trecho que se repete sem emenda. O arquivo sai com `margem` a mais, igual ao começo: o app repete de 0,5 s até 0,5 s + dur."""
    tot = dur + xf
    if len(x) < tot * SR:
        dur = len(x) / SR - xf; tot = dur + xf
    if ini is None: ini = melhor_trecho(x, tot)
    a = x[int(ini * SR):int(ini * SR) + int(tot * SR)].copy()
    if corte: a = passa_alta(a, corte)
    n, m = int(dur * SR), int(xf * SR); m = min(m, len(a) - n)
    t = np.linspace(0, np.pi / 2, m)[:, None]
    y = a[:n].copy(); y[:m] = a[:m] * np.sin(t) + a[n:n + m] * np.cos(t)
    y = y * 10 ** ((alvo - lufs(np.vstack([y, y[:SR]]))) / 20)
    w = np.vstack([y[-SR:], y, y[:2 * SR]]); w = segura(w, teto); y = w[SR:SR + n]
    return np.vstack([y, y[:int(margem * SR)]]), n / SR, ini

def golpe(x, ini, fim, alvo=-18, teto=-1.5, sobe=.004, desce=.08, corte=30):
    a = x[max(0, int(ini * SR)):int(fim * SR)].copy()
    if corte and len(a) > 2000: a = passa_alta(a, corte)
    n, m = int(sobe * SR), min(int(desce * SR), len(a) // 2)
    a[:n] *= np.linspace(0, 1, n)[:, None]; a[-m:] *= (np.cos(np.linspace(0, np.pi, m)) * .5 + .5)[:, None]
    a *= 10 ** ((alvo - lufs_max(a)) / 20)
    return segura(a, teto)
