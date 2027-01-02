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
           ('já enviado', '2', 'A', 'B\nA', 'B\nA', None), ('mesma troca e apaga', 'A\nB', 'C', 'A\nC', 'C', None), ('sem base', '', 'x', 'y', 'x\ny', 'y\nx'),
           ('iguais antes e depois da trocada', 'Ana\nBia', 'Ana\nPoção\nBia', 'Ana\nBia Silva\nPoção', 'Ana\nPoção\nBia Silva\nPoção', None), ('idem, nome todo novo', 'Ana\nBia', 'Ana\nPoção\nBia', 'Ana\nZeca\nPoção', 'Ana\nPoção\nZeca\nPoção', None),
           ('idem, chegando de novo', 'Ana\nBia', 'Ana\nPoção\nBia', 'Ana\nPoção\nBia Silva\nPoção', 'Ana\nPoção\nBia Silva\nPoção', None), ('mesma inclusão no mesmo lugar', 'A\nB', 'A\nx\nB', 'A\nx\nB2', 'A\nx\nB2', None),
           ('mesma inclusão dupla no mesmo lugar', 'A\nB', 'A\nx\nx\nB', 'A\nx\nx\nB2', 'A\nx\nx\nB2', None), ('trocas iguais em linhas vizinhas', 'a1\nb1', 'x\nb1', 'a1\nx', 'x\nx', None), ('idem, chegando de novo', 'a1\nb1', 'x\nb1', 'x\nx', 'x\nx', None),
           ('igual no meio de outras', 'Ana\nBia', 'Ana\nPoção\nBia', 'Ana\nBia Silva\nPoção\nCorda', 'Ana\nPoção\nBia Silva\nPoção\nCorda', None), ('linhas vazias', 'A\nB', 'A\n\nB', 'A\nB2\n\nC', 'A\n\nB2\n\nC', None), ('vazias da base', 'A\n\n\nB', 'A\n\n\nB\nx', 'A2\n\n\nB', 'A2\n\n\nB\nx', None), ('repetidas na base, troca nas duas pontas', 'v\nv\nv', 'v1\nv\nv', 'v\nv\nv3', 'v1\nv\nv3', None),
           ('repetida excluída e igual incluída', 'v\nA\nv', 'A\nv', 'v\nA\nv\nv', 'A\nv\nv', None), ('conflito com igual vizinha', 'A\nB', 'x\nB', 'y\nB\nx', 'x\ny\nB\nx', 'y\nx\nB\nx'), ('inclusão igual antes e depois de excluída', 'A\nB\nC', 'A\nx\nB\nC', 'A\nC\nx', 'A\nx\nC\nx', None)]
    for nm, o, x, y, q, r in FIX: v = junta([[o, x, y], [o, y, x]]); ok(v == [q, r or q], 'junção: ' + nm, v)
    # sorteio: cada linha é mexida por no máximo um aparelho; o resultado certo é conhecido
    rd = random.Random(7); ped, cert = [], []
    for i in range(1500):
        o = ['linha %d %s' % (j, rd.choice(['porta', 'guarda', 'sino', 'vela'])) for j in range(rd.randint(1, 8))]; x, y, z = [], [], []
        for l in o:
            q = rd.choice(['', '', 'x', 'y']); m = rd.choice([[], [l + '!'], [l, 'nova ' + l]]); x += m if q == 'x' else [l]; y += m if q == 'y' else [l]; z += m if q else [l]
        ped += [['\n'.join(o), '\n'.join(x), '\n'.join(y)], ['\n'.join(o), '\n'.join(y), '\n'.join(x)]]; cert += ['\n'.join(z)] * 2
    v = junta(ped); e = [(p_, a_, c_) for p_, a_, c_ in zip(ped, v, cert) if a_ != c_]; ok(not e, 'junção: 3000 sorteios de mudanças independentes (%d erradas)' % len(e), e[:1])
