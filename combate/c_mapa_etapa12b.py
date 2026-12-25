# Etapa 12 (2ª parte): Patrulheiro
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={}
for i,n in enumerate(['Caçador','Gigantes','Sombrio','Horizonte','Matador','Feérico','Enxame']): P[n]=(3,1+i); P['Goblin '+'ABCDEFG'[i]]=(4,1+i)
P['Goblin H']=(5,1)
confere('elenco', sorted(N), sorted(P))
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);if(u.team==='b')u.hp=u.hpMax=200})"); vez(q)
def ataca(q,t,d=15):
    d20(d,d); G("%s.hordaUsada=false;G.menu()"%u_(q)); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_(q),u_(t),u_(q))); pronto(); d20()
ev("__G.reacoes('sempre')")
confere('cada um com a sua marca', G("return [%s.fi.horda,%s.fi.gigantesMata,%s.fi.emboscador,%s.fi.presa.k,%s.fi.presa.k,%s.fi.feericoD,!!%s.fi.enxame]"%tuple(u_(q) for q in ['Caçador','Gigantes','Sombrio','Horizonte','Matador','Feérico','Enxame'])), [1,1,1,'planar','matador','1d4',True])
zera('Caçador'); poe('Goblin H',4,2); poe('Goblin B',9,9); G("%s.turnoNum=2"%u_('Caçador')); ataca('Caçador','Goblin A'); G("G.menu()"); it=item('Destruidor de Hordas'); confere('Hordas depois do ataque', bool(it and it[0]), True)
if it and it[0]: limpalog(); d20(15,15); escolhe('Destruidor de Hordas'); tocaU('Goblin H'); pronto(); d20(); confere('ataca o vizinho do alvo', U('Goblin H')['hp']<200, True)
zera('Gigantes'); G("%s.fi.tam='G'"%u_('Goblin B')); limpalog(); d20(2,2); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin B'),u_('Gigantes'),u_('Goblin B'))); pronto(); d20(); confere('revida o gigante que erra', logtem('revida contra o gigante'), True); G("%s.fi.tam='P'"%u_('Goblin B'))
s=u_('Sombrio'); confere('Sombrio: +Sabedoria na iniciativa e visão', G("return [%s.fi.ini>G.U.filter(function(u){return u.name==='Feérico'})[0].fi.ini,%s.fi.escuro]"%(s,s)), [True,60])
zera('Horizonte'); escolhe('Guerreiro Planar'); tocaU('Goblin D'); pronto(); limpalog(); ataca('Horizonte','Goblin D'); confere('Guerreiro Planar entra no golpe', [logtem('Guerreiro Planar'), U('Horizonte')['bonus']], [True,False])
zera('Matador'); escolhe('Presa do Matador'); tocaU('Goblin E'); pronto(); limpalog(); ataca('Matador','Goblin E'); confere('Presa do Matador', logtem('Presa do Matador'), True)
zera('Feérico'); limpalog(); ataca('Feérico','Goblin F'); confere('Golpes Terríveis', logtem('Golpes Terríveis'), True)
zera('Enxame'); limpalog(); opcao('empurra'); d20(2,2); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Enxame'),u_('Goblin G'),u_('Enxame'))); pronto(); d20()
