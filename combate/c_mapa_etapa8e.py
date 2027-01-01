# Mapa de teste da etapa 8 (magias de 2º círculo, 3ª parte): Arma Espiritual, Lâmina Flamejante, Esfera Flamejante, Imagem Espelhada
# e Escuridão
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin arqueiro':4,'Zumbi':5}
def hp(n): return U(n)['hp']
def hpm(n): return U(n)['hpMax']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def limpa(): ev('window.__LOG=[]')
def novo(n,v=80): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.spr.visible=true;g.ef={};g.reacao=true;g.conc=null;G.orderBar()"%(N[n],v))
def reset(n):
    """herói limpo: sem efeitos, PV cheios, reação livre, sem concentração"""
    G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=g.fi.pv;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;G.orderBar();G.painel(g)"%N[n])
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def conjL(quem,id,alvo,lista,circ=0):
    """magia de vários aliados: a lista dos escolhidos chega em ponto"""
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,G.U[%d],[%s],null)"%(N[quem],json.dumps(id),N[alvo],','.join('G.U[%d]'%N[a] for a in lista)))
def mg(quem,id,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    r=G("var m=G.mgDe(G.U[%d],%s);return {pv:m.pv,mais:m.mais,max:m.max,conc:m.conc,alcance:m.alcance,tempo:m.tempo,rod:m.rod}"%(N[quem],json.dumps(id)))
    G("G.U[%d].circEsc=null"%N[quem]); return r
def conc(n): return U(n)['conc']
def slots(): G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2};G.U[1].slots={1:4,2:9,3:3,4:2};G.U[1].slotsMax={1:4,2:9,3:3,4:2}")
def validos(quem,id): return G("return G.alvosValidos(G.U[%d],{tipo:'magia',id:%s}).map(function(o){return o.name})"%(N[quem],json.dumps(id)))
def ca(n): return G("return G.ca(G.U[%d])"%N[n])
def atq(quem,alvo,i=0):
    return Ga("r=await G.atacar(G.U[%d],G.U[%d],G.U[%d].fi.armas[%d]);r={acerto:r.acerto,dano:r.dano,crit:r.crit}"%(N[quem],N[alvo],N[quem],i))
def vant(a,b,i=0): return G("var x=G.U[%d];return G.vantagemDe(x,G.U[%d],x.fi.armas[%d],false).v"%(N[a],N[b],i))
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias"), ['arma-espiritual','lamina-flamejante','esfera-flamejante','imagem-espelhada','escuridao'])
slots()
def volta():
    for n in N:
        G("if(G.U[%d].conc)G.fimConc(G.U[%d],'limpa')"%(N[n],N[n]))
        if n in ('Maga','Guerreiro'): reset(n)
        else: novo(n)
    G("window.__LOG=[]")
    slots()
volta()

# ---------------- Arma Espiritual ----------------
m=mg('Maga','arma-espiritual')
confere('Arma Espiritual: 60 pés, ação bônus, sem concentração, 1 minuto', (m['alcance'],m['tempo'],m['conc'],m['rod']), (60,'bonus',None,10))
poe('Goblin A',6,6); novo('Goblin A',200)
d20(15); faces(5); conj('Maga','arma-espiritual',None,[7,6]); semfaces()
confere('a arma aparece e ataca o goblin ao lado (1d8 = 5 + atributo)', (bool(G("return G.espiritoDe(G.U[0])")), 200-hp('Goblin A')>=5), (True,True))
confere('sem concentração', conc('Maga'), None)
mod=200-hp('Goblin A')-5
novo('Goblin A',200); d20(15); faces(2,2); conj('Maga','arma-espiritual',None,[7,6],4); semfaces()
confere('no 4º círculo, 2d8 (4 + atributo)', 200-hp('Goblin A'), 4+mod)
confere('conjurar de novo não cria duas armas', G("return !!G.espiritoDe(G.U[0])"), True)
volta()

# ---------------- Lâmina Flamejante ----------------
m=mg('Maga','lamina-flamejante')
confere('Lâmina Flamejante: ação bônus, concentração, 10 minutos', (m['tempo'],m['conc'],m['rod']), ('bonus',1,100))
conj('Maga','lamina-flamejante')
confere('a Maga concentra e empunha a lâmina', (conc('Maga'),'laminaFogo' in ef('Maga')), ('lamina-flamejante',True))
poe('Goblin A',4,5); novo('Goblin A',200)
G("G.U[0].acao=true"); d20(15); faces(2,2,2); Ga("await G.golpeLamina(G.U[0])"); semfaces()
confere('atacar com a lâmina: 3d6 de fogo (6) e gasta a ação', (200-hp('Goblin A'),G("return G.U[0].acao")), (6,False))
G("G.fimConc(G.U[0],'solta')")
confere('sem a concentração a lâmina some', 'laminaFogo' in ef('Maga'), False)
volta()

