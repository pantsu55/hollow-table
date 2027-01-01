# Etapa 10 (7ª parte): as manobras que faltavam, Técnica Superior e Combate às Cegas
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Mestre':(3,5),'Técnico':(3,7),'Vendado':(3,3),'Goblin A':(4,5),'Goblin B':(7,5),'Goblin C':(4,7)}
confere('elenco', sorted(N), sorted(P))
M,T,V=u_('Mestre'),u_('Técnico'),u_('Vendado')
def zera(*k):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.largadas={};u.ultArma=null;u.agarraGolpe=null;u.atqTurno=0})"); G("G.CHAO.length=0") if False else None
    vez('Mestre')
def arma(k): G("%s.ef.manobra={k:%s}"%(M,json.dumps(k)))
def ataca(q,a,d=15):
    d20(d,d); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(q,a,q)); pronto(); d20()
def dados(): return G("return %s.rec.superioridade"%M)
ev("__G.reacoes('sempre')")

confere('Mestre nível 5: 4 dados d8', G("return [%s.rec.superioridade,%s.fi.dadoSup]"%(M,M)), [4,8])
confere('Técnica Superior: uma manobra e um d6', G("return [%s.rec.superioridade,%s.fi.dadoSup,%s.fi.manobras.length]"%(T,T,T)), [1,6,1])
confere('Combate às Cegas: percepção às cegas de 3 m', G("return %s.fi.sentidos.blindsight"%V), 10)

zera(); G("G.menu()"); confere('os itens aparecem no menu', [bool(item(n)) for n in ['Finta','Reunir','Troca Tática','Ataque Comandado']], [True]*4)
escolhe('Finta'); espera(300); ev("__G.alvo('Goblin A')") if False else None
G("%s.ef.finta={alvo:%s,dado:8,turno:%s.turnoNum}"%(M,u_('Goblin A'),M)); faces(3,5); ataca(M,u_('Goblin A'),10)
confere('finta: vantagem e o dado no dano, depois acaba', [logtem('Finta'), ef1('Mestre','finta')], [True,False])

zera(); arma('ataque-desarmar'); d20(15,15,2); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(M,u_('Goblin A'),M)); pronto(); d20()
confere('desarmar: falhando em Força, larga a arma', [logtem('no chão'), G("return Object.keys(%s.largadas||{}).length"%u_('Goblin A')), dados()], [True,1,3])

zera(); arma('ataque-manobra'); G("%s.mov=6"%T); casa('2,9'); ataca(M,u_('Goblin A'))
confere('manobra: o aliado gasta a reação e anda', [G("return [%s.reacao,%s.mov]"%(T,T))[1], logtem('se reposiciona'), G("return [%s,%s].filter(function(u){return !u.reacao}).length"%(T,V))], [6,True,1])

zera(); poe('Goblin A',5,5); G("G.menu()")
confere('investida: sem armar não alcança a 3 m', G("return G.alcanca(%s,%s,%s.fi.armas[0])"%(M,u_('Goblin A'),M)), False)
arma('golpe-estendido'); confere('armada, alcança', G("return G.alcanca(%s,%s,%s.fi.armas[0])"%(M,u_('Goblin A'),M)), True)
faces(3,4); ataca(M,u_('Goblin A')); confere('o dado entra no dano e gasta', [logtem('Ataque com Investida'), dados()], [True,3])

zera(); d20(15,15); Ga("await G.comanda(%s,%s,8)"%(M,T)); pronto()
confere('comandado: um ataque, a bônus, um dado e a reação do aliado', G("return [%s.ataquesRest,%s.bonus,%s.rec.superioridade,%s.reacao]"%(M,M,M,T)), [1,False,3,False])

zera(); faces(); casa(); opcao('ele'); Ga("await G.trocaTatica(%s,%s,8)"%(M,u_('Vendado'))) if False else None
poe('Vendado',3,4); ca0=G("return G.ca(%s)"%V); mv=G("return %s.mov"%M); opcao('ele'); Ga("await G.trocaTatica(%s,%s,8)"%(M,V)); pronto()
confere('troca: lugares trocados, 1,5 m a menos e CA maior', [[U('Mestre')['x'],U('Mestre')['z']], G("return %s.mov"%M)==mv-1, G("return G.ca(%s)"%V)>ca0], [[3,4],True,True])

zera(); arma('mobilidade'); G("%s.mov=6"%M); poe('Goblin A',9,9); Ga("await G.andar(%s,G.caminhosDe(%s)['2,5'])"%(M,M)); pronto()
confere('passo evasivo: gasta o dado e a CA some ao parar', [dados(), ef1('Mestre','evasivo'), logtem('Passo Evasivo')], [3,False,True])

zera(); poe('Goblin B',6,5); poe('Goblin A',9,9); h=hp('Goblin B'); vez('Goblin B'); G("%s.mov=6"%u_('Goblin B')); d20(15,15,15); Ga("await G.andar(%s,G.caminhosDe(%s)['4,4'])"%(u_('Goblin B'),u_('Goblin B'))); pronto(); d20()
confere('firmar posição: ataca quem entra no alcance', [logtem('firma a posição'), h-hp('Goblin B')>0], [True,True])

zera(); G("%s.agarraGolpe={alvo:%s,turno:%s.turnoNum}"%(M,u_('Goblin A'),M))
d20(18,3); Ga("await G.agarrar(%s,%s,6)"%(M,u_('Goblin A'))); pronto(); d20(); confere('golpe para agarrar: o dado soma no teste', ef1('Goblin A','agarrado'), True)
G("%s.fi.manobras.push('emboscada')"%M)
zera(); arma('emboscada'); Ga("await G.esconder(%s)"%M); pronto(); confere('emboscada na Furtividade gasta um dado (só quando consegue tentar)', logtem('na Furtividade') == (dados()==3), True)
zera(); opcao('sim'); i0=G("return %s.ini"%M); Ga("await G.emboscadaIni()"); confere('emboscada na iniciativa soma o dado', [G("return %s.ini"%M)>i0, dados()], [True,3])
