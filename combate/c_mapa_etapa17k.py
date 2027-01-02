# Etapa 17b (invocações, 2ª parte): Conjurar Animais, com a frase do livro de cada regra, e a Muralha de Água que molha e conduz (decisões do Gabriel, 01/01/2027)
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(2,5),'Guerreiro':(3,7),'Goblin A':(14,10),'Goblin B':(14,9),'Goblin C':(13,11)}
M=u_('Maga')
def grupo(): return G("var c=%s.conc;return c&&c.grupo?c.grupo.map(function(f){return [f.name,f.x,f.z,f.ini,f.team]}):null"%M)
def conjura(*ops,**k):
    """ops: as respostas do painel, na ordem: opção, fera (ou 'menor'), onde surgem"""
    volta(P); vez('Maga'); opcao(*ops); casa(*k.get('casas',[])); d20(*k.get('d',[10])); conj('Maga','conjurar-animais',None,list(k.get('em',(6,6))),k.get('circ',0)); d20(); return grupo()
def fimC(): G("if(%s.conc)G.fimConc(%s,null)"%(M,M))
def no(nd,x=6,z=6): return G("return G.ferasDe(%s,%d,%d).map(function(k){return k.slice(3)})"%(nd,x,z))
# "Casting Time: 1 action. Range: 60 feet. Duration: Concentration, up to 1 hour"
confere('ação, 18 m, concentração, 1 hora, 3º círculo', G("var m=G.mgDe(%s,'conjurar-animais');return [m.tempo,m.alcance,!!m.conc,m.rod,m.circ]"%M), ['acao',60,True,600,3])
# ---------------- as opções ----------------
# "One beast of challenge rating 2 or lower; two, 1 or lower; four, 1/2 or lower; eight, 1/4 or lower"
confere('ND 2 em terra: as sete feras do SRD que andam', sorted(no(2)), sorted(['giant_boar','giant_constrictor_snake','giant_elk','plesiosaurus','polar_bear','rhinoceros','saber_toothed_tiger']))
confere('na água, só as que nadam ou voam', sorted(no(2,6,1)), sorted(['giant_constrictor_snake','hunter_shark','plesiosaurus','polar_bear']))
confere('o tubarão não surge em terra, nem o rato doente, nem o esqueleto', [x in no(n) for n,x in ((.5,'reef_shark'),(.125,'giant_rat_diseased'),(.25,'skeleton'))], [False]*3)
# os blocos das oito feras novas, pelo Livro dos Monstros (p. 323 a 336 e 80)
confere('CA, PV, tamanho e deslocamentos das feras de ND 2', G("return ['giant_boar','giant_constrictor_snake','giant_elk','hunter_shark','plesiosaurus','polar_bear','rhinoceros','saber_toothed_tiger'].map(function(k){var c=R5.CRIATURAS['cr_'+k];return [c.ca,c.pv,c.tam,c.desloc,c.nado||0]})"),
 [[12,42,'G',40,0],[12,60,'E',30,30],[14,42,'E',60,0],[12,45,'G',0,40],[13,68,'G',20,40],[12,42,'G',40,30],[11,45,'G',40,0],[12,52,'G',40,0]])
confere('e os golpes', G("return ['giant_boar','giant_constrictor_snake','giant_elk','hunter_shark','plesiosaurus','polar_bear','rhinoceros','saber_toothed_tiger'].map(function(k){return R5.CRIATURAS['cr_'+k].armas.map(function(a){return '+'+a.ataque+' '+a.dano+' '+a.alcance})})"),
 [['+5 2d6+3 5'],['+6 2d6+4 10','+6 2d8+4 5'],['+6 2d6+4 10','+6 4d8+4 5'],['+6 2d8+4 5'],['+6 3d6+4 10'],['+7 1d8+5 5','+7 2d6+5 5'],['+7 2d8+5 5'],['+6 1d10+5 5','+6 2d6+5 5']])
