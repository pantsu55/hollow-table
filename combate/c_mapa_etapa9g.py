# Mapa de teste da etapa 9 (7ª parte): Terra Eruptiva, Espíritos Guardiões, Convocar Relâmpago, Meteoros Diminutos de Melf e Imagem Maior
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(3,5),'Guerreiro':(2,5),'Goblin A':(5,5),'Goblin B':(9,5),'Goblin C':(9,7)}
confere('elenco', list(N), ['Maga','Guerreiro','Goblin A','Goblin B','Goblin C'])
confere('as magias da etapa estão na ficha da Maga', G("return %s.fi.magias"%u_('Maga')), ['terra-eruptiva','espiritos-guardioes','convocar-relampago','meteoros-melf','imagem-maior'])
s3=3
def noCirculo(id,campo,c): return G("var u=%s;u.circEsc={id:'%s',c:%d};var x=G.mgDe(u,'%s').%s;u.circEsc=null;return x"%(u_('Maga'),id,c,id,campo))
def alto(n,niveis): G("%s.ef.levita={fonte:%s,alt:%d}"%(u_(n),u_('Maga'),niveis))   # 1 nível = 0,75 m
def anda(n,x,z): Ga("await G.andar(%s,G.caminhosDe(%s)['%d,%d'])"%(u_(n),u_(n),x,z)); pronto()

# ---------------- Terra Eruptiva ----------------
# cubo de 6 m, Destreza, 3d12 contundente, metade se passar; "the ground in that area becomes difficult terrain until cleared"
volta(P); vez('Maga'); poe('Goblin A',0,9); d20(1,20); faces(4,4,4); conj('Maga','terra-eruptiva',None,[9,6])
confere('B falhou (12), C passou (6); A fora do cubo', (hp('Goblin B'),hp('Goblin C'),hp('Goblin A')), (188,194,200))
confere('o chão da área vira terreno difícil (e o de fora não), sem concentração', (G("return G.info(9,6).dificil"),G("return !!G.info(5,6).dificil"),G("return [%s.slots[3],%s.conc]"%(u_('Maga'),u_('Maga')))), (True,False,[s3,None]))
confere('4º círculo: 4d12', noCirculo('terra-eruptiva','dano',4), '4d12')
G("G.magico().length=0")

