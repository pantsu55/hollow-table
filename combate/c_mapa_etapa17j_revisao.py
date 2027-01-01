# Revisão das invocações (01/01/2027): o que a primeira versão deixou passar, com a frase do livro de cada regra
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(2,5),'Guerreiro':(1,9),'Goblin A':(12,1),'Goblin B':(12,10),'Goblin C':(13,6)}
def E(): return "%s.conc.invocado"%u_('Maga')
def invoca(mg,forma,x=5,z=5,circ=None): volta(P); vez('Maga'); G("window.__opcaoR=[%s]"%json.dumps(forma)); conj('Maga',mg,None,[x,z],circ); G("window.__c=%s"%E())
def fimC(): G("var u=%s;if(u.conc)G.fimConc(u,null)"%u_('Maga'))
def turnoE(): ev("(async function(){var G=__G.forca(function(g){return g});await G.inicioDeTurno(window.__c)})()"); espera(1200); pronto()
def golpeia(n): h=hp(n); Ga("await G.atacar(window.__c,%s,window.__c.fi.armas[0])"%u_(n)); return h-hp(n)
def onde(q='window.__c'): return G("var c=%s;return [c.x,c.z]"%q)
def anda(x,z,q='window.__c'): Ga("var c=%s,k=G.caminhosDe(c)['%d,%d'];if(k)await G.andar(c,k)"%(q,x,z)); pronto(); return onde(q)
def custoE(x,z): return G("var k=G.caminhosDe(window.__c)['%d,%d'];return k?k.custo:null"%(x,z))
def criatura(k,x,z):
    """põe uma criatura do lado dos monstros e devolve como chegar nela"""
    ev("__G.poeCriatura(%s,%d,%d,'b')"%(json.dumps(k),x,z)); return 'G.U[%d]'%(G("return G.U.length")-1)
