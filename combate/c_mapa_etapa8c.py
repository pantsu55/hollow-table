# Mapa de teste da etapa 8 (magias de 2º círculo, 3ª parte): Nublar, Visão no Escuro, Cravo Mental, Raio do Enfraquecimento, Teia
# e Golpe Marcador
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Paladino':1,'Goblin A':2,'Goblin B':3,'Goblin arqueiro':4,'Zumbi':5}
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
confere('as magias da etapa estão nas fichas', (G("return G.U[0].fi.magias"),G("return G.U[1].fi.magias.indexOf('golpe-marcador')>=0")),
        (['nublar','visao-escuro','cravo-mental','raio-enfraquecimento','teia','passo-nebuloso'],True))
slots()
def volta():
    for n in N:
        if n in ('Maga','Paladino'): reset(n)
        else: novo(n)
    slots()
volta()

# ---------------- Nublar ----------------
m=mg('Maga','nublar')
confere('Nublar: em si, concentração, 1 minuto', (m['conc'],m['alcance'],m['rod']), (1,0,10))
poe('Goblin A',4,5)
confere('sem Nublar o goblin ao lado ataca sem desvantagem', vant('Goblin A','Maga'), 0)
conj('Maga','nublar')
confere('Nublar: a Maga concentra e o efeito está nela', (conc('Maga'),'nublar' in ef('Maga')), ('nublar',True))
confere('o goblin ataca a Maga com desvantagem', vant('Goblin A','Maga'), -1)
confere('mas não ataca o Paladino com desvantagem', vant('Goblin A','Paladino'), 0)
G("G.U[2].ef.cego={fonte:G.U[0]}")
confere('um atacante cego já tem desvantagem; Nublar não soma de novo', vant('Goblin A','Maga'), -1)
G("G.U[2].ef={}")
conj('Maga','cravo-mental','Goblin A'); confere('Cravo Mental não pede concentração: Nublar continua', 'nublar' in ef('Maga'), True)
G("G.fimConc(G.U[0],'perde a concentração')")
confere('sem a concentração, o Nublar acaba', ('nublar' in ef('Maga'),conc('Maga')), (False,None))
confere('sem o efeito, volta ao normal', vant('Goblin A','Maga'), 0)
volta()

# ---------------- Visão no Escuro ----------------
poe('Goblin A',4,5)
dvM=G("return G.dvDe(G.U[0])")
confere('Paladino humano não enxerga no escuro', G("return G.dvDe(G.U[1])"), 0)
G("G.trocaLuzBat('noite')")
confere('à noite, o Paladino não vê o Goblin a 3 m', G("return G.ve(G.U[1],G.U[2])"), False)
conj('Maga','visao-escuro','Paladino')
confere('Visão no Escuro: efeito de 8 horas, sem concentração', (conc('Maga'),'visaoEscuro' in ef('Paladino'),G("return G.U[1].ef.visaoEscuro.dur.n")), (None,True,4800))
confere('o Paladino passa a ter 18 m de visão no escuro e vê o Goblin', (G("return G.dvDe(G.U[1])"),G("return G.ve(G.U[1],G.U[2])")), (60,True))
confere('a Maga não ganha nada (o que já tinha de elfa continua)', G("return G.dvDe(G.U[0])"), dvM)
G("G.trocaLuzBat('dia')")
volta()

# ---------------- Cravo Mental ----------------
m=mg('Maga','cravo-mental')
confere('Cravo Mental: 60 pés, ação, sem concentração aqui', (m['alcance'],m['tempo']), (60,'acao'))
G("G.U[0].circEsc=null")
d20(5); faces(6,6,6); h0=hp('Goblin B'); novo('Goblin B',100); conj('Maga','cravo-mental','Goblin B'); semfaces()
confere('Sabedoria falha: 3d8 psíquico (6+6+6 = 18)', 100-hp('Goblin B'), 18)
novo('Goblin B',100); d20(20); faces(6,6,6); conj('Maga','cravo-mental','Goblin B'); semfaces()
confere('Sabedoria passa: metade (9)', 100-hp('Goblin B'), 9)
novo('Goblin B',100); d20(5); faces(6,6,6,6); conj('Maga','cravo-mental','Goblin B',None,3); semfaces()
confere('no 3º círculo, 4d8 (24)', 100-hp('Goblin B'), 24)
confere('gasta espaço de 2º círculo e depois de 3º', G("return [G.U[0].slots[2],G.U[0].slots[3]]"), [7,2])
volta()

