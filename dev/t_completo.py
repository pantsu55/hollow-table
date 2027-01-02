"""Backup completo em .zip: python3 dev/t_completo.py <raiz>"""
import sys, os, json, io, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from local import servidor

AQUI = os.path.dirname(os.path.abspath(__file__))
FALSO = open(AQUI + '/falso-dados.js').read() + open(AQUI + '/falso.js').read() + ";try{sessionStorage.setItem('cdm-lobby','1')}catch(e){}"
C1 = '10000000-0000-4000-8000-000000000001'
EU = '00000000-0000-4000-8000-000000000001'
falhas = []; n = 0


def ok(c, t):
    global n; n += 1
    if not c: falhas.append(t); print('FALHOU', t)


# arquivos inventados: um de cada lugar, uma pasta e mais de uma página (100 por vez)
SEMEAR = """async a=>{const d=await new Promise(r=>{const q=indexedDB.open('falso-arq',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result)});
 await new Promise(r=>{const t=d.transaction('f','readwrite');for(const k of a)t.objectStore('f').put(new Blob(['conteudo de '+k]),k);t.oncomplete=r})}"""
ARQ = ['media/%s/som.mp3' % EU, 'media/%s/sub/foto.jpg' % EU, 'players/%s/bia/rosto.png' % C1, 'mesa/%s/carta.webp' % C1, 'mapas/%s/m-1.jpg' % C1, 'mesa/outra-mesa/nao.png'] + ['mesa/%s/m%03d.png' % (C1, i) for i in range(130)]

