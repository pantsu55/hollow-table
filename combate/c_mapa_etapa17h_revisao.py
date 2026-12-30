# Revisão da etapa 17b, 2ª parte das magias (30/12/2026): Revivificar, Piscar, Forma Gasosa e Inimigos por Todos os Lados conferidos com os livros de 2014
exec(open('/tmp/vila/c_etapa9_base.py').read())
MA,CL,GU,GA,GB,GC=[u_(n) for n in ('Maga','Clérigo','Guerreiro','Goblin A','Goblin B','Goblin C')]
POSTOS={'Maga':(3,5),'Clérigo':(2,3),'Guerreiro':(2,4),'Goblin A':(8,5),'Goblin B':(9,5),'Goblin C':(12,8)}
def palco(**mais):
    p=dict(POSTOS); p.update(dict((k.replace('_',' '),v) for k,v in mais.items())); volta(p)
    G("G.U.forEach(function(u){u.engolido=null;u.engolidoPor=null;u.dentroDe=null;u.morreu=null;u.virou=null;u.reagindo=0})")
def dn(*v):
    """os próximos dados soltos (R5.d), na ordem: é com ele que o jogo sorteia um alvo"""
    ev("(function(){window.__dn=%s;if(!R5._d){R5._d=R5.d;R5.d=function(n){return window.__dn&&__dn.length?__dn.shift():R5._d(n)}}})()"%json.dumps(list(v)))
def nomesDe(js): return sorted(G("return (%s).map(function(o){return o.name})"%js))
def pos(n): return (U(n)['x'],U(n)['z'])
def mata(n): G("var g=%s;g.hp=0;G.morre(g)"%u_(n)); espera(60)
def fimTurno(n,d=None):
    if d is not None: d20(d)
    Ga("await G.fimDeTurno(%s)"%u_(n))
def menuDe(n): return G("G.menu();return G.paginaPrincipal(%s).L.map(function(i){return i.rot})"%u_(n)) if G("return !!G.paginaPrincipal") else ev('__G.menu()')
confere('elenco', sorted(N), ['Clérigo','Goblin A','Goblin B','Goblin C','Guerreiro','Maga'])

