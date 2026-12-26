# Revisão da etapa 14 (26/12/2026): Feiticeiro e Mago pelo texto do Livro do Jogador, de Xanathar e de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
F1=['Dracônico','Caos','Sombrio','Tormenta','Relojoeiro','Abjurador']; F2=['Adivinho','Encantador','Evocador','Necromante','Lâmina','Guerra']
P={'Escriba':(6,8)}
for i,n in enumerate(F1): P[n]=(1,1+i); P['Goblin '+'ABCDEF'[i]]=(3,1+i)
for i,n in enumerate(F2): P[n]=(6,1+i); P['Goblin '+'GHIJKL'[i]]=(8,1+i)
DR,CA,SO,TO,RE,AB=[u_(n) for n in F1]; AD,EN,EV,NE,LA,GU=[u_(n) for n in F2]; ES=u_('Escriba')
def g_(x): return u_('Goblin '+x)
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);delete u.fi.vuln;delete u.fi.resist;u.magiaNoTurno=null;u.olhados=[];u.colheuEm=null;u.presagioEm=null;u.metaTipo=null})"); slots(q); vez(q); G("G.menu()")
def meta(q,m,tipo=None): G("%s.fi.meta=['cuidadosa','distante','potencializada','estendida','elevada','acelerada','sutil','gemea','buscadora','transmutada'];%s.metaTipo=%s;%s"%(q,q,json.dumps(tipo),("%s.ef.metaP={fonte:%s}"%(q,q)) if m=='potencializada' else "%s.ef.meta=%s"%(q,json.dumps(m))))
def pts(q): return G("return %s.rec.feiticaria"%q)
def mg(q,id,c): return G("return G.mgDe(%s,%s)[%s]"%(q,json.dumps(id),json.dumps(c)))
def rec(q,k): return G("return %s.rec[%s]"%(q,json.dumps(k)))
def aprende(q,*ids): G("%s.fi.magias=%s.fi.magias.concat(%s)"%(q,q,json.dumps(list(ids))))
ev("__G.reacoes('sempre')")
D,CX,SB,TM=['Dracônico','Caos','Sombrio','Tormenta']
aprende(DR,'bola-fogo','velocidade','imobilizar','raio-fogo','toque-chocante','misseis','teia','raio-nauseante','orbe-cromatico','invisibilidade','raio-ardente','faca-gelo','enfeiticar','curar','escudo')

