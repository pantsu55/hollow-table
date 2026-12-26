#!/usr/bin/env python3
"""Gera as capas dos tipos de mapa (capas/*.webp) com o próprio motor. Uso: python3 capas.py [pasta com three.min.js]"""
import base64, io, os, sys
from playwright.sync_api import sync_playwright
from PIL import Image
A = os.path.dirname(os.path.abspath(__file__)); THREE = open((sys.argv[1] if len(sys.argv) > 1 else '/tmp/maps') + '/three.min.js').read()
CAPAS = {'vilarejo': (42, 1, 0, .6, 'dia'), 'cidade': (3, 0, 0, 1, 'dia'), 'masmorra': (3, 0, 0, 1, ''), 'caverna': (4, 0, 0, 0, ''), 'floresta': (9, 0, 0, 0, 'dia'), 'riacho': (2, 0, 0, 0, 'dia'), 'taverna': (2, 0, 0, 0, 'noite'), 'livre': (1, 0, 0, 0, 'dia')}
HTML = '<!doctype html><meta charset=utf8><style>body{margin:0;background:%s}#p{position:fixed;inset:0}canvas{position:absolute;left:0;top:0;image-rendering:pixelated}</style><div id=p></div>' + ''.join('<script>%s</script>' % s for s in [THREE] + [open(A + '/' + f).read().replace('</script', '<\\/script') for f in ('mapa.js', 'arte.js', 'moveis.js', 'motor.js', 'gera.js')])
os.makedirs(A + '/capas', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'), args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for t, (s, k, x, z, luz) in CAPAS.items():
        c = b.new_page(viewport={'width': 960, 'height': 640}); fundo = {'masmorra': '#0d0c14', 'caverna': '#0d0c14', 'taverna': 'linear-gradient(#060a17,#17213f)'}.get(t, 'linear-gradient(#1a2140,#5a5f8a)')
        c.set_content(HTML.replace("background:%s", "background:" + fundo, 1))
        c.evaluate("""([t,s,k,x,z,luz])=>HTMotor.abre(document.getElementById('p')).then(V=>{var m=HTGera.gera(t,{semente:s,tam:k});if(luz)m.luz=luz;V.usa(m);if(m.abre){V.aberta=m.abre;V.mostra()}V.C.PX=t==='livre'?2:t==='cidade'||t==='vilarejo'?1:1;V.C.tx=x;V.C.tz=z;V.C.ty=t==='cidade'?3:1.5;V.vista.grade=t==='livre'?1:0;V.quadro(1000);V.quadro(1100)})""", [t, s, k, x, z, luz])
        c.wait_for_timeout(150); im = Image.open(io.BytesIO(c.screenshot())).convert('RGB'); w = {'vilarejo': 960, 'cidade': 900, 'livre': 960}.get(t, 780); h = w * 2 // 3; im = im.crop(((960 - w) // 2, (640 - h) // 2, (960 + w) // 2, (640 + h) // 2)).resize((540, 360), Image.LANCZOS); im.save(A + '/capas/' + t + '.webp', quality=84, method=6); print(t, os.path.getsize(A + '/capas/' + t + '.webp') // 1024, 'KB'); c.close()
    b.close()
