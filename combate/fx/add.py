import sys, json, shutil
from PIL import Image
nome, blob, w, h, n, fps, ax, ay, loop = sys.argv[1:10]
src = '/tmp/claude-tool-results/0602b9a2-3f67-594a-8446-55ce1d7765ed/' + blob
im = Image.open(src); assert im.mode == 'RGBA', im.mode
w, h, n = int(w), int(h), int(n)
cols = im.size[0] // w; rows = im.size[1] // h
assert cols * w == im.size[0] and rows * h == im.size[1] and cols * rows >= n, (im.size, cols, rows)
shutil.copy(src, f'/tmp/vila/fx/{nome}.png')
m = json.load(open('/tmp/vila/fx/meta.json'))
m[nome] = {'w': w, 'h': h, 'n': n, 'fps': int(fps), 'ax': int(ax), 'ay': int(ay), 'loop': loop == 'loop', 'cols': cols}
json.dump(m, open('/tmp/vila/fx/meta.json', 'w'), indent=0)
print(nome, im.size, cols, 'x', rows)