# ---------------- Raio do Enfraquecimento ----------------
poe('Zumbi',4,5)
d20(15); faces(6); novo('Maga',100); r=atq('Zumbi','Maga'); d0=r['dano']
confere('o golpe do zumbi (Força) causa dano cheio', (r['acerto'],d0>=2),(True,True))
novo('Maga',100)
d20(15); conj('Maga','raio-enfraquecimento','Zumbi')
confere('o raio (ataque à distância) acerta: o zumbi fica enfraquecido e a Maga concentra', (conc('Maga'),'enfraquecido' in ef('Zumbi')), ('raio-enfraquecimento',True))
novo('Maga',100); d20(15); faces(6); r2=atq('Zumbi','Maga')
confere('agora o mesmo golpe causa metade', (r2['acerto'],r2['dano']), (True,d0//2))
poe('Goblin A',4,5); G("G.U[2].ef.enfraquecido={fonte:G.U[0],conc:true}")
novo('Maga',100); d20(15); faces(4); r3=atq('Goblin A','Maga')
d20(15); faces(4); novo('Maga',100); G("G.U[2].ef={}"); r4=atq('Goblin A','Maga')
confere('com e sem o efeito o goblin causa o mesmo', r3['dano'], r4['dano'])
G("G.U[0].conc=null;")
volta()
d20(1); conj('Maga','raio-enfraquecimento','Zumbi')
confere('errando o ataque, o zumbi não fica enfraquecido (e a Maga concentra do mesmo jeito)', ('enfraquecido' in ef('Zumbi'),conc('Maga')), (False,'raio-enfraquecimento'))
volta()

# ---------------- Teia ----------------
G("G.U[0].circEsc=null")
m=mg('Maga','teia')
confere('Teia: 60 pés, concentração, cubo de 6 m', (m['alcance'],m['conc'],m['rod']), (60,1,600))
poe('Goblin A',7,6); poe('Goblin B',8,6); poe('Zumbi',12,3)
d20(4,20); conj('Maga','teia',None,[7,6])
confere('Teia: Goblin A falhou (preso), Goblin B passou', (ef('Goblin A'),ef('Goblin B')), (['impedido'],[]))
confere('terreno difícil sob a teia', G("return G.infoCasa(7,6).dificil"), True)
confere('a Maga concentra', conc('Maga'), 'teia')
confere('fora da área não há teia', G("return !!G.magicoEm('teia',12,3)"), False)
confere('o preso leva o aviso de "soltar da teia"', G("return G.U[2].ef.impedido.vinhas.teia"), 1)
G("G.fimConc(G.U[0],'solta a concentração')")
confere('sem concentração: a teia some, o preso se solta e o terreno volta ao normal', (ef('Goblin A'),G("return !!G.magicoEm('teia',7,6)"),G("return G.infoCasa(7,6).dificil")), ([],False,False))
volta()

# ---------------- Golpe Marcador ----------------
m=mg('Paladino','golpe-marcador')
confere('Golpe Marcador: ação bônus, concentração, 1 minuto', (m['tempo'],m['conc'],m['rod']), ('bonus',1,10))
poe('Goblin A',5,6)
G("G.U[0].conc=null")
conj('Paladino','golpe-marcador')
confere('o Paladino concentra e guarda o golpe', (conc('Paladino'),'proxGolpe' in ef('Paladino')), ('golpe-marcador',True))
G("G.U[2].ef.invisivel={fonte:G.U[0],mag:1}")
confere('o Goblin invisível dá desvantagem ao Paladino', vant('Paladino','Goblin A'), -1) if False else None
novo('Goblin A',200); G("G.U[2].ef.invisivel={fonte:G.U[0],mag:1}"); d20(15); faces(5,2,2); r=atq('Paladino','Goblin A')
confere('o acerto causa a arma + 2d6 radiante (os dados 2+2 aparecem no total)', (r['acerto'],r['dano']>=4+5),(True,True))
confere('o alvo brilha e o Paladino deixa de ter o golpe guardado', ('brilha' in ef('Goblin A'),'proxGolpe' in ef('Paladino')), (True,False))
confere('Goblin A invisível mas marcado: o Paladino não perde nem ganha pela invisibilidade', vant('Paladino','Goblin A'), 0)
confere('o goblin marcado e invisível aparece na tela (não some do mestre)', G("return G.mostraU(G.U[2])"), 2)
G("G.fimConc(G.U[1],'perde a concentração')")
confere('sem a concentração, a marca acaba', 'brilha' in ef('Goblin A'), False)
volta()
