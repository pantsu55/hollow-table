# Revisão da etapa 13 (26/12/2026): Clérigo pelo texto do Livro do Jogador, de Xanathar, de Tasha e do Guia da Costa da Espada
exec(open('/tmp/vila/c_etapa9_base.py').read())
C=['Vida','Luz','Natureza','Tempestade','Trapaça','Guerra','Forja']; D2=['Sepultura','Ordem','Paz','Crepúsculo','Arcano','Saber']
P={}
for i,n in enumerate(C): P[n]=(2,1+i); P['Goblin '+'ABCDEFG'[i]]=(3,1+i)
for i,n in enumerate(D2): P[n]=(7,1+i); P['Goblin '+'HIJKLM'[i]]=(8,1+i)
P['Zumbi']=(11,5)
VI,LU,NA,TE,TR,GU,FO=[u_(n) for n in C]; SE,OR,PA,CR,AR,SA=[u_(n) for n in D2]; ZU=u_('Zumbi')
def g_(x): return u_('Goblin '+x)
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.eloEm=null;u.usouAcao=null;delete u.fi.vuln;delete u.fi.resist;u.luzes=[]});G.U.forEach(function(u){if(G.duplicataDe(u))G.fimConc(u,null)})"); slots(q); vez(q)
def rec(q,k): return G("return %s.rec[%s]"%(q,json.dumps(k)))
def dura(n,k): return G("var e=%s.ef[%s];return e&&e.dur?e.dur.n:null"%(u_(n),json.dumps(k)))
def ataca(q,t,*d):
    d20(*(d or (15,15))); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(q,t,q)); pronto(); d20()
ev("__G.reacoes('sempre')")

# Expulsar Mortos-Vivos (5º nível): "instantly destroyed if its challenge rating is at or below" 1/2; o zumbi do jogo tem ND 1/4
zera('Vida'); poe('Zumbi',4,1); G("G.menu()"); d20(2); escolhe('Expulsar Mortos-Vivos'); pronto(); espera(900); d20(); confere('zumbi de ND 1/4 é destruído', G("return !!%s.morto"%ZU), True)
G("%s.morto=false;%s.hp=%s.hpMax;%s.fora=false;%s.spr.visible=true;%s.fi.nd=1"%(ZU,ZU,ZU,ZU,ZU,ZU)); zera('Vida'); poe('Zumbi',4,1); G("G.menu()"); d20(2); escolhe('Expulsar Mortos-Vivos'); pronto(); d20(); confere('de ND 1, foge por 1 minuto', (dura('Zumbi','expulso'),G("return G.reacaoLivre(%s)"%ZU)), (10,False)); G("%s.fi.nd=.25"%ZU)
# Preservar a Vida: "divide those hit points among them ... no more than half ... can't use this feature on an undead or a construct"
zera('Vida'); G("%s.hp=3;%s.hp=3;%s.hp=1;%s.team='a'"%(LU,NA,ZU,ZU)); poe('Zumbi',4,2); G("G.menu()"); mL=G("return Math.floor(%s.hpMax/2)"%LU); ev("window.__variosR=[['Natureza','Luz','Zumbi']]"); escolhe('Preservar a Vida'); pronto(); confere('25 PV: cada um até a metade, morto-vivo não', (hp('Luz')<=mL,hp('Luz')+hp('Natureza')-6,hp('Zumbi'),rec(VI,'canalizar')), (True,25,1,0)); G("%s.team='b'"%ZU)
# Discípulo da Vida em toda cura de magia: "2 + the spell's level"
confere('Discípulo da Vida: 2 + círculo', G("return [G.maisVida(%s,3),G.maisVida(%s,3)]"%(VI,LU)), [5,0])

