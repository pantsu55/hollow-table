# Mapa de teste da etapa 8 (magias de 2º círculo, 3ª parte): Aumentar/Reduzir, Proteção contra Veneno, Nuvem de Adagas, Raio Lunar
# e Chicote Mental
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin arqueiro':4,'Zumbi':5}
def hp(n): return U(n)['hp']
def hpm(n): return U(n)['hpMax']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def limpa(): ev('window.__LOG=[]')
def novo(n,v=80): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.spr.visible=true;g.ef={};g.reacao=true;g.conc=null;G.orderBar()"%(N[n],v))
def reset(n):
    """herói limpo: sem efeitos, PV cheios, reação livre, sem concentração"""
    G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=g.fi.pv;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;G.orderBar();G.painel(g)"%N[n])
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
def fila(): return ev('window.__fila?__fila.length:0')
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias"), ['aumentar-reduzir','protecao-veneno','nuvem-adagas','raio-lua','chicote-mental'])
slots()
def volta():
    for n in N:
        if n in ('Maga','Guerreiro'): reset(n)
        else: novo(n)
    G("window.__LOG=[]")
    slots()
volta()
def mortes(n): return G("return G.U[%d].hp"%N[n])
def vt(n,atr): return G("return G.vantTeste(G.U[%d],%s)"%(N[n],json.dumps(atr)))

# ---------------- Aumentar ----------------
m=mg('Maga','aumentar-reduzir')
confere('Aumentar/Reduzir: 30 pés, concentração, 1 minuto', (m['alcance'],m['conc'],m['rod']), (30,1,10))
confere('os dois lados são alvos válidos (aliado e inimigo)', ('Guerreiro' in validos('Maga','aumentar-reduzir'),'Goblin A' in validos('Maga','aumentar-reduzir')), (True,True))
poe('Goblin A',5,6)
confere('antes: sem vantagem em Força', vt('Guerreiro','for'), 0)
d20(15); faces(5); r0=atq('Guerreiro','Goblin A'); semfaces()
novo('Goblin A',200)
ordem('aum'); conj('Maga','aumentar-reduzir','Guerreiro')
confere('Aumentar: o Guerreiro está aumentado e a Maga concentra', (conc('Maga'),G("return G.U[1].ef.aumentado.k")), ('aumentar-reduzir','aum'))
confere('vantagem em testes de Força, só em Força', (vt('Guerreiro','for'),vt('Guerreiro','des')), (1,0))
d20(15); faces(5,3); r1=atq('Guerreiro','Goblin A'); semfaces()
confere('o acerto causa +1d4 (3) a mais que antes', (r1['acerto'],r1['dano']-r0['dano']), (True,3))
G("G.fimConc(G.U[0],'perde a concentração')")
confere('sem a concentração, o Aumentar acaba', 'aumentado' in ef('Guerreiro'), False)
volta()

# ---------------- Reduzir ----------------
poe('Goblin A',4,5)
ordem('red'); d20(20); conj('Maga','aumentar-reduzir','Goblin A')
confere('Reduzir: o goblin passou na Constituição, nada acontece', 'aumentado' in ef('Goblin A'), False)
volta()
ordem('red'); d20(5); conj('Maga','aumentar-reduzir','Goblin A')
confere('Reduzir: o goblin falhou e fica reduzido', (G("return G.U[2].ef.aumentado.k"),conc('Maga')), ('red','aumentar-reduzir'))
confere('desvantagem em testes de Força', vt('Goblin A','for'), -1)
d20(15); faces(4); novo('Maga',100); G("G.U[2].ef.aumentado=undefined;delete G.U[2].ef.aumentado"); r0=atq('Goblin A','Maga')
d20(15); faces(4); novo('Maga',100); G("G.U[2].ef.aumentado={fonte:G.U[0],conc:true,k:'red'}"); G("R5._d=R5.d;R5.d=function(n){return n===4?3:R5._d(n)}"); r1=atq('Goblin A','Maga'); G("R5.d=R5._d")
confere('Reduzir tira 1d4 (3) do dano, mas nunca abaixo de 1', (r0['acerto'],r1['acerto'],r1['dano']>=1,r0['dano']-r1['dano']<=3), (True,True,True,True))
semfaces()
volta()

