"""Monta a página de teste: python3 montar.py <pasta pronta>. Os MP3 já estão em <pasta pronta>/sons (feitos por ferramentas/fazer.py e ferramentas/musicas.py)."""
import sys, os, json, re, shutil, glob
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ferramentas')); from receita import LACOS, GOLPES
AQUI = os.path.dirname(os.path.abspath(__file__)); P = sys.argv[1]; M = json.load(open(f'{P}/sons/medidas.json')); MUS = json.load(open(f'{AQUI}/musicas.json')); CRED = json.load(open(f'{AQUI}/creditos.json'))
for f in glob.glob(AQUI + '/pagina/*'):
    if os.path.isfile(f): shutil.copy(f, P)
os.makedirs(P + '/fontes', exist_ok=True); [shutil.copy(f'{AQUI}/../fontes/{n}', P + '/fontes') for n in ('cinzel.woff2', 'atkinson.woff2')]
t = open(AQUI + '/pagina/efeitos.js').read() + open(AQUI + '/pagina/climas.js').read(); I = json.load(open(AQUI + '/icones-origem.json')) if os.path.exists(AQUI + '/icones-origem.json') else None
def fontes(v): return [x[0] for x in v] if isinstance(v, list) else [v[0]]
F = {'fx/' + n: [fontes(v)[0] for v in V] for n, V in GOLPES.items()}; F.update({'amb/' + n: [v[0]] for n, v in LACOS.items()})
usados = {str(x) for n, V in GOLPES.items() for v in V for x in fontes(v)} | {str(v[0]) for v in LACOS.values()}
falta = [u for u in usados if u not in CRED]; assert not falta, falta
dados = dict(lacos={k[4:]: v['dur'] for k, v in M.items() if k.startswith('amb/')}, golpes={k[3:]: v for k, v in M.items() if k.startswith('fx/')}, fontes={k: [str(x) for x in v] for k, v in F.items()})
js = '/* Gerado por montar.py: durações, variações, de onde vem cada som, músicas e ícones. */\nwindow.DADOS = ' + json.dumps(dados, separators=(',', ':')) + ';\nwindow.CREDITOS = ' + json.dumps({k: CRED[k] for k in sorted(usados)}, ensure_ascii=False, separators=(',', ':')) + ';\nwindow.MUSICAS = ' + json.dumps([{k: m[k] for k in ('id', 'nome', 'autor', 'grupo', 'dur')} for m in MUS], ensure_ascii=False) + ';\nwindow.ICONES = ' + json.dumps(I, separators=(',', ':')) + ';\n'
open(P + '/dados.js', 'w').write(js); print(len(js) // 1024, 'KB de dados;', len(usados), 'gravações')