# ================================================================ Revivificar
# "You touch a creature that has died within the last minute. That creature returns to life with 1 hit point."
palco(); vez('Clérigo'); mata('Guerreiro'); G("G.menu()")
ev("__G.semConfirma(false)")
escolhe('Revivificar','3º círculo')
confere('Revivificar: escolhe o corpo no mapa, como as outras magias de toque', (G("var m=G.modo();return [m.tipo,m.alvos.map(function(o){return o.name})]"), ev("document.querySelector('#pede .ms').textContent")), (['magia',['Guerreiro']],'Toque no corpo de quem volta à vida.'))
confere('a prévia diz o que acontece', G("return [G.valido({t:[2,4]}),G.previa({t:[2,4]}),G.valido({t:[3,4]})]"), [True,'volta à vida com 1 PV, caído',False])
sl=G("return %s.slots[3]"%CL)
toca(2,4); pronto()
confere('volta com 1 PV, caído, e gasta um espaço de 3º círculo', G("var g=%s;return [g.morto,g.hp,!!g.ef.caido,%s.slots[3]]"%(GU,CL)), [False,1,True,sl-1])
confere('o diamante de 300 po se consome', logtem('o diamante de 300 po se consome'), True)
ev("__G.semConfirma(true)")
# com alguém em cima do corpo: o toque na casa acha o corpo, e ele levanta na casa livre mais perto
palco(); vez('Clérigo'); mata('Guerreiro'); poe('Goblin A',2,4); G("G.menu()"); ev("__G.semConfirma(false)")
escolhe('Revivificar','3º círculo'); confere('o toque na casa dividida pega o corpo, não o goblin', G("return [G.valido({t:[2,4]}),G.quemToca({t:[2,4]}).name,G.quemToca({u:%s,t:[2,4]}).name]"%GA), [True,'Guerreiro','Guerreiro'])
toca(2,4); pronto(); ev("__G.semConfirma(true)")
confere('levanta numa casa livre ao lado', (hp('Guerreiro'), max(abs(pos('Guerreiro')[0]-2),abs(pos('Guerreiro')[1]-4)), pos('Goblin A')), (1,1,(2,4)))
# toque: a 3 m não alcança; "within the last minute" = 10 rodadas, até a mesma altura da rodada
palco(Clérigo=(4,4)); vez('Clérigo'); mata('Guerreiro')
VAL="G.alvosValidos(%s,{tipo:'magia',id:'revivificar'})"%CL
confere('a 3 m do corpo, o toque não alcança', (nomesDe(VAL), G("return G.motivoMagia(%s,R5.MAGIAS.revivificar)"%CL)), ([], 'Ninguém que morreu há até 1 minuto ao alcance (toque).'))
poe('Clérigo',3,4)
G("%s.morreu-=10"%GU); confere('no fim do minuto ainda dá', nomesDe(VAL), ['Guerreiro'])
G("%s.morreu-=.002"%GU); confere('passou um instante, não dá mais', nomesDe(VAL), [])
# Magia Distante: "When you cast a spell that has a range of touch, you can spend 1 sorcery point to make the range of the spell 30 feet"
palco(Clérigo=(7,4)); vez('Clérigo'); mata('Guerreiro'); G("var c=%s;c.rec.feiticaria=5;c.ef.meta='distante'"%CL)
confere('Magia Distante: 9 m, com linha até o corpo', (G("return G.mgDe(%s,'revivificar').alcance"%CL), nomesDe(VAL)), (30,['Guerreiro']))
G("%s.x=%s.px=9;G.checaVisao()"%(CL,CL)); confere('a 10,5 m, não', nomesDe(VAL), [])
# o familiar: "when you cast a spell with a range of touch, your familiar can deliver the spell as if it had cast the spell [...] it must use its reaction"
palco(); G("G.poeFamiliar(%s,'cr_owl')"%CL); vez('Clérigo'); poe('Clérigo',8,1); mata('Guerreiro')
G("var f=G.familiarDe(%s);f.x=f.px=3;f.z=f.pz=4;f.py=G.H(3,4);f.reacao=true;G.checaVisao()"%CL)
confere('pelo familiar ao lado do corpo', nomesDe(VAL), ['Guerreiro'])
conj('Clérigo','revivificar','Guerreiro'); confere('ele entrega o toque e gasta a reação', (hp('Guerreiro'), G("return G.familiarDe(%s).reacao"%CL), logtem('entrega o toque de Revivificar')), (1,False,True))
G("G.tiraFamiliar(%s)"%CL)
# "being raised from the dead reduces a creature's exhaustion level by 1" (Livro do Jogador, exaustão)
palco(); vez('Clérigo'); G("G.poeEf(%s,'exaustao',{nv:3},true)"%GU); mata('Guerreiro'); conj('Clérigo','revivificar','Guerreiro')
confere('voltar dos mortos tira 1 nível de exaustão', G("return %s.ef.exaustao.nv"%GU), 2)
palco(); vez('Clérigo'); G("G.poeEf(%s,'exaustao',{nv:4},true)"%GU); mx=G("return %s.fi.pv"%GU); mata('Guerreiro'); conj('Clérigo','revivificar','Guerreiro')
confere('do 4º para o 3º nível, os PV máximos voltam ao normal', G("return [%s.ef.exaustao.nv,%s.hpMax]"%(GU,GU)), [3,mx])
# Guerreiro dos Deuses (Fanático): "the caster doesn't need material components to cast the spell on you"
palco(); vez('Clérigo'); G("var g=%s;g.fi=Object.assign({},g.fi,{furiaDivina:{dano:'1d6+2',tipo:'radiante'}})"%GU); mata('Guerreiro'); limpalog(); conj('Clérigo','revivificar','Guerreiro')
confere('no Fanático, sem gastar o diamante', (logtem('sem precisar do diamante'), logtem('se consome')), (True,False))
G("var g=%s;g.fi=Object.assign({},g.fi);delete g.fi.furiaDivina"%GU)

# Magia Gêmea: "When you cast a spell that targets only one creature and doesn't have a range of self": serve
palco(Maga=(3,4)); vez('Clérigo'); mata('Guerreiro'); mata('Maga'); G("var c=%s;c.rec.feiticaria=5;c.ef.meta='gemea'"%CL); conj('Clérigo','revivificar','Guerreiro',circ=3)
confere('Magia Gêmea: os dois corpos ao alcance do toque', (hp('Guerreiro'),hp('Maga'),G("return %s.rec.feiticaria"%CL)), (1,1,2)); G("delete %s.rec.feiticaria"%CL)

