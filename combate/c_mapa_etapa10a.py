# Mapa de teste da etapa 10 (1ª parte): Bárbaro: Fúria, Ataque Descuidado, Sentido de Perigo e deslocamento rápido
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Bárbaro':0,'Goblin A':1,'Goblin B':2,'Goblin C':3}
def hp(n): return U(n)['hp']
def reset(n,v=None):
    G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=%s;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.interacao=true;g.largadas={};g.spr.visible=true;g.mov=60;G.orderBar()"%(N[n],v or "g.fi.pv"))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+(r.mod||0)}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def volta():
    reset('Bárbaro'); G("G.U[0].rec.furia=3")
    for n in ('Goblin A','Goblin B','Goblin C'): reset(n,200)
    for n,(x,z) in {'Bárbaro':(3,5),'Goblin A':(4,5),'Goblin B':(9,5),'Goblin C':(9,7)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); semfaces()
def ataca(q,alvo): Ga("await G.atacar(G.U[%d],G.U[%d],G.U[%d].fi.armas[0])"%(N[q],N[alvo],N[q]))
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('a ficha do bárbaro tem Fúria, Descuidado, Sentido de Perigo e deslocamento rápido', G("var f=G.U[0].fi;return [f.nivel,!!f.furiaB,f.furiaB&&f.furiaB.dano,!!f.descuidado,!!f.perigo,!!f.movRapido,f.bonus.indexOf('furia')>=0,f.extra]"), [5,True,2,True,True,True,True,2])
confere('Fúrias disponíveis', G("return G.U[0].rec.furia"), 3)

# ---------------- Fúria ----------------
vez('Bárbaro'); G("G.menu()")
confere('item Fúria no menu, habilitado', item('Fúria')[0], True)
escolhe('Fúria'); espera(900); pronto()
confere('entrou em Fúria: efeito, ação bônus gasta, uma Fúria a menos', G("return [!!G.U[0].ef.furiaB,G.U[0].bonus,G.U[0].rec.furia]"), [True,False,2])
confere('resistência a dano físico, não a fogo', (G("return B5.dano(10,'cortante',G.U[0].fi,G.U[0].ef).r"),G("return B5.dano(10,'fogo',G.U[0].fi,G.U[0].ef).r")), ('resiste',''))
dBase=G("return G.U[0].fi.armas[0].dano")
d20(20); faces(3,3,3,3,3,3); ataca('Bárbaro','Goblin A')
confere('o acerto leva +2 de Fúria no dano (log) e o goblin sofreu dano', (logtem('Fúria'),hp('Goblin A')<200), (True,True))
ev("window.__LOG=[]"); G("G.U[0].ef.furiaB.atacou=true"); semfaces()
ev("window.__LOG=[]"); d20(10,10); Ga("await G.salvaguarda(G.U[0],'for',30,'t')")
confere('Fúria dá vantagem em Força', logtem('vantagem'), True)
ev("window.__LOG=[]"); d20(10,10); Ga("await G.salvaguarda(G.U[0],'sab',30,'t')")
confere('mas não em Sabedoria', logtem('vantagem'), False)
G("G.U[0].slots={1:4};G.U[0].circEsc=null")
ev("window.__LOG=[]"); Ga("await G.conjurar(G.U[0],'bencao',null,[G.U[0]],null)")
confere('conjurar em Fúria é recusado', logtem('não consegue conjurar'), True)
# a Fúria continua se atacou
Ga("await G.fimDeTurno(G.U[0])")
confere('atacou no turno: a Fúria segue', G("return !!G.U[0].ef.furiaB&&!G.U[0].ef.furiaB.atacou"), True)
Ga("await G.fimDeTurno(G.U[0])")
confere('no turno seguinte não atacou nem sofreu dano: a Fúria se apaga', G("return !G.U[0].ef.furiaB"), True)
# sofrer dano mantém
volta(); vez('Bárbaro'); escolhe('Fúria'); espera(900); pronto()
Ga("await G.dano(G.U[0],5,'cortante',G.U[1],{})")
confere('dano: resistência (5 vira 2) e a Fúria segue depois do fim do turno', (G("return G.U[0].hpMax-G.U[0].hp"),), (2,))
Ga("await G.fimDeTurno(G.U[0])")
confere('sofreu dano no turno: a Fúria segue', G("return !!G.U[0].ef.furiaB"), True)
# acaba em 1 minuto
G("G.U[0].ef.furiaB.fim=0;G.U[0].ef.furiaB.atacou=true"); Ga("await G.fimDeTurno(G.U[0])")
confere('passou 1 minuto: a Fúria acaba', G("return !G.U[0].ef.furiaB"), True)
# sem fúrias
volta(); G("G.U[0].rec.furia=0"); vez('Bárbaro'); G("G.menu()")
confere('sem Fúrias: o item fica desabilitado', item('Fúria')[0], False)

# ---------------- Ataque Descuidado ----------------
volta(); vez('Bárbaro'); G("G.menu()")
confere('item Ataque Descuidado habilitado', item('Ataque Descuidado')[0], True)
escolhe('Ataque Descuidado'); espera(600); pronto()
confere('efeito ligado', G("return !!G.U[0].ef.descuidado"), True)
ev("window.__LOG=[]"); d20(1,20); ataca('Bárbaro','Goblin A')
confere('o ataque corpo a corpo tem vantagem (Ataque Descuidado)', logtem('Ataque Descuidado'), True)
ev("window.__LOG=[]"); d20(1,20); Ga("await G.atacar(G.U[1],G.U[0],G.U[1].fi.armas[0])")
confere('quem ataca o bárbaro também tem vantagem', logtem('contra Ataque Descuidado'), True)
vez('Goblin A'); vez('Bárbaro')
confere('no começo do turno dele o efeito some', G("return !G.U[0].ef.descuidado"), True)

# ---------------- Sentido de Perigo e deslocamento rápido ----------------
volta(); ev("window.__LOG=[]"); d20(10,10); Ga("await G.salvaguarda(G.U[0],'des',30,'t')")
confere('vantagem em Destreza (Sentido de Perigo)', logtem('vantagem'), True)
G("G.U[0].ef.cego={}"); ev("window.__LOG=[]"); d20(10,10); Ga("await G.salvaguarda(G.U[0],'des',30,'t')")
confere('mas não cego', logtem('Sentido de Perigo'), False)
volta(); semBase=G("var u=G.U[0];u.fi.movRapido=0;return G.deslocPes(u)"); comBase=G("var u=G.U[0];u.fi.movRapido=1;return G.deslocPes(u)")
confere('deslocamento rápido: +3 m (10 pés)', comBase-semBase, 10)
# ---------------- Campeão: Crítico Aprimorado ----------------
volta(); G("G.U[0].fi.critico=19"); ev("window.__LOG=[]"); d20(19); faces(4,4,4,4); ataca('Bárbaro','Goblin A')
confere('19 no d20 que acerta é crítico com a ficha do Campeão', logtem('Crítico Aprimorado'), True)
volta(); G("G.U[0].fi.critico=0"); ev("window.__LOG=[]"); d20(19); ataca('Bárbaro','Goblin A')
confere('sem Crítico Aprimorado, 19 não é crítico', logtem('Crítico Aprimorado'), False)
print('FIM')
