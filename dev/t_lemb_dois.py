"""Dois aparelhos do mesmo jogador mudando o mesmo item, com e sem o Mestre no meio, contra um Postgres descartável.
Uso (root):  python dev/t_lemb_dois.py <raiz> <MEMORIA-V2-SIMULACAO.sql> <MEMORIA-V2.sql> [notes|memory] [0|1: só uma ordem]"""
import sys, os, json, uuid, hashlib
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
from playwright.sync_api import sync_playwright
from ponte import ponte, U, C1
falhas = []; n = 0
def ok(c, t, x=''):
    global n; n += 1
    if not c: falhas.append(t); print('FALHOU', t, '>>', str(x)[:500], flush=True)
with ponte(sys.argv[1], [sys.argv[2], AQUI + '/banco/receita.sql', sys.argv[3]]) as P, sync_playwright() as pw:
    b = pw.chromium.launch(); erros = []
    for K in ([sys.argv[4]] if len(sys.argv) > 4 else ['notes', 'memory']):
        NOTA = K == 'notes'; T, X, CH = ('title', 'text', 'notes') if NOTA else ('cap', 'note', 'items'); cam = '%s/%s/mem-a.jpg' % (C1, U['bia'])
        cp = '%s/mem-%s.jpg' % (C1, hashlib.sha256(b'foto').hexdigest())
        def aparelho():
            c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); c.add_init_script(P.init); p = c.new_page(); p.set_default_timeout(8000); p.on('pageerror', lambda e: erros.append(str(e)[:300])); return p
        def abrir(p): p.goto(P.base + 'jogar.html?eu=bia'); p.get_by_text('Os Sinos de Sinoeira').first.click(); p.locator('[data-tab=%s]' % ('notas' if NOTA else 'memoria')).click(); p.wait_for_timeout(500)
        cfg = lambda p, k, v: p.evaluate("([k,v])=>v?sessionStorage.setItem(k,'1'):sessionStorage.removeItem(k)", [k, v])
        def ciclo(p): p.evaluate("window.dispatchEvent(new Event('online'))"); p.wait_for_timeout(450)
        def edita(p, tit=None, tex=None):
            if not NOTA: p.click('.mem-c[data-id=a]')
            if tit is not None: p.fill('#nt' if NOTA else '#mcap', tit)
            if tex is not None: p.fill('#nx' if NOTA else '#mnote', tex)
            p.click('#dlg [data-m=close]') if not NOTA else p.evaluate('document.activeElement.blur()'); p.wait_for_timeout(1000)
        def ve(p):
            if NOTA: return [p.input_value('#nt'), p.input_value('#nx')]
            p.click('.mem-c[data-id=a]'); r = [p.input_value('#mcap'), p.input_value('#mnote')]; p.click('#dlg [data-m=close]'); p.wait_for_timeout(100); return r
        def mestre(**m): P.sql('select public.memoria_alterar(%s,%s,%s,%s,%s,%s,%s, copia => %s)', C1, U['bia'], K, 'editar', 'a', json.dumps(m), str(uuid.uuid4()), None if NOTA else cp, quem='mestre')
        item = lambda: P.doc('bia', K)[CH][0]
        conf = lambda: [r[0] for r in P.sql("select retrato from public.mem_versoes where tipo='conflito' order by n")]
        A, B = aparelho(), aparelho()
        def caso(nome, ea, eb, confere, mest=None, ordens=(0, 1), reabre=False, perde=False, viu=False, base='linha 1\nlinha 2'):
            for o in ordens if len(sys.argv) < 6 else [x for x in ordens if x == int(sys.argv[5])]:
                P.zera(); P.foto('players', cam, b'foto', 'image/jpeg'); P.foto('mesa', cp, b'foto', 'image/jpeg')
                P.poe('bia', K, {CH: [dict({'id': 'a', T: 'T0', X: base, 'at': 1000}, **({} if NOTA else {'path': cam, 'show': None}))]})
                for p in (A, B): p.goto(P.base + 'icon.svg'); p.evaluate("()=>{sessionStorage.clear();Object.keys(localStorage).filter(k=>/^ht-(mem|notes)-/.test(k)).forEach(k=>localStorage.removeItem(k))}"); abrir(p)
                if viu: cfg(B, 't-off', 1); mestre(**mest); ciclo(A); cfg(A, 't-off', 1)
                else: cfg(A, 't-off', 1); cfg(B, 't-off', 1)
                edita(A, *ea); edita(B, *eb)
                if mest and not viu: mestre(**mest)
                um, dois = (A, B) if o == 0 else (B, A)
                for p in (um, dois):
                    if reabre: abrir(p)
                    cfg(p, 't-off', 0)
                    if perde: cfg(p, 't-perde', 1); ciclo(p); ciclo(p); cfg(p, 't-perde', 0)
                    ciclo(p)
                for p in (um, dois, um): ciclo(p)
                r0 = P.sql('select rev from public.pdocs where kind=%s', K); ciclo(um); ciclo(dois); ciclo(um)
                d = item(); t = '%s: %s, ordem %s' % (K, nome, 'AB' if o == 0 else 'BA'); cs = conf()
                ok(confere(d, cs), t, (d, cs)); va, vb = ve(A), ve(B); ok(va == vb == [d[T], d[X]], t + ': os dois aparelhos iguais à nuvem', (va, vb, d))
                ok(len(P.doc('bia', K)[CH]) == 1 and len(d[X].split('\n')) == len(set(d[X].split('\n'))) and 'versão' not in json.dumps(P.doc('bia', K), ensure_ascii=False), t + ': nada duplicado nem item a mais', P.doc('bia', K))
                ok(P.sql('select rev from public.pdocs where kind=%s', K) == r0, t + ': para de gravar depois de igualar')
        L = lambda d: d[X].split('\n'); B0 = 'linha 1\nlinha 2'
        dt = lambda d, c: d[T] in ('TA', 'TB') and L(d) == ['linha 1', 'linha 2', 'Outro título: ' + ('TB' if d[T] == 'TA' else 'TA')] and not c
        dx = lambda tit: lambda d, c: d[T] == tit and sorted(L(d)) == ['linha 1', 'linha 2', 'mais A', 'mais B'] and L(d)[:2] == ['linha 1', 'linha 2'] and not c
        caso('dois títulos', ('TA',), ('TB',), dt); caso('dois títulos, reabrindo, com resposta perdida', ('TA',), ('TB',), dt, reabre=True, perde=True)
        caso('dois textos', (None, B0 + '\nmais A'), (None, B0 + '\nmais B'), dx('T0')); caso('dois textos, reabrindo, com resposta perdida', (None, B0 + '\nmais A'), (None, B0 + '\nmais B'), dx('T0'), reabre=True, perde=True)
        caso('campos diferentes', ('TA',), (None, B0 + '\nmais B'), lambda d, c: d[T] == 'TA' and d[X] == B0 + '\nmais B' and not c)
        caso('a mesma linha reescrita nos dois', (None, 'linha 1\nA'), (None, 'linha 1\nB'), lambda d, c: L(d)[0] == 'linha 1' and sorted(L(d)[1:]) == ['A', 'B'], ordens=(0,))
        S = {T: 'SEGREDO'}; X1 = {X: 'SEGREDO'}
        caso('o Mestre muda o título, os dois o texto', (None, B0 + '\nmais A'), (None, B0 + '\nmais B'), dx('SEGREDO'), mest=S); caso('idem, reabrindo, com resposta perdida', (None, B0 + '\nmais A'), (None, B0 + '\nmais B'), dx('SEGREDO'), mest=S, reabre=True, perde=True)
        caso('idem, mas A já tinha visto', (None, B0 + '\nmais A'), (None, B0 + '\nmais B'), dx('SEGREDO'), mest=S, viu=True)
        tt = lambda d, c: d[T] in ('TA / TB', 'TB / TA') and d[X] == 'SEGREDO' and not any('SEGREDO' in x[X] for x in c)
        caso('o Mestre muda o texto, os dois o título', ('TA',), ('TB',), tt, mest=X1); caso('idem, reabrindo, com resposta perdida ', ('TA',), ('TB',), tt, mest=X1, reabre=True, perde=True)
        tudo = lambda c, k: sorted(x[k] for x in c)
        caso('os três mudam o título', ('TA',), ('TB',), lambda d, c: d[T] == 'SEGREDO' and d[X] == B0 and tudo(c, T) == ['TA', 'TB'], mest=S, perde=True)
        caso('os três mudam o texto', (None, 'do A'), (None, 'do B'), lambda d, c: d[X] == 'SEGREDO' and d[T] == 'T0' and tudo(c, X) == ['do A', 'do B'], mest=X1, perde=True)
        A.context.close(); B.context.close()
    ok(not erros, 'sem erro de JS', erros[:3]); b.close()
print('dois aparelhos ok (%d)' % n if not falhas else 'dois aparelhos FALHOU %d de %d' % (len(falhas), n)); sys.exit(bool(falhas))