confere('Investida, Bote, Implacável, Ataques Múltiplos e agarrar', G("var C=R5.CRIATURAS;return [C.cr_giant_boar.investida.dano,C.cr_giant_boar.investida.cd,C.cr_giant_boar.implacavel,C.cr_giant_elk.investida.cd,C.cr_rhinoceros.investida.dano,C.cr_rhinoceros.investida.cd,C.cr_saber_toothed_tiger.bote.cd,C.cr_polar_bear.multi.length,C.cr_giant_constrictor_snake.armas[1].agarra.cd,C.cr_hunter_shark.tracos]"), ['2d6',13,10,14,'2d8',15,14,2,16,['frenesi']])
# ---------------- 1 fera ----------------
g=conjura(0,'cr_polar_bear'); confere('uma fera de ND 2, na casa escolhida, do lado da Maga', [g[0][1:3],g[0][4],len(g)], [[6,6],'a',1])
confere('gasta o espaço de 3º e concentra', G("return [%s.slots[3],%s.conc.magia,%s.conc.rodadas]"%(M,M,M)), [3,'conjurar-animais',600])
# "Each beast is also considered fey"
confere('é fera e também fada', G("var f=%s.conc.grupo[0];return [!!f.fi.fera,!!f.fi.fada,G.tipoProtBM(f)]"%M), [True,True,True])
fimC(); confere('fim da concentração: some', G("return G.U.filter(function(o){return o.invocado===%s&&!o.fora}).length"%M), 0)
# ---------------- o grupo ----------------
# "Roll initiative for the summoned creatures as a group, which has its own turns"
ev("R5._dd=R5.d;window.__ini=17;R5.d=function(n){if(n===20&&window.__ini){var v=window.__ini;window.__ini=0;return v}return R5._dd(n)};null"); g=conjura(3,'cr_wolf','perto'); confere('oito lobos, todos com a mesma iniciativa (17 + 2)', (len(g),sorted(set(f[3] for f in g))), (8,[19]))
confere('um atrás do outro na ordem', G("var o=G.ordem(),c=%s.conc.grupo,i=o.indexOf(c[0]);return c.every(function(f,k){return o[i+k]===f})"%M), True)
confere('cada um na sua casa, livre e à vista, a até 18 m da Maga', (len(set((f[1],f[2]) for f in g)),G("return %s.conc.grupo.every(function(f){return R5.dist(f.x,f.z,%s.x,%s.z)<=12&&G.veLugar(%s,f.x,f.z)})"%(M,M,M,M))), (8,True))
confere('"em volta da primeira": as sete encostadas nela', max(max(abs(f[1]-6),abs(f[2]-6)) for f in g[1:])<=1, True)
# "it disappears when it drops to 0 hit points": só ela
a=G("window.__f=%s.conc.grupo[2];return window.__f.name"%M); Ga("await G.dano(window.__f,99,'cortante',null)"); pronto(); espera(200)
confere('uma cai e some; as outras sete e a concentração ficam', (G("return window.__f.fora"),len(grupo()),U('Maga')['conc']), (True,7,'conjurar-animais'))
# jogam de verdade, com o menu do jogador e a opção de agir sozinho
n=g[0][0]; poe('Goblin A',7,6) if G("return !G.occ(7,6)") else None; G("window.__w=%s.conc.grupo[0]"%M); vez(n)
confere('na vez dela, o menu é do jogador, com Agir sozinho', [x in ' '.join(ev('__G.menu()')) for x in ('Mordida','Agir sozinho')], [True,True])
G("var g=%s;g.hp=200;g.x=g.px=10;g.z=g.pz=8;G.checaVisao()"%u_('Goblin A')); d=lambda: G("return R5.dist(window.__w.x,window.__w.z,10,8)"); d0=d(); ev("__G.escolhe('Agir sozinho')"); espera(2500); pronto(); confere('sozinha, vai atrás do inimigo, e não de um aliado', d()<d0, True)
fimC(); confere('fim da concentração: nenhuma fica', G("return G.U.filter(function(o){return o.invocado===%s&&!o.fora}).length"%M), 0)
# a última que cai encerra a concentração
conjura(1,'cr_lion','perto'); Ga("var c=%s.conc.grupo.slice();await G.dano(c[0],99,'cortante',null);await G.dano(c[1],99,'cortante',null)"%M); pronto(); confere('sem nenhuma fera, a Maga para de se concentrar', U('Maga')['conc'], None)
# escolher cada casa; "appear in unoccupied spaces that you can see within range"
g=conjura(1,'cr_lion','uma',casas=['9,9']); confere('a segunda fera na casa escolhida', [f[1:3] for f in g], [[6,6],[9,9]])
# "or lower": ND menor pela mesma opção
g=conjura(2,'menor','cr_wolf','perto'); confere('"ou menor": quatro lobos (ND 1/4) pela opção de quatro', (len(g),all('Lobo' in f[0] for f in g)), (4,True))
# "twice as many with a 5th-level slot"
g=conjura(2,'cr_ape','perto',circ=5); confere('com espaço de 5º, o dobro', len(g), 8); fimC()
# quem conjura não vê: nenhuma casa; inimigo escondido na casa se revela
volta(P); vez('Maga'); G("%s.ef.cego={}"%M); confere('cega, não há onde', G("return G.casasLugar(%s,G.mgDe(%s,'conjurar-animais'))"%(M,M)), [])
volta(P); poe('Goblin A',6,6); G("%s.ef.escondido={cd:10,x:6,z:6,r:0}"%u_('Goblin A')); vez('Maga'); opcao(0,'cr_polar_bear'); d20(10); conj('Maga','conjurar-animais',None,[6,6]); g=grupo()
confere('inimigo escondido na casa: a fera surge ao lado, e ele se revela', (g[0][1:3]!=[6,6],max(abs(g[0][1]-6),abs(g[0][2]-6)),ef1('Goblin A','escondido')), (True,1,False)); fimC()
# Dissipar Magia numa criatura invocada tira a criatura
conjura(1,'cr_lion','perto'); G("window.__f=%s.conc.grupo[0];G.magiasNaCriatura(window.__f).filter(function(m){return m.nome==='Conjurar Animais'})[0].tira()"%M); confere('dissipar numa delas tira só aquela', (G("return window.__f.fora"),len(grupo())), (True,1)); fimC()
# os golpes das feras não são mágicos (resposta oficial sobre Conjurar Animais)
conjura(0,'cr_polar_bear'); confere('garras comuns, não mágicas', G("var f=%s.conc.grupo[0];return G.armaEhMagica(f,f.fi.armas[0])"%M), False); fimC()
# ---------------- Muralha de Água: molha e conduz (decisão de 01/01/2027) ----------------
def muralha(): volta(P); poe('Goblin A',8,5); poe('Goblin B',10,5); poe('Goblin C',8,8); vez('Maga'); G("%s.giroArea=0"%M); conj('Maga','muralha-agua',None,[9,5])
muralha(); confere('quem está nela fica molhado; quem está fora, não', [ef1(n,'molhado') for n in ('Goblin A','Goblin B','Goblin C')], [True,True,False])
confere('e o registro diz por quê', logtem('a muralha de água'), True)
h=hp('Goblin A'); Ga("await G.dano(%s,10,'fogo',null)"%u_('Goblin A')); confere('molhado: 10 de fogo caem para 5', h-hp('Goblin A'), 5)
d20(1); h=[hp(n) for n in ('Goblin A','Goblin B','Goblin C')]; Ga("await G.dano(%s,10,'elétrico',%s)"%(u_('Goblin A'),M)); pronto(); d20()
confere('elétrico: 20 no molhado, e o outro na mesma água, a 3 m, também leva; quem está fora, não', (h[0]-hp('Goblin A'),hp('Goblin B')<h[1],hp('Goblin C')==h[2]), (20,True,True))
G("G.congelaMuro([[10,5]])"); confere('a parte congelada não é água', G("return [G.aguaEm(9,5),G.aguaEm(10,5)]"), [True,False])
G("G.fimConc(%s,null)"%M); confere('sem a muralha, não há mais água ali', G("return G.aguaEm(9,5)"), False)
muralha(); cr=G("return G.U.length"); ev("__G.poeCriatura('cr_raven',7,7,'b')"); G("var c=G.U[%d];c.x=c.px=9;c.z=c.pz=5;G.checaVisao()"%cr); Ga("await G.fimDeTurno(G.U[%d])"%cr); confere('quem voa por cima não se molha', G("return !!G.U[%d].ef.molhado"%cr), False)
print('erros:', errs)