def longe(q): G("var c=%s;c.x=c.px=13;c.z=c.pz=11;c.hp=0;c.morto=true;c.fora=true;c.spr.visible=false;c.sh.visible=false;G.checaVisao()"%q)
def reg(t): espera(80); return sum(t in l for l in ev('window.__LOG'))
cd=G("return G.cjDe(%s,'invocar-fada').cd"%u_('Maga'))
# ---------------- "The spirit can move through other creatures and objects as if they were difficult terrain" ----------------
# antes: o caminho existia, mas o fantasma parava na frente do inimigo
invoca('invocar-morto-vivo','fantasma'); poe('Goblin A',6,5); poe('Goblin B',6,4); poe('Goblin C',6,6); turnoE(); d20(1,1,1)
confere('fila de goblins: a casa de trás custa 3 (2 pela casa do goblin), e ninguém para nele', (custoE(7,5),custoE(6,5)), (3,None))
confere('e ele anda mesmo até lá', (anda(7,5),G("return window.__c.mov")), ([7,5],5))
invoca('invocar-morto-vivo','fantasma',5,2); turnoE(); confere('atravessa a árvore (6,2): 3 casas até o outro lado, sem parar nela', (custoE(7,2),custoE(6,2),anda(7,2)), (3,None,[7,2]))
invoca('invocar-morto-vivo','fantasma',5,9); turnoE(); confere('e a fila de barris', (custoE(7,9),custoE(6,9),anda(7,9)), (3,None,[7,9]))
invoca('invocar-morto-vivo','putrido',5,9); turnoE(); confere('o pútrido não atravessa: dá a volta pelos barris, 6 casas', custoE(7,9), 6)
# quem não sabe que há alguém na casa ainda esbarra
invoca('invocar-morto-vivo','fantasma'); poe('Goblin A',6,5); G("%s.ef.escondido={cd:10,x:6,z:5,r:0}"%u_('Goblin A')); turnoE(); G("%s.ef.escondido={cd:10,x:6,z:5,r:0}"%u_('Goblin A'))
confere('inimigo escondido na casa: esbarra, para e o revela, como todo mundo', (anda(7,5)[0]<7,ef1('Goblin A','escondido')), (True,False))
# "If it ends its turn inside an object, it is shunted to the nearest unoccupied space and takes 1d10 force damage for every 5 feet traveled": só acontece se uma reação o segurar lá dentro
invoca('invocar-morto-vivo','fantasma',5,2); turnoE(); cr=criatura('cr_giant_crab',5,1); G("window.__c.mov=8;%s.reacao=true"%cr); d20(18,1); limpalog()
confere('o caranguejo agarra o fantasma dentro da árvore: o deslocamento vai a 0 e ele para ali', (anda(8,2),G("return !!window.__c.ef.agarrado"),reg('o deslocamento agora é 0')), ([6,2],True,1))
h=G("return window.__c.hp"); faces(7); Ga("await G.fimDeTurno(window.__c)"); pronto(); semfaces()
confere('no fim do turno, sai para a casa livre mais perto e sofre 1d10 de energia', (G("return G.M[window.__c.x][window.__c.z].tree||0"),max(abs(onde()[0]-6),abs(onde()[1]-2)),h-G("return window.__c.hp")), (0,1,7)); longe(cr)
invoca('invocar-morto-vivo','fantasma',5,8); poe('Goblin A',6,7); G("%s.reacao=false"%u_('Goblin A')); turnoE(); cr=criatura('cr_giant_crab',5,6); G("var c=window.__c;c.x=c.px=5;c.z=c.pz=7;c.mov=8;%s.reacao=true;%s.reacao=false"%(cr,u_('Goblin A'))); d20(18,1)
a=anda(8,7); h=G("return window.__c.hp"); Ga("await G.fimDeTurno(window.__c)"); pronto()
confere('parado no espaço de uma criatura: sai para o lado, sem dano', (a,onde()!=[6,7],h-G("return window.__c.hp")), ([6,7],True,0)); longe(cr)
# ---------------- a reação que agarra ou atrasa segura quem anda (coisa antiga) ----------------
volta(P); vez('Goblin A'); cr=criatura('cr_giant_crab',6,6); G("var c=%s;c.team='a';c.reacao=true"%cr); poe('Goblin A',6,5); G("%s.mov=6"%u_('Goblin A')); d20(18); limpalog()
confere('agarrado no ataque de oportunidade: não sai do lugar (antes, saía e se soltava)', (anda(6,1,u_('Goblin A')),ef1('Goblin A','agarrado')), ([6,5],True)); longe(cr)
volta(P); poe('Goblin A',2,8); G("var z=%s;z.fi=Object.assign({},z.fi,{talentos:(z.fi.talentos||[]).concat(['retalhador'])});z.reacao=true;z.ef={}"%u_('Guerreiro')); vez('Goblin A'); G("%s.mov=6"%u_('Goblin A')); d20(19,1); faces(1,1)
confere('Retalhador na oportunidade: 3 m a menos, então anda 4 casas, e não 6', (custo('Goblin A',8,7),anda(8,7,u_('Goblin A')),G("return %s.fi.armas[0].tipo"%u_('Guerreiro'))), (6,[6,7],'cortante')); semfaces(); d20()
# ---------------- "its speed reduced": todos os deslocamentos, também o de voo e o de nado ----------------
invoca('invocar-cria-sombras','desespero'); cr=criatura('cr_raven',6,4); a=G("return G.deslocPes(%s)"%cr); Ga("await G.aurasEspiritos(%s)"%cr); confere('Peso da Tristeza no corvo: voo de 15 m cai para 9 m', (a,G("return G.deslocPes(%s)"%cr)), (50,30))
G("var c=%s;c.ef={voo:c.ef.voo,lento:{}}"%cr); confere('Raio de Gelo também: 12 m', G("return G.deslocPes(%s)"%cr), 40); G("var c=%s;c.ef={voo:c.ef.voo,passos:{}}"%cr); confere('e Passos Longos: 18 m', G("return G.deslocPes(%s)"%cr), 60); longe(cr)
# ---------------- o que é magia e o que é arma ----------------
# "Grave Bolt: Ranged Spell Attack"; Muralha de Água: "any ranged weapon attack [...] has disadvantage"; Vento Protetor: "ranged weapon attacks"
invoca('invocar-morto-vivo','esqueleto',4,5); poe('Goblin A',9,5); arq=criatura('cr_skeleton',9,6); G("var g=%s;g.fi=Object.assign({},g.fi,{conjurador:{atr:'int',cd:15,ataque:7}});g.slots={3:3};g.slotsMax={3:3};g.giroArea=1"%u_('Guerreiro')); conj('Guerreiro','muralha-agua',None,[7,5])
MO="return G.vantagemDe(%s,%s,%s.fi.armas.filter(function(a){return a.distancia})[0],true).mo"
confere('Raio do Túmulo atravessa a Muralha de Água sem desvantagem; a flecha do esqueleto inimigo, não', (G(MO%('window.__c',u_('Goblin A'),'window.__c')),any('gua' in t for t in G(MO%(arq,'window.__c',arq)))), ([],True))
G("G.fimConc(%s,null)"%u_('Guerreiro')); G("%s.ef.ventoProt={fonte:%s};window.__c.ef.ventoProt={fonte:window.__c}"%(u_('Goblin A'),u_('Goblin A')))
confere('com o Vento Protetor, a mesma coisa', (G(MO%('window.__c',u_('Goblin A'),'window.__c')),len(G(MO%(arq,'window.__c',arq)))), ([],1)); longe(arq)
# nada no texto diz que os golpes dos espíritos são mágicos ("Melee Weapon Attack"); o raio é magia
confere('a Espada Curta, as garras e o toque não são mágicos; o raio é', [G("window.__opcaoR=[];return 0") or (invoca(m,f),G("return G.armaEhMagica(window.__c,window.__c.fi.armas[0])"))[1] for m,f in (('invocar-fada','alegre'),('invocar-morto-vivo','fantasma'),('invocar-morto-vivo','putrido'),('invocar-cria-sombras','furia'),('invocar-morto-vivo','esqueleto'))], [False,False,False,False,True])
cr=criatura('cr_imp',6,5); invoca('invocar-fada','furioso'); G("var c=%s;c.x=c.px=6;c.z=c.pz=5;c.hp=c.hpMax=200;G.checaVisao()"%cr); d20(19); faces(4,5); h=G("return %s.hp"%cr); Ga("await G.atacar(window.__c,%s,window.__c.fi.armas[0])"%cr)
confere('contra quem resiste a dano não mágico: 4+6 perfurante cai para 5, e os 5 de energia passam', h-G("return %s.hp"%cr), 10); semfaces(); longe(cr)
# ---------------- duas fontes da mesma condição: "each instance of the condition has its own duration" (Livro do Jogador, p. 290) ----------------
invoca('invocar-morto-vivo','fantasma'); poe('Goblin A',6,5); G("G.poeEf(%s,'amedrontado',{fonte:%s,dur:{n:10,u:%s,quando:'inicio'}},true)"%(u_('Goblin A'),u_('Guerreiro'),u_('Guerreiro'))); turnoE(); d20(15,1); faces(1); golpeia('Goblin A')
confere('o Toque Mortal (1 turno) não encurta um medo de 1 minuto', G("var e=%s.ef.amedrontado;return [e.fonte===%s,e.dur.n]"%(u_('Goblin A'),u_('Guerreiro'))), [True,10])
invoca('invocar-morto-vivo','putrido'); poe('Goblin A',6,5); G("var g=%s,z=%s;z.conc={magia:'imobilizar',efeito:'paralisado',alvos:[g],rodadas:10};G.poeEf(g,'paralisado',{fonte:z,conc:true},true);G.poeEf(g,'envenenado',{fonte:z,dur:{n:10,u:z}},true)"%(u_('Goblin A'),u_('Guerreiro'))); turnoE(); d20(15,1); faces(1,1); golpeia('Goblin A')
confere('nem a Garra Podre troca a paralisia do Imobilizar Pessoa', G("return !!%s.ef.paralisado.conc"%u_('Goblin A')), True); d20(1); Ga("await G.aurasEspiritos(%s)"%u_('Goblin A')); confere('nem a Aura Pútrida, um veneno de 1 minuto', G("return %s.ef.envenenado.dur.n"%u_('Goblin A')), 10)
semfaces(); d20(); G("var z=%s;if(z.conc)G.fimConc(z,null)"%u_('Guerreiro'))
# ---------------- o que o espírito deixou continua depois que ele some, e conta na vez dele ----------------
VM="G.vezDeMorto(window.__c)"
invoca('invocar-cria-sombras','furia'); poe('Goblin A',7,5); turnoE(); d20(1,1,1,1); Ga("await G.gritoPavoroso(window.__c)"); pronto(); d20(); fimC(); a=ef1('Goblin A','amedrontado'); G("for(var i=0;i<9;i++)%s"%VM); m=ef1('Goblin A','amedrontado'); G(VM)
confere('o medo do Grito dura 1 minuto: dez vezes a vez dele, e não onze', (a,m,ef1('Goblin A','amedrontado')), (True,True,False))
confere('sem o espírito à vista, o medo não atrapalha', (G("%s.ef.amedrontado={fonte:window.__c};return 0"%u_('Goblin A')),G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false).neg.length"%(u_('Goblin A'),u_('Guerreiro'),u_('Goblin A')))), (0,0))
def treva(): return sorted(G("return G.magico().filter(function(a){return a.tipo==='treva'}).map(function(a){return [a.x,a.z]})"))
# "magical darkness, which lasts until the end of its next turn": cada uma com o seu prazo, mesmo que a fada tenha sumido
invoca('invocar-fada','trapaceiro'); turnoE(); G("G.trevaDaFada(window.__c,8,5)"); Ga("await G.fimDeTurno(window.__c)"); turnoE(); G("G.trevaDaFada(window.__c,4,8)"); a=treva(); Ga("await G.fimDeTurno(window.__c)"); m=treva(); fimC(); c=treva(); G(VM)
confere('dois Passos seguidos, duas escuridões; a primeira acaba no fim deste turno, a outra no do próximo', (a,m,c,treva()), ([[4,8],[8,5]],[[4,8]],[[4,8]],[]))
# Radiância da Aurora: "any magical darkness within 30 feet of you is dispelled"; Luz do Dia: "darkness created by a spell of 3rd level or lower"
invoca('invocar-fada','trapaceiro'); turnoE(); G("G.trevaDaFada(window.__c,6,5)"); G("G.dissipaTreva(5,5,60,3,'teste')"); a=treva(); G("G.dissipaTreva(5,5,30,0,'teste')"); confere('a Luz do Dia não desfaz a escuridão da fada, e a Radiância da Aurora desfaz', (a,treva()), ([[6,5]],[])); fimC()
# "until the start of your next turn": vale também se quem causou morreu antes dele
volta(P); G("%s.ef.esmagado={fonte:window.__c,ate:{u:window.__c,quando:'inicio'}}"%u_('Goblin A')); G(VM); confere('efeito "até o próximo turno" de quem já morreu acaba na vez dele', ef1('Goblin A','esmagado'), False)
# ---------------- Furtividade Sombria: "While in dim light or darkness, the spirit takes the Hide action" ----------------
invoca('invocar-cria-sombras','medo'); poe('Goblin A',9,5); turnoE(); G("G.nuvens().push({x:5,z:5,raio:5,fim:999,treva:1,dono:null});G.checaVisao();G.menu()"); confere('de dia, dentro da escuridão mágica, vale', (item('Furtividade Sombria') or [False])[0], True); G("G.nuvens().length=0;G.checaVisao()")
ev("__G.luz('penumbra')"); G("G.menu()"); it=item('Furtividade Sombria'); confere('na penumbra, à vista do goblin: apagado, com o motivo, e a ação bônus não se perde', (it[0],'Goblin A' in it[2] and 'vista' in it[2],G("return window.__c.bonus")), (False,True,True)); ev("__G.luz('dia')"); fimC()
# ---------------- o menu não entrega quem está escondido; o grito o alcança do mesmo jeito ----------------
invoca('invocar-cria-sombras','furia'); poe('Goblin A',8,5); poe('Goblin B',8,7); turnoE(); G("%s.ef.escondido={cd:30,x:8,z:7,r:0};G.menu()"%u_('Goblin B')); a=item('Grito Pavoroso')[1]; m=sum(1 for n in ('Goblin A','Maga','Guerreiro') if G("return R5.dist(window.__c.x,window.__c.z,%s.x,%s.z)*5<=30"%(u_(n),u_(n))))
d20(1,1,1,1); Ga("await G.gritoPavoroso(window.__c)"); pronto(); d20(); confere('a conta do Grito só tem quem se vê, e o escondido também é pego', (a.startswith('%d a até'%m),ef1('Goblin B','amedrontado')), (True,True)); fimC()
# ---------------- "an unoccupied space that you can see within range" ----------------
def casas(): return G("return G.casasLugar(%s,G.mgDe(%s,'invocar-fada'))"%(u_('Maga'),u_('Maga')))
volta(P); vez('Maga'); a=len(casas())>50; G("%s.ef.cego={};G.menu()"%u_('Maga')); confere('cega, não vê casa nenhuma: a magia fica apagada', (a,casas(),item('Invocar Fada')[0]), (True,[],False)); G("delete %s.ef.cego"%u_('Maga'))
ev("__G.luz('noite')"); poe('Maga',0,5); c=casas(); confere('à noite, só até onde enxerga (visão no escuro de 18 m)', ('12,5' in c,'13,5' in c), (True,False)); ev("__G.luz('dia')"); confere('de dia, até lá', '13,5' in casas(), True)
G("G.nuvens().push({x:8,z:5,raio:10,fim:999,nevoa:1,dono:null});G.checaVisao()"); c=casas(); confere('nem dentro da névoa nem atrás dela', ('4,5' in c,'8,5' in c,'12,5' in c), (True,False,False)); G("G.nuvens().length=0;G.checaVisao()")
confere('as outras magias num lugar "that you can see" também', G("return ['invocar-fera','espirito-curativo','redemoinho-poeira','garra-terrena','criar-fogueira','moldar-terra','convocar-relampago','imagem-maior'].filter(function(k){return !G.mgDe(%s,k).veja})"%u_('Maga')), [])
# ---------------- Expulsar: "Each undead that can see or hear you within 30 feet of you" ----------------
invoca('invocar-morto-vivo','fantasma'); poe('Guerreiro',4,6); d20(1); ev("window.__t='';null"); G("window.__mv=function(o){return !!o.fi.mortoVivo}")
confere('o menu avisa que o aliado também é pego', G("return G.aliadosExpulsar(%s,window.__mv)"%u_('Guerreiro')), ' Do seu lado, pega também Fantasma de Maga.')
Ga("await G.expulsaTipos(%s,'Expulsar Mortos-Vivos',window.__mv,{destroi:.5})"%u_('Guerreiro')); pronto()
confere('o fantasma aliado que falha foge; sem ND ("Challenge —"), não é destruído', G("return [!!window.__c.ef.expulso,!!window.__c.morto]"), [True,False]); d20(); fimC()
confere('exaustão: imune ("exhaustion, frightened, paralyzed, poisoned")', (invoca('invocar-morto-vivo','esqueleto'),G("G.poeEf(window.__c,'exaustao',{nv:1});return !!window.__c.ef.exaustao"))[1], False)
# ---------------- a ficha completa e o menu dizem o que ele faz ----------------
def ficha(): G("G.abreFicha(window.__c)"); espera(150); t=ev("document.querySelector('#fichaC').innerText"); G("G.fechaFicha()"); return t
t=ficha(); confere('ficha do esquelético: raio de magia e imunidades', all(s in t for s in ('Raio do Túmulo','Imune às condições','exaustão')), True)
turnoE(); G("G.menu()"); confere('"range 150 ft." não tem alcance longo: 45 m, sem "com desvantagem"', ('à distância · 45 m\n' in t.replace(' \n','\n'),item('Raio do Túmulo')[2].endswith('alcance 45 m.')), (True,True))
invoca('invocar-morto-vivo','putrido'); t=ficha(); confere('do pútrido: a aura e a garra, com a CD da Maga', all(s in t for s in ('Aura Pútrida','menos Maga','(CD %d)'%cd,'Garra Podre')), True)
invoca('invocar-fada','alegre'); poe('Goblin A',6,5); turnoE(); t=ficha(); confere('da fada: o Passo e os dois danos da espada', all(s in t for s in ('Passo Feérico (ação bônus)','1d6+6 perfurante + 1d6 energia')), True)
confere('o menu e a chance de acerto também mostram os dois', (item('Espada Curta')[1],'1d6+6 + 1d6 energia' in G("return G.chanceTxt(window.__c,%s,window.__c.fi.armas[0])"%u_('Goblin A'))), ('+%d · 1d6+6 + 1d6 energia'%G("return window.__c.fi.armas[0].ataque"),True))
# ---------------- "on the next attack roll": gasta-se também quando o golpe vai numa imagem espelhada (coisa antiga) ----------------
volta(P); poe('Goblin A',3,5); G("%s.ef.espelho={fonte:%s,n:3};%s.ef.guia={fonte:%s};%s.ef.zombado={}"%(u_('Maga'),u_('Maga'),u_('Maga'),u_('Goblin B'),u_('Goblin A'))); d20([2,3]); ev("(function(){R5._d=R5._d||R5.d;R5.d=function(n){if(n===20&&window.__imag!=null){var v=window.__imag;window.__imag=null;return v}return R5._d(n)}})();window.__imag=20;null")
def golpeG(): return Ga("r=await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin A'),u_('Maga'),u_('Goblin A')))
r=golpeG(); confere('a Zombaria Viciosa ("next attack roll it makes") valeu para o golpe que foi na imagem; o Raio Guia ("made against this target") espera o alvo de verdade', (r.get('imagem'),ef1('Goblin A','zombado'),ef1('Maga','guia')), (True,False,True))
d20([2,3]); ev("window.__imag=1;null"); r=golpeG(); confere('e se gasta no primeiro golpe que vai nela', (r.get('imagem'),ef1('Maga','guia')), (None,False)); d20()
# ---------------- "Proficiency Bonus equals your bonus": as quatro invocações, pelo mesmo bloco ----------------
def provas(m,f): invoca(m,f); return G("var c=window.__c,w=c.fi.armas[0];return [c.fi.prof,w.ataque]")
atq=G("return G.cjDe(%s,'invocar-fada')"%u_('Maga'))['ataque']; prof=G("return %s.fi.prof"%u_('Maga'))
G("var g=%s;g.fi=Object.assign({},g.fi,{magias:g.fi.magias.concat(['invocar-fera'])})"%u_('Maga'))
confere('proficiência e ataque são os da Maga, também na Fera', [provas(m,f) for m,f in (('invocar-fera','terra'),('invocar-fada','furioso'),('invocar-morto-vivo','putrido'),('invocar-cria-sombras','medo'))], [[prof,atq]]*4); fimC()
# ---------------- voltar e refazer a jogada com a escuridão da fada no mapa ----------------
invoca('invocar-fada','trapaceiro'); turnoE(); G("G.menu()"); escolhe('Passo Feérico'); toca(7,5); espera(900); pronto(); toca(8,5); espera(500); pronto(); G("G.menu()"); a=treva()
G("return G.voltaJogada(-1)"); m=(treva(),onde(),G("return window.__c.bonus")); G("return G.voltaJogada(1)"); c=(treva(),onde(),G("return window.__c.bonus"))
confere('voltar tira a escuridão e devolve a fada e a ação bônus; refazer repõe', (a,m,c), ([[8,5]],([],[5,5],True),([[8,5]],[7,5],False)))
Ga("await G.fimDeTurno(window.__c)"); a=treva(); turnoE(); Ga("await G.fimDeTurno(window.__c)"); confere('e o prazo dela continua certo depois de refazer', (a,treva()), ([[8,5]],[])); fimC()
# ---------------- "a number of attacks equal to half this spell's level": o raio também, com o espaço de 4º ----------------
invoca('invocar-morto-vivo','esqueleto',4,5,circ=4); poe('Goblin A',9,5); turnoE(); G("G.menu()"); d20(15,15); faces(1,1,1,1); h=hp('Goblin A'); escolhe('Raio do Túmulo'); tocaU('Goblin A'); pronto(); espera(400); a=h-hp('Goblin A'); tocaU('Goblin A'); pronto(); espera(400)
confere('esquelético no 4º círculo: dois raios de 1+1+7 na mesma ação, e acabou', (a,h-hp('Goblin A'),G("return G.podeAtacar(window.__c)")), (9,18,False)); semfaces(); d20(); fimC()
# ---------------- efeitos visuais: tocam uma vez e somem ----------------
# o Passo Feérico deixava dois círculos de runas no mapa para sempre; Convocar Relâmpago (54 nuvens em cima do campo), Duelo Compelido, Repreensão Infernal e a chama que acende a teia, a mesma coisa
def sobram(ms=4500): espera(ms); return G("return G.fxVivos().length")
invoca('invocar-fada','furioso'); turnoE(); a=sobram(); Ga("await G.passoDaFada(window.__c,8,5)"); pronto(); m=G("return G.fxVivos().length"); confere('o Passo Feérico toca as runas nas duas pontas, e elas somem', (a,m>=1,sobram()), (0,True,0)); fimC()
G("Object.keys(window.FX).forEach(function(k){G.fx(k,G.noChao(5,5))})"); m=G("return G.fxVivos().length"); confere('qualquer efeito da folha toca uma vez só, se ninguém pedir para repetir', (m>=25,sobram()), (True,0))
