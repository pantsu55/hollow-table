# Etapa 12 (Tasha): Companheiro Primal, Inimigo Predileto e Adepto Elemental
exec(open('/tmp/vila/c_etapa9_base.py').read())
def fera(n): return "G.U.filter(function(u){return u.companheiroDe&&u.companheiroDe.name==='%s'})[0]"%n
T,C,M,H,P=u_('Terra'),u_('Céu'),u_('Mar'),u_('Caçador'),u_('Piromante')
FT,FC,FM=fera('Terra'),fera('Céu'),fera('Mar')
def dados(q): return G("var c=%s;return c?[c.name,c.hpMax,c.fi.ca,c.fi.armas[0].ataque,c.fi.armas[0].dano,c.fi.pp]:null"%q)
confere('a fera da terra entra na batalha', dados(FT), ['Fera da Terra de Terra',30,16,G("return %s.fi.companheiro.atk"%T),'1d8+5',15])
confere('a fera do céu', [dados(FC)[1],dados(FC)[2],dados(FC)[4],G("return %s.ef.voo.pes"%FC)], [24,16,'1d4+6',60])
confere('a fera do mar', [dados(FM)[1],dados(FM)[4],G("return %s.fi.nado"%FM),G("return !!%s.fi.armas[0].agarra"%FM)], [30,'1d6+5',60,True])
confere('Explorador Hábil e nomes do Tasha', G("return [%s.fi.predileto,%s.rec.predileto,%s.fi.adepto]"%(H,H,P)), ['1d4',3,'fogo'])
def longe():
    for i,n in enumerate(['Goblin A','Goblin B','Goblin C','Goblin D']): poe(n,12,1+2*i)
