# Etapa 17, 2º mapa de talentos (revisão de 26/12/2026), pelo texto do Livro do Jogador e de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Agarra':(1,1),'Alerta':(1,2),'Duas':(1,3),'Besteiro':(1,4),'Vigor':(1,5),'Malha':(1,6),'Espreita':(7,1),'Mira':(7,2),'Mente':(7,3),'Atleta':(7,5),'Goblin A':(2,1),'Goblin B':(2,2),'Goblin C':(2,3),'Goblin D':(2,4),'Goblin E':(2,5),'Goblin F':(10,1),'Goblin G':(10,2),'Goblin H':(10,3),'Goblin I':(10,5),'Zumbi':(12,7)}
def g_(x): return u_('Goblin '+x)
def zera(q): volta(P); vez(q); G("G.menu()")
def arma(q,nome): return "%s.fi.armas.filter(function(a){return a.nome.indexOf(%s)===0})[0]"%(u_(q),json.dumps(nome))
def ataca(q,t,*d,a=None,opt='null'):
    d20(*(d or (15,15))); limpalog(); Ga("window.__r=await G.atacar(%s,%s,%s,%s)"%(u_(q),u_(t),a or '%s.fi.armas[0]'%u_(q),opt)); pronto(); d20(); return ev("window.__r&&!!window.__r.acerto")
def vant(q,t,a=None,dist='false'): return G("return G.vantagemDe(%s,%s,%s,%s).v"%(u_(q),u_(t),a or u_(q)+'.fi.armas[0]',dist))
def mod(q,k): return G("return R5.mod(%s.fi.atr.%s)"%(u_(q),k))
ev("__G.reacoes('nunca')")

# Agarrador: "You have advantage on attack rolls against a creature you are grappling"; "make another grapple check. If you succeed, you and the creature are both restrained until the grapple ends"
zera('Agarra'); a=[vant('Agarra','Goblin A'),item('Imobilizar')[0]]; d20(20,1); escolhe('Agarrar'); tocaU('Goblin A'); pronto(); G("%s.acao=true;%s.ataquesRest=0;G.menu()"%((u_('Agarra'),)*2)); confere('vantagem contra quem ela agarra, e só ela', [a,ef1('Goblin A','agarrado'),vant('Agarra','Goblin A'),vant('Alerta','Goblin A'),item('Imobilizar')[0]], [[0,False],True,1,0,True])
d20(1,20); escolhe('Imobilizar'); tocaU('Goblin A'); pronto(); confere('perdeu a disputa: nada muda', [ef1('Goblin A','impedido'),ef1('Agarra','impedido'),U('Agarra')['acao']], [False,False,False])
G("%s.acao=true;G.menu()"%u_('Agarra')); d20(20,1); escolhe('Imobilizar'); tocaU('Goblin A'); pronto(); d20(); confere('venceu: os dois impedidos', [ef1('Goblin A','impedido'),ef1('Agarra','impedido')], [True,True])
G("G.tiraEf(%s,'agarrado')"%g_('A')); G("G.checaAgarres()"); confere('acabou o agarrão, acabou para os dois', [ef1('Goblin A','impedido'),ef1('Agarra','impedido')], [False,False])
# Alerta: +5 na iniciativa; "Other creatures don't gain advantage on attack rolls against you as a result of being unseen by you"
zera('Goblin B'); G("G.poeEf(%s,'invisivel',{})"%g_('B')); confere('atacante invisível: sem vantagem contra ela, com vantagem contra as outras', [vant('Goblin B','Alerta'),vant('Goblin B','Duas')], [0,1]); G("G.poeEf(%s,'caido',{})"%u_('Alerta')); confere('outro motivo ainda vale (caída, ao lado)', vant('Goblin B','Alerta'), 1)
confere('+5 na iniciativa', G("return [%s.fi.ini-R5.mod(%s.fi.atr.des),%s.fi.ini-R5.mod(%s.fi.atr.des)]"%(u_('Alerta'),u_('Alerta'),u_('Duas'),u_('Duas'))), [5,0])
# Combatente com Duas Armas: "+1 bonus to AC while you are wielding a separate melee weapon in each hand"; "even when the one-handed melee weapons you are wielding aren't light"
zera('Duas'); confere('+1 com uma arma em cada mão', [G("return G.ca(%s)-%s.fi.ca"%(u_('Duas'),u_('Duas'))),G("return G.empunhaDuas(%s)"%u_('Duas'))], [1,True])
d20(18); limpalog(); escolhe('Espada Longa'); tocaU('Goblin C'); pronto(); confere('com as duas mãos ocupadas, a versátil é de uma mão', logtem('Espada Longa 1d8+3'), True); G("G.menu()"); it=item('Outra mão: Machado de Batalha'); confere('a outra mão ataca com arma que não é leve', [it and it[0],G("return G.outraMao(%s).map(function(a){return a.nome})"%u_('Duas'))], [True,['Machado de Batalha']])
h=hp('Goblin C'); faces(5); d20(18); escolhe('Outra mão: Machado de Batalha'); tocaU('Goblin C'); pronto(); d20(); semfaces(); confere('1d8 sem o modificador (as duas mãos ocupadas), com a ação bônus', [h-hp('Goblin C'),logtem('1d8'),U('Duas')['bonus']], [5,True,False])
zera('Agarra'); confere('com uma arma só, nada', [G("return G.ca(%s)-%s.fi.ca"%(u_('Agarra'),u_('Agarra'))),G("return G.outraMao(%s).length"%u_('Agarra'))], [0,0])
# Especialista em Besta: sem recarga; o inimigo ao lado não atrapalha; "When you use the Attack action and attack with a one-handed weapon, you can use a bonus action to attack with a hand crossbow you are holding"
zera('Besteiro'); BM=arma('Besteiro','Besta de'); BP=arma('Besteiro','Besta Pes'); EC=arma('Besteiro','Espada')
confere('ignora a recarga e atira de perto sem desvantagem', [G("return [%s,%s].map(function(a){return !!a.recarga})"%(BM,BP)),vant('Besteiro','Goblin D',BP,'true'),vant('Alerta','Goblin B',arma('Alerta','Besta'),'true'),G("return !!%s.recarga"%arma('Alerta','Besta'))], [[False,False],0,-1,True])
r=[item('Tiro com a besta de mão')[0]]
for a in (BP,EC,BM):
    zera('Besteiro'); G("G.consomeAtaque(%s,%s);G.menu()"%(u_('Besteiro'),a)); r.append(item('Tiro com a besta de mão')[0])
