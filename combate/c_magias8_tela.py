# telas da 7ª parte da etapa 7 (para foto.py): escolha da ordem do Comando e o Santuário pedindo outro alvo
exec(open('/tmp/vila/c_acao_base.py').read())
ev('__G.reacoes(null)')
import os
so('Pip','Goblin','Zarek','Ilyra')
G("var u=G.U[4];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=u.fi.magias.concat(['comando','santuario']);u.slots={1:4,2:3}")
vez('Pip'); poe('Pip',4,7); poe('Goblin',7,7); poe('Ilyra',6,7); poe('Zarek',6,8); pv('Goblin',60); G("G.menu()"); espera(600)
qual=os.environ.get('TELA','comando')
if qual=='comando':
    ev("(async function(){var G=__G.forca(function(g){return g});await G.conjurar(G.U[4],'comando',G.U[5],null,null)})();null")
else:
    G("G.poeEf(G.U[2],'santuario',{fonte:G.U[4],cd:20},true)")
    ev("(function(){window.__fila=[1];if(!R5._d20){R5._d20=R5.d20;R5.d20=function(v){if(window.__fila&&__fila.length){var x=__fila.shift();return {dados:[x],v:x}}return R5._d20(v)}}})()")
    ev("(async function(){var G=__G.forca(function(g){return g});await G.atacar(G.U[5],G.U[2],G.U[5].fi.armas[0])})();null")
for _ in range(80):
    if ev("!document.getElementById('reage').hidden"): break
    espera(100)
espera(700); print('botões:', ev("[].map.call(document.querySelectorAll('#reage button'),function(b){return b.textContent})"))
