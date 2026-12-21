"""Monta a prévia com o banco falso: python3 dev/previa.py <saída> <raiz do app de antes>. Mostra antes e depois do Mestre, do jogador e da TV."""
import os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = sys.argv[1]; V = sys.argv[2]
shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
def monta(raiz, out, antes):
    os.makedirs(out + '/aventuras/vale-cinza')
    for f in ['estilo.css', 'canal.js', 'mapa.js', 'tactics.js', 'criador.js', 'criador-dh.js', 'dnd5e-dados.js', 'daggerheart-dados.js', 'icon.svg']:
        if os.path.exists(f'{raiz}/{f}'): shutil.copy(f'{raiz}/{f}', out)
    shutil.copytree(f'{raiz}/sons', f'{out}/sons')
    if not antes: shutil.copytree(f'{raiz}/fontes', f'{out}/fontes')
    for f in ['capela', 'floresta', 'taverna']: shutil.copy(f'{raiz}/aventuras/vale-cinza/{f}.jpg', f'{out}/aventuras/vale-cinza/')
    fj = open(f'{R}/dev/falso.js').read()
    if antes:   # memória separada, para uma versão não mexer na outra
        fj = fj.replace('falso-arq', 'antes-arq').replace('falso-canal', 'antes-canal')
        a = "var SG = Storage.prototype.getItem, SS = Storage.prototype.setItem, SR = Storage.prototype.removeItem, out = false;"
        assert a in fj
        fj = fj.replace(a, "var g0 = Storage.prototype.getItem, s0 = Storage.prototype.setItem, r0 = Storage.prototype.removeItem, out = false, SG = function (k) { return g0.call(this, 'antes:' + k); }, SS = function (k, v) { s0.call(this, 'antes:' + k, v); }, SR = function (k) { r0.call(this, 'antes:' + k); };")
        dados = open(f'{R}/dev/falso-dados-antes.js').read()
    else: dados = open(f'{R}/dev/falso-dados.js').read()
    open(out + '/falso.js', 'w').write(fj); open(out + '/falso-dados.js', 'w').write(dados)
    for a, b in [('index.html', 'mestre.html'), ('jogar.html', 'jogar.html'), ('tv.html', 'tv.html')]:
        s = open(f'{raiz}/{a}').read()
        s = re.sub(r'<link rel="(apple-touch-icon|icon)" [^>]*png">\n', '', s)
        s = re.sub(r'<link[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>\n?', '', s)
        if antes: s = s.replace('</head>', "<style>@font-face{font-family:Cinzel;src:url(../fontes/cinzel.woff2);font-weight:400 900}@font-face{font-family:'Atkinson Hyperlegible';src:url(../fontes/atkinson.woff2);font-weight:200 800}@font-face{font-family:'JetBrains Mono';src:url(../fontes/mono.woff2);font-weight:100 800}</style></head>", 1)
        s = s.replace('<head>', "<head>\n<script>try{sessionStorage.setItem('" + ('antes:' if antes else '') + "cdm-lobby','1')}catch(e){}</script><script src=\"falso-dados.js\"></script><script src=\"falso.js\"></script>", 1)
        if a == 'jogar.html': s = s.replace('window.HTTac', 'false')   # a miniatura precisa dos sprites, que não vão na prévia
        open(f'{out}/{b}', 'w').write(s)
monta(R, O + '/depois', False); monta(V, O + '/antes', True)
shutil.move(O + '/depois/fontes', O + '/fontes'); 
c = open(O + '/depois/estilo.css').read().replace('url(fontes/', 'url(../fontes/'); open(O + '/depois/estilo.css', 'w').write(c)
for b in ['mestre', 'jogar', 'tv']:
    p = f'{O}/depois/{b}.html'; s = open(p).read().replace('href="fontes/', 'href="../fontes/'); open(p, 'w').write(s)
shutil.copy(sys.argv[3], O + '/fontes/mono.woff2')
# o que é igual nas duas versões fica uma vez só
shutil.move(O + '/depois/sons', O + '/sons'); shutil.move(O + '/depois/aventuras', O + '/aventuras'); shutil.rmtree(O + '/antes/sons'); shutil.rmtree(O + '/antes/aventuras')
for d in ['antes', 'depois']:
    for f in os.listdir(f'{O}/{d}'):
        if f.endswith(('.html', '.js')):
            q = f'{O}/{d}/{f}'; t = open(q).read(); open(q, 'w').write(re.sub(r"(['\"(])(sons|aventuras)/", r'\1../\2/', t))
