# Revisão da etapa 17, raças (26/12/2026): cada traço pelo texto do livro (Livro do Jogador, Volo, Mordenkainen, Van Richten)
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Halfling':(1,1),'Anão':(1,2),'Orc':(1,3),'Golias':(1,4),'Kobold':(1,5),'Lagarto':(1,6),'Firbolg':(6,1),'Eladrin':(6,2),'Aasimar':(6,3),'Aarakocra':(6,4),'Gnomo':(6,5),'Bugbear':(6,6),'Flagelo':(9,1),'Caído':(9,2),'Duende':(9,3),'Renascido':(9,4),'Githzerai':(9,6),'Duergar':(9,7),'Zumbi':(12,8)}
for i,c in enumerate('ABCDEF'): P['Goblin '+c]=(2,1+i)
for i,c in enumerate('GHIJKL'): P['Goblin '+c]=(7,1+i)
def g_(x): return u_('Goblin '+x)
def zera(q):
    volta(P); G("G.U.forEach(function(u){u.rec=Object.assign({},u.fi.recursos);['revelaEm','surpresaUsada','felinaUsada','estacao','racaVoo'].forEach(function(k){delete u[k]});u.pvt=0;if(u.fi.voo)u.ef.voo={pes:u.fi.voo,nat:1}})"); vez(q); G("G.menu()")
def rec(q,k): return G("return %s.rec[%s]"%(u_(q),json.dumps(k)))
def ataca(q,t,*d,i=0,opt='null',arma=None):
    d20(*(d or (15,15))); limpalog(); Ga("window.__r=await G.atacar(%s,%s,%s,%s)"%(u_(q),u_(t),arma or '%s.fi.armas[%d]'%(u_(q),i),opt)); pronto(); d20(); return ev("window.__r&&{acerto:!!window.__r.acerto,dano:window.__r.dano||0}")
def salva(q,atr,cd,d=(10,),titulo='teste',extra='null'):
    d20(*d); limpalog(); Ga("window.__q=await G.salvaguarda(%s,'%s',%d,%s,%s)"%(u_(q),atr,cd,json.dumps(titulo),extra)); pronto(); d20(); return ev('window.__q')
def forca_d(v,f): ev("window.__rd=window.__rd||R5.d;R5.d=function(n){return n===%d?%d:window.__rd(n)}"%(f,v))
def solta_d(): ev("if(window.__rd)R5.d=window.__rd")
def alvos(*n): ev("window.__alvoR=%s"%json.dumps(list(n)))
ev("__G.reacoes('sempre')")

# Sortudo: "When you roll a 1 on an attack roll, ability check, or saving throw, you can reroll the die"; com desvantagem, só o dado que deu 1 (PHB p. 173)
zera('Halfling'); forca_d(18,20); r=G("return [G.sortudo(%s,{v:1,dados:[1,9]},-1).v,G.sortudo(%s,{v:9,dados:[1,9]},1).v,G.sortudo(%s,{v:1,dados:[1,9]},-1).v]"%(u_('Halfling'),u_('Halfling'),u_('Orc'))); confere('desvantagem (1 e 9): o 1 vira 18, vale o 9; com vantagem, 18; o orc fica com 1', r, [9,18,1])
d20(1); r=G("return G.rolaTeste(%s,'des').v"%u_('Halfling')); d20(); confere('vale também em testes de atributo', r, 18); solta_d()
# Bravura, Esperteza Gnômica, Disciplina Mental: vantagem pela condição, não pela palavra no título
salva('Halfling','sab',12,(5,15),'x',"{contra:'amedrontado'}"); a=logtem('Bravura'); salva('Halfling','sab',12,(5,15),'x',"{contra:'enfeiticado'}"); confere('Bravura só contra o medo', [a,logtem('Bravura')], [True,False])
salva('Githzerai','sab',12,(5,15),'x',"{contra:'enfeiticado'}"); confere('Disciplina Mental: encanto e medo', logtem('Disciplina Mental'), True)
r=[]
for q,k in (('Duergar','ilusao'),('Duergar','paralisado'),('Duergar','amedrontado'),('Eladrin','enfeiticado'),('Renascido','envenenado'),('Renascido','doenca')):
    salva(q,'con',12,(5,15),'x',"{contra:%s}"%json.dumps(k)); r.append(logtem('vantagem'))
