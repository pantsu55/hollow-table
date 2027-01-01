# tela da escolha do ponto da Bola de Fogo preparada (para foto.py)
exec(open('/tmp/vila/c_acao_base.py').read())
ev('__G.reacoes(null)'); ev("R5.MAGIAS['bola-fogo'].alcance=30")
so('Zarek','Ilyra','Goblin'); pv('Goblin',80)
vez('Ilyra'); poe('Ilyra',2,7); poe('Goblin',9,7); poe('Zarek',2,12); G("G.menu()"); escolhe('Preparar'); escolhe('Bola de Fogo')
vez('Goblin'); escolhe('Mover'); toca(7,7)
for _ in range(80):
    if ev('__G.pergunta()'): break
    espera(100)
ev('__G.responde(true)')
for _ in range(40):
    if ev('__G.pontoR()'): break
    espera(100)
toca(6,7); espera(900); print('painel:', ev('__G.pergunta()'))
