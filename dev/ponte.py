"""Banco de verdade, descartável, para testar o app: liga o banco falso do navegador a um Postgres 16 local.
Só pdocs, mem_versoes, mem_lotes, as funções memoria_* e os arquivos das pastas players e mesa passam por aqui; o resto continua no falso.js.
Só soquete local e 127.0.0.1, com contas inventadas. Não aceita endereço de banco: não há como apontar para o Supabase.
Uso (como root):  with ponte(raiz, [sql1, sql2, ...]) as P:  P.base, P.sql(...), P.init (script para o navegador)"""
import contextlib, hashlib, http.server, json, os, shutil, subprocess, tempfile, threading, urllib.parse
import psycopg2
BIN = '/usr/lib/postgresql/16/bin'
AQUI = os.path.dirname(os.path.abspath(__file__))
U = {n: '00000000-0000-4000-8000-00000000000' + c for n, c in [('mestre', '1'), ('bia', 'b'), ('caio', 'c'), ('davi', 'd'), ('lia', 'e')]}
C1, C2 = '10000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002'
TAB = {'pdocs', 'mem_versoes', 'mem_lotes'}
# no navegador: desvia só estes caminhos. sessionStorage t-falha / t-perde / t-lento simulam falhas ao gravar
# (1 = em tudo; outro valor = só nos caminhos que o contêm). A mesa excluída no Postgres também sai do banco falso
JS = """(() => { const f = window.fetch, H = 'https://ksucnjrmcagzepxahync.supabase.co';
  window.fetch = async (r, o) => { const u = String(r && r.url || r); if (!u.startsWith(H)) return f(r, o);
    const p = u.slice(H.length), m = ((o && o.method) || 'GET').toUpperCase();
    if (!/^\\/rest\\/v1\\/(pdocs|mem_|rpc\\/memoria_)|^\\/storage\\/v1\\/object\\/(authenticated\\/|list\\/)?(players|mesa)\\b/.test(p)) return f(r, o);
    if (!navigator.onLine || sessionStorage.getItem('t-off')) throw new TypeError('sem rede');
    const g = m !== 'GET' && !/list\\//.test(p), no = () => new Response('{}', { status: 503 }), t = k => { const v = sessionStorage.getItem(k); return g && v && (v === '1' || p.includes(v)); };
    if (t('t-falha')) return no();
    if (t('t-lento')) await new Promise(ok => setTimeout(ok, 1500));
    const q = await f(location.origin + '/ponte' + p, Object.assign({}, o, { headers: Object.assign({}, o && o.headers, { 'X-Eu': FALSO.eu }) }));
    if (/memoria_excluir_mesa/.test(p) && q.ok && (await q.clone().json()).ok) { const k = 'falso-db-v6', d = JSON.parse(localStorage.getItem(k)), c = JSON.parse(o.body).cid; d.campaigns = d.campaigns.filter(x => x.id !== c); localStorage.setItem(k, JSON.stringify(d)); }
    if (t('t-perde')) return no();
    return q; }; })();"""


class Ponte: pass


