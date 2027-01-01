"""Peças do editor de miniatura do app (sprites/tactics do main, copiadas em pecas/) para a prévia.
Guarda só os quadros que o combate usa (de frente DL e de costas UL; DR e UR são espelhos), numa tira
por camada, e o que o tactics.js precisa para montar e trocar as cores (tinge, cores, clarao).
Uso: python3 pecas.py -> /tmp/vila/pecas.js (montar_pagina.py chama)."""
import json, base64, io, os
from PIL import Image
P = '/tmp/vila/pecas/'
MAN = json.load(open(P + 'manifest.json'))
F, COLS = MAN['frame'], MAN['cols']
ANIMS = ['Idle', 'Walk', 'Cast', 'Attack', 'Hurt', 'KO', 'Shoot']
quadros, ordem = {}, []          # quadros[anim][dir] = posições na tira; ordem = índice no manifesto
for a in ANIMS:
    quadros[a] = {}
    for d in ('DL', 'UL'):
        s, n, _ = MAN['anims'][a + '_' + d]
        quadros[a][d] = list(range(len(ordem), len(ordem) + n))
        ordem += list(range(s, s + n))
dur = {a: [MAN['durations'][MAN['anims'][a + '_DL'][0] + i] for i in range(MAN['anims'][a + '_DL'][1])] for a in ANIMS}
pos = {fi: k for k, fi in enumerate(ordem)}
saida = {'frame': F, 'quadros': quadros, 'dur': dur, 'sets': {}, 'cores': MAN['cores']}
total = 0
for st, sd in MAN['sets'].items():
    camadas = {}
    for l in sd['layers']:
        im = Image.open(P + st + '/' + l + '.png').convert('RGBA')
        tira = Image.new('RGBA', (F * len(ordem), F))
        for k, fi in enumerate(ordem):
            tira.paste(im.crop(((fi % COLS) * F, (fi // COLS) * F, (fi % COLS + 1) * F, (fi // COLS + 1) * F)), (k * F, 0))
        if not tira.getbbox():
            continue
        b = io.BytesIO(); tira.save(b, 'PNG', optimize=True)
        total += b.tell()
        camadas[l] = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
    clarao = {l: [pos[c] for c in cs if c in pos] for l, cs in sd.get('clarao', {}).items()}
    saida['sets'][st] = {'camadas': camadas, 'tinge': sd.get('tinge', {}), 'clarao': {l: c for l, c in clarao.items() if c}}
open('/tmp/vila/pecas.js', 'w').write('var PECAS=' + json.dumps(saida, separators=(',', ':')) + ';\n')
print('peças: %d camadas, %d KB em PNG, pecas.js %d KB' % (sum(len(s['camadas']) for s in saida['sets'].values()), total // 1024, os.path.getsize('/tmp/vila/pecas.js') // 1024))