# ================================================================ Piscar
# "Roll a d20 at the end of each of your turns for the duration of the spell. On a roll of 11 or higher, you vanish [...] in the Ethereal Plane"
def pisca(n='Maga'): G("var g=%s;g.ef.piscar={fonte:g,dur:{n:10,u:g,quando:'inicio'}}"%u_(n))
palco(); vez('Maga'); pisca(); fimTurno('Maga',10); confere('d20 10: fica', ef1('Maga','etereo'), False)
fimTurno('Maga',11); confere('d20 11: some', ef1('Maga','etereo'), True)
# "You can only affect and be affected by other creatures on the Ethereal Plane. Creatures that aren't there can't perceive you or interact with you"
poe('Goblin A',4,5)
arco="{id:'arcoT',nome:'Arco Curto',distancia:[80,320],ataque:4,dano:'1d6+2',tipo:'perfurante'}"
confere('o arqueiro ao lado de onde ela sumiu atira sem a desvantagem de "inimigo ao lado"', G("return [G.podeAgir(%s),G.vantagemDe(%s,%s,%s,true).neg.indexOf('inimigo ao lado')>=0]"%(MA,GA,GU,arco)), [False,False])
confere('e ninguém daqui a vê', G("return [G.ve(%s,%s),G.vistoPor(%s).length]"%(GA,MA,MA)), [False,0])
G("%s.ef={}"%MA); confere('com ela aqui, a desvantagem vale', G("return G.vantagemDe(%s,%s,%s,true).neg.indexOf('inimigo ao lado')>=0"%(GA,GU,arco)), True)
# o que ela emana some junto: Vento Protetor e os Espíritos Guardiões de um clérigo da Trapaça
palco(); G("%s.ef.ventoProt={fonte:%s};%s.ef.guardioes={fonte:%s,dado:'3d8',tipo:'radiante',cd:14,pegou:new Map()}"%(MA,MA,CL,CL)); poe('Goblin A',4,4)
a=G("return [!!G.ventoProtEm(4,5),G.emGuardioes(%s).length]"%GA); G("[%s,%s].forEach(function(o){o.ef.etereo={x:o.x,z:o.z}})"%(MA,CL))
confere('Vento Protetor e Espíritos Guardiões não ficam para trás', (a, G("return [!!G.ventoProtEm(4,5),G.emGuardioes(%s).length]"%GA)), ([True,1],[False,0]))
G("%s.ef.passosSP={fonte:%s}"%(CL,CL)); confere('Passos sem Pegadas: só para ele mesmo', G("return [G.passosBonus(%s),G.passosBonus(%s)]"%(CL,GU)), [10,0])
# o toque de um aliado não chega ao Etéreo
palco(); pisca(); G("%s.hp=0;%s.ef.etereo={x:3,z:5};%s.mortes={s:0,f:0}"%(MA,MA,MA))
confere('caída no Etéreo: ninguém a socorre nem lhe dá poção', G("return [G.caidosPerto(%s).length,G.caidosPerto(%s).length]"%(CL,GU)), [0,0])
# sem concentração: quem conjurou caiu, a magia continua ("for the duration": 1 minuto)
palco(); vez('Maga'); pisca(); G("%s.hp=0;%s.ef.caido={}"%(MA,MA)); fimTurno('Maga',18); confere('inconsciente, continua piscando', ef1('Maga','etereo'), True)
# "you return to an unoccupied space of your choice that you can see within 10 feet of the space you vanished from. If no unoccupied space is available within that range, you appear in the nearest unoccupied space"
ev("window.__casaR=['5,5']"); limpalog(); dn(1,10); d20(5); vez('Maga'); dn(); confere('inconsciente não vê nem escolhe: volta na casa livre mais perto (e no fim do turno rola o Piscar de novo)', (pos('Maga'),logtem('volta do Plano Etéreo'),logtem('fica (d20 5 no Piscar)')), ((3,5),True,True))
palco(); pisca(); G("%s.ef.etereo={x:3,z:5}"%MA); cs=G("return G.casasPiscar(%s)"%MA)
confere('casas a até 3 m, livres, a de onde sumiu também', ('3,5' in cs,'5,5' in cs,'5,6' in cs,'5,7' in cs,'6,5' in cs,'2,4' in cs,len(cs)), (True,True,True,False,False,False,len(cs)))
G("%s.ef.cego={}"%MA); confere('cega: só a casa em que está', G("return G.casasPiscar(%s)"%MA), ['3,5'])
poe('Goblin A',3,5); confere('cega e com a casa ocupada: nenhuma', G("return G.casasPiscar(%s)"%MA), [])
vez('Maga'); confere('aparece na casa livre mais perto', (max(abs(pos('Maga')[0]-3),abs(pos('Maga')[1]-5)), pos('Maga')!=pos('Goblin A')), (1,True))
# quem se escondeu a até 3 m não tem a casa entregue pela lista; aparecer em cima dele o revela, e ela vai para a casa ao lado
palco(Goblin_A=(4,5)); pisca(); G("%s.ef.escondido={x:4,z:5,cd:15};%s.ef.etereo={x:3,z:5}"%(GA,MA))
confere('a casa do goblin escondido continua na lista', G("return G.casasPiscar(%s).indexOf('4,5')>=0"%MA), True)
casa('4,5'); vez('Maga')
confere('escolheu essa casa: ele é revelado e ela surge ao lado', (ef1('Goblin A','escondido'), pos('Maga')!=(4,5), max(abs(pos('Maga')[0]-4),abs(pos('Maga')[1]-5)), logtem('se escondia')), (False,True,1,True))
# reaparecer é chegar ao alcance: a ação preparada dispara ("you prepare to take the action when [...] a creature comes within reach")
palco(Goblin_A=(5,5)); vez('Goblin A'); G("G.prepara(%s,{tipo:'arma',arma:%s.fi.armas[0]})"%(GA,GA)); pisca(); G("%s.ef.etereo={x:3,z:5};%s.reacao=true"%(MA,GA)); limpalog(); casa('4,5'); d20(1)
Ga("var u=%s;await G.voltaEtereo(u)"%MA)
confere('o goblin que preparou o ataque reage quando ela reaparece ao lado', (pos('Maga'),G("return %s.reacao"%GA),logtem('Goblin A reage como tinha preparado')), ((4,5),False,True))
# reaparecer dentro de uma área conta como entrar nela; o começo do mesmo turno não fere de novo
palco(Goblin_A=(8,5)); pisca(); G("%s.ef.guardioes={fonte:%s,dado:'3d8',tipo:'radiante',cd:14,pegou:new Map()};%s.ef.etereo={x:3,z:5}"%(GA,GA,MA)); casa('5,5'); faces(2,2,2); d20(20,20)
G("%s.hp=%s.hpMax=60;%s.fi=Object.assign({},%s.fi,{pv:60})"%(MA,MA,MA,MA)); limpalog(); vez('Maga')
confere('Espíritos Guardiões: uma vez só no turno', (pos('Maga'), len([l for l in ev('window.__LOG') if 'aura dos Espíritos Guardiões' in l]), hp('Maga')), ((5,5),1,57))
G("%s.fi=Object.assign({},%s.fi,{pv:%s})"%(MA,MA,G("return %s.F?22:22"%MA)))
# o que prendia fica para trás; a barriga do sapo também
palco(Goblin_A=(4,5)); vez('Maga'); pisca(); G("G.poeEf(%s,'agarrado',{fonte:%s},true)"%(MA,GA)); limpalog(); fimTurno('Maga',15)
confere('agarrada, some e se livra', (ef1('Maga','agarrado'), logtem('some e se livra do que a prendia')), (False,True))
palco(Goblin_A=(4,5)); vez('Maga'); pisca(); G("var t=%s,s=%s;s.engolido=t;t.engolidoPor=s;t.x=t.px=4;G.poeEf(t,'cego',{fonte:s,engolido:1},true);G.poeEf(t,'impedido',{fonte:s,engolido:1},true)"%(MA,GA)); fimTurno('Maga',15)
confere('engolida, some da barriga (cega e impedida só lá dentro)', G("var t=%s,s=%s;return [!!t.engolidoPor,!!s.engolido,!!t.ef.cego,!!t.ef.impedido,!!t.ef.etereo]"%(MA,GA)), [False,False,False,False,True])
# "You can dismiss this spell as an action": a ação extra da Velocidade não serve (só ataque, Disparada, Desengajar, Esconder ou Usar um Objeto)
palco(); vez('Maga'); pisca(); G("%s.acao=false;%s.acaoExtra=true;G.menu()"%(MA,MA)); confere('Encerrar o Piscar pede a ação de verdade', item('Encerrar o Piscar')[0], False)
G("%s.acao=true;G.menu()"%MA); escolhe('Encerrar o Piscar'); pronto(); confere('com ela, encerra', (ef1('Maga','piscar'),G("return [%s.acao,%s.acaoExtra]"%(MA,MA))), (False,[False,True]))
# quem piscou escondido não é entregue pela figura transparente
palco(); vez('Guerreiro'); G("var g=%s;g.ef.etereo={x:g.x,z:g.z}"%GA); a=G("return G.mostraU(%s)"%GA); G("%s.ef.escondido={x:8,z:5,cd:15}"%GA)
confere('inimigo no Etéreo: meio transparente; se estava escondido, nada', (a,G("return G.mostraU(%s)"%GA)), (1,0))

