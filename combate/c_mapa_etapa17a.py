# Etapa 17 (1ª parte): traços de raça
exec(open('/tmp/vila/c_etapa9_base.py').read())
def zera(q):
    G("G.U.forEach(function(u){u.hp=u.hpMax;u.pvt=0;if(u.team==='b')u.hp=u.hpMax=200;u.ef={};u.usoRaca={}})"); vez(q)
def lance(nome,alvo=None):
    G("G.menu()"); escolhe(nome)
    if alvo: tocaU(alvo)
    pronto()
ev("__G.reacoes('sempre')")
confere('todo personagem do mapa tem os traços da raça', G("return G.U.filter(function(u){return u.team==='a'&&!(u.fi.tracosR&&u.fi.tracosR.length)}).map(function(u){return u.name})"), [])
confere('Aarakocra voa e Lagarto tem mordida', G("return [!!%s.ef.voo,%s.fi.armas.some(function(a){return a.id==='mordidaRaca'})]"%(u_('Aarakocra'),u_('Lagarto'))), [True,True])
zera('Halfling'); limpalog(); d20(1,15); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Halfling'),u_('Goblin A'),u_('Halfling'))); pronto(); d20(); confere('Sortudo relança o 1', logtem('rola o 1 de novo'), True)
zera('Golias'); limpalog(); d20(19,19); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin D'),u_('Golias'),u_('Goblin D'))); pronto(); d20(); confere('Resistência da Pedra', logtem('Resistência da Pedra'), True)
zera('Lagarto'); poe('Goblin F',U('Lagarto')['x']+1,U('Lagarto')['z']); d20(18,18); lance('Mandíbulas Famintas','Goblin F'); d20(); confere('Mandíbulas Famintas: ação bônus e PV temporários ao acertar', [U('Lagarto')['bonus'],G("return %s.pvt>0"%u_('Lagarto'))], [False,True])
zera('Firbolg'); lance('Passo Oculto'); confere('invisível', ef1('Firbolg','invisivel'), True)
zera('Aasimar'); lance('Alma Radiante'); confere('revelação', ef1('Aasimar','revelacao'), True)
zera('Eladrin'); G("G.menu()"); it=item('Passo Feérico'); confere('Passo Feérico disponível', bool(it and it[0]), True)
zera('Orc'); G("G.menu()"); m0=G("return %s.mov"%u_('Orc')); escolhe('Agressivo'); c=sorted(G("return Object.keys(G.casasAgressivo(%s))"%u_('Orc'))); x,z=[int(v) for v in c[0].split(',')]; toca(x,z); pronto(); confere('Agressivo: anda com a ação bônus, sem gastar o deslocamento', [(U('Orc')['x'],U('Orc')['z']),G("return %s.mov"%u_('Orc')),U('Orc')['bonus']], [(x,z),m0,False])