# Labareda Protetora: "When you are attacked": só quando ela é o alvo (proteger os outros é do 6º nível); quem não pode ser cegado é imune
zera('Goblin A'); limpalog(); ataca(g_('A'),VI); confere('ataque contra um amigo: não', logtem('Labareda Protetora'), False); limpalog(); ataca(g_('A'),LU); confere('contra ela: sim', logtem('Labareda Protetora'), True)
G("%s.reacao=true;%s.fi.imuneCond=['cego']"%(LU,g_('A'))); ataca(g_('A'),LU); confere('imune a cegueira: não', logtem('lança a Labareda'), False); G("delete %s.fi.imuneCond"%g_('A'))
# Radiância da Aurora: "any magical darkness within 30 feet of you is dispelled"; "each hostile creature ... total cover ... is not affected"
zera('Luz'); poe('Goblin M',13,9); G("%s.ef.escondido={x:3,z:4,r:1}"%g_('D')); conj('Trapaça','escuridao',ponto=[5,3]); confere('há escuridão mágica', G("return !!(%s.conc&&%s.conc.treva)"%(TR,TR)), True)
d20(*[2]*20); escolhe('Radiância da Aurora'); pronto(); d20(); confere('fere também o escondido; não quem está longe; a escuridão acaba', (hp('Goblin D')<200,hp('Goblin M'),G("return !!(%s.conc&&%s.conc.treva)"%(TR,TR))), (True,200,False))
# Enfeitiçar Animais e Plantas: "friendly to you and other creatures you designate"; "until it takes damage"
zera('Natureza'); poe('Zumbi',4,3); G("%s.fi.classe='Fera pequena';G.menu()"%g_('C')); d20(*[2]*20); escolhe('Enfeitiçar Animais e Plantas'); pronto(); d20(); confere('a fera não ataca o grupo; o zumbi não é fera', G("return [G.enfeiticadoPor(%s,%s),G.enfeiticadoPor(%s,%s),!!%s.ef.enfeiticado]"%(g_('C'),NA,g_('C'),VI,ZU)), [True,True,False]);   # os goblins dividem a mesma ficha: todos viram fera aqui Ga("await G.dano(%s,1,'fogo',null)"%g_('C')); pronto(); confere('dano de qualquer fonte acaba com o encanto', ef1('Goblin C','enfeiticado'), False); G("%s.fi.classe='Goblin'"%g_('C'))

# Ira da Tempestade: "2d8 lightning or thunder damage (your choice)"; Fúria Destrutiva: só gasta quando o dano é rolado
zera('Tempestade'); G("%s.fi.resist=['elétrico'];G.menu()"%g_('D')); escolhe('Fúria Destrutiva'); confere('armar não gasta', (ef1('Tempestade','destrutiva'),rec(TE,'canalizar')), (True,1)); h=hp('Goblin D'); d20(2); Ga("await G.dano(%s,3,'cortante',%s,{ataque:true})"%(TE,g_('D'))); pronto(); d20(); confere('Ira trovejante (o goblin resiste a elétrico), no máximo: 16', (h-hp('Goblin D'),rec(TE,'canalizar'),ef1('Tempestade','destrutiva')), (16,0,False))
zera('Tempestade'); G("%s.ef.destrutiva={};%s.ef.bencao={}"%(TE,TE)); d20(20); conj('Tempestade','despedacar',ponto=[3,4]); d20(); confere('Despedaçar no máximo gasta o uso', (rec(TE,'canalizar'),ef1('Tempestade','destrutiva')), (0,False))

