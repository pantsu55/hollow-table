# Revisão da etapa 12, 2ª parte (26/12/2026): Patrulheiro pelo texto do Livro do Jogador, de Xanathar e de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={}
for i,n in enumerate(['Caçador','Gigantes','Sombrio','Horizonte','Matador','Feérico','Enxame']): P[n]=(3,1+i); P['Goblin '+'ABCDEFG'[i]]=(4,1+i)
P['Goblin H']=(5,1)
CA,GI,SO,HO,MA,FE,EN=[u_(q) for q in ['Caçador','Gigantes','Sombrio','Horizonte','Matador','Feérico','Enxame']]; GA,GB,GC,GD,GE,GF,GG,GH=[u_('Goblin '+x) for x in 'ABCDEFGH']
def zera(q,turno=2):
    """no turno 2 por padrão: o Emboscador só vale no primeiro"""
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.turnoNum=%d;u.predTurno=null})"%(turno-1)); G("var A=JSON.parse(localStorage.getItem('vila.reacoes')||'{}');['Caçador','Gigantes','Sombrio','Horizonte','Matador','Feérico','Enxame'].forEach(function(n){G.mudaAjuste(G.U.filter(function(u){return u.name===n})[0],'predileto','nunca')})"); vez(q)
def ataca(q,t,*d):
    d20(*(d or (15,15))); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas.filter(function(a){return !a.distancia})[0])"%(q,t,q)); pronto(); d20()
def acao(q,t,*d):
    """um ataque pela ação de Atacar, como no menu"""
    d20(*(d or (15,15))); limpalog(); Ga("var a=%s.fi.armas.filter(function(a){return !a.distancia})[0];G.consomeAtaque(%s,a);await G.atacar(%s,%s,a,{daAcao:1})"%(q,q,q,t)); pronto(); d20()
ev("__G.reacoes('sempre')")

# Destruidor de Hordas: "Once on each of your turns when you make a weapon attack": acerte ou erre
zera('Caçador'); poe('Goblin H',4,2); poe('Goblin B',9,9); G("G.menu()"); confere('antes de atacar, não', item('Destruidor de Hordas')[0], False); ataca(CA,GA,2,2); G("G.menu()"); confere('errou o ataque: mesmo assim, o outro ataque vale', item('Destruidor de Hordas')[0], True)
d20(15,15); escolhe('Destruidor de Hordas'); tocaU('Goblin H'); pronto(); d20(); G("G.menu()"); confere('uma vez por turno', (hp('Goblin H')<200,item('Destruidor de Hordas')[0]), (True,False))
# Matador de Gigantes: "a Large or larger creature": Aumentar também conta
zera('Goblin B'); G("%s.fi.tam='M'"%GB); ev("__G.reacoes('sempre')"); limpalog(); d20(2,2); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(GB,GI,GB)); pronto(); d20(); confere('criatura Média: não', logtem('revida contra o gigante'), False)
G("%s.reacao=true;G.poeEf(%s,'aumentado',{k:'aum',fonte:%s},true)"%(GI,GB,GB)); limpalog(); d20(2,2); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(GB,GI,GB)); pronto(); d20(); confere('Aumentada, virou Grande: revida', logtem('revida contra o gigante'), True); G("%s.fi.tam='P'"%GB)

