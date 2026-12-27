# Etapa 15, 2ª parte: invocações que faltavam, Pacto da Corrente e Recipiente do Gênio
exec(open('/tmp/vila/c_etapa9_base.py').read())
def zera(q):
    G("G.U.slice().forEach(function(u){if(u.forma)u.forma&&0;if(u.familiar)return;Object.assign(u.rec,u.fi.recursos);u.hp=u.hpMax;u.pvt=0;if(u.conc)G.fimConc(u,null);if(u.team==='b')u.hp=u.hpMax=200;u.ef={};u.reacao=true})"); slots(q); vez(q)
def lance(nome,alvo=None):
    G("G.menu()"); escolhe(nome)
    if alvo: tocaU(alvo)
    pronto()
def it(nome):
    G("G.menu()"); r=item(nome); return bool(r and r[0])
ev("__G.reacoes('sempre')")

def P(n,k): return G('return %s.%s'%(u_(n),k))
def slotsW(q): G("%s.slots={3:2};%s.slotsMax={3:2}"%(u_(q),u_(q)))
def vz(q):
    zera(q); slotsW(q)
def nsl(q): return G("return %s.slots[3]"%u_(q))
def adj(a,b,dx=1,dz=0):
    G("var a=%s,g=%s;g.x=g.px=a.x+%d;g.z=g.pz=a.z+%d;g.py=G.H(g.x,g.z);G.checaVisao()"%(u_(a),u_(b),dx,dz))
casaDe={n:G("return [%s.x,%s.z]"%(u_(n),u_(n))) for n in N}
def volta_casas():
    for n,(x,z) in casaDe.items(): G("var g=%s;g.x=g.px=%d;g.z=g.pz=%d;g.py=G.H(%d,%d)"%(u_(n),x,z,x,z))

# ---------- à vontade e uma vez com espaço do pacto
vz('Sombras'); limpalog(); conj('Sombras','detectar-magia')
confere('Visão Mística: sem gastar espaço', [nsl('Sombras'), logtem('à vontade'), ef1('Sombras','detectaMagia')], [2,True,True])
vz('Maldições'); conj('Maldições','vitalidade-falsa')
v=P('Maldições','pvt')
confere('Vigor Infernal: Vitalidade Falsa de 1º círculo, sem espaço', [nsl('Maldições'), 5<=v<=8], [2,True])
G("%s.slots={3:0}"%u_('Maldições'))
confere('à vontade funciona sem espaços', G("return [G.circulosPossiveis(%s,'vitalidade-falsa'),G.temEspaco(%s,'vitalidade-falsa')]"%(u_('Maldições'),u_('Maldições'))), [[1],True])
vz('Ladrão'); limpalog(); d20(2,2,2); conj('Ladrão','perdicao','Goblin F'); d20()
confere('Ladrão dos Cinco Destinos: gasta espaço do pacto e o uso', [nsl('Ladrão'), G("return %s.rec.ladrao"%u_('Ladrão')), G("return G.circulosPossiveis(%s,'perdicao')"%u_('Ladrão'))], [1,0,[]])
confere('perdição aplicada', ef1('Goblin F','perdicao') or G("return !!%s.conc"%u_('Ladrão')), True)
vz('Ladrão'); G("%s.slots={3:0}"%u_('Ladrão'))
confere('sem espaço, não sai', G("return G.circulosPossiveis(%s,'lentidao')"%u_('Ladrão')), [])

