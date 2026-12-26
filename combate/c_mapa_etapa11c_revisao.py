# Revisão da etapa 11, 3ª parte (26/12/2026): caminhos de ladino pelo texto do Livro do Jogador, de Xanathar e de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Assassina':(2,1),'Inquisidor':(2,3),'Mentora':(2,5),'Batedor':(2,7),'Espada':(8,1),'Fantasma':(8,3),'Lâmina':(8,5),'Trapaceiro':(8,7),'Goblin A':(3,1),'Goblin B':(3,3),'Goblin C':(3,7),'Goblin D':(9,1),'Goblin E':(9,3),'Goblin F':(11,5)}
GA,GB,GC,GD,GE,GF=[u_('Goblin '+x) for x in 'ABCDEF']; AS,IN,ME,BA,ES,FA,LA,TR=[u_(n) for n in ('Assassina','Inquisidor','Mentora','Batedor','Espada','Fantasma','Lâmina','Trapaceiro')]
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.furtivoUsado=false;u.usouAcao=null;u.semOAde=null})"); vez(q)
def ataca(q,t,*d): d20(*(d or (15,15))); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(q,t,q)); pronto(); d20()
ev("__G.reacoes('nunca')")

# Ataque Furtivo: "Once per turn ... another enemy of the target is within 5 feet of it, that enemy isn't incapacitated"
zera('Batedor'); poe('Mentora',3,6); ataca(BA,GC); confere('um amigo ao lado do alvo: Furtivo', logtem('Ataque Furtivo'), True); ataca(BA,GC); confere('uma vez só no turno', logtem('Ataque Furtivo'), False)
vez('Goblin C'); ataca(BA,GC); confere('no turno do goblin (ataque de oportunidade), de novo', logtem('Ataque Furtivo'), True)
zera('Batedor'); poe('Mentora',3,6); G("G.poeEf(%s,'atordoado',{})"%ME); ataca(BA,GC); confere('se o amigo está incapacitado, não', logtem('Ataque Furtivo'), False)

# Luta Perspicaz: "against a creature you can see that isn't incapacitated ... lasts for 1 minute or until you successfully use this feature against a different target"
zera('Inquisidor'); d20(20,2); Ga("await G.perspicaz(%s,%s)"%(IN,GB)); pronto(); d20(); fim('Inquisidor'); vez('Inquisidor'); ataca(IN,GB); confere('no turno seguinte, ainda vale', logtem('Ataque Furtivo'), True)
d20(20,2); Ga("await G.perspicaz(%s,%s)"%(IN,GA)); pronto(); d20(); confere('lendo outro alvo, passa para ele', G("return %s.ef.perspicaz.alvo.name"%IN), 'Goblin A')

# Mestre da Tática: "you can use the Help action as a bonus action": também o aliado ao lado, no próximo teste
zera('Mentora'); poe('Inquisidor',2,4); G("G.menu()"); escolhe('Ajudar (Mestre da Tática)'); tocaU('Inquisidor'); pronto(); confere('ajuda o aliado ao lado com a ação bônus', (ef1('Inquisidor','ajudado'),U('Mentora')['bonus'],U('Mentora')['acao']), (True,False,True))

# Trabalho de Pés: "if you make a melee attack against a creature, that creature can't make opportunity attacks against you for the rest of your turn"
zera('Espada'); ev("__G.reacoes('sempre')"); ataca(ES,GD,2,2); G("%s.mov=6"%ES); limpalog(); Ga("await G.andar(%s,G.caminhosDe(%s)['6,1'])"%(ES,ES)); pronto(); confere('errou o golpe: mesmo assim, sem ataque de oportunidade', (U('Espada')['x'],logtem('oportunidade')), (6,False)); ev("__G.reacoes('nunca')")
# Audácia Insolente: "no other creatures are within 5 feet of you"
zera('Espada'); poe('Fantasma',8,2); G("%s.hp=0;%s.ef.caido={}"%(FA,FA)); ataca(ES,GD); confere('um amigo caído ao lado também é criatura: sem Furtivo', logtem('Ataque Furtivo'), False)