confere('Duergar: ilusão e paralisia, não medo; elfo: encanto; renascido: veneno e doença', r, [True,True,False,True,True,True])
# "advantage on all Intelligence, Wisdom, and Charisma saving throws against magic", também na salvaguarda repetida no fim do turno
zera('Gnomo'); G("G.poeEf(%s,'paralisado',{fonte:%s,deMagia:1,salva:{atr:'sab',cd:12,quando:'fim',nome:'Imobilizar Pessoa'}})"%(u_('Gnomo'),g_('K'))); limpalog(); d20([4,17]); Ga("await G.gatilhos(%s,'fim')"%u_('Gnomo')); pronto(); d20(); confere('Esperteza Gnômica na salvaguarda repetida', [logtem('Esperteza Gnômica'),ef1('Gnomo','paralisado')], [True,False])
# "magic can't put you to sleep" (elfo, renascido)
confere('não dormem com magia', G("return [%s].map(G.naoDorme)"%','.join(u_(n) for n in ['Eladrin','Renascido','Gnomo'])), [True,True,False])
# Renascido: "You have advantage on death saving throws"; "roll a d6 [...] and add the number on the d6 to the check"
zera('Renascido'); G("%s.hp=0"%u_('Renascido')); limpalog(); Ga("await G.salvaContraMorte(%s)"%u_('Renascido')); pronto(); confere('vantagem contra a morte', logtem('Natureza Imortal'), True)
zera('Renascido'); forca_d(4,6); r=Ga("window.__t=await G.reforcoTeste(%s,'atletismo',4,{v:8,dados:[8],vant:0})"%u_('Renascido')); solta_d(); confere('Vida Passada: 1d6 no teste (proficiência vezes)', [ev('window.__t'),rec('Renascido','vidaPassada')], [4,2])
# Resistência da Pedra: "When you take damage" (de qualquer fonte), 1d12 + Constituição
zera('Golias'); forca_d(5,12); G("%s.reacao=true"%u_('Golias')); h=hp('Golias'); Ga("await G.dano(%s,20,'fogo')"%u_('Golias')); pronto(); solta_d(); con=G("return R5.mod(%s.fi.atr.con)"%u_('Golias')); confere('corta dano de magia ou de fogo', [h-hp('Golias'),rec('Golias','pedraGolias')], [20-5-con,0]); confere('resistência a frio', G("return (%s.fi.resist||[]).indexOf('frio')>=0"%u_('Golias')), True)
G("G.descansa(%s,'curto')"%u_('Golias')); confere('volta no descanso curto', rec('Golias','pedraGolias'), 1)
# Agressivo: "You must end this move closer to the enemy than you started"
zera('Orc'); poe('Orc',1,8); G("G.U.forEach(function(o){if(o.team==='b'&&o.name!=='Zumbi'){o.x=13;o.z=o.i%8}})"); poe('Zumbi',9,8); G("G.menu()"); m0=G("return %s.mov"%u_('Orc')); escolhe('Agressivo'); ok=G("return [!!G.casasAgressivo(%s)['0,8'],!!G.casasAgressivo(%s)['5,8']]"%(u_('Orc'),u_('Orc'))); toca(5,8); pronto(); confere('só casas mais perto do inimigo; não gasta o deslocamento', [ok,(U('Orc')['x'],U('Orc')['z']),G("return %s.mov"%u_('Orc')),U('Orc')['bonus']], [[False,True],(5,8),m0,False])
# Rastejar Implorando: "your allies gain advantage on attack rolls against enemies within 10 feet of you that you can see", até o fim do próximo turno
zera('Kobold'); G("G.menu()"); escolhe('Rastejar Implorando'); pronto(); v=lambda q,t: G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false).pos.indexOf('Rastejar Implorando')>=0"%(u_(q),u_(t),u_(q)))
a=[v('Golias','Goblin D'),v('Kobold','Goblin E')]; poe('Goblin D',5,4); confere('conta onde o inimigo está agora, e não vale para o próprio kobold', a+[v('Golias','Goblin D')], [True,False,False])
fim('Kobold'); a=ef1('Kobold','rastejando'); vez('Kobold'); b1=ef1('Kobold','rastejando'); fim('Kobold'); confere('dura até o fim do próximo turno', [a,b1,ef1('Kobold','rastejando')], [True,True,False])
confere('luz do sol: desvantagem no ataque e na Percepção', [G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false).neg.indexOf('luz do sol')>=0"%(u_('Kobold'),g_('E'),u_('Kobold'))),G("return G.ppDe(%s)-%s.fi.pp"%(u_('Kobold'),u_('Kobold')))], [True,-5])
# Mandíbulas Famintas: só gasta acertando; PV temporários = Constituição
zera('Lagarto'); d20(2,2); escolhe('Mandíbulas Famintas'); tocaU('Goblin F'); pronto(); a=[U('Lagarto')['bonus'],rec('Lagarto','mandibulas')]; G("%s.bonus=true;G.menu()"%u_('Lagarto')); d20(18,18); escolhe('Mandíbulas Famintas'); tocaU('Goblin F'); pronto(); d20(); confere('errou: gasta a ação bônus, não o uso; acertou: PV temporários', [a,rec('Lagarto','mandibulas'),G("return %s.pvt"%u_('Lagarto'))], [[False,1],0,G("return Math.max(1,R5.mod(%s.fi.atr.con))"%u_('Lagarto'))]); confere('nada 9 m', G("return %s.fi.nado"%u_('Lagarto')), 30)
# Passo Oculto: "until you attack, make a damage roll, or force someone to make a saving throw"
zera('Firbolg'); escolhe('Passo Oculto'); pronto(); a=ef1('Firbolg','invisivel'); ataca('Firbolg','Goblin G'); confere('invisível até atacar', [a,ef1('Firbolg','invisivel')], [True,False])
# Passo Feérico: 9 m, uma vez por descanso curto; a estação no 3º nível (CD 8 + proficiência + Carisma); não é a magia Passo Nebuloso
confere('eladrin não ganha também o Passo Nebuloso', G("return (%s.fi.racaMagias||[]).length"%u_('Eladrin')), 0)
zera('Eladrin'); poe('Goblin G',5,6); poe('Goblin H',4,5); opcao('outono'); casa('4,6'); ev("window.__variosR=[['Goblin G','Goblin H']]"); d20(1,1); escolhe('Passo Feérico'); pronto(); d20(); confere('outono: até duas criaturas a 3 m enfeitiçadas', [(U('Eladrin')['x'],U('Eladrin')['z']),ef1('Goblin G','enfeiticado'),ef1('Goblin H','enfeiticado'),rec('Eladrin','passoFeerico')], [(4,6),True,True,0])
zera('Eladrin'); opcao('inverno'); casa('4,7'); alvos('Goblin H'); d20(1); escolhe('Passo Feérico'); pronto(); d20(); confere('inverno: amedronta quem estava a 1,5 m', ef1('Goblin H','amedrontado'), True)
zera('Eladrin'); poe('Goblin G',5,7); h=hp('Goblin G'); opcao('verao'); casa('4,7'); escolhe('Passo Feérico'); pronto(); confere('verão: fogo igual ao Carisma (mínimo 1) a 1,5 m', h-hp('Goblin G'), max(1,G("return R5.mod(%s.fi.atr.car)"%u_('Eladrin'))))
zera('Eladrin'); opcao('primavera','Aasimar'); casa('4,7'); escolhe('Passo Feérico'); pronto(); confere('primavera: o aliado vai no lugar', [(U('Aasimar')['x'],U('Aasimar')['z']),(U('Eladrin')['x'],U('Eladrin')['z'])], [(4,7),(6,2)])
# Aasimar: 1 minuto; asas; "once on each of your turns [...] when you deal damage to it with an attack or a spell"; Mãos Curativas escolhe quem
zera('Aasimar'); escolhe('Alma Radiante'); pronto(); e=G("var e=%s.ef;return [e.revelacao.dur.n,e.voo&&e.voo.pes]"%u_('Aasimar')); h=hp('Goblin I'); r1=ataca('Aasimar','Goblin I'); a=logtem('Alma Radiante'); r2=ataca('Aasimar','Goblin I'); confere('10 rodadas, voo de 9 m, +5 uma vez por turno', [e,a,logtem('Alma Radiante')], [[10,30],True,False])
G("%s.bonus=true;G.menu()"%u_('Aasimar')); escolhe('Encerrar Alma Radiante'); pronto(); confere('encerrada: as asas somem', [ef1('Aasimar','revelacao'),ef1('Aasimar','voo'),rec('Aasimar','revelacao')], [False,False,0])
zera('Aasimar'); G("%s.hp=2;%s.hp=3;G.menu()"%(u_('Eladrin'),u_('Aarakocra'))); escolhe('Mãos Curativas'); tocaU('Aarakocra'); pronto(); confere('Mãos Curativas em quem o jogador escolhe: 5 PV', [hp('Aarakocra'),hp('Eladrin'),rec('Aasimar','maosCura')], [8,2,0])
# Flagelo: "at the end of each of your turns, you and each creature within 10 feet of you take radiant damage equal to half your level (rounded up)"
zera('Flagelo'); escolhe('Consumo Radiante'); pronto(); h=[hp('Goblin G'),hp('Caído'),hp('Renascido'),hp('Flagelo')]; fim('Flagelo'); confere('3 radiante em quem está a 3 m, aliados também; ele e o Caído resistem', [h[0]-hp('Goblin G'),h[1]-hp('Caído'),h[2]-hp('Renascido'),h[3]-hp('Flagelo')], [3,1,0,1])
# Caído: "other creatures within 10 feet of you that can see you" (aliados também), Carisma, até o fim do próximo turno
zera('Caído'); d20(*([1]*12)); escolhe('Mortalha Necrótica'); pronto(); d20(); confere('amedronta também os aliados que o veem', [ef1('Goblin H','amedrontado'),ef1('Duende','amedrontado'),ef1('Goblin A','amedrontado')], [True,True,False])
# Fúria dos Pequenos: criatura maior; uma vez por descanso curto; ataque ou magia
zera('Duende'); poe('Zumbi',10,3); poe('Goblin I',10,2); r=ataca('Duende','Goblin I'); a=logtem('Fúria dos Pequenos'); r=ataca('Duende','Zumbi'); b1=logtem('Fúria dos Pequenos'); ataca('Duende','Zumbi'); confere('não contra outro Pequeno; +5 no zumbi, uma vez', [a,b1,logtem('Fúria dos Pequenos'),rec('Duende','furiaPeq')], [False,True,False,0])
zera('Duende'); opcao('nao'); poe('Zumbi',10,3); ataca('Duende','Zumbi'); confere('dá para guardar', rec('Duende','furiaPeq'), 1)
# Ataque Surpresa: só contra quem está surpreendido (marca da preparação), no primeiro turno, uma vez por combate; sair do esconderijo não basta
zera('Bugbear'); G("%s.turnoNum=0;%s.turnoNum=1"%(g_('L'),u_('Bugbear'))); G("%s.ef.escondido={cd:20,x:6,z:6,r:1}"%u_('Bugbear')); ataca('Bugbear','Goblin L'); a=logtem('Ataque Surpresa'); G("%s.ef.surpreso={}"%g_('L')); ataca('Bugbear','Goblin L'); b1=logtem('Ataque Surpresa'); ataca('Bugbear','Goblin L'); confere('2d6 só contra surpreendido, uma vez', [a,b1,logtem('Ataque Surpresa')], [False,True,False]); G("delete %s.ef.surpreso"%g_('L'))
# magias da raça: círculo certo, um uso por descanso longo, sem os espaços da classe; as reações gastam o uso
zera('Githzerai'); confere('Escudo Arcano do githzerai: um uso', [rec('Githzerai','raca_escudo'),G("return G.circulosPossiveis(%s,'escudo')"%u_('Githzerai'))], [1,[1]]); G("%s.reacao=true"%u_('Githzerai')); poe('Goblin K',10,6); ca0=G("return G.ca(%s)"%u_('Githzerai')); d20(ca0-3); Ga("await G.atacar(%s,%s,{id:'x',nome:'x',alcance:5,ataque:4,dano:'1d4',tipo:'cortante'})"%(g_('K'),u_('Githzerai'))); pronto(); d20(); confere('a reação gasta o uso, e acabou', [rec('Githzerai','raca_escudo'),G("%s.slots={1:4};return G.circulosPossiveis(%s,'escudo')"%(u_('Githzerai'),u_('Githzerai')))], [0,[]])
G("%s.slots={};G.descansa(%s,'curto')"%(u_('Githzerai'),u_('Githzerai'))); a=rec('Githzerai','raca_escudo'); G("G.descansa(%s,'longo')"%u_('Githzerai')); confere('volta só no descanso longo', [a,rec('Githzerai','raca_escudo')], [0,1])
# Magia Duergar: Aumentar/Reduzir "on yourself once with this trait, using only the spell's enlarge option"; Invisibilidade "on yourself"; "you can't cast them while you're in direct sunlight"
zera('Duergar'); D_=u_('Duergar'); m=lambda k: G("return G.motivoConjura(%s,G.mgDe(%s,'%s'))"%(D_,D_,k)); a=[bool(m('aumentar-reduzir')),bool(m('invisibilidade'))]; G("G.trocaLuzBat('noite')"); confere('de dia, não; à noite, sim', [a,bool(m('aumentar-reduzir')),bool(m('invisibilidade'))], [[True,True],False,False])
confere('só em si', G("return ['aumentar-reduzir','invisibilidade'].map(function(k){return G.alvosValidos(%s,{tipo:'magia',id:k}).map(function(o){return o.name})})"%D_), [['Duergar'],['Duergar']])
opcao('red'); limpalog(); conj('Duergar','aumentar-reduzir'); confere('só aumenta, e gasta o uso', [G("return %s.ef.aumentado&&%s.ef.aumentado.k"%(D_,D_)),rec('Duergar','raca_aumentar-reduzir'),G("return G.circulosPossiveis(%s,'aumentar-reduzir')"%D_)], ['aum',0,[]])
zera('Duergar'); conj('Duergar','invisibilidade'); confere('Invisibilidade em si', [ef1('Duergar','invisivel'),rec('Duergar','raca_invisibilidade')], [True,0]); G("G.trocaLuzBat('dia')"); confere('o sol não desfaz o que já foi conjurado', ef1('Duergar','invisivel'), True)
# Psiônica Githzerai: "they don't require components": o Silêncio não impede o Escudo Arcano da raça
zera('Githzerai'); Z_=u_('Githzerai'); si=lambda q: bool(G("return G.motivoConjura(%s,G.mgDe(%s,'escudo'))"%(u_(q),Z_))); G("[%s,%s].forEach(function(u){G.magico().push({tipo:'silencio',x:u.x,z:u.z,dono:u})})"%(Z_,D_)); confere('dentro do Silêncio: o githzerai conjura, os outros não', [si('Githzerai'),si('Duergar')], [False,True]); G("G.magico().length=0")
