# Revisão da etapa 17, raças do segundo mapa (26/12/2026), pelo texto do livro
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Vermelho':(2,1),'Negro':(2,2),'Meio-Orc':(2,3),'Diabo':(2,4),'Drow':(2,5),'Hobgoblin':(2,6),'Lebre':(2,7),'Casco':(2,8),'Corvo':(1,9),'Gata':(3,9),'Braços':(5,9),'Kobold':(7,9),'Vampiro':(9,9),'Aranha':(1,10),'Bosque':(3,10),'Pequeno':(8,2),'Pedra':(8,4),'Peixe':(8,6),'Zumbi':(12,5)}
for i,c in enumerate('ABCDEFGH'): P['Goblin '+c]=(5,1+i)
def g_(x): return u_('Goblin '+x)
def zera(q):
    volta(P); G("G.U.forEach(function(u){u.rec=Object.assign({},u.fi.recursos);['felinaUsada','mortes0'].forEach(function(k){delete u[k]});u.pvt=0;if(u.fi.voo)u.ef.voo={pes:u.fi.voo,nat:1}})"); vez(q); G("G.menu()")
def rec(q,k): return G("return %s.rec[%s]"%(u_(q),json.dumps(k)))
def ataca(q,t,*d,i=0,opt='null',arma=None):
    d20(*(d or (15,15))); limpalog(); Ga("window.__r=await G.atacar(%s,%s,%s,%s)"%(u_(q),u_(t),arma or '%s.fi.armas[%d]'%(u_(q),i),opt)); pronto(); d20(); return ev("window.__r&&!!window.__r.acerto")
def salva(q,atr,cd,d=(10,),titulo='teste',extra='null'):
    d20(*d); limpalog(); Ga("window.__q=await G.salvaguarda(%s,'%s',%d,%s,%s)"%(u_(q),atr,cd,json.dumps(titulo),extra)); pronto(); d20(); return ev('window.__q')
def forca_d(v,f): ev("window.__rd=window.__rd||R5.d;R5.d=function(n){return n===%d?%d:window.__rd(n)}"%(f,v))
def solta_d(): ev("if(window.__rd)R5.d=window.__rd")
MORDE="%s.fi.armas.filter(function(a){return a.id==='mordidaVamp'})[0]"%u_('Vampiro')
ev("__G.reacoes('sempre')")