# Bênção do Trapaceiro: "a willing creature other than yourself"; "lasts for 1 hour or until you use this feature again"
zera('Trapaça'); poe('Guerra',2,6); G("G.menu()"); escolhe('Bênção do Trapaceiro'); tocaU('Guerra'); pronto(); G("%s.acao=true;G.menu()"%TR); escolhe('Bênção do Trapaceiro'); tocaU('Tempestade'); pronto(); confere('passa para o outro, por 1 hora', (ef1('Guerra','trapaceiro'),ef1('Tempestade','trapaceiro'),dura('Tempestade','trapaceiro')), (False,True,600))
# Invocar Duplicata: concentração, 1 minuto, casa livre; vantagem com os dois ao lado; as magias podem sair dela; a ação bônus a move até 9 m
zera('Trapaça'); escolhe('Invocar Duplicata'); toca(4,5); pronto(); confere('concentração de 1 minuto', G("return [%s.conc.efeito,%s.conc.rodadas]"%(TR,TR)), ['duplicata',10])
va=lambda t:G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false).pos.indexOf('Duplicata')>=0"%(TR,t,TR)); confere('vantagem contra quem está ao lado dos dois', (va(g_('E')),va(g_('A'))), (True,False)); G("G.poeEf(%s,'cego',{},true)"%g_('E')); confere('quem não vê a cópia não se distrai', va(g_('E')), False)
confere('toque a partir da cópia: Infligir ou Curar alcançam quem está ao lado dela', G("var m=G.mgDe(%s,'curar');return [!!G.origemMagia(%s,m,{x:5,z:5},1,null),!!G.origemMagia(%s,m,{x:7,z:5},1,null)]"%(TR,TR,TR)), [True,False])
escolhe('Mover a Duplicata'); toca(9,5); pronto(); confere('moveu 7,5 m com a ação bônus', (G("var a=G.duplicataDe(%s);return [a.x,a.z]"%TR),U('Trapaça')['bonus']), ([9,5],False)); G("G.fimConc(%s,'x')"%TR); confere('sem concentração, some', (G("return !!G.duplicataDe(%s)"%TR),ef1('Trapaça','duplicata')), (False,False))

# Voltar e Refazer com a duplicata no mapa
zera('Trapaça'); escolhe('Invocar Duplicata'); toca(4,5); pronto(); G("window.__f=G.fotoJogada();G.fimConc(%s,'x');G.poeFoto(window.__f)"%TR); confere('Voltar traz a cópia de volta, no lugar e com o boneco', G("var a=G.duplicataDe(%s);return [a.x,a.z,!!a.obj,%s.conc.efeito,G.magico().filter(function(m){return m.tipo==='duplicata'}).length]"%(TR,TR)), [4,5,True,'duplicata',1])

# Sacerdote da Guerra: "When you use the Attack action, you can make one weapon attack as a bonus action"
zera('Guerra'); G("%s.acao=false;G.menu()"%GU); confere('sem ter usado a ação de Atacar, não', item('Sacerdote da Guerra')[0], False); G("%s.acao=true;G.consomeAtaque(%s,%s.fi.armas[0]);G.menu()"%(GU,GU,GU)); confere('depois de atacar, sim', item('Sacerdote da Guerra')[0], True)
confere('Golpe Dirigido, com o nome do criador, sem gastar a reação', (lambda:(limpalog(),d20(5),Ga("%s.reacao=true;%s.rec.canalizar=1;await G.atacar(%s,%s,%s.fi.armas[0])"%(GU,GU,GU,g_('F'),GU)),pronto(),d20(),(logtem('usa o Golpe Dirigido'),G("return %s.reacao"%GU)))[-1])(), (True,True))

