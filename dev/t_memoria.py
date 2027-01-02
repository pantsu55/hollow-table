"""Memória do jogador quando o salvamento falha, com o banco falso: python3 dev/t_memoria.py <raiz>"""
import sys, os, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from local import servidor

AQUI = os.path.dirname(os.path.abspath(__file__))
FALSO = open(AQUI + '/falso-dados.js').read() + open(AQUI + '/falso.js').read()
# chave de falha: com localStorage['t-falha']='1', gravar em pdocs devolve 503 (o resto funciona)
# 't-lento' demora a gravação; 't-perde' grava mas devolve 503 (a resposta se perdeu)
FALHA = """(() => { const f = window.fetch; window.fetch = async (r, o) => {
  if (o && /^(POST|PATCH)$/.test(o.method) && String(r).includes('/rest/v1/pdocs')) {
    const no = () => new Response('{}', { status: 503 });
    if (localStorage.getItem('t-falha')) return no();
    if (localStorage.getItem('t-lento')) await new Promise(ok => setTimeout(ok, 2500));
    if (localStorage.getItem('t-perde')) { await f(r, o); return no(); }
  }
  return f(r, o); }; })();"""
PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGNoYGDAihhGJXAAAGyqMAF2mHIAAAAAAElFTkSuQmCC')
falhas = []; n = 0


def ok(c, t):
    global n; n += 1
    if not c: falhas.append(t); print('FALHOU', t)


