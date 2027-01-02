import json, sys, base64
L = open('/tmp/vila/original.html').read().split('\n')
motor = '\n'.join(L[296:456])
# mapas de teste (mapas.js): o mapa da vila vira o padrão e cada mapa de teste monta o seu chão (monta) e o elenco (def)
motor_txt = '\n'.join(L[297:455])
for a, b in [("terrain:terrain,props:props,", "terrain:terrain,props:props,refazTerreno:function(){terrain.forEach(function(m){scene.remove(m);m.geometry.dispose()});Object.keys(GEO).forEach(function(k){delete GEO[k]});var n=buildTerrain();terrain.length=0;n.forEach(function(m){terrain.push(m)})},"),
             ("var COLS=14,ROWS=14,M=[];", "var MAPA=(window.MAPAS&&MAPAS[window.__MAPA])||{id:'vila'};var COLS=MAPA.cols||14,ROWS=MAPA.rows||14,M=[];"),
             ("var ROAD=[{to:0,m:'rock'},{to:99,m:'dirt'}];", "var ROAD=[{to:0,m:'rock'},{to:99,m:'dirt'}];\nvar TREES=[],BARRELS=[],GRAMA=[{to:0,m:'rock'},{to:99,m:'grassLip'}],AGUA=[{to:99,m:'rock'}],CAIXOTE=[{to:1,m:'dirt'},{to:99,m:'crate'}];\nif(MAPA.monta)MAPA.monta({tile:tile,T_:T_,area:area,M:M,COLS:COLS,ROWS:ROWS,TREES:TREES,BARRELS:BARRELS,GRAMA:GRAMA,PEDRA:ROAD,AGUA:AGUA,CAIXOTE:CAIXOTE});else{"),
             ("var TREES=[[0,0]", "TREES.push.apply(TREES,[[0,0]"),
             ("[8,4]];\nTREES.forEach(function(q){M[q[0]][q[1]].tree=1;M[q[0]][q[1]].walk=false});\nvar BARRELS=[[3,5],[8,8],[11,5]];BARRELS.forEach(",
              "[8,4]]);\nBARRELS.push([3,5],[8,8],[11,5]);}\nTREES.forEach(function(q){M[q[0]][q[1]].tree=1;M[q[0]][q[1]].walk=false});\nBARRELS.forEach("),
             ("window.__V={scene:scene,", "window.__V={mapa:MAPA,scene:scene,")]:
    assert motor_txt.count(a) == 1, a
    motor_txt = motor_txt.replace(a, b)
assert L[66].startswith('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js">')
assert L[296] == '<script>' and L[455] == '</script>'

# casca nova (estrutura e estilos) com as fontes embutidas: Crimson Text e Source Sans 3 (OFL), recortadas para o português
def b64(p): return base64.b64encode(open(p, 'rb').read()).decode()
F = '/tmp/vila/fontes/'
faces = [('HT Crimson', 'crimson-400.woff', 400, 'normal'), ('HT Crimson', 'crimson-400i.woff', 400, 'italic'),
         ('HT Crimson', 'crimson-600.woff', 600, 'normal'), ('HT Source', 'source-600.woff', 600, 'normal'),
         ('HT Source', 'source-700.woff', 700, 'normal')]
fontes = '\n'.join('@font-face{font-family:"%s";src:url(data:font/woff;base64,%s) format("woff");font-weight:%d;font-style:%s;font-display:swap}'
                   % (fam, b64(F + arq), w, st) for fam, arq, w, st in faces)
cab = open('/tmp/vila/casca.html').read()
assert cab.count('/*__FONTES__*/') == 1
cab = cab.replace('/*__FONTES__*/', fontes)

# peças do editor de miniatura do app (etapa 5b): pecas.py gera pecas.js a partir de pecas/ (cópia de sprites/tactics do main)
import subprocess
subprocess.run(['python3', '/tmp/vila/pecas.py'], check=True)
folhas = open('/tmp/vila/folhas.js').read().replace('__FOLHAS__', open('/tmp/vila/sheets.json').read())
_fx = json.load(open('/tmp/vila/fx/meta.json'))
for _k, _v in _fx.items():
    _v['src'] = 'data:image/png;base64,' + b64('/tmp/vila/fx/%s.png' % _k)
    _v.pop('id', None)
folhas += '\n/* efeitos do PixelLab (VFX): folha, quadros, fps e âncora de cada um */\nvar FX=' + json.dumps(_fx, separators=(',', ':')) + ';\n'
folhas += '\n' + open('/tmp/vila/icones.js').read()
# tempo (etapa 5c): chuva forte, neve e névoa, ladrilhos de 96x96 feitos na bancada de efeitos do PixelLab (clima/meta.json)
_cl = json.load(open('/tmp/vila/clima/meta.json'))
for _k, _v in _cl.items():
    _v['src'] = 'data:image/png;base64,' + b64('/tmp/vila/clima/%s.png' % _k)
    _v.pop('efeito', None)
folhas += '\nvar CLIMA=' + json.dumps(_cl, separators=(',', ':')) + ';\n'
pag = (cab + '\n' + L[66] + '\n<script>\n' + folhas + '\n</script>\n<script>\n' + open('/tmp/vila/regras.js').read() + '\n</script>\n' +
       ''.join('<script>\n' + open('/tmp/vila/' + f).read().replace('</script', '<\\/script') + '\n</script>\n' for f in ('pecas.js', 'miniatura.js', 'blocos.js', 'criaturas.js', 'dados5e.js', 'fichas.js', 'troca.js', 'mapas.js')) +
       # o motor do mapa e o jogo só rodam depois da escolha do mapa (inicio.js): ficam guardados como texto
       '<script type="text/plain" id="js-motor">\n' + motor_txt + '\n</script>\n' +
       '<script type="text/plain" id="js-jogo">\n' + open('/tmp/vila/jogo.js').read().replace('</script', '<\\/script') + '\n</script>\n' +
       '<script>\n' + open('/tmp/vila/inicio.js').read() + '\n</script>\n')
# cabeçalho padrão (doctype, UTF-8 e ajuste de tela do iPad e do celular): index.html e teste.html saem iguais,
# para a prévia publicada ser exatamente a página que a bateria testa
orig = open('/tmp/vila/original.html').read()
pag = orig[:orig.index('<body>') + 6] + '\n' + pag + '\n</body></html>'
open('/tmp/vila/index.html', 'w').write(pag)
open('/tmp/vila/teste.html', 'w').write(pag)
print(len(pag) // 1024, 'KB')