# ================================================================ Forma Gasosa
def nevoa(n='Guerreiro',de='Maga'): conj(de,'forma-gasosa',n)
# "While in this form, the target's only method of movement is a flying speed of 10 feet. The target can enter and occupy the space of another creature."
palco(Maga=(4,4),Guerreiro=(5,5),Goblin_A=(6,4),Goblin_B=(6,5),Goblin_C=(6,6)); nevoa(); vez('Guerreiro')
confere('voa 3 m', G("return [G.deslocPes(%s),G.casas(%s),%s.mov,G.noAr(%s)]"%(GU,GU,GU,GU)), [10,2,2,True])
confere('entra no espaço do goblin e pode ficar (o espaço de outra criatura é terreno difícil: 3 m)', custo('Guerreiro',6,5), 2)
confere('os goblins não entram no espaço dela', G("%s.mov=6;return G.caminhosDe(%s)['5,5']||null"%(GB,GB)), None)
G("%s.f=[1,0]"%GU); limpalog(); d20(); toca(6,5); pronto()
confere('tocar na casa do inimigo é entrar nela, sem ataque de oportunidade (não saiu do alcance dele)', (pos('Guerreiro'), logtem('ataque de oportunidade')), ((6,5),False))
confere('dividem a casa: lado a lado, e quem ocupa a casa é o goblin', G("return [R5.adjacente(%s,%s,1,1),G.occ(6,5).name,G.alcanca(%s,%s,%s.fi.armas[0])]"%(GB,GU,GB,GU,GB)), [True,'Goblin B',True])
confere('e ela não se esconde de quem divide a casa', 'Goblin B' in nomesDe("G.vistoPor(%s)"%GU), True)
G("%s.mov=6"%GU); G("%s.reacao=%s.reacao=%s.reacao=true"%(GA,GB,GC)); limpalog(); d20(1,1,1); G("%s.mov=2"%GU); Ga("var u=%s,c=G.caminhosDe(u);await G.andar(u,c['7,5'])"%GU)
confere('sair do espaço dele para a casa ao lado ainda é o alcance dele', logtem('ataque de oportunidade'), False)
G("%s.mov=2"%GU); d20(1,1,1); Ga("var u=%s,c=G.caminhosDe(u);await G.andar(u,c['8,5'])"%GU); confere('sair do alcance dele, sim, provoca', logtem('Goblin B faz um ataque de oportunidade em Guerreiro'), True)
# a mesma conta vale para o halfling que passa por dentro de quem é maior ("You can move through the space of any creature that is of a size larger than yours")
palco(Clérigo=(5,5),Goblin_B=(6,5)); vez('Clérigo'); G("var c=%s,g=%s;c._f=c.fi;c.fi=Object.assign({},c.fi,{tam:'P',tracosR:['Agilidade Halfling']});g._f=g.fi;g.fi=Object.assign({},g.fi,{tam:'M'});c.mov=3"%(CL,GB)); limpalog()
Ga("var u=%s,c=G.caminhosDe(u);await G.andar(u,c['7,5'])"%CL); confere('halfling passa por dentro do goblin maior e sai do outro lado, sem ataque de oportunidade dele', (pos('Clérigo'),logtem('ataque de oportunidade')), ((7,5),False)); G("var c=%s,g=%s;c.fi=c._f;g.fi=g._f"%(CL,GB))
# acabou no espaço de outra criatura: volta ao corpo na casa livre mais perto
palco(Guerreiro=(6,5),Goblin_B=(6,5),Maga=(5,5)); G("%s.x=%s.px=6"%(GU,GU)); nevoa(); G("G.fimConc(%s,'para')"%MA)
confere('fim da forma no espaço do goblin: casa livre ao lado', (ef1('Guerreiro','gasosa'), pos('Guerreiro')!=(6,5), max(abs(pos('Guerreiro')[0]-6),abs(pos('Guerreiro')[1]-5)), pos('Goblin B')), (False,True,1,(6,5)))
# o deslocamento de 3 m aumenta e diminui como qualquer outro ("speed increases by 10 feet", "speed is reduced by 10 feet")
palco(Maga=(3,4)); nevoa(); G("%s.ef.passos={}"%GU); a=G("return G.deslocPes(%s)"%GU); G("delete %s.ef.passos;%s.ef.lento={}"%(GU,GU)); b1=G("return G.deslocPes(%s)"%GU); G("delete %s.ef.lento;%s.ef.velocidade={}"%(GU,GU))
confere('Passos Longos 6 m, Raio de Gelo 0, Velocidade 6 m', (a,b1,G("return G.deslocPes(%s)"%GU)), (20,0,20))
# virou névoa no meio do próprio turno: desconta o que já andou, e devolve ao voltar
palco(Maga=(3,4)); vez('Guerreiro'); m0=U('Guerreiro')['mov']; G("%s.mov-=4"%GU); nevoa(); a=G("return Object.keys(G.caminhosDe(%s)).length"%GU); G("G.fimConc(%s,null)"%MA)
confere('já tinha andado 6 m: não anda mais como névoa; desfeita, anda o resto', (a,U('Guerreiro')['mov']), (0,m0-4))
# "The target can't talk or manipulate objects [...] The target can't attack or cast spells": o resto do menu continua
palco(Maga=(3,4)); nevoa('Maga'); vez('Maga'); G("G.menu()"); rots=G("return G.paginaPrincipal(%s).L.map(function(i){return i.rot})"%MA); print(rots)
confere('ações comuns ficam', [r for r in ('Virar','Disparada','Esquivar','Desengajar','Esconder','Ajudar','Encerrar turno') if r not in rots], [])
confere('ataques, magias, objetos e Preparar saem', [r for r in rots if r in ('Cajado','Ataque desarmado','Piscar','Forma Gasosa','Preparar','Poção de Cura','Agarrar','Empurrar','Derrubar','Acender tocha','Saltar')], [])
confere('nem pela regra: não ataca nem conjura', G("return [G.podeAtacar(%s),G.motivoMagia(%s,R5.MAGIAS.piscar),G.temArma(%s,%s.fi.armas[0]),!!G.ameaca(%s,{x:4,z:4},1,1)]"%(MA,MA,MA,MA,MA)), [False,'Em forma gasosa não dá para conjurar.',False,False])
# "You can end concentration at any time (no action required)" (Livro do Jogador, p. 203): sem isso, quem se transformou ficava preso
confere('Encerrar a concentração, livre', item('Encerrar a concentração')[:2], [True,'Forma Gasosa']); escolhe('Encerrar a concentração'); pronto()
confere('ela volta ao corpo no próprio turno, com a ação', (ef1('Maga','gasosa'),U('Maga')['conc'],U('Maga')['acao']), (False,None,True))
# Esquivar é ação de verdade: a extra da Velocidade só dá ataque, Disparada, Desengajar, Esconder ou Usar um Objeto
palco(Maga=(3,4)); nevoa(); vez('Guerreiro'); G("%s.acao=false;%s.acaoExtra=true;G.menu()"%(GU,GU)); confere('com a ação extra da Velocidade: Disparada sim, Esquivar não', (item('Disparada')[0],item('Esquivar')[0]), (True,False))
# reações: só saem as que são ataque, magia, fala ou objeto
palco(Maga=(3,4)); G("var g=%s;g.fi=Object.assign({},g.fi,{esquiva:1,talentos:['sentinela'],magias:['escudo'],esquivaSobrenatural:1})"%GU); G("%s.slots={1:2};%s.slotsMax={1:2}"%(GU,GU)); a=G("return G.reacoesDe(%s)"%GU); nevoa()
rs=G("return G.reacoesDe(%s)"%GU); KS=('oportunidade','sentinela','escudo','esquiva')
confere('fora da névoa, tem as quatro; em névoa, só a Esquiva Sobrenatural (não é ataque, magia nem objeto)', (G("return G.reacaoLivre(%s)"%GU),[k for k in KS if k in a],[k for k in KS if k in rs]), (True,list(KS),['esquiva']))
G("var g=%s;g.fi=Object.assign({},g.fi);delete g.fi.talentos;delete g.fi.magias;delete g.fi.esquivaSobrenatural;g.slots={}"%GU)
# "The target has resistance to nonmagical damage": qualquer tipo que não venha de magia (no Clérigo, que não resiste a nada)
palco(Maga=(3,4)); nevoa('Clérigo'); G("%s.hp=%s.hpMax=200"%(CL,CL))
def perde(js): h=hp('Clérigo'); Ga(js); return h-hp('Clérigo')
confere('espada comum: metade; os 10 radiantes da Destruição Divina no mesmo golpe: inteiros', perde("await G.dano(%s,20,'cortante',%s,{ataque:true,magico:false,partes:[{q:10,tipo:'cortante'},{q:10,tipo:'radiante'}],magT:{radiante:1}})"%(CL,GA)), 15)
d20(2); faces(6,6); confere('veneno de presa ou ferrão: metade', perde("await G.efeitosDoGolpe(%s,%s,{nome:'Mordida',veneno:{cd:11,dano:'2d6',tipo:'veneno',metade:1}})"%(GA,CL)), 6)
confere('Bola de Fogo: inteiro', perde("await G.dano(%s,20,'fogo',%s,{mag:1})"%(CL,MA)), 20)
confere('frasco de óleo aceso pela magia: os 5 a mais do óleo, metade', perde("var g=%s;G.poeEf(g,'oleo',{dur:{n:10,u:g}},true);await G.dano(g,10,'fogo',%s,{mag:1})"%(CL,MA)), 12)
confere('arma com Arma Mágica: inteiro', perde("var a=%s,w=a.fi.armas[0];a.ef.armaMagica={fonte:a,arma:w.id,mais:1};await G.dano(%s,10,'cortante',a,{ataque:true,magico:G.armaEhMagica(a,w)});delete a.ef.armaMagica"%(GA,CL)), 10)
# "any objects it was carrying or holding can't be dropped"
confere('com medo ou sob comando, não larga nada; a tocha, névoa também, não ilumina', G("%s.luzes=[{tipo:'tocha'}];return [G.largaNaMao(%s).length,G.luzesDe(%s).length]"%(CL,CL,CL)), [0,0]); G("%s.luzes=[]"%CL)
# "a willing creature": quem está inconsciente não escolhe
palco(Maga=(3,4)); G("%s.hp=0"%GU); confere('caído a 0 PV não é alvo', 'Guerreiro' in nomesDe("G.alvosValidos(%s,{tipo:'magia',id:'forma-gasosa'})"%MA), False)
# desenhada no ar, como quem voa, acima de quem divide a casa; e fora da água
palco(Maga=(3,4)); nevoa(); confere('flutua na altura de quem voa', G("return G.elevAlvo(%s)>1"%GU), True)