confere('o tiro bônus: só depois de atacar com arma de uma mão (a besta de mão também é)', r, [False,False,True,True])
h=hp('Goblin D'); d20(18); escolhe('Tiro com a besta de mão'); tocaU('Goblin D'); pronto(); d20(); confere('gasta a ação bônus e soma a Destreza', [h>hp('Goblin D'),U('Besteiro')['bonus'],logtem('Destreza')], [True,False,True])
# Durável: "the minimum number of hit points you regain from the roll equals twice your Constitution modifier (minimum of 2)"
zera('Vigor'); con=mod('Vigor','con'); r=[]
for f in (1,9): G("%s.hp=1;%s.dv=5"%((u_('Vigor'),)*2)); faces(f); G("G.usaMesa(%s,{m:'dv'})"%u_('Vigor')); semfaces(); r.append([hp('Vigor')-1,G("return %s.dv"%u_('Vigor'))]); ev("__G.fechaFicha&&__G.fechaFicha()")
confere('dado 1: o mínimo é 2 × Constituição; dado 9: o normal', r, [[2*con,4],[9+con,4]])
# Mestre em Armaduras Médias: "you can add 3, rather than 2, to your AC if you have a Dexterity of 16 or higher"
confere('brunea 14 + 3', G("return [%s.fi.vestes.arm.ct,%s.fi.ca]"%((u_('Malha'),)*2)), ['media',17])
f=lambda q: G("return G.vantTeste(%s,'des',{per:'furtividade'})"%u_(q)); r=[f('Malha'),f('Duas'),f('Espreita')]; G("window.__tl=%s.fi.talentos;%s.fi.talentos=[]"%((u_('Malha'),)*2)); r.append(f('Malha')); G("%s.fi.talentos=window.__tl"%u_('Malha')); confere('Furtividade: sem desvantagem de brunea com o talento; cota de malha atrapalha, couro não; sem o talento, a brunea também', r, [0,-1,0,-1])
# Espreitador: "You can try to hide when you are lightly obscured"; "When you are hidden from a creature and miss it with a ranged weapon attack, making the attack doesn't reveal your position"; "Dim light doesn't impose disadvantage on your Wisdom (Perception) checks relying on sight"
zera('Espreita'); ARC=arma('Espreita','Arco')
vistos=lambda q: G("return G.vistoPor(%s).length"%u_(q))
G("G.trocaLuzBat('noite')"); poe('Alerta',8,1); a=[vistos('Espreita'),vistos('Alerta')>0]; zera('Espreita'); d20(20); escolhe('Esconder'); pronto(); d20(); confere('no escuro (penumbra para os goblins), ela se esconde; os outros não', [a,ef1('Espreita','escondido')], [[0,True],True])
ataca('Espreita','Goblin F',[2,2],a=ARC); a=ef1('Espreita','escondido'); ataca('Espreita','Goblin F',[19,19],a=ARC); confere('errar com o arco não revela; acertar revela', [a,ef1('Espreita','escondido')], [True,False])
zera('Alerta'); G("%s.ef.escondido={cd:20,x:1,z:2,r:1}"%u_('Alerta')); ataca('Alerta','Goblin F',[2,2],a=arma('Alerta','Besta')); confere('quem não é Espreitador se revela mesmo errando', ef1('Alerta','escondido'), False)
G("G.trocaLuzBat('penumbra')"); m=lambda q: G("return G.motivosPercep(%s,%s).neg||G.motivosPercep(%s,%s)"%(u_(q),g_('F'),u_(q),g_('F'))); confere('a penumbra só atrapalha a Percepção dos outros', [len(m('Espreita') or []),len(m('Alerta') or [])>0], [0,True]); G("G.trocaLuzBat('dia')")
# Atirador de Magias: "the spell's range is doubled"; "ignore half cover and three-quarters cover". Não vale para magia sem ataque
zera('Mira'); r=G("return ['raio-fogo','misseis','maos-flamejantes'].map(function(k){return [G.mgDe(%s,k).alcance,G.mgDe(%s,k).alcance]})"%(u_('Mira'),u_('Mente'))); confere('Raio de Fogo 72 m; Mísseis Mágicos e Mãos Flamejantes não mudam', r, [[240,120],[120,120],r[2][1:]*2])
G("var g=%s;window.__cob=G.cobertura"%g_('G')); poe('Alerta',9,2); c=lambda q,a: G("return G.coberturaAtaque(%s,%s,%s).b"%(u_(q),g_('G'),a)); poe('Mente',7,2); poe('Mira',6,2); a=c('Mente','{magia:true,distancia:true,alcance:120}'); poe('Mente',7,3); poe('Mira',7,2); confere('ignora a meia cobertura de quem está no caminho', [a,c('Mira','{magia:true,distancia:true,alcance:240}')], [2,0])
# Telecinético: "A creature you can see within 30 feet [...] Strength saving throw or be moved 5 feet toward you or away from you"
zera('Mente'); confere('CD 8 + proficiência + Inteligência', G("return %s.fi.telecin-8-%s.fi.prof"%(u_('Mente'),u_('Mente'))), mod('Mente','int'))
r=[]
for o,x in (('longe',11),('perto',9)): zera('Mente'); opcao(o); d20(1); escolhe('Empurrão telecinético'); tocaU('Goblin H'); pronto(); d20(); r.append([U('Goblin H')['x']==x,U('Mente')['bonus'],U('Mente')['acao']])
confere('1,5 m para longe ou para perto, com a ação bônus', r, [[True,False,True]]*2)
zera('Mente'); opcao('longe'); d20(20); escolhe('Empurrão telecinético'); tocaU('Goblin H'); pronto(); d20(); confere('passou: fica', U('Goblin H')['x'], 10)
# Atleta: "standing up uses only 5 feet of your movement"; "Climbing doesn't cost you extra movement"; "running long jump [...] after moving only 5 feet on foot"
zera('Atleta'); G("G.poeEf(%s,'caido',{});G.poeEf(%s,'caido',{})"%(u_('Atleta'),u_('Vigor'))); confere('levantar: 1 casa em vez da metade', [G("return G.custoLevantar(%s)"%u_('Atleta')),G("return G.custoLevantar(%s)"%u_('Vigor'))], [1,3]); m0=U('Atleta')['mov']; G("G.menu()"); escolhe('Levantar-se'); pronto(); confere('e gasta 1 casa', [m0-U('Atleta')['mov'],ef1('Atleta','caido')], [1,False])

