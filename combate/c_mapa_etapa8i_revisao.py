# Revisão da 8ª parte (24/12/2026): Espírito Curativo, Redemoinho de Poeira, Lufada de Vento e as chamas. Cada bloco falhava no código anterior.
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Zumbi':5}
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def conta(txt): return sum(txt in l for l in ev('window.__LOG'))
def novo(n,v=100): G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=%d;g.pvt=0;g.spr.visible=true;g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.mov=20;g.luzes=[];g.estavel=false;g.mortes={s:0,f:0};G.orderBar()"%(N[n],v))
def conj(quem,id,alvo=None,ponto=None):
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null')); pronto()
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def moeda(v): ev("(function(){if(!R5._d)R5._d=R5.d;R5.d=function(n){return n===2?%d:R5._d(n)}})()"%v)   # o d2 das lanternas
def usos(): return G("var a=G.magico().filter(function(a){return a.tipo==='espirito'})[0];return a?a.usos:0")
def volta():
    for n in N: novo(n)
    for n,(x,z) in {'Maga':(3,5),'Clérigo':(3,7),'Guerreiro':(4,6),'Goblin A':(12,1),'Goblin B':(12,8),'Zumbi':(13,9)}.items(): poe(n,x,z)
    G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[1].slots={1:4,2:9,3:3};G.magico().length=0;G.luzChao.length=0;G.nuvens().length=0;window.__LOG=[]")
ev("__G.rapido()")

# ================= Espírito Curativo =================
# "you can cause the spirit to restore": quem conjurou escolhe, então o inimigo não é curado nem gasta um uso
volta(); poe('Goblin A',6,7); G("G.U[3].hp=5"); conj('Clérigo','espirito-curativo',None,[6,7]); u0=usos()
vez('Goblin A')
confere('o goblin que começa o turno no espírito não é curado, e o uso não se perde', (hp('Goblin A'),usos()), (5,u0))
poe('Goblin A',12,1)
# conjurar em cima de um aliado não é "entrar" nem "começar o turno": cura só no começo do turno dele
volta(); poe('Guerreiro',6,7); G("G.U[2].hp=10"); conj('Clérigo','espirito-curativo',None,[6,7])
confere('conjurado em cima do Guerreiro ferido: ainda não cura', (hp('Guerreiro'),usos()), (10,u0))
faces(4); vez('Guerreiro'); faces()
confere('no começo do turno dele, cura uma vez só (4, + 4 do Discípulo da Vida)', (hp('Guerreiro'),usos()), (18,u0-1))
# caído a 0 PV: começa o turno na casa, a cura vem antes da salvaguarda contra a morte
volta(); poe('Guerreiro',6,7); conj('Clérigo','espirito-curativo',None,[6,7]); G("var u=G.U[2];u.hp=0;u.ef.caido={}")
faces(3); vez('Guerreiro'); faces()
confere('o Guerreiro caído volta a si com 7 PV (3 + 4) no começo do turno e pode agir, sem salvaguarda contra a morte', (hp('Guerreiro'),U('Guerreiro')['acao'],logtem('salvaguarda contra a morte'),usos()), (7,True,False,u0-1))
# morto-vivo do próprio lado: o livro não deixa
volta(); poe('Zumbi',6,7); conj('Clérigo','espirito-curativo',None,[6,7]); G("G.U[5].team='a';G.U[5].hp=3")
Ga("await G.espiritoCura(G.U[5],'começa')")
confere('morto-vivo aliado também não é curado', (hp('Zumbi'),usos(),logtem('não cura')), (3,u0,True))
G("G.U[5].team='b'")
# entrar empurrado também é entrar
volta(); poe('Guerreiro',5,7); G("G.U[2].hp=10"); conj('Clérigo','espirito-curativo',None,[6,7]); faces(5)
Ga("await G.moveForcado(G.U[2],6,7,null)"); faces()
confere('empurrado para a casa do espírito, cura (5 + 4)', hp('Guerreiro'), 19)

# ================= Redemoinho de Poeira =================
# quem termina o turno dentro da casa dele também é jogado 3 m
volta(); conj('Maga','redemoinho-poeira',None,[7,5]); poe('Goblin A',7,5); d20(1); faces(4)
Ga("await G.fimDeTurno(G.U[3])"); faces()
confere('dentro do redemoinho: 4 de dano e jogado 3 m para longe dele', (100-hp('Goblin A'),ev("R5.dist(7,5,%d,%d)"%(U('Goblin A')['x'],U('Goblin A')['z']))), (4,2))
# passando por terra solta, levanta poeira de 3 m de raio até o começo do próximo turno de quem conjurou
volta(); conj('Maga','redemoinho-poeira',None,[7,5]); vez('Maga')
G("G.moveRedemoinho(G.U[0],G.magico().filter(function(a){return a.tipo==='redemoinho'})[0],8,6)")
confere('na grama não levanta poeira', G("return G.nuvens().length"), 0)
G("G.moveRedemoinho(G.U[0],G.magico().filter(function(a){return a.tipo==='redemoinho'})[0],8,2)")
confere('sobre a terra solta, a nuvem cobre 3 m em volta dele', [G("return G.naNuvem(%d,%d)"%q) for q in ((8,2),(8,4),(10,2),(8,5),(11,2))], [True,True,True,False,False])
confere('a poeira tapa a visão', G("return G.ve(G.U[0],{ef:{},x:8,z:2})"), False)
vez('Goblin A')
confere('no turno do goblin ela continua', G("return G.naNuvem(8,2)"), True)
vez('Maga')
confere('no começo do próximo turno da Maga, assenta', G("return G.naNuvem(8,2)"), False)
G("G.moveRedemoinho(G.U[0],G.magico().filter(function(a){return a.tipo==='redemoinho'})[0],7,1);G.fimConc(G.U[0],null)")
confere('sem concentração, somem o redemoinho e a poeira', (G("return G.magico().length"),G("return G.nuvens().length")), (0,0))