# Magia Distante: "double the range of the spell. When you cast a spell that has a range of touch, you can spend 1 sorcery point to make the range of the spell 30 feet"
zera(D); meta(DR,'distante'); confere('Distante: Raio de Fogo a 72 m, Toque Chocante a 9 m', [mg(DR,'raio-fogo','alcance'),mg(DR,'toque-chocante','alcance')], [240,30])
zera(D); poe('Goblin A',6,1); meta(DR,'distante'); p0=pts(DR); limpalog(); d20(15,3); conj(D,'toque-chocante','Goblin A'); d20(); confere('conjurada com o alcance dobrado, sem desvantagem', [logtem('acerta Goblin A'),logtem('desvantagem'),p0-pts(DR)], [True,False,1])
# "a spell that has a range of 5 feet or greater": Bola de Fogo sim; Passo Nebuloso é pessoal e Mãos Flamejantes sai de quem conjura
confere('Distante não serve em magia de alcance pessoal', [G("return G.metaServe(%s,'distante','%s')"%(DR,x)) for x in ('bola-fogo','passo-nebuloso','maos-flamejantes','recuo')], [True,False,False,False])
zera(D); meta(DR,'distante'); p0=pts(DR); conj(D,'maos-flamejantes',None,[2,1]); confere('onde não serve não gasta ponto e continua armada', [p0-pts(DR),ef1(D,'meta')], [0,True])
# Magia Estendida: "double its duration, to a maximum duration of 24 hours"
zera(D); meta(DR,'estendida'); conj(D,'velocidade',CX); confere('Estendida: Velocidade por 20 rodadas', G("return %s.conc.rodadas"%DR), 20)
# Magia Acelerada: depois dela, "you can't cast another spell during the same turn, except for a cantrip with a casting time of 1 action"
zera(D); meta(DR,'acelerada'); conj(D,'misseis','Goblin A'); confere('Acelerada conta como magia de ação bônus', G("return [!!%s.magiaBonus,!!%s.magiaAcao]"%(DR,DR)), [True,False])
# Magia Cuidadosa: até o modificador de Carisma de criaturas, nunca a própria
zera(D); car=G("return Math.max(1,R5.mod(%s.fi.atr.car))"%DR)
for i,n in enumerate(['Caos','Sombrio','Tormenta','Relojoeiro','Abjurador']): poe(n,9+i%3,7+i//3)
poe(D,10,9); poe('Goblin A',11,9); meta(DR,'cuidadosa'); ev("window.__variosR=[%s]"%json.dumps(['Caos','Sombrio','Tormenta','Relojoeiro','Abjurador'][:car])); limpalog(); d20(*([2]*12)); conj(D,'bola-fogo',None,[10,8]); d20()
confere('Cuidadosa protege %d (Carisma) dos 5 aliados'%car, sum(logtem(n+' passa automaticamente') for n in ['Caos','Sombrio','Tormenta','Relojoeiro','Abjurador']), car)
confere('e não protege quem conjura', [logtem('Dracônico passa automaticamente'),logtem('Dracônico salvaguarda')], [False,True])
# Magia Elevada: "give one target of the spell disadvantage on its first saving throw made against the spell"
zera(D); poe('Goblin A',10,8); poe('Goblin B',11,8); meta(DR,'elevada'); ev("window.__alvoR=['Goblin B']"); limpalog(); d20(*([15]*8)); p0=pts(DR); conj(D,'bola-fogo',None,[10,8]); d20()
confere('Elevada: só no alvo escolhido, por 3 pontos', [any('Goblin B salvaguarda' in l and 'Magia Elevada' in l for l in ev('window.__LOG')), any('Goblin A salvaguarda' in l and 'Magia Elevada' in l for l in ev('window.__LOG')), p0-pts(DR)], [True,False,3])
zera(D); poe('Goblin A',10,8); meta(DR,'elevada'); poe('Goblin B',11,8); conj(D,'teia',None,[10,8]); limpalog(); d20(15); vez('Goblin A'); a=logtem('Magia Elevada'); limpalog(); d20(15); vez('Goblin B'); d20()
confere('na Teia, vale só na primeira salvaguarda contra ela', [a,logtem('salvaguarda'),logtem('Magia Elevada')], [True,True,False])
# Magia Potencializada: "reroll a number of the damage dice up to your Charisma modifier"; o ponto só sai se algum dado sair baixo; soma com outra metamagia
zera(D); meta(DR,'potencializada'); meta(DR,'acelerada'); p0=pts(DR); ev("window.__r0=Math.random;Math.random=function(){return .01}"); conj(D,'bola-fogo',None,[4,1]); ev("Math.random=window.__r0"); confere('Potencializada com Acelerada: 1 + 2 pontos, rola de novo', [p0-pts(DR),logtem('rola de novo %d dado'%car),ef1(D,'metaP')], [3,True,False])
zera(D); meta(DR,'potencializada'); p0=pts(DR); ev("window.__r0=Math.random;Math.random=function(){return .99}"); conj(D,'bola-fogo',None,[4,1]); ev("Math.random=window.__r0"); confere('dados altos: não gasta e continua armada', [p0-pts(DR),ef1(D,'metaP')], [0,True])
# Magia Sutil: "without any somatic or verbal components": sai dentro do Silêncio e não denuncia quem está escondido
zera(D); G("%s.ef.escondido={x:1,z:1,r:20}"%DR); meta(DR,'sutil'); conj(D,'recuo'); confere('Sutil não tira do esconderijo', ef1(D,'escondido'), True)
# Magia Gêmea: "spend a number of sorcery points equal to the spell's level to target a second creature in range with the same spell (1 sorcery point if the spell is a cantrip)"
zera(D); meta(DR,'gemea'); ev("window.__alvoR=['Sombrio']"); p0=pts(DR); conj(D,'velocidade',CX); confere('Gêmea: Velocidade nos dois, 3 pontos, uma concentração', [ef1(CX,'velocidade'),ef1(SB,'velocidade'),p0-pts(DR),G("return %s.conc.alvos.map(function(o){return o.name})"%DR)], [True,True,3,[CX,SB]])
G("G.fimConc(%s,'perdeu')"%DR); confere('e acaba nos dois juntos', [ef1(CX,'velocidade'),ef1(SB,'velocidade')], [False,False])
zera(D); meta(DR,'gemea'); ev("window.__alvoR=['Dracônico']"); e2=G("return %s.slots[2]"%DR); conj(D,'invisibilidade',None,None,2,"{}") if False else Ga("await G.conjurar(%s,'invisibilidade',null,[%s])"%(DR,CA)); pronto(); confere('Gêmea em si mesmo: Invisibilidade em Caos e nele, um espaço só', [ef1(CX,'invisivel'),ef1(D,'invisivel'),e2-G("return %s.slots[2]"%DR)], [True,True,1])
confere('Gêmea: só magia de um alvo', [G("return G.metaServe(%s,'gemea','%s')"%(DR,x)) for x in ('raio-gelo','orbe-cromatico','misseis','raio-ardente','faca-gelo','toque-vampirico','bola-fogo')], [True,True,False,False,False,False,False])
zera(D); G("%s.circEsc={id:'imobilizar',c:3}"%DR); confere('Imobilizar no 3º círculo já mira dois: não serve', G("return G.metaServe(%s,'gemea','imobilizar')"%DR), False); G("%s.circEsc=null"%DR)
# Magia Buscadora (Tasha): "If you make an attack roll for a spell and miss, you can spend 2 sorcery points to reroll the d20, and you must use the new roll"
zera(D); G("%s.fi.meta=['buscadora']"%DR); p0=pts(DR); limpalog(); opcao('sim'); d20(2,20); conj(D,'raio-fogo','Goblin A'); d20(); confere('Buscadora: o 20 novo vale e é crítico, 2 pontos', [logtem('usa Magia Buscadora'),logtem('Crítico') or logtem('crítico') or logtem('CRÍTICO'),p0-pts(DR)], [True,True,2])
zera(D); G("%s.fi.meta=['buscadora']"%DR); p0=pts(DR); d20(18); conj(D,'raio-fogo','Goblin A'); d20(); confere('acertou: não pergunta', p0-pts(DR), 0)
# Magia Transmutada (Tasha): "change that damage type to one of the other listed types: acid, cold, fire, lightning, poison, thunder"
zera(D); meta(DR,'transmutada','frio'); limpalog(); G("%s.fi.imune=['fogo']"%g_('A')); h=hp('Goblin A'); d20(*([2]*6)); conj(D,'bola-fogo',None,[3,1]); d20(); confere('Transmutada: Bola de Fogo de frio fere quem é imune a fogo', [hp('Goblin A')<h,logtem('de frio')], [True,True]); G("delete %s.fi.imune"%g_('A'))
confere('energia não troca', G("return G.metaServe(%s,'transmutada','misseis')"%DR), False)

# Marés do Caos: "gain advantage on one attack roll, ability check, or saving throw"
zera(CX); escolhe('Marés do Caos'); limpalog(); d20(3,18); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(CA,g_('B'),CA)); pronto(); d20(); confere('Marés do Caos no ataque, uma vez só', [logtem('Marés do Caos'),ef1(CX,'mares'),rec(CA,'mares')], [True,False,0])
zera(CX); escolhe('Marés do Caos'); limpalog(); d20(3,18); Ga("await G.salvaguarda(%s,'des',10,'teste')"%CA); pronto(); d20(); confere('ou na salvaguarda', [logtem('Marés do Caos'),ef1(CX,'mares')], [True,False])
# "the DM can have you roll on the Wild Magic Surge table immediately after you cast a sorcerer spell of 1st level or higher. You then regain the use of this feature"
zera(CX); G("%s.rec.mares=0"%CA); d20(9,9,9,9,9); conj(CX,'misseis','Goblin B'); d20(); G("G.menu()"); escolhe('Surto pedido pelo mestre'); confere('o surto do mestre devolve as Marés', [rec(CA,'mares'),logtem('no d100')], [1,True])
# Força da Sepultura: só se gasta quando a salvaguarda passa; crítico e dano radiante não deixam
zera(SB); G("%s.hp=5"%SO); d20(1); Ga("await G.dano(%s,8,'cortante',%s)"%(SO,g_('C'))); pronto(); d20(); confere('falhou: cai, e o uso fica', [hp(SB),rec(SO,'sepultura')], [0,1])
zera(SB); G("%s.hp=5"%SO); d20(20); Ga("await G.dano(%s,8,'cortante',%s)"%(SO,g_('C'))); pronto(); d20(); confere('passou: 1 PV, e gasta', [hp(SB),rec(SO,'sepultura')], [1,0])
zera(SB); G("%s.hp=5"%SO); d20(20); Ga("await G.dano(%s,8,'cortante',%s,{partes:[{q:4,tipo:'cortante'},{q:4,tipo:'radiante'}]})"%(SO,g_('C'))); pronto(); d20(); confere('com dano radiante no golpe, não', [hp(SB),rec(SO,'sepultura')], [0,1])
# Olhos do Escuro (3º nível): "you can cast it by spending 2 sorcery points or by expending a spell slot. If you cast it with sorcery points, you can see through the darkness created by the spell"
confere('sabe Escuridão', 'escuridao' in G("return %s.fi.magias"%SO), True)
zera(SB); p0=pts(SO); s0=G("return %s.slots[2]"%SO); opcao('pontos'); conj(SB,'escuridao',None,[3,3]); confere('por 2 pontos, sem espaço', [p0-pts(SO),s0-G("return %s.slots[2]"%SO)], [2,0])
confere('ele vê através; os outros não', [G("return G.ve(%s,%s)"%(SO,g_('C'))),G("return G.ve(%s,%s)"%(CA,g_('C')))], [True,False])
zera(SB); opcao('espaco'); conj(SB,'escuridao',None,[3,3]); confere('com um espaço, ele também não vê', G("return G.ve(%s,%s)"%(SO,g_('C'))), False)
zera(SB); G("%s.slots={1:0,2:0,3:0}"%SO); confere('sem espaços, os pontos ainda pagam', G("return G.circulosPossiveis(%s,'escuridao')"%SO), [2])
# Magia Tempestuosa: "use a bonus action [...] immediately before or after you cast a spell of 1st level or higher [...] fly up to 10 feet without provoking opportunity attacks"
zera(TM); poe('Goblin D',2,4); d20(*([2]*6)); m0=G("return %s.mov"%TO); conj(TM,'misseis','Goblin D'); confere('conjurar não gasta a ação bônus nem dá deslocamento', [G("return %s.bonus"%TO),G("return %s.mov"%TO)-m0,ef1(TM,'desengajou')], [True,0,False])
G("G.menu()"); limpalog(); casa('1,6') ; G("G.U.forEach(function(u){if(u!==%s&&u.x===1&&u.z===6)u.z=9})"%TO); casa('0,6'); h=hp(TM); escolhe('Magia Tempestuosa'); pronto(); confere('voa 3 m com a ação bônus, sem ataque de oportunidade', [[U(TM)['x'],U(TM)['z']],G("return %s.bonus"%TO),logtem('ataque de oportunidade'),hp(TM)==h], [[0,6],False,False,True])
# Restaurar o Equilíbrio também nas salvaguardas: "about to roll a d20 with advantage or disadvantage"
zera('Relojoeiro'); limpalog(); d20(4,19,4,19); G("%s.ef.velocidade={fonte:%s}"%(g_('E'),g_('E'))); Ga("await G.salvaguarda(%s,'des',15,'teste')"%g_('E')); pronto(); d20(); confere('tira a vantagem da salvaguarda do inimigo', [logtem('restaura o equilíbrio'),logtem('4')and logtem('falhou')], [True,True])
zera('Relojoeiro'); limpalog(); G("%s.ef.velocidade={fonte:%s}"%(CA,CA)); d20(4,19); Ga("await G.salvaguarda(%s,'des',15,'teste')"%CA); pronto(); d20(); confere('não tira a vantagem de um amigo', logtem('restaura o equilíbrio'), False)
# Favorecido pelos Deuses (Alma Divina): "If you fail a saving throw or miss with an attack roll, you can roll 2d4 and add it to the total"
DI=u_('Divina'); zera('Divina'); opcao('sim'); limpalog(); d20(8); b0=G("return %s.fi.salvBonus.for"%DI); faces(4,4); Ga("await G.salvaguarda(%s,'for',%d,'teste')"%(DI,8+b0+8)); pronto(); d20(); semfaces(); confere('soma 2d4 e passa', [logtem('pelos deuses: +8'),logtem('passou'),rec(DI,'favor')], [True,True,0])
zera('Divina'); limpalog(); d20(1); Ga("await G.salvaguarda(%s,'for',30,'teste')"%DI); pronto(); d20(); confere('se nem 8 bastam, não pergunta', rec(DI,'favor'), 1)
zera('Divina'); G("%s.fi.meta=[]"%DI); ca0=G("return G.ca(%s)"%g_('M')); at=G("return %s.fi.conjurador.ataque"%DI); opcao('sim'); limpalog(); d20(ca0-at-5); faces(3,3); conj('Divina','raio-fogo','Goblin M'); d20(); semfaces(); confere('no ataque que erra também', [logtem('pelos deuses: +6'),logtem('acerta Goblin M'),rec(DI,'favor')], [True,True,0])

