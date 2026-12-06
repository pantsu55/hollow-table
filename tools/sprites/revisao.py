"""Página de revisão: um HTML só, com o tactics.js do app e todas as camadas embutidas.

python3 revisao.py [saida.html]   (padrão: /tmp/revisao/index.html; não vai para o repositório)
Na revisão os penteados em teste aparecem (no app eles ficam escondidos até serem aprovados).
"""
import base64
import json
import os
import sys
from caminhos import SPR, REPO, AQUI

# todos os penteados, inclusive os que ainda estão escondidos no app
PENTS_TODOS = {
    'guerreira': [['', 'Rabo de cavalo'], ['curto', 'Curto'], ['longo', 'Longo solto'], ['tranca', 'Trança'],
                  ['hime', 'Hime cut'], ['hime2', 'Hime cut reto']],
    'guerreiro': [['', 'Clássico'], ['curto', 'Bagunçado'], ['longo', 'Longo solto'], ['coque', 'Coque']],
}
LIMITE_MB = 16.0


def tactics_com_penteados():
    tac = open(os.path.join(REPO, 'tactics.js')).read()
    for st, lst in PENTS_TODOS.items():
        old = "%s: [['', '%s']]" % (st, lst[0][1])
        assert old in tac, f'não achei a lista de penteados de {st} no tactics.js'
        tac = tac.replace(old, '%s: %s' % (st, json.dumps(lst, ensure_ascii=False).replace('"', "'").replace("', '", "', '")), 1)
    return tac


def montar(saida='/tmp/revisao/index.html'):
    man = json.load(open(SPR + 'manifest.json'))
    files = {}
    for st in man['sets']:
        for f in sorted(os.listdir(SPR + st)):
            if f.endswith('.png'):
                files[st + '/' + f[:-4]] = 'data:image/png;base64,' + base64.b64encode(open(SPR + st + '/' + f, 'rb').read()).decode()
    inline = json.dumps({'manifest': man, 'files': files}, separators=(',', ':'))
    tac = tactics_com_penteados()
    pasta = os.path.join(AQUI, 'revisao')
    cmp = json.load(open(os.path.join(pasta, 'cmp5.json')))
    h = open(os.path.join(pasta, 'template.html')).read()
    for k in sorted(cmp, key=len, reverse=True):
        v = cmp[k]
        h = h.replace('@@%s_a@@' % k, v['antes']).replace('@@%s_d@@' % k, v['depois'])
    h = h.replace('@@TACTICS@@', tac.replace('</script', '<\\/script')).replace('@@INLINE@@', inline)
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    open(saida, 'w').write(h)
    mb = len(h.encode()) / 1e6
    print(f'{saida}: {mb:.2f} MB (limite {LIMITE_MB} MB)')
    return mb


if __name__ == '__main__':
    montar(*sys.argv[1:])
