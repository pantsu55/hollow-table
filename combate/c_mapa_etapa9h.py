# Mapa de teste da etapa 9 (8ª parte): Tempestade de Granizo, Sinal de Esperança, Fortaleza do Intelecto e Flecha Relâmpago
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
def ataca(q,alvo,arma): Ga("await G.atacar(G.U[%d],G.U[%d],G.U[%d].fi.armas.filter(function(a){return a.id==='%s'})[0])"%(N[q],N[alvo],N[q],arma))
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('as magias estão na ficha da Maga', G("return G.U[0].fi.magias"), ['tempestade-granizo','sinal-esperanca','fortaleza-intelecto','flecha-relampago'])
G("G.U[0].fi.armas.push({id:'arcoT',nome:'Arco longo',dano:'1d8',tipo:'perfurante',distancia:[150,600],ataque:6,anim:'tiro',tiro:'flecha',atkP:[]})")

# ---------------- Tempestade de Granizo ----------------
vez('Maga'); poe('Goblin A',0,9); poe('Goblin B',9,5); poe('Goblin C',12,8); d20(1,1,1,1,1,1); conj('Maga','tempestade-granizo',None,[9,5])
confere('concentração, espaço e zona', G("return [G.U[0].conc.efeito,G.U[0].slots[3],G.U[0].conc.zona]"), ['zdano',3,'granizo'])
confere('B (no centro) cai; A, longe, não', ('caido' in ef('Goblin B'), 'caido' in ef('Goblin A')), (True,False))
confere('o chão do centro é granizo e terreno difícil', (G("return !!G.granizoEm(9,5)"),G("return G.info(9,5).dificil"),G("return !!G.granizoEm(0,9)")), (True,True,False))
G("G.U[3].ef={};G.U[3].conc={magia:'bencao',efeito:'bencao',alvos:[],rodadas:10}")
ev("window.__LOG=[]"); d20(1,1); vez('Goblin B')
confere('começa o turno no granizo: cai (Destreza) e faz Constituição', (logtem('escorrega no gelo'),logtem('perde a concentração no granizo')), (True,True))
confere('falhou na Constituição: perdeu a concentração', G("return !G.U[3].conc"), True)
G("G.fimConc(G.U[0],'t')")
confere('acabando a concentração, o gelo some', G("return !G.granizoEm(9,5)"), True)
confere('4º círculo gasta o espaço certo', G("return G.mgDe(G.U[0],'tempestade-granizo').circ"), 3)

# ---------------- Sinal de Esperança ----------------
volta(); vez('Maga'); G("G.U[1].hp=1;G.U[0].hp=3"); G("G.U[1].fi.salvBonus.sab=0")
Ga("await G.conjurar(G.U[0],'sinal-esperanca',null,[G.U[0],G.U[1]],null)")
confere('Sinal: concentração, espaço e efeito nos dois', G("return [G.U[0].conc.efeito,G.U[0].slots[3],!!G.U[0].ef.esperanca,!!G.U[1].ef.esperanca]"), ['esperanca',3,True,True])
faces(1,1); confere('a cura sai no máximo (2d4+2 = 10)', G("var r=R5.rolar('2d4+2');return G.curaMax(G.U[1],r,r.total)"), 10)
confere('sem o Sinal, a cura vale o rolado', G("var r=R5.rolar('2d4+2');return G.curaMax(G.U[2],r,r.total)==r.total"), True)
semfaces(); ev("window.__LOG=[]"); d20(10,10); Ga("await G.salvaguarda(G.U[1],'sab',30,'t')")
confere('salvaguarda de Sabedoria com vantagem', logtem('vantagem'), True)
G("G.U[1].hp=0;G.U[1].mortes={s:0,f:0};G.U[1].estavel=false"); ev("window.__LOG=[]"); Ga("await G.salvaMorte?G.salvaMorte(G.U[1]):0")
G("G.fimConc(G.U[0],'t')"); confere('acabando a concentração, o Sinal some', G("return !G.U[1].ef.esperanca"), True)

# ---------------- Fortaleza do Intelecto ----------------
volta(); vez('Maga'); conj('Maga','fortaleza-intelecto','Guerreiro')
confere('Fortaleza: concentração, espaço e efeito', G("return [G.U[0].conc.efeito,G.U[0].slots[3],!!G.U[1].ef.fortaleza]"), ['fortaleza',3,True])
confere('resistência a psíquico (dano pela metade)', G("return B5.dano(10,'psíquico',G.U[1].fi,G.U[1].ef).r"), 'resiste')
ev("window.__LOG=[]"); d20(10,10); Ga("await G.salvaguarda(G.U[1],'int',30,'t')")
confere('vantagem em Inteligência', logtem('vantagem'), True)
ev("window.__LOG=[]"); d20(10,10); Ga("await G.salvaguarda(G.U[1],'for',30,'t')")
confere('mas não em Força', logtem('vantagem'), False)

# ---------------- Flecha Relâmpago ----------------
volta(); vez('Maga'); poe('Goblin A',5,5); poe('Goblin B',6,6); poe('Goblin C',12,8)
G("G.U[0].fi.armas.push({id:'arcoT',nome:'Arco longo',dano:'1d8',tipo:'perfurante',distancia:[150,600],ataque:6,anim:'tiro',tiro:'flecha',atkP:[]})")
conj('Maga','flecha-relampago')
confere('Flecha: concentração, espaço e efeito', G("return [G.U[0].conc.efeito,G.U[0].slots[3],G.U[0].ef.flechaRel.dano]"), ['flechaRel',3,'4d8'])
d20(20); faces(5,5,5,5,3,3); ataca('Maga','Goblin A','arcoT')
confere('acertou: 4d8 elétrico no alvo (acerto crítico dobra dados), efeito gasto', (G("return G.U[2].hp<200"),G("return !G.U[0].ef.flechaRel")), (True,True))
confere('B, a 1,5 m do alvo, levou o clarão', G("return G.U[3].hp<200"), True)
confere('C, longe, não', G("return G.U[4].hp"), 200)
confere('acabou a concentração junto', G("return !G.U[0].conc"), True)
volta(); vez('Maga'); poe('Goblin A',5,5); poe('Goblin B',6,6); G("G.U[0].fi.armas.push({id:'arcoT',nome:'Arco longo',dano:'1d8',tipo:'perfurante',distancia:[150,600],ataque:6,anim:'tiro',tiro:'flecha',atkP:[]})")
conj('Maga','flecha-relampago'); d20(1); faces(8,8,8,8,3,3); ataca('Maga','Goblin A','arcoT')
confere('errou: metade de 4d8 (16) ainda fere o alvo', G("return 200-G.U[2].hp"), 16)
confere('4º círculo: 5d8 e 3d8', G("var u=G.U[0];u.circEsc={id:'flecha-relampago',c:4};var m=G.mgDe(u,'flecha-relampago');u.circEsc=null;return [m.dano,m.dano2]"), ['5d8','3d8'])
print('FIM')