# sorteio com linhas repetidas e vazias: um segundo juntador, por força bruta, lista todas as leituras de menor mudança.
    # Quando todas dão o mesmo texto o caso é inequívoco e o app tem de dar exatamente esse texto, nas duas ordens
    import functools
    def leituras(o, t):
        """todas as leituras de o -> t com o máximo de linhas mantidas, depois de trocas, depois de trocas que só estendem a linha"""
        @functools.lru_cache(None)
        def vai(i, j):
            c = []
            if i == len(o) and j == len(t): return ((0, 0, 0), ((),))
            if j < len(t): (q, r) = vai(i, j + 1); c.append((q, [(('+', i, t[j]),) + x for x in r]))
            if i < len(o): (q, r) = vai(i + 1, j); c.append((q, [(('-', i, None),) + x for x in r]))
            if i < len(o) and j < len(t):
                (q, r) = vai(i + 1, j + 1); g = o[i] == t[j]; c.append(((q[0] + g, q[1] + (not g), q[2] + (not g and o[i] != '' and t[j].startswith(o[i]))), [(('=', i, t[j]),) + x for x in r]))
            m = max(x[0] for x in c); return m, tuple({x for q, r in c if q == m for x in r})
        return {(tuple(dict([(i, l) for s, i, l in x if s == '=']).get(i) for i in range(len(o))), tuple(tuple(l for s, i, l in x if s == '+' and i == g) for g in range(len(o) + 1))) for x in vai(0, 0)[1]}
    def soma(o, x, y):
        r = []
        for g in range(len(o) + 1):
            p_, q_ = x[1][g], y[1][g]
            if p_ and q_ and p_ != q_: return None  # dois acréscimos diferentes no mesmo lugar: a ordem é escolha, não certeza
            r += p_ or q_
            if g == len(o): return '\n'.join(r)
            a_, b_, l = x[0][g], y[0][g], o[g]
            if a_ != b_ and l not in (a_, b_) and None not in (a_, b_): return None
            z = a_ if a_ == b_ or b_ == l else b_ if a_ == l else a_ if b_ is None else b_
            if z is not None: r.append(z)
    rd = random.Random(11); ped2, cert2, tot = [], [], 0
    while len(cert2) < 6000:
        tot += 1; pal = rd.choice([['v', 'p', ''], ['v', 'p'], ['Ana', 'Bia', 'Poção', '']]); o = [rd.choice(pal) for _ in range(rd.randint(1, 4))]
        def lado():
            r = []
            for l in o:
                q = rd.random(); r += [rd.choice(pal)] if rd.random() < .2 else []; r += [l] if q < .6 else [] if q < .75 else [l + '!'] if q < .9 else [rd.choice(pal)]
            return r + ([rd.choice(pal)] if rd.random() < .2 else [])
        x, y = lado(), lado()
        if [''] in (o, x, y): continue  # no texto, uma linha vazia sozinha é igual a nenhuma linha
        z = {soma(o, p_, q_) for p_ in leituras(tuple(o), tuple(x)) for q_ in leituras(tuple(o), tuple(y))}
        if len(z) == 1 and None not in z: t_ = ['\n'.join(w) for w in (o, x, y)]; ped2 += [t_, [t_[0], t_[2], t_[1]]]; cert2 += list(z) * 2
    v2 = junta(ped2); e = [(p_, a_, c_) for p_, a_, c_ in zip(ped2, v2, cert2) if a_ != c_]; ok(not e, 'junção: %d sorteios com linhas repetidas e vazias (%d erradas; %d sorteados)' % (len(cert2), len(e), tot), e[:3])