# ---------- Um com as Sombras
vz('Sombras'); volta_casas(); limpalog(); lance('Um com as Sombras')
confere('Sombras: invisível', [ef1('Sombras','invisivel'), P('Sombras','acao')], [True,False])
confere('bônus não acaba', ef1('Sombras','invisivel'), True)
G("%s.acao=true;G.menu()"%u_('Sombras')); confere('não repete invisível', it('Um com as Sombras'), False)
x,z=casaDe['Sombras']; Ga("var c=G.caminhosDe(%s)['%d,%d'];await G.andar(%s,c)"%(u_('Sombras'),x,z-1,u_('Sombras'))); pronto()
confere('andar acaba', [ef1('Sombras','invisivel'), logtem('andou')], [False,True])
vz('Sombras'); volta_casas(); confere('item disponível na penumbra', it('Um com as Sombras'), True); lance('Um com as Sombras'); G("var u=%s;u.turnoNum++;u.acao=true"%u_('Sombras')); G("var e=%s.ef.invisivel;e.sombras={a:true,e:false,x:%s.x,z:%s.z}"%(u_('Sombras'),u_('Sombras'),u_('Sombras')))
d20(10,10); Ga("await G.conjurar(%s,'rajada-mistica',%s)"%(u_('Sombras'),u_('Goblin B'))); pronto(); d20()
G("var u=%s;u.acao=false;G.menu()"%u_('Sombras')); Ga("await G.conjurar(%s,'rajada-mistica',%s)"%(u_('Sombras'),u_('Goblin B'))); pronto()
confere('usar a ação acaba', ef1('Sombras','invisivel'), False)

# ---------- Manto de Moscas
vz('Sombras'); volta_casas(); lance('Manto de Moscas')
confere('Manto ligado, um uso gasto', [ef1('Sombras','moscas'), G("return %s.rec.moscas"%u_('Sombras')), P('Sombras','bonus')], [True,0,False])
car=G("return %s.fi.brux.car"%u_('Sombras'))
limpalog(); G("var g=%s;g.hp=g.hpMax=200"%u_('Goblin B')); Ga("await G.inicioDeTurno(%s)"%u_('Goblin B')); pronto()
confere('quem começa a 1,5 m sofre o Carisma', [200-hp('Goblin B'), logtem('Manto de Moscas')], [car,True])
limpalog(); G("var g=%s;g.hp=g.hpMax=200"%u_('Goblin F')); Ga("await G.inicioDeTurno(%s)"%u_('Goblin F')); pronto()
confere('longe não sofre', 200-hp('Goblin F'), 0)
G("G.poeEf(%s,'atordoado',{})"%u_('Sombras'))
confere('incapacitado desfaz', ef1('Sombras','moscas'), False)

# ---------- Sinal de Mau Agouro + Maldição Enlouquecedora
vz('Maldições'); volta_casas(); limpalog()
confere('sem amaldiçoado, sem item', it('Maldição Enlouquecedora'), False)
opcao('dano'); d20(2,2,2); conj('Maldições','rogar-maldicao','Goblin D'); d20()
confere('Mau Agouro: uso e espaço', [nsl('Maldições'), G("return %s.rec.agouro"%u_('Maldições')), ef1('Goblin D','maldicao')], [1,0,True])
if not ef1('Goblin D','maldicao'):
    print(ev('window.__LOG')[-8:])
G("var u=%s;u.bonus=true;G.menu()"%u_('Maldições')); lance('Maldição Enlouquecedora','Goblin D')
car=G("return %s.fi.brux.car"%u_('Maldições'))
confere('psíquico no amaldiçoado e no vizinho', [200-hp('Goblin D'), 200-hp('Goblin E'), 200-hp('Goblin F')], [car,car,0])

# ---------- Tumba de Levistus
vz('Levistus'); volta_casas(); vez('Goblin H'); G("var u=%s;u.hp=30;u.reacao=true"%u_('Levistus')); limpalog()
Ga("await G.dano(%s,20,'fogo',%s)"%(u_('Levistus'),u_('Goblin H'))); pronto()
confere('a Tumba absorve o dano que a chamou, sem dobrar', [hp('Levistus'), P('Levistus','pvt'), G("return %s.rec.tumba"%u_('Levistus'))], [30,30,0])
confere('no gelo: incapacitado', [ef1('Levistus','tumba'), G("return G.podeAgir(%s)"%u_('Levistus'))], [True,False])
Ga("await G.dano(%s,5,'fogo',%s)"%(u_('Levistus'),u_('Goblin H'))); pronto()
confere('depois, vulnerável a fogo', P('Levistus','pvt'), 20)
G("G.fimDeTurno"); Ga("await G.fimDeTurno(%s)"%u_('Levistus')); pronto()
confere('o gelo acaba no fim do turno seguinte e leva os PV temporários', [ef1('Levistus','tumba'), P('Levistus','pvt'), hp('Levistus')], [False,0,30])