open(O + '/index.html', 'w').write('''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hollow Table redesenhado</title>
<meta name="claude:search" content="Prévia do redesenho do Hollow Table, um app para narrar RPG de mesa, com o antes e o depois. Mostra a tela do Mestre, a página do jogador no celular e a tela da TV, funcionando com dados inventados.">
<link rel="stylesheet" href="depois/estilo.css"><style>
html, body { height: 100%; } body { margin: 0; background: var(--stage); color: var(--fg); font: 16px/1.4 var(--font-body); display: grid; grid-template-rows: auto minmax(0, 1fr); overflow: hidden; }
nav { display: flex; align-items: center; gap: 6px 14px; padding: 6px 12px; background: var(--surface-2); overflow-x: auto; scrollbar-width: none; }
.g { display: flex; flex: none; gap: 2px; padding: 3px; border-radius: 12px; background: var(--bg); } nav button { flex: none; border: 0; background: none; color: var(--muted); font-weight: 650; font-size: 15px; min-height: 40px; padding: 0 14px; border-radius: 9px; } nav button[aria-pressed=true] { background: var(--fg); color: var(--bg); }
#zero { margin-left: auto; font-weight: 400; text-decoration: underline; text-underline-offset: 3px; }
main { position: relative; min-height: 0; overflow: hidden; } .q { position: absolute; overflow: hidden; background: var(--bg); } .q:not(.on) { visibility: hidden; } iframe { border: 0; position: absolute; left: 0; top: 0; transform-origin: 0 0; background: var(--bg); }
.r { position: absolute; z-index: 2; font: 600 16px var(--font-display); color: var(--fg); } .r:not(.on) { display: none; }
@media (max-width: 700px) { #zero { display: none; } nav { padding: 4px; gap: 6px; } nav button { padding: 0 10px; font-size: 14px; } }
</style></head><body>
<nav><div class="g" id="gv"><button data-v="antes">Antes</button><button data-v="depois">Depois</button><button data-v="lado">Lado a lado</button></div><div class="g" id="gt"><button data-t="mestre">Mestre</button><button data-t="jogar">Jogador</button><button data-t="tv">TV</button></div><button id="zero">Recomeçar</button></nav>
<main id="m"><b class="r" id="ra">Antes</b><b class="r" id="rd">Depois</b></main>
<script>{
/* dados de uma prévia mais velha não servem nesta */ try { if (localStorage.getItem('previa') !== '2') { localStorage.clear(); indexedDB.deleteDatabase('falso-arq'); indexedDB.deleteDatabase('antes-arq'); localStorage.setItem('previa', '2'); } } catch (e) {}
let v = 'depois', t = 'mestre'; const m = document.getElementById('m'), F = {}, S = { mestre: [1180, 820], jogar: [390, 844], tv: [1600, 900] };
const get = (a, b) => F[a + b] || (F[a + b] = (() => { const q = document.createElement('div'); q.className = 'q'; const f = document.createElement('iframe'); f.src = a + '/' + b + '.html'; f.allow = 'autoplay; fullscreen'; f.title = (a === 'antes' ? 'Antes: ' : 'Depois: ') + b; q.append(f); m.append(q); return q; })());
const put = (q, x, y, w, h, vw, vh) => { const k = w / vw, f = q.firstChild; q.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; f.style.cssText = `width:${vw}px;height:${vh}px;transform:scale(${k})`; q.classList.add('on'); };
function draw() {
  document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); document.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  Object.values(F).forEach(q => q.classList.remove('on')); const W = m.clientWidth, H = m.clientHeight, ra = document.getElementById('ra'), rd = document.getElementById('rd'), L = v === 'lado'; ra.classList.toggle('on', L); rd.classList.toggle('on', L);
  if (!L) { const q = get(v, t); if (t === 'jogar') { const w = Math.min(390, W), h = Math.min(844, H); put(q, (W - w) / 2, (H - h) / 2, w, h, w, h); } else put(q, 0, 0, W, H, W, H); return; }
  const col = W < 700, [sw, sh] = S[t], bw = col ? W - 16 : (W - 36) / 2, bh = col ? (H - 80) / 2 : H - 52, k = Math.min(bw / sw, bh / sh, 1), w = sw * k, h = sh * k;
  ['antes', 'depois'].forEach((a, i) => { const x = col ? (W - w) / 2 : 12 + i * (bw + 12) + (bw - w) / 2, y = col ? 32 + i * (bh + 36) : 40 + Math.max(0, (bh - h) / 2); put(get(a, t), x, y, w, h, sw, sh); const r = i ? rd : ra; r.style.cssText = `left:${x}px;top:${y - 28}px`; });
}
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) v = b.dataset.v; if (b.dataset.t) t = b.dataset.t; if (b.id !== 'zero') draw(); };
addEventListener('resize', draw); draw();
let sure = 0; document.getElementById('zero').onclick = e => { if (Date.now() - sure > 4000) { sure = Date.now(); e.target.textContent = 'Toque de novo para apagar'; setTimeout(() => e.target.textContent = 'Recomeçar', 4000); return; } try { localStorage.clear(); sessionStorage.clear(); indexedDB.deleteDatabase('falso-arq'); indexedDB.deleteDatabase('antes-arq'); } catch (x) {} location.reload(); };
}</script></body></html>''')
print(sum(len(f) for _, _, f in os.walk(O)), 'arquivos')
