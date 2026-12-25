# Mapa de teste da etapa 9 (3ª parte): Fome de Hadar e Névoa Fétida
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3}
def hp(n): return U(n)['hp']
def reset(n,v=None):
    G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=%s;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.interacao=true;g.largadas={};g.spr.visible=true;g.mov=60;G.orderBar()"%(N[n],v or "g.fi.pv"))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+(r.mod||0)}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def opcao(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def slots(): G("G.U[0].slots={1:4,2:9,3:4,4:2};G.U[0].slotsMax={1:4,2:9,3:4,4:2}")
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def volta():
    for n in ('Maga','Guerreiro'): reset(n)
    for n in ('Goblin A','Goblin B'): reset(n,200)
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(8,5),'Goblin A':(9,5),'Goblin B':(12,8)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); ev("window.__opcaoR=[]"); semfaces(); slots()
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias"), ['fome-hadar','nevoa-fetida'])
zhp=G("return G.U[1].hpMax")

# ---------------- Fome de Hadar ----------------
vez('Maga'); conj('Maga','fome-hadar',None,[8,5])
confere('concentração, espaço de 3º círculo e escuridão', G("return [G.U[0].conc.efeito,G.U[0].slots[3],G.trevaEm?G.trevaEm(8,5):true]"), ['treva',3,True])
confere('quem está dentro NÃO sofre dano ao conjurar', (hp('Guerreiro'),hp('Goblin A')), (zhp,200))
faces(3,4); vez('Guerreiro')
confere('começa o turno dentro: 2d6 de frio (7)', hp('Guerreiro'), zhp-7)
faces(2,3); G("G.U[1].acao=true"); escolhe('Encerrar turno'); espera(500); pronto()
confere('termina o turno dentro: 2d6 de ácido (5)', hp('Guerreiro'), zhp-12)
confere('quem está fora não sofre', hp('Goblin B'), 200)
poe('Guerreiro',8,0); faces(6,6); vez('Guerreiro')
confere('fora da esfera, no começo do turno: nada', hp('Guerreiro'), zhp-12)
# goblin A (dentro) no começo do turno
faces(1,1); vez('Goblin A')
confere('o goblin dentro leva frio no começo do turno', (hp('Goblin A')<=198,logtem('começa o turno no vazio')), (True,True))
G("G.fimConc(G.U[0],'t')"); espera(600); pronto(); h0=hp('Goblin A'); faces(6,6); vez('Goblin A'); espera(600)
confere('acabando a concentração, a escuridão e o dano somem', hp('Goblin A'), h0)

# ---------------- Névoa Fétida ----------------
volta(); vez('Maga'); conj('Maga','nevoa-fetida',None,[8,5])
confere('concentração, espaço e névoa', G("return [G.U[0].conc.efeito,G.U[0].slots[3]]"), ['nevoa',3])
confere('sem dano ao conjurar e ninguém gasta a ação ainda', (hp('Guerreiro'),U('Guerreiro')['acao']), (zhp,True))
d20(1); vez('Guerreiro')
confere('Constituição falhou: gasta a ação no turno', U('Guerreiro')['acao'], False)
d20(20); vez('Goblin A')
confere('Constituição passou: age normalmente', U('Goblin A')['acao'], True)
G("G.U[2].fi.imune=(G.U[2].fi.imune||[]).concat(['veneno'])"); d20(1); vez('Goblin A')
confere('imune a veneno: nem rola e age normalmente', U('Goblin A')['acao'], True)
G("G.U[2].fi.imune=[]")
d20(1); vez('Goblin B')
confere('Goblin B fora da nuvem: age normalmente', U('Goblin B')['acao'], True)
G("G.fimConc(G.U[0],'t')"); poe('Goblin A',9,5); d20(1); vez('Goblin A')
confere('acabando a concentração, a nuvem some', U('Goblin A')['acao'], True)
print('FIM')
