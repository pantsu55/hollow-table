# Etapa 12 (3ª parte): companheiros do patrulheiro
exec(open('/tmp/vila/c_etapa9_base.py').read())
F,D=u_('Feras'),u_('Drake')
L="G.U.filter(function(u){return u.companheiroDe&&u.companheiroDe.name==='Feras'})[0]"
DK="G.U.filter(function(u){return u.companheiroDe&&u.companheiroDe.name==='Drake'})[0]"
ev("__G.reacoes('sempre')")
confere('o lobo começa na batalha', G("var c=%s;return c?[c.name,c.hpMax,c.ca===undefined?c.fi.ca:c.ca,c.fi.armas[0].ataque]:null"%L), ['Lobo de Feras',20,16,7])
def vizinho(q,t): G("var a=%s,g=%s;g.x=a.x+1;g.z=a.z;g.px=g.x;g.pz=g.z;g.hp=g.hpMax=200"%(q,t))
vizinho(L,u_('Goblin A')); vez('Feras'); G("%s.ataquesRest=0;%s.acao=true;G.menu()"%(F,F)); d20(15,15); limpalog(); escolhe('Comandar: Mordida'); tocaU('Goblin A'); pronto(); d20()
confere('o lobo morde no comando e gasta um ataque', [U('Goblin A')['hp']<200, G("return %s.ataquesRest"%F)], [True,1])
nome=G("return %s.name"%L); vez(nome); G("G.menu()"); it=item('Mordida'); confere('na vez dele não ataca sozinho', bool(it and it[0]), False)
vez('Drake'); G("%s.acao=true;G.menu()"%D); escolhe('Invocar Drake'); pronto()
confere('o drake aparece', G("var c=%s;return c?[c.hpMax,c.fi.ca,c.fi.armas[0].ataque]:null"%DK), [30,17,6])
vizinho(DK,u_('Goblin B')); vez('Drake'); G("%s.bonus=true;G.menu()"%D); d20(15,15); escolhe('Comandar: Mordida'); tocaU('Goblin B'); pronto(); d20()
confere('o drake morde com a ação bônus', [U('Goblin B')['hp']<200, U('Drake')['bonus']], [True,False])
