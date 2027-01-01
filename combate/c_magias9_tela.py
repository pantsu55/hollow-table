# tela da 8ª parte da etapa 7 (para foto.py): Outras ações com Comer uma frutinha (Bom Fruto) e o duelista com a etiqueta "em duelo"
exec(open('/tmp/vila/c_acao_base.py').read())
so('Senna','Goblin','Zarek')
G("var u=G.U[3];u.frutasL=[{n:9,ate:999999}];u.frutas=9;u.hp=Math.max(1,u.hpMax-5);var g=G.U[5];g.ef.duelo={fonte:G.U[0],cd:13,conc:true};G.U[0].conc={magia:'duelo-compelido',efeito:'duelo',alvos:[g],rodadas:10}")
vez('Senna'); poe('Senna',4,7); poe('Goblin',6,7); poe('Zarek',5,8); G("G.menu()"); espera(300)
escolhe('Outras ações'); espera(500)
print('item:', item('Comer uma frutinha'))
G("G.painel(G.U[5])"); espera(400)
