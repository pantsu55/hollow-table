# Mapa de teste da etapa 9 (4ª parte): Flechas Flamejantes, Arma Elemental, Manto do Cruzado, Mortalha Espiritual e Aura de Vitalidade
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
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(4,6),'Goblin A':(8,5),'Goblin B':(5,4)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); ev("window.__opcaoR=[]"); semfaces(); slots()
    G("G.U[1].fi.armas=G.U[1].fi.armas.filter(function(a){return a.id!=='arcoT'});G.U[1].fi.armas.push({id:'arcoT',nome:'Arco longo',dano:'1d8',tipo:'perfurante',distancia:[150,600],ataque:6,anim:'tiro',tiro:'flecha',atkP:[]})")
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias"), ['flechas-flamejantes','arma-elemental','manto-cruzado','mortalha-espiritual','aura-vitalidade'])
def ataca(q,alvo,arma): Ga("await G.atacar(G.U[%d],G.U[%d],G.U[%d].fi.armas.filter(function(a){return a.id==='%s'})[0])"%(N[q],N[alvo],N[q],arma))
def mach(): return G("return G.U[1].fi.armas[0].id")

# ---------------- Flechas Flamejantes ----------------
vez('Maga'); conj('Maga','flechas-flamejantes','Guerreiro')
confere('Flechas Flamejantes: 12 flechas, concentração, espaço de 3º círculo', G("return [G.U[1].ef.flechas.n,G.U[0].conc.efeito,G.U[0].slots[3]]"), [12,'flechas',3])
d20(20); faces(4,1); ataca('Guerreiro','Goblin A','arcoT')
confere('o tiro acertou: +1d6 de fogo e gastou uma flecha', (logtem('Flechas Flamejantes'),G("return G.U[1].ef.flechas.n")), (True,11))
ev("window.__LOG=[]"); d20(20); ataca('Guerreiro','Goblin B',mach())
confere('golpe corpo a corpo não usa flecha', (logtem('Flechas Flamejantes'),G("return G.U[1].ef.flechas.n")), (False,11))
G("G.U[1].ef.flechas.n=1"); ev("window.__LOG=[]"); d20(20); ataca('Guerreiro','Goblin A','arcoT')
confere('a última flecha acaba a magia e a concentração', (G("return G.U[1].ef.flechas===undefined"),G("return G.U[0].conc===null")), (True,True))
confere('5º círculo: 16 flechas', G("var u=G.U[0];u.circEsc={id:'flechas-flamejantes',c:5};var x=G.mgDe(u,'flechas-flamejantes').muni;u.circEsc=null;return x"), 16)

# ---------------- Arma Elemental ----------------
volta(); vez('Maga'); opcao('machado','fogo'); conj('Maga','arma-elemental','Guerreiro')
confere('Arma Elemental: mágica +1 com fogo', G("var e=G.U[1].ef.armaMagica;return [e.mais,e.elem,G.U[0].conc.efeito]"), [1,'fogo','armaMagica'])
ev("window.__LOG=[]"); d20(20); ataca('Guerreiro','Goblin A',mach())
confere('o golpe soma Arma Elemental (fogo)', logtem('Arma Elemental (fogo)'), True)
confere('5º círculo: +2; 7º: +3', G("var u=G.U[0],r=[];[5,7].forEach(function(c){u.circEsc={id:'arma-elemental',c:c};r.push(G.mgDe(u,'arma-elemental').mais)});u.circEsc=null;return r"), [2,3])

# ---------------- Manto do Cruzado ----------------
volta(); vez('Maga'); conj('Maga','manto-cruzado')
confere('Manto: concentração e espaço', G("return [G.U[0].conc.efeito,G.U[0].slots[3]]"), ['manto',3])
ev("window.__LOG=[]"); d20(20); ataca('Guerreiro','Goblin B',mach())
confere('golpe do Guerreiro (perto da Maga) soma +1d4 radiante', logtem('Manto do Cruzado'), True)
poe('Guerreiro',12,9); poe('Goblin B',13,9); ev("window.__LOG=[]"); d20(20); ataca('Guerreiro','Goblin B',mach())
confere('longe da aura: sem o bônus', logtem('Manto do Cruzado'), False)
ev("window.__LOG=[]"); d20(20); ataca('Goblin A','Guerreiro','cimitarra') if False else None
G("G.fimConc(G.U[0],'t')"); poe('Guerreiro',4,6); poe('Goblin B',5,4); ev("window.__LOG=[]"); d20(20); ataca('Guerreiro','Goblin B',mach())
confere('acabando a concentração, o bônus some', logtem('Manto do Cruzado'), False)

# ---------------- Mortalha Espiritual ----------------
volta(); vez('Maga'); poe('Goblin B',4,5); opcao('frio'); conj('Maga','mortalha-espiritual')
confere('Mortalha: concentração (ação bônus), tipo frio', G("return [G.U[0].conc.efeito,G.U[0].ef.mortalha.tipo,G.U[0].ef.mortalha.dado]"), ['mortalha','frio','1d8'])
ev("window.__LOG=[]"); d20(20); ataca('Maga','Goblin B',G("return G.U[0].fi.armas[0].id"))
confere('ataque a até 3 m: +1d8 frio, sem cura e lento', (logtem('Mortalha Espiritual'),ef('Goblin B').count('semCura'),ef('Goblin B').count('lento')), (True,1,1))
ev("window.__LOG=[]"); poe('Goblin A',9,5); d20(20); ataca('Maga','Goblin A',G("return G.U[0].fi.armas[0].id"))
confere('alvo a mais de 3 m: sem o bônus', logtem('Mortalha Espiritual'), False)
confere('6º círculo: 2d8 (5º também)', G("var u=G.U[0],r=[];[3,5,6].forEach(function(c){u.circEsc={id:'mortalha-espiritual',c:c};r.push(G.mgDe(u,'mortalha-espiritual').dado)});u.circEsc=null;return r"), ['1d8','2d8','2d8'])

# ---------------- Aura de Vitalidade ----------------
volta(); vez('Maga'); conj('Maga','aura-vitalidade')
confere('Aura: concentração e espaço', G("return [G.U[0].conc.efeito,G.U[0].slots[3]]"), ['auraVit',3])
G("G.U[1].hp=G.U[1].hpMax-20; G.U[0].bonus=true"); G("G.menu()")
confere('item Aura de Vitalidade habilitado (há ferido na aura)', item('Aura de Vitalidade')[0], True)
faces(3,4); escolhe('Aura de Vitalidade'); pronto()
confere('a ação bônus curou 2d6 (7)', (hp('Guerreiro'),U('Maga')['bonus']), (U('Guerreiro')['hpMax']-13,False))
G("G.U[0].bonus=true;G.U[1].hp=G.U[1].hpMax"); G("G.menu()")
confere('ninguém ferido: item desabilitado', item('Aura de Vitalidade')[0], False)
print('FIM')
