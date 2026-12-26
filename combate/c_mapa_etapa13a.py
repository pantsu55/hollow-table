# Etapa 13: Clérigo
exec(open('/tmp/vila/c_etapa9_base.py').read())
def zera(q):
    G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.hp=u.hpMax;if(u.team==='b')u.hp=u.hpMax=200;u.ef={}})"); slots(q); vez(q)
def can(q): return G("return %s.rec.canalizar"%u_(q))
def ataca(q,t,d=15):
    d20(d,d); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_(q),u_(t),u_(q))); pronto(); d20()
def lance(nome,alvo=None):
    escolhe(nome)
    if alvo: tocaU(alvo)
    pronto()
ev("__G.reacoes('sempre')")
confere('clérigos com domínio', G("return G.U.filter(function(u){return u.fi.dom}).length"), 13)
confere('Forja: +1 de CA', G("return %s.fi.ca"%u_('Forja'))>=19, True)
zera('Vida'); G("%s.hp=5;G.menu()"%u_('Luz')); lance('Preservar a Vida'); confere('Preservar a Vida', [U('Luz')['hp']>5, can('Vida')], [True,0])
zera('Luz'); d20(2,2); lance('Radiância da Aurora'); d20(); espera(3000); pronto(); confere('Radiância fere em 9 m', U('Goblin A')['hp']<200, True)
zera('Luz'); limpalog(); d20(10,10); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin B'),u_('Luz'),u_('Goblin B'))); pronto(); d20(); confere('Labareda Protetora', logtem('Labareda Protetora'), True)
zera('Tempestade'); limpalog(); Ga("await G.dano(%s,3,'cortante',%s,{ataque:true})"%(u_('Tempestade'),u_('Goblin D'))); pronto(); confere('Ira da Tempestade', [logtem('Ira da Tempestade'), U('Goblin D')['hp']<200], [True,True])
zera('Tempestade'); G("G.menu()"); lance('Fúria Destrutiva'); confere('Fúria armada', ef1('Tempestade','destrutiva'), True)
zera('Trapaça'); escolhe('Invocar Duplicata'); toca(4,4); pronto(); confere('Duplicata numa casa livre escolhida', [ef1('Trapaça','duplicata'),G("var a=G.duplicataDe(%s);return a&&[a.x,a.z]"%u_('Trapaça'))], [True,[4,4]])
confere('vantagem com a duplicata', G("var u=%s;var o=G.U.filter(function(g){return g.name==='Goblin E'})[0];return G.vantagemDe(u,o,u.fi.armas[0],false).pos.indexOf('Duplicata')>=0"%u_('Trapaça')), True)
zera('Guerra'); G("G.consomeAtaque(%s,%s.fi.armas[0]);G.menu()"%(u_('Guerra'),u_('Guerra'))); lance('Sacerdote da Guerra','Goblin F'); confere('Sacerdote da Guerra usa a ação bônus', [U('Guerra')['bonus'], G("return %s.rec.sacerdote"%u_('Guerra'))], [False,3])
zera('Sepultura'); lance('Caminho para a Sepultura','Goblin H'); limpalog(); ataca('Sepultura','Goblin H'); confere('golpe em dobro', logtem('Caminho para a Sepultura'), True)
zera('Ordem'); d20(*[2]*20); lance('Exigência da Ordem'); d20(); confere('Exigência enfeitiça', ef1('Goblin I','enfeiticado'), True)

zera('Paz'); poe('Vida',2,9); poe('Goblin I',9,9); G("G.menu()"); it=item('Elo Encorajador'); confere('Elo no menu', bool(it and it[0]), True)
zera('Crepúsculo'); G("G.menu()"); lance('Santuário do Crepúsculo'); fim('Crepúsculo'); confere('PV temporários em volta', G("return %s.pvt>0"%u_('Crepúsculo')), True)
zera('Arcano'); confere('Arcano: canalizar no menu', bool(item('Abjuração Arcana')), True)