# Proteção Arcana: 2 × nível + Inteligência; "While the ward has 0 hit points, it can't absorb damage, but its magic remains [...] regains a number of hit points equal to twice the level of the spell"
zera('Abjurador'); aprende(AB,'armadura-arcana','escudo','dissipar-magia'); mx=G("return 2*5+R5.mod(%s.fi.atr.int)"%AB); conj('Abjurador','armadura-arcana','Abjurador'); confere('surge com o máximo', G("return %s.ef.barreira.n"%AB), mx)
Ga("await G.dano(%s,%d,'cortante')"%(AB,mx+3)); pronto(); confere('o que passa dela fere', [U('Abjurador')['hpMax']-hp('Abjurador'),G("return %s.ef.barreira.n"%AB)], [3,0])
G("delete %s.ef.armaduraArcana"%AB); conj('Abjurador','armadura-arcana','Abjurador'); confere('não surge de novo: recupera 2 × o círculo', G("return %s.ef.barreira.n"%AB), 2)
G("%s.reacao=true"%AB); poe('Goblin F',2,6); G("delete %s.ef.armaduraArcana"%AB); ca0=G("return G.ca(%s)"%AB); at=G("return %s.fi.armas[0].ataque"%g_('F')); d20(ca0-at+1); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(g_('F'),AB,g_('F'))); pronto(); d20(); confere('o Escudo Arcano (reação) também recupera', [ef1('Abjurador','escudoArcano'),G("return %s.ef.barreira.n"%AB)], [True,4])
# Prodígio: "any attack roll, saving throw, or ability check"; "you can replace a roll in this way only once per turn"
zera('Adivinho'); G("%s.presagios=[20,3];G.menu()"%AD); escolhe('Prodígio: usar 20'); tocaU('Adivinho'); pronto(); confere('um por turno', G("G.menu();return 1") and item('Prodígio: usar 3')[0], False)
confere('vale em teste de atributo', G("return G.rolaTeste(%s,'des').v"%AD), 20)
# Olhar Hipnótico
zera('Encantador'); poe('Goblin H',7,2); G("G.menu()"); d20(2); escolhe('Olhar Hipnótico'); tocaU('Goblin H'); pronto(); d20(); confere('enfeitiçado, incapacitado e sem andar', [ef1('Goblin H','enfeiticado'),ef1('Goblin H','incapacitado'),G("return G.casas(%s)"%g_('H'))], [True,True,0])
fim('Encantador'); vez('Encantador'); G("G.menu()"); confere('dura até o fim do próximo turno', ef1('Goblin H','incapacitado'), True)
escolhe('Manter o Olhar Hipnótico'); pronto(); fim('Encantador'); confere('com a ação, continua', ef1('Goblin H','incapacitado'), True)
vez('Encantador'); fim('Encantador'); confere('sem manter, acaba', [ef1('Goblin H','enfeiticado'),ef1('Goblin H','incapacitado')], [False,False])
vez('Encantador'); G("G.menu()"); confere('na mesma criatura, só depois do descanso longo', item('Olhar Hipnótico')[0], False)
G("%s.olhados=[]"%EN); G("G.menu()"); d20(2); escolhe('Olhar Hipnótico'); tocaU('Goblin H'); pronto(); d20(); Ga("await G.dano(%s,1,'cortante')"%g_('H')); pronto(); confere('dano acaba', [ef1('Goblin H','enfeiticado'),ef1('Goblin H','incapacitado')], [False,False])
zera('Encantador'); poe('Goblin H',7,2); G("G.menu()"); d20(2); escolhe('Olhar Hipnótico'); tocaU('Goblin H'); pronto(); d20(); poe('Encantador',5,2); G("G.checaVisao()"); confere('afastar-se mais de 1,5 m acaba', ef1('Goblin H','incapacitado'), False)
# Esculpir Magias: "choose a number of them equal to 1 + the spell's level": Mãos Flamejantes no 1º círculo protegem 2
zera('Evocador'); aprende(EV,'maos-flamejantes'); poe('Evocador',9,8); poe('Adivinho',12,7); poe('Encantador',12,8); poe('Necromante',12,9); poe('Goblin I',11,8); ev("window.__variosR=[['Adivinho','Encantador']]"); limpalog(); h=[hp(x) for x in ('Adivinho','Encantador','Necromante')]; d20(*([2]*6)); conj('Evocador','maos-flamejantes',None,[12,8],1); d20()
confere('protege dois aliados, sem dano; o terceiro queima', [a==b for a,b in zip([hp(x) for x in ('Adivinho','Encantador','Necromante')],h)], [True,True,False])
# Colheita Sinistra: círculo conjurado, uma vez por turno, nada de mortos-vivos nem de truques
zera('Necromante'); G("%s.hp=1;%s.hp=%s.hpMax=1"%(NE,g_('J'),g_('J'))); conj('Necromante','misseis','Goblin J',None,2); confere('Mísseis no 2º círculo: cura 4', hp('Necromante'), 5)
zera('Necromante'); G("%s.hp=1;%s.hp=%s.hpMax=1;%s.fi=Object.assign({},%s.fi,{mortoVivo:1})"%(NE,g_('J'),g_('J'),g_('J'),g_('J'))); conj('Necromante','misseis','Goblin J'); confere('morto-vivo não cura', hp('Necromante'), 1); G("%s.fi=Object.assign({},%s.fi);delete %s.fi.mortoVivo"%(g_('J'),g_('J'),g_('J')))
# Canção da Lâmina
zera('Lâmina'); it=G("return R5.mod(%s.fi.atr.int)"%LA); c0=G("return G.ca(%s)"%LA); k0=G("return G.casas(%s)"%LA); m0=G("return %s.mov"%LA); escolhe('Canção da Lâmina'); pronto(); confere('Inteligência na CA, +3 m, 1 minuto', [G("return G.ca(%s)"%LA)-c0,G("return G.casas(%s)"%LA)-k0,G("return %s.mov"%LA)-m0,G("return %s.ef.cancao.dur.n"%LA)], [it,2,2,10])
confere('vantagem em Acrobacia', G("return G.motivosTeste(%s,'des',{per:'acrobacia'}).v"%LA), 1)
limpalog(); d20(10); Ga("await G.salvaConc(%s,10,'teste')"%LA); pronto(); d20(); confere('soma na concentração', logtem('Canção da Lâmina +%d'%it), True)
G("G.poeEf(%s,'atordoado',{})"%LA); confere('incapacitado, acaba', ef1('Lâmina','cancao'), False)
zera('Lâmina'); G("%s.fi.escudo=1;G.menu()"%LA); confere('com escudo, não dá', item('Canção da Lâmina')[0], False); G("%s.fi.escudo=0"%LA)
# Deflexão Arcana: +2 na CA ou +4 na salvaguarda; depois, "you can't cast spells other than cantrips until the end of your next turn"
zera('Guerra'); aprende(GU,'escudo'); G("%s.slots={1:0,2:0,3:0}"%GU); b0=G("return %s.fi.salvBonus.des"%GU); limpalog(); d20(6); Ga("await G.salvaguarda(%s,'des',%d,'teste')"%(GU,6+b0+4)); pronto(); d20(); confere('+4 na salvaguarda que falhou', [logtem('Deflexão Arcana (+4'),logtem('passou')], [True,True])
slots('Guerra'); confere('só truques até o fim do próximo turno', [G("return G.motivoConjura(%s,R5.MAGIAS.misseis)"%GU)!='',G("return G.motivoConjura(%s,R5.MAGIAS['raio-fogo'])"%GU)], [True,''])
# Grimório Desperto: "a type that appears in another spell in your spellbook [...] of the same level as the spell slot you expend"
zera('Escriba'); G("%s.fi.arc.livro=['misseis','onda-trovejante','raio-ardente','bola-fogo'];%s.ef.tipoTroca={t:'trovejante'}"%(ES,ES)); aprende(ES,'misseis')
confere('no 1º círculo vira trovejante; com espaço de 2º, só os tipos do 2º', [mg(ES,'misseis','tipo'),G("%s.circEsc={id:'misseis',c:2};var t=G.mgDe(%s,'misseis').tipo;%s.circEsc=null;return t"%(ES,ES,ES))], ['trovejante','energia'])
# Recuperação Arcana: "a combined level that is equal to or less than half your wizard level (rounded up)", uma vez por dia
zera('Evocador'); G("%s.slotsMax={1:4,2:3,3:2};%s.slots={1:1,2:0,3:2};G.descansa(%s,'curto')"%(EV,EV,EV)); confere('descanso curto: 3 níveis de espaços (um de 2º e um de 1º)', G("return %s.slots"%EV), {'1':2,'2':1,'3':2})
G("G.descansa(%s,'curto')"%EV); confere('uma vez por dia', G("return %s.slots"%EV), {'1':2,'2':1,'3':2})
