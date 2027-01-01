# Mapa de teste da etapa 9 (6ª parte): Passo Trovejante, Conjurar Rajada e Luz do Dia
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(3,5),'Guerreiro':(12,1),'Goblin A':(4,5),'Goblin B':(3,7),'Goblin C':(8,5)}
confere('elenco', list(N), ['Maga','Guerreiro','Goblin A','Goblin B','Goblin C'])
confere('as magias da etapa estão na ficha da Maga', G("return %s.fi.magias"%u_('Maga')), ['passo-trovejante','conjurar-rajada','luz-dia'])
s3=3
def onde(n): u=U(n); return (u['x'],u['z'])
def dest(x,z,id='passo-trovejante'): return G("return G.casaTeleporte(%s,G.mgDe(%s,'%s'),%d,%d)"%(u_('Maga'),u_('Maga'),id,x,z))
def noCirculo(id,campo,c): return G("var u=%s;u.circEsc={id:'%s',c:%d};var x=G.mgDe(u,'%s').%s;u.circEsc=null;return x"%(u_('Maga'),id,c,id,campo))

# ---------------- Passo Trovejante ----------------
# "each creature within 10 feet of the space you left must make a Constitution saving throw, taking 3d10 thunder damage on a failed save, or half as much on a successful one"
volta(P); vez('Maga'); d20(1,20); faces(5,5,5); conj('Maga','passo-trovejante',None,[8,8])
confere('A falhou (15), B passou (metade, 7), C a 7,5 m sai ileso', (hp('Goblin A'),hp('Goblin B'),hp('Goblin C')), (185,193,200))
confere('a Maga reapareceu no destino, inteira, e gastou o espaço', (onde('Maga'),hp('Maga')==U('Maga')['hpMax'],G("return %s.slots[3]"%u_('Maga'))), ((8,8),True,s3))
# ela já sumiu quando o estrondo soa: mesmo voltando para perto, não sofre
volta(P); vez('Maga'); m=hp('Maga'); d20(1,1); faces(9,9,9); conj('Maga','passo-trovejante',None,[3,3])
confere('reaparecendo a 3 m dali, a Maga não sofre o estrondo', (onde('Maga'),hp('Maga')), ((3,3),m))
# "You can also teleport one willing creature of your size or smaller ... within 5 feet of you"
volta(P); poe('Guerreiro',2,5); m=hp('Guerreiro'); vez('Maga'); opcao(0); d20(1,1); faces(5,5,5); conj('Maga','passo-trovejante',None,[8,8])
x,z=onde('Guerreiro')
confere('o aliado ao lado vai junto: reaparece a 1,5 m dela e não sofre o estrondo', (max(abs(x-8),abs(z-8)),hp('Guerreiro')), (1,m))
volta(P); poe('Guerreiro',2,5); vez('Maga'); opcao(-1); d20(1,1,1); faces(5,5,5); conj('Maga','passo-trovejante',None,[8,8])
confere('sem levá-lo, ele fica e sofre como os outros (15)', (onde('Guerreiro'),m-hp('Guerreiro')), ((2,5),15))
# (revisão de 25/12/2026) quem vai junto também chega ao lugar: entra nas áreas de lá, e a aura que ele carrega alcança quem está lá (regra da casa)
AURA="{fonte:%s,dado:'3d8',tipo:'radiante',cd:14,pegou:new Map()}"
volta(P); poe('Guerreiro',2,5); G("%s.ef.guardioes=%s"%(u_('Goblin C'),AURA%u_('Goblin C'))); m=(hp('Maga'),hp('Guerreiro')); vez('Maga'); opcao(0); d20(20,20,1,1); faces(5,5,5,4,4,4,4,4,4); conj('Maga','passo-trovejante',None,[8,7])
confere('os dois aparecem na aura do Goblin C: cada um entra nela e sofre 12', (m[0]-hp('Maga'),m[1]-hp('Guerreiro')), (12,12))
volta(P); poe('Guerreiro',2,5); G("%s.ef.guardioes=%s"%(u_('Guerreiro'),AURA%u_('Guerreiro'))); vez('Maga'); opcao(0); d20(20,20,1); faces(5,5,5,4,4,4); conj('Maga','passo-trovejante',None,[8,7])
confere('o Guerreiro leva a própria aura: ela fere o Goblin C na hora (12)', 200-hp('Goblin C'), 12); G("delete %s.ef.guardioes"%u_('Guerreiro'))
volta(P); poe('Guerreiro',1,5); vez('Maga'); opcao(0); d20(1,1,1); faces(5,5,5); conj('Maga','passo-trovejante',None,[8,8])
confere('a 3 m dela, não dá para levar', onde('Guerreiro'), (1,5))
# "an unoccupied space you can see within range"
volta(P); poe('Maga',0,5); poe('Goblin A',0,9)
confere('de dia: casa livre no alcance, sim; ocupada, não', (dest(13,5),dest(8,5)), (True,False))
ev("__G.luz('noite')"); espera(200)
confere('de noite, a 19,5 m, além da visão no escuro dela (18 m): não', (dest(12,5),dest(13,5)), (True,False))
ev("__G.luz('dia')"); espera(200)
G("%s.slots={1:4,2:4,3:4};%s.fi.conjurador={atr:'int',cd:12,ataque:4}"%(u_('Goblin C'),u_('Goblin C'))); Ga("await G.conjurar(%s,'nevoa-obscurecente',null,[7,5],null)"%u_('Goblin C')); pronto()
confere('dentro ou atrás da névoa: não; de um lado aberto: sim', (dest(7,5),dest(13,5),dest(0,1)), (False,False,True))
confere('Passo Nebuloso segue a mesma regra, a até 9 m', (dest(0,1,'passo-nebuloso'),dest(5,5,'passo-nebuloso'),dest(7,0,'passo-nebuloso')), (True,False,False))
G("G.fimConc(%s,'t');%s.ef.cego={}"%(u_('Goblin C'),u_('Maga'))); confere('cega: não vê para onde ir', dest(2,5), False)
confere('4º círculo: 4d10', noCirculo('passo-trovejante','dano',4), '4d10')