# Círculo da Mortalidade: "use the highest number possible for each die"; Poupar os Moribundos: "range of 30 feet, and you can cast it as a bonus action"
zera('Sepultura'); poe('Ordem',7,2); G("%s.hp=0;%s.ef.caido={}"%(OR,OR)); conj('Sepultura','curar',alvo='Ordem'); SAB=G("return R5.mod(%s.fi.atr.sab)"%SE); confere('cura máxima em quem está com 0 PV', hp('Ordem'), 8+SAB)
zera('Sepultura'); G("%s.hp=0;%s.estavel=false;%s.ef.caido={};%s.acao=false;G.menu()"%(PA,PA,PA,SE)); poe('Paz',7,6); G("G.menu()"); escolhe('Poupar os Moribundos'); tocaU('Paz'); pronto(); confere('estabiliza a 7,5 m com a ação bônus', (G("return %s.estavel"%PA),U('Sepultura')['bonus']), (True,False))
# Caminho para a Sepultura: "until the end of your next turn"; "The next time you or an ally of yours hits ... vulnerability to all of that attack's damage"
zera('Sepultura'); escolhe('Caminho para a Sepultura'); tocaU('Goblin H'); pronto(); fim('Sepultura'); confere('continua valendo no turno dos outros', ef1('Goblin H','sepultura'), True)
G("%s.fi.resist=['contundente']"%g_('H')); h=hp('Goblin H'); Ga("await G.dano(%s,9,'contundente',%s,{ataque:true})"%(g_('H'),g_('I'))); pronto(); a=h-hp('Goblin H'); h=hp('Goblin H'); Ga("await G.dano(%s,9,'contundente',%s,{ataque:true})"%(g_('H'),VI)); pronto(); confere('golpe de outro inimigo não conta; o do aliado: 9 com resistência (4) e vulnerabilidade (8)', (a,h-hp('Goblin H'),ef1('Goblin H','sepultura')), (4,8,False))
# Olhos da Sepultura
zera('Sepultura'); G("%s.ef.escondido={x:11,z:5,r:1};G.menu()"%ZU); escolhe('Olhos da Sepultura'); pronto(); confere('acha o morto-vivo escondido', (ef1('Zumbi','escondido'),rec(SE,'olhosSep')), (False,SAB-1))

# Exigência da Ordem: "charmed by you until the end of your next turn or until the charmed creature takes any damage. You can also cause any of the charmed creatures to drop what they are holding"
zera('Ordem'); d20(*[2]*20); limpalog(); escolhe('Exigência da Ordem'); pronto(); d20(); confere('enfeitiçado e de mãos vazias', (ef1('Goblin I','enfeiticado'),logtem('Goblin I larga')), (True,True)); fim('Ordem'); confere('dura até o fim do próximo turno', ef1('Goblin I','enfeiticado'), True)
# Voz da Autoridade: "against a creature of your choice that you can see"; "you choose the ally"
zera('Ordem'); poe('Paz',7,3); G("%s.hp=5"%PA); poe('Goblin I',8,3); poe('Goblin J',8,4); ev("window.__alvoR=['Goblin J']"); d20(15); limpalog(); conj('Ordem','curar',alvo='Paz'); d20(); confere('o aliado curado ataca quem ela escolheu, com a reação', (logtem('Voz da Autoridade'),hp('Goblin J')<200,hp('Goblin I'),G("return %s.reacao"%PA)), (True,True,200,False))

# Elo Encorajador: "a number of willing creatures ... equal to your proficiency bonus ... for 10 minutes"; 1d4 uma vez por turno, só com outro ligado a até 9 m
zera('Paz'); ev("window.__variosR=[['Paz','Ordem','Crepúsculo']]"); escolhe('Elo Encorajador'); pronto(); confere('liga 3 (proficiência) por 10 minutos', ([ef1(n,'elo') for n in ('Paz','Ordem','Crepúsculo','Sepultura')],dura('Paz','elo')), ([True,True,True,False],100))
ev("(function(){if(!R5.__d)R5.__d=R5.d;R5.d=function(f){return f===4?4:R5.__d(f)}})()"); BO=G("return %s.fi.salvBonus.con"%PA); limpalog(); d20(14-BO-3,14-BO-3); r1=Ga("return await G.salvaguarda(%s,'con',14)"%PA); r2=Ga("return await G.salvaguarda(%s,'con',14)"%PA); d20(); confere('salvaguarda que falharia por 3: o d4 salva uma vez por turno', (r1,r2,logtem('soma o Elo Encorajador à salvaguarda')), (True,False,True))
G("%s.x=%s.px=0;%s.z=%s.pz=9;%s.x=%s.px=13;%s.z=%s.pz=0;%s.eloEm=null"%(OR,OR,OR,OR,CR,CR,CR,CR,PA)); d20(14-BO-3); r3=Ga("return await G.salvaguarda(%s,'con',14)"%PA); d20(); confere('longe dos outros, não', r3, False); ev("R5.d=R5.__d")
# Bálsamo da Paz: "move up to your speed, without provoking opportunity attacks"; "2d6 + your Wisdom modifier", uma vez por criatura
zera('Paz'); poe('Goblin J',8,3); poe('Guerra',6,7); poe('Forja',10,8); G("%s.hp=5;%s.hp=5;G.menu()"%(GU,FO)); escolhe('Bálsamo da Paz'); pronto(); confere('o dobro para andar', U('Paz')['mov'], 12); limpalog(); Ga("await G.andar(%s,G.caminhosDe(%s)['6,6'])"%(PA,PA)); pronto(); g1=hp('Guerra'); confere('passou por um: cura uma vez, sem ataque de oportunidade', (g1>5,hp('Forja'),logtem('oportunidade')), (True,5,False)); fim('Paz'); confere('acaba no fim do turno', ef1('Paz','balsamoPaz'), False)