# ---------- Repreensão do Talismã
vz('Talismã'); volta_casas(); adj('Talismã','Goblin I'); limpalog(); vez('Goblin I')
d20(19,19); faces(1); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin I'),u_('Talismã'),u_('Goblin I'))); pronto(); d20(); semfaces()
pb=G("return %s.fi.brux.pb"%u_('Talismã'))
confere('Repreensão: dano e empurrão de 3 m', [200-hp('Goblin I'), G("return %s.x-%s.x"%(u_('Goblin I'),u_('Talismã')))], [pb,3])
confere('gastou a reação', P('Talismã','reacao'), False)

# ---------- Pacto da Corrente
vz('Corrente'); volta_casas()
for k in ['cr_imp','cr_pseudodragon','cr_quasit','cr_sprite']:
    ok=G("%s.famModo='voo';var f=G.poeFamiliar(%s,%s);return !!f&&f.fi.armasFam.length>0&&(f.fi.tracosR||[]).indexOf('Resistência à Magia')>=0||%s==='cr_sprite'&&!!f"%(u_('Corrente'),u_('Corrente'),json.dumps(k),json.dumps(k)))
    confere('chama '+k, ok, True)
cd=G("return %s.fi.conjurador.cd"%u_('Corrente'))
G("G.poeFamiliar(%s,'cr_imp')"%u_('Corrente'))
def F(js): return G("var f=G.familiarDe(%s);return %s"%(u_('Corrente'),js))
confere('Investidura: voo, ataques mágicos, CD do bruxo', F("[f.fi.voo,f.fi.armasFam[0].magica,f.fi.armasFam[0].veneno.cd]"), [40,1,cd])
confere('diabrete enxerga como o diabo', F("!!f.ef.visaoDiabo"), True)
def poeFam(dx=1,dz=0): G("var a=%s,f=G.familiarDe(a);f.x=f.px=a.x+%d;f.z=f.pz=a.z+%d;f.py=G.H(f.x,f.z);G.checaVisao()"%(u_('Corrente'),dx,dz))
# ataque no lugar do do bruxo
poeFam(2,0); G("var f=G.familiarDe(%s),g=%s;g.x=g.px=f.x+1;g.z=g.pz=f.z;g.py=G.H(g.x,g.z);G.checaVisao()"%(u_('Corrente'),u_('Goblin A')))
limpalog(); vez('Corrente'); G("G.menu()"); escolhe('Familiar: Ferrão'); d20(15,15); tocaU('Goblin A'); pronto(); d20()
confere('familiar ataca no lugar do mago', [logtem('Ferrão'), hp('Goblin A')<200, P('Corrente','acao'), F("f.reacao")], [True,True,False,False])
G("G.menu()"); confere('sem ação, não repete', it('Familiar: Ferrão'), False)
G("var u=%s;u.bonus=true;G.menu()"%u_('Corrente')); limpalog(); escolhe('Ordenar: Ferrão'); d20(15,15); tocaU('Goblin A'); pronto(); d20()
confere('ordem com a ação bônus', [logtem('Ferrão'), P('Corrente','bonus')], [True,False])
# resistência por reação
limpalog(); G("var u=%s;u.reacao=true"%u_('Corrente')); G("var f=G.familiarDe(%s);f.hp=f.hpMax=30"%u_('Corrente'))
Ga("await G.dano(G.familiarDe(%s),10,'trovejante',%s)"%(u_('Corrente'),u_('Goblin A'))); pronto()
confere('Investidura protege o familiar', [F("f.hp"), P('Corrente','reacao'), logtem('protege')], [25,False,True])
# imp resiste a arma comum
G("var f=G.familiarDe(%s);f.hp=30"%u_('Corrente'))
Ga("await G.dano(G.familiarDe(%s),10,'cortante',%s,{ataque:true})"%(u_('Corrente'),u_('Goblin A'))); pronto()
confere('diabrete resiste a ataque não mágico', F("f.hp"), 25)
Ga("await G.dano(G.familiarDe(%s),10,'cortante',%s,{ataque:true,magico:true})"%(u_('Corrente'),u_('Goblin A'))); pronto()
confere('mágico passa inteiro', F("f.hp"), 15)
# Dádiva dos Eternos
G("var u=%s;u.hp=1"%u_('Corrente'))
confere('Dádiva dos Eternos: dados no máximo', G("return G.curaMax(%s,{faces:[{f:8,v:2},{f:8,v:1}]},6)"%u_('Corrente')), 19)
# invisibilidade no turno do familiar
G("var f=G.familiarDe(%s);f.acao=true;f.turnoNum=1"%u_('Corrente')); G("var f=G.familiarDe(%s);G.U.indexOf(f)"%u_('Corrente'))
N['Fam']=F("G.U.indexOf(f)"); G("G.ordem().push(G.familiarDe(%s))"%u_('Corrente')); vez(F("f.name")); G("G.menu()"); escolhe('Invisibilidade'); pronto()
confere('familiar invisível, concentrando', F("[!!f.ef.invisivel,!!f.conc]"), [True,True])
d20(15,15); Ga("var f=G.familiarDe(%s);await G.atacar(f,%s,f.fi.armasFam[0])"%(u_('Corrente'),u_('Goblin A'))); pronto(); d20()
confere('atacando, aparece', F("!!f.ef.invisivel"), False)
# Susto do quasit
G("G.poeFamiliar(%s,'cr_quasit')"%u_('Corrente')); N['Fam']=F("G.U.indexOf(f)")
G("var f=G.familiarDe(%s),g=%s;g.x=g.px=f.x+2;g.z=g.pz=f.z;g.py=G.H(g.x,g.z);g.hp=200;g.ef={};G.checaVisao()"%(u_('Corrente'),u_('Goblin A')))
G("G.ordem().push(G.familiarDe(%s))"%u_('Corrente')); vez(F("f.name")); G("var f=G.familiarDe(%s);f.acao=true;G.menu()"%u_('Corrente')); escolhe('Susto'); d20(1,1); tocaU('Goblin A'); pronto(); d20()
confere('Susto amedronta', [ef1('Goblin A','amedrontado'), F("f.rec.susto")], [True,0])
# venenos
def venena(forma,i,dado):
    G("G.poeFamiliar(%s,%s)"%(u_('Corrente'),json.dumps(forma))); G("var g=%s;g.hp=200;g.ef={}"%u_('Goblin A'))
    d20(dado,dado); Ga("var f=G.familiarDe(%s);await G.efeitosDoGolpe(f,%s,f.fi.armasFam[%d])"%(u_('Corrente'),u_('Goblin A'),i)); pronto(); d20()