# num chão de mentira, em linha, com as opções de movimento de quem está no mapa: rio de 3 m na 3ª e na 4ª casa; e um degrau de 2 níveis na 2ª casa
def cam(q,chao,k): return ev("(function(){__G.forca(function(G){var u=%s,o0=R5.caminhos;R5.caminhos=function(o){window.__op=o;return o0.apply(R5,arguments)};G.caminhosDe(u);R5.caminhos=o0});var o=Object.assign({},window.__op,{x:0,z:0,mov:12,salto:16,saltoParado:8,lim:null,dificil:null,meio:null,vento:null}),c=R5.caminhos(o,function(x,z){return %s},function(){return null},7,1)['%s'];return c?[c.custo,!!(c.passo&&c.passo.salto)]:null})()"%(u_(q),chao,k))
G("%s.ef={};%s.ef={}"%(u_('Atleta'),u_('Vigor')))
RIO="{h:0,andar:!(x===2||x===3),agua:x===2||x===3,obstaculo:false}"
confere('salta a Força inteira com um passo de corrida (os outros precisam de 3 m de corrida: voltam uma casa)', [cam('Atleta',RIO,'4,0'),cam('Vigor',RIO,'4,0')[0]], [[4,True],6])
confere('escalar 2 níveis não custa a mais', [cam('Atleta',"{h:x?2:0,andar:true}",'1,0')[0],cam('Vigor',"{h:x?2:0,andar:true}",'1,0')[0]>1], [1,True])