# Emboscador Terrível: "At the start of your first turn of each combat, your walking speed increases by 10 feet"; "one additional weapon attack as part of that action. If that attack hits, the target takes an extra 1d8"
zera('Sombrio',1); confere('no primeiro turno, 12 m', U('Sombrio')['mov'], 8); escolhe('Disparada'); confere('e a Disparada dobra o deslocamento de agora', U('Sombrio')['mov'], 16)
zera('Sombrio',1); acao(SO,GC); t1=logtem('Emboscador'); acao(SO,GC); t2=logtem('Emboscador'); confere('ainda há o ataque a mais', G("return %s.ataquesRest"%SO), 1); acao(SO,GC); confere('o 1d8 vai só no ataque a mais (o 3º)', (t1,t2,logtem('Emboscador')), (False,False,True))
zera('Sombrio',1); acao(SO,GC); acao(SO,GC); acao(SO,GC,2,2); ataca(SO,GC); confere('se ele erra, o 1d8 não passa para outro golpe', logtem('Emboscador'), False)
zera('Sombrio',2); confere('do segundo turno em diante, 9 m', U('Sombrio')['mov'], 6); acao(SO,GC); confere('e só o Ataque Extra', G("return %s.ataquesRest"%SO), 1)
# Visão Umbral: "While in darkness, you are invisible to any creature that relies on darkvision to see you in that darkness"
zera('Sombrio'); ev("__G.luz('noite')"); confere('o goblin tem visão no escuro', G("return G.dvDe(%s)"%GC)>0, True); confere('no escuro, ele não vê o Sombrio, mas vê o Caçador', (G("return G.ve(%s,%s)"%(GC,SO)),G("return G.ve(%s,%s)"%(GC,CA))), (False,True))
confere('atacar o goblin tem vantagem; ele ataca com desvantagem', (G("return G.vantagemDe(%s,%s,%s.fi.armas[1],false).v"%(SO,GC,SO)),G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false).v"%(GC,SO,GC))), (1,-1))
G("%s.fi.sentidos={blindsight:30}"%GC); confere('com percepção às cegas, vê', G("return G.ve(%s,%s)"%(GC,SO)), True); G("delete %s.fi.sentidos;%s.luzes=[{tipo:'tocha'}];G.checaVisao()"%(GC,SO)); confere('com luz em cima dele, vê', G("return G.ve(%s,%s)"%(GC,SO)), True); G("%s.luzes=[]"%SO); ev("__G.luz('dia')")

# Guerreiro Planar: "The next time you hit that creature on this turn ... all damage dealt by the attack becomes force damage"
zera('Horizonte'); escolhe('Guerreiro Planar'); tocaU('Goblin D'); pronto(); G("%s.fi.imune=['energia']"%GD); h=hp('Goblin D'); G("%s.ef.favorDivino={fonte:%s}"%(HO,HO)); ataca(HO,GD); confere('todo o dano vira energia (até o do Favor Divino)', h-hp('Goblin D'), 0); G("delete %s.fi.imune"%GD)
zera('Horizonte'); escolhe('Guerreiro Planar'); tocaU('Goblin D'); pronto(); fim('Horizonte'); confere('sem acertar neste turno, a marca acaba', ef1('Horizonte','presa'), False)
# Presa do Matador: "The first time each turn that you hit that target": também no turno de outro; "until you designate a different creature"
zera('Matador'); escolhe('Presa do Matador'); tocaU('Goblin E'); pronto(); ataca(MA,GE); a=logtem('Presa do Matador'); ataca(MA,GE); b2=logtem('Presa do Matador'); fim('Matador'); vez('Goblin E'); ataca(MA,GE); confere('uma vez por turno, e de novo no turno do goblin', (a,b2,logtem('Presa do Matador')), (True,False,True)); vez('Matador'); confere('dura até marcar outro', ef1('Matador','presa'), True)
# Sentido do Caçador: "whether the creature has any damage immunities, resistances, or vulnerabilities and what they are"; usos = Sabedoria
G("%s.fi.imune=['veneno'];%s.fi.resist=['frio'];G.menu()"%(GE,GE)); u0=G("return %s.rec.sentidoC"%MA); limpalog(); escolhe('Sentido do Caçador'); tocaU('Goblin E'); pronto(); confere('descobre as defesas', (logtem('imune a veneno; resiste a frio'),U('Matador')['acao'],G("return %s.rec.sentidoC"%MA)-u0), (True,False,-1)); G("delete %s.fi.imune;delete %s.fi.resist"%(GE,GE))

# Golpes Terríveis: "the target, which can take this extra damage only once per turn"
zera('Feérico'); poe('Goblin E',4,5); ataca(FE,GF); a=logtem('Golpes Terríveis'); ataca(FE,GF); b2=logtem('Golpes Terríveis'); ataca(FE,GE); c2=logtem('Golpes Terríveis'); vez('Goblin F'); ataca(FE,GF); confere('uma vez por alvo em cada turno', (a,b2,c2,logtem('Golpes Terríveis')), (True,False,True,True))
# Encanto Sobrenatural: "whenever you make a Charisma check, you gain a bonus to the check equal to your Wisdom modifier (minimum of +1)"
confere('testes de Carisma somam a Sabedoria', G("var m=R5.mod(%s.fi.atr.car),s=Math.max(1,R5.mod(%s.fi.atr.sab));return %s.fi.per.enganacao-m===s"%(FE,FE,FE)), True)

# Enxame Reunido: três ajudas, uma vez no próprio turno: 1d6; "moved by the swarm up to 15 feet horizontally in a direction of your choice"; "You are moved by the swarm 5 feet"
zera('Enxame'); opcao('empurra'); casa('7,4'); d20(15,2); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas.filter(function(a){return !a.distancia})[0])"%(EN,GG,EN)); pronto(); d20(); confere('leva o alvo para o lado escolhido, não só para trás', (U('Goblin G')['x'],U('Goblin G')['z']), (7,4))
zera('Enxame'); opcao('empurra'); casa('7,7'); d20(15,20); Ga("await G.atacar(%s,%s,%s.fi.armas.filter(function(a){return !a.distancia})[0])"%(EN,GG,EN)); pronto(); d20(); confere('passou em Força: não sai do lugar', (U('Goblin G')['x'],U('Goblin G')['z']), (4,7))
zera('Enxame'); opcao('leva'); casa('2,7'); limpalog(); ataca(EN,GG); confere('leva o próprio patrulheiro 1,5 m, sem ataque de oportunidade', (U('Enxame')['x'],U('Enxame')['z'],logtem('oportunidade')), (2,7,False)); opcao('dano'); poe('Enxame',3,7); ataca(EN,GG); confere('uma vez por turno', any('Enxame 1d6' in l for l in ev('window.__LOG')), False)

# Inimigo Predileto: "When you hit a creature with an attack roll": também com ataque de magia
zera('Caçador'); G("G.mudaAjuste(%s,'predileto','sempre')"%CA); d20(15); limpalog(); Ga("await G.atacar(%s,%s,{id:'x',nome:'Produzir Chama',magia:1,atk:5,distancia:[30,30],dano:'1d8',tipo:'fogo',anim:'tiro'})"%(CA,GH)); pronto(); d20(); confere('marca e soma 1d4 no ataque de magia', (ef1('Goblin H','predileto'),logtem('Inimigo Predileto 1d4')), (True,True))