# ================= Lufada de Vento =================
# livro de 2014: só "each creature that starts its turn in the line"; entrar ou andar na linha não pede salvaguarda
volta(); poe('Guerreiro',9,8); conj('Maga','lufada-vento',None,[8,5]); vez('Guerreiro'); ev("window.__LOG=[]")
Ga("var u=G.U[2];u.mov=20;await G.andar(u,G.caminhosDe(u)['7,5'])"); pronto()
confere('o Guerreiro entra na linha e anda dentro dela sem salvaguarda e sem ser empurrado', (U('Guerreiro')['x'],U('Guerreiro')['z'],conta('salvaguarda de Força')), (7,5,0))
d20(1); vez('Guerreiro')
confere('começando o turno na linha, faz a salvaguarda e, falhando, vai 4,5 m', (conta('salvaguarda de Força'),U('Guerreiro')['x']), (1,10))
# 2 pés para cada pé ao se aproximar: quem está na linha paga ao sair dela na diagonal para mais perto, e soma com terreno difícil (não é um)
volta(); conj('Maga','lufada-vento',None,[8,5]); poe('Guerreiro',8,5)
def custo(x,z): return G("G.U[2].mov=20;var c=G.caminhosDe(G.U[2])['%d,%d'];return c?c.custo:null"%(x,z))
confere('1 casa contra o vento: 2; 1 casa a favor: 1; saindo da linha na diagonal para mais perto: 2', (custo(7,5),custo(9,5),custo(7,4)), (2,1,2))
G("G.magico().push({tipo:'terra',x:7,z:5,dono:G.U[0]})")
confere('contra o vento e em terreno difícil: 3', custo(7,5), 3)
G("G.U[2].ef.voo={pes:60}")
confere('voando: 2 (o chão não conta, o vento sim)', custo(7,5), 2)
# a lanterna tem 50% de chance de apagar; a tocha e a vela apagam sempre, e quem segurava continua com elas
volta(); G("[2,3].forEach(function(i){G.U[i].rec=G.U[i].rec||{}});G.U[2].rec.tocha=0;G.U[2].rec.lanterna=0;G.U[2].luzes=[{tipo:'tocha'},{tipo:'lanterna'}]"); poe('Guerreiro',7,5)
moeda(2); conj('Maga','lufada-vento',None,[8,5])
confere('a tocha apaga e volta para a mochila; a lanterna aguentou (50%)', (G("return G.U[2].luzes.map(function(l){return l.tipo})"),G("return G.U[2].rec.tocha")), (['lanterna'],1))
moeda(1); G("G.ventoApaga(G.magico().filter(function(a){return a.tipo==='vento'})[0])")
confere('na outra metade das vezes a lanterna também apaga', (G("return G.U[2].luzes.length"),G("return G.U[2].rec.lanterna")), (0,1))
G("G.acendeLuz(G.U[2],'tocha')")
confere('enquanto o vento sopra, tocha acesa na linha apaga na hora', G("return G.U[2].luzes.length"), 0)
# voltar a jogada com o vento no mapa travava o desenho
errs.clear(); G("window.__f=G.fotoJogada();G.poeFoto(window.__f)"); espera(600)
confere('voltar a jogada com o vento ativo não trava o desenho', (errs[:1],G("return G.magico().filter(function(a){return a.tipo==='vento'}).length")), ([],1))
# névoa e fumaça: Destruir Água só tira a névoa; o vento tira as duas
volta(); G("G.nuvens().push({x:8,z:5,raio:20,fim:999,nevoa:true,fumaca:1})"); ev("window.__opcaoR=['destruir']"); conj('Clérigo','criar-destruir-agua',None,[8,5])
confere('Destruir Água não tira a fumaça', G("return G.naNuvem(8,5)"), True)
conj('Maga','lufada-vento',None,[8,5])
confere('a Lufada tira a fumaça da linha, e só dela', (G("return G.naNuvem(8,5)"),G("return G.naNuvem(8,2)")), (False,True))
volta()
