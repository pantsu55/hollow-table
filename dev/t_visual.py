"""Comportamento do app do Mestre no roteiro novo, com o banco falso: python3 dev/t_visual.py <raiz>"""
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
with servidor(sys.argv[1]) as base, sync_playwright() as pw:
    b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for w, h in [(1600, 900), (1180, 820), (820, 1180), (390, 844)]:
        erros = []; c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); c.add_init_script(FALSO)
        p = c.new_page(); p.on('pageerror', lambda e: erros.append(str(e)[:300])); T = f'[{w}] '
        E = p.evaluate; Q = lambda s: p.query_selector(s) is not None
        K = lambda s: (E("s=>{const e=document.querySelector(s);if(!e)throw new Error('nao achei '+s);e.click()}", s), p.wait_for_timeout(150))
        cena = lambda i=0: E("i=>JSON.parse(localStorage.getItem('ht-adv-demo')).scenes[i]", i)
        p.goto(base + 'index.html'); p.wait_for_timeout(1500)
        # narrar
        ok(len(p.query_selector_all('.bt[data-beat]')) == 4, T + 'momentos na página')
        K('[data-action=beatGo]'); p.wait_for_timeout(400)
        ok(Q('.rc-img[aria-pressed=true]') and len(p.query_selector_all('.mx')) == 3, T + 'montar o clima liga imagem e três ambientes')
        K('[data-action=stop]'); ok(len(p.query_selector_all('.mx')) == 0, T + 'silêncio'); K('[data-action=unstop]'); ok(len(p.query_selector_all('.mx')) == 3, T + 'trazer de volta')
        K('.mon-x'); ok(not Q('.rc-img[aria-pressed=true]'), T + 'esconder a imagem')
        K('.bn-x'); p.wait_for_timeout(900); ok(E("document.querySelector('.bt.cur').dataset.beat") == '1', T + 'continuar leva ao segundo momento')
        E("document.querySelector('#pg').scrollTop=0"); p.wait_for_timeout(400); ok(E("document.querySelector('.bt.cur').dataset.beat") == '0', T + 'rolar para cima volta o momento atual')
        E("document.querySelectorAll('.rc-foe')[1].open=true"); p.wait_for_timeout(100); K('.rc-foe [data-w=hp]'); ok(cena()['foes'][1]['hpv'] == 1 and E("document.querySelectorAll('.rc-foe')[1].open"), T + 'dano no adversário, cartão continua aberto')
        for _ in range(4): K('.bn-x'); p.wait_for_timeout(750)
        ok('capela' in E("document.querySelector('.pg-t').textContent"), T + 'depois do último momento vem a próxima cena')
        K('[data-action=imp]'); p.fill('#sh-q', 'port'); p.wait_for_timeout(150); ok(0 < len(p.query_selector_all('#sh-list .rc')) < 6, T + 'busca no improviso'); K('.imp-h .icon-btn'); ok(not Q('.imp'), T + 'fecha o improviso')
        E("window.scrollTo(0,0)"); ok(E('document.documentElement.scrollWidth<=innerWidth+1'), T + 'sem rolagem de lado em Narrar')
        # preparar
        K('[data-mode=prep]'); p.wait_for_timeout(300)
        antes = cena(1)['notes']
        E("document.querySelectorAll('.ed').forEach(e=>e.dispatchEvent(new InputEvent('input',{bubbles:true})))"); p.wait_for_timeout(100)
        ok([x['text'] for x in cena(1)['notes']] == [x['text'] for x in antes], T + 'abrir e salvar não muda o texto')
        p.click('.ed[data-ed="1"] li:last-child'); p.keyboard.press('End'); p.keyboard.type(' Texto /vento'); p.wait_for_timeout(150)
        ok(E("!document.querySelector('#slash').hidden"), T + 'barra abre a busca'); p.keyboard.press('Enter'); p.keyboard.type('fim'); p.wait_for_timeout(200)
        t = cena(1)['notes'][1]['text']; ok('Texto [[Vento]] fim' in t and '/vento' not in t, T + 'barra põe o som no texto: ' + t[-60:])
        K('.estante .tabs2 [data-id=img]'); K('.sh-im [data-action=put]'); p.wait_for_timeout(200); t = cena(1)['notes'][1]['text']; ok('[[Imagem: A capela, vista de cima]]' in t, T + 'imagem da estante entra no texto')
        K('.bt.cur [data-action=edRm]'); ok('[[Imagem' not in cena(1)['notes'][1]['text'], T + 'tirar do texto')
        K('.estante .tabs2 [data-id=img]'); K('.sh-im [data-action=sheet]'); p.fill('.sheet [data-bind]', 'Capela em ruínas'); K('header [data-action=sheetX]'); s = cena(1); ok('[[Imagem: Capela em ruínas]]' in s['notes'][0]['text'] and s['upImages'][0]['caption'] == 'Capela em ruínas', T + 'mudar a legenda acompanha o texto')
        K('.bt.cur [data-action=noteIns], .bt-add'); m = len(cena(1)['notes']); ok(m == 3, T + 'novo momento'); p.click('.ed[data-ed="1"]'); p.keyboard.type('Leia isto'); K('.bt.cur [data-action=edFmt][data-id=q]'); ok(cena(1)['notes'][1]['text'] == '> Leia isto', T + 'ler em voz alta: ' + cena(1)['notes'][1]['text'])
        K('.bt.cur [data-action=noteDel]'); ok(len(cena(1)['notes']) == 3, T + 'excluir pede confirmação'); K('.bt.cur [data-action=noteDel]'); ok(len(cena(1)['notes']) == 2, T + 'exclui o momento')
        K('.estante .tabs2 [data-id=adv]'); K('[data-action=foeAdd]'); ok(Q('.sheet .foe-ed'), T + 'criar adversário abre a ficha'); K('header [data-action=sheetX]'); K('.sh-r [data-action=put]'); ok('[[Adversário: Novo adversário]]' in json.dumps(cena(1)['notes'], ensure_ascii=False), T + 'adversário no texto')
        K('[data-action=sceneAdd]') if w > 1100 else (K('[data-action=scenesPop]'), K('.pop [data-action=sceneAdd]')); K('[data-action=tpl]'); ok(len(cena(2)['notes']) == 4, T + 'modelo de cena pronto')
        ok(E('document.documentElement.scrollWidth<=innerWidth+1'), T + 'sem rolagem de lado em Preparar')
        K('[data-mode=jogo]'); p.wait_for_timeout(1000); ok(Q('.jogo-host canvas, .jogo-host svg, .jogo-host img'), T + 'mapa abre')
        for t in ['som', 'notas', 'hist', 'mapa']: K(f'.jtabs [data-id={t}]')
        ok(not erros, T + 'sem erro de JS: ' + str(erros[:3])); c.close()
    b.close()
print(n, 'itens;', 'cenário ok' if not falhas else f'{len(falhas)} FALHAS'); sys.exit(1 if falhas else 0)
