# Revisão da etapa 16 (26/12/2026): Druida e Artífice pelo texto do Livro do Jogador, de Xanathar e de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
F1=['Terra','Lua','Sonhos','Pastor','Esporos','Estrelas']; F2=['Fogo','Alquimista','Armeiro','Artilheiro','Ferreiro']
P={'Focado':(7,7),'Infiltrador':(7,8),'Zumbi':(12,8)}
for i,n in enumerate(F1): P[n]=(1,1+i); P['Goblin '+'ABCDEF'[i]]=(4,1+i)
for i,n in enumerate(F2): P[n]=(7,1+i); P['Goblin '+'GHIJK'[i]]=(10,1+i)
TE,LU,SO,PA,EP,ET=[u_(n) for n in F1]; FO,AL,AM,AT,FE=[u_(n) for n in F2]; FC=u_('Focado'); IN=u_('Infiltrador')
AC=[n for n in N if n.startswith('Defensor')][0]; P[AC]=(8,5); DA=u_(AC)
def g_(x): return u_('Goblin '+x)
def zera(q):
    G("G.U.forEach(function(u){if(u.forma)G.voltaForma(u);u.elixires=null})"); volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);['raiosEm','eloEm','usouAcao','afiou','recupArc','pvtDe'].forEach(function(k){delete u[k]});u.pvt=0});G.magico().filter(function(a){return a.tipo==='espTotem'||a.tipo==='canhao'}).forEach(function(a){a.fim=0});G.U.forEach(function(u){G.venceMagico(u)});G.U.filter(function(c){return c.fi.teleChama&&!c.morto}).forEach(function(c){c.hp=0;c.morto=true})"); slots(q); vez(q); G("G.menu()")
def rec(q,k): return G("return %s.rec[%s]"%(q,json.dumps(k)))
def dura(n,k): return G("var e=%s.ef[%s];return e&&e.dur?e.dur.n:null"%(u_(n),json.dumps(k)))
def ataca(q,t,*d,i=0,opt='null'):
    d20(*(d or (15,15))); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[%d],%s)"%(q,t,q,i,opt)); pronto(); d20()
def salva(q,atr,cd,*d): d20(*d); limpalog(); Ga("await G.salvaguarda(%s,'%s',%d,'teste')"%(q,atr,cd)); pronto(); d20()
def forca_d(v,f): ev("window.__rd=window.__rd||R5.d;R5.d=function(n){return n===%d?%d:window.__rd(n)}"%(f,v))
def solta_d(): ev("if(window.__rd)R5.d=window.__rd")
def formas(q): return G("return G.formasDe(%s).map(function(k){return [R5.CRIATURAS[k].nd,!!R5.CRIATURAS[k].nado,!!R5.CRIATURAS[k].voo]})"%q)
ev("__G.reacoes('sempre')")

