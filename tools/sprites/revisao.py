"""Página de revisão: um HTML só, com o tactics.js do app e todas as camadas embutidas.

python3 revisao.py [saida.html] [rodada.json]   (padrão: /tmp/revisao/index.html; não vai para o repositório)
rodada.json (opcional): o que mudou nesta rodada, com imagens de antes e depois.
Na revisão os penteados em teste aparecem (no app eles ficam escondidos até serem aprovados).
"""
import re, base64
import json
import os
import sys
from caminhos import SPR, REPO, AQUI

# penteados que aparecem na revisão (no app eles ficam escondidos até serem aprovados).
# 'careca' não tem camada nenhuma: mostra a cabeça sem cabelo (para conferir o rosto).
PENTS_TODOS = {
    'guerreira': [['', 'Rabo de cavalo'], ['careca', 'Careca'], ['hime', 'Hime cut'], ['hime2', 'Hime cut reto'], ['chanel', 'Chanel'],
                  ['joaozinho', 'Joãozinho'], ['tiara', 'Trança tiara'], ['solto', 'Longo solto'],
                  ['rabobaixo', 'Rabo baixo'], ['ondulado', 'Ondulado'], ['rabotranca', 'Rabo com trança']],
    'guerreiro': [['', 'Clássico'], ['careca', 'Careca'], ['raspado', 'Raspado'], ['franja', 'Franja de lado'], ['topete', 'Topete para trás'],
                  ['espetado', 'Espetado'], ['espetadocima', 'Espetado para cima'], ['espetadolado', 'Espetado de lado'],
                  ['espetadofranja', 'Espetado com franja'],
                  ['rabobaixo', 'Rabo baixo'], ['solto', 'Longo solto'], ['ombro', 'No ombro'],
                  ['rabotranca', 'Rabo com trança']],
}
# roupas que aparecem na revisão (no app ficam escondidas até serem aprovadas)
ROUPAS_TODOS = {
    'guerreira': [['', 'Armadura'], ['maga', 'Maga (corpete)'], ['maga2', 'Maga (vestido longo)'], ['maga3', 'Bruxa'], ['clerigo', 'Clériga'], ['ladino', 'Ladina (couro)'], ['ladino2', 'Ladina (corpete)'], ['ranger', 'Ranger'], ['bardo', 'Barda']],
    'guerreiro': [['', 'Armadura'], ['mago', 'Mago'], ['clerigo', 'Clérigo'], ['ranger', 'Ranger'], ['ladino', 'Ladino'], ['bardo', 'Bardo']],
}
LIMITE_MB = 16.0


def tactics_com_penteados():
    """na revisão entram todos os penteados, inclusive os que o app não oferece (careca nos dois, para conferir o rosto)"""
    tac = open(os.path.join(REPO, 'tactics.js')).read()
    for st, lst in PENTS_TODOS.items():
        tac, n = re.subn(r"(\n    %s: )\[\[.*?\]\](,?\n)" % st,
                         lambda m: m.group(1) + json.dumps(lst, ensure_ascii=False).replace('"', "'") + m.group(2), tac, count=1)
        assert n == 1, f'não achei a lista de penteados de {st} no tactics.js'
    bloco = 'const ROUPAS = {\n' + ',\n'.join('    %s: %s' % (st, json.dumps(lst, ensure_ascii=False).replace('"', "'"))
                                               for st, lst in ROUPAS_TODOS.items()) + '\n  };'
    tac, n = re.subn(r'const ROUPAS = \{.*?\n  \};', lambda m: bloco, tac, count=1, flags=re.S)
    assert n == 1, 'não achei a lista de roupas no tactics.js'
    tac = tac.replace("'<div class=\"grp\" hidden><label>Roupa</label>", "'<div class=\"grp\"><label>Roupa</label>")
    return tac


def rodada_html(path):
    """cartões 'o que mudou nesta rodada': JSON {"intro": "...", "cartoes": [{"titulo", "texto", "imagem"}]}"""
    import html
    if not path or not os.path.exists(path):
        return '  <p class="mute">Teste qualquer combinação abaixo.</p>'
    R = json.load(open(path))
    out = ['  <p>' + html.escape(R.get('intro', '')) + '</p>', '  <div class="changes">']
    for c in R.get('cartoes', []):
        src = 'data:image/' + c['imagem'].rsplit('.', 1)[1] + ';base64,' + base64.b64encode(open(c['imagem'], 'rb').read()).decode()
        out.append('    <div class="card"><h3>' + html.escape(c['titulo']) + '</h3><p class="mute">' + html.escape(c['texto']) +
                   '</p><div class="pair"><figure><div class="im"><img alt="' + html.escape(c['titulo']) + '" src="' + src +
                   '"></div></figure></div></div>')
    out.append('  </div>')
    return '\n'.join(out)


def montar(saida='/tmp/revisao/index.html', rodada=None):
    man = json.load(open(SPR + 'manifest.json'))
    files = {}
    for st in man['sets']:
        for f in sorted(os.listdir(SPR + st)):
            if f.endswith('.png'):
                files[st + '/' + f[:-4]] = 'data:image/png;base64,' + base64.b64encode(open(SPR + st + '/' + f, 'rb').read()).decode()
    inline = json.dumps({'manifest': man, 'files': files}, separators=(',', ':'))
    tac = tactics_com_penteados()
    pasta = os.path.join(AQUI, 'revisao')
    h = open(os.path.join(pasta, 'template.html')).read()
    h = h.replace('@@RODADA@@', rodada_html(rodada))
    h = h.replace('@@TACTICS@@', tac.replace('</script', '<\\/script')).replace('@@INLINE@@', inline)
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    open(saida, 'w').write(h)
    mb = len(h.encode()) / 1e6
    print(f'{saida}: {mb:.2f} MB (limite {LIMITE_MB} MB)')
    return mb


if __name__ == '__main__':
    montar(*sys.argv[1:])
