# Os cinco heróis de exemplo na vila, pela classe e pela raça (pedido do Gabriel, 26/12/2026). As contas de cada ficha estão em t_fichas.js; aqui, o que se vê e o que se joga
exec(open('/tmp/vila/c_etapa9_base.py').read())
def sl(n): return [U(n)['slots'].get(str(c),0) for c in (1,2,3)]
ev("__G.reacoes('nunca')")
# a ficha completa: cada bloco uma vez só, com nomes de gente (nada de "raca_escuridao")
for n in ('Zarek','Vesh','Ilyra','Senna','Pip'):
    G("G.abreFicha(G.U[%d])"%N[n]); espera(250); t=ev("[].map.call(document.querySelectorAll('#fichaC .bloco h3'),function(h){return h.textContent})"); txt=ev("document.querySelector('#fichaC').textContent")
    confere('ficha de '+n+': blocos sem repetição', [len(t)>4,sorted(set(x for x in t if t.count(x)>1)),'raca_' in txt or 'undefined' in txt or 'NaN' in txt], [True,[],False])
    if n=='Ilyra': fichaI=txt
    G("G.fechaFicha()"); espera(150)
# Ilyra: "You prepare the list of wizard spells [...] equal to your Intelligence modifier + your wizard level" (4 + 5 = 9, contando a Armadura Arcana); o que está no menu não aparece como não preparado
vez('Ilyra'); G("G.menu()"); noMenu=G("return G.U[2].fi.magias.filter(function(m){return R5.MAGIAS[m].circ>0}).map(function(m){return R5.MAGIAS[m].nome})"); fora=G("return G.U[2].fi.magiasOutras.filter(function(m){return /não preparada/.test(m.obs)}).map(function(m){return m.nome})")
confere('Ilyra: 8 no combate e a Armadura Arcana; 5 do grimório ficaram de fora', [len(noMenu),sorted(set(noMenu)&set(fora)),len(fora)], [8,[],5]); confere('o grimório tem 14 magias', len(noMenu)+1+len(fora), 6+2*4)
# "Mage Armor [...] 8 hours": a que já está de pé saiu de um espaço de 1º do dia; o descanso longo devolve os espaços e ela conjura outra
confere('CA 15 e 3 de 4 espaços de 1º', [G("return G.ca(G.U[2])"),sl('Ilyra')], [15,[3,3,2]])
reset('Goblin',60); poe('Ilyra',4,10); poe('Goblin',8,10); vez('Ilyra'); escolhe('Mísseis Mágicos','1º círculo'); espera(250); toca(8,10); espera(250); toca(8,10); toca(8,10); espera(250); pronto(); a=sl('Ilyra'); G("G.descansa(G.U[2],'curto')"); b1=sl('Ilyra'); G("G.descansa(G.U[2],'longo')"); confere('gasta um; a Recuperação Arcana (3 níveis de espaços) devolve; o descanso longo, também', [a,b1,sl('Ilyra')], [[2,3,2],b1,[3,3,2]])
confere('Recuperação Arcana: no máximo metade do nível, para cima, em níveis de espaço', sum((y-x)*c for c,(x,y) in enumerate(zip(a,b1),1))<=3, True)
# Zarek, tiferino: "Infernal Legacy": Repreensão Infernal "as a 2nd-level spell" (3d10, Destreza CD 13) e Escuridão, uma vez cada por descanso longo; sem espaço nenhum
poe('Zarek',4,10); poe('Goblin',5,10); poe('Ilyra',1,1); reset('Goblin',60); G("G.U[0].reacao=true;G.U[0].hp=G.U[0].hpMax"); ev("__G.reacoes('sempre')"); limpalog()
faces(4,4,4); d20(1); Ga("await G.dano(G.U[0],2,'cortante',G.U[5])"); pronto(); d20(); semfaces(); ev("__G.reacoes('nunca')")
confere('Repreensão Infernal: 3d10 no goblin que o feriu, com a reação', [60-U('Goblin')['hp'],G("return G.U[0].reacao"),G("return G.U[0].rec['raca_repreensao-infernal']")], [12,False,0])
G("G.U[0].reacao=true"); confere('só uma vez', G("return G.reacoesDe(G.U[0]).indexOf('repreensao')>=0&&G.REACOES.repreensao.pode(G.U[0],{alvo:G.U[0],fonte:G.U[5],qtd:5})"), False)
vez('Zarek'); escolhe('Escuridão'); espera(200); toca(8,8); espera(200); pronto(); confere('Escuridão: ação e concentração, sem espaço', [U('Zarek')['conc'],G("return G.U[0].acao"),G("return G.U[0].rec.raca_escuridao")], ['escuridao',False,0])
G("G.fimConc?G.fimConc(G.U[0]):0;G.U[0].acao=true;G.menu()"); confere('depois, o menu diz quando ela volta', item('Escuridão')[2], 'Já foi usada: volta no descanso longo.')
limpalog(); G("G.descansa(G.U[0],'curto')"); a=G("return G.U[0].rec.raca_escuridao"); limpalog(); G("G.descansa(G.U[0],'longo')"); confere('volta no descanso longo, com o nome da magia', [a,G("return G.U[0].rec.raca_escuridao"),logtem('Escuridão'),logtem('raca_')], [0,1,True,False])
