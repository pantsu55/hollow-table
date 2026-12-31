# Mapa de teste da etapa 17b (muralhas): Muralha de Vento, de Água (Xanathar) e de Areia (Xanathar). Cada conferência cita a frase do livro.
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin C':4}
def U_(n): return 'G.U[%d]'%N[n]
def reset(n,v=200):
    G("var g=%s;if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=%d;g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.mov=6;G.orderBar()"%(U_(n),v))
def volta():
    for n in N: reset(n)
    for n,(x,z) in {'Maga':(2,5),'Guerreiro':(3,6),'Goblin A':(10,5),'Goblin B':(10,6),'Goblin C':(12,10)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); G("var u=G.U[0];u.slots={1:4,2:3,3:9};u.slotsMax={1:4,2:3,3:9};G.checaVisao()")
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def muro(id,x,z,giro=1):
    Ga("var u=G.U[0];u.giroArea=%d;u.acao=true;await G.conjurar(u,%s,null,[%d,%d])"%(giro,json.dumps(id),x,z))
def cels(t): return G("return G.magico().filter(function(a){return a.tipo===%s}).map(function(a){return [a.x,a.z]})"%json.dumps(t))
def fim(): G("var u=G.U[0];if(u.conc)G.fimConc(u,null)")
def chance(a,b): return G("var a=%s,b=%s;var w=a.fi.armas.filter(function(w){return w.distancia})[0];return G.chanceTxt(a,b,w)"%(U_(a),U_(b)))
def vant(a,b,ret=1): return G("var a=%s,b=%s;var w=a.fi.armas.filter(function(w){return !!w.distancia===%s})[0];return G.vantagemDe(a,b,w,%s).mo"%(U_(a),U_(b),'true' if ret else 'false','true' if ret else 'false'))
def cam(n,x,z): return G("var c=G.caminhosDe(%s)['%d,%d'];return c?c.custo:null"%(U_(n),x,z))
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
confere('a Maga tem as três muralhas', G("return G.U[0].fi.magias.slice(0,3)"), ['muralha-vento','muralha-agua','muralha-areia'])
volta(); vez('Maga')
# ---------------- Vento ----------------
# "When the wall appears, each creature within its area must make a Strength saving throw. A creature takes 3d8 bludgeoning damage on a failed save, or half as much on a successful one"
poe('Goblin A',6,5); poe('Goblin B',6,6); d20(1,20)
muro('muralha-vento',6,5)
confere('a parede de 15 m: 10 casas numa linha', (len(cels('muroVento')), sorted(set(x for x,z in cels('muroVento')))), (10,[6]))
da,db=200-U('Goblin A')['hp'],200-U('Goblin B')['hp']
confere('quem falha leva 3d8, quem passa leva metade', (3<=da<=24, 1<=db<=12, U('Maga')['conc']), (True,True,'muralha-vento'))
confere('a casa diz qual é a parede', G("return G.magicoTxt(6,4)"), ' · Muralha de Vento')
# "Arrows, bolts, and other ordinary projectiles launched at targets behind the wall are deflected upward and automatically miss"
poe('Goblin A',10,5); poe('Goblin B',10,6)
confere('flecha que cruza a parede: chance zero, dos dois lados', (chance('Goblin A','Maga'), chance('Goblin B','Guerreiro')), ('0% · o vento desvia','0% · o vento desvia'))
h=U('Maga')['hp']; d20(20)
r=Ga("var a=G.U[2],w=a.fi.armas.filter(function(w){return w.distancia})[0];r=await G.atacar(a,G.U[0],w)")
confere('nem um 20 acerta', (r['acerto'], U('Maga')['hp']==h, logtem('joga o projétil para cima')), (False,True,True))
confere('Raio Ardente (magia) atravessa', G("return G.ventoDesvia(G.U[0],G.U[2],{distancia:[120,120],magia:1})"), False)
poe('Goblin C',9,9)
confere('do mesmo lado da parede, a flecha voa normalmente', G("return G.ventoDesvia(G.U[2],G.U[4],G.U[2].fi.armas.filter(function(w){return w.distancia})[0])"), False)
# "Fog, smoke, and other gases" ficam de fora
G("G.NUVENS().push({x:6,z:5,raio:10,fim:999,dono:null,nevoa:1});G.checaVisao()")
confere('a névoa não entra nas casas da parede', (G("return G.naNuvem(6,5)"), G("return G.naNuvem(5,5)")), (False,True))
G("G.NUVENS().length=0")
# "Small or smaller flying creatures or objects can't pass through the wall" / "Creatures in gaseous form can't pass through it"
confere('a pé, o Guerreiro atravessa', cam('Guerreiro',7,6) is not None, True)
G("var z=G.U[1];z.ef.gasosa={fonte:z}")
confere('em Forma Gasosa, não passa', (cam('Guerreiro',7,6), G("return G.barradoVento(G.U[1])")), (None,True))
G("var z=G.U[1];z.ef={voo:{fonte:z}}")
confere('Médio voando passa', (G("return G.barradoVento(G.U[1])"), cam('Guerreiro',7,6) is not None), (False,True))
G("var g=G.U[2];g.ef.voo={fonte:g}")
confere('Pequeno voando (goblin) não passa', G("return G.barradoVento(G.U[2])"), True)
fim(); confere('fim da concentração: a parede some e a flecha volta a acertar', (cels('muroVento'), G("return G.ventoDesvia(G.U[2],G.U[0],G.U[2].fi.armas.filter(function(w){return w.distancia})[0])")), ([],False))
# ---------------- Água ----------------
volta(); vez('Maga'); muro('muralha-agua',6,5)
confere('a parede de 9 m: 6 casas', len(cels('muroAgua')), 6)
# "The wall's space is difficult terrain"
poe('Guerreiro',5,5)
confere('entrar na água custa o dobro (voando, não)', cam('Guerreiro',6,5), 2)
G("var z=G.U[1];z.ef.voo={fonte:z}"); confere('voando passa por cima', cam('Guerreiro',6,5), 1); G("G.U[1].ef={}")
# "Any ranged weapon attack that enters the wall's space has disadvantage on the attack roll"
confere('flecha que entra na parede: desvantagem', 'muralha de água' in vant('Goblin A','Maga'), True)
poe('Goblin C',6,5); confere('atirar em quem está dentro dela também', 'muralha de água' in vant('Goblin A','Goblin C'), True)
poe('Goblin C',12,10); confere('sem cruzar, nada', 'muralha de água' in vant('Goblin A','Goblin B'), False)
# "Fire damage is halved if the fire effect passes through the wall to reach its target"
poe('Guerreiro',3,6)
def fogo(de,quem,q=20):
    h0=U(quem)['hp']; Ga("await G.dano(%s,%d,'fogo',G.U[0],{deFogo:%s,mag:1})"%(U_(quem),q,de)); return h0-U(quem)['hp']
