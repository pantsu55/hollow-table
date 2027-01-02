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
    # a junção sozinha, tirada do próprio jogar.html
    import re, random
    fonte = re.search(r"  function joinText\(.*?\n  }\n", open(sys.argv[1] + '/jogar.html', encoding='utf-8').read(), re.S).group(0)
    pj = b.new_page(); junta = lambda l: pj.evaluate('l=>{' + fonte + ';return l.map(x=>joinText(x[0],x[1],x[2]))}', l)
    FIX = [('vizinhas', 'Porta fechada\nGuarda vivo', 'Porta aberta\nGuarda vivo', 'Porta fechada\nGuarda morto', 'Porta aberta\nGuarda morto', None), ('apaga e troca', 'A\nB', 'B', 'A\nC', 'C', None), ('três vizinhas', 'a1\nb1\nc1', 'a2\nb1\nc2', 'a1\nb2\nc1', 'a2\nb2\nc2', None),
           ('apaga tudo e troca uma', 'A\nB', '', 'A\nC', 'C', None), ('mesma linha', 'x\nA\ny', 'x\nB\ny', 'x\nC\ny', 'x\nB\nC\ny', 'x\nC\nB\ny'), ('mesma linha e vizinha', 'A\nD', 'B\nD', 'C\nE', 'B\nC\nE', 'C\nB\nE'),
           ('troca vence apagar', 'A\nB', 'B', 'A2\nB', 'A2\nB', None), ('insere entre vizinhas', 'A\nB', 'A\nx\nB', 'A\nC', 'A\nx\nC', None), ('repetidas', 'A\nA', 'A\nA\nx', 'y\nA\nA', 'y\nA\nA\nx', None),
           ('já enviado', '2', 'A', 'B\nA', 'A\nB', 'B\nA'), ('mesma troca e apaga', 'A\nB', 'C', 'A\nC', 'C', None), ('sem base', '', 'x', 'y', 'x\ny', 'y\nx')]
    for nm, o, x, y, q, r in FIX: v = junta([[o, x, y], [o, y, x]]); ok(v == [q, r or q], 'junção: ' + nm, v)
    # sorteio: cada linha é mexida por no máximo um aparelho; o resultado certo é conhecido
    rd = random.Random(7); ped, cert = [], []
    for i in range(1500):
        o = ['linha %d %s' % (j, rd.choice(['porta', 'guarda', 'sino', 'vela'])) for j in range(rd.randint(1, 8))]; x, y, z = [], [], []
        for l in o:
            q = rd.choice(['', '', 'x', 'y']); m = rd.choice([[], [l + '!'], [l, 'nova ' + l]]); x += m if q == 'x' else [l]; y += m if q == 'y' else [l]; z += m if q else [l]
        ped += [['\n'.join(o), '\n'.join(x), '\n'.join(y)], ['\n'.join(o), '\n'.join(y), '\n'.join(x)]]; cert += ['\n'.join(z)] * 2
    v = junta(ped); e = [(p_, a_, c_) for p_, a_, c_ in zip(ped, v, cert) if a_ != c_]; ok(not e, 'junção: 3000 sorteios de mudanças independentes (%d erradas)' % len(e), e[:1])
    nov = junta([[p_[0], p_[1], a_] for p_, a_ in zip(ped, v)]); ord_ = lambda t: sorted(t.split('\n')); ok(all(ord_(a_) == ord_(c_) for a_, c_ in zip(nov, v)), 'junção: juntar de novo o que já foi junto não perde nem duplica linha'); mud = sum(a_ != c_ for a_, c_ in zip(nov, v)); ok(mud < 10, 'junção: e quase nunca muda a ordem', mud); pj.close()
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
        V = 'Porta fechada\nGuarda vivo'; fim = lambda *l: lambda d, c: d[T] == 'T0' and L(d) == list(l) and not c; seg = lambda *l: lambda d, c: d[T] == 'SEGREDO' and L(d) == list(l) and not c
        viz = [('linhas vizinhas', 'Porta aberta\nGuarda vivo', 'Porta fechada\nGuarda morto', ('Porta aberta', 'Guarda morto'), V), ('um apaga, o outro troca a seguinte', 'B', 'A\nC', ('C',), 'A\nB')]
        for nm, xa, xb, fica, bs in viz:
            caso(nm, (None, xa), (None, xb), fim(*fica), base=bs); caso(nm + ', reabrindo, com resposta perdida', (None, xa), (None, xb), fim(*fica), base=bs, reabre=True, perde=True)
            caso(nm + ', o Mestre muda o título, reabrindo, com resposta perdida', (None, xa), (None, xb), seg(*fica), base=bs, mest={T: 'SEGREDO'}, reabre=True, perde=True)
        caso('linhas vizinhas, o Mestre muda o texto', (None, viz[0][1]), (None, viz[0][2]), lambda d, c: d[X] == 'SEGREDO' and sorted(x[X] for x in c) == sorted(viz[0][1:3]), base=V, mest={X: 'SEGREDO'}, perde=True)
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
