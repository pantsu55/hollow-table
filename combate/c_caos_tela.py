# tela da escolha do tipo do Raio do Caos (para foto.py): os d8 deram 3 (fogo) e 7 (psíquico)
exec(open('/tmp/vila/c_acao_base.py').read())
ev('__G.reacoes(null)')
so('Ilyra','Goblin'); G("var u=G.U[2];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=u.fi.magias.concat(['raio-caos']);u.slots={1:4,2:3}")
vez('Ilyra'); poe('Ilyra',4,7); poe('Goblin',8,7); pv('Goblin',60); G("G.menu()"); espera(800)
d20(18)
ev("(function(){window.__faces=[3,7,4];if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()")
ev("(async function(){var G=__G.forca(function(g){return g});await G.conjurar(G.U[2],'raio-caos',G.U[5],null,null)})();null")
for _ in range(80):
    if ev("!document.getElementById('reage').hidden"): break
    espera(100)
espera(600); print('opções:', ev("[].map.call(document.querySelectorAll('#reage button'),function(b){return b.textContent})"))