@contextlib.contextmanager
def ponte(raiz, sqls, com_memoria=True):
    for k in list(os.environ):
        if k.startswith('PG') or 'SUPABASE' in k: del os.environ[k]
    D = tempfile.mkdtemp(prefix='ponte-', dir='/tmp'); shutil.chown(D, 'postgres')
    pg = lambda *a: subprocess.run(['runuser', '-u', 'postgres', '--', *a], check=True, capture_output=True, text=True)
    P = Ponte(); P.arq = {}; P.log = []; trava = threading.Lock(); srv = None
    def con(quem=None):
        c = psycopg2.connect(host=D, dbname='teste', user='postgres'); c.autocommit = True
        if quem:
            k = c.cursor(); k.execute('set role authenticated'); k.execute("select set_config('request.jwt.claim.sub', %s, false)", [U[quem]])
        return c
    def sql(q, *a, quem=None):
        c = con(quem)
        try:
            k = c.cursor(); k.execute(q, a); return k.fetchall() if k.description else k.rowcount
        finally: c.close()
    P.sql = sql

    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **b): super().__init__(*a, directory=raiz, **b)
        def log_message(s, *a): pass
        def sai(s, cod, corpo=b'', tipo='application/json'):
            if not isinstance(corpo, bytes): corpo = json.dumps(corpo, default=str).encode()
            s.send_response(cod); s.send_header('Content-Type', tipo); s.send_header('Content-Length', str(len(corpo))); s.end_headers(); s.wfile.write(corpo)
        def do_GET(s): return s.vai('GET') if s.path.startswith('/ponte/') else super().do_GET()
        def do_POST(s): s.vai('POST')
        def do_PATCH(s): s.vai('PATCH')
        def do_DELETE(s): s.vai('DELETE')
        def vai(s, m):
            corpo = s.rfile.read(int(s.headers.get('Content-Length') or 0)); u = urllib.parse.urlsplit(s.path[6:]); eu = s.headers['X-Eu']
            P.log.append((eu, m, u.path + ('?' + u.query if u.query else '')))
            try: c = con(eu)
            except Exception as e: return s.sai(500, {'message': str(e)})
            try:
                k = c.cursor()
                (s.arquivo if u.path.startswith('/storage') else s.tabela)(k, m, u, corpo, eu)
            except psycopg2.Error as e:
                cod = e.pgcode or ''
                st = int(cod[2:]) if cod.startswith('PT') else {'42501': 403, '23505': 409, '42P01': 404, '42883': 404}.get(cod, 400)
                s.sai(st, {'code': cod, 'message': str(e).split('\n')[0]})
            finally: c.close()
        def tabela(s, k, m, u, corpo, eu):
            nome = u.path.split('/')[3]
            if nome == 'rpc':
                fn = u.path.split('/')[4]; a = json.loads(corpo or b'{}'); assert fn.startswith('memoria_') and fn.replace('_', '').isalpha()
                v = [json.dumps(x) if isinstance(x, (dict, list)) else x for x in a.values()]
                k.execute('select to_jsonb(public.%s(%s))' % (fn, ', '.join('"%s" => %%s' % n for n in a)), v)
                return s.sai(200, k.fetchone()[0])
            assert nome in TAB
            onde, val, ordem, lim, off = [], [], '', 1000, 0
            for n, v in urllib.parse.parse_qsl(u.query):
                if n in ('select', 'on_conflict'): continue
                if n == 'order': ordem = ' order by ' + ', '.join('"%s"%s' % (x.split('.')[0], ' desc' if x.endswith('.desc') else '') for x in v.split(','))
                elif n == 'limit': lim = int(v)
                elif n == 'offset': off = int(v)
                elif v.startswith('in.('): onde.append('"%s"::text = any(%%s)' % n); val.append(v[4:-1].split(','))
                else: op, x = v.split('.', 1); onde.append('"%s"::text %s %%s' % (n, {'eq': '=', 'neq': '<>'}[op])); val.append(x)
            w = (' where ' + ' and '.join(onde)) if onde else ''
            if m == 'GET': k.execute('select to_jsonb(t) from public.%s t%s%s limit %d offset %d' % (nome, w, ordem, lim, off), val); return s.sai(200, [r[0] for r in k.fetchall()])
            d = json.loads(corpo)
            if m == 'POST':
                cols = list(d); q = 'insert into public.%s (%s) values (%s)' % (nome, ', '.join('"%s"' % x for x in cols), ', '.join(['%s'] * len(cols)))
                if 'on_conflict' in u.query: q += ' on conflict (campaign_id,user_id,kind) do update set ' + ', '.join('"%s"=excluded."%s"' % (x, x) for x in cols)
                k.execute(q + ' returning to_jsonb(%s)' % nome, [json.dumps(x) if isinstance(x, dict) else x for x in d.values()])
            else: k.execute('update public.%s set %s%s returning to_jsonb(%s)' % (nome, ', '.join('"%s"=%%s' % x for x in d), w, nome), [json.dumps(x) if isinstance(x, dict) else x for x in d.values()] + val)
            r = [x[0] for x in k.fetchall()]
            s.sai(200, r) if 'representation' in (s.headers.get('Prefer') or '') else s.sai(201)
        def arquivo(s, k, m, u, corpo, eu):
            p = urllib.parse.unquote(u.path)[len('/storage/v1/object/'):]
            if p.startswith('list/'):
                b = json.loads(corpo); pre = b.get('prefix', ''); k.execute('select name from storage.objects where bucket_id=%s and left(name,%s)=%s order by name', [p[5:], len(pre), pre])
                vis = {}
                for (n,) in k.fetchall(): r = n[len(pre):]; vis.setdefault(r.split('/')[0], None if '/' in r else n)
                l = [{'name': n, 'id': i} for n, i in vis.items()]; o = b.get('offset', 0); return s.sai(200, l[o:o + b.get('limit', 100)])
            p = p.replace('authenticated/', '', 1); balde, _, nome = p.partition('/')
            if m == 'GET':
                k.execute('select 1 from storage.objects where bucket_id=%s and name=%s', [balde, nome])
                return s.sai(200, *P.arq[(balde, nome)]) if k.fetchone() else s.sai(400, {'statusCode': '404', 'error': 'not_found'})
            if m == 'DELETE':
                ns = [nome] if nome else json.loads(corpo)['prefixes']; k.execute('delete from storage.objects where bucket_id=%s and name = any(%s) returning name', [balde, ns]); f = [x[0] for x in k.fetchall()]
                for n in f: P.arq.pop((balde, n), None)
                return s.sai(200 if f or not nome else 400, [{'name': n} for n in f])
            md = json.dumps({'size': len(corpo)}); q = 'insert into storage.objects (bucket_id,name,metadata) values (%s,%s,%s)'
            if s.headers.get('x-upsert') == 'true': q += ' on conflict (bucket_id,name) do update set metadata=excluded.metadata'
            k.execute(q, [balde, nome, md]); P.arq[(balde, nome)] = (corpo, s.headers.get('Content-Type') or 'application/octet-stream'); s.sai(200, {'Key': p})

    def foto(balde, nome, dados, tipo='image/png'):
        sql('insert into storage.objects (bucket_id,name,metadata) values (%s,%s,%s) on conflict do nothing', balde, nome, json.dumps({'size': len(dados)})); P.arq[(balde, nome)] = (dados, tipo)
    P.foto = foto
    def mesas():
        for c, a, n in [(C1, 'demo', 'Os Sinos de Sinoeira'), (C2, 'demo2', 'A Cripta de Valdorn')]: sql('insert into public.campaigns (id,owner,adv_id,name) values (%s,%s,%s,%s) on conflict do nothing', c, U['mestre'], a, n)
        for n in ['bia', 'caio', 'davi', 'lia']: sql('insert into public.members values (%s,%s,%s),(%s,%s,%s) on conflict do nothing', C1, U[n], n.capitalize(), C2, U[n], n.capitalize())
    def zera():
        mesas()
        sql("set session_replication_role=replica; delete from public.mem_versoes; delete from public.mem_lotes; delete from public.pdocs; delete from storage.objects" + ('; delete from public.mem_exclusoes' if sql("select to_regclass('public.mem_exclusoes') is not null")[0][0] else '') if com_memoria else "delete from public.pdocs; delete from storage.objects"); P.arq.clear()
    P.zera = zera
    def doc(quem, k='memory'):
        r = sql('select data from public.pdocs where campaign_id=%s and user_id=%s and kind=%s', C1, U[quem], k); return r[0][0] if r else None
    P.doc = doc
    def poe(quem, k, data): sql('insert into public.pdocs (campaign_id,kind,data) values (%s,%s,%s) on conflict (campaign_id,user_id,kind) do update set data=excluded.data', C1, k, json.dumps(data), quem=quem)
    P.poe = poe
    try:
        pg(BIN + '/initdb', '-A', 'trust', '-D', D + '/db')
        pg(BIN + '/pg_ctl', '-D', D + '/db', '-o', "-k %s -c listen_addresses='' -c fsync=off" % D, '-l', D + '/log', '-w', 'start')
        pg(BIN + '/psql', '-h', D, '-q', '-d', 'postgres', '-c', 'create database teste')
        for i, f in enumerate(sqls):
            shutil.copy(f, D + '/%d.sql' % i); os.chmod(D + '/%d.sql' % i, 0o644)
            pg(BIN + '/psql', '-h', D, '-q', '-v', 'ON_ERROR_STOP=1', '-d', 'teste', '-f', D + '/%d.sql' % i)
        for n, i in U.items(): sql('insert into auth.users values (%s,%s)', i, n + '@exemplo.invalid')
        mesas()
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        P.base = 'http://127.0.0.1:%d/' % srv.server_address[1]
        ler = lambda f: open(AQUI + '/' + f, encoding='utf-8').read()
        P.init = ler('falso-dados.js') + ler('falso.js') + ";try{sessionStorage.setItem('cdm-lobby','1')}catch(e){};" + JS
        yield P
    finally:
        if srv: srv.shutdown()
        subprocess.run(['runuser', '-u', 'postgres', '--', BIN + '/pg_ctl', '-D', D + '/db', '-m', 'immediate', 'stop'], capture_output=True); shutil.rmtree(D, ignore_errors=True)
