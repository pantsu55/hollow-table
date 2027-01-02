"""Importar backup não pode apagar nem trocar nada: python3 dev/t_backup.py <raiz>"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from local import servidor

AQUI = os.path.dirname(os.path.abspath(__file__))
FALSO = open(AQUI + '/falso-dados.js').read() + open(AQUI + '/falso.js').read() + ";try{sessionStorage.setItem('cdm-lobby','1')}catch(e){}"
# anota os pedidos de exclusão e permite cortar a conexão
ESPIA = """(() => { const f = window.fetch; window.__del = []; window.fetch = (r, o) => {
  if (String(r).includes('supabase.co')) {
    if (localStorage.getItem('t-off')) return Promise.reject(new TypeError('sem rede'));
    if (o && o.method === 'DELETE') window.__del.push(String(r).split('supabase.co')[1]);
  }
  return f(r, o); }; })();"""
falhas = []; n = 0


def ok(c, t):
    global n; n += 1
    if not c: falhas.append(t); print('FALHOU', t)


def cena(t, **x):
    return dict({'title': t, 'notes': [{'title': 'm', 'open': True, 'text': t}], 'upImages': [], 'cues': [], 'foes': [], 'combos': [], 'tracks': []}, **x)


with servidor(sys.argv[1]) as base, sync_playwright() as pw:
    b = pw.chromium.launch()
    erros = []

    def aparelho(w=1180, h=820):
        c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); c.add_init_script(FALSO + ESPIA)
        p = c.new_page(); p.on('pageerror', lambda e: erros.append(str(e)[:300]))
        p.goto(base + 'index.html'); p.wait_for_timeout(2500)
        return p

    p = aparelho()
    E = p.evaluate
    idx = lambda pg=p: pg.evaluate("()=>JSON.parse(localStorage.getItem('hollow-table-index')).advs")
    nomes = lambda pg=p: [a['name'] for a in idx(pg)]
    adv = lambda i: E("i=>JSON.parse(localStorage.getItem('ht-adv-'+i))", i)
    docs = lambda: E("()=>{const d=JSON.parse(localStorage.getItem('falso-db-v6'));return Object.fromEntries(d.docs.map(x=>[x.kind,x.data]))}")
    libx = lambda: E("()=>(JSON.parse(localStorage.getItem('ht-lib'))||{items:[]}).items")

    def ajustes():
        p.click('#cloud'); p.wait_for_timeout(600)

    def arquivo(dados):
        ajustes()
        txt = dados if isinstance(dados, str) else json.dumps(dados)
        p.set_input_files('#file-restore', files=[{'name': 'b.json', 'mimeType': 'application/json', 'buffer': txt.encode()}]); p.wait_for_timeout(700)

    def confirma():
        b_ = p.is_visible('[data-action=impOk]')
        if b_: p.click('[data-action=impOk]')
        p.wait_for_timeout(3000)

    E("()=>localStorage.setItem('ht-lib', JSON.stringify({items:[{id:'meu',type:'img',name:'Minha',path:'u/meu.jpg'}]}))")
    p.reload(); p.wait_for_timeout(2500)
    antes = nomes(); ok(antes == ['Os Sinos de Sinoeira', 'A Cripta de Valdorn'], 'ponto de partida: ' + str(antes))
    a_demo = adv('demo')
    # na nuvem a aventura "demo" está mais nova que o arquivo
    nuvem_demo = docs().get('adv:demo')
    so_a = {'app': 'hollow-table', 'version': 3, 'saved': '2026-12-01T10:00:00Z', 'library': [], 'advs': [{'id': 'demo', 'name': 'Os Sinos de Sinoeira', 'cur': 0, 'scenes': [cena('versão antiga')]}]}

    arquivo(so_a)
    ok(p.is_visible('[data-action=impOk]') and nomes() == antes, 'mostra a prévia antes de gravar')
    c = p.is_visible('#advdlg [data-action=advClose]')
    if c: p.click('#advdlg [data-action=advClose]')
    p.wait_for_timeout(400)
    ok(nomes() == antes and adv('demo') == a_demo, 'cancelar não muda nada')

    arquivo(so_a); confirma()
    ok(nomes()[:2] == antes and len(nomes()) == 3 and nomes()[2] == 'Os Sinos de Sinoeira (importada)', 'entra como cópia e nada some: ' + str(nomes()))
    ok(adv('demo') == a_demo and docs().get('adv:demo') == nuvem_demo, 'a aventura de mesmo identificador não é tocada, nem na nuvem')
    ok([x['id'] for x in libx()] == ['meu'], 'biblioteca vazia no arquivo não apaga a minha')
    copia = idx()[-1]['id']
    ok(copia != 'demo' and 'adv:' + copia in docs() and any(x['id'] == copia for x in docs()['index']['advs']), 'a cópia sobe para a nuvem')
    ok(E('window.__del') == [], 'nenhum pedido de exclusão: ' + str(E('window.__del')))

    n0 = nomes()
    for ruim, que in [('não é json', 'texto'), ({'advs': []}, 'vazio'), ({'advs': [{'id': 'x', 'name': 'x'}]}, 'sem cenas'), ({'advs': [{'name': 'x', 'scenes': [cena('a', notes='torto')]}]}, 'notas tortas'), (json.dumps(so_a)[:80], 'cortado'), ({'advs': so_a['advs'], 'library': 'x'}, 'biblioteca torta')]:
        arquivo(ruim)
        ok(not p.is_visible('[data-action=impOk]') and nomes() == n0, 'arquivo inválido (%s) não muda nada' % que)
    arquivo({'data': {'notes': [{'title': 'n', 'text': 'antigo'}]}}); confirma()
    ok(nomes()[-1] == 'Backup importado', 'formato antigo ainda entra: ' + str(nomes()))

    # sem espaço no meio da gravação: nada fica pela metade
    n0 = nomes(); chaves = E('Object.keys(localStorage).filter(k=>k.startsWith("ht-adv-")).sort()')
    arquivo({'advs': [{'name': 'um', 'scenes': [cena('1')]}, {'name': 'dois', 'scenes': [cena('2')]}]})
    E("()=>{const s=Storage.prototype.setItem;let k=0;window.__s=s;Storage.prototype.setItem=function(a,v){if(a.startsWith('ht-adv-')&&++k===2)throw new DOMException('cheio','QuotaExceededError');return s.call(this,a,v)}}")
    confirma(); E('()=>{Storage.prototype.setItem=window.__s}')
    ok(nomes() == n0 and E('Object.keys(localStorage).filter(k=>k.startsWith("ht-adv-")).sort()') == chaves, 'sem espaço: nada muda')

    # sem conexão: importa no aparelho e sobe quando voltar; biblioteca soma
    E("()=>localStorage.setItem('t-off','1')")
    arquivo({'advs': [{'name': 'Offline', 'scenes': [cena('o')]}], 'library': [{'id': 'novo', 'type': 'img', 'name': 'Nova', 'path': 'u/novo.jpg'}, {'id': 'meu', 'type': 'img', 'name': 'outra', 'path': 'u/z.jpg'}]}); confirma()
    ok(nomes()[-1] == 'Offline' and [(x['id'], x['name']) for x in libx()] == [('meu', 'Minha'), ('novo', 'Nova')], 'sem conexão importa e soma a biblioteca: ' + str(libx()))
    E("()=>localStorage.removeItem('t-off')"); p.reload(); p.wait_for_timeout(4000)
    nu = [x['name'] for x in docs()['index']['advs']]
    ok('Offline' in nu and all(x in nu for x in antes), 'ao voltar, sobe sem tirar nada: ' + str(nu))
    ok(E('window.__del') == [], 'nenhum pedido de exclusão depois de reconectar')

    # outro aparelho: recebe tudo e não perde nada
    E("()=>0")
    p2 = p.context.new_page(); p2.on('pageerror', lambda e: erros.append(str(e)[:300]))
    p2.goto(base + 'index.html'); p2.wait_for_timeout(1500)
    p2.evaluate("()=>{const i={advs:[{id:'demo',name:'Os Sinos de Sinoeira'},{id:'so-aqui',name:'Só no outro'}],cur:'demo'};localStorage.setItem('hollow-table-index',JSON.stringify(i));localStorage.setItem('ht-adv-so-aqui',JSON.stringify({id:'so-aqui',name:'Só no outro',cur:0,scenes:[{title:'x',notes:[]}]}));const m=JSON.parse(localStorage.getItem('cdm-sbmeta2'));delete m.index;m['adv:so-aqui']={dirty:true};localStorage.setItem('cdm-sbmeta2',JSON.stringify(m))}")
    p2.reload(); p2.wait_for_timeout(4000)
    ok(all(x in nomes(p2) for x in antes + ['Offline', 'Só no outro']), 'segundo aparelho junta tudo: ' + str(nomes(p2)))

    # apagar a cópia não apaga arquivo que a original usa
    p.reload(); p.wait_for_timeout(2500)
    E("()=>{const s={title:'c',notes:[],upImages:[{id:'f1',caption:'foto',path:'u/foto.jpg'}]};localStorage.setItem('ht-adv-demo2',JSON.stringify({id:'demo2',name:'A Cripta de Valdorn',cur:0,scenes:[s]}))}")
    arquivo({'advs': [{'name': 'Com foto', 'scenes': [cena('f', upImages=[{'id': 'f1', 'caption': 'foto', 'path': 'u/foto.jpg'}])]}]}); confirma()
    p.click('[data-action=advOpen]'); p.wait_for_timeout(400)
    i = [a['id'] for a in idx() if a['name'] == 'Com foto'][0]
    E('()=>{window.__del=[]}')
    p.click('[data-action=advDel][data-id="%s"]' % i, timeout=3000); p.click('[data-action=advDelOk]'); p.wait_for_timeout(800)
    ok(not [d for d in E('window.__del') if 'foto.jpg' in d], 'apagar a cópia mantém o arquivo da outra: ' + str(E('window.__del')))
    ok(not erros, 'sem erro de JS: ' + str(erros[:3]))
    p.click('[data-action=advClose]'); arquivo(so_a); p.screenshot(path='/tmp/imp-ipad.png')
    p.set_viewport_size({'width': 390, 'height': 844}); p.wait_for_timeout(500); p.screenshot(path='/tmp/imp-cel.png')
    b.close()

print('backup ok (%d)' % n if not falhas else 'backup FALHOU %d de %d' % (len(falhas), n))
sys.exit(1 if falhas else 0)