# ---------------- Proteção contra Veneno ----------------
m=mg('Maga','protecao-veneno')
confere('Proteção contra Veneno: toque, 1 hora, sem concentração', (m['alcance'],m['conc'],m['rod']), (5,None,600))
G("G.U[1].ef.envenenado={fonte:G.U[2],dur:{n:5,u:G.U[2],quando:'fim'}}")
confere('antes: o Guerreiro está envenenado', 'envenenado' in ef('Guerreiro'), True)
poe('Guerreiro',4,5)
conj('Maga','protecao-veneno','Guerreiro')
confere('o veneno acaba e a resistência a veneno entra, sem concentração', ('envenenado' in ef('Guerreiro'),'protVeneno' in ef('Guerreiro'),conc('Maga')), (False,True,None))
G("var g=G.U[1];g.hp=g.hpMax=100")
h0=hp('Guerreiro'); Ga("await G.dano(G.U[1],10,'veneno',G.U[2])")
confere('dano de veneno pela metade (10 → 5)', h0-hp('Guerreiro'), 5)
h0=hp('Guerreiro'); Ga("await G.dano(G.U[1],10,'radiante',G.U[2])")
confere('dano radiante continua inteiro', h0-hp('Guerreiro'), 10)
# vantagem para não ficar envenenado (Raio Nauseante): dois dados na Constituição, fica o maior
poe('Guerreiro',5,5); G("G.U[0].fi.magias.push('raio-nauseante')"); d20(18,[2,19]); conj('Maga','raio-nauseante','Guerreiro')
confere('Raio Nauseante acerta, mas a salvaguarda tem vantagem (2 e 19): não fica envenenado', ('envenenado' in ef('Guerreiro'),logtem('Proteção contra Veneno')), (False,True))
volta()

# ---------------- Nuvem de Adagas ----------------
m=mg('Maga','nuvem-adagas')
confere('Nuvem de Adagas: 60 pés, concentração, 1 minuto', (m['alcance'],m['conc'],m['rod']), (60,1,10))
def cena():
    volta()   # reset() encerra a concentração: a zona de antes sai do mapa
    for n,(x,z) in {'Maga':(1,1),'Guerreiro':(1,3),'Goblin A':(6,6),'Goblin B':(8,6),'Goblin arqueiro':(12,1),'Zumbi':(12,3)}.items(): poe(n,x,z)
    novo('Goblin A',200); novo('Goblin B',200)
# regra da casa (Gabriel, 25/12/2026): a área que surge em cima de alguém fere na hora, e isso já paga o começo do primeiro turno dela; o livro só fere quem entra ou começa o turno
cena(); faces(4,4,4,4); conj('Maga','nuvem-adagas',None,[6,6])
confere('ao conjurar, quem está na área leva 4d4 cortante (16); quem está fora, nada', (200-hp('Goblin A'),200-hp('Goblin B')), (16,0))
confere('a Maga concentra, e a nuvem ocupa a casa', (conc('Maga'),G("return !!G.magicoEm('adagas',6,6)")), ('nuvem-adagas',True))
faces(2,2,2,2); vez('Goblin A')
confere('regra da casa: o começo do primeiro turno dele na nuvem já está pago', 200-hp('Goblin A'), 16)
G("G.proxRodada()"); vez('Goblin A'); semfaces()
confere('no turno seguinte dentro dela, 4d4 de novo (+8)', 200-hp('Goblin A'), 24)
poe('Goblin A',12,8); faces(1,1,1,1,1,1,1,1); vez('Goblin B'); toca(7,6); pronto(); confere('ao lado da nuvem, nada', hp('Goblin B'), 200)
toca(6,6); pronto()
confere('quem entra andando leva 4d4 (4)', 200-hp('Goblin B'), 4)
toca(7,6); pronto(); toca(6,6); pronto(); semfaces()
confere('entrar de novo no mesmo turno não fere outra vez ("a primeira vez no turno")', 200-hp('Goblin B'), 4)
cena(); poe('Goblin B',7,6); poe('Goblin A',12,8); conj('Maga','nuvem-adagas',None,[6,6]); vez('Guerreiro'); faces(2,2,2,2); Ga("await G.moveForcado(G.U[3],6,6,null)"); semfaces()
confere('empurrado para dentro no turno de outro: entra e leva 4d4 (8)', 200-hp('Goblin B'), 8)
# o caso que motivou a regra: alguém o tira da nuvem antes do turno dele
cena(); faces(4,4,4,4); conj('Maga','nuvem-adagas',None,[6,6]); vez('Guerreiro'); Ga("await G.moveForcado(G.U[2],8,8,null)"); faces(2,2,2,2); vez('Goblin A')
confere('empurrado para fora antes do turno dele: o dano de quando ela surgiu já valeu, e fora dela nada mais', 200-hp('Goblin A'), 16)
toca(7,7); pronto(); toca(6,6); pronto(); semfaces(); confere('se ele volta para dentro, sofre como quem entra (+8)', 200-hp('Goblin A'), 24)
G("G.areaSurge(false)"); cena(); faces(4,4,4,4,2,2,2,2); conj('Maga','nuvem-adagas',None,[6,6]); a=200-hp('Goblin A'); vez('Goblin A'); G("G.areaSurge(true)")
confere('com a regra desligada, vale o livro: nada ao surgir, 4d4 (16) no começo do turno', (a,200-hp('Goblin A')), (0,16)); semfaces()
G("G.fimConc(G.U[0],'perde a concentração')")
confere('sem a concentração, a nuvem some', G("return !!G.magicoEm('adagas',6,6)"), False)
cena(); faces(1,1,1,1,1,1); conj('Maga','nuvem-adagas',None,[6,6],3); semfaces()
confere('no 3º círculo, 6d4 (6)', 200-hp('Goblin A'), 6)
volta()