# ================================================================ Inimigos por Todos os Lados
# "On a failed save, the target loses the ability to distinguish friend from foe, regarding all creatures it can see as enemies"
def louco(n='Goblin A'): limpalog(); d20(1); conj('Maga','inimigos-por-todos-os-lados',n); d20()
palco(); vez('Maga'); louco(); confere('o registro conta o que aconteceu com quem falhou', (ef1('Goblin A','loucura'),logtem('não distingue mais amigo de inimigo')), (True,True))
# "it must choose the target at random from among the creatures it can see within range of the attack": quem reage ao ataque, e o veneno da arma, vão com o alvo sorteado
palco(Guerreiro=(7,5)); louco(); vez('Goblin A'); G("var g=%s;g.reacao=true;g.fi=Object.assign({},g.fi,{talentos:['sentinela']});var a=%s;a.ef.venenoArma={L:[{arma:a.fi.armas[0].id,t:a.turnoNum}]}"%(GU,GA)); limpalog(); dn(2); d20(19,1,2)
Ga("await G.atacar(%s,%s,%s.fi.armas[0],{})"%(GA,GU,GA)); d20(); dn()
confere('o sorteio leva o golpe ao Goblin B', logtem('Goblin A vê inimigos por todos os lados: o alvo sai ao acaso, Goblin B.'), True)
confere('quem sente o veneno da lâmina é o Goblin B', (ef1('Goblin B','envenenado'),ef1('Guerreiro','envenenado')), (True,False))
confere('o Guerreiro com Sentinela revida: atacaram outra pessoa ao lado dele', G("return %s.reacao"%GU), False)
G("var g=%s;g.fi=Object.assign({},g.fi);delete g.fi.talentos"%GU)
# "If an enemy provokes an opportunity attack from the affected creature, the creature must make that attack": aí não há sorteio, o alvo é quem saiu
palco(Goblin_B=(9,5),Guerreiro=(7,5)); louco(); G("%s.reacao=true"%GA); vez('Guerreiro'); limpalog(); dn(1,1,1); d20(2)
Ga("await G.reage('move',{quem:%s,fase:'sai',de:{x:7,z:5},para:{x:5,z:5}})"%GU); dn(); confere('na reação o golpe vai em quem provocou', (logtem('faz um ataque de oportunidade em Guerreiro'),logtem('sai ao acaso')), (True,False))
# é obrigatório mesmo para o herói que ajustou a reação para Nunca, e contra um amigo
palco(Guerreiro=(5,5),Clérigo=(5,4)); G("%s.ef.loucura={fonte:%s,cd:15};%s.reacao=true;G.mudaAjuste(%s,'oportunidade','nunca')"%(GU,GA,GU,GU)); vez('Clérigo'); limpalog(); d20(2)
Ga("await G.reage('move',{quem:%s,fase:'sai',de:{x:5,z:4},para:{x:5,z:2}})"%CL); confere('ataque de oportunidade no Clérigo, mesmo ajustado para Nunca', (logtem('Guerreiro faz um ataque de oportunidade em Clérigo'),G("return %s.reacao"%GU)), (True,False))
G("delete %s.ef.loucura;%s.reacao=true"%(GU,GU)); limpalog(); Ga("await G.reage('move',{quem:%s,fase:'sai',de:{x:5,z:4},para:{x:5,z:2}})"%CL); confere('sem a magia, não', logtem('ataque de oportunidade'), False); G("G.mudaAjuste(%s,'oportunidade','perguntar')"%GU)
# agarrar e empurrar são ataques: também sorteiam, e valem em amigos
palco(Guerreiro=(7,5)); louco(); vez('Goblin A'); G("G.menu()"); confere('pode agarrar um amigo', G("return [G.podeManobra(%s,%s),G.podeManobra(%s,%s)]"%(GA,GB,GB,GA)), [True,False])
limpalog(); dn(2); d20(20,1); Ga("await G.agarrar(%s,%s)"%(GA,GU)); dn(); confere('agarrar: o sorteado é o Goblin B', (ef1('Goblin B','agarrado'),ef1('Guerreiro','agarrado')), (True,False))
# magia de vários alvos: tantos quantos escolheu, sem repetir ninguém
palco(Goblin_A=(5,5),Goblin_B=(6,5),Goblin_C=(7,5)); G("%s.ef.loucura={fonte:%s,cd:15}"%(CL,GA)); G("var c=%s;c.fi=Object.assign({},c.fi,{magias:c.fi.magias.concat('perdicao')})"%CL); vez('Clérigo'); limpalog(); dn(1,1,1); d20(1,1,1)
conj('Clérigo','perdicao',opt="{alvos:[%s,%s,%s]}"%(GA,GB,GC),alvo='Goblin A'); dn(); pg_=sorted(n for n in N if ef1(n,'perdicao'))
confere('Perdição de quem está louco: três sorteados diferentes, amigos também', (len(pg_), logtem('os alvos saem ao acaso'), 'Maga' in pg_), (3,True,True))
G("var c=%s;c.fi=Object.assign({},c.fi,{magias:c.fi.magias.filter(function(k){return k!=='perdicao'})})"%CL)
# a cura também: quem ele escolhe curar pode não ser quem recebe; em si mesmo, não há "outra criatura"
palco(Clérigo=(3,4),Maga=(4,4)); G("%s.ef.loucura={fonte:%s,cd:15};%s.hp=5;%s.hp=5;%s.hp=5"%(CL,GA,GU,MA,CL)); vez('Clérigo'); dn(1); G("%s.circEsc=null"%CL); conj('Clérigo','curar','Guerreiro',circ=1); dn()
confere('Curar Ferimentos cai em quem o acaso manda (a Maga)', (hp('Maga')>5,hp('Guerreiro')), (True,5)); conj('Clérigo','curar','Clérigo',circ=1); confere('em si mesmo, vai nele', hp('Clérigo')>5, True)
# não é uma magia de medo: "A creature automatically succeeds if it is immune to being frightened", mas a Bravura do halfling (vantagem contra ficar amedrontado) não entra
palco(); vez('Maga'); G("var g=%s;g._r=g.fi.tracosR;g.fi=Object.assign({},g.fi,{tracosR:['Bravura']})"%GA); limpalog(); d20([1,20]); conj('Maga','inimigos-por-todos-os-lados','Goblin A'); d20()
confere('Bravura não dá vantagem', (logtem('Bravura'),ef1('Goblin A','loucura')), (False,True)); G("var g=%s;g.fi=Object.assign({},g.fi,{tracosR:g._r})"%GA)
# a IA de um goblin enlouquecido joga o turno inteiro: sem herói por perto, vai no amigo
palco(Goblin_A=(8,1),Goblin_B=(9,1),Goblin_C=(12,8),Maga=(0,9),Clérigo=(0,8),Guerreiro=(1,9)); G("%s.ef.loucura={fonte:%s,cd:15}"%(GA,MA)); vez('Goblin A'); limpalog(); d20(15,3); Ga("await G.iaTurno(%s)"%GA); d20()
confere('a IA ataca o Goblin B', (logtem('Goblin A (Cimitarra) acerta Goblin B'), hp('Goblin B')<200), (True,True))
# Detectar Magia sente as duas
palco(Goblin_A=(4,5)); G("%s.ef.loucura={fonte:%s,cd:15};%s.ef.gasosa={fonte:%s,conc:true}"%(GA,MA,GU,MA)); limpalog(); G("G.sentirMagia(%s,true)"%MA); confere('Detectar Magia sente a Forma Gasosa e Inimigos por Todos os Lados', any('Goblin A' in l and 'Guerreiro' in l for l in ev('window.__LOG')), True)

# ================================================================ Velocidade: "That action can be used only to take the Attack (one weapon attack only), Dash, Disengage, Hide, or Use an Object action"
palco(); vez('Maga'); G("%s.ef.escondido={x:9,z:5,cd:15};var m=%s;m.conc={magia:'convocar-relampago',efeito:'tempestade',centro:[3,5],alvos:[],cd:14,dano:'3d10'};m.acao=false;m.acaoExtra=true;G.menu()"%(GB,MA))
confere('a ação extra não serve para Procurar nem para chamar outro raio', (item('Procurar')[0],item('Chamar o raio')[0],item('Disparada')[0]), (False,False,True))
G("%s.acao=true;G.menu()"%MA); confere('a ação de verdade, sim', (item('Procurar')[0],item('Chamar o raio')[0]), (True,True)); G("%s.conc=null"%MA)
print('erros:', errs)
