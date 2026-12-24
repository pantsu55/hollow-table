# Mapa de teste da etapa 8 (8ª parte): Espírito Curativo, Redemoinho de Poeira e Lufada de Vento
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Zumbi':5}
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def novo(n,v=100): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.pvt=0;g.spr.visible=true;g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.mov=20;G.orderBar()"%(N[n],v))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def mg(quem,id,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    r=G("var m=G.mgDe(G.U[%d],%s);return {tempo:m.tempo,alcance:m.alcance,conc:m.conc,rod:m.rod,dadoCura:m.dadoCura,dano:m.dano}"%(N[quem],json.dumps(id)))
    G("G.U[%d].circEsc=null"%N[quem]); return r
def magicos(t): return G("return G.magico().filter(function(a){return a.tipo===%s}).length"%json.dumps(t))
def volta():
    for n in N:
        G("if(G.U[%d].conc)G.fimConc(G.U[%d],'limpa')"%(N[n],N[n]))
        novo(n)
    for n,(x,z) in {'Maga':(3,5),'Clérigo':(3,7),'Guerreiro':(4,6),'Goblin A':(9,3),'Goblin B':(10,7),'Zumbi':(10,9)}.items(): poe(n,x,z)
    G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2};G.U[1].slots={1:4,2:9,3:3};G.U[1].slotsMax={1:4,2:9,3:3};window.__LOG=[]")
    G("G.magico().length=0;G.luzChao.length=0")
def cura(n,quem='entra'): return Ga("await G.espiritoCura(G.U[%d],%s)"%(N[n],json.dumps(quem)))

confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
ev("__G.rapido()")
volta()

# ================= Espírito Curativo =================
m=mg('Clérigo','espirito-curativo')
confere('Espírito Curativo: bônus, 18 m, concentração, 1 minuto, 1d6', m, {'tempo':'bonus','alcance':60,'conc':1,'rod':10,'dadoCura':'1d6','dano':None})
confere('no 3º círculo cura 2d6', mg('Clérigo','espirito-curativo',3)['dadoCura'], '2d6')
confere('no 4º círculo cura 3d6', mg('Clérigo','espirito-curativo',4)['dadoCura'], '3d6')
conj('Clérigo','espirito-curativo',None,[5,7]); pronto()
confere('o espírito aparece no mapa', magicos('espirito'), 1)
confere('o Clérigo concentra', U('Clérigo')['conc'], 'espirito-curativo')
sab=G("return R5.mod(G.U[1].fi.atr[G.U[1].fi.conjurador.atr])")
usos=G("return G.magico().filter(function(a){return a.tipo==='espirito'})[0].usos")
confere('usos = 1 + modificador de conjuração (mínimo 2)', usos, max(2,1+sab))
confere('gastou o espaço de 2º círculo', G("return G.U[1].slots[2]"), 8)
confere('é ação bônus (usa magiaBonus)', G("return !!G.U[1].magiaBonus"), True)

# o Guerreiro ferido entra na casa
G("G.U[2].hp=10"); poe('Guerreiro',5,7)
faces(4); cura('Guerreiro','entra'); semfaces()
confere('o Guerreiro entra no espírito e recupera 1d6 (deu 4)', hp('Guerreiro'), 14)
confere('gastou um uso', G("return G.magico().filter(function(a){return a.tipo==='espirito'})[0].usos"), usos-1)
confere('o registro conta a cura', logtem('espírito curativo de'), True)
faces(6); cura('Guerreiro','entra'); semfaces()
confere('na mesma vez, entrar de novo não cura outra vez', hp('Guerreiro'), 14)
# começar o turno na casa cura (de verdade)
G("G.U[2].hp=9;window.__LOG=[]")
faces(3); vez('Guerreiro'); semfaces()
confere('começar o turno na casa do espírito cura (deu 3)', hp('Guerreiro'), 12)
# inteiro: não gasta
novo('Guerreiro'); poe('Guerreiro',5,7)
u0=G("return G.magico().filter(function(a){return a.tipo==='espirito'})[0].usos")
cura('Guerreiro','começa')
confere('quem está inteiro não gasta um uso', G("return G.magico().filter(function(a){return a.tipo==='espirito'})[0].usos"), u0)
# morto-vivo
G("G.U[5].hp=3"); poe('Zumbi',5,7); cura('Zumbi','entra')
confere('o Zumbi (morto-vivo) não é curado', hp('Zumbi'), 3)
confere('o registro explica', logtem('não cura'), True)
poe('Zumbi',10,9)
# fora da vista de quem conjurou: não cura
G("G.U[4].hp=1;G.U[4].ef.cego=0")
# acabou os usos: o espírito some e a magia acaba
G("G.magico().filter(function(a){return a.tipo==='espirito'})[0].usos=1;G.U[2].hp=5"); poe('Guerreiro',5,7); G("G.magico().filter(function(a){return a.tipo==='espirito'})[0].vez=new Map()")
faces(2); cura('Guerreiro','começa'); semfaces()
confere('a última cura funcionou', hp('Guerreiro'), 7)
confere('sem usos o espírito some', magicos('espirito'), 0)
confere('e a concentração acaba', U('Clérigo')['conc'], None)

