# Etapa 15: Bruxo e Bardo
exec(open('/tmp/vila/c_etapa9_base.py').read())
def zera(q):
    G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.hp=u.hpMax;u.pvt=0;if(u.team==='b')u.hp=u.hpMax=200;u.ef={}})"); slots(q); vez(q)
def ataca(q,t,d=15):
    d20(d,d); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_(q),u_(t),u_(q))); pronto(); d20()
def lance(nome,alvo=None):
    G("G.menu()"); escolhe(nome)
    if alvo: tocaU(alvo)
    pronto()
ev("__G.reacoes('sempre')")
confere('sete bruxos e sete bardos', G("return [G.U.filter(function(u){return u.fi.brux}).length,G.U.filter(function(u){return u.fi.bard}).length]"), [7,7])
confere('invocações do Corruptor', G("return %s.fi.brux.inv"%u_('Corruptor'))[:2], ['explosao-agonizante','explosao-repulsiva'])
zera('Corruptor'); limpalog(); d20(15,15); Ga("await G.conjurar(%s,'rajada-mistica',%s)"%(u_('Corruptor'),u_('Goblin B'))); pronto(); d20(); confere('Rajada empurra', logtem('Explosão Repulsiva'), True)
zera('Corruptor'); G("var g=%s;g.hp=1"%u_('Goblin B')); poe('Goblin B',2,2); ataca('Corruptor','Goblin B'); confere('Bênção do Obscuro', G("return %s.pvt>0"%u_('Corruptor')), True)
zera('Arquifada'); d20(2,2,2,2,2,2); lance('Presença Feérica','Goblin A'); d20(); confere('Presença Feérica amedronta', ef1('Goblin A','amedrontado'), True)
zera('Celestial'); G("%s.hp=3"%u_('Arquifada')); lance('Luz Curativa','Arquifada'); confere('Luz Curativa cura', U('Arquifada')['hp']>3, True)
zera('Hexblade'); lance('Maldição do Hexblade','Goblin D'); limpalog(); opcao('derruba'); ataca('Hexblade','Goblin D'); confere('maldição e Golpe Místico no golpe', [logtem('Maldição do Hexblade'), logtem('Golpe Místico'), ef1('Goblin D','caido')], [True,True,True])
zera('Abissal'); limpalog(); ev("window.__alvoR=['Goblin E']"); d20(15,15); lance('Tentáculo das Profundezas','Goblin E'); d20(); confere('Tentáculo', U('Goblin E')['hp']<200, True)
zera('Saber'); lance('Inspiração de Bardo','Hexblade'); confere('Inspiração dada', ef1('Hexblade','inspirado'), True)
G("var a=%s,g=%s;g.x=a.x+1;g.z=a.z;g.px=g.x;g.pz=g.z"%(u_('Hexblade'),u_('Goblin D'))); vez('Hexblade'); limpalog(); d20(6,6); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Hexblade'),u_('Goblin D'),u_('Hexblade'))); pronto(); d20(); confere('soma a Inspiração no ataque', logtem('Inspiração de Bardo'), True)
zera('Glamour'); lance('Manto da Inspiração'); confere('Manto dá PV temporários', G("return G.U.filter(function(u){return u.team==='a'&&u.pvt>0}).length>0"), True)
zera('Eloquência'); lance('Palavras Perturbadoras','Goblin L'); confere('perturbado', ef1('Goblin L','perturbado'), True)
zera('Sussurros'); limpalog(); opcao('sim'); G("var a=%s,g=%s;g.x=a.x+1;g.z=a.z;g.px=g.x;g.pz=g.z"%(u_('Sussurros'),u_('Goblin K'))); ataca('Sussurros','Goblin K'); confere('Lâminas Psíquicas', logtem('Lâminas Psíquicas'), True)
