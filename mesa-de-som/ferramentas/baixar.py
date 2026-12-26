"""Baixa as gravações de origem, uma por vez e sem pressa: python3 baixar.py <pasta dos brutos> [ids…]
   Ambientes e efeitos: a prévia em alta do Freesound de cada som de creditos.json (todos CC0). Seis ambientes e as músicas: do pacote do Atlas VTT."""
import json, os, re, subprocess, sys, time, hashlib
AQUI = os.path.dirname(os.path.abspath(__file__)); B = sys.argv[1]; SO = set(sys.argv[2:]); UA = 'HollowTable/1.0 (+https://github.com/pantsu55/hollow-table)'
for d in ('bruto', 'atlas-sons', 'musica'): os.makedirs(f'{B}/{d}', exist_ok=True)
def pega(u, a, faixa=None): return subprocess.run(['curl', '-sS', '-L', '-m', '180', '-A', UA, '-o', a, '-w', '%{http_code}'] + (['-r', faixa] if faixa else []) + [u], capture_output=True, text=True).stdout[:3] in ('200', '206')
for i, c in json.load(open(AQUI + '/../creditos.json')).items():
    if SO and i not in SO: continue
    if i.startswith('atlas:'):
        a = f'{B}/atlas-sons/{i[6:]}.opus'
        if not os.path.exists(a): print(i, pega(f'https://assets.atlas-vtt.dev/starter/ambience-2/{i[6:]}.opus', a), flush=True)
        continue
    a = f'{B}/bruto/{i}.ogg'
    if os.path.exists(a) and os.path.getsize(a) > 2000: continue
    h = subprocess.run(['curl', '-sS', '-L', '-m', '40', '-A', UA, c[2]], capture_output=True, text=True).stdout; time.sleep(1)
    u = re.search(r'data-static-file-url="([^"]+)"', h); d = re.search(r'data-duration="([\d.]+)"', h)
    if 'publicdomain/zero' not in h or not u: print(i, 'não está mais em CC0 ou saiu do ar:', c[2]); continue
    print(i, c[0], pega(u[1].replace('-hq.mp3', '-hq.ogg'), a, '0-8400000' if d and float(d[1]) > 200 else None), flush=True); time.sleep(.6)
for m in json.load(open(AQUI + '/../musicas.json')) if not SO else []:
    a = f"{B}/musica/{m['id']}.opus"
    if not os.path.exists(a): pega(m['url'], a)
    print(m['nome'], hashlib.sha256(open(a, 'rb').read()).hexdigest() == m['sha256'], flush=True)
