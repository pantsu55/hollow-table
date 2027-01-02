# Regras dos blocos de estatísticas das criaturas (etapa 5)
exec(open('/tmp/vila/c_acao_base.py').read())
semMagiaRaca()
so('Zarek','Vesh','Goblin'); pv('Zarek',200); pv('Vesh',200)
vez('Zarek'); poe('Zarek',5,7); poe('Vesh',2,12); poe('Goblin',2,2)
def cria(k,x,z,t='b'): return ev("__G.poeCriatura(%s,%d,%d,%s)"%(json.dumps(k),x,z,json.dumps(t)))
def Uk(n): return "G.U.filter(function(o){return o.name===%s})[0]"%json.dumps(n)
def ataca(a,b,arma=0): return Ga("r=(await G.atacar(%s,%s,%s.fi.armas[%d]))"%(Uk(a),Uk(b),Uk(a),arma))
nd_esperado=ev("Object.keys(R5.CRIATURAS).filter(function(k){return R5.CRIATURAS[k].faltam}).length")
# 1) Táticas de Matilha: o lobo tem vantagem com outro lobo ao lado do alvo
l1=cria('cr_wolf',6,7); l2=cria('cr_wolf',9,7); print('   lobos', l1, l2)
confere('sem aliado ao lado', G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false).v"%(Uk(l1),Uk('Zarek'),Uk(l1))), 0)
poe(l2,4,7) if False else G("var u=%s;u.x=u.px=5;u.z=u.pz=8;u.py=G.H(5,8)"%Uk(l2))
confere('com aliado ao lado: vantagem', G("var v=G.vantagemDe(%s,%s,%s.fi.armas[0],false);return [v.v,v.mo]"%(Uk(l1),Uk('Zarek'),Uk(l1))), [1,['Táticas de Matilha']])
# 2) mordida do lobo: acertou → salvaguarda de Força CD 11 ou caído
d20([18,18],3); ataca(l1,'Zarek'); novos(); confere('derrubado', 'caido' in ef('Zarek'), True)
G("G.tiraEf(G.U[0],'caido')")
# 3) Ataques Múltiplos da águia gigante: bico e garras, nessa combinação
ag=cria('cr_giant_eagle',4,6)
r=G("var u=%s;u.acao=true;u.ataquesRest=0;G.consomeAtaque(u,u.fi.armas[0]);return [u.ataquesRest,u.multiRest,G.temArma(u,u.fi.armas[0]),G.temArma(u,u.fi.armas[1])]"%Uk(ag))
confere('depois do bico, só as garras', r, [1,['talons'],False,True])
confere('voa 24 m', G("var u=%s;return [!!u.ef.voo,G.deslocPes(u)]"%Uk(ag)), [True,80])
# 4) veneno da cobra venenosa gigante: falhou na Constituição → 3d6 de veneno
cb=cria('cr_giant_poisonous_snake',6,6); hp0=U('Zarek')['hp']
d20(19,2); ataca(cb,'Zarek'); novos(); L=ev('window.__LOG').__str__()
confere('veneno aplicado', 'do veneno' in L and U('Zarek')['hp']<hp0, True)
# 5) cobra constritora: a Constrição agarra e impede; não vai para outro alvo; fuga com CD 14
cr=cria('cr_constrictor_snake',4,8)
d20(18); ataca(cr,'Zarek',1); novos()
confere('agarrado e impedido', ('agarrado' in ef('Zarek'), 'impedido' in ef('Zarek')), (True,True))
G("var v=G.U[1];v.x=v.px=3;v.z=v.pz=8;v.py=G.H(3,8)")
confere('Constrição presa no Zarek', G("return [G.alvosValidos(%s,{tipo:'arma',arma:%s.fi.armas[1]}).map(function(o){return o.name})]"%(Uk(cr),Uk(cr))), [['Zarek']])
d20(19); Ga("await G.escapar(G.U[0])"); novos()
confere('escapou (CD 14) e o impedido saiu junto', ('agarrado' in ef('Zarek'), 'impedido' in ef('Zarek')), (False,False))
G("var v=G.U[1];v.x=v.px=2;v.z=v.pz=12;v.py=G.H(2,12)")
# 6) sentidos aguçados: +5 na passiva contra quem se esconde
confere('passiva do lobo', G("var u=%s;return [u.fi.pp,G.ppDe(u)]"%Uk(l1)), [13,18])
# 7) criatura do lado dos heróis morre a 0 PV (sem salvaguarda contra a morte)
cv=cria('cr_mastiff',6,8,'a'); Ga("await G.dano(%s,99,'cortante',G.U[5])"%Uk(cv))
confere('mastim morreu', G("var u=%s;return [u.hp,!!u.morto]"%Uk(cv)), [0,True])
# 8) esqueleto: vulnerável a contundente (dobro)
es=cria('cr_skeleton',7,7); Ga("await G.dano(%s,4,'contundente',G.U[0])"%Uk(es))
confere('vulnerável', G("var u=%s;return u.hpMax-u.hp"%Uk(es)), 8)
# 9) Voo Rasante (coruja): voando, sair do alcance não provoca ataque de oportunidade
co=cria('cr_owl',6,7) if False else cria('cr_owl',4,7)
r=G("var o=%s,R=G.REACOES.oportunidade;return R.pode(G.U[0],{quem:o,fase:'sai',para:{x:2,z:7}})"%Uk(co))
confere('sem ataque de oportunidade na coruja', r, False)
# 10) a tela: marcadores no mapa e a lista Pôr criatura
G("G.checaVisao();G.orderBar()"); tela('criaturas_mapa')
ev("__G.forca(function(G){G.abreCriaturas()})"); espera(300); tela('criaturas_lista')
n=ev("document.querySelectorAll('#fichaC .pcr').length"); nd=ev("document.querySelectorAll('#fichaC .pcr:disabled').length")
confere('lista com todas, apagadas as que faltam', (n, nd), (84,nd_esperado))
# 11) criatura do lado dos heróis: o jogador controla pelo menu (Ataques Múltiplos com contador)
pg.keyboard.press('Escape'); ur=None
for (x,z) in [(8,8),(9,8),(9,6),(8,6),(10,7),(10,8),(3,9),(3,10)]:
    ur=ur or cria('cr_black_bear',x,z,'a')
e=vez(ur); m=ev('__G.menu()'); confere('menu da criatura', [x for x in m if x in ('Mordida','Garras','Encerrar turno')], ['Mordida','Garras','Encerrar turno'])
confere('contador do Ataques Múltiplos', item('Mordida')[1].split(' · ')[0] if item('Mordida') else None, '+4')   # errata do Livro dos Monstros: o urso-negro ataca com +4
tela('criatura_turno')