# Forma Selvagem: ND 1/2 sem voo no 4º nível; Círculo da Lua: ND 1, "but must abide by the other limitations there"; no 2º nível, ND 1/4 sem natação nem voo
f=formas(TE); confere('5º nível: até ND 1/2, com natação e sem voo', [max(x[0] for x in f),any(x[1] for x in f),any(x[2] for x in f)], [.5,True,False])
f=formas(LU); confere('Lua: até ND 1, sem voo', [max(x[0] for x in f),any(x[2] for x in f)], [1,False])
G("%s.fi.druida.nv=2"%TE); f=formas(TE); G("%s.fi.druida.nv=5"%TE); confere('2º nível: até ND 1/4, sem natação', [max(x[0] for x in f),any(x[1] for x in f)], [.25,False])
# "You also retain all of your skill and saving throw proficiencies"; Inteligência, Sabedoria e Carisma são os seus; os PV são os da fera
zera('Lua'); s0=G("return [%s.fi.atr.sab,%s.fi.salvBonus.sab,%s.fi.per.percepcao]"%(LU,LU,LU)); escolhe('Forma Selvagem','Urso-Pardo'); pronto(); confere('na forma: Sabedoria, salvaguarda e Percepção dela', G("return [%s.fi.atr.sab,%s.fi.salvBonus.sab,%s.fi.per.percepcao>=%d]"%(LU,LU,LU,s0[2])), [s0[0],s0[1],True])
confere('Lua: ação bônus', [U('Lua')['acao'],U('Lua')['bonus']], [True,False])
# "Transforming doesn't break your concentration"; ao cair da forma, o golpe ainda pede a salvaguarda de concentração
zera('Lua'); h0=hp('Lua'); G("%s.conc={magia:'bencao',efeito:'bencao',alvos:[],rodadas:10}"%LU); escolhe('Forma Selvagem','Urso-Pardo'); pronto(); confere('a concentração continua', U('Lua')['conc'], 'bencao'); limpalog(); d20(1); Ga("await G.dano(%s,40,'cortante',%s)"%(LU,g_('B'))); pronto(); d20()
confere('cai da forma: leva os 6 que sobraram e testa a concentração', [h0-hp('Lua'),logtem('manter a concentração') or logtem('perdeu a concentração'),U('Lua')['conc']], [6,True,None])
# Fúria, poderes de raça e resistências ficam; dormir desfaz a forma ("You automatically revert if you fall unconscious")
zera('Lua'); escolhe('Forma Selvagem','Urso-Pardo'); pronto(); G("G.poeEf(%s,'dormindo',{})"%LU); confere('inconsciente volta à forma normal', G("return !!%s.forma"%LU), False)
# o deslocamento é o da fera, e o que já andou conta; "Transforming doesn't [...] prevent you from taking actions that are part of a spell, such as call lightning, that you've already cast"
zera('Lua'); G("%s.mov-=2"%LU); m0=G("return %s.mov"%LU); escolhe('Forma Selvagem','Urso-Pardo'); pronto(); m1=G("return %s.mov"%LU); G("%s.bonus=true;G.menu()"%LU); escolhe('Voltar à forma normal'); pronto(); confere('andou 3 m; urso (12 m): restam 9 m; de volta: 6 m', [m0,m1,G("return %s.mov"%LU)], [4,6,4])
zera('Lua'); conj('Lua','convocar-relampago',ponto=[4,2]); G("%s.acao=true;%s.bonus=true;G.menu()"%(LU,LU)); escolhe('Forma Selvagem','Urso-Pardo'); pronto(); confere('na forma, ainda chama o raio e não conjura', [bool(item('Chamar o raio')) and item('Chamar o raio')[0],G("return %s.fi.magias.length"%LU)], [True,0])
# Recuperação Natural (Terra): "a combined level that is equal to or less than half your druid level (rounded up)"
zera('Terra'); G("%s.slotsMax={1:4,2:3,3:2};%s.slots={1:4,2:3,3:1};G.descansa(%s,'curto')"%(TE,TE,TE)); confere('Recuperação Natural: um espaço de 3º', G("return %s.slots[3]"%TE), 2)
# Bálsamo da Corte de Verão: "a number of those dice equal to half your druid level or less" (5º nível: 2); 1 PV temporário por dado
zera('Sonhos'); G("%s.hp=3;G.menu()"%TE); r0=rec(SO,'balsamo'); faces(4,5); escolhe('Bálsamo da Corte de Verão'); tocaU('Terra'); pronto(); semfaces(); confere('2 dados: cura 9 e 2 PV temporários', [hp('Terra'),G("return %s.pvt"%TE),r0-rec(SO,'balsamo')], [12,2,2])
# Totem Espiritual: aura de 9 m em volta de um ponto a até 18 m
zera('Pastor'); poe('Estrelas',13,9); escolhe('Totem do Urso'); toca(6,4); pronto(); confere('urso: 5 + nível a quem está na aura', [G("return %s.pvt"%TE),G("return %s.pvt||0"%ET)], [10,0])
salva(TE,'for',10,[4,17]); a=logtem('Espírito do Urso'); salva(ET,'for',10,10); confere('vantagem em Força só na aura', [a,logtem('Espírito do Urso')], [True,False])
fim('Pastor'); vez('Pastor'); G("G.menu()"); escolhe('Mover o espírito'); toca(13,8); pronto(); salva(ET,'for',10,[4,17]); confere('anda até 18 m', logtem('Espírito do Urso'), True)
zera('Pastor'); escolhe('Totem do Falcão'); toca(6,4); pronto(); G("%s.reacao=true"%PA); poe('Goblin A',8,8); ataca(TE,g_('B'),[3,17]); a=logtem('Espírito do Falcão'); confere('falcão: gasta a reação dela para dar vantagem', [a,G("return %s.reacao"%PA)], [True,False])
zera('Pastor'); escolhe('Totem do Unicórnio'); toca(1,4); pronto(); G("%s.hp=3;%s.hp=3;%s.fi.magias=%s.fi.magias.concat(['curar'])"%(TE,LU,PA,PA)); h=hp('Lua'); conj('Pastor','curar','Terra'); confere('unicórnio: a magia de cura dá mais 5 a cada um na aura', hp('Lua')-h, 5)
zera('Pastor'); escolhe('Totem do Urso'); toca(6,4); pronto(); G("G.poeEf(%s,'atordoado',{})"%PA); confere('incapacitada, o espírito some', G("return G.magico().some(function(a){return a.tipo==='espTotem'})"), False)
# Halo de Esporos: "moves into a space within 10 feet of you or starts its turn there"; Corpo Simbiótico: "roll the damage die a second time and add it"; "until you lose all these temporary hit points"
zera('Terra'); poe('Goblin E',3,5); G("%s.reacao=true"%EP); h=hp('Goblin E'); d20(2); vez('Goblin E'); d20(); confere('começa o turno a 3 m', [hp('Goblin E')<h,G("return %s.reacao"%EP)], [True,False])
zera('Esporos'); escolhe('Corpo Simbiótico'); pronto(); confere('4 PV temporários por nível, 10 minutos', [G("return %s.pvt"%EP),dura('Esporos','simbiose')], [20,100]); poe('Goblin E',3,5); G("%s.reacao=true"%EP); faces(4,3); h=hp('Goblin E'); d20(2); vez('Goblin E'); d20(); semfaces(); confere('com ele, 2d4', h-hp('Goblin E'), 7)
Ga("await G.dano(%s,20,'cortante')"%EP); pronto(); confere('sem os PV temporários, acaba', ef1('Esporos','simbiose'), False)
# Forma Estrelada
zera('Estrelas'); d20(15); h=hp('Goblin F'); ev("window.__alvoR=['Goblin F']"); escolhe('Forma Estrelada: Arqueiro'); pronto(); d20(); confere('Arqueiro: já atira ao assumir a forma', [hp('Goblin F')<h,U('Estrelas')['bonus'],dura('Estrelas','estrelas')], [True,False,100])
zera('Estrelas'); G("G.poeEf(%s,'estrelas',{f:'dragao',fonte:%s},true)"%(ET,ET)); limpalog(); d20(3); Ga("window.__q=await G.salvaConc(%s,12,'teste')"%ET); pronto(); d20(); confere('Dragão: 3 vira 10 na concentração', [logtem('vira 10'),ev('window.__q')], [True,True])
confere('e nos testes de Sabedoria', G("G.poeEf(%s,'estrelas',{f:'dragao',fonte:%s},true);return Math.min.apply(null,[1,2,3,4,5,6,7,8].map(function(){return G.rolaTeste(%s,'sab').v}))>=10"%(ET,ET,ET)), True)
zera('Estrelas'); G("G.poeEf(%s,'estrelas',{f:'calice',fonte:%s},true);%s.hp=3;%s.hp=3;%s.fi.magias=%s.fi.magias.concat(['curar'])"%(ET,ET,TE,EP,ET,ET)); poe('Esporos',1,7); ev("window.__alvoR=['Terra']"); forca_d(5,8); conj('Estrelas','curar','Esporos'); solta_d(); confere('Cálice: 1d8 + Sabedoria a mais noutro alvo', hp('Terra'), 3+5+G("return %s.fi.druida.sab"%ET))
zera('Estrelas'); s1=G("return %s.slots[1]"%ET); r0=rec(ET,'mapa'); d20(15); conj('Estrelas','raio-guia','Goblin F'); d20(); confere('Mapa Estelar: Raio Guia sem gastar espaço (proficiência vezes)', [s1-G("return %s.slots[1]"%ET),r0,r0-rec(ET,'mapa')], [0,3,1])
# Espírito do Fogo Selvagem: bloco da p. 40 do Tasha
zera('Fogo'); G("%s.compU=null"%FO); d20(2,2,2,2,2,2); h=[hp('Goblin G'),hp('Fogo'),hp('Alquimista')]; escolhe('Invocar Espírito do Fogo'); toca(9,1); pronto(); d20(); sp=[n for n in G("return G.U.map(function(u){return u.name})") if n.startswith('Espírito')][-1]; N[sp]=G("return G.U.map(function(u){return u.name})").index(sp) if G("return G.U.map(function(u){return u.name})").count(sp)==1 else G("var n=-1;G.U.forEach(function(u,i){if(u.companheiroDe===%s&&!u.morto)n=i});return n"%FO); EF=u_(sp)
confere('Pequeno, CA 13, 30 PV, voa 9 m', G("return [%s.fi.tam,%s.fi.ca,%s.hpMax,%s.fi.voo]"%(EF,EF,EF,EF)), ['P',13,30,30])
confere('queima quem está a 3 m, menos quem invoca', [hp('Goblin G')<h[0],hp('Fogo')==h[1],hp('Alquimista')<h[2]], [True,True,True])
# Muralha de Água (Xanathar): "fire damage is halved if the fire effect passes through the wall to reach its target"
def agua(*q): G("%s.forEach(function(c){G.magico().push({tipo:'muroAgua',x:c[0],z:c[1],dono:%s,pes:10})})"%(json.dumps(q),FO))
def semAgua(): G("var m=G.magico();for(var i=m.length-1;i>=0;i--)if(m[i].tipo==='muroAgua')m.splice(i,1)")
G("%s.morto=true;%s.fora=true;%s.compU=null;%s.acao=true;Object.assign(%s.rec,%s.fi.recursos)"%(EF,EF,FO,FO,FO,FO)); vez('Fogo'); poe('Goblin G',11,1); poe('Goblin H',9,3); agua([10,0],[10,1],[10,2]); d20(2,2,2,2,2,2); faces(5,6); h=[hp('Goblin G'),hp('Goblin H')]; escolhe('Invocar Espírito do Fogo'); toca(9,1); pronto(); d20(); semfaces(); semAgua()
confere('o espírito surge com a parede de água no meio: 11 de fogo viram 5 para quem está atrás dela', [h[0]-hp('Goblin G'),h[1]-hp('Goblin H')], [5,11])
EF=G("var n=-1;G.U.forEach(function(u,i){if(u.companheiroDe===%s&&!u.morto)n=i});return n"%FO); N[sp]=EF; EF=u_(sp)
fim('Fogo'); vez('Fogo'); G("G.menu()"); poe('Goblin H',9,2); poe('Goblin G',12,9); ev("window.__variosR=[[]]"); casa('11,1'); h=hp('Goblin H'); d20(2,2,2,2); escolhe('Espírito: Teleporte Flamejante'); pronto(); d20(); confere('teleporta até 4,5 m e queima quem ficou ao lado', [G("return [%s.x,%s.z]"%(EF,EF)),hp('Goblin H')<h], [[11,1],True])
# Defensor de Aço: bloco da p. 19 do Tasha
it=G("return %s.fi.artif.int"%FE); confere('CA 15, PV, 12 m, salvaguardas com proficiência', G("return [%s.fi.ca,%s.hpMax,%s.fi.desloc,%s.fi.salvBonus.des,%s.fi.salvBonus.con]"%(DA,DA,DA,DA,DA)), [15,2+it+25,40,4,5])
zera('Goblin K'); poe('Goblin K',9,5); poe('Ferreiro',9,6); G("%s.reacao=true"%DA); d20([18,3]); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(g_('K'),FE,g_('K'))); pronto(); d20(); confere('Desviar Ataque: desvantagem contra os outros', [logtem('Desviar Ataque'),G("return %s.reacao"%DA)], [True,False])
zera('Ferreiro'); G("%s.hp=5;G.menu()"%DA); faces(4,5); escolhe('Defensor: Reparar'); pronto(); semfaces(); confere('Reparar: 2d8 + proficiência, 3 por dia', [G("return %s.hp"%DA),G("return %s.reparos"%DA),U('Ferreiro')['bonus']], [17,2,False])
# Pronto para a Batalha e Ataque Extra
confere('Ferreiro: arma mágica com Inteligência e Ataque Extra', G("var a=%s.fi.armas.filter(function(w){return w.magica})[0];return [a.ataque,%s.fi.extra]"%(FE,FE)), [3+it+1,2])
# Manoplas Trovejantes e Lançador de Raios
zera('Armeiro'); poe('Goblin I',8,3); ataca(AM,g_('I'),15); limpalog(); poe('Alquimista',9,3); d20([18,3]); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(g_('I'),AL,g_('I'))); pronto(); d20(); a=logtem('Manopla Trovejante'); limpalog(); d20(5); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(g_('I'),AM,g_('I'))); pronto(); d20(); confere('quem apanha da manopla ataca os outros com desvantagem', [a,logtem('desvantagem')], [True,False])
zera('Armeiro'); G("%s.pvt=2;G.menu()"%AM); escolhe('Campo Defensivo'); pronto(); confere('Campo Defensivo: PV temporários iguais ao nível', G("return %s.pvt"%AM), 5)
zera('Infiltrador'); poe('Goblin I',12,3); ataca(IN,g_('I'),15); a=logtem('Descarga'); ataca(IN,g_('I'),15); confere('Lançador de Raios: +1d6 uma vez por turno; 27/90 m; anda 10,5 m', [a,logtem('Descarga'),G("return %s.fi.armas[0].distancia"%IN),G("return %s.fi.desloc"%IN)], [True,False,[90,300],35])
# Disparo Repetidor: "+1 bonus to attack and damage rolls [...] ignores the loading property"
confere('Disparo Repetidor: +1 e sem recarga', G("var a=%s.fi.armas.filter(function(w){return w.distancia})[0],b=%s.fi.armas.filter(function(w){return w.distancia})[0];return [a.ataque-b.ataque,!!a.recarga,!!b.recarga]"%(AT,FC)), [1,False,True])
# Canhão Elemental: um tipo por canhão, a 1,5 m de quem cria; um por descanso longo ou por espaço; ativado com a ação bônus a até 18 m, anda 4,5 m
zera('Artilheiro'); opcao('chamas'); casa('8,4'); escolhe('Criar Canhão Elemental'); pronto(); confere('monta o lança-chamas', [rec(AT,'canhao'),G("return G.magico().filter(function(a){return a.tipo==='canhao'}).map(function(a){return [a.k,a.x,a.z]})[0]")], [0,['chamas',8,4]])
poe('Goblin J',13,4); poe('Goblin K',12,4); poe('Goblin I',4,8); G("G.menu()"); casa('12,4'); h=[hp('Goblin J'),hp('Goblin K')]; faces(5,5); d20(2,18); escolhe('Ativar o lança-chamas'); toca(11,4); pronto(); d20(); semfaces(); hj=[h[0]-hp('Goblin J'),h[1]-hp('Goblin K')]; confere('anda 4,5 m e solta o cone: metade para quem passa', sorted(hj), [5,10])
fim('Artilheiro'); vez('Artilheiro'); poe('Goblin J',13,4); poe('Goblin K',4,9); agua([12,3],[12,4],[12,5]); G("G.menu()"); casa('12,4'); h=hp('Goblin J'); faces(5,5); d20(2); escolhe('Ativar o lança-chamas'); toca(11,4); pronto(); d20(); semfaces(); semAgua(); confere('lança-chamas através da Muralha de Água: metade', h-hp('Goblin J'), 5)
# perto da beira do mapa (14 por 10): o canhão em (12,4) ainda oferece as casas para andar, e o Artilheiro na ponta abre o menu inteiro
fim('Artilheiro'); vez('Artilheiro'); G("G.menu()"); escolhe('Ativar o lança-chamas'); cb=ev("__G.estado().modo"); raiz(); poe('Artilheiro',0,0); G("G.menu()"); confere('na beira do mapa o canhão e o menu funcionam', [cb,'Encerrar turno' in ev('__G.menu()')], ['casa',True]); poe('Artilheiro',7,4)
fim('Artilheiro'); vez('Artilheiro'); G("G.menu()"); escolhe('Desfazer o canhão'); pronto(); G("%s.acao=true;G.menu()"%AT); s1=G("return %s.slots[1]"%AT); opcao('protetor'); casa('8,4'); escolhe('Criar Canhão Elemental'); pronto(); confere('outro canhão: gasta um espaço', s1-G("return %s.slots[1]"%AT), 1)
G("%s.bonus=true;G.menu()"%AT); forca_d(5,8); escolhe('Ativar o canhão protetor'); toca(8,4); pronto(); solta_d(); confere('protetor: 1d8 + Inteligência a até 3 m do canhão', [G("return %s.pvt"%AT),G("return %s.pvt||0"%TE)], [5+G("return %s.fi.artif.int"%AT),0])
# Arma Arcana de Fogo: "a bonus to one of the spell's damage rolls": uma vez por magia, e não no canhão
zera('Artilheiro'); G("%s.fi.magias=%s.fi.magias.concat(['raio-ardente'])"%(AT,AT)); limpalog(); d20(15,15,15); conj('Artilheiro','raio-ardente','Goblin J'); d20(); confere('Raio Ardente: só um dos três raios', sum('Arma Arcana de Fogo' in l for l in ev('window.__LOG')), 1)
# Erudito Alquímico: Inteligência numa rolagem de ácido, fogo, necrótico, veneno ou cura
zera('Alquimista'); G("%s.fi.magias=%s.fi.magias.concat(['curar']);%s.hp=1"%(AL,AL,AM)); poe('Armeiro',8,2); faces(3); conj('Alquimista','curar','Armeiro'); semfaces(); ia=G("return %s.fi.artif.int"%AL); confere('na cura: 3 + Int da magia + Int do Erudito', hp('Armeiro'), 1+3+ia+ia)
# Elixir Experimental: d6; "administer it to an incapacitated creature"; mais um por espaço, com o efeito escolhido
zera('Alquimista'); forca_d(3,6); G("G.descansa(%s,'longo')"%AL); solta_d(); confere('sorteado no descanso longo', G("return %s.elixires.map(function(e){return e.k})"%AL), ['resistencia'])
zera('Alquimista'); s1=G("return %s.slots[1]"%AL); opcao('ousadia'); escolhe('Criar elixir'); pronto(); confere('criar: ação e um espaço', [U('Alquimista')['acao'],s1-G("return %s.slots[1]"%AL)], [False,1]); G("%s.acao=true;G.menu()"%AL); escolhe('Elixir de Ousadia'); tocaU('Alquimista'); pronto(); faces(4); limpalog(); d20(10); Ga("await G.salvaguarda(%s,'for',10,'teste')"%AL); pronto(); d20(); semfaces(); confere('Ousadia: 1d4 na salvaguarda, 1 minuto', [logtem('Ousadia'),dura('Alquimista','ousadia')], [True,10])
zera('Alquimista'); poe('Armeiro',8,2); G("%s.elixires=[{k:'resistencia',int:4}];%s.interacao=true;G.menu()"%(AL,AL)); escolhe('Entregar elixir de Resiliência'); tocaU('Armeiro'); pronto(); vez('Armeiro'); G("G.menu()"); c0=G("return G.ca(%s)"%AM); escolhe('Elixir de Resiliência'); tocaU('Armeiro'); pronto(); confere('quem está de pé bebe na própria vez', [G("return G.ca(%s)"%AM)-c0,U('Armeiro')['acao']], [1,False])
# Elixir de Voo: "a flying speed of 10 feet for 10 minutes": soma-se ao caminhar; "whenever you switch, subtract the distance you've already moved from the new speed"
zera('Alquimista'); G("%s.elixires=[{k:'voo',int:4}];G.menu()"%AL); escolhe('Elixir de Voo'); tocaU('Alquimista'); pronto(); a=G("return [%s.mov,!!%s.ef.voo]"%(AL,AL)); escolhe('Levantar voo'); c1=G("return [%s.mov,!!%s.ef.voo]"%(AL,AL)); G("%s.mov-=1"%AL); escolhe('Pousar'); confere('caminha 9 m, ou voa 3 m; voou 1,5 m e pousou: restam 7,5 m', [a,c1,G("return [%s.mov,!!%s.ef.voo]"%(AL,AL))], [[6,False],[2,True],[5,False]])
escolhe('Levantar voo'); G("G.tiraEf?G.tiraEf(%s,'elixirVoo'):0"%AL); confere('acabou o elixir: desce', ef1('Alquimista','voo'), False)
# Afiador de Mente: gasta a reação; Foco Arcano Aprimorado: "ignores half cover when making a spell attack"
zera('Focado'); G("%s.conc={magia:'bencao',efeito:'bencao',alvos:[]};%s.reacao=true"%(FC,FC)); d20(1); Ga("await G.dano(%s,4,'cortante')"%FC); pronto(); d20(); a=G("return [!!%s.conc,%s.reacao]"%(FC,FC)); d20(1); Ga("await G.dano(%s,4,'cortante')"%FC); pronto(); d20(); confere('Afiador de Mente: com a reação, uma vez por rodada', [a,G("return !!%s.conc"%FC)], [[True,False],False])