# ---------------- Espíritos Guardiões ----------------
# (primeiro as regras do livro, com a regra da casa desligada)
volta(P); G("G.areaSurge(false)"); vez('Maga'); opcao('radiante'); conj('Maga','espiritos-guardioes')
confere('concentração, espaço, radiante, 3d8', G("return [%s.conc.efeito,%s.slots[3],%s.ef.guardioes.tipo,%s.ef.guardioes.dado]"%((u_('Maga'),)*4)), ['guardioes',s3,'radiante','3d8'])
# "when the creature ... starts its turn there, it must make a Wisdom saving throw": 3d8, metade se passar
d20(1); faces(4,4,4); vez('Goblin A'); confere('A começa o turno na aura e falha: 12 radiante', hp('Goblin A'), 188)
G("G.proxRodada()"); d20(20); faces(4,4,4); vez('Goblin A'); confere('na rodada seguinte passa: metade (6)', hp('Goblin A'), 182)
faces(6,6,6); vez('Goblin B'); confere('B começa o turno fora: nada', hp('Goblin B'), 200)
m=hp('Guerreiro'); vez('Guerreiro'); confere('o Guerreiro, do time dela, não sofre', hp('Guerreiro'), m)
# "An affected creature's speed is halved in the area": quem anda dentro dela só vai até a metade do deslocamento; saindo, usa o resto
vez('Goblin B'); G("%s.mov=6"%u_('Goblin B'))
confere('B vem de fora com 9 m: entra na aura com 4,5 m andados e para ali', (custo('Goblin B',6,5),custo('Goblin B',4,5)), (3,None))
d20(1); faces(2,2,2); vez('Goblin A'); G("%s.mov=6"%u_('Goblin A'))
confere('A, a 3 m dela, sai da aura e ainda anda os 9 m todos', (custo('Goblin A',7,5),custo('Goblin A',11,4)), (2,6))
confere('mas dentro da aura não passa dos 4,5 m', (custo('Goblin A',2,6),custo('Goblin A',1,5)), (3,None))
# "enters the area for the first time on a turn"
h=hp('Goblin B'); G("G.proxRodada()"); vez('Goblin B'); G("%s.mov=6"%u_('Goblin B')); d20(1,1); faces(5,5,5,5,5,5); anda('Goblin B',6,5)
confere('B entra andando na aura e falha: 15, uma vez só', h-hp('Goblin B'), 15)
poe('Goblin B',12,8); poe('Goblin C',8,5); h=hp('Goblin C'); vez('Maga'); d20(1); faces(4,4,4)
Ga("await G.empurraCasas({x:9,z:5,team:'a',name:'Vento',i:-1,alt:0},%s,2,'O vento')"%u_('Goblin C')); pronto(); x=U('Goblin C')['x']
confere('C é empurrado para dentro da aura: também entra, e sofre 12', (x,h-hp('Goblin C')), (6,12))
# a aura tem 4,5 m para todos os lados, também para cima
poe('Goblin C',12,9); poe('Goblin B',12,8); alto('Goblin A',8); poe('Goblin A',4,5); h=hp('Goblin A'); G("G.proxRodada()"); faces(8,8,8); d20(1); vez('Goblin A')
confere('A a 6 m de altura, em cima dela: fora da aura', hp('Goblin A'), h)
G("delete %s.ef.levita"%u_('Goblin A'))
# regra da casa (Gabriel, 25/12/2026): a aura que surge, ou é levada até alguém, fere na hora; em troca, o começo do primeiro turno dele já está pago
def sofreu(n): return 200-hp(n)
volta(P); vez('Maga'); opcao('radiante'); d20(1); faces(4,4,4); conj('Maga','espiritos-guardioes'); confere('com a regra desligada, conjurar ao lado de A não o fere', sofreu('Goblin A'), 0)
volta(P); G("G.areaSurge(true)"); vez('Maga'); opcao('radiante'); d20(1); faces(4,4,4); conj('Maga','espiritos-guardioes'); confere('ligada: A, a 3 m dela, sofre na hora (12); B, longe, nada', (sofreu('Goblin A'),sofreu('Goblin B')), (12,0))
d20(1); faces(4,4,4); vez('Goblin A'); confere('o começo do primeiro turno de A está pago', sofreu('Goblin A'), 12)
G("G.proxRodada()"); d20(1); faces(4,4,4); vez('Goblin A'); confere('no turno seguinte na aura, sofre de novo', sofreu('Goblin A'), 24)
vez('Maga'); G("%s.mov=6"%u_('Maga')); d20(1,1); faces(5,5,5,5,5,5); anda('Maga',6,6); confere('ela anda até B: a aura o fere na hora (15), uma vez; A, que já estava nela, não', (sofreu('Goblin B'),sofreu('Goblin A')), (15,24))
Ga("await G.moveForcado(%s,13,2,null)"%u_('Goblin B')); d20(1); faces(5,5,5); vez('Goblin B'); confere('empurrado para fora antes do turno dele: não escapa do que já sofreu, nem sofre mais', sofreu('Goblin B'), 15)
# (revisão de 25/12/2026) a aura também é levada quando arrastam quem a conjurou
volta(P); poe('Goblin A',4,5); poe('Goblin B',8,5); vez('Maga'); opcao('radiante'); d20(20); conj('Maga','espiritos-guardioes'); G("G.poeEf(%s,'agarrado',{fonte:%s})"%(u_('Maga'),u_('Goblin A')))
d20(20); vez('Goblin A'); G("%s.mov=12"%u_('Goblin A')); d20(1,1); faces(5,5,5,5,5,5); anda('Goblin A',6,5); confere('A arrasta a Maga até perto de B: a aura o fere na hora (15), uma vez', (U('Maga')['x'],sofreu('Goblin B')), (5,15))
d20(1); faces(5,5,5); vez('Goblin B'); confere('e o começo do turno de B está pago', sofreu('Goblin B'), 15)
confere('6º círculo: 6d8', noCirculo('espiritos-guardioes','dado',6), '6d8')
G("G.fimConc(%s,'t')"%u_('Maga')); G("G.proxRodada()"); h=hp('Goblin A'); faces(8,8,8); vez('Goblin A'); confere('acabando a concentração, a aura some', (hp('Goblin A'),G("return G.emGuardioes(%s).length"%u_('Goblin A'))), (h,0))

