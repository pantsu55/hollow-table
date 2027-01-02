"""Duas imagens com a mesma legenda: python3 dev/t_legendas.py <raiz>"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from local import servidor

AQUI = os.path.dirname(os.path.abspath(__file__))
FALSO = open(AQUI + '/falso-dados.js').read() + open(AQUI + '/falso.js').read() + ";try{sessionStorage.setItem('cdm-lobby','1')}catch(e){}"
falhas = []; n = 0


def ok(c, t):
    global n; n += 1
    if not c: falhas.append(t); print('FALHOU', t)


A = {'id': 'fa', 'caption': 'A porta', 'path': 'demo/capela.jpg'}
B = {'id': 'fb', 'caption': 'A porta', 'path': 'demo/taverna.jpg'}


def aventura(texto, imgs):
    return {'id': 'demo', 'name': 'Os Sinos de Sinoeira', 'cur': 0, 'scenes': [{'title': 'c', 'notes': [{'title': 'm', 'open': True, 'text': texto}], 'upImages': imgs, 'cues': [{'id': 'sino', 'kind': 'fx', 'src': 'synth'}], 'combos': [], 'tracks': [], 'foes': [{'id': 'f1', 'name': 'Rolf', 'tag': 'Líder', 'hp': 1, 'atks': [], 'toks': []}]}]}


with servidor(sys.argv[1]) as base, sync_playwright() as pw:
    b = pw.chromium.launch()
    erros = []
    c = b.new_context(viewport={'width': 1180, 'height': 820}, service_workers='block'); c.add_init_script(FALSO)
    p = c.new_page(); p.on('pageerror', lambda e: erros.append(str(e)[:300]))
    E = p.evaluate
    texto = lambda: E("()=>JSON.parse(localStorage.getItem('ht-adv-demo')).scenes[0].notes[0].text")
    live = lambda: E("()=>{const d=JSON.parse(localStorage.getItem('falso-db-v6'));const r=d.shows.filter(x=>x.live);return r.map(x=>[x.caption,x.path])}")
    na_tela = lambda: E("()=>{const m=document.querySelector('.mon');return m?m.getAttribute('style')||'':''}")

    def carrega(t, imgs):
        p.goto(base + 'index.html'); p.wait_for_timeout(600)
        E("a=>{localStorage.setItem('ht-adv-demo',JSON.stringify(a));const m=JSON.parse(localStorage.getItem('cdm-sbmeta2')||'{}');m['adv:demo']={over:true,dirty:true};localStorage.setItem('cdm-sbmeta2',JSON.stringify(m))}", aventura(t, imgs))
        p.reload(); p.wait_for_timeout(2500)

    cartoes = lambda: p.locator('.bt .rc-img')
    mudo = '[[Sino abafado]] [[Adversário: Rolf]]'

    # roteiro antigo único continua igual
    carrega('[[Imagem: A porta]]\n\n' + mudo, [A])
    ok(cartoes().count() == 1 and texto().startswith('[[Imagem: A porta]]'), 'roteiro antigo único funciona e não é reescrito')

    # roteiro antigo ambíguo: não revela sozinho, pede escolha
    carrega('[[Imagem: A porta]]\n\n' + mudo, [A, B])
    cartoes().first.click(); p.wait_for_timeout(800)
    ok(live() == [] and p.is_visible('[data-action=imgChoose][data-id=fb]'), 'antigo ambíguo pede escolha antes de revelar: ' + str(live()))
    if p.is_visible('[data-action=imgChoose][data-id=fb]'):
        p.click('[data-action=imgChoose][data-id=fb]'); p.wait_for_timeout(600)
    ok('[[Imagem: A porta {#fb}]]' in texto() and live() == [], 'a escolha fica gravada e nada é mostrado ainda: ' + texto())

    # duas referências, cada uma mostra a sua, sem código na tela
    carrega('[[Imagem: A porta {#fa}]] [[Imagem: A porta {#fb}]]\n\n' + mudo, [A, B])
    ok(cartoes().count() == 2 and '{#' not in p.inner_text('body'), 'duas imagens de legenda igual, sem código na tela')
    vistos = []
    for k in range(2):
        if cartoes().count() < 2: break
        cartoes().nth(k).click(); p.wait_for_timeout(1500); vistos.append(live())
    ok(len(vistos) == 2 and all(len(v) == 1 and v[0][0] == 'A porta' for v in vistos) and vistos[0][0][1] != vistos[1][0][1], 'jogadores recebem a imagem certa, só com a legenda: ' + str(vistos))
    ok(p.locator('.bt [data-action=imp]').count() + p.locator('.bt .rc-foe').count() >= 1 and p.locator('.bt .rc-snd').count() == 1, 'som e adversário continuam funcionando')

    # TV simulada recebe a certa
    p.click('.mon-x') if p.is_visible('.mon-x') else None
    ear = c.new_page(); ear.goto(base + 'dev/GUIA.md')
    ear.evaluate("window.__l=[];new BroadcastChannel('falso-canal').onmessage=e=>{const m=JSON.parse(e.data).payload.payload;if(m.t==='show')window.__l.push(m)};0")
    tv = c.new_page(); tv.goto(base + 'tv.html'); tv.wait_for_timeout(800); tv.click('#g-start button'); p.bring_to_front(); p.wait_for_timeout(2500)
    for k in range(2):
        if cartoes().count() < 2: break
        cartoes().nth(k).click(); p.wait_for_timeout(1000)
    got = [(m.get('path'), m.get('caption')) for m in ear.evaluate('window.__l') if m.get('path')]
    ok(got[-2:] == [('demo/capela.jpg', 'A porta'), ('demo/taverna.jpg', 'A porta')], 'a TV recebe cada uma: ' + str(got))
    tv.close(); ear.close()

    # reabrir mantém
    p.reload(); p.wait_for_timeout(2500)
    ok(cartoes().count() == 2 and '{#fa}' in texto() and '{#fb}' in texto(), 'depois de reabrir continua')

    def preparar():
        p.get_by_role('radio', name='Preparar', exact=True).first.click(); p.wait_for_timeout(700)

    # renomear uma não mexe na outra
    preparar(); p.click('.ed .ed-c.k-img >> nth=0 >> [data-action=sheet]'); p.fill('.sheet [data-bind]', 'A janela'); p.press('.sheet [data-bind]', 'Tab'); p.wait_for_timeout(300); p.click('header [data-action=sheetX]'); p.wait_for_timeout(800)
    t = texto()
    ok('[[Imagem: A janela]]' in t and '[[Imagem: A porta]]' in t, 'renomear uma deixa a outra: ' + t)
    # voltar a repetir a legenda separa de novo
    p.click('.ed .ed-c.k-img >> nth=0 >> [data-action=sheet]'); p.fill('.sheet [data-bind]', 'A porta'); p.press('.sheet [data-bind]', 'Tab'); p.wait_for_timeout(300); p.click('header [data-action=sheetX]'); p.wait_for_timeout(800)
    t = texto()
    ok('{#fa}' in t and '{#fb}' in t, 'legendas iguais de novo continuam cada uma com a sua: ' + t)
    # excluir uma
    p.click('.ed .ed-c.k-img >> nth=0 >> [data-action=sheet]'); p.click('.sheet [data-action=imgDel]'); p.wait_for_timeout(800)
    t = texto()
    ok(t.count('[[Imagem') == 1 and '[[Imagem: A porta]]' in t and p.locator('.ed .ed-c.k-img:not(.miss)').count() == 1, 'excluir uma não afeta a outra: ' + t)

    # antigo ambíguo: excluir uma não escolhe a que sobrou sozinho
    carrega('[[Imagem: A porta]]\n\n' + mudo, [A, B]); preparar()
    p.click('[data-id="Imagem: A porta {#fa}"]') if p.locator('[data-id="Imagem: A porta {#fa}"]').count() else None
    E("()=>0"); p.wait_for_timeout(300)
    solto = p.locator('[data-action=put]', has_text='A porta')
    ok(p.locator('.ed [data-action=imgPick]').count() == 1, 'em Preparar o antigo ambíguo aparece como escolha')
    lapis = p.locator('.sh-im [data-action=sheet]')
    if not lapis.count():
        p.click('.estante .tabs2 [data-id=img]'); p.wait_for_timeout(300)
    p.locator('.sh-im [data-action=sheet]').first.click(); p.click('.sheet [data-action=imgDel]'); p.wait_for_timeout(800)
    ok('[[Imagem: A porta {#?}]]' in texto() and p.locator('.ed [data-action=imgPick]').count() == 1, 'não escolhe sozinho a que sobrou: ' + texto())

    # duplicar cena e importar backup mantêm as referências
    carrega('[[Imagem: A porta {#fa}]] [[Imagem: A porta {#fb}]]', [A, B])
    p.click('#cloud'); p.wait_for_timeout(500)
    p.set_input_files('#file-restore', files=[{'name': 'b.json', 'mimeType': 'application/json', 'buffer': json.dumps({'advs': [aventura(texto(), [A, B])]}).encode()}]); p.wait_for_timeout(700)
    if p.is_visible('[data-action=impOk]'): p.click('[data-action=impOk]'); p.wait_for_timeout(1500)
    novo = E("()=>{const a=JSON.parse(localStorage.getItem('hollow-table-index')).advs;const s=JSON.parse(localStorage.getItem('ht-adv-'+a[a.length-1].id)).scenes[0];return [s.notes[0].text,s.upImages.map(i=>i.id)]}")
    ok('{#fa}' in novo[0] and novo[1] == ['fa', 'fb'], 'exportar e reimportar mantém cada referência: ' + str(novo))
    ok(not erros, 'sem erro de JS: ' + str(erros[:3]))

    # telas
    carrega('[[Imagem: A porta]]', [A, B]); cartoes().first.click(); p.wait_for_timeout(1200); p.screenshot(path='/tmp/leg-ipad.png')
    p.set_viewport_size({'width': 390, 'height': 844}); p.wait_for_timeout(500); p.screenshot(path='/tmp/leg-cel.png')
    b.close()

print('legendas ok (%d)' % n if not falhas else 'legendas FALHOU %d de %d' % (len(falhas), n))
sys.exit(1 if falhas else 0)
