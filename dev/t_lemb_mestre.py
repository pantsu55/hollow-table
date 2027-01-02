"""Telas do Mestre para memórias e anotações, contra um Postgres descartável com o SQL candidato.
Uso (root):  python dev/t_lemb_mestre.py <raiz> <MEMORIA-V2-SIMULACAO.sql> <MEMORIA-V2.sql> [parte: telas|backup|mesa]"""
import sys, os, json, uuid, hashlib, zipfile, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from ponte import ponte, U, C1
AQUI = os.path.dirname(os.path.abspath(__file__)); PARTE = sys.argv[4] if len(sys.argv) > 4 else ''
PNG = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGNoYGDAihhGJXAAAGyqMAF2mHIAAAAAAElFTkSuQmCC')
falhas = []; n = 0
def ok(c, t, x=''):
    global n; n += 1
    if not c: falhas.append(t); print('FALHOU', t, '>>', str(x)[:500], flush=True)
with ponte(sys.argv[1], [sys.argv[2], AQUI + '/banco/receita.sql', sys.argv[3]]) as P, sync_playwright() as pw:
    b = pw.chromium.launch(); erros = []
    c = b.new_context(viewport={'width': 1180, 'height': 820}, service_workers='block', accept_downloads=True); c.add_init_script(P.init)
    p = c.new_page(); p.set_default_timeout(8000); p.on('pageerror', lambda e: erros.append(str(e)[:300]))
    cam = lambda i, q='bia': '%s/%s/mem-%s.jpg' % (C1, U[q], i)
    mem = lambda i, cap, note='', show=None: {'id': i, 'path': cam(i), 'cap': cap, 'note': note, 'at': 1000, 'show': show}
    nota = lambda i, t, x: {'id': i, 'title': t, 'text': x, 'at': 1000}
    def semeia():
        P.zera(); [P.foto('players', cam(i), PNG + i.encode()) for i in ('m1', 'm2')]
        P.poe('bia', 'memory', {'items': [mem('m1', 'O moinho', 'roda parada'), mem('m2', 'A vela')]}); P.poe('bia', 'notes', {'notes': [nota('a', 'Bertrão', 'moleiro'), nota('b', 'Sedra', 'sabe mais')]})
        P.poe('caio', 'notes', {'notes': [nota('c', 'Dívidas', 'dois punhados')]})
    def it(i, k='notes', q='bia'): d = P.doc(q, k) or {}; return next((x for x in d.get('notes' if k == 'notes' else 'items', []) if x['id'] == i), None)
    def tipos(i, k='notes'): return [r[0] for r in P.sql('select tipo from public.mem_versoes where item=%s and kind=%s order by n', i, k)]
    def joga(i, k='notes', **m):   # o jogador muda, como o app novo
        d = P.doc('bia', k); x = next(y for y in d['notes' if k == 'notes' else 'items'] if y['id'] == i); x.update(m); P.poe('bia', k, d)
    def tira(i, k='notes'): d = P.doc('bia', k); ch = 'notes' if k == 'notes' else 'items'; x = next(y for y in d[ch] if y['id'] == i); d[ch] = [y for y in d[ch] if y['id'] != i]; d['ex'] = {i: x.get('v', 0)}; P.poe('bia', k, d)
    L = lambda a, v=None: p.locator('#lemb [data-l=%s]' % a + ('[data-v="%s"]' % v if v is not None else '')).first
    tx = lambda: p.inner_text('#lemb'); cfg = lambda k, v: p.evaluate("([k,v])=>v?sessionStorage.setItem(k,String(v)):sessionStorage.removeItem(k)", [k, v])
    esp = lambda t=500: p.wait_for_timeout(t)
    def abrir(k='notes'):
        if p.locator('#lemb:visible').count(): p.evaluate("()=>document.querySelector('#lemb [data-l=fecha]').click()"); d = p.locator('#lemb [data-l=descarta]'); d.count() and d.click()
        p.locator('.pb-acts [data-action=lembOpen]').click(); esp(); p.select_option('#lm-uid', U['bia']); esp(400)
        if k == 'notes': L('kind', 'notes').click(); esp(400)
    semeia(); p.goto(P.base + 'index.html'); p.wait_for_selector('.pb-acts [data-action=lembOpen]', timeout=15000)

    if PARTE in ('', 'telas'):
        abrir('memory'); ok('O moinho' in tx() and 'A vela' in tx() and p.locator('#lemb .lm-i img[src]').count() == 2, 'lê as memórias com as fotos', tx())
        L('kind', 'notes').click(); esp(); ok('moleiro' in tx(), 'lê as anotações'); p.select_option('#lm-uid', U['caio']); esp(); ok('dois punhados' in tx() and 'moleiro' not in tx(), 'troca de jogador'); antes = P.sql('select count(*) from public.mem_versoes')[0][0]; ok(antes == 0, 'só ler não grava nada')
        # alterar
        abrir(); L('abre', 'a').click(); p.fill('#lm-b', 'padeiro'); L('salva').click()
        ok('Dar um sinal' in tx() and it('a')['text'] == 'moleiro', 'pergunta do sinal antes de mudar'); ok('primary' in L('faz').get_attribute('class') and 'silêncio' in L('faz').inner_text(), 'silêncio é o padrão')
        L('faz').click(); esp(900); ok(it('a')['text'] == 'padeiro' and 'sinal' not in it('a') and 'Alterada' in tx() and 'alterada' in tx(), 'altera em silêncio', tx())
        L('abre', 'a').click(); p.fill('#lm-a', 'Bertram'); L('salva').click(); L('fazsinal').click(); esp(900); ok(it('a')['title'] == 'Bertram' and it('a').get('sinal') == 3, 'altera com sinal', it('a'))
        L('abre', 'a').click(); p.fill('#lm-a', 'x'); L('salva').click(); ok('primary' in L('faz').get_attribute('class'), 'a pergunta volta toda vez'); L('naofaz').click(); L('fecha').click(); ok('Descartar' in tx(), 'não perde o texto ao fechar sem querer'); L('fica').click(); ok(p.input_value('#lm-a') == 'x', 'continua onde estava')
        # jogador mexe no meio
        joga('a', text='padeiro e ladrão'); L('salva').click(); L('faz').click(); esp(900)
        ok('acabou de mexer' in tx() and it('a')['title'] == 'Bertram' and p.input_value('#lm-a') == 'x' and p.input_value('#lm-b') == 'padeiro e ladrão', 'mudou no meio: nada é gravado e o rascunho fica', tx())
        L('salva').click(); L('faz').click(); esp(900); ok(it('a')['title'] == 'x' and it('a')['text'] == 'padeiro e ladrão', 'salvar de novo respeita o que o jogador escreveu', it('a'))
        # criar
        L('novo').click(); p.fill('#lm-a', 'Ele existe'); p.fill('#lm-b', 'não esqueça'); cfg('t-perde', 1); L('salva').click(); L('faz').click(); esp(900)
        ok('Não tive resposta' in tx(), 'resposta perdida não vira sucesso', tx()); cfg('t-perde', 0); L('faz').click(); esp(900)
        ok(sum(x['title'] == 'Ele existe' for x in P.doc('bia', 'notes')['notes']) == 1 and 'Criada' in tx(), 'tentar de novo não duplica', P.doc('bia', 'notes'))
        L('novo').click(); p.fill('#lm-a', 'Uma só'); cfg('t-perde', 1); L('salva').click(); L('faz').click(); esp(800); cfg('t-perde', 0); L('naofaz').click(); L('salva').click(); L('faz').click(); esp(900); ok(sum(x['title'] == 'Uma só' for x in P.doc('bia', 'notes')['notes']) == 1, 'voltar e criar de novo também não duplica')
        L('novo').click(); p.fill('#lm-a', 'Antiga'); p.fill('#lm-at', '1970-01-01T00:00'); L('salva').click(); L('faz').click(); esp(900); ok(P.doc('bia', 'notes')['notes'][-1]['title'] == 'Antiga', 'data antiga vai para o fim da lista')
        # apagar e devolver
        L('abre', 'b').click(); L('apaga').click(); ok('tremer' not in tx() and 'em silêncio' in tx() and it('b'), 'apagar pede confirmação e não oferece sinal'); L('faz').click(); esp(900)
        ok(it('b') is None and 'apagada por você' in tx(), 'apagada, e listada só para o Mestre', tx())
        L('hist', 'b').click(); ok('Só você vê' in tx() and 'Como estava antes' in tx(), 'histórico da apagada'); L('compara').click(); esp(600); ok('Não está no celular' in tx() and 'Como vai ficar' in tx(), 'compara com o que há no celular', tx()); L('devolve').click(); L('faz').click(); esp(900); ok(it('b') and it('b')['text'] == 'sabe mais', 'devolvida', it('b'))
        # devolver preservando acréscimo
        P.sql('select public.memoria_alterar(%s,%s,%s,%s,%s,%s,%s)', C1, U['bia'], 'notes', 'editar', 'b', '{"text":"cale-se"}', str(uuid.uuid4()), quem='mestre'); joga('b', text='cale-se\nfui à torre'); L('recarrega').click(); esp()
        L('abre', 'b').click(); L('hist').click(); p.locator('#lemb .lm-h > li').last.locator('[data-l=compara]').click(); esp(600)
        ok('fui à torre' in p.inner_text('.lm-box.vai') and 'sabe mais' in p.inner_text('.lm-box.vai') and 'foi mantido' in tx(), 'o acréscimo do jogador fica', p.inner_text('.lm-box.vai'))
        L('devolve').click(); L('faz').click(); esp(900); ok(it('b')['text'] == 'sabe mais\nfui à torre', 'e é gravado assim', it('b'))
        # conflito
        P.sql('select public.memoria_alterar(%s,%s,%s,%s,%s,%s,%s)', C1, U['bia'], 'notes', 'editar', 'b', '{"text":"cale-se"}', str(uuid.uuid4()), quem='mestre'); joga('b', text='reescrevi tudo', title='Sedra!'); L('recarrega').click(); esp()
        L('abre', 'b').click(); L('hist').click(); p.locator('#lemb .lm-h > li').last.locator('[data-l=compara]').click(); esp(600)
        ok(L('devolve').count() == 0 and 'Escolha acima' in tx(), 'conflito: não devolve sem decisão', tx()); p.locator('input[data-d=text][value=versao]').check(); esp(700)
        ok('sabe mais' in p.inner_text('.lm-box.vai') and 'Sedra!' in p.inner_text('.lm-box.vai'), 'mostra como vai ficar depois da decisão', p.inner_text('.lm-box.vai'))
        joga('b', text='reescrevi outra vez'); L('devolve').click(); L('faz').click(); esp(1200); ok('confira de novo' in tx() and it('b')['text'] == 'reescrevi outra vez', 'decisão antiga não vale para o que mudou', tx())
        p.locator('input[data-d=text][value=versao]').check(); esp(700); L('devolve').click(); L('faz').click(); esp(900); ok(it('b')['text'] == 'sabe mais' and it('b')['title'] == 'Sedra!', 'decidido de novo, devolve', it('b'))
        # jogador apagou
        tira('b'); L('recarrega').click(); esp(); ok('apagada pelo jogador' in tx(), 'mostra o que o jogador apagou'); L('hist', 'b').click(); p.locator('#lemb .lm-h > li').last.locator('[data-l=compara]').click(); esp(600); ok('apagou' in tx() and L('devolve').count() == 0, 'devolver o que ele apagou exige decisão', tx())
        p.locator('input[data-d=item][value=atual]').check(); esp(600); ok(L('devolve').count() == 0 and it('b') is None, 'deixar apagada não muda nada'); p.locator('input[data-d=item][value=versao]').check(); esp(600); L('devolve').click(); L('faz').click(); esp(900); ok(it('b'), 'trazida de volta')
        # fotos
        abrir('memory'); L('abre', 'm1').click(); p.fill('#lm-a', 'O poço'); L('salva').click(); L('faz').click(); esp(1000)
        cp = P.sql("select copia from public.mem_versoes where item='m1' and tipo='original'")[0][0]; ok(cp and P.arq[('mesa', cp)][0] == P.arq[('players', cam('m1'))][0], 'cópia da foto guardada antes', cp)
        L('abre', 'm1').click(); p.set_input_files('#lm-file', files=[{'name': 'x.png', 'mimeType': 'image/png', 'buffer': PNG}]); esp(400); L('salva').click(); L('faz').click(); esp(1200); ok(it('m1', 'memory')['path'] != cam('m1') and ('players', cam('m1')) in P.arq, 'troca a imagem e mantém a antiga', it('m1', 'memory'))
        P.sql("delete from storage.objects where name=%s", cam('m1')); P.arq.pop(('players', cam('m1')))
        L('abre', 'm1').click(); L('hist').click(); esp(500); p.locator('#lemb .lm-h > li').last.locator('[data-l=compara]').click(); esp(700); L('devolve').click(); L('faz').click(); esp(1200)
        x = it('m1', 'memory'); ok(x['cap'] == 'O moinho' and P.arq[('players', x['path'])][0] == PNG + b'm1', 'a foto original volta pela cópia', x)
        L('abre', 'm2').click(); p.fill('#lm-a', 'y'); cfg('t-falha', 1); L('salva').click(); L('faz').click(); esp(800); ok('Não tive resposta' in tx() and it('m2', 'memory')['cap'] == 'A vela', 'sem conseguir guardar a cópia, nada muda', tx()); cfg('t-falha', 0); L('faz').click(); esp(1000); ok(it('m2', 'memory')['cap'] == 'y', 'depois vai')
        L('novo').click(); p.fill('#lm-a', 'Plantada'); L('salva').click(); ok('Escolha uma imagem' in tx(), 'memória nova pede imagem'); p.set_input_files('#lm-file', files=[{'name': 'x.png', 'mimeType': 'image/png', 'buffer': PNG}]); esp(400); L('salva').click(); L('faz').click(); esp(1200); ok(P.doc('bia')['items'][0]['cap'] == 'Plantada', 'memória plantada com foto', P.doc('bia'))
        L('hist', '').click(); ok('Histórico completo' in tx() and p.locator('#lemb .lm-h > li').count() == P.sql("select count(*) from public.mem_versoes where kind='memory'")[0][0], 'histórico completo com tudo')
        # texto do jogador não vira código
        d = P.doc('bia', 'notes'); d['notes'].insert(0, nota('zz', '<img src=x onerror="window.__x=1">', '"><script>window.__x=1</script>')); P.poe('bia', 'notes', d); abrir(); esp(); ok(p.evaluate('window.__x') is None and '<img src=x' in tx(), 'texto do jogador aparece como texto')
        p.keyboard.press('Escape') if False else L('fecha').click(); ok(not p.locator('#lemb:visible').count(), 'fecha')
        jog = [x for x in P.log if x[0] == 'mestre' and x[1] in ('PATCH', 'DELETE') and 'pdocs' in x[2]]; ok(not jog, 'o Mestre nunca grava direto no documento do jogador', jog[:2])

    if PARTE in ('', 'backup'):
        semeia(); abrir('memory'); L('abre', 'm1').click(); p.fill('#lm-a', 'O poço'); L('salva').click(); L('faz').click(); esp(1000); L('kind', 'notes').click(); esp(); L('abre', 'b').click(); L('apaga').click(); L('faz').click(); esp(900); L('fecha').click()
        def nuvem(): p.evaluate("()=>document.querySelector('#cloud').click()"); p.wait_for_selector('[data-action=sbExportAll]')
        nuvem()
        with p.expect_download(timeout=60000) as dl: p.click('[data-action=sbExportAll]')
        Z = '/tmp/lemb-backup-%d.zip' % os.getpid(); dl.value.save_as(Z); z = zipfile.ZipFile(Z); ok(z.testzip() is None and 'INCOMPLETO' not in dl.value.suggested_filename, 'backup completo', dl.value.suggested_filename)
        m = [json.loads(z.read(x)) for x in z.namelist() if x.startswith('mesas/')]; m = [x for x in m if x['mesa']['id'] == C1][0]; vs = P.sql('select count(*) from public.mem_versoes')[0][0]
        ok(len(m['historico_das_memorias']) == vs == 4 and any(r['kind'] == 'notes' for r in m['fichas_e_memorias']) and sum('/mesa/' in x for x in z.namelist()) == 1, 'leva anotações, histórico e cópias', (vs, list(m)))
        def jogadores(): p.evaluate("()=>{const e=document.querySelector('[data-action=mode][data-mode=mesa]');e&&e.click()}"); esp(600)
        def entra():
            p.goto(P.base + 'index.html'); p.wait_for_selector('.pb-acts [data-action=lembOpen]', timeout=15000); abrir('memory'); L('backup').click()
        def le(f=Z): p.set_input_files('#lm-zip', f); p.wait_for_function("()=>!document.querySelector('#lemb').innerText.includes('Lendo')"); esp(900)
        entra(); le(); ok('Não falta nada' in tx() and L('recupera').count() == 0, 'nada a recuperar quando está tudo igual', tx())
        # perde tudo no banco descartável
        P.zera(); P.poe('bia', 'notes', {'notes': [nota('a', 'Bertrão', 'mudou depois')]}); entra(); le(); antes = P.doc('bia', 'notes')
        t = tx(); ok('Sumiram sem registro' in t and 'Mudaram desde então: 1' in t and not p.locator('[data-b]:checked').count(), 'prévia: nada marcado sozinho', t); ok(P.doc('bia', 'notes') == antes and P.doc('bia') is None, 'a prévia não grava')
        for x in p.locator('[data-b]').all(): x.check()
        esp(200); L('recupera').click(); esp(2500); ok(len(P.doc('bia')['items']) == 2 and it('m1', 'memory')['cap'] == 'O poço' and P.arq[('players', cam('m1'))][0] == PNG + b'm1' and it('a')['text'] == 'mudou depois', 'recupera com fotos e não passa por cima', (tx(), P.doc('bia')))
        ok('4 versões' in tx() and P.sql("select count(*) from public.mem_versoes where tipo in ('original','editada','apagada')")[0][0] == 4, 'histórico juntado', tx()); ok(it('b') is None, 'a que o Mestre apagou não volta')
        vs = P.sql('select count(*) from public.mem_versoes')[0][0]; L('volta').click(); esp(); L('backup').click(); le(); ok('Não falta nada' in tx() and P.sql('select count(*) from public.mem_versoes')[0][0] == vs, 'usar o mesmo arquivo de novo não duplica', tx())
        # excluída de propósito
        tira('m2', 'memory'); entra(); le(); ok('Apagadas de propósito' in tx() and not p.locator('[data-b]:checked').count(), 'a que o jogador apagou aparece à parte, sem marcar', tx()); ok(it('m2', 'memory') is None, 'e não volta sozinha')
        # arquivos ruins
        entra(); open('/tmp/lixo.zip', 'wb').write(b'nada' * 50); le('/tmp/lixo.zip'); ok('não parece um backup' in tx(), 'arquivo errado é recusado', tx())
        entra(); dados = bytearray(open(Z, 'rb').read()); i = dados.find(b'moleiro'); dados[i] = ord('X'); open('/tmp/ruim.zip', 'wb').write(dados); le('/tmp/ruim.zip'); ok('danificado' in tx(), 'arquivo danificado é recusado', tx())

    if PARTE in ('', 'mesa'):
        NOME = 'Os Sinos de Sinoeira'; SHOW = C1 + '/mostrada.png'
        mostra = lambda: p.inner_text('#main')
        hv = lambda: P.sql('select count(*) from public.mem_versoes')[0][0]; arq = lambda: sorted(n for b_, n in P.arq if b_ == 'mesa')
        estado = lambda: (P.sql('select count(*) from public.campaigns where id=%s', C1)[0][0], hv(), P.doc('bia', 'notes') is not None, arq())
        def online():
            p.evaluate("()=>document.querySelector('[data-action=mode][data-mode=online]')?.click()"); esp(500)
            if not p.locator('[data-sec=online]').count(): p.evaluate("()=>{const b=document.createElement('button');b.dataset.action='mode';b.dataset.mode='online';document.querySelector('#main').appendChild(b);b.click()}"); esp(600)
        def monta(hist=True):
            semeia(); P.foto('mesa', SHOW, PNG)
            if hist:
                cp = C1 + '/mem-' + hashlib.sha256(PNG + b'm1').hexdigest() + '.png'; P.foto('mesa', cp, PNG + b'm1')
                P.sql('select public.memoria_alterar(%s,%s,%s,%s,%s,%s,%s, copia => %s)', C1, U['bia'], 'memory', 'editar', 'm1', '{"cap":"x"}', str(uuid.uuid4()), cp, quem='mestre')
            p.goto(P.base + 'icon.svg'); p.evaluate("()=>{sessionStorage.clear();localStorage.removeItem('falso-db-v6')}"); p.goto(P.base + 'index.html'); p.wait_for_selector('.pb-acts [data-action=lembOpen]', timeout=15000); online()
        def pede(): p.click('[data-action=campDel]'); p.click('[data-action=campDel]'); esp(600)
        def vai(nome=NOME, t=1200): p.fill('#camp-hn', nome); p.click('[data-action=campHistGo]'); esp(t)
        foi = lambda: p.locator('[data-action=campCreate]').count() == 1
        monta(); e0 = estado(); ok(p.locator('.lib-row [data-action=lembOpen]').count() == 4, 'atalho por jogador na página Jogadores'); pede()
        ok(p.locator('#camp-hn').count() == 1 and '2 versões' in mostra() and estado() == e0 and e0[0] == 1 and len(e0[3]) == 2, 'com histórico, pede o nome e não apaga nada', (e0, mostra()[-500:])); p.screenshot(path='/tmp/excluir.png')
        vai('errado'); ok('não confere' in mostra() and estado() == e0, 'nome errado não exclui')
        cfg('t-falha', 1); vai(); ok(estado() == e0 and 'Não tive resposta' in mostra() and not foi(), 'servidor fora: nada é excluído nem dado como certo', mostra()[-400:]); cfg('t-falha', 0)
        P.sql("create or replace function pane() returns trigger language plpgsql as $$ begin raise exception 'pane no fim'; end $$"); P.sql('create constraint trigger pane after delete on public.campaigns deferrable initially deferred for each row execute function pane()')
        vai(); ok(estado() == e0 and 'Nada foi apagado' in mostra() and not foi(), 'falha no último passo: mesa, histórico e imagens ficam', (estado(), mostra()[-400:])); P.sql('drop trigger pane on public.campaigns')
        P.sql('update public.campaigns set owner=%s where id=%s', U['caio'], C1); vai(); ok(estado() == e0 and 'Nada foi apagado' in mostra() and not foi(), 'sem permissão: nada sai', mostra()[-400:]); P.sql('update public.campaigns set owner=%s where id=%s', U['mestre'], C1)
        P.sql('select public.memoria_alterar(%s,%s,%s,%s,%s,%s,%s)', C1, U['bia'], 'notes', 'editar', 'a', '{"text":"novo"}', str(uuid.uuid4()), quem='mestre'); e1 = estado()
        vai(); ok(estado() == e1 and 'mudou enquanto' in mostra() and '4 versões' in mostra(), 'histórico cresceu depois da prévia: confere de novo', mostra()[-500:])
        cfg('t-perde', 'memoria_excluir'); vai(); ok(estado()[:3] == (0, 0, False) and len(arq()) == 2 and not foi() and 'Não tive resposta' in mostra(), 'resposta perdida: não diz que excluiu', (estado(), mostra()[-400:]))
        cfg('t-perde', 0); cfg('t-falha', 'object/mesa'); vai(); ok(foi() and len(arq()) == 2 and '2 imagens' in mostra(), 'tentar de novo confirma; a limpeza que falhou fica pendente e à vista', mostra()[-400:]); p.screenshot(path='/tmp/limpeza.png')
        P.sql('insert into public.shows (campaign_id,path) values (%s,%s)', '10000000-0000-4000-8000-000000000002', SHOW); cfg('t-falha', 0); p.click('[data-action=campClean]'); esp(900); ok(arq() == [SHOW] and '1 imagem' in mostra(), 'arquivo em uso em outro lugar fica, e o resto sai', (arq(), mostra()[-300:]))
        P.sql('delete from public.shows'); p.goto(P.base + 'index.html'); esp(2500); ok(arq() == [] and P.sql('select count(*) from public.mem_exclusoes where limpa is not null')[0][0] == 1, 'ao reabrir, termina a limpeza sozinho', arq()); online(); ok('imagem' not in mostra(), 'e o aviso some', mostra()[-300:])
        ok(('players', cam('m1')) in P.arq, 'as fotos na pasta do jogador não são tocadas')
        monta(); pede(); vai(); ok(foi() and estado() == (0, 0, False, []), 'com o nome certo, sai tudo', (estado(), mostra()[-300:]))
        monta(); cfg('t-perde', 'memoria_excluir'); pede(); vai(); online(); cfg('t-perde', 0); ok(estado()[0] == 0 and arq(), 'excluída sem o app saber'); p.goto(P.base + 'index.html'); esp(2500); ok(arq() == [], 'fechar o app nessa hora não deixa imagem para trás', arq())
        monta(False); ok(hv() == 0 and len(arq()) == 1, 'mesa sem histórico'); cfg('t-falha', 'memoria_excluir'); pede(); ok(estado()[0] == 1 and len(arq()) == 1 and not foi(), 'sem histórico, a falha também não tira nada'); cfg('t-falha', 0); pede() if p.inner_text('[data-action=campDel]').startswith('Excluir') else p.click('[data-action=campDel]'); esp(1200); ok(foi() and estado()[0] == 0 and arq() == [], 'sem histórico, exclui sem pedir o nome', (estado(), mostra()[-300:]))
    ok(not erros, 'sem erro de JS', erros[:3]); b.close()
print('lembranças do Mestre %s ok (%d)' % (PARTE, n) if not falhas else 'lembranças do Mestre %s FALHOU %d de %d' % (PARTE, len(falhas), n)); sys.exit(bool(falhas))
