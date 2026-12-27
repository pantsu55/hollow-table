# Preparar (ação): um ataque ou uma magia para a reação, disparados quando um inimigo chega ao alcance;
# a magia é conjurada na hora (gasta o espaço e segura a concentração); tudo se perde no começo do próximo turno
exec(open('/tmp/vila/c_acao_base.py').read())
semMagiaRaca()
so('Zarek','Ilyra','Senna','Goblin'); pv('Goblin',80)
vez('Zarek'); poe('Zarek',5,7); poe('Goblin',8,7); poe('Ilyra',2,11); poe('Senna',2,12); G("G.menu()")
escolhe('Preparar'); confere('página do Preparar', ev('__G.menu()'), ['Machado de Batalha','Ataque desarmado','◂ Voltar'])
escolhe('Machado de Batalha'); confere('preparado', ('preparado' in ef('Zarek'), U('Zarek')['acao']), (True,False))
tela('preparar1')
# 1) o goblin chega perto: o machado desce (reação), e ele segue em frente
vez('Goblin'); confere('dura até o turno do Zarek', 'preparado' in ef('Zarek'), True)
hp0=U('Goblin')['hp']; d20(15); escolhe('Mover'); toca(6,7); pronto(); novos()
confere('reagiu ao chegar', (U('Goblin')['hp']<hp0, 'preparado' in ef('Zarek'), G("return G.U[0].reacao")), (True,False,False))
confere('o goblin chegou', (U('Goblin')['x'],U('Goblin')['z']), (6,7))
# 2) sem gatilho, acaba no começo do próximo turno
vez('Zarek'); poe('Goblin',9,7); G("G.menu()"); escolhe('Preparar'); escolhe('Machado de Batalha'); vez('Zarek'); novos()
confere('acabou sem disparar', 'preparado' in ef('Zarek'), False)
# 3) empurrado para o alcance também dispara (Senna empurra o goblin para perto do Zarek)
escolhe('Preparar'); escolhe('Machado de Batalha')
vez('Senna'); poe('Goblin',7,7); poe('Senna',8,7); G("G.menu()"); hp0=U('Goblin')['hp']
d20(15,3,15); escolhe('Empurrar'); toca(7,7); pronto(); novos()
confere('empurrão dispara o preparado', ((U('Goblin')['x'],U('Goblin')['z']), U('Goblin')['hp']<hp0, 'preparado' in ef('Zarek')), ((6,7),True,False))
# 4) magia preparada (Toque Chocante): conjura agora, concentração, dispara quando o goblin chega a 1,5 m
vez('Ilyra'); poe('Ilyra',5,10); poe('Goblin',8,10); G("G.menu()"); escolhe('Preparar')
m=ev('__G.menu()'); confere('magias que dá para preparar', [x for x in m if x in ('Raio de Fogo','Raio de Gelo','Toque Chocante','Mísseis Mágicos','Raio Ardente','Sono','Bola de Fogo','Voo')], ['Raio de Fogo','Raio de Gelo','Toque Chocante','Mísseis Mágicos','Sono','Raio Ardente','Bola de Fogo'])
escolhe('Toque Chocante'); confere('segura a magia', (U('Ilyra')['conc'], 'preparado' in ef('Ilyra')), ('toque-chocante',True))
vez('Goblin'); hp0=U('Goblin')['hp']; d20(15); escolhe('Mover'); toca(6,10); pronto(); novos()
confere('soltou o Toque Chocante', (U('Goblin')['hp']<hp0, U('Ilyra')['conc'], 'preparado' in ef('Ilyra')), (True,None,False))
# 5) magia com espaço: o espaço é gasto ao preparar e se perde se não disparar
vez('Ilyra'); poe('Goblin',12,12); G("G.menu()"); s0=U('Ilyra')['slots']['2']; escolhe('Preparar'); escolhe('Raio Ardente','2º círculo')   # etapa 7: com mais de um círculo possível, pergunta
confere('gastou o espaço de 2º', U('Ilyra')['slots']['2'], s0-1)
vez('Ilyra'); novos(); confere('perdeu a magia', (U('Ilyra')['conc'], 'preparado' in ef('Ilyra'), U('Ilyra')['slots']['2']), (None,False,s0-1))
# 6) perder a concentração (dano, falha na Constituição) solta a magia preparada
s1=U('Ilyra')['slots']['1']; escolhe('Preparar'); escolhe('Mísseis Mágicos','1º círculo'); confere('gastou o de 1º', U('Ilyra')['slots']['1'], s1-1)
d20(2); Ga("await G.dano(G.U[2],8,'fogo',G.U[5])"); novos()
confere('concentração quebrada', (U('Ilyra')['conc'], 'preparado' in ef('Ilyra')), (None,False))
# 7) sem ação, não prepara
vez('Zarek'); G("G.U[0].acao=false;G.menu()"); confere('sem ação', item('Preparar')[0], False)
