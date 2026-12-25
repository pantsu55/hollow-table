# Mapa de teste da etapa 9 (6ª parte): Passo Trovejante, Conjurar Rajada e Luz do Dia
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
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(12,1),'Goblin A':(4,5),'Goblin B':(3,7),'Goblin C':(8,5)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); ev("window.__opcaoR=[]"); semfaces(); slots()
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias"), ['passo-trovejante','conjurar-rajada','luz-dia'])

# ---------------- Passo Trovejante ----------------
vez('Maga'); d20(1,20); faces(5,5,5); conj('Maga','passo-trovejante',None,[8,8])
confere('Passo Trovejante: A falhou (15), B passou (metade, 7), C longe ileso', (hp('Goblin A'),hp('Goblin B'),hp('Goblin C')), (185,193,200))
confere('a Maga reapareceu a 27 m dali e gastou o espaço', G("return [G.U[0].x,G.U[0].z,G.U[0].slots[3]]"), [8,8,3])
confere('4º círculo: 4d10', G("var u=G.U[0];u.circEsc={id:'passo-trovejante',c:4};var x=G.mgDe(u,'passo-trovejante').dano;u.circEsc=null;return x"), '4d10')

# ---------------- Conjurar Rajada ----------------
volta(); vez('Maga'); poe('Guerreiro',0,9); poe('Goblin A',6,5); poe('Goblin B',3,9); poe('Goblin C',8,6); d20(1,20); faces(6,6,6); ev("window.__LOG=[]"); conj('Maga','conjurar-rajada',None,[9,5])
tp=G("return G.U[0].ultArma?G.U[0].ultArma.tipo:G.U[0].fi.armas[0].tipo")
confere('Conjurar Rajada: A falhou (18), C passou (9); B fora do cone', (hp('Goblin A'),hp('Goblin C'),hp('Goblin B')), (182,191,200))
confere('o dano segue o tipo da arma ('+str(tp)+')', logtem('de '+str(tp)), True)
confere('5º círculo: 5d8', G("var u=G.U[0];u.circEsc={id:'conjurar-rajada',c:5};var x=G.mgDe(u,'conjurar-rajada').dano;u.circEsc=null;return x"), '5d8')

# ---------------- Luz do Dia ----------------
volta(); vez('Maga'); n0=G("return (G.U[0].luzes||[]).length"); conj('Maga','luz-dia','Maga')
confere('Luz do Dia: a fonte entra em quem a carrega e o espaço se gasta', (G("return (G.U[0].luzes||[]).filter(function(l){return l.tipo==='diurna'}).length"),G("return G.U[0].slots[3]")), (1,3))
print('FIM')
