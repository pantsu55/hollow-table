# Mãos (regra de 2014): escudo e cada criatura agarrada ocupam uma mão; arma de duas mãos precisa das duas;
# versátil usa o dado de uma mão quando a outra está ocupada; desarmado não precisa de mão.
exec(open('/tmp/vila/c_acao_base.py').read())
so('Zarek','Senna','Goblin','Goblin B'); pv('Goblin',80); pv('Goblin B',80)
vez('Zarek'); poe('Zarek',5,7); poe('Goblin',6,7); poe('Goblin B',5,8); poe('Senna',2,12); G("G.menu()")
confere('machado com as duas mãos', item('Machado de Batalha')[1], '+6 · 1d10+3')
# 1) agarrou o goblin: o machado fica versátil com uma mão (1d8+3), no menu e no golpe
d20(19,2); escolhe('Agarrar'); toca(6,7); pronto(); novos()
confere('agarrou', 'agarrado' in ef('Goblin'), True)
confere('machado com uma mão', item('Machado de Batalha')[1], '+6 · 1d8+3 (uma mão)')
d20(18); escolhe('Machado de Batalha'); toca(6,7); pronto(); L=' '.join(ev('window.__LOG')[-4:]); novos()
confere('golpe rolou 1d8+3', 'Machado de Batalha 1d8+3' in L or '1d8' in L, True)
# 2) agarrou o segundo goblin: sem mão livre para o machado nem para outro agarrão; desarmado continua
vez('Zarek'); G("G.poeEf(G.U[6],'agarrado',{fonte:G.U[0]});G.menu()")
it=item('Machado de Batalha'); confere('machado sem mão', (it[0], 'Precisa de uma mão livre: segurando Goblin e Goblin B.' in it[2]), (False, True))
confere('desarmado continua', item('Ataque desarmado')[0], True)
G("G.tiraEf(G.U[5],'agarrado');G.tiraEf(G.U[6],'agarrado');G.menu()")
confere('soltou: duas mãos de novo', item('Machado de Batalha')[1], '+6 · 1d10+3')
# 3) arma de duas mãos: a Senna agarrando não atira com o arco longo
vez('Senna'); poe('Senna',4,8); G("G.poeEf(G.U[6],'agarrado',{fonte:G.U[3]});G.menu()")
it=item('Arco Longo'); confere('arco precisa das duas mãos', (it[0], 'das duas mãos livres' in it[2]), (False, True))
# 4) escudo ocupa uma mão: com escudo e um agarrão, nem o machado nem outro agarrão
G("G.tiraEf(G.U[6],'agarrado')"); vez('Zarek'); G("G.U[0].fi=Object.assign({},G.U[0].fi,{escudo:1});G.poeEf(G.U[5],'agarrado',{fonte:G.U[0]});G.menu()")
confere('escudo + agarrão', (item('Machado de Batalha')[0], item('Agarrar')[0]), (False, False))
tela('maos')
