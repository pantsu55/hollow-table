"""Testa a página de sons: python3 teste.py <pasta pronta>. Laços sem emenda, efeitos no lugar certo, todos os climas, tempo, tensão, votos e telas."""
import sys, os, json, threading, http.server, functools, time
from playwright.sync_api import sync_playwright
P = sys.argv[1]; F = '/tmp/fotos-som/'; os.makedirs(F, exist_ok=True); n = [0]; ruins = []
def conf(ok, nome, x=''):
    n[0] += 1
    if not ok: ruins.append(nome); print('FALHOU', nome, x)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=P)); threading.Thread(target=s.serve_forever, daemon=True).start(); BASE = f'http://127.0.0.1:{s.server_port}'
LOJA = {}
FALSO = """window.claude={use:function(n){return new Promise(function(ok){setTimeout(function(){ok(n!=='db'?null:{doc:function(p){return{set:function(v){return _poe(p,JSON.stringify(v))}}},collection:function(c){return{get:function(){return _le(c).then(function(l){return{docs:JSON.parse(l).map(function(q){return{id:q[0],data:function(){return q[1]}}})}})}}}})},300)})}}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    def abre(L=1180, A=760, D=1, toque=True):
        x = b.new_context(viewport={'width': L, 'height': A}, device_scale_factor=D, has_touch=toque); c = x.new_page(); er = []
        c.on('pageerror', lambda e: er.append(str(e)[:300])); c.on('console', lambda m: m.type == 'error' and er.append(m.text[:200])); c.on('requestfailed', lambda r: 'blob:' in r.url or er.append('falhou ' + r.url[-60:]))
        c.expose_function('_poe', lambda k, v: LOJA.__setitem__(k, v)); c.expose_function('_le', lambda col: json.dumps([[k.split('/')[1], json.loads(v)] for k, v in LOJA.items() if k.startswith(col + '/')])); c.add_init_script(FALSO)
        c.goto(BASE + '/index.html'); c.wait_for_function('window.pronto'); return x, c, er
    x, c, er = abre()
    # laços: o que vem antes do fim é igual ao que vem antes do começo, então a volta não se ouve
    r = c.evaluate("""async()=>{var o=[];Som.liga();for(var k in DADOS.lacos){var b=await (await fetch('sons/amb/'+k+'.mp3')).arrayBuffer(),a=await Som.contexto().decodeAudioData(b),d=a.getChannelData(0),s=a.sampleRate,i=Math.round(.5*s),f=Math.round((.5+DADOS.lacos[k])*s),m=Math.round(.06*s),sxy=0,sx=0,sy=0,mx=0;for(var j=-m;j<m;j++){var u=d[i+j],v=d[f+j];sxy+=u*v;sx+=u*u;sy+=v*v}o.push([k,sxy/Math.sqrt(sx*sy+1e-12),a.duration-DADOS.lacos[k]])}return o}""")
    for k, cor, sobra in r: conf(cor > .85, 'laço ' + k + ' fecha sem emenda', (round(cor, 3), round(sobra, 3)))
    print('laços', len(r), 'pior', sorted((round(q[1], 3), q[0]) for q in r)[:4])
    r = c.evaluate("""async()=>{var o=[];for(var k in DADOS.golpes){var b=await (await fetch('sons/fx/'+k+'.mp3')).arrayBuffer(),a=await Som.contexto().decodeAudioData(b),d=a.getChannelData(0),s=a.sampleRate,e=function(x,y){var t=0,i0=Math.max(0,Math.round(x*s)),i1=Math.min(d.length,Math.round(y*s));for(var i=i0;i<i1;i++)t+=d[i]*d[i];return 10*Math.log10(t/Math.max(1,i1-i0)+1e-10)};DADOS.golpes[k].forEach(function(q,i){o.push([k,i+1,e(q[0],q[0]+q[1]),e(q[0]-.045,q[0]-.012),e(q[0]+q[1]+.06,q[0]+q[1]+.24)])})}return o}""")
    for k, i, dentro, antes, depois in r: conf(dentro > -45 and antes < dentro - 22 and depois < dentro - 22, f'efeito {k} {i} no lugar', [round(v) for v in (dentro, antes, depois)])
    print('variações', len(r))
    # todos os climas entram inteiros; o comum entre dois climas não para
    ids = c.evaluate("()=>CLIMAS.flatMap(g=>g.itens.map(i=>i.id))")
    for i in ids:
        c.click(f'.cl[data-id="clima-{i}"]'); ok = True
        try: c.wait_for_function("()=>Object.values(Som.vivas).every(m=>!m.carregando)&&Som.estado.clima", timeout=9000)
        except Exception: ok = False
        q = c.evaluate("()=>({n:Object.keys(Som.vivas).length,e:Som.estado.clima&&Som.estado.clima.camadas.length,f:Object.values(Som.vivas).filter(m=>m.falhou||(m.k.s&&!m.src)).map(m=>m.c),li:document.querySelectorAll('.cam').length})"); conf(ok and q['n'] == q['e'] == q['li'] and not q['f'], 'clima ' + i, q)
    c.click('.cl[data-id="clima-floresta_dia"]'); c.wait_for_timeout(1500); a = c.evaluate("()=>{window._g=Som.vivas.folhas;return _g&&_g.src!=null}"); c.click('.cl[data-id="clima-floresta_noite"]'); c.wait_for_timeout(500); conf(a and c.evaluate("()=>Som.vivas.folhas===_g"), 'o vento continua entre floresta de dia e de noite')
    c.wait_for_timeout(3200); conf(not c.evaluate("()=>'floresta_dia' in Som.vivas"), 'o que não é comum sai')
    # tempo, dentro e fora
    c.click('#tempo button[data-t=chuva]'); c.wait_for_timeout(1800); conf(c.evaluate("()=>{var m=Som.vivas['t:chuva_leve'];return m&&m.f.frequency.value>15000}"), 'chuva ao ar livre chega inteira'); conf(c.is_visible('#tempo-v'), 'volume do tempo aparece')
    c.click('.cl[data-id="clima-taverna"]'); c.wait_for_timeout(6500); v = c.evaluate("()=>Som.vivas['t:chuva_leve'].f.frequency.value"); conf(500 < v < 900, 'chuva abafada dentro da taverna', v); c.screenshot(path=F + 'chuva.png')
    # tensão: gente se cala e o fundo sobe
    c.evaluate("()=>{var r=document.querySelector('#tensao input');r.value=80;r.dispatchEvent(new Event('input',{bubbles:true}))}"); c.wait_for_timeout(1800); q = c.evaluate("()=>[Som.vivas.taverna_cheia.g.gain.value,Som.vivas['x:tensao']&&Som.vivas['x:tensao'].g&&Som.vivas['x:tensao'].g.gain.value,Som.vivas.lareira.g.gain.value]"); conf(q[0] < .3 and q[1] and q[1] > .4 and q[2] > 1, 'tensão', q)
    c.evaluate("()=>{var r=document.querySelector('#tensao input');r.value=0;r.dispatchEvent(new Event('input',{bubbles:true}))}"); c.wait_for_timeout(600); conf(not c.evaluate("()=>'x:tensao' in Som.vivas"), 'tensão desce')
    # falando e silêncio
    c.click('#falando'); c.wait_for_timeout(600); conf(c.evaluate("()=>Som.mesa.ambFala.gain.value") < .35, 'falando abaixa'); c.click('#falando'); c.wait_for_timeout(1700); conf(c.evaluate("()=>Som.mesa.ambFala.gain.value") > .95, 'e volta')
    c.click('#t-trilha'); c.click('.fx1 >> nth=0'); c.wait_for_function("()=>Som.trilhaAgora()&&Som.trilhaAgora().tocando", timeout=9000); c.wait_for_timeout(800); conf(c.locator('.fx1[aria-pressed=true]').count() == 1, 'trilha marcada'); c.click('.fx1 >> nth=3'); c.wait_for_timeout(1500); conf(c.evaluate("()=>Som.trilhaAgora().m.id") == c.evaluate("()=>document.querySelectorAll('.fx1')[3].dataset.id.slice(4)"), 'troca de música')
    c.click('#silencio'); c.wait_for_timeout(1900); conf(c.evaluate("()=>Object.keys(Som.vivas).length===0&&!Som.trilhaAgora()"), 'silêncio cala tudo'); conf(c.inner_text('#silencio') == 'Trazer de volta', 'botão vira trazer de volta', c.inner_text('#silencio')); c.click('#silencio'); c.wait_for_timeout(2500); conf(c.evaluate("()=>Som.estado.clima&&Som.estado.clima.id==='taverna'&&Som.estado.tempo==='chuva'&&!!Som.trilhaAgora()"), 'traz tudo de volta')
    # efeitos: toca, varia, busca
    c.click('#t-efeitos'); v = []
    for _ in range(5): c.click('.ef[data-id="fx-espadas"]'); c.wait_for_timeout(260); v.append(c.inner_text('#ou-det')[:1])
    conf(len(set(v)) >= 3 and all(v[i] != v[i + 1] for i in range(4)), 'espadas variam sem repetir a última', v)
    c.fill('#busca', 'dragao'); conf(c.locator('.ef:visible').count() == 1, 'busca sem acento'); c.fill('#busca', 'xyz'); conf(c.is_visible('#nada'), 'busca vazia avisa'); c.fill('#busca', '')
    c.click('.ef[data-id="fx-carroca"]'); c.wait_for_timeout(900); conf(c.evaluate("()=>Array.from(Som.tocando).some(t=>t.nome==='carroca')"), 'carroça toca'); c.click('.ef[data-id="fx-carroca"]'); c.wait_for_timeout(700); conf(not c.evaluate("()=>Array.from(Som.tocando).some(t=>t.nome==='carroca'&&!t.amb)"), 'segundo toque para o efeito longo')
    # votos: guardam, aparecem no outro aparelho
    c.click('.ef[data-id="fx-vidro"]'); c.wait_for_timeout(500); c.click('#ou-ruim'); c.wait_for_timeout(200); k = [q for q in LOJA if q.startswith('votos/fx-vidro')]; conf(len(k) == 1 and json.loads(LOJA[k[0]])['v'] == -1, 'voto sobe', list(LOJA)); conf(c.get_attribute('.ef[data-id="fx-vidro"]', 'data-voto') == '-1', 'marca no botão')
    c.click('#t-climas'); c.click('.cam .voto.bom >> nth=0'); c.wait_for_timeout(200); conf('votos/amb-taverna_cheia' in LOJA, 'voto no ambiente'); c.evaluate("()=>{var r=document.querySelectorAll('.cam input')[1];r.value=80;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))}"); c.wait_for_timeout(300); conf('ajustes/taverna' in LOJA, 'ajuste de volume sobe', list(LOJA)); c.fill('#recado', 'faltou porco'); c.wait_for_timeout(1100); conf('faltou porco' in LOJA.get('recados/geral', ''), 'recado sobe')
    conf(not er, 'sem erros na tela', er[:4])
    x2, c2, er2 = abre(820, 1100); c2.wait_for_timeout(1200); conf(c2.get_attribute('.ef[data-id="fx-vidro"]', 'data-voto') == '-1', 'voto aparece em outro aparelho'); conf(c2.input_value('#recado') == 'faltou porco', 'recado aparece em outro aparelho'); c2.click('.cl[data-id="clima-taverna"]'); c2.wait_for_timeout(1500); conf(abs(c2.evaluate("()=>Som.vivas.lareira.v") - 1.2 * 80 / 50) < .01, 'ajuste volta', c2.evaluate("()=>Som.vivas.lareira.v")); x2.close(); x.close()
    for L, A, D in ((1180, 760, 1), (820, 1100, 1), (390, 780, 2), (1600, 860, 1), (740, 360, 2)):
        x, c, er = abre(L, A, D); c.click('.cl[data-id="clima-batalha"]'); c.wait_for_timeout(1500); conf(c.evaluate('()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1'), 'cabe na tela %d' % L); peq = c.evaluate("()=>Array.from(document.querySelectorAll('button')).filter(b=>b.offsetParent&&(b.offsetHeight<43||b.offsetWidth<43)).map(b=>b.textContent||b.getAttribute('aria-label')).slice(0,5)"); conf(not peq, 'alvos de 44 px em %d' % L, peq); c.screenshot(path=F + f't{L}.png')
        if L < 900: c.click('#puxa'); c.wait_for_timeout(300); c.screenshot(path=F + f't{L}b.png')
        conf(not er, 'sem erros em %d' % L, er[:3]); x.close()
    b.close()
print('%d itens; %s' % (n[0], 'sons ok' if not ruins else '%d falhas: %s' % (len(ruins), '; '.join(ruins)))); sys.exit(1 if ruins else 0)
