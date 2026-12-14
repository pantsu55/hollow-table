# Preparar com magia de área (etapa 4): conjura agora (espaço e concentração) e, quando um inimigo chega ao
# alcance, pergunta a reação e depois deixa escolher no mapa onde fica a área; "Não soltar" guarda tudo.
# O teste encurta o alcance da Bola de Fogo e do Sono (6 casas) para o gatilho caber no mapa.
exec(open('/tmp/vila/c_acao_base.py').read())
def pergunta(t=8000):
    for _ in range(int(t/100)):
        p=ev('__G.pergunta()')
        if p: return p
        espera(100)
    return None
def ponto(t=8000):
    for _ in range(int(t/100)):
        if ev('__G.pontoR()'): return True
        espera(100)
    return False
ev('__G.reacoes(null)'); ev("R5.MAGIAS['bola-fogo'].alcance=30;R5.MAGIAS.sono.alcance=30")
so('Zarek','Ilyra','Goblin'); pv('Goblin',80)
vez('Ilyra'); poe('Ilyra',2,7); poe('Goblin',9,7); poe('Zarek',2,12); G("G.menu()")
escolhe('Preparar'); confere('Bola de Fogo dá para preparar', bool(item('Bola de Fogo')) and item('Bola de Fogo')[0], True)
s3=G("return G.U[2].slots[3]"); escolhe('Bola de Fogo')
confere('conjurou e segura', (U('Ilyra')['conc'], 'preparado' in ef('Ilyra'), G("return G.U[2].slots[3]")), ('bola-fogo', True, s3-1))
# 1) o goblin chega a 6 casas: pergunta; Usar → escolhe o ponto (começa no goblin); muda o ponto; Soltar aqui
vez('Goblin'); hp0=U('Goblin')['hp']; escolhe('Mover'); toca(7,7); p=pergunta()
confere('pergunta a ação preparada', bool(p) and 'Ação preparada' in p and 'escolha no mapa' in p, True)
ev('__G.responde(true)'); confere('escolhendo o ponto', ponto(), True); espera(300)
p=ev('__G.pergunta()'); confere('área começa no goblin', bool(p) and '1 na área: Goblin' in p, True)
tela('preparar_area')
toca(13,7); espera(200); confere('ponto fora do alcance é ignorado', ev('__G.pergunta()'), p)
toca(5,7); espera(200); q=ev('__G.pergunta()'); confere('avisa quando pega aliado', ('Ilyra, Goblin' in q, 'inclui aliados' in q), (True, True))
toca(8,7); espera(200); q=ev('__G.pergunta()'); confere('volta para o goblin, sem a Ilyra', ('1 na área: Goblin' in q, 'inclui aliados' in q), (True, False))
d20(2); ev('__G.responde(true)'); pronto(); novos()
confere('soltou a Bola de Fogo', (U('Goblin')['hp']<hp0, 'preparado' in ef('Ilyra'), U('Ilyra')['conc'], G("return G.U[2].reacao")), (True, False, None, False))
# 2) Não soltar: a magia e a reação continuam guardadas (o goblin segue andando)
vez('Ilyra'); poe('Goblin',9,7); G("G.menu()"); escolhe('Preparar'); escolhe('Sono','1º círculo')   # etapa 7: com mais de um círculo possível, pergunta
vez('Goblin'); escolhe('Mover'); toca(7,7); pergunta(); ev('__G.responde(true)'); ponto(); espera(200)
pg.keyboard.press('Escape'); pronto(); novos()
confere('Não soltar guarda tudo', ('preparado' in ef('Ilyra'), U('Ilyra')['conc'], G("return G.U[2].reacao"), (U('Goblin')['x'],U('Goblin')['z'])), (True, 'sono', True, (7,7)))
ev("R5.MAGIAS['bola-fogo'].alcance=150;R5.MAGIAS.sono.alcance=90")
