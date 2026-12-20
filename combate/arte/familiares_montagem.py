import sys; sys.path.insert(0,'/home/claude/hollow-table/combate/arte')
from familiares import *
D='/root/.claude/projects/-home-claude/f94716a3-4efe-54ba-a94a-8bb2067d78e1/tool-results/mcp-PixelLab-blob-'
CONT={'idle':4,'walk':6,'atk':4,'hurt':4,'ko':4}
FONTES={
 'cr_cat':(('1797735697395-7givwd',44),('1797735772812-zlvtyf',44)),
 'cr_owl':(('1797736120948-673n04',48),('1797736124318-ei37sr',44)),
 'cr_bat':(('1797736134820-axmwsf',40),('1797736137932-fvb14k',40)),
 'cr_frog':(('1797736152187-o0zdvo',36),('1797736157064-xyd4ea',36)),
 'cr_rat':(('1797736160985-8krq5u',52),('1797736164195-mt4zdv',48)),
 'cr_spider':(('1797736171474-i4v4yi',40),('1797736174244-1r4p7r',40)),
 'cr_octopus':(('1797736320566-my3co8',40),('1797736324014-eu4vrr',40)),
 'cr_sea_horse':(('1797736326578-0evoe4',44),('1797736328772-itqxdb',44)),
 'cr_lizard':(('1797736203535-cn13e5',40),('1797736209064-48yoan',36)),
}
def lado(f):
    png,cell=f
    sh=extrai(D+png+'.png',cell); q=quadros(sh,cell,CONT)
    dx,dy=ancora(q['idle'])
    return {a:[cela(x,cell,dx,dy) for x in q[a]] for a in ANIMS}
def carrega(k):
    a,b=FONTES[k]; return lado(a),lado(b)
if __name__=='__main__':
    for k in FONTES:
        dl,ul=carrega(k)
        i=bbox_de(dl['idle']); j=bbox_de(ul['idle'])
        print(k,'DL',i,i[2]-i[0],'x',i[3]-i[1],'UL',j,j[2]-j[0],'x',j[3]-j[1])
import sys,json; sys.path.insert(0,'/tmp/work')
from fam_all import *
ALVO={'cr_cat':22,'cr_owl':17,'cr_bat':15,'cr_frog':12,'cr_rat':14,'cr_spider':12,'cr_lizard':15,'cr_octopus':24,'cr_sea_horse':15}
S=json.load(open('/tmp/vila/sheets.json'))
import os
os.makedirs('/tmp/work/folhas',exist_ok=True)
for k,al in ALVO.items():
    dl,ul=carrega(k)
    def lg(d):
        b=bbox_de(d['idle']); return max(b[2]-b[0],b[3]-b[1])
    s=al/((lg(dl)+lg(ul))/2)
    img,meta,bb=folha(dl,ul,s,DUR)
    img.save('/tmp/work/folhas/%s.png'%k)
    meta['src']=codifica(img); S[k]=meta
    print(k,round(s,2),bb[2]-bb[0],'x',bb[3]-bb[1],meta['top'],meta['por'])
json.dump(S,open('/tmp/vila/sheets.json','w'),separators=(',',':'))