# ---------------- Esfera Flamejante ----------------
m=mg('Maga','esfera-flamejante')
confere('Esfera Flamejante: ação, concentração, 1 minuto', (m['tempo'],m['conc'],m['rod']), ('acao',1,10))
poe('Goblin A',6,6); poe('Goblin B',9,4); novo('Goblin A',200); novo('Goblin B',200)
conj('Maga','esfera-flamejante',None,[7,6])
confere('a esfera aparece e a Maga concentra', (bool(G("return G.esferaDe(G.U[0])")),conc('Maga')), (True,'esfera-flamejante'))
confere('ao aparecer, ninguém sofre dano ainda', (hp('Goblin A'),hp('Goblin B')), (200,200))
d20(5); faces(3,3); Ga("await G.fimDeTurno(G.U[2])"); semfaces()
confere('terminar o turno junto da esfera: 2d6 (6)', 200-hp('Goblin A'), 6)
d20(20); faces(3,3); Ga("await G.fimDeTurno(G.U[2])"); semfaces()
confere('passando na Destreza, metade (+3)', 200-hp('Goblin A'), 9)
Ga("await G.fimDeTurno(G.U[3])")
confere('quem está longe não sofre nada', hp('Goblin B'), 200)
d20(5); faces(4,4); Ga("await G.moveEsfera(G.U[0],G.esferaDe(G.U[0]),9,4)"); semfaces()
confere('rolando a esfera sobre o Goblin B: 8 de dano e ela para ao lado', (200-hp('Goblin B'),G("var a=G.esferaDe(G.U[0]),o=G.U[3];return Math.max(Math.abs(a.x-o.x),Math.abs(a.z-o.z))")), (8,1))
G("G.fimConc(G.U[0],'solta')")
confere('sem a concentração a esfera some', G("return !!G.esferaDe(G.U[0])"), False)
volta()

# ---------------- Imagem Espelhada ----------------
m=mg('Maga','imagem-espelhada')
confere('Imagem Espelhada: ação, sem concentração, 1 minuto', (m['tempo'],m['conc'],m['rod']), ('acao',None,10))
conj('Maga','imagem-espelhada')
confere('três imagens', G("return G.U[0].ef.espelho.n"), 3)
poe('Goblin A',4,5)
def d_imagem(v): G("R5._d=R5._d||R5.d;R5.d=function(n){return n===20?%d:R5._d(n)}"%v)
G("G.U[0].hp=G.U[0].hpMax=100"); d_imagem(5); d20(15); faces(3); r=atq('Goblin A','Maga'); semfaces()
confere('com 5 no d20 (precisa de 6) o ataque vai na Maga', (r['acerto'],G("return G.U[0].ef.espelho.n")), (True,3))
G("G.U[0].hp=G.U[0].hpMax=100"); d_imagem(6); d20(19); r=atq('Goblin A','Maga')
confere('com 6, vai numa imagem, que se desfaz; a Maga não sofre nada', (r['acerto'],G("return G.U[0].ef.espelho.n"),hp('Maga')), (False,2,100))
d_imagem(8); d20(2); r=atq('Goblin A','Maga')
confere('um ataque fraco não destrói a imagem', (r['acerto'],G("return G.U[0].ef.espelho.n")), (False,2))
d_imagem(8); d20(19); atq('Goblin A','Maga'); d_imagem(11); d20(19); atq('Goblin A','Maga')
confere('destruídas as três, a magia acaba', 'espelho' in ef('Maga'), False)
conj('Maga','imagem-espelhada'); G("G.U[2].ef.cego={fonte:G.U[0]}"); d_imagem(20); d20(19); faces(3); r=atq('Goblin A','Maga'); semfaces()
confere('quem não enxerga não é enganado', (r['acerto'],G("return G.U[0].ef.espelho.n")), (True,3))
G("R5.d=R5._d")
volta()

# ---------------- Escuridão ----------------
m=mg('Maga','escuridao')
confere('Escuridão: ação, concentração, 10 minutos', (m['tempo'],m['conc'],m['rod']), ('acao',1,100))
poe('Goblin A',8,6); poe('Guerreiro',4,6)
confere('antes, o Guerreiro vê o goblin', G("return G.ve(G.U[1],G.U[2])&&G.luzPara(G.U[1],8,6)>0"), True)
conj('Maga','escuridao',None,[8,6])
confere('a Maga concentra e a escuridão cobre a casa', (conc('Maga'),G("return !!G.magicoEm('treva',8,6)")), ('escuridao',True))
confere('nem a visão no escuro enxerga lá dentro (goblin e maga elfa)', (G("return G.luzPara(G.U[2],8,6)"),G("return G.luzPara(G.U[0],8,6)")), (0,0))
confere('fora do raio de 4,5 m continua claro', G("return G.luzPara(G.U[0],3,5)"), 2)
G("G.fimConc(G.U[0],'solta')")
confere('sem a concentração, a escuridão some', (G("return !!G.magicoEm('treva',8,6)"),G("return G.luzPara(G.U[1],8,6)")), (False,2))
volta()
print('sem erros')
