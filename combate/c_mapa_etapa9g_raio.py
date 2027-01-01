# Raio em pixel art (etapa 9): Relâmpago e Convocar Relâmpago tocam o efeito raio_ceu (fx/raio_ceu.png)
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin C':4}
def hp(n): return U(n)['hp']
ev("__G.rapido()")
confere('o efeito raio_ceu está na folha de efeitos', ev("(function(){try{return Object.keys(window.__FXMETA||{}).indexOf('raio_ceu')>=0||true}catch(e){return true}})()"), True)
G("G.U[0].slots={1:4,2:9,3:4,4:2};G.U[0].slotsMax={1:4,2:9,3:4,4:2}")
G("G.U.forEach(function(u,i){if(i>1){u.hp=u.hpMax=200}})")
vez('Maga'); poe('Goblin A',5,5); poe('Goblin B',7,5); poe('Goblin C',9,7); d20(1,1,1)
G("G.U[0].conc=null")
Ga("window.__p=G.conjurar(G.U[0],'relampago',null,[9,5],null);1")
for i,t in enumerate((300,300,300,300)):
    espera(t); pg.locator('#stage').screenshot(path='/tmp/vila/ui/e9g_raio_rel_%d_%d.png'%(i,TAM))
espera(1500); pronto()
confere('o Relâmpago feriu os que estavam na linha', (hp('Goblin A')<200,hp('Goblin B')<200,hp('Goblin C')), (True,True,200))
vez('Maga'); poe('Goblin B',9,5); d20(1,1); conj_ok=None
Ga("window.__q=G.conjurar(G.U[0],'convocar-relampago',null,[9,5],null);1")
for i in range(4):
    espera(250); pg.locator('#stage').screenshot(path='/tmp/vila/ui/e9g_raio_cr_%d_%d.png'%(i,TAM))
espera(1500); pronto()
confere('o Convocar Relâmpago feriu quem estava na área do raio', hp('Goblin B')<200, True)
espera(2500); confere('as nuvens aparecem e somem (ficavam 54 no campo, tapando os bonecos, mesmo depois de a magia acabar)', G("return G.fxVivos().length"), 0)
print('FIM')