# reenvio, com a mesma pdJoin do app: A grava e perde a resposta, B junta o dele e grava, A (que pode ter escrito mais) tenta de novo
    todo = open(sys.argv[1] + '/jogar.html', encoding='utf-8').read(); peg = lambda r: (re.search(r, todo, re.S) or [''])[0]
    dep = fonte + ''.join(peg(r) for r in (r"  function pdSlip\(.*?\n  }\n", r"  function pdOut\(.*?}\n", r"  function pdTry\(.*?\n  }\n", r"  function pdJoin\(.*?\n  }\n", r"  function same\(a, b\) {.*?\n  }\n", r"  const pver = .*?\n")) + 'const vOf=x=>x.v||0,D={kind:"memory",f:["cap","note"]};' + ('' if 'function pdTry(' in todo else 'const pdTry=(e,t,rc)=>{e.sent=t;return rc||[]};') + 'const manda=(x,e,c)=>{const r=pdTry(e,pver(D,x),c&&c.rc);return Object.assign({},x,{rc:r.length?r:x.rc})};'
    volta = lambda l: pj.evaluate("""l=>{%s const it=(t,x)=>Object.assign({},x,{cap:'T',note:t}),v=t=>pver(D,it(t));
      return l.map(([o,a,b])=>{ const e={base:v(o),sent:null}, f={base:v(o),sent:null};
        const c1=manda(pdJoin(D,it(a),it(o),e),e,null), c2=manda(pdJoin(D,it(b),c1,f),f,c1);
        const r=pdJoin(D,it(a),c2,JSON.parse(JSON.stringify(e))).note, e2=JSON.parse(JSON.stringify(e)), r2=pdJoin(D,it(c2.note),manda(pdJoin(D,it(a),c2,e2),e2,c2),f).note;
        const m=pdJoin(D,it(a+'\\nmais uma'),c2,JSON.parse(JSON.stringify(e))).note, g={base:v(o),sent:null}; manda(pdJoin(D,it(a),it(o),g),g,null);
        const n=pdJoin(D,it(a),it(b),g).note; return [c2.note,r,r2,m,n,joinText(o,a,b)]; }) }""" % dep, l)
    tds = ped + ped2; w = volta(tds)
    for nm, f_ in [('reenvio que já tinha chegado não muda nada', lambda r: r[1] == r[0]), ('o outro aparelho também não muda nada', lambda r: r[2] == r[0]), ('o que A escreveu depois entra uma vez', lambda r: [x for x in r[3].split('\n') if x and x != 'mais uma'] == [x for x in r[0].split('\n') if x] and r[3].split('\n').count('mais uma') == 1),
                   ('envio que não tinha chegado junta como se fosse o primeiro', lambda r: r[4] == r[5])]:
        e = [(p_, r) for p_, r in zip(tds, w) if not f_(r)]; ok(not e, 'junção: %s (%d de %d erradas)' % (nm, len(e), len(w)), e[:2])
    # um aparelho só, escrevendo e reescrevendo os mesmos poucos textos, com cada gravação dando certo, falhando antes ou perdendo a resposta
    rd = random.Random(5); hist = [[rd.choice('AFB') + '|' + rd.choice(['ok', 'falha', 'perde', 'perde e escreve']) for _ in range(rd.randint(2, 9))] for _ in range(4000)]
    w = pj.evaluate("""l=>{%s const it=(t,x)=>Object.assign({},x||{},{cap:'T',note:t});
      return l.map(h=>{ let c=it('F'), m=it('F'), e=null, pior='';
        const marca=(t)=>{ if(m.note===t) return; const b=pver(D,m); m=it(t,m); e=e?JSON.parse(JSON.stringify(e)):{base:b}; };
        const roda=(como,dep)=>{ if(!e) return; const j=pdJoin(D,m,c,e), s=manda(j,e,c); m=j; if(como==='falha') return; c=s; if(como==='ok'){ e=null; m=s; } };
        for(const p of h){ const [t,como]=p.split('|'); marca(t); roda(como.split(' ')[0]); if(m.note!==t) pior=pior||p; if(/escreve/.test(como)) { marca(t+'2'); roda('falha'); if(m.note!==t+'2') pior=pior||p+' depois'; } }
        const q=m.note; roda('falha'); roda('ok'); return [pior, m.note===q && c.note===q, (c.rc||[]).length]; }) }""" % dep, hist)
    e = [(h, r) for h, r in zip(hist, w) if r[0] or not r[1] or r[2] > 8]; ok(not e, 'recibo: 4000 histórias de um aparelho só, vale sempre o último texto escrito (%d erradas)' % len(e), e[:2])
    for l_, q_ in ((ped, v), (ped2, v2)): nov = junta([[p_[0], p_[1], a_] for p_, a_ in zip(l_, q_)]); print('   só pelo texto, sem recibo: %d de %d mudam, %d em conteúdo' % (sum(a_ != c_ for a_, c_ in zip(nov, q_)), len(q_), sum(sorted(a_.split('\n')) != sorted(c_.split('\n')) for a_, c_ in zip(nov, q_))))
    pj.close()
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
        def caso(nome, ea, eb, confere, mest=None, ordens=(0, 1), reabre=False, perde=False, viu=False, base='linha 1\nlinha 2', rep=0):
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
                ok(len(P.doc('bia', K)[CH]) == 1 and len(d[X].split('\n')) == len(set(d[X].split('\n'))) + rep and 'versão' not in json.dumps(P.doc('bia', K), ensure_ascii=False), t + ': nada duplicado nem item a mais', P.doc('bia', K))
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
        IG = ('Ana\nPoção\nBia', 'Ana\nBia Silva\nPoção'); fi = ('Ana', 'Poção', 'Bia Silva', 'Poção'); BI = 'Ana\nBia'
        caso('linhas iguais em lugares diferentes', (None, IG[0]), (None, IG[1]), fim(*fi), base=BI, rep=1); caso('linhas iguais em lugares diferentes, reabrindo, com resposta perdida', (None, IG[0]), (None, IG[1]), fim(*fi), base=BI, rep=1, reabre=True, perde=True)
        caso('linhas iguais, o Mestre muda o título, reabrindo, com resposta perdida', (None, IG[0]), (None, IG[1]), seg(*fi), base=BI, rep=1, mest={T: 'SEGREDO'}, reabre=True, perde=True)
        caso('linhas iguais, o Mestre muda o texto', (None, IG[0]), (None, IG[1]), lambda d, c: d[X] == 'SEGREDO' and sorted(x[X] for x in c) == sorted(IG), base=BI, mest={X: 'SEGREDO'}, perde=True)
        caso('um inclui antes da linha que o outro apaga, com resposta perdida', (None, IG[0]), (None, 'Ana'), fim('Ana', 'Poção'), base=BI, perde=True)
        caso('a mesma inclusão nos dois, com resposta perdida', (None, IG[0]), (None, 'Ana\nPoção\nBia Silva'), fim('Ana', 'Poção', 'Bia Silva'), base=BI, perde=True)
        caso('linhas vizinhas, o Mestre muda o texto', (None, viz[0][1]), (None, viz[0][2]), lambda d, c: d[X] == 'SEGREDO' and sorted(x[X] for x in c) == sorted(viz[0][1:3]), base=V, mest={X: 'SEGREDO'}, perde=True)
        S = {T: 'SEGREDO'}; X1 = {X: 'SEGREDO'}
        caso('o Mestre muda o título, os dois o texto', (None, B0 + '\nmais A'), (None, B0 + '\nmais B'), dx('SEGREDO'), mest=S); caso('idem, reabrindo, com resposta perdida', (None, B0 + '\nmais A'), (None, B0 + '\nmais B'), dx('SEGREDO'), mest=S, reabre=True, perde=True)
        caso('idem, mas A já tinha visto', (None, B0 + '\nmais A'), (None, B0 + '\nmais B'), dx('SEGREDO'), mest=S, viu=True)
        tt = lambda d, c: d[T] in ('TA / TB', 'TB / TA') and d[X] == 'SEGREDO' and not any('SEGREDO' in x[X] for x in c)
        caso('o Mestre muda o texto, os dois o título', ('TA',), ('TB',), tt, mest=X1); caso('idem, reabrindo, com resposta perdida ', ('TA',), ('TB',), tt, mest=X1, reabre=True, perde=True)
        tudo = lambda c, k: sorted(x[k] for x in c)
        caso('os três mudam o título', ('TA',), ('TB',), lambda d, c: d[T] == 'SEGREDO' and d[X] == B0 and tudo(c, T) == ['TA', 'TB'], mest=S, perde=True)
        caso('os três mudam o texto', (None, 'do A'), (None, 'do B'), lambda d, c: d[X] == 'SEGREDO' and d[T] == 'T0' and tudo(c, X) == ['do A', 'do B'], mest=X1, perde=True)
        # um aparelho só: volta a escrever um texto que já esteve na nuvem, e a gravação falha antes de chegar ou perde a resposta
        pend = lambda p: p.evaluate("()=>Object.keys(localStorage).filter(k=>/^ht-(mem|notes)-.*:pend$/.test(k)).map(k=>localStorage.getItem(k))")
        velha = "()=>Object.keys(localStorage).filter(k=>/^ht-(mem|notes)-.*:pend$/.test(k)).forEach(k=>{const p=JSON.parse(localStorage.getItem(k));Object.values(p.up||{}).forEach(e=>{const o=e.out;if(o&&o.length){e.sent=o[o.length-1].t;delete e.out}});localStorage.setItem(k,JSON.stringify(p))})"
        for o_, (tx1, tx2) in enumerate([('Aberta de par em par', 'Aberta'), ('Aberta', 'Fechada')]):
            if len(sys.argv) > 5 and o_ != int(sys.argv[5]): continue
            P.zera(); P.foto('players', cam, b'foto', 'image/jpeg'); P.poe('bia', K, {CH: [dict({'id': 'a', T: 'Porta', X: 'Fechada', 'at': 1000}, **({} if NOTA else {'path': cam, 'show': None}))]})
            A.goto(P.base + 'icon.svg'); A.evaluate("()=>{sessionStorage.clear();Object.keys(localStorage).filter(k=>/^ht-(mem|notes)-/.test(k)).forEach(k=>localStorage.removeItem(k))}"); abrir(A); cfg(A, 't-lento', 1)
            if not NOTA: A.click('.mem-c[data-id=a]')
            cx = '#nx' if NOTA else '#mnote'; A.fill(cx, tx1); A.wait_for_timeout(1400); A.fill(cx, tx2); A.wait_for_timeout(6000); cfg(A, 't-lento', 0)
            A.evaluate('document.activeElement.blur()') if NOTA else A.click('#dlg [data-m=close]'); ciclo(A); ciclo(A); t = '%s: escrever outra vez enquanto a gravação está no caminho (%s)' % (K, tx2)
            ok(ve(A) == ['Porta', tx2] and item()[X] == tx2 and not pend(A), t, (ve(A), item(), pend(A)))
        for modo in ('falha', 'perde'):
            for reabre in (False, True):
                for extra in ('', 'nova edição na espera', 'volta atrás na espera', 'pendência antiga', 'outro aparelho escreve', 'o Mestre muda o título'):
                    if len(sys.argv) > 5 and (modo == 'perde') != (sys.argv[5] == '1'): continue
                    P.zera(); P.foto('players', cam, b'foto', 'image/jpeg'); P.foto('mesa', cp, b'foto', 'image/jpeg')
                    P.poe('bia', K, {CH: [dict({'id': 'a', T: 'Porta', X: 'Fechada', 'at': 1000}, **({} if NOTA else {'path': cam, 'show': None}))]})
                    for p in (A, B): p.goto(P.base + 'icon.svg'); p.evaluate("()=>{sessionStorage.clear();Object.keys(localStorage).filter(k=>/^ht-(mem|notes)-/.test(k)).forEach(k=>localStorage.removeItem(k))}"); abrir(p)
                    t = '%s: um aparelho, %s%s%s' % (K, 'falha antes de gravar' if modo == 'falha' else 'resposta perdida', ', reabrindo' if reabre else '', ', ' + extra if extra else '')
                    for x in ('Aberta', 'Fechada'): edita(A, tex=x); ciclo(A); ok(item()[X] == x and not pend(A), t + ': preparo ' + x, (item(), pend(A)))
                    ciclo(B); cfg(B, 't-off', 1); cfg(A, 't-' + modo, 1); edita(A, tex='Aberta'); ciclo(A); quer, tit = 'Aberta', 'Porta'
                    ok(item()[X] == ('Fechada' if modo == 'falha' else 'Aberta') and pend(A), t + ': a falha aconteceu mesmo', (item(), pend(A)))
                    if extra.startswith('nova'): quer = 'Aberta de vez'; edita(A, tex=quer)
                    if extra.startswith('volta'): quer = 'Fechada'; edita(A, tex=quer)
                    if extra.startswith('pend'): A.evaluate(velha)
                    if extra.startswith('outro'): edita(B, tex='Fechada\nRangendo'); cfg(B, 't-off', 0); ciclo(B); quer = 'Aberta\nRangendo'
                    if extra.startswith('o Mestre'): mestre(**{T: 'SEGREDO'}); tit = 'SEGREDO'
                    cfg(B, 't-off', 0)
                    if reabre: abrir(A)
                    ciclo(A); cfg(A, 't-' + modo, 0)
                    for p in (A, A, B, A): ciclo(p)
                    r0 = P.sql('select rev from public.pdocs where kind=%s', K)[0][0]
                    for p in (A, B, A): ciclo(p)
                    d = item(); va, vb = ve(A), ve(B)
                    ok(va == vb == [tit, quer] == [d[T], d[X]], t + ': o último texto vale na tela e na nuvem', (va, vb, d)); ok(len(P.doc('bia', K)[CH]) == 1 and not conf(), t + ': nada duplicado, sem conflito falso', (P.doc('bia', K), conf()))
                    ok(P.sql('select rev from public.pdocs where kind=%s', K)[0][0] == r0 and not pend(A) and not pend(B), t + ': para de reenviar', pend(A))
        A.context.close(); B.context.close()
    ok(not erros, 'sem erro de JS', erros[:3]); b.close()
print('dois aparelhos ok (%d)' % n if not falhas else 'dois aparelhos FALHOU %d de %d' % (len(falhas), n)); sys.exit(bool(falhas))
