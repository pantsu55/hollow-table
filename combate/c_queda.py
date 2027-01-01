# Queda: 1d6 a cada 3 m; quem se machuca na queda fica caído e para de andar; menos de 3 m não machuca
exec(open('/tmp/vila/c_acao_base.py').read())
so('Zarek','Goblin'); pv('Capitão Rask',60); pv('Zarek',60)
vez('Capitão Rask'); poe('Zarek',5,12); poe('Goblin',4,12); G("G.menu()")
c=G("var c=G.caminhosDe(G.U[7])['13,3'];return c&&[c.custo,c.queda,G.passosTxt(c)]"); print('  ', c)
confere('da torre: 1d6 no caminho', (c[1], 'queda' in c[2]), (1,True))
escolhe('Mover'); toca(13,3); pronto(); novos(); r=U('Capitão Rask')
confere('caiu da torre', ((r['x'],r['z']), 54<=r['hp']<=59, 'caido' in r['ef']), ((13,3),True,True))
# do alto do telhado (3 m): 1d6 e caído, e não segue o caminho
vez('Zarek'); poe('Zarek',1,9); G("G.menu()"); c=G("var c=G.caminhosDe(G.U[0])['1,6'];return c&&__G.R5.rota(c).map(function(p){return [p.x,p.z,p.passo.queda]})")
confere('caminho com a queda no começo', (len(c), c[0][1:]), (3,[8,1]))
escolhe('Mover'); toca(1,6); pronto(); novos(); z=U('Zarek')
confere('parou caído na queda', ('caido' in z['ef'], z['hp']<60, z['z']), (True,True,8))
# da beirada (2,6 m): sem dano, segue andando
vez('Zarek'); poe('Zarek',1,1); G("G.tiraEf(G.U[0],'caido');G.menu()"); hp0=U('Zarek')['hp']
c=G("var c=G.caminhosDe(G.U[0])['0,3'];return c&&__G.R5.rota(c).map(function(p){return [p.x,p.z,p.passo.queda]})"); print('  ', c)
escolhe('Mover'); toca(0,3); pronto(); novos(); z=U('Zarek')
confere('desceu sem dano e seguiu', ((z['x'],z['z']), z['hp']==hp0, 'caido' in z['ef']), ((0,3),True,False))
