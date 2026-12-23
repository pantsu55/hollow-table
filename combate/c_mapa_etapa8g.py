# Mapa de teste da etapa 8 (magias de 2º círculo, 7ª parte): Passos sem Pegadas, Aprimorar Habilidade, Prender à Terra
# O mapa: a Maga e o Guerreiro no alto de uma torre de 6 m, a Ladina atrás de uma fila de caixotes, um corvo que voa
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Ladina':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Zumbi':5,'Corvo':6}
CASA={'Maga':(3,1),'Ladina':(4,5),'Guerreiro':(4,1),'Goblin A':(9,3),'Goblin B':(10,7),'Zumbi':(10,5),'Corvo':(8,5)}
def hp(n): return U(n)['hp']
def logtem(*t): return any(all(x in l for x in t) for l in ev('window.__LOG'))
def limpa(): ev('window.__LOG=[]')
def novo(n,v=100): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.pvt=0;g.spr.visible=true;g.ef=g.fi.voo?{voo:{pes:g.fi.voo,nat:1}}:{};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;G.orderBar()"%(N[n],v))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def fila(): return ev('window.__fila?__fila.length:0')
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def conjL(quem,id,lista,circ=0):
    """como o menu faz com magia de aliados: sem alvo, a lista dos escolhidos vai em ponto"""
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,null,[%s],null)"%(N[quem],json.dumps(id),','.join('G.U[%d]'%N[a] for a in lista)))
def mg(quem,id,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    r=G("var m=G.mgDe(G.U[%d],%s);return {max:m.max,conc:m.conc,alcance:m.alcance,tempo:m.tempo,rod:m.rod}"%(N[quem],json.dumps(id)))
    G("G.U[%d].circEsc=null"%N[quem]); return r
def conc(n): return U(n)['conc']
def validos(quem,id): return G("return G.alvosValidos(G.U[%d],{tipo:'magia',id:%s}).map(function(o){return o.name})"%(N[quem],json.dumps(id)))
def fim(n='Maga'): G("if(G.U[%d].conc)G.fimConc(G.U[%d],'solta')"%(N[n],N[n]))
def volta():
    for n in N: fim(n)
    for n in N: novo(n)
    for n,(x,z) in CASA.items(): poe(n,x,z)
    G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2};window.__LOG=[]")
def furt(n): return G("return G.perDe(G.U[%d],'furtividade')"%N[n])
def vt(n,a): return G("return G.vantTeste(G.U[%d],%s)"%(N[n],json.dumps(a)))
def onde(n): return (U(n)['x'],U(n)['z'])

confere('elenco: a Ladina é a ladina de exemplo, e o corvo já começa no mapa voando', G("return G.U.map(function(u){return u.name+' · '+u.cls.split(' ')[0]})[1]+' / '+G.U[6].name+(G.U[6].ef.voo?' voa':'')"), 'Ladina · Ladina / Corvo voa')
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias.slice(0,3)"), ['passos-sem-pegadas','aprimorar-habilidade','prender-terra'])
confere('a torre tem 6 m, e atrás dos caixotes ninguém vê a Ladina', (G("return (G.H(4,1)-G.H(5,1))*2.5"),G("return G.vistoPor(G.U[1]).length")), (20,0))
volta()

