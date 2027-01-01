# Mapa de teste da etapa 9 (1ª parte): Relâmpago, Destruição Cegante, Proteção contra Energia e Contramágica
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
    reset('Goblin A',200); reset('Goblin B',200)
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(4,6),'Goblin A':(9,4),'Goblin B':(10,7)}.items(): poe(n,x,z)
    G("G.U[2].slots={2:3};G.U[3].slots={3:2,4:1,5:1}")
    ev("window.__LOG=[]"); ev("window.__opcaoR=[]"); semfaces(); slots()
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias"), ['relampago','destruicao-cegante','protecao-energia','contramagica','raio-ardente'])

# ---------------- Relâmpago ----------------
G("G.U[3].fi.magias=[]")   # sem Contramágica por enquanto
poe('Goblin A',8,5); poe('Goblin B',13,5); poe('Guerreiro',4,8)
vez('Maga')
# a linha sai da Maga (3,5) para a direita: A (8,5) e B (13,5) estão nela; o Guerreiro (4,8) não
d20(1,20); faces(3,3,3,3,3,3,3,3); conj('Maga','relampago',None,[4,5])
confere('Relâmpago: A falhou (24), B passou (metade, 12); o Guerreiro fora da linha ileso', (hp('Goblin A'),hp('Goblin B'),hp('Guerreiro')), (176,188,U('Guerreiro')['hpMax']))
confere('gastou um espaço de 3º círculo', G("return G.U[0].slots[3]"), 3)
confere('3º círculo: 8d6; 4º círculo: 9d6', G("var u=G.U[0];var a=G.mgDe(u,'relampago').dano;u.circEsc={id:'relampago',c:4};var b=G.mgDe(u,'relampago').dano;u.circEsc=null;return [a,b]"), ['8d6','9d6'])
# um alvo só fora da linha
volta(); G("G.U[3].fi.magias=[]"); poe('Goblin A',8,8); poe('Goblin B',12,3); vez('Maga'); d20(1,1); faces(6,6,6,6,6,6,6,6); conj('Maga','relampago',None,[4,5])
confere('ninguém na linha: ninguém leva dano', (hp('Goblin A'),hp('Goblin B')), (200,200))

# "The lightning ignites flammable objects in the area that aren't being worn or carried": o caixote em (10,2) está na linha
volta(); G("G.U[3].fi.magias=[]"); poe('Maga',3,2); vez('Maga')
confere('o caixote ainda não queima', G("return !!G.FOGO['10,2']"), False)
d20(20,20); conj('Maga','relampago',None,[4,2]); pronto()
confere('o Relâmpago põe fogo no caixote da linha', G("return !!G.FOGO['10,2']"), True)
G("G.apaga('10,2')"); confere('e a grama da linha não vira fogo', G("return Object.keys(G.FOGO).length"), 0)

# ---------------- Destruição Cegante ----------------
volta(); G("G.U[3].fi.magias=[]"); poe('Goblin A',4,5); vez('Maga')
conj('Maga','destruicao-cegante')
confere('Destruição Cegante: efeito pronto e concentração', G("return [!!G.U[0].ef.proxGolpe,G.U[0].conc.efeito]"), [True,'proxGolpe'])
confere('gastou um espaço de 3º círculo', G("return G.U[0].slots[3]"), 3)
# acerta o golpe (d20 15) e o alvo falha em Constituição (1)
d20(15,1); faces(4,4,4); Ga("await G.atacar(G.U[0],G.U[2],G.U[0].fi.armas[0])")
confere('o golpe causa os 3d8 radiante extras e deixa o alvo cego', (ef('Goblin A').count('cego'),hp('Goblin A')<190), (1,True))
confere('a concentração agora é do cego', G("return [G.U[0].conc.efeito,G.U[0].conc.alvos[0].name,G.U[0].ef.proxGolpe===undefined]"), ['cego','Goblin A',True])
G("G.fimConc(G.U[0],'t')"); confere('acabando a concentração, ele volta a enxergar', ef('Goblin A').count('cego'), 0)
# passa na Constituição: sem cegueira e a magia se gasta
volta(); G("G.U[3].fi.magias=[]"); poe('Goblin A',4,5); vez('Maga'); conj('Maga','destruicao-cegante')
d20(15,20); faces(4,4,4); Ga("await G.atacar(G.U[0],G.U[2],G.U[0].fi.armas[0])")
confere('passou na Constituição: sem cegueira (e o dano extra entrou)', (ef('Goblin A').count('cego'),hp('Goblin A')<190), (0,True))
# 4º círculo: 4d8
confere('4º círculo: 4d8 radiante extras', G("var u=G.U[0];u.circEsc={id:'destruicao-cegante',c:4};var x=G.mgDe(u,'destruicao-cegante').proxGolpe.dano;u.circEsc=null;return x"), '4d8')

