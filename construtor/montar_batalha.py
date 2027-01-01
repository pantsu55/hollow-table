#!/usr/bin/env python3
"""Monta batalha.html: a página do combate (../combate, sem mudar nada lá) adaptada para rodar no mapa do construtor.
Uso: python3 montar_batalha.py <pasta de saída>. Cada troca é conferida: se o combate mudar um destes trechos, o programa para e avisa."""
import os, shutil, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); SAIDA = sys.argv[1]; V = '/tmp/vila'
TRES = V + '/three-r128'; guarda = None
if os.path.isdir(TRES): guarda = '/tmp/three-r128-guardado'; shutil.rmtree(guarda, True); shutil.copytree(TRES, guarda)
shutil.rmtree(V, True); shutil.copytree(AQUI + '/../combate', V)
if guarda: shutil.copytree(guarda, TRES)
subprocess.run(['python3', V + '/montar_pagina.py'], check=True, stdout=subprocess.DEVNULL)
p = open(V + '/index.html').read()
def troca(a, b, n=1):
    global p
    q = p.count(a); assert q == n, 'o combate mudou: esperava %d, achei %d de %r' % (n, q, a[:90]); p = p.replace(a, b)
# regras: a borda com parede fecha o passo, o salto e o ataque corpo a corpo
troca("var tb = info(nx, nz); if (tb.obstaculo || (!tb.andar && !tb.agua && !u.voa)) continue;", "var tb = info(nx, nz); if (window.__muro(c.x, c.z, nx, nz)) continue; if (tb.obstaculo || (!tb.andar && !tb.agua && !u.voa)) continue;")
troca("var tg = info(gx, gz), og = ocup(gx, gz);", "if (window.__muro(gx - sx, gz - sz, gx, gz) || window.__muro(gx, gz, lx, lz)) break; var tg = info(gx, gz), og = ocup(gx, gz);")
troca("function adjacente(a, b, ha, hb) { return ", "function adjacente(a, b, ha, hb) { return !window.__muro(a.x, a.z, b.x, b.z) && ")
# visão: o raio para na parede
troca("  if(tmx<tmz){x+=sx;t0=tmx;tmx+=tdx}else{z+=sz;t0=tmz;tmz+=tdz}\n  if(x<0||z<0", "  if(tmx<tmz){if(window.__tapa(x,z,x+sx,z,ay+dy*tmx))return false;x+=sx;t0=tmx;tmx+=tdx}else{if(window.__tapa(x,z,x,z+sz,ay+dy*tmz))return false;z+=sz;t0=tmz;tmz+=tdz}\n  if(x<0||z<0")
# terreno, nomes e luzes do cenário
troca("dif=/crate|roof/i.test(t.top)||", "dif=!!t.dif||/crate|roof/i.test(t.top)||")
troca("soTerra:!!magicoEm('terra',x,z)&&", "soTerra:!t.dif&&!!magicoEm('terra',x,z)&&")
troca("(NAMES[tl.top]||'—')", "(tl.nome||NAMES[tl.top]||'—')"); troca("(NAMES[tl.top]||'')", "(tl.nome||NAMES[tl.top]||'')")
troca("LUZ_CHAO.forEach(function(c,i){poe(c,c.tipo,", "LUZ_CHAO.forEach(function(c,i){if(c.cenario)return;poe(c,c.tipo,")
troca("MAPA.inicio({luz:function(nome,tipo){", "MAPA.inicio({luzFixa:function(x,z,tipo){LUZ_CHAO.push({x:x,z:z,tipo:tipo,dono:null,cenario:1})},luz:function(nome,tipo){")
troca("LUZTX.needsUpdate=true;luzVis=false}", "LUZTX.needsUpdate=true;window.__CEN.luz(d,V.COLS,V.ROWS,luzBat);luzVis=false}")
# câmera: mapas maiores que a vila
troca("function focus(u){target.tx=Math.max(-6,Math.min(6,", "var LIX=Math.max(6,V.COLS/2-1),LIZ=Math.max(6,V.ROWS/2-1);\nfunction focus(u){target.tx=Math.max(-LIX,Math.min(LIX,")
troca("target.tz=Math.max(-6,Math.min(6,V.WZ(u.z)+.5));target.ty=Math.min(2.2,", "target.tz=Math.max(-LIZ,Math.min(LIZ,V.WZ(u.z)+.5));target.ty=Math.min(12,")
troca("target.tx=Math.max(-7,Math.min(7,", "target.tx=Math.max(-LIX-1,Math.min(LIX+1,", 2); troca("target.tz=Math.max(-7,Math.min(7,", "target.tz=Math.max(-LIZ-1,Math.min(LIZ+1,", 2)
# desenho: o cenário vem do construtor
troca("var terrain=buildTerrain();", "var terrain=[];"); troca("terrain:terrain,props:props,stage:stage,fail:fail,msg:msg,corners:corners};", "terrain:terrain,props:props,stage:stage,fail:fail,msg:msg,corners:corners};window.__CEN.liga(window.__V);")
troca("renderer.render(scene,cam);requestAnimationFrame(frame);", "window.__CEN.quadro(n,U,mostraU);requestAnimationFrame(frame);")
i = p.index('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js">'); j = p.index('</script>', i) + 9
p = p[:j] + ''.join('\n<script src="%s"></script>' % f for f in ('mapa.js', 'arte.js', 'moveis.js', 'motor.js', 'batalha.js')) + p[j:]
ini = open(V + '/inicio.js').read(); assert p.count(ini) == 1
p = p.replace(ini, "function __inicio(){\n" + ini + "\n}\nHTBatalha.imagens().then(function(){if(HTBatalha.prepara(MAPAS))__inicio();else{var m=document.getElementById('msg');m.style.display='';m.textContent='Abra a batalha pelo construtor de mapas.'}}).catch(function(e){console.error(e);var m=document.getElementById('msg');m.style.display='';m.textContent='Não consegui preparar o mapa. Volte ao construtor e tente de novo.'});")
p = p.replace('<title>Batalha na Vila</title>', '<title>Batalha de teste</title>')
open(SAIDA + '/batalha.html', 'w').write(p); print('batalha.html', len(p) // 1024, 'KB')
