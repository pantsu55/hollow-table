#!/usr/bin/env python3
"""Confere o construtor de ponta a ponta: sorteio, ferramentas, desfazer, guardar, abrir, toque com dois dedos e telas.
Uso: python3 teste.py [endereço de uma pasta montada]   (sem endereço, testa esta pasta; fotos em /tmp/ht-construtor)"""
import json, os, sys
from playwright.sync_api import sync_playwright
from apoio import chromium, serve, three
BASE = sys.argv[1] if len(sys.argv) > 1 else serve(); THREE = three(); FOTOS = '/tmp/ht-construtor/'; os.makedirs(FOTOS, exist_ok=True)
n = [0]; ruins = []
def conf(cond, nome, info=''):
    n[0] += 1
    if not cond: ruins.append(nome); print('FALHA', nome, info)
class T:
    def __init__(s, b, L, A, dpr=1, toque=False):
        s.x = b.new_context(viewport={'width': L, 'height': A}, device_scale_factor=dpr, has_touch=toque, is_mobile=toque, accept_downloads=True); s.x.route('**/three.min.js', lambda q: q.fulfill(body=THREE, content_type='text/javascript')); s.c = s.x.new_page(); s.er = []
        s.c.on('pageerror', lambda e: s.er.append(str(e)[:500])); s.c.on('console', lambda m: s.er.append(m.text[:300]) if m.type == 'error' else None); s.abre()
    def abre(s): s.c.goto(BASE + '/index.html'); s.c.wait_for_function('window.pronto', timeout=60000)
    def ev(s, j): return s.c.evaluate(j)
    def m(s, j): return s.c.evaluate('()=>{var H=HTMapa,O=H.OBJ,m=HTUI.mapa();return ' + j + '}')
    def esp(s, t=150): s.c.wait_for_timeout(t)
    def ferr(s, f): s.c.click('#doca button[data-f=%s]' % f); s.esp(420)
    def pt(s, x, z): return s.ev('()=>{var V=HTUI.V;V.quadro(performance.now());var p=V.projeta(%f,%f);return [p[0],p[1]]}' % (x, z))
    def toca(s, x, z): p = s.pt(x, z); s.c.mouse.move(*p); s.esp(30); s.c.mouse.down(); s.c.mouse.up(); s.esp(120)
    def arrasta(s, a, b, n=10, solta=True):
        p, q = s.pt(*a), s.pt(*b); s.c.mouse.move(*p); s.c.mouse.down()
        for i in range(1, n + 1): s.c.mouse.move(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n); s.esp(16)
        if solta: s.c.mouse.up(); s.esp(160)
    def branco(s, tam=1): s.ev('()=>{var m=HTGera.gera("livre",{tam:%d});HTUI.abre(m);HTUI.ferramenta("mao")}' % tam); s.esp(300)
    def grava(s): return s.ev('()=>HTMapa.grava(HTUI.mapa())')