# Lamentos: "Immediately after you deal your Sneak Attack damage to a creature on your turn, you can target a second creature that you can see"
zera('Fantasma'); poe('Espada',9,4); G("G.U.forEach(function(u){if(u.team==='b'&&u.name!=='Goblin E')G.poeEf(u,'invisivel',{fonte:u})})"); opcao(0); ataca(FA,GE); confere('quem ele não vê não sofre os Lamentos', (logtem('Ataque Furtivo'),logtem('Lamentos')), (True,False))
zera('Goblin E'); poe('Espada',9,4); opcao(0); ataca(FA,GE); confere('"on your turn": na reação, só o Furtivo', (logtem('Ataque Furtivo'),logtem('Lamentos')), (True,False))

# Lâmina Psíquica: "Whenever you take the Attack action, you can manifest a psychic blade"; "provided your other hand is free"
zera('Goblin F'); poe('Goblin F',9,5); confere('no ataque de oportunidade, a lâmina psíquica não existe: vai a rapieira', G("return G.REACOES.oportunidade.arma(%s,{quem:%s,de:{x:9,z:5},para:{x:10,z:5}}).id"%(LA,GF)), 'rapieira')
zera('Lâmina'); poe('Goblin F',9,5); G("%s.luzes=[{tipo:'tocha'}];G.consomeAtaque(%s,%s.fi.armas[0]);G.menu()"%(LA,LA,LA)); confere('com uma tocha na outra mão, sem a segunda lâmina', item('Segunda lâmina (bônus)'), None)
# "if you fail an ability check using a skill ... you can roll one Psionic Energy die and add the number rolled to the check ... You expend the die only if the roll succeeds"
confere('dados psiônicos: 2 x proficiência, d8 no 5º nível', G("return [%s.fi.recursos.psi,%s.fi.psiL.dado]"%(LA,LA)), [6,8])
def dado8(v): ev("(function(){if(!R5.__d)R5.__d=R5.d;var n=1;R5.d=function(f){if(f===8&&n){n=0;return %d}return R5.__d(f)}})()"%v)
zera('Lâmina'); G("G.M[9][5].h0=G.M[9][5].h;G.M[9][5].h=8;G.mudouMapa()"); FU=G("return G.perDe(%s,'furtividade')"%LA); PP=G("return Math.max.apply(null,G.U.filter(function(o){return o.team==='b'}).map(function(o){return G.ppDe(o,%s)}))"%LA); G("G.U.forEach(function(u){if(u.team==='b'&&u.name!=='Goblin F'){u.x=u.px=13;u.z=u.pz=5}});G.checaVisao()")
r0=PP-FU-5; dado8(5); d20(r0); Ga("await G.esconder(%s)"%LA); pronto(); d20(); confere('faltavam 5 na Furtividade e o dado deu 5: esconde-se e gasta um', (ef1('Lâmina','escondido'),G("return %s.rec.psi"%LA)), (True,5))
G("delete %s.ef.escondido"%LA); dado8(4); d20(r0); Ga("await G.esconder(%s)"%LA); pronto(); d20(); confere('deu 4: não basta, e o dado não se gasta', (ef1('Lâmina','escondido'),G("return %s.rec.psi"%LA)), (False,5)); G("G.M[9][5].h=G.M[9][5].h0;G.mudouMapa()")

# Trapaceiro Arcano: "you can use the bonus action granted by your Cunning Action to control the hand"
zera('Trapaceiro'); G("%s.fi.magias=['maos-magicas'].concat(%s.fi.magias);G.magico().push({tipo:'mao',x:8,z:8,dono:%s,fim:99});%s.acao=false;G.menu()"%(TR,TR,TR,TR)); confere('Mãos Mágicas com a ação bônus', item('Mãos Mágicas')[0], True)
zera('Mentora'); G("G.magico().push({tipo:'mao',x:2,z:6,dono:%s,fim:99});%s.acao=false;%s.acaoExtra=true;G.menu()"%(ME,ME,ME)); confere('os outros, só com a ação (a extra da Velocidade não serve)', item('Mãos Mágicas')[0], False)
# Ladrão: "when you make a running jump, the distance you cover increases by a number of feet equal to your Dexterity modifier"
confere('Andarilho dos Telhados soma a Destreza no salto com corrida', G("var f=FICHA5.cria({cls:'ladino',sub:'ladrao',race:'humano',sr:'padrao',lvl:3});return f.saltoLadrao===R5.mod(f.atr.des)&&f.escaladaLadra===1"), True)
