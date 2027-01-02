# Mapa de teste da etapa 17b (muralhas): Muralha de Vento (Livro do Jogador), de Água e de Areia (Xanathar). Cada conferência cita a frase do livro. Dados fixos (faces): nada depende do acaso
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(2,5),'Guerreiro':(3,6),'Goblin A':(10,5),'Goblin B':(10,6),'Goblin C':(12,9),'Patrulheira':(2,7),'Corvo':(12,2)}
def muro(id,x,z,giro=1): G("%s.giroArea=%d"%(u_('Maga'),giro)); conj('Maga',id,None,[x,z])
def cels(t): return G("return G.magico().filter(function(a){return a.tipo===%s}).map(function(a){return [a.x,a.z]})"%json.dumps(t))
def fimC(): G("var u=%s;if(u.conc)G.fimConc(u,null)"%u_('Maga'))
def arco(n): return "%s.fi.armas.filter(function(w){return !!w.distancia})[0]"%u_(n)
def chance(a,b): return G("return G.chanceTxt(%s,%s,%s)"%(u_(a),u_(b),arco(a)))
def atira(a,b):
    """um tiro de verdade: devolve (acertou, PV perdidos)"""
    h=hp(b); r=Ga("r=await G.atacar(%s,%s,%s)"%(u_(a),u_(b),arco(a))); return (r['acerto'],h-hp(b))
