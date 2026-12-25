# Mapa de teste da etapa 9 (9ª parte): Maremoto e Fingir Morte
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin C':4}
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
    for n in ('Goblin A','Goblin B','Goblin C'): reset(n,200)
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(2,5),'Goblin A':(5,5),'Goblin B':(9,5),'Goblin C':(9,7)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); ev("window.__opcaoR=[]"); semfaces(); slots()
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('as magias estão na ficha da Maga', G("return G.U[0].fi.magias"), ['maremoto','fingir-morte'])

# ---------------- Maremoto ----------------
vez('Maga'); poe('Goblin A',0,9); poe('Goblin B',9,5); poe('Goblin C',9,7); d20(1,20,1,1); faces(4,4,4,4); conj('Maga','maremoto',None,[9,6])
confere('espaço gasto', G("return G.U[0].slots[3]"), 3)
confere('B falhou: 4d8 = 16, caído', (200-hp('Goblin B'),'caido' in ef('Goblin B')), (16,True))
confere('A, longe, não sofreu', (hp('Goblin A'),'caido' in ef('Goblin A')), (200,False))
confere('4º círculo: 5d8', G("var u=G.U[0];u.circEsc={id:'maremoto',c:4};var x=G.mgDe(u,'maremoto').dano;u.circEsc=null;return x"), '5d8')
confere('Maremoto não usa concentração', G("return !G.U[0].conc"), True)

# ---------------- Fingir Morte ----------------
volta(); vez('Maga'); poe('Guerreiro',4,5); G("G.U[1].ef.envenenado={}")
conj('Maga','fingir-morte','Guerreiro')
confere('Fingir Morte: espaço gasto e efeitos', G("return [G.U[0].slots[3],!!G.U[1].ef.fingeMorte,!!G.U[1].ef.cego,!!G.U[1].ef.incapacitado,!!G.U[1].ef.envenenado]"), [3,True,True,True,False])
confere('deslocamento 0', G("return G.deslocPes(G.U[1])"), 0)
confere('resistência a tudo menos psíquico', (G("return B5.dano(10,'cortante',G.U[1].fi,G.U[1].ef).r"),G("return B5.dano(10,'psíquico',G.U[1].fi,G.U[1].ef).r")), ('resiste',''))
G("G.menu()"); confere('item Acordar aparece e funciona', item('Acordar Guerreiro')[0], True)
escolhe('Acordar Guerreiro'); espera(900); pronto()
confere('acordou: sem efeitos e anda de novo', (G("return !G.U[1].ef.fingeMorte&&!G.U[1].ef.cego&&!G.U[1].ef.incapacitado"),G("return G.deslocPes(G.U[1])>0")), (True,True))
print('FIM')
