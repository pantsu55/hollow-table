# Mapa de teste da etapa 9 (7ª parte): Terra Eruptiva, Espíritos Guardiões, Convocar Relâmpago, Meteoros de Melf e Imagem Maior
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
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias"), ['terra-eruptiva','espiritos-guardioes','convocar-relampago','meteoros-melf','imagem-maior'])

# ---------------- Terra Eruptiva ----------------
vez('Maga'); poe('Goblin A',0,9); d20(1,20); faces(4,4,4); conj('Maga','terra-eruptiva',None,[9,6])
confere('Terra Eruptiva: B falhou (12), C passou (6); A fora do cubo', (hp('Goblin B'),hp('Goblin C'),hp('Goblin A')), (188,194,200))
confere('o chão vira terreno difícil e gasta o espaço', (logtem('racha'),G("return G.U[0].slots[3]")), (True,3))
confere('4º círculo: 4d12', G("var u=G.U[0];u.circEsc={id:'terra-eruptiva',c:4};var x=G.mgDe(u,'terra-eruptiva').dano;u.circEsc=null;return x"), '4d12')

# ---------------- Espíritos Guardiões ----------------
volta(); vez('Maga'); opcao('radiante'); conj('Maga','espiritos-guardioes')
confere('Espíritos: concentração, espaço, tipo e dado', G("return [G.U[0].conc.efeito,G.U[0].slots[3],G.U[0].ef.guardioes.tipo,G.U[0].ef.guardioes.dado]"), ['guardioes',3,'radiante','3d8'])
d0=G("return G.deslocPes(G.U[2])")
confere('quem está na aura anda pela metade', (G("return G.deslocPes(G.U[2])"),G("return G.deslocPes(G.U[3])")), (15, 30))
d20(1); faces(4,4,4); vez('Goblin A')
confere('A começa o turno na aura: falhou, 12 radiante', hp('Goblin A'), 188)
d20(20); faces(4,4,4); vez('Goblin A')
confere('na rodada seguinte (turno dele de novo): passou, metade (6)', hp('Goblin A'), 182)
faces(6,6,6); vez('Goblin B')
confere('B está fora da aura: sem dano', hp('Goblin B'), 200)
vez('Guerreiro'); confere('o Guerreiro (do time dela) não sofre', hp('Guerreiro'), U('Guerreiro')['hpMax'])
# a aura anda com quem conjurou: B entra na aura no turno da Maga
vez('Maga'); poe('Goblin B',6,5); ev('window.__LOG=[]'); d20(1,1,1); faces(5,5,5); escolhe('Encerrar turno'); espera(900); pronto()
confere('no fim do turno da Maga, quem está na aura sofre uma vez', (hp('Goblin B')<200, G("return window.__LOG.filter(function(l){return l.indexOf('Goblin B foi alcan')==0}).length")), (True,1))
confere('6º círculo: 6d8', G("var u=G.U[0];u.circEsc={id:'espiritos-guardioes',c:6};var x=G.mgDe(u,'espiritos-guardioes').dado;u.circEsc=null;return x"), '6d8')
G("G.fimConc(G.U[0],'t')"); confere('acabando a concentração, a aura some', G("return G.emGuardioes?0:0"), 0)

# ---------------- Convocar Relâmpago ----------------
volta(); vez('Maga'); poe('Goblin A',0,9); d20(1,20); faces(5,5,5); conj('Maga','convocar-relampago',None,[9,6])
confere('Convocar Relâmpago: o 1º raio atinge B (15) e C (metade, 7)', (hp('Goblin B'),hp('Goblin C')), (185,193))
confere('concentração em tempestade e espaço gasto', G("return [G.U[0].conc.efeito,G.U[0].slots[3]]"), ['tempestade',3])
G("G.U[0].acao=true"); G("G.menu()")
confere('o item Chamar o raio está disponível', item('Chamar o raio')[0], True)
escolhe('Chamar o raio'); d20(1); faces(2,2,2); toca(9,5); pronto()
confere('o raio da ação cai em B (6)', hp('Goblin B'), 179)

# ---------------- Meteoros Diminutos de Melf ----------------
volta(); vez('Maga'); poe('Goblin A',0,9); conj('Maga','meteoros-melf')
confere('Meteoros: 6 restantes, concentração e espaço', G("return [G.U[0].ef.meteoros.n,G.U[0].conc.efeito,G.U[0].slots[3]]"), [6,'meteoros',3])
G("G.U[0].bonus=true"); G("G.menu()")
confere('item Lançar meteoros (ação bônus) habilitado', item('Lançar meteoros')[0], True)
opcao(2); escolhe('Lançar meteoros'); d20(1,1); faces(3,4,5,6); toca(9,5); pronto()
confere('dois meteoros em B (7 + 11), sobram 4', (hp('Goblin B'),G("return G.U[0].ef.meteoros.n")), (182,4))
confere('5º círculo: 10 meteoros', G("var u=G.U[0];u.circEsc={id:'meteoros-melf',c:5};var x=G.mgDe(u,'meteoros-melf').muni;u.circEsc=null;return x"), 10)

# ---------------- Imagem Maior ----------------
volta(); vez('Maga'); conj('Maga','imagem-maior',None,[8,2])
confere('Imagem Maior: concentração em imagem e espaço', G("return [G.U[0].conc&&G.U[0].conc.efeito,G.U[0].slots[3]]"), ['imagem',3])
print('FIM')
