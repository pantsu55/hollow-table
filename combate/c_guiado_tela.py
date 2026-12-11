# tela do painel do modo guiado (para foto.py): Pip usa Badalar dos Mortos no goblin
exec(open('/tmp/vila/c_acao_base.py').read())
so('Zarek','Pip','Goblin'); pv('Goblin',80)
vez('Pip'); poe('Pip',5,7); poe('Goblin',8,7); poe('Zarek',4,7); G("G.menu()"); espera(1500)
d20(2); escolhe('Badalar dos Mortos'); toca(8,7)
for _ in range(80):
    if ev('__G.botoes()'): break
    espera(100)
espera(600); print('botões:', ev('__G.botoes()'))