# ---------------- Convocar Relâmpago ----------------
# "A bolt of lightning flashes down ... Each creature within 5 feet of that point": 3d10, Destreza, metade se passar
volta(P); poe('Goblin A',0,9); vez('Maga'); d20(1,20); faces(5,5,5); conj('Maga','convocar-relampago',None,[9,6])
confere('o 1º raio, ao conjurar: B falhou (15), C passou (7)', (hp('Goblin B'),hp('Goblin C')), (185,193))
confere('concentração e espaço', G("return [%s.conc.efeito,%s.slots[3]]"%(u_('Maga'),u_('Maga'))), ['tempestade',s3])
# "On each of your turns until the spell ends, you can use your action to call down lightning in this way again"
G("%s.acao=true;G.menu()"%u_('Maga')); confere('com a ação, o item Chamar o raio', item('Chamar o raio')[0], True)
escolhe('Chamar o raio'); d20(1); faces(2,2,2); toca(9,5); pronto()
confere('o raio cai em B (6) e gasta a ação, sem espaço', (hp('Goblin B'),U('Maga')['acao'],G("return %s.slots[3]"%u_('Maga'))), (179,False,s3))
# a nuvem fica onde surgiu, em cima de quem conjurou: 18 m de raio
poe('Maga',0,0); G("%s.acao=true;G.menu()"%u_('Maga')); escolhe('Chamar o raio'); L=G("return G.modo().casas")
confere('sob a nuvem (18 m de onde ela surgiu, em 3,5), mesmo com a Maga em outro canto', ('13,5' in L,), (True,)); raiz()
volta(P); poe('Maga',0,5); poe('Goblin A',5,9); vez('Maga'); d20(1); conj('Maga','convocar-relampago',None,[5,9]); G("%s.acao=true;G.menu()"%u_('Maga')); escolhe('Chamar o raio'); L=G("return G.modo().casas"); raiz()
confere('conjurada em (0,5): alcança a 18 m, não a 19,5 m', ('12,5' in L,'13,5' in L), (True,False))
# "If you are outdoors in stormy conditions when you cast this spell ... the spell's damage increases by 1d10"
ev("__G.tempo('chuva')"); espera(200); volta(P); vez('Maga'); d20(20); conj('Maga','convocar-relampago',None,[9,1])
confere('na chuva forte: 4d10 por raio', G("return %s.conc.dano"%u_('Maga')), '4d10'); ev("__G.tempo('limpo')"); espera(200)
confere('4º círculo: 4d10', noCirculo('convocar-relampago','dano',4), '4d10')

# ---------------- Meteoros Diminutos de Melf ----------------
# "When you cast the spell—and as a bonus action on each of your turns thereafter—you can expend one or two of the meteors, sending them streaking toward a point or points you choose"
volta(P); poe('Goblin A',0,9); vez('Maga'); opcao(0); conj('Maga','meteoros-melf')
confere('6 meteoros, concentração e espaço (nenhum mandado agora)', G("return [%s.ef.meteoros.n,%s.conc.efeito,%s.slots[3]]"%((u_('Maga'),)*3)), [6,'meteoros',s3])
G("G.menu()"); confere('neste turno, o item ainda não vale', item('Lançar meteoros')[0], False)
volta(P); poe('Goblin A',0,9); poe('Goblin C',9,9); vez('Maga'); opcao(2); casa('9,5','9,9'); d20(1,20); faces(3,4,5,6); conj('Maga','meteoros-melf')
confere('dois ao conjurar, cada um num ponto: B falhou (7), C passou (metade de 11); a ação bônus continua livre', (hp('Goblin B'),hp('Goblin C'),G("return [%s.ef.meteoros.n,%s.bonus]"%(u_('Maga'),u_('Maga')))), (193,195,[4,True]))
d20(); vez('Goblin A'); vez('Maga'); G("G.menu()"); confere('no turno seguinte, com a ação bônus', item('Lançar meteoros')[0], True)
opcao(1); casa('9,6'); d20(1); faces(6,6); escolhe('Lançar meteoros'); pronto()
confere('um meteoro: 12 em B; sobram 3 e a ação bônus se foi', (hp('Goblin B'),G("return [%s.ef.meteoros.n,%s.bonus]"%(u_('Maga'),u_('Maga')))), (181,[3,False]))
G("%s.bonus=true;%s.ef.meteoros.n=1;G.menu()"%(u_('Maga'),u_('Maga'))); casa('0,0'); escolhe('Lançar meteoros'); pronto()
confere('gastou o último: a magia acaba', (ef1('Maga','meteoros'),G("return %s.conc"%u_('Maga'))), (False,None))
confere('5º círculo: 10 meteoros', noCirculo('meteoros-melf','muni',5), 10)

# ---------------- Imagem Maior ----------------
# alcance de 36 m; "you can use your action to cause the image to move to any other spot within range"
volta(P); poe('Maga',0,5); vez('Maga'); opcao('caixotes'); conj('Maga','imagem-maior',None,[8,2])
confere('concentração em imagem e espaço', G("return [%s.conc&&%s.conc.efeito,%s.slots[3]]"%((u_('Maga'),)*3)), ['imagem',s3])
G("%s.acao=true;G.menu()"%u_('Maga')); escolhe('Mover a imagem'); L=G("return G.modo().casas"); raiz()
longe=[k for k in L if int(k.split(',')[0])>=13]
confere('dá para movê-la além dos 18 m da Imagem Silenciosa', len(longe)>0, True)
print('FIM')
