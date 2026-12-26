#!/usr/bin/env python3
"""Joga batalhas automáticas em mapas sorteados, na página batalha.html (monte antes com montar_batalha.py).
Os heróis encerram o turno ou atacam quem estiver ao lado; os monstros usam a IA do jogo. Confere erros, tempo e paredes.
Uso: python3 teste_batalha.py [endereço da pasta] [rodadas]"""
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8791/c'; ROD = int(sys.argv[2]) if len(sys.argv) > 2 else 3
THREE = open('/tmp/maps/three.min.js').read(); CASOS = [('vilarejo', 42, 0), ('cidade', 3, 0), ('masmorra', 3, 0), ('caverna', 4, 0), ('floresta', 9, 1), ('riacho', 2, 0), ('taverna', 2, 0), ('masmorra', 8, 1)]
def mapa(t, s, k): return subprocess.run(['node', '-e', "const G=require('./gera.js'),M=require('./mapa.js');process.stdout.write(M.grava(G.gera(%r,{semente:%d,tam:%d})))" % (t, s, k)], capture_output=True, text=True, check=True, cwd=__file__.rsplit('/', 1)[0] or '.').stdout
falhas = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for t, s, k in CASOS:
        x = b.new_context(viewport={'width': 900, 'height': 620}); x.route('**/three.min.js', lambda q: q.fulfill(body=THREE, content_type='text/javascript')); c = x.new_page(); er = []
        c.on('pageerror', lambda e: er.append(str(e)[:400])); c.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' and '404' not in m.text else None)
        c.add_init_script('try{localStorage.setItem("ht.teste",%s)}catch(e){}' % json.dumps(mapa(t, s, k))); c.goto(BASE + '/batalha.html'); c.wait_for_function('window.__G', timeout=60000); c.evaluate('__G.rapido();__G.auto(true)'); t0 = time.time(); turnos = 0; ult = None; parado = 0
        while time.time() - t0 < 100:
            e = c.evaluate('()=>{var e=__G.estado();if(__G.pergunta&&__G.pergunta())__G.responde(false);return e}')
            if e['rodada'] > ROD: break
            nome = (e['ativo'], e['rodada'])
            if nome != ult: turnos += 1; ult = nome; parado = 0
            else: parado += 1
            heroi = c.evaluate('()=>{var a=__G.U.filter(u=>u.name===__G.estado().ativo)[0];return a&&a.team==="a"}')
            if heroi and not e['busy']: c.evaluate('()=>__G.escolhe("Encerrar turno")')
            if parado > 160: er.append('parou em ' + str(e)); break
            c.wait_for_timeout(60)
        # ninguém pode ter atravessado parede: do começo ao fim, todo passo possível respeita __muro
        chk = c.evaluate("""()=>{var U=__G.U,ruim=0,n=0;U.forEach(function(u){if(u.morto)return;var L=0;try{L=__G.forca(function(f){return f.caminhosDe(u)})}catch(e){return}for(var k in L){var no=L[k];while(no&&no.ant){n++;if(__muro(no.ant.x,no.ant.z,no.x,no.z))ruim++;no=no.ant}}});return [n,ruim,U.map(u=>[u.name,u.hp])]}""")
        ms = c.evaluate("()=>{var a=performance.now();for(var i=0;i<10;i++)__cen.rende();return (performance.now()-a)/10}")
        ok = not er and chk[1] == 0; falhas += not ok; print('ok ' if ok else 'FALHA', t, s, 'turnos', turnos, 'rodada', e['rodada'], 'passos conferidos', chk[0], 'atravessou', chk[1], 'quadro %.0f ms' % ms, er[:3]); x.close()
    b.close()
print('batalhas ok' if not falhas else '%d com falha' % falhas); sys.exit(1 if falhas else 0)
