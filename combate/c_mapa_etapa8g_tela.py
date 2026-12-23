# Etapa 8 (7ª parte): telas conferidas em 1200x900, 1180x820 e 390x844 (foto.py): Passos sem Pegadas com a Ladina escondida,
# o painel dos seis benefícios do Aprimorar Habilidade, a queda sem dano da Graça do Gato e Prender à Terra no corvo
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Ladina':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Zumbi':5,'Corvo':6}
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
def fim(n='Maga'): G("if(G.U[%d].conc)G.fimConc(G.U[%d],'solta')"%(N[n],N[n]))
ev("__G.rapido()")
G("G.U[0].slots={1:4,2:9,3:3};G.U.forEach(function(u){u.reacao=true})")
vez('Maga'); foto('e8g_mapa')
Ga("await G.conjurar(G.U[0],'passos-sem-pegadas',null,null,null)"); espera(500)
vez('Ladina'); d20(8); Ga("await G.esconder(G.U[1])"); espera(900); foto('e8g_escondida')
fim(); G("G.tiraEf(G.U[1],'escondido')"); vez('Maga')
# o painel de verdade (as perguntas ficam na tela), com o texto do que cada bicho dá
ev("__G.reacoes(null)"); ev("(function(){var G=__G.forca(function(g){return g});window.__feito=0;G.conjurar(G.U[0],'aprimorar-habilidade',null,[G.U[2]],null).then(function(){window.__feito=1})})()"); espera(500)
foto('e8g_painel')
r=ev("""(function(){var e=document.querySelector('#reage'),q=e.getBoundingClientRect(),b=[].slice.call(e.querySelectorAll('button')).map(function(x){return x.getBoundingClientRect()});
 return {op:b.length,cabe:q.left>=0&&q.right<=innerWidth&&q.top>=0&&q.bottom<=innerHeight,botoes:b.every(function(x){return x.left>=q.left-1&&x.right<=q.right+1&&x.bottom<=innerHeight}),alt:Math.min.apply(null,b.map(function(x){return Math.round(x.height)}))}})()""")
confere('o painel tem os seis benefícios, cabe na tela e os botões têm tamanho de toque', (r['op'],r['cabe'],r['botoes'],r['alt']>=30), (6,True,True,True))
ev("[].filter.call(document.querySelectorAll('#reage button'),function(b){return /Gato/.test(b.textContent)})[0].click()"); espera(900)
confere('a magia termina depois da escolha', ev('window.__feito'), 1); ev("__G.reacoes('sempre')")
vez('Guerreiro'); toca(5,1); espera(300); foto('e8g_gato'); pronto()   # desce da torre e pousa sem dano
fim(); vez('Maga'); d20(3); Ga("await G.conjurar(G.U[0],'prender-terra',G.U[6],null,null)"); espera(1200); G("G.painel(G.U[6])"); foto('e8g_terra')
print('fotos feitas', TAM)