# ---------------- Passos sem Pegadas (livro: +10 em Furtividade para quem você escolher a até 9 m, você incluído; concentração, 1 hora) ----------------
m=mg('Maga','passos-sem-pegadas')
confere('Passos sem Pegadas: em si, ação, concentração de 1 hora', (m['alcance'],m['tempo'],m['conc'],m['rod']), (0,'acao',1,600))
f0={n:furt(n) for n in N}
conj('Maga','passos-sem-pegadas')
confere('a Maga concentra', conc('Maga'), 'passos-sem-pegadas')
confere('+10 para ela e para os aliados a até 9 m; nada para os inimigos', [furt(n)-f0[n] for n in ('Maga','Ladina','Guerreiro','Goblin A','Corvo')], [10,10,10,0,0])
poe('Ladina',4,8); confere('na outra ponta dos caixotes, a mais de 9 m da Maga: sem bônus', furt('Ladina')-f0['Ladina'], 0)
poe('Maga',3,8); confere('a aura anda com a Maga: agora vale para a Ladina, e não mais para o Guerreiro na torre', (furt('Ladina')-f0['Ladina'],furt('Guerreiro')-f0['Guerreiro']), (10,0))
poe('Ladina',9,8); confere('a exatamente 9 m (6 casas), ainda vale', furt('Ladina')-f0['Ladina'], 10)
poe('Ladina',10,8); confere('a 10,5 m, não vale', furt('Ladina')-f0['Ladina'], 0)
fim(); confere('sem a concentração, acaba', furt('Maga')-f0['Maga'], 0)
# esconder-se de verdade: o Guerreiro atrás dos caixotes, com um dado que só passa com o +10
volta(); poe('Ladina',3,8); poe('Guerreiro',4,5)
pp=max(G("return G.ppDe(G.U[%d],G.U[2])"%N[n]) for n in ('Goblin A','Goblin B','Zumbi','Corvo'))
d=pp-f0['Guerreiro']-1; d20(d); Ga("await G.esconder(G.U[2])")
confere('sem a magia, o dado que falta 1 para a maior Percepção passiva não esconde', 'escondido' in ef('Guerreiro'), False)
conj('Maga','passos-sem-pegadas'); limpa(); d20(d); Ga("await G.esconder(G.U[2])")
confere('com a magia, o mesmo dado esconde, e a CD para quem procurar é o total com o +10', (G("var e=G.U[2].ef.escondido;return e?e.cd:null")), pp-1+10)
confere('o registro mostra o +10 com o nome da magia', logtem('Furtividade','+ 10 Passos sem Pegadas'), True)
volta()

# ---------------- Aprimorar Habilidade (toque; vantagem nos testes de um atributo e o extra de cada bicho; concentração, 1 hora; +1 criatura por círculo) ----------------
m=mg('Maga','aprimorar-habilidade')
confere('Aprimorar Habilidade: toque, concentração, 1 hora, 1 criatura; 2 no 3º círculo e 3 no 4º', (m['alcance'],m['conc'],m['rod'],m['max'],mg('Maga','aprimorar-habilidade',3)['max'],mg('Maga','aprimorar-habilidade',4)['max']), (5,1,600,1,2,3))
confere('alvos: quem está ao toque na torre (a Ladina, no chão, não)', sorted(validos('Maga','aprimorar-habilidade')), ['Guerreiro','Maga'])
for atr in ('con','for','des','car','int','sab'):
    ordem(atr); conjL('Maga','aprimorar-habilidade',['Guerreiro'])
    confere('escolheu '+atr+': vantagem só nos testes desse atributo, e não nas salvaguardas', ([a for a in ('for','des','con','int','sab','car') if vt('Guerreiro',a)==1],conc('Maga')), ([atr],'aprimorar-habilidade'))
    if atr=='con': confere('o Urso dá 2d6 PV temporários (2 a 12)', 2<=G("return G.U[2].pvt")<=12, True)
    fim(); confere('sem a concentração, acaba (e os PV temporários também)', (vt('Guerreiro',atr),G("return G.U[2].pvt||0")), (0,0))