def vant(a,b): return G("return G.vantagemDe(%s,%s,%s,true).mo"%(u_(a),u_(b),arco(a)))
def voa(n,sim=True): G("var g=%s;%s"%(u_(n),"g.ef.voo={fonte:g}" if sim else "delete g.ef.voo"))
confere('elenco', list(N), ['Maga','Guerreiro','Goblin A','Goblin B','Goblin C','Patrulheira','Corvo'])
confere('o Corvo já entra voando', ef('Corvo'), ['voo'])   # volta() zera os efeitos: voa('Corvo') devolve o voo dele
confere('a Maga tem as três muralhas', G("return G.U[0].fi.magias.slice(0,3)"), ['muralha-vento','muralha-agua','muralha-areia'])
volta(P); vez('Maga')
# ---------------- Muralha de Vento ----------------
# "You can make the wall up to 50 feet long, 15 feet high" / "When the wall appears, each creature within its area must make a Strength saving throw. A creature takes 3d8 bludgeoning damage on a failed save, or half as much damage on a successful one"
poe('Goblin A',6,5); poe('Goblin B',6,6); d20(1,20); faces(8,7,6); muro('muralha-vento',6,5)
confere('15 m: 10 casas numa linha', (len(cels('muroVento')), sorted(set(x for x,z in cels('muroVento')))), (10,[6]))
confere('os 21 de dano: quem falha leva tudo; quem passa, metade', (200-hp('Goblin A'),200-hp('Goblin B')), (21,10))
confere('concentração, 1 minuto', G("var c=%s.conc;return [c.magia,c.rodadas]"%u_('Maga')), ['muralha-vento',10])
confere('a casa diz qual é a parede', G("return G.magicoTxt(6,4)"), ' · Muralha de Vento')
# "When the wall appears": entrar nela depois não fere
poe('Guerreiro',5,7); vez('Guerreiro'); h=hp('Guerreiro'); toca(6,7); pronto(); confere('entrar andando depois não fere nem pede salvaguarda', (U('Guerreiro')['x'],h-hp('Guerreiro')), (6,0)); poe('Guerreiro',3,6)
# "Arrows, bolts, and other ordinary projectiles launched at targets behind the wall are deflected upward and automatically miss"
poe('Goblin A',10,5); poe('Goblin B',10,6); limpalog()
confere('flecha que cruza a parede: chance zero, dos dois lados', (chance('Goblin A','Maga'),chance('Patrulheira','Goblin B')), ('0% · o vento desvia',)*2)
d20(20); confere('nem um 20 acerta', (atira('Goblin A','Maga'),logtem('joga o projétil para cima')), ((False,0),True)); d20(20); confere('nem o da Patrulheira', atira('Patrulheira','Goblin B'), (False,0))
d20(15); faces(6,6); poe('Goblin C',9,9); confere('do mesmo lado da parede, a flecha voa normalmente', atira('Goblin B','Goblin C')[0], True)
poe('Goblin A',6,5); d20(20); faces(6,6); confere('quem está dentro da parede não está atrás dela', atira('Patrulheira','Goblin A')[0], True); poe('Goblin A',10,5)
h=hp('Goblin A'); d20(15,15,15); faces(6,6,6,6,6,6); conj('Maga','raio-ardente','Goblin A',None,2,"{alvos:[G.U[2],G.U[2],G.U[2]]}"); confere('Raio Ardente (magia) atravessa: 36 de fogo', h-hp('Goblin A'), 36)
# a pé, qualquer um passa; "Small or smaller flying creatures or objects can't pass through the wall" / "Creatures in gaseous form can't pass through it"
poe('Guerreiro',5,5); confere('a pé, o Guerreiro atravessa', custo('Guerreiro',7,5), 2)
voa('Guerreiro'); confere('Médio voando passa', custo('Guerreiro',7,5), 2); voa('Guerreiro',False)
G("var z=%s;z.ef.gasosa={fonte:z}"%u_('Guerreiro')); confere('em Forma Gasosa, não: nem entra na parede', (custo('Guerreiro',6,5),custo('Guerreiro',7,5)), (None,None)); G("delete %s.ef.gasosa"%u_('Guerreiro'))
poe('Goblin A',7,5); confere('goblin (Pequeno) a pé passa', custo('Goblin A',6,5), 1); voa('Goblin A'); confere('voando, não', custo('Goblin A',6,5), None); voa('Goblin A',False)
poe('Corvo',7,6); voa('Corvo'); confere('o Corvo (Miúdo, voa) não passa', (custo('Corvo',6,6),custo('Corvo',7,7)), (None,1)); poe('Corvo',12,2)
fimC(); poe('Goblin A',10,5); d20(20); faces(6,6); confere('fim da concentração: a parede some e a flecha volta a acertar', (cels('muroVento'),atira('Goblin A','Maga')[0]), ([],True))
# ---------------- Muralha de Água ----------------
volta(P); vez('Maga'); muro('muralha-agua',6,5)
confere('9 m: 6 casas; concentração, 10 minutos', (len(cels('muroAgua')),G("return %s.conc.rodadas"%u_('Maga'))), (6,100))
# "The wall's space is difficult terrain"
poe('Guerreiro',5,5); confere('entrar na água custa o dobro', custo('Guerreiro',6,5), 2)
voa('Guerreiro'); confere('voando (3 m do chão) passa por cima dos 3 m da parede', custo('Guerreiro',6,5), 1); voa('Guerreiro',False); poe('Guerreiro',3,6)
# "Any ranged weapon attack that enters the wall's space has disadvantage on the attack roll"
confere('flecha que entra na parede: desvantagem', 'muralha de água' in vant('Goblin A','Maga'), True)
poe('Goblin C',6,5); confere('atirar em quem está dentro dela também', 'muralha de água' in vant('Goblin A','Goblin C'), True); poe('Goblin C',12,9)
confere('sem cruzar, nada', 'muralha de água' in vant('Goblin A','Goblin B'), False)
d20([18,2]); confere('no tiro de verdade vale o pior dado', atira('Goblin A','Maga')[0], False)
# "fire damage is halved if the fire effect passes through the wall to reach its target"
h=hp('Goblin A'); d20(15,15,15); faces(6,6,6,6,6,6); conj('Maga','raio-ardente','Goblin A',None,2,"{alvos:[G.U[2],G.U[2],G.U[2]]}"); confere('Raio Ardente através da água: 12 de cada raio viram 6', h-hp('Goblin A'), 18)
# a Bola de Fogo sai do ponto onde explode (raio de 6 m): de um lado da parede, metade para quem está do outro
def bola(x,z):
    h=[hp('Goblin A'),hp('Goblin B')]; c=G("var c=%s.conc;%s.conc=null;window.__cc=c;return !!c"%(u_('Maga'),u_('Maga'))); d20(1,1); faces(3,3,3,3,3,3,3,3); conj('Maga','bola-fogo',None,[x,z]); G("%s.conc=window.__cc"%u_('Maga')); return (h[0]-hp('Goblin A'),h[1]-hp('Goblin B'))