# ---------------- Raio Lunar ----------------
m=mg('Maga','raio-lua')
confere('Raio Lunar: 120 pés, concentração, 1 minuto', (m['alcance'],m['conc'],m['rod']), (120,1,10))
cena(); d20(5); faces(5,5); conj('Maga','raio-lua',None,[6,6]); semfaces()
confere('ao conjurar, Constituição falha: 2d10 radiante inteiro (10)', (200-hp('Goblin A'),fila()), (10,0))
confere('a Maga concentra, e a luz ocupa a casa', (conc('Maga'),G("return !!G.magicoEm('lua',6,6)")), ('raio-lua',True))
novo('Goblin A',200); d20(20); faces(5,5); vez('Goblin A')
confere('o começo do primeiro turno já está pago: nem rola', (200-hp('Goblin A'),fila()), (0,1))
G("G.proxRodada()"); vez('Goblin A'); semfaces()
confere('no turno seguinte, começa na luz e passa na Constituição: metade (5)', (200-hp('Goblin A'),fila()), (5,0))
G("G.trocaLuzBat('noite')")
confere('de noite, a luz do raio é penumbra (só no cilindro)', ev('[__G.nivelLuz(6,6),__G.nivelLuz(6,9)]'), [1,0])
G("G.trocaLuzBat('dia');G.fimConc(G.U[0],'perde a concentração')")
confere('sem a concentração, o raio acaba', G("return !!G.magicoEm('lua',6,6)"), False)
volta()

# ---------------- Chicote Mental ----------------
m=mg('Maga','chicote-mental')
confere('Chicote Mental: 90 pés, ação, sem concentração', (m['alcance'],m['tempo'],m['conc']), (90,'acao',None))
poe('Goblin A',6,6); novo('Goblin A',200)
d20(5); faces(3,3,3); conj('Maga','chicote-mental','Goblin A'); semfaces()
confere('Inteligência falha: 3d6 psíquico (9) e fica sob o Chicote', (200-hp('Goblin A'),'chicote' in ef('Goblin A')), (9,True))
confere('sem reação enquanto dura', G("return G.reacaoLivre(G.U[2])"), False)
G("G.U[2].acao=true;G.U[2].bonus=true;G.U[2].mov=6")
ordem('mover'); Ga("await G.escolheChicote(G.U[2])")
confere('escolheu mover: perde a ação e a ação bônus, mantém o movimento', G("return [G.U[2].acao,G.U[2].bonus,G.U[2].mov]"), [False,False,6])
G("G.U[2].acao=true;G.U[2].bonus=true;G.U[2].mov=6")
ordem('acao'); Ga("await G.escolheChicote(G.U[2])")
confere('escolheu agir: perde o movimento e a ação bônus', G("return [G.U[2].acao,G.U[2].bonus,G.U[2].mov]"), [True,False,0])
# no turno de verdade, com a pergunta no começo dele
for esc,quer in (('acao',[True,False,0]),('mover',[False,False,6]),('bonus',[False,True,0])):
    ordem(esc); G("G.U[2].ef.chicote={fonte:G.U[0],dur:{n:1,u:G.U[2],quando:'fim'}}"); vez('Goblin A')
    confere('no turno de verdade, escolheu '+esc+': ação, ação bônus e casas', G("return [G.U[2].acao,G.U[2].bonus,G.U[2].mov]"), quer)
volta()
poe('Goblin A',6,6); novo('Goblin A',200)
d20(20); faces(3,3,3); conj('Maga','chicote-mental','Goblin A'); semfaces()
confere('Inteligência passa: metade (4) e sem Chicote', (200-hp('Goblin A'),'chicote' in ef('Goblin A')), (4,False))
volta()
d20(5); faces(1,1,1,1); poe('Goblin A',6,6); novo('Goblin A',200); conj('Maga','chicote-mental','Goblin A',None,3); semfaces()
confere('no 3º círculo, mais um alvo e o mesmo dano base (3d6 = 3)', 200-hp('Goblin A'), 3)
print('sem erros')
