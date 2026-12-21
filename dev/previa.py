"""Monta a prévia do app com o banco falso: python3 dev/previa.py <pasta de saída>. A página inicial mostra Mestre, jogador e TV."""
import os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = sys.argv[1]
shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
for f in ['estilo.css', 'canal.js', 'mapa.js', 'tactics.js', 'criador.js', 'criador-dh.js', 'dnd5e-dados.js', 'daggerheart-dados.js', 'icon.svg']: shutil.copy(f'{R}/{f}', O)
shutil.copytree(f'{R}/fontes', f'{O}/fontes'); shutil.copytree(f'{R}/sons', f'{O}/sons')
os.makedirs(f'{O}/aventuras/vale-cinza')
for f in ['capela', 'floresta', 'taverna']: shutil.copy(f'{R}/aventuras/vale-cinza/{f}.jpg', f'{O}/aventuras/vale-cinza/')
shutil.copy(f'{R}/dev/falso.js', O); shutil.copy(f'{R}/dev/falso-dados.js', O)
for a, b in [('index.html', 'mestre.html'), ('jogar.html', 'jogar.html'), ('tv.html', 'tv.html')]:
    s = open(f'{R}/{a}').read()
    s = re.sub(r'<link rel="(apple-touch-icon|icon)" [^>]*png">\n', '', s)
    s = s.replace('<head>', '<head>\n<script src="falso-dados.js"></script><script src="falso.js"></script>', 1)
    if a == 'jogar.html': s = s.replace('window.HTTac', 'false')   # a miniatura precisa dos sprites, que não vão na prévia
    open(f'{O}/{b}', 'w').write(s)
open(f'{O}/index.html', 'w').write('''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hollow Table redesenhado</title>
<meta name="claude:search" content="Prévia do redesenho do Hollow Table, um app para narrar RPG de mesa. Mostra a tela do Mestre, a página do jogador no celular e a tela da TV, funcionando juntas com dados inventados. Visual escuro com letra gótica legível.">
<link rel="stylesheet" href="estilo.css"><style>
html, body { height: 100%; } body { margin: 0; background: var(--bg); color: var(--fg); font: 16px/1.4 var(--font-body); display: grid; grid-template-rows: auto minmax(0, 1fr); overflow: hidden; }
nav { display: flex; align-items: center; gap: 4px; padding: 6px 12px; background: var(--surface-2); overflow-x: auto; }
nav button { flex: none; border: 0; background: none; color: var(--muted); font-weight: 650; min-height: 44px; padding: 0 16px; border-radius: 10px; } nav button[aria-selected=true] { background: var(--surface-3); color: var(--fg); }
nav p { margin-left: auto; padding-left: 12px; color: var(--muted); font-size: 14px; white-space: nowrap; } #zero { font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
main { position: relative; min-height: 0; overflow: hidden; } iframe { border: 0; background: var(--bg); position: absolute; inset: 0; width: 100%; height: 100%; } iframe:not(.on) { visibility: hidden; }
#j.on { left: 50%; right: auto; translate: -50% 0; width: min(390px, 100%); height: min(844px, 100%); }
body.duo #m.on { width: calc(100% - 402px); } body.duo #j.on { left: auto; right: 0; translate: none; } #duo { display: none; } @media (min-width: 1200px) { #duo { display: block; } }
@media (max-width: 700px) { nav p { display: none; } nav { padding: 4px; } nav button { padding: 0 12px; } }
</style></head><body>
<nav role="tablist"><button role="tab" data-v="m">Mestre</button><button role="tab" data-v="j">Jogador</button><button role="tab" data-v="t">TV</button><button role="tab" data-v="d" id="duo">Mestre e jogador</button><p>Dados inventados, só neste navegador <button id="zero">Recomeçar</button></p></nav>
<main><iframe id="m" title="App do Mestre" src="mestre.html" allow="autoplay; fullscreen"></iframe><iframe id="j" title="Página do jogador" src="jogar.html" allow="autoplay"></iframe><iframe id="t" title="Tela da TV" src="tv.html" allow="autoplay; fullscreen"></iframe></main>
<script>{
const $ = s => document.querySelectorAll(s);
const go = v => { document.body.classList.toggle('duo', v === 'd'); $('nav [data-v]').forEach(b => b.setAttribute('aria-selected', b.dataset.v === v)); $('iframe').forEach(f => f.classList.toggle('on', v === 'd' ? f.id !== 't' : f.id === v)); };
$('nav [data-v]').forEach(b => b.onclick = () => go(b.dataset.v)); go('m');
let sure = 0; document.getElementById('zero').onclick = e => { if (Date.now() - sure > 4000) { sure = Date.now(); e.target.textContent = 'Toque de novo para apagar'; setTimeout(() => e.target.textContent = 'Recomeçar', 4000); return; } try { localStorage.clear(); sessionStorage.clear(); indexedDB.deleteDatabase('falso-arq'); } catch (x) {} location.reload(); };
}</script></body></html>''')
print(sum(len(f) for _, _, f in os.walk(O)), 'arquivos')
