# Revisão da etapa 11, 2ª parte (26/12/2026): Quatro Elementos, Alma Solar e Eu Astral pelo texto dos livros
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Sombra':(3,2),'Elemental':(3,4),'Solar':(3,6),'Astral':(3,8),'Goblin A':(6,2),'Goblin B':(6,4),'Goblin C':(7,6),'Goblin D':(4,8)}
S,E,L,A=u_('Sombra'),u_('Elemental'),u_('Solar'),u_('Astral'); GA,GB,GC,GD=[u_('Goblin '+x) for x in 'ABCD']
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.usouAcao=null;u.raios=0})"); vez(q)
def ki(q): return G("return %s.rec.ki"%q)
ev("__G.reacoes('sempre')"); RAIO="%s.fi.armas.filter(function(a){return a.id==='raio-solar'})[0]"%L

confere('sem escolha no criador, o Elemental começa com uma disciplina de combate (não a Sintonia, que todo Elemental já sabe)', G("return FICHA5.cria({cls:'monge',sub:'elementos',race:'humano',sr:'padrao',lvl:3}).disc"), ['punho-ar'])
# "plus an extra 1d10 bludgeoning damage for each additional ki point you spend"
zera('Elemental'); opcao(3); d20(2); faces(5,5,5,5,5,5); h=hp('Goblin B'); Ga("await G.disciplina(%s,%s,'punho-ar')"%(E,GB)); pronto(); d20(); semfaces(); confere('Punho de Ar com 3 ki a mais: 6d10 e 5 ki', (h-hp('Goblin B'),ki(E)), (30,0))
zera('Elemental'); G("%s.acao=false;%s.acaoExtra=true;G.menu()"%(E,E)); confere('é uma ação: a extra da Velocidade não serve', item('Punho de Ar Ininterrupto')[0], False)
# Presas: "Your reach with your unarmed strikes increases by 10 feet ... if you spend 1 ki point when the attack hits, it also deals an extra 1d10 fire damage"
zera('Elemental'); escolhe('Presas da Serpente de Fogo'); poe('Goblin B',5,4); d20(15); limpalog(); Ga("await G.atacar(%s,%s,G.desarmadoDe(%s))"%(E,GB,E)); pronto(); d20(); confere('sem ligar o fogo a mais, o acerto não gasta ki', (ki(E),logtem('Presas de Fogo')), (4,False))
escolhe('Fogo das Presas'); d20(15); Ga("await G.atacar(%s,%s,G.desarmadoDe(%s))"%(E,GB,E)); pronto(); d20(); confere('ligado, 1 ki e +1d10 por acerto', (ki(E),logtem('Presas de Fogo')), (3,True))
# "Once you reach 5th level in this class, you can spend additional ki points to increase the level of an elemental discipline spell ... (up to 3 ki points)"
zera('Elemental'); G("%s.fi.kiMagias={'maos-flamejantes':2,'lufada-vento':2};%s.fi.magias=['maos-flamejantes','lufada-vento']"%(E,E)); confere('Mãos Flamejantes por 2 ki (1º círculo) ou 3 (2º); Lufada de Vento, que não melhora, só por 2', G("return [G.circulosPossiveis(%s,'maos-flamejantes'),G.circulosPossiveis(%s,'lufada-vento')]"%(E,E)), [[1,2],[2]])
poe('Goblin B',4,4); d20(2); faces(5,5,5,5); h=hp('Goblin B'); conj('Elemental','maos-flamejantes',ponto=[4,4],circ=2); d20(); semfaces(); confere('no 2º círculo: 4d6 e 3 ki', (h-hp('Goblin B'),ki(E)), (20,2))
confere('as Artes das Sombras custam sempre 2 ki', G("return G.circulosPossiveis(%s,'silencio')"%S), [2])

# Alma Solar: "a ranged spell attack"; "When you take the Attack action on your turn and use this special attack as part of it, you can spend 1 ki point to make the special attack twice as a bonus action"
zera('Solar'); G("G.consomeAtaque(%s,%s.fi.armas[0]);G.menu()"%(L,L)); confere('atacou só com a espada: sem os dois raios', item('Dois Raios Solares (1 ki)')[0], False)
G("G.consomeAtaque(%s,%s);G.menu()"%(L,RAIO)); confere('usou o raio na ação: pode', item('Dois Raios Solares (1 ki)')[0], True)
zera('Solar'); G("G.consomeAtaque(%s,%s);G.menu()"%(L,RAIO)); confere('só raios: não é arma de monge, sem o golpe das Artes Marciais', item('Golpe desarmado (bônus)')[0], False)
zera('Solar'); G("%s.ef.protecaoLaminas={}"%GC); d20(15); faces(4); h=hp('Goblin C'); Ga("await G.atacar(%s,%s,%s)"%(L,GC,RAIO)); pronto(); d20(); semfaces(); DL=G("return %s.fi.monge.des"%L); confere('é ataque de magia: a Proteção contra Lâminas (armas) não corta', h-hp('Goblin C'), 4+DL)

# Eu Astral: "each creature of your choice that you can see within 10 feet of you"; "For 10 minutes ... they vanish early if you are incapacitated or die"; "You can use your Wisdom modifier in place of your Strength modifier when making Strength checks and Strength saving throws"
zera('Astral'); G("G.poeEf(%s,'invisivel',{fonte:%s})"%(GD,GD)); h=hp('Goblin D'); d20(2); G("G.menu()"); escolhe('Braços do Eu Astral'); pronto(); d20(); confere('quem ele não vê não é alvo', h-hp('Goblin D'), 0)
DIF=G("return %s.fi.monge.sab-R5.mod(%s.fi.atr.for)"%(A,A)); limpalog(); d20(10); Ga("await G.salvaguarda(%s,'for',30)"%A); pronto(); d20(); LG=[l for l in ev('window.__LOG') if 'salvaguarda de Força' in l][0]; confere('salvaguarda de Força com a Sabedoria (+%d)'%DIF, DIF>0 and ('+ %d (Sabedoria (braços astrais)'%DIF) in LG, True)
bA=G("return G.perDe(%s,'atletismo')"%A); confere('e o Atletismo também, na chance mostrada', ('Atletismo %+d contra'%(bA+DIF)) in G("return G.prevDisputa(%s,%s,'atletismo',['atletismo'])"%(A,GC)), True)
G("G.poeEf(%s,'atordoado',{})"%A); confere('incapacitado, os braços somem', ef1('Astral','bracos'), False)
