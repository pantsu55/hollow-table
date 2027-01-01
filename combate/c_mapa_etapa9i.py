# Mapa de teste da etapa 9 (9ª parte): Maremoto e Fingir Morte
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(3,2),'Guerreiro':(2,2),'Goblin A':(7,5),'Goblin B':(12,6),'Goblin C':(9,7)}
confere('elenco', list(N), ['Maga','Guerreiro','Goblin A','Goblin B','Goblin C'])
confere('o Goblin C começa com uma tocha', G("return (%s.luzes||[]).map(function(l){return l.tipo})"%u_('Goblin C')), ['tocha'])
confere('as magias estão na ficha da Maga', G("return %s.fi.magias"%u_('Maga')), ['maremoto','fingir-morte'])
s3=3
def caido(n): return ef1(n,'caido')
def sofreu(*ns): return tuple(200-hp(n) for n in ns)
def tipos(n): return G("return (%s.luzes||[]).map(function(l){return l.tipo})"%u_(n))

# ---------------- Maremoto ----------------
# "up to 30 feet long, up to 10 feet wide": uma faixa de 6 casas por 2; "On a failed save, 4d8 bludgeoning damage and is knocked prone. On a successful save, half as much damage and isn't knocked prone"
volta(P); vez('Maga'); d20(1,20); faces(4,4,4,4); conj('Maga','maremoto',None,[9,5])
confere('deitada, a faixa vai de (7,5) a (12,6): A falhou (16, cai), B passou (8, de pé), C fora dela', (sofreu('Goblin A','Goblin B','Goblin C'),caido('Goblin A'),caido('Goblin B'),caido('Goblin C')), ((16,8,0),True,False,False))
confere('gasta o espaço e não usa concentração', G("return [%s.slots[3],%s.conc]"%(u_('Maga'),u_('Maga'))), [s3,None])
volta(P); poe('Goblin A',6,5); poe('Goblin B',13,5); vez('Maga'); d20(1,1); faces(4,4,4,4); conj('Maga','maremoto',None,[9,5])
confere('uma casa além das pontas: ninguém é atingido', sofreu('Goblin A','Goblin B','Goblin C'), (0,0,0))
# o botão Girar põe a faixa em pé
volta(P); poe('Goblin A',9,3); poe('Goblin B',10,8); G("%s.slots={3:2}"%u_('Maga')); vez('Maga'); escolhe('Maremoto')   # só espaços de 3º: não pergunta o círculo
confere('o botão Girar aparece ao escolher o lugar', ev("!!document.querySelector('#pede [data-i=gira]')"), True)
ev("document.querySelector('#pede [data-i=gira]').click()"); d20(1,1,1); faces(4,4,4,4); toca(9,5); pronto()
confere('girada, vai de (9,3) a (10,8): pega os três', sofreu('Goblin A','Goblin B','Goblin C'), (16,16,16))
G("%s.giroArea=0"%u_('Maga'))
# no celular, a barra com Girar e Cancelar fica livre: o menu termina acima dela
volta(P); G("%s.slots={3:2}"%u_('Maga')); pg.set_viewport_size({'width':390,'height':844}); espera(500); vez('Maga'); escolhe('Maremoto'); espera(300)
r=ev("(function(){var a=document.querySelector('#cmd').getBoundingClientRect(),b=document.querySelector('#pede').getBoundingClientRect();return [document.querySelector('#cmd').hidden||a.bottom<=b.top,b.left>=0&&b.right<=390]})()")
confere('em 390x844, o menu não cobre a barra de escolha', r, [True,True])
raiz(); pg.set_viewport_size({'width':1200,'height':900}); espera(500)
# 3 m de altura: passa por baixo de quem levita mais alto
volta(P); G("%s.ef.levita={fonte:%s,alt:4};%s.ef.levita={fonte:%s,alt:2}"%(u_('Goblin A'),u_('Maga'),u_('Goblin B'),u_('Maga'))); vez('Maga'); d20(1,1); faces(4,4,4,4); conj('Maga','maremoto',None,[9,5])
confere('a onda passa por baixo de quem está a 3 m do chão, não de quem está a 1,5 m', sofreu('Goblin A','Goblin B'), (0,16))
# "extinguishing unprotected flames in its area and within 30 feet of it"
volta(P); poe('Goblin A',1,5); poe('Goblin B',0,5); poe('Guerreiro',2,2); G("%s.luzes=[{tipo:'tocha'}];%s.luzes=[{tipo:'tocha'}];%s.luzes=[{tipo:'lanterna'}];G.acende(9,8)"%(u_('Goblin A'),u_('Goblin B'),u_('Goblin C'))); vez('Maga'); d20(20); conj('Maga','maremoto',None,[9,5])
confere('apaga a tocha a 9 m da onda e o fogo no chão; a 10,5 m, não; a lanterna, fechada, também não', (tipos('Goblin A'),tipos('Goblin B'),tipos('Goblin C'),G("return Object.keys(G.FOGO).length")), ([],['tocha'],['lanterna'],0))
confere('num espaço de 4º círculo o dano não aumenta (o livro não dá nada a mais)', G("var u=%s;u.circEsc={id:'maremoto',c:4};var x=G.mgDe(u,'maremoto').dano;u.circEsc=null;return x"%u_('Maga')), '4d8')

# ---------------- Fingir Morte ----------------
# "The target is blinded and incapacitated, and its speed drops to 0. The target has resistance to all damage except psychic damage"
volta(P); G("%s.ef.envenenado={}"%u_('Guerreiro')); vez('Maga'); conj('Maga','fingir-morte','Guerreiro')
confere('cego, incapacitado, sem andar, 1 hora, sem concentração', (ef1('Guerreiro','cego'),ef1('Guerreiro','incapacitado'),G("return [G.deslocPes(%s),G.podeAgir(%s),%s.ef.fingeMorte.dur.n,%s.conc]"%(u_('Guerreiro'),u_('Guerreiro'),u_('Guerreiro'),u_('Maga')))), (True,True,[0,False,600,None]))
confere('"the disease and poison have no effect until the spell ends"', ef1('Guerreiro','envenenado'), False)
def leva(tipo): h=hp('Guerreiro'); Ga("await G.dano(%s,10,'%s',%s)"%(u_('Guerreiro'),tipo,u_('Goblin A'))); return h-hp('Guerreiro')
confere('resistência a tudo, menos psíquico', [leva(t) for t in ('cortante','energia','radiante','psíquico')], [5,5,5,10])
# "until you use an action to touch the target and dismiss the spell"
poe('Maga',5,2); G("%s.acao=true;G.menu()"%u_('Maga')); confere('longe dele, a Maga não tem como acordá-lo', 'Acordar Guerreiro' in ev('__G.menu()'), False)
poe('Maga',3,2); G("G.menu()"); confere('ao lado, com a ação, sim', item('Acordar Guerreiro')[0], True)
escolhe('Acordar Guerreiro'); espera(600); pronto()
confere('acordou: tudo sai junto, a ação se foi e o veneno volta a valer', (ef1('Guerreiro','fingeMorte'),ef1('Guerreiro','cego'),ef1('Guerreiro','incapacitado'),ef1('Guerreiro','envenenado'),U('Maga')['acao'],G("return G.deslocPes(%s)>0"%u_('Guerreiro'))), (False,False,False,True,False,True))
print('FIM')
