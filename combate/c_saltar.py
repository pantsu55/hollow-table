# Saltar: em distância, com corrida (Força em pés) ou parado (metade); o rio tem 3 m; pouso em terreno difícil
# pede Acrobacia CD 10 (falhando, fica caído); quem arrasta alguém ou está caído não salta
exec(open('/tmp/vila/c_acao_base.py').read())
so('Zarek','Ilyra','Goblin'); poe('Goblin',4,12); poe('Ilyra',6,11)
def rota(i,k): return G("var c=G.caminhosDe(G.U[%d])['%s'];return c?[c.custo,c.testes,__G.R5.rota(c).filter(function(p){return p.passo.salto}).map(function(p){return [p.passo.salto.pes,p.passo.salto.corrida]})]:null"%(i,k))
vez('Zarek'); poe('Zarek',6,10); G("G.menu()")
confere('Força 16: salta 3 m com corrida', rota(0,'11,10'), [5,0,[[10,True]]])
escolhe('Mover'); pg.mouse.move(*ev("(function(){return [innerWidth/2,innerHeight/2]})()")); toca(11,10); pronto(); novos()
confere('do outro lado do rio', (U('Zarek')['x'],U('Zarek')['z'],U('Zarek')['mov']), (11,10,1))
confere('registro do salto', any('Zarek salta 3 m (com corrida).' in l for l in ev('window.__LOG')), True)
# parado não alcança (8 pés): de volta, ele corre uma casa para lá e volta antes de saltar
vez('Zarek'); r=rota(0,'8,10'); confere('volta: corrida e salto', (r[0], r[2]), (5,[[10,True]]))
G("G.U[0].mov=3;G.menu()"); r=rota(0,'8,10'); confere('sem espaço para correr, nada ou não chega', r is None or r[2]==[], True)
# Força 8: nem com corrida (8 pés de salto contra 10 de rio)
vez('Ilyra'); r=rota(2,'11,11'); confere('Ilyra não salta o rio', r is None or r[2]==[], True)
# pouso em terreno difícil (casa marcada como caixote só neste teste): Acrobacia CD 10
vez('Zarek'); poe('Zarek',6,10); G("G.M[11][10]._top=G.M[11][10].top;G.M[11][10].top='crate';G.menu()")
r=rota(0,'11,10'); confere('salto com pouso difícil', (r[0],r[1]), (5,1))
d20(3); escolhe('Mover'); toca(11,10); pronto(); novos()
confere('pousou caído', ((U('Zarek')['x'],U('Zarek')['z']), 'caido' in ef('Zarek')), ((11,10),True))
G("G.M[11][10].top=G.M[11][10]._top;G.tiraEf(G.U[0],'caido')")
vez('Zarek'); poe('Zarek',6,10); G("G.M[11][10].top='crate';G.menu()"); d20(15); escolhe('Mover'); toca(11,10); pronto(); novos()
confere('pousou de pé', ((U('Zarek')['x'],U('Zarek')['z']), 'caido' in ef('Zarek')), ((11,10),False)); G("G.M[11][10].top=G.M[11][10]._top")
# caído (rastejando) não salta; arrastando alguém também não
vez('Zarek'); poe('Zarek',6,10); G("G.poeEf(G.U[0],'caido',{});G.U[0].mov=12;G.menu()")
r=rota(0,'11,10'); confere('caído não salta', r is None or r[2]==[], True); G("G.tiraEf(G.U[0],'caido')")
poe('Goblin',5,10); G("G.poeEf(G.U[5],'agarrado',{fonte:G.U[0]});G.U[0].mov=12;G.menu()")
r=rota(0,'11,10'); confere('arrastando não salta', r is None or r[2]==[], True)