def poeF(q,x,z): G("var c=%s;c.x=%d;c.z=%d;c.px=c.x;c.pz=c.z;c.py=G.H(c.x,c.z)"%(q,x,z))
def gb(n,x,z): poe(n,x,z); G("var g=%s;g.hp=g.hpMax=200;g.ef={}"%u_(n))
longe(); poe('Terra',2,1); poeF(FT,3,1)
# esquiva no turno do dono; na vez da fera, só anda
nf=G("return %s.name"%FT)
vez('Terra'); confere('a fera começa o turno do dono esquivando', G("return !!%s.ef.esquiva"%FT), True)
vez(nf); G("G.menu()"); confere('na vez dela sem ordem: esquiva, sem ação', G("var c=%s;return [!!c.ef.esquiva,c.acao,c.bonus]"%FT), [True,False,False])
it=item('Pancada'); confere('não ataca sozinha', bool(it and it[0]), False)
# comando: vai até o alvo, carga (6 m em linha reta)
gb('Goblin A',9,1); vez('Terra'); G("%s.acao=true;%s.ataquesRest=0;G.menu()"%(T,T)); limpalog(); d20(15,15,2,2); escolhe('Comandar: Pancada'); tocaU('Goblin A'); pronto(); d20()
confere('a fera corre e acerta, gastando um ataque', [U('Goblin A')['hp']<200, G("return %s.ataquesRest"%T), G("return %s.x"%FT)], [True,1,8])
confere('a investida vale no comando', logtem('Investida'), True)
confere('com ordem não se esquiva; uma ordem por turno', G("return !!%s.ef.esquiva"%FT), False)
it=item('Comandar: Pancada'); confere('segunda ordem não', bool(it and it[0]), False)
sobra=G("return %s.mov"%FT)
vez(nf); confere('na vez dela anda só o que sobrou e não se esquiva', [G("return %s.mov"%FT)<=sobra, G("return !!%s.ef.esquiva"%FT)], [True,False])
# comando com a ação bônus; Disparada e Desengajar
gb('Goblin A',9,1); vez('Terra'); G("%s.bonus=true;G.menu()"%T); d20(15,15); escolhe('Comandar: Pancada (bônus)'); tocaU('Goblin A'); pronto(); d20()
confere('o comando bônus gasta a ação bônus', [U('Goblin A')['hp']<200, U('Terra')['bonus'], U('Terra')['acao']], [True,False,True])
longe(); vez('Terra'); G("%s.bonus=true;G.menu()"%T); escolhe('Fera: Disparada'); confere('disparada: dobra', G("return %s.mov"%FT), 16)
vez(nf); confere('e vale na vez dela', G("return %s.mov"%FT), 16)
vez('Terra'); G("%s.bonus=true;G.menu()"%T); escolhe('Fera: Desengajar'); vez(nf); confere('desengajar vale na vez dela', G("return !!%s.ef.desengajou"%FT), True)
# dono incapacitado: a fera age sozinha
G("%s.ef.paralisado={}"%T); vez(nf); G("G.menu()"); confere('dono paralisado: a fera tem ação', G("return %s.acao"%FT), True); G("delete %s.ef.paralisado"%T)
# fera do mar agarra
G("var c=%s;c.x=4;c.z=7;c.px=4;c.pz=7;c.py=G.H(4,7)"%FM); poe('Mar',3,6); gb('Goblin D',4,6); vez('Mar'); G("%s.acao=true;G.menu()"%M); d20(15,15); escolhe('Comandar: Golpe Constritor'); tocaU('Goblin D'); pronto(); d20()
confere('o golpe constritor agarra', G("var e=%s.ef.agarrado;return !!e&&e.fonte===%s"%(u_('Goblin D'),FM)), True)
# fera do céu: sem ataque de oportunidade
confere('a fera do céu tem Voo Rasante', G("return %s.fi.tracos.indexOf('rasante')>=0"%FC), True)
# morte e reviver
G("G.morre(%s)"%FT) if G("return !!G.morre") else G("var c=%s;c.hp=1;await G.dano(c,500,'cortante',null)"%FT) if False else Ga("await G.dano(%s,200,'cortante',null)"%FT); pronto()
confere('a fera caiu', G("return %s.compU.morto"%T), True)
G("var c=%s.compU;var t=%s;t.x=c.x-1;t.z=c.z;t.px=t.x;t.pz=t.z"%(T,T))
vez('Terra'); G("%s.acao=true;G.menu()"%T); n1=G("return %s.slots[1]"%T); escolhe('Reviver a fera'); pronto()
confere('reviver gasta um espaço', [G("return %s.slots[1]"%T), G("return !!%s.compU.volta"%T)], [n1-1,True])
G("%s.compU.volta=0.5"%T); vez('Terra'); confere('a fera volta inteira', G("var c=%s;return c?c.hp:null"%FT), 30)
# Inimigo Predileto
longe(); poe('Caçador',2,6); gb('Goblin C',3,6); G("%s.rec.predileto=3"%H)
nArma=G("return %s.fi.armas[0].nome"%H)
vez('Caçador'); G("var u=%s;u.acao=true;u.predTurno=null"%H); limpalog(); opcao(1); d20(15,15); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(H,u_('Goblin C'),H)); pronto(); d20()
confere('marcar gasta um uso e concentra', [G("return %s.rec.predileto"%H), G("return %s.conc&&%s.conc.efeito"%(H,H)), logtem('como Inimigo Predileto')], [2,'predileto',True])
confere('o primeiro acerto do turno leva o dado', G("return %s.predTurno===%s.turnoNum"%(H,H)), True)
limpalog(); d20(15,15); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(H,u_('Goblin C'),H)); pronto(); d20()
confere('o segundo acerto não pergunta nem gasta', G("return %s.rec.predileto"%H), 2)
G("G.fimConc(%s,null)"%H); confere('o fim da concentração tira a marca', ef1('Goblin C','predileto'), False)
G("__G.reacoes('sempre')"); 
# Adepto Elemental: fogo ignora resistência
longe(); poe('Piromante',2,3); gb('Goblin B',5,3); G("%s.fi.resist=['fogo']"%u_('Goblin B'))
vez('Piromante'); slots('Piromante'); limpalog(); d20(15,15); ev('window.__mr=Math.random;Math.random=function(){return 0}'); conj('Piromante','raio-fogo','Goblin B'); ev('Math.random=window.__mr'); d20()
confere('1 vira 2 e a resistência não vale', [200-U('Goblin B')['hp'], logtem('Adepto Elemental')], [4,True])
print('ok')
