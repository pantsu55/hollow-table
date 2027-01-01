import sys
sys.path.insert(0,'/tmp/vila/fonte_px')
from glifos import *
from PIL import Image
def mascara_num(s):
    W=len(s)*8-1;H=10;m=[[0]*W for _ in range(H)]
    for i,ch in enumerate(s):
        g=DIG[ch]
        for y,row in enumerate(g):
            for x,c in enumerate(row):
                if c=='#':m[y][i*8+x]=1
    return m
def mascara_txt(s):
    cols=[];H=12  # 3 acento + 7 letra + 2 cedilha
    for ch in s:
        base,ac,ced=ch,None,False
        if ch in COMP: base,ac=COMP[ch]
        if ch=='Ç': base,ced='C',True
        g=LET.get(base,LET['?']);w=len(g[0])
        bloco=[[0]*w for _ in range(H)]
        for y,row in enumerate(g):
            for x,c in enumerate(row):
                if c=='#':bloco[y+3][x]=1
        if ac:
            a=ACENTO[ac];aw=len(a[0]);ox=(w-aw)//2+(1 if ac=='´' and w>=5 else 0)
            if ac=='`':ox=(w-aw)//2
            for y,row in enumerate(a):
                for x,c in enumerate(row):
                    if c=='#' and 0<=ox+x<w:bloco[y][ox+x]=1
        if ced:
            bloco[10][2]=1;bloco[11][1]=1;bloco[11][2]=1
        cols.append(bloco)
    W=sum(len(b[0])+1 for b in cols)-1
    m=[[0]*W for _ in range(H)];x0=0
    for b in cols:
        for y in range(H):
            for x in range(len(b[0])):
                if b[y][x]:m[y][x0+x]=1
        x0+=len(b[0])+1
    return m
def pinta(m,pal,borda=(22,15,30)):
    H=len(m);W=len(m[0]);im=Image.new('RGBA',(W+2,H+2),(0,0,0,0));px=im.load()
    for y in range(H):
        for x in range(W):
            if m[y][x]:
                for dy in(-1,0,1):
                    for dx in(-1,0,1):
                        px[x+1+dx,y+1+dy]=borda+(255,)
    for y in range(H):
        for x in range(W):
            if m[y][x]:px[x+1,y+1]=pal(y,H)+(255,)
    return im
def branco(y,H):
    t=y/(H-1)
    return (255,255,255) if t<.3 else (238,242,255) if t<.6 else (205,214,240) if t<.8 else (170,182,222)
def verde(y,H):
    t=y/(H-1)
    return (232,255,214) if t<.3 else (176,244,150) if t<.6 else (118,220,104) if t<.8 else (70,178,88)
def cor(c):
    def f(y,H):
        t=(y-3)/6 if H==12 else y/(H-1)
        k=max(0,min(1,t))
        if k<.35: return tuple(int(v+(255-v)*.55) for v in c)
        if k<.7: return c
        return tuple(int(v*.78) for v in c)
    return f
amostras=[pinta(mascara_num('0123456789'),branco),pinta(mascara_num('27'),branco),pinta(mascara_num('14'),verde),
 pinta(mascara_txt('CRÍTICO!'),cor((255,216,74))),pinta(mascara_txt('ERROU'),cor((216,212,238))),pinta(mascara_txt('ABENÇOADO'),cor((255,240,160))),
 pinta(mascara_txt('LETÁRGICO'),cor((201,198,232))),pinta(mascara_txt('ESTÁVEL · RESISTE!'.replace('·','')),cor((138,240,160))),pinta(mascara_txt('PASSOS LONGOS'),cor((255,240,160))),pinta(mascara_txt('ÃÂÀÉÊÍÓÔÕÚÇ'),cor((255,255,255)))]
Wt=max(a.width for a in amostras)*4+20;Ht=sum(a.height*4+8 for a in amostras)+12
out=Image.new('RGBA',(Wt,Ht),(58,70,96,255));y=6
for a in amostras:
    b=a.resize((a.width*4,a.height*4),Image.NEAREST);out.paste(b,(10,y),b);y+=b.height+8
out.save('/tmp/vila/ui/fonte_prova.png');print(out.size)