venena('cr_pseudodragon',1,1)
confere('pseudodragão: envenenado e desacordado', [ef1('Goblin A','envenenado'), ef1('Goblin A','dormindo')], [True,True])
venena('cr_quasit',0,1)
confere('quasit: veneno e envenenado, sem dormir', [ef1('Goblin A','envenenado'), ef1('Goblin A','dormindo'), hp('Goblin A')<200], [True,False,True])
venena('cr_sprite',1,19)
confere('sprite: passando, nada', ef1('Goblin A','envenenado'), False)
G("G.tiraFamiliar(%s)"%u_('Corrente'))
del N['Fam']

# ---------- Recipiente do Gênio
vz('Gênio'); volta_casas(); G("var u=%s;u.hp=20;u.pvt=4"%u_('Gênio')); hpM=P('Gênio','hpMax')
lance('Entrar no recipiente')
cdG=G("return %s.fi.ca"%u_('Gênio'))
confere('dentro: PV e CA do recipiente', [hp('Gênio'), cdG>=13, P('Gênio','pvt'), G("return !!%s.forma.vaso"%u_('Gênio'))], [8,True,0,True])
G("G.menu()"); confere('só dá para sair', [it('Sair do recipiente'), it('Rajada')], [True,False])
Ga("await G.dano(%s,3,'veneno',%s)"%(u_('Gênio'),u_('Goblin J'))); pronto(); confere('imune a veneno', hp('Gênio'), 8)
tela('e15b_vaso')
casa('%d,%d'%(casaDe['Gênio'][0],casaDe['Gênio'][1]-1)); lance('Sair do recipiente')
if G("return !!%s.forma"%u_('Gênio')):
    toca(casaDe['Gênio'][0],casaDe['Gênio'][1]-1); pronto()
