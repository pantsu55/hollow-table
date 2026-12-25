# Etapa 17 (2ª parte): talentos
exec(open('/tmp/vila/c_etapa9_base.py').read())
def zera(q):
    G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.hp=u.hpMax;u.pvt=0;if(u.team==='b')u.hp=u.hpMax=200;u.ef={};u.curandeiroJa=false})"); vez(q)
def ataca(q,t,d=15):
    d20(d,d); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_(q),u_(t),u_(q))); pronto(); d20()
def lance(nome,alvo=None):
    G("G.menu()"); escolhe(nome)
    if alvo: tocaU(alvo)
    pronto()
ev("__G.reacoes('sempre')")
confere('doze talentos', G("return G.U.filter(function(u){return u.fi.talentos&&u.fi.talentos.length}).length"), 12)
confere('Líder Inspirador no começo', G("return G.U.filter(function(u){return u.team==='a'&&u.pvt>0}).length>0"), True)
zera('Atirador'); lance('Golpe pesado'); limpalog(); ataca('Atirador','Goblin A'); confere('golpe pesado armado', ef1('Atirador','golpePesado'), True)
zera('Sentinela'); limpalog(); d20(15,15,15,15); Ga("await G.dano(%s,3,'cortante',%s,{ataque:true})"%(u_('Armas'),u_('Goblin C'))); pronto(); d20(); confere('Sentinela reage', U('Goblin C')['hp']<200, True)
zera('Sortudo'); limpalog(); d20(8,8); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Sortudo'),u_('Goblin F'),u_('Sortudo'))); pronto(); d20(); confere('Sortudo gasta sorte', G("return %s.rec.sorte"%u_('Sortudo')), 2)
zera('Pesada'); hp=U('Pesada')['hp']; Ga("await G.dano(%s,10,'cortante',%s,{ataque:true})"%(u_('Pesada'),u_('Goblin H'))); pronto(); confere('Armadura pesada tira 3', hp-U('Pesada')['hp'], 7)
zera('Curador'); G("%s.hp=3"%u_('Curador')); lance('Kit de curandeiro','Curador'); confere('Kit cura', U('Curador')['hp']>3, True)
zera('Escudo'); G("%s.acao=false;%s.bonus=true"%(u_('Escudo'),u_('Escudo'))); G("G.menu()"); it=item('Empurrão com escudo'); confere('empurrão disponível', bool(it and it[0]), True)