with servidor(sys.argv[1]) as base, sync_playwright() as pw:
    b = pw.chromium.launch()
    erros = []
    c = b.new_context(viewport={'width': 1440, 'height': 900}, service_workers='block', accept_downloads=True); c.add_init_script(FALSO)
    p = c.new_page(); p.on('pageerror', lambda e: erros.append(str(e)[:300]))
    p.goto(base + 'index.html'); p.wait_for_timeout(2500)
    p.evaluate(SEMEAR, ARQ)
    p.click('#cloud'); p.wait_for_timeout(1500)

    def baixar():
        with p.expect_download(timeout=90000) as dl: p.click('[data-action=sbExportAll]')
        d = dl.value
        z = zipfile.ZipFile(d.path()); return d.suggested_filename, z

    antes = p.evaluate("()=>localStorage.getItem('falso-db-v6')")
    p.evaluate("()=>{window.__m=[];const f=window.fetch;window.fetch=(u,o)=>{window.__m.push([String((o&&o.method)||'GET'),String(u)]);return f(u,o)}}")
    nome, z = baixar()
    ok(z.testzip() is None, 'zip íntegro')
    ok('INCOMPLETO' not in nome, 'nome: ' + nome)
    nomes = z.namelist()
    conf = json.loads(z.read('conferencia.json'))
    ok(conf['completo'] is True and conf['faltou'] == [], 'conferência: ' + str(conf['faltou'][:5]))
    esperados = ['arquivos/' + k for k in ARQ if 'outra-mesa' not in k]
    ok(all(e in nomes for e in esperados) and not any('outra-mesa' in x for x in nomes), 'todos os arquivos das minhas mesas, e só deles: faltam ' + str([e for e in esperados if e not in nomes][:4]))
    ok(all(z.read(e) == ('conteudo de ' + e[len('arquivos/'):]).encode() for e in esperados), 'conteúdo igual ao original')
    mesas = {x: json.loads(z.read(x)) for x in nomes if x.startswith('mesas/')}
    db = json.loads(antes)
    m1 = [m for m in mesas.values() if m['mesa']['id'] == C1]
    ok(len(mesas) == 2 and len(m1) == 1, 'uma mesa por arquivo: ' + str(list(mesas)))
    for chave, tab in [('fichas_e_memorias', 'pdocs'), ('itens', 'items'), ('rolagens', 'rolls'), ('mapas', 'maps'), ('objetos_dos_mapas', 'map_objs')]:
        ok(m1 and len(m1[0][chave]) == len([r for r in db[tab] if r['campaign_id'] == C1]) > 0, 'quantidade de ' + tab)
    # mudou de propósito: o Gabriel decidiu que as anotações entram no backup (02/01/2027)
    ok('Quem é quem' in b''.join(z.read(x) for x in mesas).decode() and 'não entram' not in z.read('LEIA.txt').decode(), 'anotações entram no backup')
    ok('historico_das_memorias' not in m1[0] and p.locator('[data-action=lembOpen]').count() == 0, 'banco sem o histórico: o backup não falha e as telas novas não aparecem')
    av = json.loads(z.read('aventuras.json'))
    ok(len(av['advs']) == 2, 'aventuras no arquivo')
    ok('access_token' not in b''.join(z.read(x) for x in nomes).decode('utf-8', 'ignore'), 'sem sessão no arquivo')
    ms = p.evaluate('window.__m')
    ruins = [x for x in ms if x[0] != 'GET' and '/storage/v1/object/list/' not in x[1] and '/rpc/ping' not in x[1] and '/rest/v1/docs' not in x[1] and '/rest/v1/presence' not in x[1]]
    ok(not ruins, 'o backup só lê: ' + str(ruins[:4]))
    ok('Backup completo baixado' in p.inner_text('#bk-line'), 'avisa que terminou: ' + p.inner_text('#bk-line'))
    p.screenshot(path='/tmp/comp-pc.png')

    # um arquivo falha: sai marcado como incompleto
    p.evaluate("()=>{const f=window.fetch;window.fetch=(u,o)=>String(u).includes('carta.webp')?Promise.resolve(new Response('',{status:500})):f(u,o)}")
    nome, z = baixar()
    conf = json.loads(z.read('conferencia.json'))
    ok('INCOMPLETO' in nome and not conf['completo'] and any('carta.webp' in x for x in conf['faltou']) and 'INCOMPLETO' in z.read('LEIA.txt').decode(), 'falha aparece: ' + nome)
    ok('INCOMPLETO' in p.inner_text('#bk-line'), 'avisa o incompleto')
    p.set_viewport_size({'width': 390, 'height': 844}); p.wait_for_timeout(600)
    p.locator('#bk-line').scroll_into_view_if_needed(); p.screenshot(path='/tmp/comp-cel.png')

    j = c.new_page(); j.goto(base + 'jogar.html?eu=bia'); j.wait_for_timeout(1500)
    ok('Só você vê a sua memória' not in j.content(), 'frase retirada')
    # banco de hoje, sem o histórico: a mesa sai primeiro; se falhar, nada sai; as imagens ficam e o app avisa
    p.set_viewport_size({'width': 1180, 'height': 820}); p.goto(base + 'index.html'); p.wait_for_timeout(1500)
    p.evaluate("()=>{const f=window.fetch;window.__ped=[];window.fetch=(r,o)=>{const u=String(r&&r.url||r),m=(o&&o.method)||'GET';if(m==='DELETE')window.__ped.push(u);return window.__pane&&m==='DELETE'?Promise.resolve(new Response('{}',{status:500})):f(r,o)};const b=document.createElement('button');b.dataset.action='mode';b.dataset.mode='online';document.querySelector('#main').appendChild(b);b.click()}"); p.wait_for_timeout(700)
    def exclui():
        p.click('[data-action=campDel]'); p.click('[data-action=campDel]'); p.wait_for_timeout(700)
    p.evaluate('window.__pane=1'); exclui(); ok(p.locator('[data-action=campDel]').count() == 1 and p.locator('[data-action=campCreate]').count() == 0, 'sem o histórico: falha ao excluir mantém a mesa')
    p.evaluate('window.__pane=0'); exclui(); ok(p.locator('[data-action=campCreate]').count() == 1 and 'continuam guardadas' in p.inner_text('body') and not any('/storage/' in u for u in p.evaluate('window.__ped')), 'sem o histórico: exclui, conserva as imagens e avisa')
    ok(not erros, 'sem erro de JS: ' + str(erros[:3]))
    b.close()

print('completo ok (%d)' % n if not falhas else 'completo FALHOU %d de %d' % (len(falhas), n))
sys.exit(1 if falhas else 0)