confere('saiu com os PV e PV temporários de antes', [hp('Gênio'), P('Gênio','pvt'), G("return !!%s.forma"%u_('Gênio')), P('Gênio','hpMax')], [20,4,False,hpM])
vz('Gênio'); volta_casas(); G("var u=%s;u.hp=20"%u_('Gênio')); lance('Entrar no recipiente')
Ga("await G.dano(%s,50,'fogo',%s)"%(u_('Gênio'),u_('Goblin J'))); pronto()
confere('recipiente quebrado: sai ileso', [hp('Gênio'), G("return !!%s.forma"%u_('Gênio'))], [20,False])
confere('uma vez por descanso longo', G("return %s.rec.vaso"%u_('Gênio')), 0)
print('fim 15b')

# ---------- Servo Homúnculo (artífice)
volta_casas()
ho=G("var a=%s,h=a.homU;return h?[h.name,h.hp,G.ca(h),h.fi.armas[0].ataque,G.ordem().indexOf(h)-G.ordem().indexOf(a),G.U.indexOf(h)]:null"%u_('Artífice'))
atq=G("return %s.fi.conjurador.ataque"%u_('Artífice'))
confere('o homúnculo começa ao lado, logo depois na iniciativa', [ho[0],ho[2],ho[3]==atq,ho[1]>=7,ho[4] in (1,2)], ['Homúnculo de Artífice',13,True,True,True])
N['Homu']=ho[5]
G("var a=%s,h=a.homU,g=%s;h.x=h.px=a.x+1;h.z=h.pz=a.z;g.x=g.px=h.x+3;g.z=g.pz=h.z;g.hp=200;g.ef={};G.checaVisao()"%(u_('Artífice'),u_('Goblin A')))
zera('Artífice'); G("var a=%s;a.acao=true;a.bonus=true"%u_('Artífice'))
limpalog(); G("G.menu()"); escolhe('Comandar: Golpe de Força'); d20(15,15); tocaU('Goblin A'); pronto(); d20()
confere('ordem com a ação bônus: Golpe de Força', [logtem('Golpe de Força'), hp('Goblin A')<200, P('Artífice','bonus'), P('Artífice','acao')], [True,True,False,True])
confere('entrega o toque como o familiar', G("var a=%s,f=G.familiarPara(a,{alvo:'aliado',alcance:5});return !!f&&f===a.homU"%u_('Artífice')), True)
def evas(dado):
    G("var h=%s.homU;h.hp=h.hpMax=40;h.ef={}"%u_('Artífice')); d20(dado,dado)
    Ga("var h=%s.homU;var ok=await G.salvaguarda(h,'des',12,'teste',{metade:1});await G.dano(h,ok?5:10,'fogo',null)"%u_('Artífice')); pronto(); d20()
    return G("return 40-%s.homU.hp"%u_('Artífice'))
confere('Evasão: passando, nada', evas(19), 0)
confere('Evasão: falhando, metade', evas(1), 5)
G("var a=%s;G.dano(a,999,'fogo',null)"%u_('Artífice')); espera(800); pronto()
G("var a=%s;if(!a.morto){a.hp=0;a.mortes={s:0,f:2}}"%u_('Artífice'))
if not G("return %s.morto"%u_('Artífice')):
    Ga("await G.dano(%s,5,'fogo',null)"%u_('Artífice')); espera(800); pronto()
confere('morrendo o artífice, o homúnculo se desfaz', G("return !%s.homU||%s.homU.morto"%(u_('Artífice'),u_('Artífice'))), True)
print('fim homunculo')
