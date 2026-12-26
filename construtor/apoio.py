"""O que os testes e as capas têm em comum: onde achar o three.js e o Chromium, e um servidor desta pasta."""
import functools, glob, http.server, os, shutil, subprocess, tempfile, threading
AQUI = os.path.dirname(os.path.abspath(__file__))
def three():
    """three.js r128: procura nas cópias já baixadas; se não houver, baixa pelo npm."""
    for c in (os.environ.get('THREE', ''), '/tmp/ht-construtor/three.min.js', '/tmp/vila/three-r128/build/three.min.js', '/tmp/maps/three.min.js'):
        if c and os.path.isfile(c): return open(c).read()
    d = tempfile.mkdtemp(); subprocess.run('npm pack three@0.128.0 && tar xzf three-0.128.0.tgz', shell=True, check=True, cwd=d, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.makedirs('/tmp/ht-construtor', exist_ok=True); shutil.copy(d + '/package/build/three.min.js', '/tmp/ht-construtor/three.min.js'); return open('/tmp/ht-construtor/three.min.js').read()
def chromium(p):
    q = os.environ.get('CHROMIUM') or (sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')) or [None])[-1]
    return p.chromium.launch(executable_path=q, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
def serve(pasta=AQUI):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=pasta)); threading.Thread(target=s.serve_forever, daemon=True).start(); return 'http://127.0.0.1:%d' % s.server_address[1]
