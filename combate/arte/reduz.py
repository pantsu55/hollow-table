from PIL import Image
from collections import Counter
import json
sh=Image.open('corvo_folha.png').convert('RGBA')
OUT=(2,1,1,255)
def cinza(p): r,g,b=p[:3]; return abs(r-g)<12 and abs(g-b)<12 and r>40
def red(f,k=3,u=2):
    big=f.resize((f.width*u,f.height*u),Image.NEAREST);W=big.width//k;H=big.height//k
    o=Image.new('RGBA',(W,H),(0,0,0,0))
    for y in range(H):
        for x in range(W):
            px=[big.getpixel((x*k+i,y*k+j)) for i in range(k) for j in range(k)]
            op=[p for p in px if p[3]]
            if len(op)<4: continue
            amar=[p for p in op if p[0]>200 and p[1]>200]
            if amar: o.putpixel((x,y),amar[0]);continue
            # prefere a cor do miolo (sem o contorno) quando há
            mi=[p[:3] for p in op if p[:3]!=OUT[:3]]
            c=Counter(mi if len(mi)*2>=len(op) else [p[:3] for p in op])
            o.putpixel((x,y),c.most_common(1)[0][0]+(255,))
    # contorno: pixel da borda do vulto vira preto (menos olho e perninhas cinza de 1 px)
    o2=o.copy();W,H=o.size
    a=lambda x,y: 0<=x<W and 0<=y<H and o.getpixel((x,y))[3]>0
    for y in range(H):
        for x in range(W):
            p=o.getpixel((x,y))
            if not p[3]: continue
            borda=not(a(x-1,y) and a(x+1,y) and a(x,y-1) and a(x,y+1))
            if not borda or (p[0]>200 and p[1]>200): continue
            fino=(not a(x-1,y) and not a(x+1,y)) or (not a(x,y-1) and not a(x,y+1))
            if cinza(p) and fino: continue
            o2.putpixel((x,y),OUT)
    return o2
meta=json.load(open('corvo_meta.json'))
novo=Image.new('RGBA',(512,640),(0,0,0,0))
for r in range(10):
    for c in range(8):
        f=sh.crop((c*64,r*64,c*64+64,r*64+64))
        if not f.getbbox(): continue
        novo.alpha_composite(red(f),(c*64+11,r*64+17))
novo.save('corvo_folha_p.png')
meta['top']=34; meta['por']=[22,27]
json.dump(meta,open('corvo_meta_p.json','w'))
print(novo.crop((0,0,64,64)).getbbox())
bg=Image.new('RGBA',novo.size,(95,150,70,255));bg.alpha_composite(novo);bg.resize((1024,1280),Image.NEAREST).save('/tmp/claude-0/-home-claude/006f6d43-ea94-5e7d-9693-3017eeec8ce6/scratchpad/corvo_p_prev.png')
