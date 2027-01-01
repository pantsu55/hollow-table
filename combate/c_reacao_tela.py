# tela da pergunta de reação (para foto.py): o goblin acertaria a Ilyra por 1 e o jogo pergunta o Escudo Arcano
exec(open('/tmp/vila/c_acao_base.py').read())
ev('__G.reacoes(null)')
so('Zarek','Ilyra','Goblin'); vez('Ilyra'); poe('Ilyra',5,7); poe('Goblin',6,7); G("G.menu()"); espera(1500)
CA=G("return G.ca(G.U[2])"); d20(CA+1-4)
ev("window.__p=null;(async function(){var G=__G.forca(function(g){return g});await G.atacar(G.U[5],G.U[2],G.U[5].fi.armas[0])})();null")
for _ in range(60):
    if ev('__G.pergunta()'): break
    espera(100)
espera(500); print('pergunta:', ev('__G.pergunta()'))