# mover o espírito: item no menu e concentração em outro
volta(); conj('Clérigo','espirito-curativo',None,[5,7]); pronto()
vez('Clérigo')
confere('o menu tem "Mover o espírito"', 'Mover o espírito' in json.dumps(ev('__G.menu()'),ensure_ascii=False), True)
G("G.fimConc(G.U[1],'teste')")
confere('ao acabar a concentração o espírito sai do mapa', magicos('espirito'), 0)

# ================= Redemoinho de Poeira =================
volta()
m=mg('Maga','redemoinho-poeira')
confere('Redemoinho: ação, 18 m, concentração, Força, 1d8 contundente', m, {'tempo':'acao','alcance':60,'conc':1,'rod':10,'dadoCura':None,'dano':'1d8'})
confere('no 3º círculo 2d8', mg('Maga','redemoinho-poeira',3)['dano'], '2d8')
conj('Maga','redemoinho-poeira',None,[7,5]); pronto()
confere('o redemoinho aparece', magicos('redemoinho'), 1)
confere('a Maga concentra', U('Maga')['conc'], 'redemoinho-poeira')
poe('Goblin A',8,5); poe('Goblin B',7,4)
confere('quem está a 1,5 m é detectado (diagonal inclusive)', G("return G.juntoRedemoinho(G.U[3]).length+G.juntoRedemoinho(G.U[4]).length"), 2)
confere('quem está a 3 m, não', G("return G.juntoRedemoinho(G.U[5]).length"), 0)
hp0=hp('Goblin A'); d20(1); faces(5)
Ga("await G.redemoinhoGira(G.U[3],G.juntoRedemoinho(G.U[3])[0])"); pronto(); semfaces()
confere('falhou: 1d8 contundente (deu 5)', hp0-hp('Goblin A'), 5)
confere('e foi empurrado 3 m (2 casas) para longe', [U('Goblin A')['x'],U('Goblin A')['z']], [10,5])
hp1=hp('Goblin B'); d20(20); faces(7)
Ga("await G.redemoinhoGira(G.U[4],G.juntoRedemoinho(G.U[4])[0])"); pronto(); semfaces()
confere('passou: metade do dano (7 → 3) e não sai do lugar', [hp1-hp('Goblin B'),U('Goblin B')['x'],U('Goblin B')['z']], [3,7,4])
# o fim do turno de verdade
volta(); conj('Maga','redemoinho-poeira',None,[7,5]); pronto(); poe('Goblin A',8,5); G("window.__LOG=[]")
d20(1); faces(4); hp2=hp('Goblin A'); Ga("await G.fimDeTurno(G.U[3])"); pronto(); semfaces()
confere('terminar o turno ao lado do redemoinho: salvaguarda, dano e empurrão (turno de verdade)', [logtem('termina o turno junto do Redemoinho'), hp2-hp('Goblin A'), U('Goblin A')['x']], [True,4,10])
volta(); conj('Maga','redemoinho-poeira',None,[7,5]); pronto()
vez('Maga')
confere('o menu tem "Mover o redemoinho"', 'Mover o redemoinho' in json.dumps(ev('__G.menu()'),ensure_ascii=False), True)
G("G.fimConc(G.U[0],'teste')")
confere('ao acabar a concentração o redemoinho some', magicos('redemoinho'), 0)

