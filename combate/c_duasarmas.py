# Duas armas: depois de atacar com uma arma leve corpo a corpo, a ação bônus ataca com outra arma leve;
# o dano da outra mão não soma o modificador (o estilo Combate com Duas Armas soma); escudo ou arma não leve impedem
exec(open('/tmp/vila/c_acao_base.py').read())
def troca(i,cfg): N[cfg['nome']]=i; return G("return G.trocaUnidade(G.U[%d],%s)&&G.U[%d].name"%(i,json.dumps(cfg),i))
troca(0,{'nome':'Rhea','cls':'patrulheiro','sub':'cacador','race':'humano','lvl':5,'ch':{'estr':['duas-armas']}})
troca(1,{'nome':'Lia','cls':'ladino','sub':'ladrao','race':'halfling','lvl':5})
so('Rhea','Lia','Goblin'); pv('Goblin',200)
def outra(): return [x for x in ev('__G.menu()') if x.startswith('Outra mão')]
# Rhea, patrulheira com o estilo: duas espadas curtas
vez('Rhea'); poe('Rhea',5,7); poe('Goblin',6,7); poe('Lia',2,11); G("G.menu()")
confere('antes de atacar, sem outra mão', outra(), [])
d20(15); escolhe('Espada Curta'); toca(6,7); pronto(); novos()
confere('outra mão com o estilo', item('Outra mão: Espada Curta')[:2], [True,'+7 · 1d6+4'])
tela('duasarmas1')
pv('Goblin',200); hp0=U('Goblin')['hp']; d20(15); escolhe('Outra mão: Espada Curta'); toca(6,7); pronto(); novos()   # PV cheios: sem Matador de Colossos
confere('gasta a ação bônus, sobra o 2º ataque', (U('Rhea')['bonus'], G("return G.U[0].ataquesRest")), (False,1))
confere('dano 1d6+4', 5<=hp0-U('Goblin')['hp']<=10, True); confere('registro diz outra mão', any('Rhea (Espada Curta, outra mão) acerta' in l for l in ev('window.__LOG')), True); confere('só uma vez', outra(), [])
# com escudo não dá; atacando com o arco também não
vez('Rhea'); G("G.U[0].fi.escudo=1"); d20(15); escolhe('Espada Curta'); toca(6,7); pronto(); confere('escudo impede', outra(), []); G("delete G.U[0].fi.escudo")
vez('Rhea'); poe('Rhea',3,7); G("G.menu()"); d20(15); escolhe('Arco Longo'); toca(6,7); pronto(); confere('arco não conta', outra(), [])
# Lia, ladina halfling: duas adagas, a outra mão sem o modificador
poe('Rhea',2,12); vez('Lia'); poe('Lia',5,7); G("G.menu()")
d20(15); escolhe('Rapieira'); toca(6,7); pronto(); confere('rapieira não é leve', outra(), [])
vez('Lia'); d20(15); escolhe('Adaga'); toca(6,7); pronto(); novos()
confere('outra mão sem modificador', item('Outra mão: Adaga')[:2], [True,'+7 · 1d4'])
hp0=U('Goblin')['hp']; d20(15); escolhe('Outra mão: Adaga'); toca(6,7); pronto(); novos(); confere('dano 1d4', 1<=hp0-U('Goblin')['hp']<=4, True)
# de longe: arremessa uma adaga e a outra mão arremessa a segunda
vez('Lia'); poe('Lia',3,7); G("G.menu()"); d20(15); escolhe('Adaga'); toca(6,7); pronto(); novos()
confere('uma adaga no chão', G("return G.CHAO().length"), 1)
confere('a outra adaga ainda dá', item('Outra mão: Adaga')[0], True)
d20(15); escolhe('Outra mão: Adaga'); toca(6,7); pronto(); novos()
confere('as duas no chão e nenhuma na mão', (G("return G.CHAO().length"), G("return G.U[1].qtd[G.U[1].fi.armas.filter(function(a){return a.nome==='Adaga'})[0].id]")), (2,0))
ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