with servidor(sys.argv[1]) as base, sync_playwright() as pw:
    b = pw.chromium.launch()
    c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); c.add_init_script(FALSO + FALHA)
    erros = []
    p = c.new_page(); p.on('pageerror', lambda e: erros.append(str(e)[:300]))

    def abrir():
        p.goto(base + 'jogar.html'); p.wait_for_timeout(1200)
        p.get_by_text('Os Sinos de Sinoeira').first.click(); p.wait_for_timeout(700)
        p.locator('[data-tab=memoria]:visible, [data-id=memoria]:visible, button:has-text("Memória"):visible').first.click(); p.wait_for_timeout(900)

    nuvem = lambda: p.evaluate("()=>{const d=JSON.parse(localStorage.getItem('falso-db-v6'));const r=d.pdocs.find(x=>x.kind==='memory');return r?r.data.items:[]}")
    falha = lambda v: p.evaluate("v=>v?localStorage.setItem('t-falha','1'):localStorage.removeItem('t-falha')", v)
    status = lambda: p.inner_text('#memsv')
    titulos = lambda: p.eval_on_selector_all('.mem-grid button.mem-c .mem-t', 'l=>l.map(e=>e.textContent)')
    voltar = lambda: (p.evaluate("()=>window.dispatchEvent(new Event('online'))"), p.wait_for_timeout(1200))

    def enviar(nome):
        p.set_input_files('#memfile', files=[{'name': nome + '.png', 'mimeType': 'image/png', 'buffer': PNG}]); p.wait_for_timeout(1500)

    abrir(); enviar('primeira')
    ok(status() == 'Salvo na nuvem' and len(nuvem()) == 1, 'salvamento normal')

    falha(True); enviar('segunda')
    ok(status() != 'Salvo na nuvem', 'não diz salvo quando o registro falha: ' + status())
    ok('segunda' in titulos(), 'a imagem continua na tela')
    abrir()
    ok('segunda' in titulos(), 'a imagem continua depois de fechar e abrir')
    falha(False); voltar(); voltar()
    ok([x['cap'] for x in nuvem()] == ['segunda', 'primeira'], 'reenvia uma vez só: ' + str([x['cap'] for x in nuvem()]))

    # anotação escrita sem conexão; outro aparelho guarda mais um item no meio
    falha(True); p.locator('.mem-grid button.mem-c').nth(0).click(); p.fill('#mnote', 'o moinho range'); p.wait_for_timeout(1500)
    p.evaluate("()=>{const d=JSON.parse(localStorage.getItem('falso-db-v6'));const r=d.pdocs.find(x=>x.kind==='memory');r.data.items.push({id:'outro',path:'x/y.jpg',cap:'do outro aparelho',note:'',at:1,show:null});localStorage.setItem('falso-db-v6',JSON.stringify(d))}")
    abrir(); falha(False); voltar(); abrir()
    ns = {x['cap']: x.get('note') for x in nuvem()}
    ok(ns.get('segunda') == 'o moinho range', 'a anotação chega à nuvem: ' + str(ns))
    ok('do outro aparelho' in ns and 'do outro aparelho' in titulos(), 'não apaga o que veio do outro aparelho')

    # apagar sem conexão: o arquivo só some depois que a lista for salva
    p.evaluate("()=>{window.__del=0}")
    falha(True); p.locator('.mem-grid button.mem-c:has-text("primeira")').click(); p.click('[data-m=del]'); p.click('[data-m=del]'); p.wait_for_timeout(1200)
    ok('primeira' not in titulos() and 'primeira' in [x['cap'] for x in nuvem()], 'apagado na tela, ainda na nuvem')
    abrir()
    ok('primeira' not in titulos(), 'não volta ao abrir de novo')
    falha(False); voltar()
    ok('primeira' not in [x['cap'] for x in nuvem()], 'a exclusão chega à nuvem: ' + str([x['cap'] for x in nuvem()]))

    # dois aparelhos mexendo no mesmo item: junta campo a campo
    chave = lambda k, v: p.evaluate("([k,v])=>v?localStorage.setItem(k,'1'):localStorage.removeItem(k)", [k, v])
    MUDA = "([c,v])=>{const d=JSON.parse(localStorage.getItem('falso-db-v6'));const r=d.pdocs.find(x=>x.kind==='memory');r.data.items.find(x=>x.id==='dois')[c]=v;localStorage.setItem('falso-db-v6',JSON.stringify(d))}"
    pc = lambda campo, v: p.evaluate(MUDA, [campo, v])
    item = lambda: [x for x in nuvem() if x['id'] == 'dois']

    def comeca():
        for k in ['t-falha', 't-lento', 't-perde']: chave(k, False)
        p.evaluate("()=>{Object.keys(localStorage).filter(k=>k.startsWith('ht-mem-')).forEach(k=>localStorage.removeItem(k));const d=JSON.parse(localStorage.getItem('falso-db-v6'));const r=d.pdocs.find(x=>x.kind==='memory');r.data.items=[{id:'dois',path:'x/y.jpg',cap:'titulo',note:'nota',at:1,show:null}];localStorage.setItem('falso-db-v6',JSON.stringify(d))}")
        abrir(); p.locator('.mem-grid button.mem-c').first.click(); p.wait_for_timeout(300)

    def escreve(sel, v):
        p.fill(sel, v); p.wait_for_timeout(1300)

    def confere(nome, cap, note):
        falha(False); voltar(); voltar(); abrir()
        i = item()
        ok(len(i) == 1 and i[0]['cap'] == cap and i[0]['note'] == note, nome + ': ' + str([(x['cap'], x['note']) for x in i]))

    comeca(); falha(True); escreve('#mnote', 'do celular'); pc('cap', 'do PC'); confere('anotação aqui, título lá', 'do PC', 'do celular')
    comeca(); falha(True); escreve('#mcap', 'do celular'); pc('note', 'do PC'); confere('título aqui, anotação lá', 'do celular', 'do PC')
    comeca(); falha(True); escreve('#mcap', 'do celular'); pc('note', ''); confere('anotação apagada lá', 'do celular', '')
    comeca(); falha(True); escreve('#mnote', 'A'); pc('note', 'B'); voltar(); confere('os dois na anotação', 'titulo', 'A\nB')
    comeca(); falha(True); escreve('#mcap', 'A'); pc('cap', 'B'); voltar(); confere('os dois no título', 'A', 'nota\nOutro título: B')
    comeca(); chave('t-lento', True); escreve('#mnote', 'texto comprido'); p.fill('#mnote', 'texto'); p.wait_for_timeout(7000); chave('t-lento', False); confere('apagar durante o envio', 'titulo', 'texto')
    comeca(); chave('t-perde', True); escreve('#mnote', 'primeiro'); chave('t-perde', False); escreve('#mnote', 'segundo'); confere('resposta perdida', 'titulo', 'segundo')
    # com a caixa aberta, o que veio do outro aparelho aparece nela e não é apagado pela tecla seguinte
    comeca(); pc('note', 'do PC'); escreve('#mcap', 'novo'); ok(p.input_value('#mnote') == 'do PC', 'caixa aberta mostra o que chegou: ' + p.input_value('#mnote'))
    p.fill('#mnote', p.input_value('#mnote') + ' e mais'); p.wait_for_timeout(1300); confere('escrever depois de juntar', 'novo', 'do PC e mais')
    ok(not erros, 'sem erro de JS: ' + str(erros[:3]))
    b.close()

print('memória ok (%d)' % n if not falhas else 'memória FALHOU %d de %d' % (len(falhas), n))
sys.exit(1 if falhas else 0)