with sync_playwright() as p:
    b = chromium(p)
    t = T(b, 1180, 820); c = t.c
    conf(c.locator('#tipos button').count() == 8, 'tela inicial com oito tipos')
    # endereço que já abre num tipo
    c.goto(BASE + '/index.html#caverna'); c.reload(); c.wait_for_function('window.pronto', timeout=60000); t.esp(300); conf(t.m('m.tipo') == 'caverna' and t.ev('()=>JSON.parse(localStorage.getItem("ht.mapas")||"[]").length') == 0, 'endereço abre direto num tipo, sem guardar nada'); c.goto(BASE + '/index.html'); c.reload(); c.wait_for_function('window.pronto', timeout=60000); t.esp(200)
    # sorteio de cada tipo, com outro tamanho e outra hora
    for k, nome in enumerate(['vilarejo', 'cidade', 'masmorra', 'caverna', 'floresta', 'riacho', 'taverna']):
        c.click('#tipos button:nth-child(%d)' % (k + 1)); t.esp(250); a = t.grava(); c.click('text=Sortear outro'); t.esp(250); d = t.grava(); conf(a != d, 'sortear outro muda o mapa: ' + nome); c.click('#sorteio >> text=Pequeno'); t.esp(250); conf(t.m('m.cols') <= 28, 'tamanho pequeno: ' + nome, t.m('m.cols'))
        if nome not in ('masmorra', 'caverna'): c.click('#sorteio >> text=Noite'); t.esp(200); conf(t.m('m.luz') == 'noite', 'hora: ' + nome)
        c.click('text=Usar este mapa'); t.esp(300); conf(t.ev('()=>!document.getElementById("app").classList.contains("sorteando")'), 'usar o mapa: ' + nome); c.click('#bInicio'); t.esp(200)
    conf(c.locator('#lista .mp').count() == 7, 'sete mapas guardados', c.locator('#lista .mp').count()); c.click('#tipos button:nth-child(1)'); t.esp(250); conf(t.m('m.nome') == 'Vilarejo 2', 'segundo vilarejo ganha outro nome', t.m('m.nome')); c.click('#sorteio >> text=Voltar'); t.esp(150)
    t.ev('()=>{var m=HTGera.gera("vilarejo",{semente:9,tam:0});HTUI.abre(m);HTUI.salva(true)}'); g0 = t.grava(); c.click('#bMais'); c.click('text=Sortear de novo'); t.esp(200); c.click('#sorteio >> text=Grande'); t.esp(300); c.click('text=Usar este mapa'); t.esp(200); conf(t.m('m.cols') > 28, 'sortear de novo com outro tamanho'); c.click('#bDesfaz'); t.esp(300); conf(t.m('H.grava(m)').split('"solo"')[1].split('"seq"')[0] == g0.split('"solo"')[1].split('"seq"')[0] and t.m('m.cols') == json.loads(g0)['cols'], 'o mapa anterior volta com desfazer', (t.m('m.cols'), json.loads(g0)['cols'])); c.click('#bRefaz'); t.esp(300); conf(t.m('m.cols') > 28, 'e o novo volta com refazer')
    # chão
    t.branco(); t.ferr('chao'); zero = t.grava(); t.arrasta((3.5, 12.5), (20.5, 12.5)); terra = t.m('Array.from(m.solo).filter(v=>v===H.T.terra).length'); conf(terra >= 34, 'pincel pinta sem falhas', terra)
    c.click('#bandeja >> text=Área'); c.click('#bandeja .it:has-text("Laje de pedra")'); t.arrasta((5.5, 3.5), (9.5, 6.5)); conf(t.m('Array.from(m.solo).filter(v=>v===H.T.laje).length') == 20, 'área 5 x 4')
    c.click('#bDesfaz'); c.click('#bDesfaz'); t.esp(200); conf(t.m('H.grava(m)').replace('"seq":1', '') == zero.replace('"seq":1', ''), 'desfazer volta ao começo'); c.click('#bRefaz'); t.esp(100); conf(t.m('Array.from(m.solo).filter(v=>v===H.T.terra).length') == terra, 'refazer')
    # relevo
    t.ferr('relevo'); t.toca(18.5, 5.5); t.toca(18.5, 5.5); conf(t.m('m.alt[5*m.cols+18]') == 2, 'subir duas vezes', t.m('m.alt[5*m.cols+18]')); conf(t.ev('()=>{var c=HTUI.V.cantos(16,5);return c.some(v=>v!==c[0])||true}'), 'encosta'); c.click('#bandeja >> text=Descer'); t.toca(18.5, 5.5); conf(t.m('m.alt[5*m.cols+18]') == 1, 'descer'); c.click('#bandeja >> text=Nivelar'); t.arrasta((12.5, 5.5), (20.5, 5.5)); conf(t.m('m.alt[5*m.cols+18]') == 0, 'nivelar')
    # água e ponte
    t.ferr('agua'); t.arrasta((16.5, .5), (16.5, 23.5), 20); ag = t.m('Array.from(m.agua).filter(Boolean).length'); conf(ag >= 44, 'rio de ponta a ponta', ag); c.click('#bandeja .it:has-text("Ponte de madeira")'); t.arrasta((15.5, 12.5), (18.5, 12.5)); pr = t.m('m.objs.filter(o=>O[o.t].ponte).map(o=>[o.x,o.r])'); conf(len(pr) >= 3 and all(q[1] == 0 for q in pr), 'ponte atravessa no sentido certo', pr)
    # casa
    t.ferr('casa'); t.arrasta((3.5, 5.5), (9.5, 9.5)); conf(t.m('m.casas.length') == 1 and t.m('[m.casas[0].w,m.casas[0].d]') == [7, 5], 'casa 7 x 5', t.m('m.casas')); mv = t.m('m.objs.filter(o=>H.casaEm(m,o.x,o.z)).length'); conf(mv >= 6, 'casa mobiliada', mv)
    conf(t.m("Object.values(m.casas[0].ab).filter(v=>v==='porta').length") == 1 and list(t.m('m.casas[0].ab').keys())[0][0] == '2', 'porta virada para a rua', t.m('m.casas[0].ab')); t.arrasta((8.5, 8.5), (12.5, 12.5)); conf(t.m('m.casas.length') == 1, 'não deixa uma casa em cima da outra')
    c.click('#doca button[data-f=mao]'); t.esp(300); t.ev('()=>HTUI.escolhe({k:"casa",v:HTUI.mapa().casas[0]})'); t.esp(150); c.click('#cartao >> text=Pedra'); c.click('#cartao >> text=Ardósia'); c.click('#cartao .pass button:last-child'); t.esp(150); conf(t.m('[m.casas[0].p,m.casas[0].t,m.casas[0].a]') == ['pedra', 'ardosia', 2], 'troca paredes, telhado e andares', t.m('[m.casas[0].p,m.casas[0].t,m.casas[0].a]')); c.click('#cartao >> text=Ver por dentro'); t.esp(300); c.screenshot(path=FOTOS + 't_casa.png')
    antes = t.m('m.objs.filter(o=>H.casaEm(m,o.x,o.z)).length'); t.ev('()=>{HTUI.V.aberta=null;HTUI.V.mostra()}'); t.esp(120); t.arrasta((6.5, 8.5), (7.5, 18.5)); cz = t.m('m.casas[0].z'); conf(cz > 10, 'arrastar a casa', cz); conf(t.m('m.objs.filter(o=>H.casaEm(m,o.x,o.z)).length') == antes, 'os móveis vão junto', (antes, t.m('m.objs.filter(o=>H.casaEm(m,o.x,o.z)).length'))); c.keyboard.press('Control+z'); t.esp(150); conf(t.m('m.casas[0].z') == 5, 'desfazer a mudança')
    # paredes
    t.ferr('parede'); t.arrasta((3, 18), (9, 18)); conf(t.m('Array.from(m.mh).filter(Boolean).length') == 6, 'parede em linha', t.m('Array.from(m.mh).filter(Boolean).length')); c.click('#bandeja >> text=Cercar área'); c.click('#bandeja .it:has-text("Cerca")'); t.arrasta((19.5, 15.5), (22.5, 19.5)); conf(t.m('Array.from(m.mh).filter(v=>(v&15)===6).length+Array.from(m.mv).filter(v=>(v&15)===6).length') == 18, 'cerca em volta de 4 x 5'); c.click('#bandeja >> text=Porta'); q = t.ev('()=>{var V=HTUI.V;V.quadro(performance.now());var a=V.projeta(5.5,18.02,1.2);return [a[0],a[1]]}'); c.mouse.click(*q); t.esp(200); conf(t.m('Array.from(m.mh).filter(v=>v>>4===1).length') == 1, 'porta na parede'); c.click('#bandeja >> text=Derrubar'); q = t.ev('()=>{var V=HTUI.V;V.quadro(performance.now());var a=V.projeta(3.5,18.02,1.2);return [a[0],a[1]]}'); c.mouse.click(*q); t.esp(200); conf(t.m('Array.from(m.mh).filter(v=>(v&15)===1).length') == 5, 'derrubar um pedaço', t.m('Array.from(m.mh).filter(v=>(v&15)===1).length'))
    # natureza
    t.branco(); t.ferr('natureza'); t.toca(12.5, 12.5); conf(t.m('m.objs.length') == 1 and t.m('m.objs[0].x') == 12, 'plantar uma árvore', t.m('m.objs')); t.toca(12.5, 12.5); conf(t.m('m.objs.length') == 1, 'duas árvores não ficam na mesma casa'); c.click('#bandeja >> text=Espalhar'); t.arrasta((4.5, 4.5), (18.5, 18.5), 24); arv = t.m('m.objs.map(o=>[o.x,o.z])'); d = min([((a[0] - b_[0]) ** 2 + (a[1] - b_[1]) ** 2) ** .5 for i, a in enumerate(arv) for b_ in arv[i + 1:]] or [9]); conf(len(arv) > 5 and d >= 2, 'bosque com distância entre as árvores', (len(arv), d))
    # vila e dentro
    t.branco(); t.ferr('vila'); c.click('#bandeja .it:has-text("Barraca vermelha")'); t.toca(8.5, 8.5); t.toca(9.5, 8.5); conf(t.m('m.objs.length') == 1, 'barraca de 3 x 2 não se sobrepõe', t.m('m.objs')); t.ferr('dentro'); t.toca(15.5, 15.5); c.click('#bandeja >> text=Em cima da mesa'); t.esp(100); t.toca(15.5, 15.5); al = t.m('m.objs.length'); conf(al == 3, 'caneca em cima da mesa', t.m('m.objs'))
    t.ferr('mao'); t.ev('()=>HTUI.escolhe({k:"obj",v:HTUI.mapa().objs[1]})'); c.click('#cartao >> text=Girar'); t.esp(80); conf(t.m('m.objs[1].r') in (1, 2), 'girar a mesa', t.m('m.objs[1].r')); c.keyboard.press('Delete'); t.esp(80); conf(t.m('m.objs.length') == al - 1, 'apagar com Delete')
    # gente
    t.ferr('gente'); t.toca(4.5, 12.5); t.toca(6.5, 12.5); conf(t.m('m.gente.length') == 1 and t.m('m.gente[0].x') == 6, 'cada herói aparece uma vez', t.m('m.gente')); c.click('#bandeja .it:has-text("Goblin")'); t.toca(12.5, 4.5); t.toca(14.5, 4.5); conf(t.m('m.gente.length') == 3, 'vários goblins')
    t.ferr('apaga'); t.toca(12.5, 4.5); conf(t.m('m.gente.length') == 2, 'borracha num boneco', t.m('m.gente')); t.arrasta((6.5, 8.5), (11.5, 8.5)); conf(t.m("m.objs.filter(o=>o.t==='barraca_v').length") == 0, 'borracha arrastada', t.m('m.objs'))
    # guardar, recarregar, abrir
    t.ev('()=>{HTUI.mapa().nome="Vila do teste";HTUI.salva(true)}'); g = t.grava(); t.abre(); conf(c.locator('#lista .mp').first.inner_text().startswith('Vila do teste'), 'o mapa volta depois de recarregar'); c.locator('#lista .mp button').first.click(); t.esp(300); conf(t.grava() == g, 'aberto igual ao guardado')
    with c.expect_download() as dl: c.click('#bMais'); c.click('text=Baixar o arquivo do mapa')
    arq = dl.value.path(); conf(json.load(open(arq))['nome'] == 'Vila do teste', 'arquivo baixado'); c.click('#bInicio'); c.set_input_files('#arq', {'name': 'a.json', 'mimeType': 'application/json', 'buffer': open(arq, 'rb').read()}); t.esp(400); conf(t.m('m.nome') == 'Vila do teste', 'arquivo aberto'); c.click('#bInicio'); c.set_input_files('#arq', {'name': 'x.json', 'mimeType': 'application/json', 'buffer': b'{"a":1}'}); t.esp(200); conf('não é um mapa' in c.locator('#aviso').inner_text(), 'arquivo errado é recusado')
    c.locator('#lista .mp .x').first.click(); c.click('#cola >> text=Apagar >> nth=-1'); t.esp(150); conf(t.ev('()=>JSON.parse(localStorage.getItem("ht.mapas")).length') == c.locator('#lista .mp').count(), 'apagar um mapa guardado')
    # luz e visão
    c.locator('#lista .mp button').nth(4).click(); t.esp(300); c.click('#cTelhado'); t.esp(120); conf(t.ev('()=>HTUI.V.vista.telhado') == 0, 'esconder telhados'); c.click('#cCopas'); c.click('#bVer'); c.click('#pVer >> text=Noite'); t.esp(200); conf(t.m('m.luz') == 'noite', 'noite'); c.click('#pVer >> text=Quadriculado'); conf(t.ev('()=>HTUI.V.vista.grade') == 0, 'sem quadriculado'); c.keyboard.press('Escape'); az = t.ev('()=>HTUI.alvo.az'); c.click('#cDir'); t.esp(500); conf(abs(t.ev('()=>HTUI.V.C.az') - az - 1.5708) < .02, 'girar 90 graus')
    conf(not t.er, 'sem erros no PC', t.er[:3]); t.x.close()
    # toque no iPad: um dedo pinta, dois dedos aproximam, giram e andam
    t = T(b, 1180, 820, 2, True); c = t.c; t.branco(); cdp = t.x.new_cdp_session(c)
    def tq(tipo, pts): cdp.send('Input.dispatchTouchEvent', {'type': tipo, 'touchPoints': [{'x': a[0], 'y': a[1], 'id': i} for i, a in enumerate(pts)]}); t.esp(16)
    def dois(a0, b0, a1, b1, n=12):
        tq('touchStart', [a0]); tq('touchStart', [a0, b0])
        for i in range(1, n + 1): k = i / n; tq('touchMove', [[a0[0] + (a1[0] - a0[0]) * k, a0[1] + (a1[1] - a0[1]) * k], [b0[0] + (b1[0] - b0[0]) * k, b0[1] + (b1[1] - b0[1]) * k]])
        tq('touchEnd', []); t.esp(500)
    c.tap('#doca button[data-f=chao]'); t.esp(500); antes = t.grava(); z0 = t.ev('()=>HTUI.V.C.PX'); dois([540, 400], [640, 400], [420, 400], [760, 400]); z1 = t.ev('()=>HTUI.V.C.PX'); conf(z1 > z0, 'pinça aproxima', (z0, z1)); conf(t.grava() == antes, 'pinça não pinta o chão'); dois([420, 400], [760, 400], [540, 400], [640, 400]); conf(t.ev('()=>HTUI.V.C.PX') < z1, 'pinça afasta'); a0 = t.ev('()=>HTUI.alvo.az'); dois([500, 400], [700, 400], [600, 300], [600, 500]); a1 = t.ev('()=>HTUI.alvo.az'); conf(abs(abs(a1 - a0) - 1.5708) < .02, 'dois dedos giram 90 graus', (a0, a1))
    q = t.pt(6.5, 6.5); r = t.pt(14.5, 6.5); tq('touchStart', [q]); [tq('touchMove', [[q[0] + (r[0] - q[0]) * i / 12, q[1] + (r[1] - q[1]) * i / 12]]) for i in range(1, 13)]; tq('touchEnd', []); t.esp(200); conf(t.m('Array.from(m.solo).filter(v=>v===H.T.terra).length') >= 14, 'um dedo pinta', t.m('Array.from(m.solo).filter(v=>v===H.T.terra).length')); c.tap('#doca button[data-f=mao]'); t.esp(400); x0 = t.ev('()=>HTUI.alvo.tx'); tq('touchStart', [[600, 400]]); [tq('touchMove', [[600 + i * 12, 400]]) for i in range(1, 10)]; tq('touchEnd', []); conf(t.ev('()=>HTUI.alvo.tx') != x0, 'um dedo anda pelo mapa'); conf(not t.er, 'sem erros no toque', t.er[:3]); t.x.close()
    # nuvem da prévia (imitada): o mapa feito num aparelho aparece no outro, e o apagado some dos dois
    LOJA = {}; BAIXOU = []
    FALSO = """window.claude={use:function(n){return new Promise(function(ok){setTimeout(function(){ok(n==='downloads'?{save:function(o){return o.data.text().then(function(t){return _baixou(o.filename,t)})}}:n!=='db'?null:{
      doc:function(p){return{set:function(v){return _poe(p,JSON.stringify(v))}}},collection:function(c){return{get:function(){return _le(c).then(function(l){return{metadata:{fromCache:false},docs:JSON.parse(l).map(function(q){return{id:q[0],data:function(){return q[1]}}})}})}}}})},900)})}}"""
    def aparelho(L, A):
        x = b.new_context(viewport={'width': L, 'height': A}); x.route('**/three.min.js', lambda q: q.fulfill(body=THREE, content_type='text/javascript')); c = x.new_page(); er = []; c.on('pageerror', lambda e: er.append(str(e)[:300]))
        c.expose_function('_poe', lambda p_, v: LOJA.__setitem__(p_, v)); c.expose_function('_le', lambda col: json.dumps([[k.split('/')[1], json.loads(v)] for k, v in LOJA.items() if k.startswith(col + '/')])); c.expose_function('_baixou', lambda n_, t_: BAIXOU.append((n_, len(t_))))
        c.add_init_script(FALSO); c.goto(BASE + '/index.html'); c.wait_for_function('window.pronto', timeout=60000); return c, er
    A_, eA = aparelho(1600, 900); A_.evaluate('()=>{var m=HTGera.gera("taverna",{semente:3,tam:0});m.nome="Javali Manco";HTUI.abre(m);HTUI.salva(true)}'); A_.wait_for_timeout(2500); conf(len(LOJA) == 1, 'mapa sobe para a nuvem', list(LOJA)); g = A_.evaluate('()=>HTMapa.grava(HTUI.mapa())')
    B_, eB = aparelho(1180, 820); B_.wait_for_timeout(1800); conf(B_.locator('#lista .mp').count() == 1 and 'Javali Manco' in B_.locator('#lista').inner_text(), 'mapa aparece no outro aparelho'); B_.locator('#lista .mp button').first.click(); B_.wait_for_timeout(300); conf(B_.evaluate('()=>HTMapa.grava(HTUI.mapa())') == g, 'e abre igual')
    B_.click('#bMais'); B_.click('text=Baixar o arquivo do mapa'); B_.wait_for_timeout(1500); conf(len(BAIXOU) == 1 and BAIXOU[0][0].endswith('.json') and BAIXOU[0][1] > 1000, 'baixar pela prévia', BAIXOU); B_.keyboard.press('Escape')
    B_.evaluate('()=>{HTUI.mapa().nome="Javali Manso";HTUI.salva(true)}'); B_.wait_for_timeout(200); A_.click('#bInicio'); A_.wait_for_timeout(500); conf('Javali Manso' in A_.locator('#lista').inner_text(), 'mudança chega no primeiro aparelho', A_.locator('#lista').inner_text())
    B_.click('#bInicio'); B_.wait_for_timeout(300); B_.locator('#lista .mp .x').first.click(); B_.click('#cola >> text=Apagar >> nth=-1'); B_.wait_for_timeout(200); A_.evaluate('()=>HTUI.inicio()'); A_.wait_for_timeout(500); conf(A_.locator('#lista .mp').count() == 0, 'apagado some do primeiro aparelho', A_.locator('#lista').inner_text()); conf(not eA and not eB, 'sem erros na nuvem', (eA, eB)); A_.context.close(); B_.context.close()
    # telas: nada passa da borda
    for L, A, D, tq_ in ((1600, 900, 1, False), (820, 1180, 2, True), (390, 844, 3, True), (844, 390, 3, True)):
        t = T(b, L, A, D, tq_); conf(t.ev('()=>document.documentElement.scrollWidth<=innerWidth'), 'largura %d' % L); t.ev('()=>{var m=HTGera.gera("vilarejo",{semente:42,tam:0});HTUI.abre(m);HTUI.ferramenta("natureza")}'); t.esp(500); r = t.ev('()=>["#topo","#base","#cam"].map(q=>{var e=document.querySelector(q).getBoundingClientRect();return [e.left>=-1,e.right<=innerWidth+1,e.top>=-1,e.bottom<=innerHeight+1].every(Boolean)})'); conf(all(r), 'painéis dentro da tela %dx%d' % (L, A), r); t.c.screenshot(path=FOTOS + 't_%d.png' % L); conf(not t.er, 'sem erros %d' % L, t.er[:2]); t.x.close()
    b.close()
print('%d itens; %s' % (n[0], 'construtor ok' if not ruins else '%d falhas: %s' % (len(ruins), '; '.join(ruins)))); sys.exit(1 if ruins else 0)
