"""Memórias e anotações no aparelho do jogador, contra um Postgres descartável com o SQL candidato.
Uso (root):  python dev/t_lemb_jogador.py <raiz> <MEMORIA-V2-SIMULACAO.sql> <MEMORIA-V2.sql>"""
import sys, os, json, time, uuid, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from ponte import ponte, U, C1
import base64
AQUI = os.path.dirname(os.path.abspath(__file__))
PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGNoYGDAihhGJXAAAGyqMAF2mHIAAAAAAElFTkSuQmCC')
falhas = []; n = 0
def ok(c, t, x=''):
    global n; n += 1
    if not c: falhas.append(t); print('FALHOU', t, '>>', str(x)[:400], flush=True)
SQL = [sys.argv[2], AQUI + '/banco/receita.sql', sys.argv[3]]
with ponte(sys.argv[1], SQL) as P, sync_playwright() as pw:
    b = pw.chromium.launch(); erros = []
    def aparelho(quem='bia', w=390, h=844):
        c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); c.add_init_script(P.init)
        p = c.new_page(); p.on('pageerror', lambda e: erros.append(str(e)[:300])); p.quem = quem; return p
    def abrir(p, aba):
        p.goto(P.base + 'jogar.html?eu=' + p.quem); p.get_by_text('Os Sinos de Sinoeira').first.click()
        p.locator('[data-tab=%s]' % aba).click(); p.wait_for_timeout(700)
    def cfg(p, k, v): p.evaluate("([k,v])=>v?sessionStorage.setItem(k,'1'):sessionStorage.removeItem(k)", [k, v])
    def ciclo(p, t=700): p.evaluate("window.dispatchEvent(new Event('online'))"); p.wait_for_timeout(t)   # o mesmo caminho do ciclo de 15 s
    def sai(p): p.evaluate("document.activeElement&&document.activeElement.blur()"); p.wait_for_timeout(700)
    def alt(acao, it, mud=None, k='notes', quem='bia', **x):
        return P.sql('select public.memoria_alterar(%s,%s,%s,%s,%s,%s,%s' + ''.join(', %s => %%s' % a for a in x) + ')', C1, U[quem], k, acao, it, json.dumps(mud) if mud else None, str(uuid.uuid4()), *x.values(), quem='mestre')[0][0]
    def it(i, k='notes', quem='bia'): d = P.doc(quem, k) or {}; return next((x for x in d.get('notes' if k == 'notes' else 'items', []) if x['id'] == i), None)
    def tipos(i, k='notes'): return [r[0] for r in P.sql('select tipo from public.mem_versoes where item=%s and kind=%s order by n', i, k)]
    def conf(i, k='notes'): return [r[0] for r in P.sql("select retrato from public.mem_versoes where item=%s and kind=%s and tipo='conflito' order by n", i, k)]
    def comeca(*ps, k='notes', itens=None):
        P.zera(); CH = 'notes' if k == 'notes' else 'items'
        P.poe('bia', k, {CH: itens or [{'id': 'a', 'title': 'Bertrão', 'text': 'moleiro', 'at': 1000}, {'id': 'b', 'title': 'Sedra', 'text': 'sabe mais', 'at': 900}]})
        for p in ps: p.goto(P.base + 'icon.svg'); p.evaluate("()=>{sessionStorage.clear();Object.keys(localStorage).filter(k=>/^ht-(mem|notes)-/.test(k)).forEach(k=>localStorage.removeItem(k))}"); abrir(p, 'notas' if k == 'notes' else 'memoria')
    PC = 'players'; cam = lambda i: '%s/%s/mem-%s.jpg' % (C1, U['bia'], i)
    def fotos(*ids):
        for i in ids: P.foto('players', cam(i), PNG + i.encode())
    def copia(i): h = hashlib.sha256(PNG + i.encode()).hexdigest(); nm = '%s/mem-%s.jpg' % (C1, h); P.foto('mesa', nm, PNG + i.encode()); return nm
    mem = lambda i, cap, note='', show=None: {'id': i, 'path': cam(i), 'cap': cap, 'note': note, 'at': 1000, 'show': show}
    A = aparelho(); B = aparelho(w=1180, h=820)

    # ---- notas ----
    comeca(A)
    ok('Estas são as suas anotações. Os outros jogadores não podem vê-las.' in A.inner_text('#pane') and 'Só você vê' not in A.content(), 'frase nova nas notas')
    ok(A.input_value('#nx') == 'moleiro' and A.inner_text('#sv') == 'Salvo na nuvem', 'abre as notas', A.inner_text('#sv'))
    alt('editar', 'a', {'text': 'padeiro'}); ciclo(A)
    ok(A.input_value('#nx') == 'padeiro', 'a alteração aparece sozinha, sem reabrir', A.input_value('#nx'))
    ok('versão' not in A.inner_text('#pane') and A.locator('.nitem').count() == 2, 'sem "outra versão"')
    A.fill('#nx', 'padeiro, e devia'); A.wait_for_timeout(1500)
    ok(it('a')['text'] == 'padeiro, e devia' and tipos('a') == ['original', 'editada'], 'escrever por cima do que viu vale', (it('a'), tipos('a')))

    comeca(A); A.focus('#nx'); alt('editar', 'a', {'text': 'ninguém'}); ciclo(A)
    ok(A.input_value('#nx') == 'moleiro', 'não troca o texto debaixo do dedo')
    A.fill('#nx', 'moleiro rico'); A.wait_for_timeout(1500)
    ok(A.input_value('#nx') == 'moleiro rico' and it('a')['text'] == 'ninguém' and A.inner_text('#sv') != 'Salvo na nuvem', 'com o campo aberto, não diz que salvou', A.inner_text('#sv'))
    sai(A)
    ok(A.input_value('#nx') == 'ninguém' and it('a')['text'] == 'ninguém' and [c['text'] for c in conf('a')] == ['moleiro rico'], 'ao sair: fica a do Mestre e o texto do jogador vai para o histórico', (A.input_value('#nx'), conf('a')))
    ok(A.locator('.nitem').count() == 2 and A.inner_text('#sv') == 'Salvo na nuvem', 'sem cópia nem aviso', A.inner_text('#pane'))

    comeca(A); cfg(A, 't-off', 1); A.fill('#nt', 'Bertrão, o velho'); A.wait_for_timeout(1300)
    ok('Sem conexão' in A.inner_text('#sv'), 'sem rede, não diz que salvou', A.inner_text('#sv'))
    alt('editar', 'a', {'text': 'ninguém'}); abrir(A, 'notas'); ok(A.input_value('#nt') == 'Bertrão, o velho', 'a edição sobrevive a reabrir')
    cfg(A, 't-off', 0); ciclo(A); ciclo(A)
    ok(it('a')['title'] == 'Bertrão, o velho' and it('a')['text'] == 'ninguém' and not conf('a'), 'campos diferentes: valem os dois', it('a'))

    comeca(A); cfg(A, 't-off', 1); A.click('[data-a=ndel]'); A.click('[data-a=ndel]'); A.wait_for_timeout(1200); alt('editar', 'a', {'text': 'ninguém'}); abrir(A, 'notas')
    ok(A.locator('.nitem').count() == 1, 'excluída sem rede não volta ao reabrir')
    cfg(A, 't-off', 0); ciclo(A); ciclo(A)
    ok(it('a') and it('a')['text'] == 'ninguém' and A.locator('.nitem').count() == 2 and A.inner_text('#sv') == 'Salvo na nuvem', 'alterada depois da exclusão: fica a do Mestre, sem aviso', (it('a'), A.inner_text('#pane')))

    comeca(A); alt('editar', 'a', {'text': 'ninguém'}); ciclo(A); A.click('[data-a=ndel]'); A.click('[data-a=ndel]'); A.wait_for_timeout(1500)
    ok(it('a') is None and tipos('a')[-1] == 'apagada_jogador', 'quem viu a alterada consegue apagar', tipos('a'))

    comeca(A); cfg(A, 't-off', 1); A.fill('#nx', 'escrevi offline'); A.wait_for_timeout(1200); alt('apagar', 'a'); cfg(A, 't-off', 0); sai(A); ciclo(A)
    ok(it('a') is None and A.locator('.nitem').count() == 1 and [c['text'] for c in conf('a')] == ['escrevi offline'], 'apagada pelo Mestre some; o texto offline fica no histórico', (it('a'), conf('a')))

    comeca(A); alt('editar', 'b', {'text': 'x'}); cfg(A, 't-perde', 1); A.fill('#nx', 'resposta perdida'); A.wait_for_timeout(1500)
    ok(it('a')['text'] == 'resposta perdida' and A.inner_text('#sv') != 'Salvo na nuvem', 'resposta perdida não vira "salvo"', A.inner_text('#sv'))
    cfg(A, 't-perde', 0); ciclo(A); ciclo(A); ok(it('a')['text'] == 'resposta perdida' and len(P.doc('bia', 'notes')['notes']) == 2 and A.inner_text('#sv') == 'Salvo na nuvem', 'reenvio não duplica')
    comeca(A); alt('editar', 'b', {'text': 'x'}); P.sql('alter function private.mem_lista(jsonb,text) rename to quebrada'); A.fill('#nx', 'durante a falha'); A.wait_for_timeout(1500); s1 = A.inner_text('#sv')
    P.sql('alter function private.quebrada(jsonb,text) rename to mem_lista'); ciclo(A); ciclo(A)
    ok(s1 != 'Salvo na nuvem' and it('a')['text'] == 'durante a falha', 'proteção quebrada: nada se perde e vai depois', (s1, it('a')))

    # dois aparelhos da mesma pessoa
    comeca(A, B); alt('editar', 'a', {'text': 'ninguém'}); ciclo(A); cfg(B, 't-off', 1); B.fill('#nt', 'Título do PC'); B.wait_for_timeout(1200)
    A.fill('#nx', 'ninguém mesmo'); A.wait_for_timeout(1500); cfg(B, 't-off', 0); sai(B); ciclo(B); ciclo(A); sai(A)
    ok(it('a')['title'] == 'Título do PC' and it('a')['text'] == 'ninguém mesmo', 'dois aparelhos: um viu a alterada, o outro não', it('a'))
    ok(A.input_value('#nx') == B.input_value('#nx') == 'ninguém mesmo' and not conf('a'), 'os dois terminam iguais', (A.input_value('#nx'), B.input_value('#nx'), conf('a')))
    comeca(A, B); cfg(B, 't-off', 1); B.fill('#nx', 'do PC'); B.wait_for_timeout(1200); A.fill('#nx', 'do celular'); A.wait_for_timeout(1400); cfg(B, 't-off', 0); sai(B); ciclo(B)
    ts = sorted(x['text'] for x in P.doc('bia', 'notes')['notes']); ok(ts == ['do PC\ndo celular', 'sabe mais'], 'os dois textos ficam na mesma nota, sem criar outra', ts)   # mudou de propósito: antes virava uma nota "(outra versão)"
    comeca(A, B); A.click('[data-a=nnew]'); A.fill('#nt', 'N1'); B.click('[data-a=nnew]'); B.fill('#nt', 'N2'); A.wait_for_timeout(1800); sai(A); ciclo(A); ciclo(B)
    ok(sorted(x['title'] for x in P.doc('bia', 'notes')['notes']) == ['Bertrão', 'N1', 'N2', 'Sedra'], 'criar nos dois ao mesmo tempo', P.doc('bia', 'notes'))

    # pendência deixada pela versão no ar
    comeca(A); k = 'ht-notes-%s-%s' % (C1, U['bia']); base = P.doc('bia', 'notes'); loc = json.loads(json.dumps(base)); loc['notes'][0]['text'] = 'da versão antiga'; loc['notes'].pop(1)
    A.goto(P.base + 'icon.svg'); A.evaluate("([k,l,b])=>{localStorage.setItem(k,JSON.stringify(l));localStorage.setItem(k+':pend',JSON.stringify({base:b}))}", [k, loc, base]); abrir(A, 'notas'); ciclo(A)
    ok([x['text'] for x in P.doc('bia', 'notes')['notes']] == ['da versão antiga'], 'aproveita o que a versão anterior deixou pendente', P.doc('bia', 'notes'))

    # ---- sinal ----
    comeca(A, B); [x.evaluate("()=>{window.__t=0;new MutationObserver(l=>l.forEach(m=>{if(m.target.classList.contains('trem'))window.__t++})).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']})}") for x in (A, B)]
    alt('editar', 'a', {'text': 'olhe atrás'}, sinal=True); ciclo(A, 100); ciclo(B, 1500); A.wait_for_timeout(900); ciclo(A); ciclo(B)
    t = [x.evaluate('window.__t') for x in (A, B)]; ok(sum(t) == 1, 'o tremor acontece uma vez, em um aparelho só', t)
    ok('sinal' not in it('a'), 'o sinal some da nuvem'); abrir(A, 'notas'); A.wait_for_timeout(500); ok(A.locator('.trem').count() == 0, 'não treme de novo ao reabrir')
    alt('editar', 'a', {'text': 'quieto'}); ciclo(A); ok(A.input_value('#nx') == 'quieto' and A.locator('.trem').count() == 0, 'em silêncio não treme')

    # ---- memória ----
    fotos_ini = lambda: fotos('m1', 'm2')
    def comeca_mem(*ps, itens=None):
        P.zera(); fotos('m1', 'm2'); d = itens or [mem('m1', 'O moinho', 'roda parada'), mem('m2', 'A vela', '')]; P.poe('bia', 'memory', {'items': d})
        for p in ps: p.goto(P.base + 'icon.svg'); p.evaluate("()=>{sessionStorage.clear();Object.keys(localStorage).filter(k=>/^ht-(mem|notes)-/.test(k)).forEach(k=>localStorage.removeItem(k))}"); abrir(p, 'memoria')
    M = lambda acao, i, mud=None, **x: alt(acao, i, mud, k='memory', **dict({'copia': copia(i)} if i in ('m1', 'm2') else {}, **x))
    tit = lambda p: p.eval_on_selector_all('.mem-grid button.mem-c .mem-t', 'l=>l.map(e=>e.textContent)')
    comeca_mem(A); ok('Estas são as suas memórias. Os outros jogadores não podem vê-las.' in A.inner_text('#pane'), 'frase nova na memória')
    M('editar', 'm1', {'cap': 'O poço'}); ciclo(A); ok(tit(A) == ['O poço', 'A vela'], 'memória alterada aparece sozinha', tit(A))
    A.click('.mem-c[data-id=m1]'); M('editar', 'm1', {'note': 'nunca houve moinho'}); ciclo(A)
    ok(A.input_value('#mnote') == 'roda parada', 'lembrança aberta não muda na frente do jogador')
    A.click('#dlg [data-m=close]'); A.wait_for_timeout(700); A.click('.mem-c[data-id=m1]'); ok(A.input_value('#mnote') == 'nunca houve moinho', 'muda depois de fechar', A.input_value('#mnote'))
    A.fill('#mnote', 'nunca houve moinho?'); A.wait_for_timeout(1500); ok(it('m1', 'memory')['note'] == 'nunca houve moinho?' and not conf('m1', 'memory'), 'jogador escreve por cima do que viu', it('m1', 'memory'))

    comeca_mem(A); cfg(A, 't-off', 1); A.click('.mem-c[data-id=m1]'); A.fill('#mnote', 'escrevi offline'); A.click('#dlg [data-m=close]'); A.wait_for_timeout(1000); M('editar', 'm1', {'note': 'vazio'}); cfg(A, 't-off', 0); ciclo(A); ciclo(A)
    d = it('m1', 'memory'); ok(d['note'] == 'vazio' and 'escrevi offline' not in json.dumps(P.doc('bia')) and [c['note'] for c in conf('m1', 'memory')] == ['escrevi offline'], 'os dois textos nunca aparecem juntos', d)
    comeca_mem(A); cfg(A, 't-off', 1); A.click('.mem-c[data-id=m1]'); A.click('[data-m=del]'); A.click('[data-m=del]'); A.wait_for_timeout(900); M('editar', 'm1', {'cap': 'Voltei'}); cfg(A, 't-off', 0); ciclo(A); ciclo(A)
    ok(tit(A) == ['Voltei', 'A vela'] and ('players', cam('m1')) in P.arq, 'apagou sem rede e o Mestre mexeu depois: fica, com a foto', tit(A))
    comeca_mem(A); A.click('.mem-c[data-id=m1]'); A.click('[data-m=del]'); A.click('[data-m=del]'); A.wait_for_timeout(1200)
    ok(it('m1', 'memory') is None and ('players', cam('m1')) not in P.arq and ('players', cam('m2')) in P.arq, 'sem intervenção, apagar leva a foto junto')
    comeca_mem(A); M('editar', 'm2', {'cap': 'Vela preta'}); ciclo(A); A.click('.mem-c[data-id=m2]'); A.click('[data-m=del]'); A.click('[data-m=del]'); A.wait_for_timeout(1200)
    ok(it('m2', 'memory') is None and ('players', cam('m2')) in P.arq, 'com intervenção, a foto fica guardada'); ok(P.sql("select count(*) from storage.objects where bucket_id='mesa'")[0][0] == 1, 'a cópia do Mestre continua')
    comeca_mem(A); cfg(A, 't-falha', 1); A.click('.mem-c[data-id=m1]'); A.click('[data-m=del]'); A.click('[data-m=del]'); A.wait_for_timeout(1000)
    ok(it('m1', 'memory') and ('players', cam('m1')) in P.arq and 'Falta enviar' in A.inner_text('#memsv'), 'falha ao apagar: a foto não sai antes da lista')
    comeca_mem(A, B); M('editar', 'm2', {'cap': 'x'}); cfg(A, 't-off', 1); A.click('.mem-c[data-id=m1]'); A.fill('#mnote', 'no celular'); A.click('#dlg [data-m=close]'); A.wait_for_timeout(900); ciclo(B)
    M('apagar', 'm1'); cfg(A, 't-off', 0); ciclo(A); ciclo(A); ok(tit(A) == ['x'] and [c['note'] for c in conf('m1', 'memory')] == ['no celular'], 'editada offline e apagada pelo Mestre: some e o texto fica guardado', (tit(A), conf('m1', 'memory')))

    # imagem mostrada que o Mestre apagou da memória não volta pela lista "Mostradas"
    SHOW = "([c,s])=>{const k='falso-db-v6',d=JSON.parse(localStorage.getItem(k));d.shows=[{id:s,campaign_id:c,path:c+'/s.png',caption:'Retrato de Bertrão',live:false,shown_at:new Date().toISOString()},{id:'s2',campaign_id:c,path:c+'/s.png',caption:'A ponte',live:false,shown_at:new Date().toISOString()}];localStorage.setItem(k,JSON.stringify(d))}"
    sid = str(uuid.uuid4()); comeca_mem(A, itens=[mem('m1', 'Bertrão', '', sid)]); A.evaluate(SHOW, [C1, sid]); M('apagar', 'm1'); abrir(A, 'memoria'); A.wait_for_timeout(500)
    tx = A.inner_text('#pane'); ok('Bertrão' not in tx and 'A ponte' in tx, 'a imagem apagada não aparece em "Mostradas"', tx)

    # outro jogador não recebe nada do que é da Bia
    C = aparelho('caio'); abrir(C, 'notas'); ok('Bertrão' not in C.inner_text('#pane'), 'outro jogador não vê')
    vaz = [x for x in P.log if x[0] != 'mestre' and ('mem_versoes' in x[2] or 'memoria_alterar' in x[2])]; ok(not vaz, 'o app do jogador nunca pede o histórico', vaz[:2])
    ok(not erros, 'sem erro de JS', erros[:3]); b.close()
print('lembranças do jogador ok (%d)' % n if not falhas else 'lembranças do jogador FALHOU %d de %d' % (len(falhas), n)); sys.exit(bool(falhas))
