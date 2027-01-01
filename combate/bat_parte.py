"""Bateria em partes (cada chamada roda os cenários de I a J da lista da bateria, com os extras no fim).
Uso: python3 /tmp/vila/bat_parte.py I J [extras...]; com I=-1 roda só os testes de node."""
import subprocess, sys
src = open('/tmp/vila/bateria.py').read()
ns = {}
exec(src[:src.index('extra =')], ns)
T = ns['TESTES'] + [t for t in sys.argv[3:] if t not in ns['TESTES']]
i, j = int(sys.argv[1]), int(sys.argv[2])
if i < 0:
    for nd in ('t_fichas', 't_blocos'):
        p = subprocess.run(['node', '/tmp/vila/%s.js' % nd], capture_output=True, text=True)
        print(('OK      ' if p.returncode == 0 else 'FALHOU  ') + nd + ' (node)')
    sys.exit(0)
for t in T[i:j]:
    try:
        p = subprocess.run(['python3', '/tmp/vila/teste.py', '/tmp/vila/teste.html', '/tmp/vila/ui/b_%s.png' % t, '/tmp/vila/%s.py' % t], capture_output=True, text=True, timeout=1200)
        out, rc = p.stdout + p.stderr, p.returncode
    except subprocess.TimeoutExpired:
        out, rc = 'travou (tempo esgotado)', 1
    ruins = [l for l in out.splitlines() if 'GPU stall' not in l and (l.startswith('ERR ') or l.startswith('error ') or 'Traceback' in l or 'travou' in l)]
    print(('OK      ' if not ruins and rc == 0 else 'FALHOU  ') + t)
    for l in ruins[:6]: print('        ' + l[:200])
print('total', len(T))
