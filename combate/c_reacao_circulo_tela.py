# tela da pergunta de reação com um botão por círculo (para foto.py): Absorver Elementos com espaços de 1º e 2º
exec(open('/tmp/vila/c_acao_base.py').read())
ev('__G.reacoes(null)')
so('Ilyra','Goblin'); G("var u=G.U[2];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=u.fi.magias.concat(['absorver-elementos']);u.slots={1:1,2:1}")
vez('Goblin'); poe('Ilyra',5,7); poe('Goblin',6,7); G("G.menu()"); espera(800)
ev("(async function(){var G=__G.forca(function(g){return g});await G.dano(G.U[2],12,'fogo',G.U[5])})();null")
for _ in range(60):
    if ev('__G.pergunta()'): break
    espera(100)
espera(500); print('botões:', ev("[].map.call(document.querySelectorAll('#reage .bt button'),function(b){return b.textContent})"))