# ---------------- Proteção contra Energia ----------------
volta(); G("G.U[3].fi.magias=[]"); vez('Maga'); poe('Guerreiro',4,5)
opcao('ácido'); conj('Maga','protecao-energia','Guerreiro')
confere('Proteção contra Energia: resistência só a ácido', G("return [G.U[1].ef.protEnergia&&G.U[1].ef.protEnergia.resist,G.U[0].conc.efeito]"), [['ácido'],'protEnergia'])
hp0=hp('Guerreiro'); Ga("await G.dano(G.U[1],10,'ácido',G.U[2])"); confere('ácido: metade (5)', hp0-hp('Guerreiro'), 5)
hp0=hp('Guerreiro'); Ga("await G.dano(G.U[1],10,'elétrico',G.U[2])"); confere('elétrico: dano cheio (10)', hp0-hp('Guerreiro'), 10)
G("G.fimConc(G.U[0],'t')"); hp0=hp('Guerreiro'); Ga("await G.dano(G.U[1],10,'ácido',G.U[2])"); confere('sem a concentração, o ácido volta a dar o dano cheio', hp0-hp('Guerreiro'), 10)

# ---------------- Contramágica ----------------
# 1) o Goblin B anula sozinho um Raio Ardente (2º círculo) da Maga
volta(); poe('Maga',3,5); poe('Goblin B',8,5); poe('Goblin A',9,4); vez('Maga')
G("G.U[3].fi.magias=['contramagica']")
d20(20,20,20); faces(5,5,5,5,5,5); conj('Maga','raio-ardente','Goblin A')
confere('2º círculo: a Contramágica do goblin anula sozinha (nenhum dano, espaço dele e da Maga gastos)', (hp('Goblin A'),G("return G.U[3].slots[3]"),G("return G.U[0].slots[2]")), (200,1,8))
confere('o registro diz que falha sozinha', logtem('falha sozinha'), True)
# 2) magia de 4º círculo contra espaço de 3º: teste de Sabedoria (-1) contra CD 14: falhou (1) -> a magia sai
volta(); poe('Maga',3,5); poe('Goblin B',8,5); poe('Goblin A',9,4); vez('Maga'); G("G.U[3].fi.magias=['contramagica'];G.U[3].slots={3:1}")
d20(1,20,20,20,20); faces(5,5,5,5,5,5,5,5); conj('Maga','raio-ardente','Goblin A',None,4)
confere('4º círculo, teste falhou: o Raio Ardente sai e causa dano', (hp('Goblin A')<200,G("return G.U[3].slots[3]")), (True,0))
# 3) o teste passou (20 - 1 = 19 >= 14): anulada
volta(); poe('Maga',3,5); poe('Goblin B',8,5); poe('Goblin A',9,4); vez('Maga'); G("G.U[3].fi.magias=['contramagica'];G.U[3].slots={3:1}")
d20(20,20,20); faces(5,5,5,5,5,5,5,5); conj('Maga','raio-ardente','Goblin A',None,4)
confere('4º círculo, teste passou: a magia é anulada', (hp('Goblin A'),logtem('a magia é anulada')), (200,True))
# 4) espaço de 4º círculo do goblin: a magia de 4º círculo falha sozinha
volta(); poe('Maga',3,5); poe('Goblin B',8,5); poe('Goblin A',9,4); vez('Maga'); G("G.U[3].fi.magias=['contramagica'];G.U[3].slots={4:1}")
d20(20,20,20); faces(5,5,5,5,5,5,5,5); conj('Maga','raio-ardente','Goblin A',None,4)
confere('espaço de 4º círculo contra magia de 4º: falha sozinha', (hp('Goblin A'),G("return G.U[3].slots[4]")), (200,0))
# 5) longe (mais de 18 m) ou sem espaço: não reage
volta(); poe('Maga',0,0); poe('Goblin B',13,9); poe('Goblin A',2,0); vez('Maga'); G("G.U[3].fi.magias=['contramagica']")
d20(20,20,20); faces(5,5,5,5,5,5); conj('Maga','raio-ardente','Goblin A')
confere('a mais de 18 m: o goblin não reage e o Raio Ardente acerta', (hp('Goblin A')<200,G("return G.U[3].slots[3]")), (True,2))
volta(); poe('Maga',3,5); poe('Goblin B',8,5); poe('Goblin A',9,4); vez('Maga'); G("G.U[3].fi.magias=['contramagica'];G.U[3].slots={3:0}")
d20(20,20,20); faces(5,5,5,5,5,5); conj('Maga','raio-ardente','Goblin A')
confere('sem espaço de 3º círculo ou maior: não reage', hp('Goblin A')<200, True)
# 6) a Maga (herói) anula o Raio Ardente do Goblin A (reação automática com o rapido)
volta(); poe('Maga',3,5); poe('Goblin A',8,5); poe('Guerreiro',4,6); vez('Goblin A'); G("G.U[3].fi.magias=[]")
d20(20,20,20); faces(5,5,5,5,5,5); Ga("await G.conjurar(G.U[2],'raio-ardente',G.U[1],null,null)")
confere('a Maga usa a Contramágica: o Guerreiro fica ileso e ela gasta um espaço de 3º', (hp('Guerreiro'),G("return G.U[0].slots[3]"),G("return G.U[0].reacao")), (U('Guerreiro')['hpMax'],3,False))
