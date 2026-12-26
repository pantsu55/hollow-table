#!/usr/bin/env python3
"""Monta a pasta pronta para a prévia (ou para o site): o construtor e a batalha de teste.
Uso: python3 montar.py <pasta de saída>"""
import os, shutil, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); SAIDA = os.path.abspath(sys.argv[1]); assert SAIDA != AQUI, 'escolha outra pasta'
shutil.rmtree(SAIDA, True); os.makedirs(SAIDA + '/capas')
for f in ('index.html', 'estilo.css', 'fontes.css', 'mapa.js', 'arte.js', 'moveis.js', 'motor.js', 'gera.js', 'ui.js', 'batalha.js'): shutil.copy(AQUI + '/' + f, SAIDA)
for f in sorted(os.listdir(AQUI + '/capas')): shutil.copy(AQUI + '/capas/' + f, SAIDA + '/capas')
subprocess.run([sys.executable, AQUI + '/montar_batalha.py', SAIDA], check=True)
for r, _, l in os.walk(SAIDA):
    for f in sorted(l): print('%7d KB  %s' % (os.path.getsize(r + '/' + f) // 1024, os.path.relpath(r + '/' + f, SAIDA)))
