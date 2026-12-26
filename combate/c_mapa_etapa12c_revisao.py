# Revisão da etapa 12, 3ª parte (26/12/2026): os companheiros (drake de Fizban, fera primal de Tasha) pelo texto dos livros
exec(open('/tmp/vila/c_etapa9_base.py').read())
F,D=u_('Feras'),u_('Drake'); GA,GB=u_('Goblin A'),u_('Goblin B')
def comp(n): return "G.U.filter(function(u){return u.companheiroDe&&u.companheiroDe.name===%s&&!u.morto&&u.hp>0})[0]"%json.dumps(n)
DK=comp('Drake'); FE=comp('Feras')
def lado(q,t,dx=1): G("var a=%s,g=%s;g.x=g.px=a.x+%d;g.z=g.pz=a.z;g.py=G.H(g.x,g.z);g.hp=g.hpMax=200;G.checaVisao()"%(q,t,dx))
def nome(q): return G("return %s.name"%q)
ev("__G.reacoes('nunca')")

# "It appears in an unoccupied space of your choice within 30 feet of you"; "choose a damage type"; Small dragon, imune ao tipo escolhido
vez('Drake'); opcao('frio'); casa('6,7'); escolhe('Invocar Drake'); pronto(); confere('drake pequeno, na casa escolhida, imune ao elemento escolhido', G("var c=%s;return [c.fi.tam,c.x,c.z,c.fi.imune,c.fi.essencia]"%DK), ['P',6,7,['frio'],'frio'])
h=G("return %s.hp"%DK); Ga("await G.dano(%s,9,'frio',%s)"%(DK,GB)); pronto(); confere('9 de frio não o ferem', G("return %s.hp"%DK), h)
# Golpes Infundidos: "When another creature within 30 feet of the drake that it can see hits a target with a weapon attack ... an extra 1d6 damage"
ev("__G.reacoes('sempre')"); lado(D,GB,2); G("var g=%s;g.x=g.px=4;g.z=g.pz=6;G.checaVisao()"%GB); esp="%s.fi.armas.filter(function(a){return !a.distancia})[0]"%D
G("var A=G;A.mudaAjuste(%s,'predileto','nunca')"%D); d20(15); limpalog(); Ga("await G.atacar(%s,%s,%s)"%(D,GB,esp)); pronto(); d20(); confere('o golpe do dono leva 1d6 de frio, com a reação do drake', (logtem('Golpe Infundido 1d6'),G("return %s.reacao"%DK)), (True,False))
d20(15); limpalog(); Ga("await G.atacar(%s,%s,%s)"%(D,GB,esp)); pronto(); d20(); confere('uma reação só', logtem('Golpe Infundido'), False)
G("%s.reacao=true"%DK); d20(2); limpalog(); Ga("await G.atacar(%s,%s,%s)"%(D,GB,esp)); pronto(); d20(); confere('errou: não gasta', (logtem('Golpe Infundido'),G("return %s.reacao"%DK)), (False,True))
d20(15); limpalog(); Ga("await G.atacar(%s,%s,{id:'x',nome:'Raio',magia:1,atk:5,distancia:[30,30],dano:'1d8',tipo:'fogo',anim:'tiro'})"%(D,GB)); pronto(); d20(); confere('"with a weapon attack": magia não', logtem('Golpe Infundido'), False)
G("var c=%s;c.x=c.px=13;c.z=c.pz=0;G.checaVisao()"%DK); d20(15); limpalog(); Ga("await G.atacar(%s,%s,%s)"%(D,GB,esp)); pronto(); d20(); confere('a mais de 9 m do drake, não', logtem('Golpe Infundido'), False); ev("__G.reacoes('nunca')")

# "the only action it takes on its turn is the Dodge action, unless you take a bonus action on your turn to command it"; "If you are incapacitated, the drake can take any action of its choice"
G("var c=%s;c.x=c.px=6;c.z=c.pz=7;G.checaVisao()"%DK); vez('Drake'); fim('Drake'); vez(nome(DK)); confere('sem ordem, o drake se esquiva e não ataca', (G("return !!%s.ef.esquiva"%DK),item('Mordida')[0]), (True,False))
vez('Drake'); escolhe('Drake: Disparada'); G("G.menu()"); confere('uma ordem só, com a ação bônus', (U('Drake')['bonus'],item('Comandar: Mordida')[0],G("return !!%s.ef.esquiva"%DK)), (False,False,False)); vez(nome(DK)); confere('no turno dele, o dobro do deslocamento (24 m)', G("return %s.mov"%DK), 16)
vez('Drake'); lado(DK,GB); G("%s.x=%s.px=11;G.checaVisao();G.menu()"%(GB,GB)); d20(15,15); escolhe('Comandar: Mordida'); tocaU('Goblin B'); pronto(); d20(); confere('a ordem de atacar leva o drake até o alvo', (hp('Goblin B')<200,G("return %s.x"%DK)), (True,10))
G("G.poeEf(%s,'atordoado',{})"%D); vez(nome(DK)); confere('com o dono incapacitado, age como quiser', G("return %s.acao"%DK), True); G("G.tiraEf(%s,'atordoado')"%D)
# "you can't do so again until you finish a long rest, unless you expend a spell slot"; "until you die"
Ga("await G.dano(%s,99,'cortante',%s)"%(DK,GB)); pronto(); G("%s.slots={1:1,2:0}"%D); vez('Drake'); confere('de novo, só gastando um espaço', item('Invocar Drake')[1], 'gasta um espaço de 1º círculo'); opcao('fogo'); casa('4,7'); escolhe('Invocar Drake'); pronto(); confere('gasta o espaço', (G("return %s.slots[1]"%D),G("return %s.fi.essencia"%DK)), (0,'fogo'))
G("%s.slots={1:0,2:0}"%D); vez('Feras'); G("G.poeEf(%s,'atordoado',{})"%GA); 
G("%s.hp=0;%s.mortes={s:0,f:2}"%(D,D)); Ga("await G.dano(%s,30,'cortante',%s)"%(D,GB)); pronto(); espera(900); confere('o drake some com a morte do dono', G("return !!(%s)"%DK), False)

# Fera primal: "Hit: 1d6 + 2 + PB piercing damage or bludgeoning damage (your choice)"
G("G.trocaUnidade(%s,{cls:'patrulheiro',sub:'bestial',race:'humano',sr:'padrao',lvl:5,nome:'Feras',ch:{primal:['mar']}})"%F); confere('trocar o personagem traz a fera junto', G("return %s.fi.nome"%FE), 'Fera do Mar'); lado(FE,GA); G("%s.fi.vuln=['contundente'];%s.x=%s.x-1;%s.px=%s.x;%s.x=%s.x+1;%s.px=%s.x"%(GA,GA,GA,GA,GA,GA,GA,GA,GA))
vez('Feras'); d20(15,15); limpalog(); escolhe('Comandar: Golpe Constritor'); tocaU('Goblin A'); pronto(); d20(); confere('escolhe o tipo que fere mais (vulnerável a contundente)', (logtem('vulnerável a contundente'),ef1('Goblin A','agarrado')), (True,True)); G("delete %s.fi.vuln"%GA)