# Santuário do Crepúsculo: "Whenever a creature (including you) ends its turn in the sphere": PV temporários ou o fim do medo; 1 minuto; acaba se ela fica incapacitada
zera('Crepúsculo'); escolhe('Santuário do Crepúsculo'); pronto(); confere('nada na hora; dura 1 minuto', (G("return %s.pvt"%CR),dura('Crepúsculo','crepusculo')), (0,10)); fim('Crepúsculo'); confere('no fim do turno dela, 1d6+5', 6<=G("return %s.pvt"%CR)<=11, True)
G("G.poeEf(%s,'amedrontado',{fonte:%s},true)"%(PA,g_('J'))); vez('Paz'); fim('Paz'); confere('o aliado com medo se livra dele', ef1('Paz','amedrontado'), False); poe('Vida',0,9); vez('Vida'); fim('Vida'); confere('a mais de 9 m, nada', G("return %s.pvt"%VI), 0); G("G.poeEf(%s,'atordoado',{})"%CR); confere('incapacitada: acaba', ef1('Crepúsculo','crepusculo'), False)
# Olhos da Noite: "darkvision out to a range of 300 feet"; repartir com quem ela vê a até 3 m
zera('Crepúsculo'); confere('visão no escuro de 90 m', G("return G.dvDe(%s)"%CR), 300); escolhe('Olhos da Noite'); pronto(); confere('repartida', G("return [G.dvDe(%s),%s.rec.olhosNoite]"%(PA,CR)), [300,0])

# Abjuração Arcana: "one celestial, elemental, fey, or fiend"; ND 1/2 ou menos no 5º nível: "banished for 1 minute"
zera('Arcano'); G("%s.fi.elemental=1;%s.fi.nd=2;%s.fi.fada=1;%s.fi.nd=2;G.menu()"%(g_('L'),g_('L'),g_('K'),g_('K'))); d20(2,2); escolhe('Abjuração Arcana'); tocaU('Goblin L'); pronto(); d20(); confere('só a criatura escolhida', (ef1('Goblin L','expulso'),ef1('Goblin K','expulso')), (True,False))
zera('Arcano'); G("%s.fi.nd=.25;G.menu()"%g_('L')); d20(2); escolhe('Abjuração Arcana'); tocaU('Goblin L'); pronto(); d20(); confere('ND 1/4: banido por 1 minuto', dura('Goblin L','banido'), 10); G("delete %s.ef.banido;delete %s.fi.elemental;delete %s.fi.fada"%(g_('L'),g_('L'),g_('K')))
# Conhecimento das Eras: "For 10 minutes, you have proficiency with the chosen skill"
zera('Saber'); a0=G("return G.perDe(%s,'atletismo')"%SA); opcao('atletismo'); escolhe('Conhecimento das Eras'); pronto(); confere('+3 em Atletismo por 10 minutos', (G("return G.perDe(%s,'atletismo')"%SA)-a0,dura('Saber','eras')), (3,100))