confere('fogo que atravessa: metade', (fogo('G.U[0]','Goblin A'), logtem('atravessa a muralha de água')), (10,True))
confere('fogo do mesmo lado: inteiro', fogo('G.U[4]','Goblin A'), 20)
# Raio Ardente de verdade, pelo ataque; e a Bola de Fogo, que sai do ponto
d20(15,15,15); h0=U('Goblin A')['hp']; Ga("var u=G.U[0];u.acao=true;await G.conjurar(u,'raio-ardente',G.U[2],null,{alvos:[G.U[2],G.U[2],G.U[2]]})")
confere('Raio Ardente através da água: cada raio pela metade', (3<=h0-U('Goblin A')['hp']<=18, logtem('atravessa a muralha de água')), (True,True))
volta(); vez('Maga'); muro('muralha-agua',6,5); ev("window.__LOG=[]")
G("G.U[0].conc=null") ; d20(1,1); Ga("var u=G.U[0];u.acao=true;await G.conjurar(u,'bola-fogo',null,[10,5])")
confere('Bola de Fogo que estoura do outro lado não passa pela parede: dano inteiro', (200-U('Goblin A')['hp']>=8, logtem('atravessa a muralha de água')), (True,False))
G("G.U[0].conc={magia:'muralha-agua',efeito:'muroAgua',zona:'muroAgua',alvos:[],rodadas:100}"); fim()
confere('a parede de água some', cels('muroAgua'), [])
# ---------------- Areia ----------------
volta(); vez('Maga'); poe('Goblin C',6,6); muro('muralha-areia',6,5)
confere('9 m por 3 m de espessura: 12 casas', (len(cels('muroAreia')), sorted(set(x for x,z in cels('muroAreia')))), (12,[6,7]))
# "A creature in the wall's space is blinded"
confere('quem está dentro fica cego', (ef('Goblin C'), ef('Goblin A')), (['cego'],[]))
# "It blocks line of sight"
confere('ninguém enxerga através dela', (G("return G.ve(G.U[0],G.U[2])"), G("return G.ve(G.U[2],G.U[0])"), G("return G.ve(G.U[2],G.U[3])")), (False,False,True))
confere('atacar através: desvantagem, com o motivo', any('muralha de areia' in m for m in vant('Goblin A','Maga')), True)
# "but not movement" / "must spend 3 feet of movement for every 1 foot it moves there"
poe('Guerreiro',5,5)
confere('cada casa dentro da areia custa 3', (cam('Guerreiro',6,5), cam('Guerreiro',7,5)), (3,6))
poe('Guerreiro',6,5); confere('entrando, fica cego', ef('Guerreiro'), ['cego'])
poe('Guerreiro',5,5); confere('saindo, volta a enxergar', ef('Guerreiro'), [])
G("var z=G.U[1];z.ef.voo={fonte:z}"); poe('Guerreiro',6,5)
confere('voando passa por cima: não cega e não custa mais', (ef('Guerreiro'), cam('Guerreiro',7,5)), (['voo'],1)); G("G.U[1].ef={}")
poe('Guerreiro',3,6)
# cegueira de outra fonte não é desfeita pela areia
G("G.U[3].ef.cego={fonte:G.U[0]}"); poe('Goblin B',6,7); poe('Goblin B',10,6)
confere('quem já era cego continua cego ao sair', ef('Goblin B'), ['cego']); G("G.U[3].ef={}")
# voltar a jogada com a parede no mapa (desenho refeito)
G("var f=G.fotoJogada();G.poeFoto(f)"); espera(600)
confere('depois de refazer a foto, a parede continua', len(cels('muroAreia')), 12)
fim(); confere('fim: a parede some, o cego volta a enxergar e a visão volta', (cels('muroAreia'), ef('Goblin C'), G("return G.ve(G.U[0],G.U[2])")), ([],[],True))
# ---------------- Água congelada (decisão do Gabriel, 31/12/2026) ----------------
# "Spells that deal cold damage that pass through the wall cause the area of the wall they pass through to freeze solid [...] Each 5-foot-square frozen section has AC 5 and 15 hit points"
def gelo(): return G("return G.magico().filter(function(a){return a.tipo==='muroAgua'&&a.gelo>0}).map(function(a){return [a.x,a.z,a.gelo]})")
volta(); vez('Maga'); poe('Guerreiro',5,5); muro('muralha-agua',6,5)
confere('antes do frio, sem gelo', gelo(), [])
d20(15); G("G.U[0].acao=true"); Ga("await G.conjurar(G.U[0],'raio-gelo',G.U[2],null)")
confere('o Raio de Gelo congela a casa que atravessa', ([q[:2] for q in gelo()], gelo()[0][2], logtem('O frio congela uma casa')), ([[6,5]],15,True))
confere('o raio passou e feriu', U('Goblin A')['hp']<200, True)
confere('a casa diz que está congelada', G("return G.magicoTxt(6,5)"), ' · muralha congelada (CA 5, 15 PV)')
confere('o gelo barra o ataque à distância, dos dois lados', (G("return G.geloBarra(G.U[2],G.U[0])"), G("return G.geloBarra(G.U[0],G.U[2])"), G("var g=G.U[2],w=g.fi.armas.filter(function(w){return w.distancia})[0];return G.alcanca?G.alcanca(g,G.U[0],w):false")), (True,True,False))
confere('ao lado do gelo, fora da linha, o tiro continua', G("return G.geloBarra(G.U[2],G.U[4])"), False)
confere('quem anda não entra no gelo; voando, passa', (cam('Guerreiro',6,5), G("G.U[1].ef.voo={fonte:G.U[1]};var c=G.caminhosDe(G.U[1])['6,5'];G.U[1].ef={};return !!c")), (None,True))
confere('empurrão contra o gelo não entra', G("return G.destinoEmpurrao({x:4,z:5},G.U[1]).erro"), 'tem um obstáculo atrás')
confere('o Guerreiro, ao lado, pode atacar o gelo', G("return G.casasGelo(G.U[1])"), ['6,5'])
G("var f=G.fotoJogada();G.poeFoto(f)"); espera(400); confere('refazer a jogada mantém o gelo', len(gelo()), 1)
G("G.U[1].acao=true;G.U[1].ataquesRest=0"); d20(15); Ga("await G.atacaGelo(G.U[1],6,5)")
p=gelo()[0][2] if gelo() else 0
confere('o golpe tira PV do gelo', p<15, True)
for i in range(4):
    if not gelo(): break
    G("G.U[1].acao=true"); d20(20); Ga("await G.atacaGelo(G.U[1],6,5)")
confere('a 0 PV a casa vira um buraco na muralha', (gelo(), len(cels('muroAgua')), logtem('destrói o gelo'), cam('Guerreiro',6,5)), ([],5,True,1))
# Cone e outras áreas de frio congelam as casas que cobrem
volta(); vez('Maga'); muro('muralha-agua',6,5); G("G.congelaMuro([[6,4],[6,5]])")
confere('duas casas cobertas por uma área de frio', len(gelo()), 2)
fim(); confere('fim da concentração: o gelo some junto', (cels('muroAgua'), G("return G.geloBarra(G.U[2],G.U[0])")), ([],False))
