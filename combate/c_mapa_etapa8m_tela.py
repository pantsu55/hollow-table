# Etapa 8 (12ª parte): telas: Invocar Fera
exec(open('/tmp/vila/c_acao_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
vez('Maga'); ev("__G.reacoes(null)"); ev("__G.forca(function(G){G.conjurar(G.U[0],'invocar-fera',null,[5,4],null)});null"); espera(1600); foto('e8m_painel')   # a pergunta da forma, com os botões de verdade
ev("document.querySelector('#reage [data-i]').click()"); espera(1500); ev("__G.rapido()"); G("G.fimConc(G.U[0],'t');G.U[0].acao=true;G.U[0].magiaAcao=false")
ev("window.__opcaoR=['terra']"); Ga("await G.conjurar(G.U[0],'invocar-fera',null,[5,5],null)"); espera(1500); vez('Fera de Maga'); espera(900); foto('e8m_terra')
G("G.fimConc(G.U[0],'t')"); vez('Maga'); G("G.U[0].acao=true;G.U[0].magiaAcao=false"); ev("window.__opcaoR=['ar']"); Ga("await G.conjurar(G.U[0],'invocar-fera',null,[5,4],null)"); espera(1500); vez('Fera de Maga (2)') if False else espera(300); foto('e8m_ar')
print('fotos feitas', TAM)