# ---------------- Conjurar Rajada ----------------
# cone de 18 m, Destreza, 3d8 (metade se passar), do tipo da arma usada
volta(P); vez('Maga'); poe('Guerreiro',0,9); poe('Goblin A',6,5); poe('Goblin B',3,9); poe('Goblin C',8,6); d20(1,20); faces(6,6,6); conj('Maga','conjurar-rajada',None,[9,5])
confere('A falhou (18), C passou (9); B fora do cone', (hp('Goblin A'),hp('Goblin C'),hp('Goblin B')), (182,191,200))
confere('o dano é do tipo da arma dela (cajado: contundente)', logtem('de contundente'), True)
confere('num espaço de 5º círculo o dano não aumenta (o livro não dá nada a mais)', (noCirculo('conjurar-rajada','dano',5),G("return G.ganhoCirculo(%s,'conjurar-rajada',5)"%u_('Maga'))), ('3d8',''))

# ---------------- Luz do Dia ----------------
# "A 60-foot-radius sphere of light spreads out from a point you choose within range. The sphere is bright light and sheds dim light for an additional 60 feet"
volta(P); poe('Maga',0,5); poe('Goblin A',0,9); ev("__G.luz('noite')"); vez('Maga'); espera(200)
confere('de noite, tudo escuro', (ev('__G.nivelLuz(3,5)'),ev('__G.nivelLuz(13,5)')), (0,0))
conj('Maga','luz-dia',None,[1,5]); espera(200)
confere('num ponto: luz plena até 18 m dele, espaço gasto e sem concentração', (ev('__G.nivelLuz(1,5)'),ev('__G.nivelLuz(13,5)'),G("return [%s.slots[3],%s.conc]"%(u_('Maga'),u_('Maga')))), (2,2,[s3,None]))
poe('Maga',5,0); espera(200); confere('a luz de um ponto fica onde está', G("return G.magico().filter(function(a){return a.tipo==='diurna'}).map(function(a){return [a.x,a.z]})"), [[1,5]])
G("G.magico().length=0;%s.luzes=[]"%u_('Maga')); G("G.checaVisao()"); poe('Maga',0,5); G("%s.acao=true"%u_('Maga')); conj('Maga','luz-dia',None,[0,5]); espera(200)
confere('na própria casa (um objeto que ela segura): plena a 18 m, penumbra depois', (ev('__G.nivelLuz(12,5)'),ev('__G.nivelLuz(13,5)')), (2,1))
poe('Maga',4,5); espera(200); confere('e a luz anda com ela', ev('__G.nivelLuz(13,5)'), 2)
G("%s.luzes=[]"%u_('Maga')); ev("__G.luz('dia')"); espera(200)
# "If any of this spell's area overlaps with an area of darkness created by a spell of 3rd level or lower, the spell that created the darkness is dispelled"
def escuro(circ):
    volta(P); G("G.magico().length=0;%s.slots={2:4,4:4};%s.fi.conjurador={atr:'int',cd:12,ataque:4};%s.circEsc=%s"%(u_('Goblin C'),u_('Goblin C'),u_('Goblin C'),"{id:'escuridao',c:%d}"%circ if circ else 'null'))
    Ga("await G.conjurar(%s,'escuridao',null,[12,5],null)"%u_('Goblin C')); pronto(); vez('Maga'); conj('Maga','luz-dia',None,[1,1]); return G("return !!%s.conc"%u_('Goblin C'))
confere('Escuridão de 2º círculo que a luz toca, mesmo de longe: dissipada', escuro(0), False)
confere('conjurada no 4º círculo: resiste', escuro(4), True)
print('FIM')