# Resistência Implacável: "reduced to 0 hit points but not killed outright"; "until you finish a long rest"
zera('Meio-Orc'); G("%s.hp=3"%u_('Meio-Orc')); Ga("await G.dano(%s,5,'cortante')"%u_('Meio-Orc')); pronto(); G("G.descansa(%s,'curto')"%u_('Meio-Orc')); confere('1 PV; o descanso curto não devolve', [hp('Meio-Orc'),rec('Meio-Orc','implacavel')], [1,0]); G("G.descansa(%s,'longo')"%u_('Meio-Orc')); confere('o longo devolve', rec('Meio-Orc','implacavel'), 1)
zera('Meio-Orc'); G("%s.hp=3"%u_('Meio-Orc')); Ga("await G.dano(%s,3+%s.hpMax,'cortante')"%(u_('Meio-Orc'),u_('Meio-Orc'))); pronto(); confere('morte na hora não dá chance', [U('Meio-Orc')['hp'],rec('Meio-Orc','implacavel')], [0,1])
# Salvar as Aparências: ataque, teste ou salvaguarda; +1 por aliado que vê a até 9 m; uma vez por descanso curto
zera('Hobgoblin'); n=min(5,G("return G.maisAparencias(%s)"%u_('Hobgoblin'))); ca=G("return G.ca(%s)"%g_('F')); at=G("return %s.fi.armas[0].ataque"%u_('Hobgoblin')); poe('Goblin F',3,6); r=ataca('Hobgoblin','Goblin F',ca-at-n); confere('no ataque: +%d e acerta'%n, [r,rec('Hobgoblin','aparencias')], [True,0])
zera('Hobgoblin'); confere('na salvaguarda', [salva('Hobgoblin','sab',12,(12-n-G("return %s.fi.salvBonus.sab"%u_('Hobgoblin')),)),rec('Hobgoblin','aparencias')], [True,0]); G("G.descansa(%s,'curto')"%u_('Hobgoblin')); confere('volta no descanso curto', rec('Hobgoblin','aparencias'), 1)
Ga("window.__t=await G.reforcoTeste(%s,'atletismo',%d,{v:8,dados:[8],vant:0})"%(u_('Hobgoblin'),n)); confere('no teste de atributo', ev('window.__t'), n)
# Gatilho de Lebre: a proficiência entra uma vez só na iniciativa; Pés com Sorte: não vale caído
confere('iniciativa: Destreza + proficiência', G("return %s.ini-%s.iniD"%(u_('Lebre'),u_('Lebre'))), G("return R5.mod(%s.fi.atr.des)+%s.fi.prof"%(u_('Lebre'),u_('Lebre'))))
zera('Lebre'); des=G("return %s.fi.salvBonus.des"%u_('Lebre')); forca_d(2,4); a=salva('Lebre','des',12,(10-des,)); G("%s.reacao=true;G.poeEf(%s,'caido',{})"%(u_('Lebre'),u_('Lebre'))); b1=salva('Lebre','des',12,(10-des,)); solta_d(); confere('Pés com Sorte: +1d4 com a reação; caído, não', [a,b1], [True,False])
# Salto de Coelho: "without provoking opportunity attacks"; proficiência vezes por descanso longo
zera('Lebre'); poe('Goblin G',3,7); m0=G("return %s.mov"%u_('Lebre')); escolhe('Salto de Coelho'); toca(2,4) if False else toca(1,5); pronto(); confere('salta 3 casas sem ataque de oportunidade', [(U('Lebre')['x'],U('Lebre')['z']),logtem('oportunidade'),G("return %s.mov"%u_('Lebre'))==m0,rec('Lebre','coelho')], [(1,5),False,True,2])
# Defesa da Carapaça
zera('Casco'); ca0=G("return G.ca(%s)"%u_('Casco')); escolhe('Recolher na carapaça'); pronto(); L=G("return G.paginaPrincipal(%s).L.map(function(i){return i.rot})"%u_('Casco')); confere('+4 de CA; só dá para sair', [G("return G.ca(%s)"%u_('Casco'))-ca0,L], [4,['Sair da carapaça','Encerrar turno']])
r=[]
for atr in ('for','con','des'): salva('Casco',atr,12,([5,15],)); r.append([logtem('vantagem: carapaça'),logtem('desvantagem: carapaça')])
confere('vantagem em Força e Constituição, desvantagem em Destreza', [r[0][0],r[1][0],r[2][1]], [True,True,True])
poe('Goblin H',3,8); G("%s.reacao=true"%u_('Casco')); limpalog(); Ga("await G.andar(%s,G.caminhosDe(%s)['6,8'])"%(g_('H'),g_('H'))); pronto(); confere('sem reações', logtem('Casco faz um ataque'), False)
fim('Casco'); vez('Casco'); G("G.menu()"); escolhe('Sair da carapaça'); pronto(); confere('sai com a ação bônus, de pé', [ef1('Casco','carapaca'),ef1('Casco','caido'),U('Casco')['bonus'],U('Casco')['acao']], [False,False,False,True])
# Bênção da Rainha Corvo: resistência a todo dano até o começo do próximo turno; não soma com outra resistência
zera('Corvo'); casa('4,9'); escolhe('Bênção da Rainha Corvo'); toca(4,9); pronto(); h=hp('Corvo'); Ga("await G.dano(%s,10,'fogo')"%u_('Corvo')); Ga("await G.dano(%s,8,'necrótico')"%u_('Corvo')); pronto(); confere('metade do fogo (5) e do necrótico (4, uma vez só)', [(U('Corvo')['x'],U('Corvo')['z']),h-hp('Corvo')], [(4,9),9]); vez('Corvo'); confere('acaba no começo do próximo turno', ef1('Corvo','corvo'), False)
# Agilidade Felina: "you can double your speed until the end of the turn" (a Disparada soma o deslocamento dobrado); escala sem teste
zera('Gata'); m0=G("return %s.mov"%u_('Gata')); escolhe('Agilidade Felina'); pronto(); m1=G("return %s.mov"%u_('Gata')); escolhe('Disparada'); pronto(); confere('6, 12 e, disparando, 24 casas', [m0,m1,G("return %s.mov"%u_('Gata')),G("return !!%s.fi.escalada"%u_('Gata'))], [6,12,24,True]); fim('Gata'); confere('acaba no fim do turno', ef1('Gata','felina'), False)
# Mordida Vampírica: vantagem com metade dos PV ou menos; escolhe curar ou somar; não em morto-vivo; proficiência vezes
zera('Vampiro'); poe('Goblin G',9,8); mx=U('Vampiro')['hpMax']; v=lambda: G("return G.vantagemDe(%s,%s,%s,false).v"%(u_('Vampiro'),g_('G'),MORDE)); G("%s.hp=%d"%(u_('Vampiro'),mx-1)); a=v(); G("%s.hp=%d"%(u_('Vampiro'),mx//2)); confere('vantagem só com metade ou menos', [a,v()], [0,1])
h=hp('Vampiro'); hg=hp('Goblin G'); opcao('cura'); ataca('Vampiro','Goblin G',[15,16],arma=MORDE); confere('cura o dano perfurante causado', [hp('Vampiro')-h==hg-hp('Goblin G'),rec('Vampiro','vampirica')], [True,2])
hg=hp('Goblin G'); opcao('vigor'); ataca('Vampiro','Goblin G',[15,16],arma=MORDE); q=hg-hp('Goblin G'); ataca('Vampiro','Goblin G',15,i=0); confere('ou soma ao próximo ataque, uma vez', [logtem('soma %d ao ataque'%q),ef1('Vampiro','vigorVamp')], [True,False])
zera('Vampiro'); poe('Zumbi',9,8); G("%s.hp=5"%u_('Vampiro')); ataca('Vampiro','Zumbi',[18,18],arma=MORDE); confere('morto-vivo não alimenta', [hp('Vampiro'),rec('Vampiro','vampirica')], [5,3])
# magias da raça: "as a 2nd-level spell" (3d10), uma vez por descanso longo e sem os espaços de quem conjura
zera('Diabo'); G("%s.reacao=true"%u_('Diabo')); confere('Repreensão Infernal no 2º círculo: 3d10', G("return [G.mgDe(%s,'repreensao-infernal').dano,G.espacoDe(%s,'repreensao-infernal')]"%(u_('Diabo'),u_('Diabo'))), ['3d10',2]); poe('Goblin D',3,4); G("%s.slots={1:2,2:2}"%u_('Diabo')); Ga("await G.dano(%s,3,'cortante',%s)"%(u_('Diabo'),g_('D'))); pronto(); a=[rec('Diabo','raca_repreensao-infernal'),G("return %s.slots[2]"%u_('Diabo'))]; confere('gasta o uso, não o espaço; depois acabou', [a,G("return G.temEspaco(%s,'repreensao-infernal')"%u_('Diabo'))], [[0,2],False])
confere('Magia do Elfo da Floresta: Passos Longos e Passos sem Pegadas (Xanathar, p. 75)', sorted(G("return %s.fi.racaMagias"%u_('Bosque'))), ['passos-longos','passos-sem-pegadas'])
# Sopro: 8 + Constituição + proficiência; volta no descanso curto
zera('Vermelho'); confere('CD do sopro', G("return %s.fi.sopro.cd-8-%s.fi.prof-R5.mod(%s.fi.atr.con)"%((u_('Vermelho'),)*3)), 0); G("%s.rec.soproRaca=0;G.descansa(%s,'curto')"%(u_('Vermelho'),u_('Vermelho'))); confere('volta no descanso curto', rec('Vermelho','soproRaca'), 1)
confere('nadam: o locathah (9 m)', G("return %s.fi.nado"%u_('Peixe')), 30)
# Resistência de Leviatã: enfeitiçado, amedrontado, paralisado, envenenado, atordoado e sono
r=[]
for k in ('enfeiticado','amedrontado','paralisado','envenenado','atordoado','caido'): salva('Peixe','sab',12,([5,15],),'x',"{contra:'%s'}"%k); r.append(logtem('Resistência de Leviatã'))
confere('Leviatã', r, [True,True,True,True,True,False])
# a classe também conhece a magia da raça: o uso de graça (2º círculo) e, além dele, o espaço do pacto (3º)
zera('Diabo'); G("G.trocaUnidade(%s,{cls:'bruxo',sub:'corruptor',race:'tiferino',sr:'asmodeus',lvl:5,magias:['hellish-rebuke','hex'],nome:'Bruxo'})"%u_('Diabo')); B_=u_('Diabo'); RI='repreensao-infernal'
estado=lambda: G("return [G.circulosPossiveis(%s,'%s'),G.mgDe(%s,'%s').dano,%s.rec['raca_%s'],%s.slots[3]]"%(B_,RI,B_,RI,B_,RI,B_)); a=estado(); G("G.gastaEspaco(%s,G.mgDe(%s,'%s'))"%(B_,B_,RI)); b1=estado(); G("G.gastaEspaco(%s,G.mgDe(%s,'%s'))"%(B_,B_,RI)); c1=estado()
confere('bruxo tiefling: primeiro o uso da raça (3d10), depois os espaços do pacto (4d10)', [a,b1,c1], [[[2,3],'3d10',1,2],[[3],'4d10',0,2],[[3],'4d10',0,1]])