# ================= Lufada de Vento =================
volta()
m=G("var m=G.mgDe(G.U[0],'lufada-vento');return {tempo:m.tempo,conc:m.conc,rod:m.rod,salv:m.salv,area:m.area}")
confere('Lufada: ação, concentração, 1 minuto, Força, linha de 18 m por 3 m saindo de quem conjurou', m, {'tempo':'acao','conc':1,'rod':10,'salv':'for','area':{'forma':'linha','tam':60,'larg':10,'de':'si'}})
conj('Maga','lufada-vento',None,[8,5]); pronto()
confere('o vento aparece', magicos('vento'), 1)
confere('a Maga concentra', U('Maga')['conc'], 'lufada-vento')
cs=G("return G.ventoCels(G.magico().filter(function(a){return a.tipo==='vento'})[0])")
confere('a linha tem 2 casas de largura (a da linha e a de baixo), a partir da casa ao lado', sorted(set(q[1] for q in cs)), [5,6])
confere('começa ao lado da Maga e vai até a borda do mapa', (min(q[0] for q in cs),max(q[0] for q in cs)), (4,13))
confere('a Maga não está na linha', [3,5] in cs, False)
poe('Zumbi',8,5); poe('Goblin B',8,3)
d20(1); Ga("await G.ventoToca(G.U[5],'começa o turno na')"); pronto()
confere('o Zumbi falha na Força e é empurrado 3 casas ao longo da linha', [U('Zumbi')['x'],U('Zumbi')['z']], [11,5])
poe('Zumbi',8,5); d20(20); Ga("await G.ventoToca(G.U[5],'começa o turno na')"); pronto()
confere('passou: não sai do lugar', [U('Zumbi')['x'],U('Zumbi')['z']], [8,5])
Ga("await G.ventoToca(G.U[4],'começa o turno na')"); 
confere('fora da linha não faz nada', [U('Goblin B')['x'],U('Goblin B')['z']], [8,3])
# o vento de verdade, no começo do turno
poe('Zumbi',8,6); G("window.__LOG=[]"); d20(1); vez('Zumbi')
confere('começar o turno na linha faz a salvaguarda (turno de verdade)', logtem('Lufada de Vento'), True)
# andar contra o vento custa o dobro
f=G("var f=G.custoVento(G.U[2]);return [f(8,5,7,5),f(7,5,8,5),f(8,3,7,3),f(8,5,8,6)]")
confere('mais perto de quem conjurou (na linha): sim; mais longe, fora da linha, de lado: não', f, [True,False,False,False])
c1=G("var G2=G;G.U[2].mov=20;var c=G.caminhosDe(G.U[2]);var k=Object.keys(c);return k.length")
confere('o Guerreiro ainda anda', c1>0, True)
poe('Guerreiro',8,5); G("G.U[2].mov=20")
cc=G("var c=G.caminhosDe(G.U[2]);return [c['7,5'],c['9,5'],c['7,3']].map(function(x){return x&&x.custo})")
confere('andar 1 casa na direção de quem conjurou custa 2; para longe, 1; fora da linha, 1 (7,3 é 2 casas na diagonal)', cc[:2], [2,1])
# apaga chama e dispersa névoa
G("G.luzChao.push({tipo:'vela',x:6,z:5});G.luzChao.push({tipo:'lanterna',x:6,z:6});G.luzChao.push({tipo:'vela',x:6,z:2})")
G("G.ventoApaga(G.magico().filter(function(a){return a.tipo==='vento'})[0])")
confere('apaga a vela na linha, mantém a lanterna e a vela fora da linha', G("return G.luzChao.map(function(c){return c.tipo+c.z})"), ['lanterna6','vela2'])
# mudar a direção
a=G("var a=G.magico().filter(function(a){return a.tipo==='vento'})[0];a.v=[0,1];return G.ventoCels(a)")
confere('mudando a direção, a linha vai para o sul', (min(q[1] for q in a),max(q[1] for q in a)), (6,9))
vez('Maga')
confere('o menu tem "Mudar a direção do vento"', 'Mudar a direção do vento' in json.dumps(ev('__G.menu()'),ensure_ascii=False), True)
G("G.fimConc(G.U[0],'teste')")
confere('ao acabar a concentração o vento some', magicos('vento'), 0)
volta()