poe('Maga',0,0); poe('Guerreiro',0,1); poe('Patrulheira',0,2); poe('Goblin A',7,5); poe('Goblin B',5,7)
confere('explode em (4,5): inteiro para quem está do mesmo lado, metade para quem está atrás da água', bola(4,5), (12,24))
confere('explode em (8,6), do outro lado: o contrário', bola(8,6), (24,12))
fimC(); confere('a parede de água some', cels('muroAgua'), [])
# ---------------- Muralha de Areia ----------------
volta(P); vez('Maga'); poe('Goblin C',6,6); muro('muralha-areia',6,5)
confere('9 m por 3 m de espessura: 12 casas; 10 minutos', (len(cels('muroAreia')),sorted(set(x for x,z in cels('muroAreia'))),G("return %s.conc.rodadas"%u_('Maga'))), (12,[6,7],100))
# "A creature is blinded while in the wall's space"
confere('quem está dentro fica cego', (ef('Goblin C'),ef('Goblin A')), (['cego'],[]))
# "It blocks line of sight but not movement"
confere('ninguém enxerga através dela', (G("return G.ve(G.U[0],G.U[2])"),G("return G.ve(G.U[2],G.U[0])"),G("return G.ve(G.U[2],G.U[3])")), (False,False,True))
confere('atacar através: desvantagem, com o motivo', 'não vê o alvo (muralha de areia)' in vant('Goblin A','Maga'), True)
# "must spend 3 feet of movement for every 1 foot it moves there"
poe('Guerreiro',5,5); confere('cada casa dentro da areia custa 3; sair dela, 1', (custo('Guerreiro',6,5),custo('Guerreiro',7,5),custo('Guerreiro',8,5)), (3,6,7))
poe('Guerreiro',6,5); confere('entrando, fica cego', ef('Guerreiro'), ['cego']); poe('Guerreiro',5,5); confere('saindo, volta a enxergar', ef('Guerreiro'), [])
voa('Guerreiro'); poe('Guerreiro',6,5); confere('voando passa por cima: não cega e não custa mais', (ef('Guerreiro'),custo('Guerreiro',7,5)), (['voo'],1)); voa('Guerreiro',False); poe('Guerreiro',3,6)
# cegueira de outra fonte não é desfeita pela areia
G("%s.ef.cego={fonte:%s}"%(u_('Goblin B'),u_('Maga'))); poe('Goblin B',6,7); poe('Goblin B',10,6); confere('quem já era cego continua cego ao sair', ef('Goblin B'), ['cego']); G("%s.ef={}"%u_('Goblin B'))
# voltar a jogada com a parede no mapa (desenho refeito)
G("var f=G.fotoJogada();G.poeFoto(f)"); espera(600); confere('depois de refazer a foto, a parede continua', len(cels('muroAreia')), 12)
fimC(); confere('fim: a parede some, o cego volta a enxergar e a visão volta', (cels('muroAreia'),ef('Goblin C'),G("return G.ve(G.U[0],G.U[2])")), ([],[],True))
# ---------------- Muralha de Água congelada (decisão do Gabriel, 31/12/2026: barra o movimento e o ataque à distância até ser destruída) ----------------
# "Spells that deal cold damage that pass through the wall cause the area of the wall they pass through to freeze solid (at least a 5-foot-square section is frozen). Each 5-foot-square frozen section has AC 5 and 15 hit points"
def gelo(): return G("return G.magico().filter(function(a){return a.gelo>0}).map(function(a){return [a.x,a.z,a.gelo]})")
def mira(n,id): return G("return G.alvosValidos(%s,{tipo:'magia',id:%s}).map(function(o){return o.name})"%(u_(n),json.dumps(id)))
def alcanca(a,b): return G("return G.alcanca(%s,%s,%s)"%(u_(a),u_(b),arco(a)))
volta(P); vez('Maga'); muro('muralha-agua',6,5)
confere('sem frio, sem gelo: a flecha e o Raio Ardente têm mira', (gelo(),alcanca('Goblin A','Maga'),'Goblin A' in mira('Maga','raio-ardente')), ([],True,True))
h=hp('Goblin A'); limpalog(); d20(15); faces(4,4); conj('Maga','raio-gelo','Goblin A')
confere('o Raio de Gelo congela só a casa que atravessa e segue até o alvo: 8 de frio', (gelo(),h-hp('Goblin A'),logtem('O frio congela uma casa')), ([[6,5,15]],8,True))
confere('a casa diz que está congelada', G("return G.magicoTxt(6,5)"), ' · muralha congelada (CA 5, 15 PV)')
confere('o gelo barra o ataque à distância, com arma e de magia, dos dois lados', (alcanca('Goblin A','Maga'),alcanca('Patrulheira','Goblin C'),'Goblin A' in mira('Maga','raio-ardente'),'Goblin C' in mira('Maga','raio-ardente')), (False,True,False,True))
poe('Guerreiro',5,5); confere('quem anda não entra no gelo nem corta a quina dele; nas outras casas, a água continua terreno difícil (1 + 2)', (custo('Guerreiro',6,5),custo('Guerreiro',6,6)), (None,3))
voa('Guerreiro'); confere('voando (3 m do chão), passa por cima', custo('Guerreiro',6,5), 1); voa('Guerreiro',False)
confere('nem empurrado', G("return G.destinoEmpurrao({x:4,z:5},%s).erro"%u_('Guerreiro')), 'o gelo da Muralha de Água não deixa passar')
confere('voltar a jogada mantém o gelo', (G("var f=G.fotoJogada();G.poeFoto(f)"),espera(400),gelo())[2], [[6,5,15]])
# "Reducing a frozen section to 0 hit points destroys it. When a section is destroyed, the wall's water doesn't fill it"
confere('ao lado do gelo, o Guerreiro pode quebrá-lo com a arma; a Maga, de longe, com o Raio de Gelo (magia de dano também quebra)', (G("return G.casasGelo(%s)"%u_('Guerreiro')),G("return G.casasGelo(%s)"%u_('Maga'))), (['6,5'],['6,5']))
def bate(d,*f): G("%s.acao=true;%s.ataquesRest=0"%((u_('Guerreiro'),)*2)); d20(d); faces(*f); Ga("await G.atacaGelo(%s,6,5)"%u_('Guerreiro')); return gelo()
confere('1 no d20 erra; 1d10+3 com 5 no dado tira 8; com mais 4, ele se parte', (bate(1),bate(10,5),bate(10,4)), ([[6,5,15]],[[6,5,7]],[]))
confere('fica um buraco na muralha: anda-se por ele, e a flecha passa sem desvantagem', ((6,5) in [tuple(q) for q in cels('muroAgua')],len(cels('muroAgua')),custo('Guerreiro',6,5),alcanca('Goblin A','Maga'),'muralha de água' in vant('Goblin A','Maga')), (False,5,1,True,False))
# uma área de frio congela as casas que cobre: Bolas de Neve de Snilloc, 1,5 m de raio
G("%s.fi.magias.push('bolas-neve')"%u_('Maga')); conj('Maga','bolas-neve',None,[6,7]); confere('Bolas de Neve em (6,7): três casas da parede', sorted(q[:2] for q in gelo()), [[6,6],[6,7],[6,8]])
fimC(); confere('fim da concentração: o gelo some com a parede', (cels('muroAgua'),gelo()), ([],[]))
print('erros:', errs)
