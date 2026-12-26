"""Folha com espectrograma e volume de cada som, e os eventos que a análise achou."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audio import *
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt

def eventos(x, abre=-30, silencio=.18, minimo=.05):
    h = int(.01 * SR); r = np.sqrt(np.convolve((x ** 2).mean(axis=1), np.ones(h) / h, 'same'))[::h]
    d = 20 * np.log10(r + 1e-7); top = d.max(); piso = np.percentile(d, 10)
    lim = max(top + abre, piso + 6); on = d > lim; ev = []; i = 0
    while i < len(on):
        if on[i]:
            j = i; k = i
            while k < len(on) and k - j < silencio / .01:
                if on[k]: j = k
                k += 1
            if (j - i) * .01 >= minimo: ev.append((max(0, i * .01 - .01), min(len(x) / SR, j * .01 + .03), round(float(d[i:j + 1].max() - top), 1)))
            i = k
        else: i += 1
    return ev, round(float(top - piso), 1)

def folha(itens, saida, cols=4, maximo=30):
    n = len(itens); rows = (n + cols - 1) // cols
    fig, ax = plt.subplots(rows, cols, figsize=(cols * 4.6, rows * 1.75), dpi=75); ax = np.array(ax).reshape(-1)
    for a in ax: a.axis('off')
    for a, (nome, arq) in zip(ax, itens):
        x = le(arq, dur=maximo)
        if not len(x): continue
        f, t, s = signal.spectrogram(x.mean(axis=1), SR, nperseg=1024, noverlap=1024 - max(256, len(x) // 700 if len(x) // 700 < 1024 else 1024) if len(x) < 700 * 1024 else 0)
        a.axis('on'); db = 10 * np.log10(s + 1e-12); v = db.max()
        a.pcolormesh(t, f / 1000, db, vmin=v - 75, vmax=v - 5, cmap='magma', shading='nearest', rasterized=True); a.set_ylim(0, 14)
        ev, din = eventos(x)
        for (i, j, d) in ev[:14]: a.plot([i, j], [13.2, 13.2], c='#7f7', lw=2)
        a.set_title(f'{nome} {len(x) / SR:.1f}s din{din:.0f}', fontsize=8, pad=2); a.tick_params(labelsize=6, pad=1)
    plt.subplots_adjust(.02, .02, .995, .97, .08, .42); fig.savefig(saida); plt.close(fig)
