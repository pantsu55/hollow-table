# Mesa do mestre na ficha: condições, exaustão, descanso curto e longo, dado de vida
exec(open('/tmp/vila/c_cond_base.py').read())
G("G.abreFicha(G.U[0])"); espera(150); ev("document.querySelector('.mesa').open=true"); espera(80)
def bm(m,k=None): ev("document.querySelector('.mesa [data-m=%s]%s').click()"%(m,'' if k is None else '[data-k=\"%s\"]'%k)); espera(120)
confere('14 condições e 7 níveis', ev("[document.querySelectorAll('.mesa [data-m=cond]').length,document.querySelectorAll('.mesa [data-m=exa]').length]"), [14,7])
bm('cond','envenenado'); confere('põe', 'envenenado' in U('Zarek')['ef'], True); confere('segue aberta', ev("document.querySelector('.mesa').open"), True)
confere('marcado', ev("document.querySelector('.mesa [data-k=envenenado]').getAttribute('aria-pressed')"), 'true'); bm('cond','envenenado'); confere('tira', 'envenenado' in U('Zarek')['ef'], False)
bm('exa','2'); confere('exaustão', G("return G.U[0].ef.exaustao.nv"), 2)
G("var u=G.U[0];u.hp=10;u.rec.folego=0;u.rec.surto=0;u.rec.pocao=0;u.dv=5;G.abreFicha(u)"); espera(100)
bm('dv'); confere('dado de vida', (G("return G.U[0].dv"), U('Zarek')['hp']>=14), (4,True))
bm('desc','curto'); confere('curto', G("var r=G.U[0].rec;return [r.folego,r.surto,r.pocao]"), [1,1,0]); confere('curto não cura', U('Zarek')['hp']<49, True)
bm('desc','longo'); confere('longo', (U('Zarek')['hp'], G("return [G.U[0].ef.exaustao.nv,G.U[0].dv]")), (49,[1,5]))
# monstro: só condições
G("G.abreFicha(G.U[5])"); espera(100); confere('monstro sem descanso', ev("document.querySelectorAll('.mesa [data-m=desc]').length"), 0); bm('cond','atordoado'); confere('monstro atordoado', 'atordoado' in U('Goblin')['ef'], True)
# espaços de magia e pacto
G("var u=G.U[3];u.slots[1]=0;u.slots[2]=0;G.descansa(u,'curto')"); confere('curto não devolve espaços', U('Senna')['slots'], {'1':0,'2':0}); G("G.descansa(G.U[3],'longo')"); confere('longo devolve', U('Senna')['slots'], {'1':4,'2':2})
pg.keyboard.press('Escape')