volta(); ordem('for'); conjL('Maga','aprimorar-habilidade',['Guerreiro','Maga'],3)
confere('no 3º círculo, os dois recebem o mesmo benefício', (vt('Guerreiro','for'),vt('Maga','for')), (1,1))
# salvaguarda não é teste de atributo
d20(5); Ga("r=await G.salvaguarda(G.U[2],'for',10,'teste')"); confere('salvaguarda de Força rola um dado só (a vantagem é nos testes)', fila(), 0)
volta(); ordem('for'); conjL('Maga','aprimorar-habilidade',['Guerreiro']); poe('Guerreiro',8,3); limpa(); d20([4,17],12)
Ga("await G.agarrar(G.U[2],G.U[3])")
confere('Agarrar com a Força do Touro: dois dados no Atletismo, fica o 17, e o registro diz o motivo', ('agarrado' in ef('Goblin A'),logtem('4 e 17','vantagem: Aprimorar Habilidade')), (True,True))
# Graça do Gato: a queda da torre (6 m = 2d6 sem a magia)
volta(); vez('Guerreiro'); faces(3,4); toca(5,1); pronto(); semfaces()
confere('sem a magia, descer da torre andando: 2d6 (7) e caído', (onde('Guerreiro'),100-hp('Guerreiro'),'caido' in ef('Guerreiro')), ((5,1),7,True))
volta(); ordem('des'); conjL('Maga','aprimorar-habilidade',['Guerreiro']); vez('Guerreiro'); toca(5,1); pronto()
confere('com a Graça do Gato: desce sem dano e de pé', (onde('Guerreiro'),hp('Guerreiro'),'caido' in ef('Guerreiro')), ((5,1),100,False))
faces(5,5,5); Ga("await G.caiDeAltura(G.U[2],12,3)"); semfaces()
confere('queda de 9 m: passa dos 6 m, dano normal (3d6 = 15)', 100-hp('Guerreiro'), 15)
novo('Guerreiro'); ordem('des'); poe('Guerreiro',4,1); conjL('Maga','aprimorar-habilidade',['Guerreiro']); G("G.U[2].ef.incapacitado={}"); faces(4,4); Ga("await G.caiDeAltura(G.U[2],8,2)"); semfaces()
confere('incapacitado, a Graça do Gato não protege (2d6 = 8)', 100-hp('Guerreiro'), 8)
volta()

# ---------------- Prender à Terra (90 m, Força; o deslocamento de voo vai a 0 e quem está no ar desce sem dano; concentração, 1 minuto) ----------------
m=mg('Maga','prender-terra')
confere('Prender à Terra: 90 m, concentração, 1 minuto', (m['alcance'],m['conc'],m['rod']), (300,1,10))
confere('o Corvo voa (15 m) e está ao alcance', (G("return G.deslocPes(G.U[6])"),'Corvo' in validos('Maga','prender-terra')), (50,True))
d20(20); conj('Maga','prender-terra','Corvo')
confere('passa na Força: continua voando (e a Maga concentra do mesmo jeito)', (G("return G.deslocPes(G.U[6])"),conc('Maga')), (50,'prender-terra'))
h0=hp('Corvo'); d20(3); conj('Maga','prender-terra','Corvo')
confere('falha: não voa mais, anda só os 3 m da ficha, e desce sem dano', (ef('Corvo'),G("return G.deslocPes(G.U[6])"),hp('Corvo')), (['terrenado'],10,h0))
fim(); confere('sem a concentração, volta a voar', (ef('Corvo'),G("return G.deslocPes(G.U[6])")), (['voo'],50))
# o próprio turno: a magia acabar no meio devolve o voo que ainda cabe no turno
d20(3); conj('Maga','prender-terra','Corvo'); vez('Corvo')
confere('no turno dele, preso à terra: 2 casas', U('Corvo')['mov'], 2)
x,z=onde('Corvo'); toca(x,z-1); pronto(); fim()
confere('andou 1 casa e a magia acabou: sobram 9 das 10 casas de voo', U('Corvo')['mov'], 9)
volta(); d20(3); g0=G("return G.deslocPes(G.U[3])"); conj('Maga','prender-terra','Goblin A')
confere('em quem não voa, o deslocamento não muda', (g0,G("return G.deslocPes(G.U[3])"),logtem('não voa')), (30,30,True))
fim(); confere('e não ganha voo quando acaba', 'voo' in ef('Goblin A'), False)
print('fim')
