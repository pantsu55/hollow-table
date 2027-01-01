# Ataque desarmado: 1 + Força de dano contundente, com proficiência; quem não tem arma de perto ameaça com ele
# (ataque de oportunidade); o do monge vem da ficha (Artes Marciais)
exec(open('/tmp/vila/c_acao_base.py').read())
so('Zarek','Senna','Ilyra','Goblin'); pv('Goblin',60)
vez('Zarek'); poe('Zarek',5,7); poe('Goblin',6,7); poe('Senna',2,11); poe('Ilyra',2,12); G("G.menu()")
confere('item', item('Ataque desarmado')[:2], [True,'+6 · 4'])
hp0=U('Goblin')['hp']; d20(15); escolhe('Ataque desarmado'); toca(6,7); pronto(); novos()
confere('4 de dano contundente', hp0-U('Goblin')['hp'], 4)
confere('Ilyra (Força 8): 0 de dano', G("var a=G.desarmadoDe(G.U[2]);return [a.ataque,a.dano,a.tipo]"), [2,'0','contundente'])
# Senna só tem arco: ameaça com o ataque desarmado e faz o ataque de oportunidade
poe('Zarek',2,10); poe('Senna',5,7); vez('Goblin'); G("G.U[3].reacao=true;G.menu()")
d20(15); escolhe('Mover'); toca(9,7); pronto(); novos()
confere('ataque de oportunidade desarmado', any('Senna (Ataque desarmado) acerta Goblin' in l for l in ev('window.__LOG')), True)
# monge: o desarmado é o das Artes Marciais
N['Kai']=1; G("G.trocaUnidade(G.U[1],{nome:'Kai',cls:'monge',sub:'mao-aberta',race:'humano',lvl:5})")
confere('monge', G("var a=G.desarmadoDe(G.U[1]);return [a.nome,a.dano]"), ['Ataque desarmado','1d6+4'])
ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
