# Modo guiado (etapa 4): magia ou habilidade ainda não automática aparece no menu com o custo e o texto;
# ao usar, pede o alvo, gasta ação/bônus/espaço, rola salvaguarda e dados, e o mestre escolhe o que aplicar.
exec(open('/tmp/vila/c_acao_base.py').read())
def bg(js): ev("window.__p=null;(async function(){var G=__G.forca(function(g){return g});%s})().then(function(r){window.__p={r:r===undefined?null:r}},function(e){window.__p={e:String(e.stack||e)}});null"%js)
def painel(t=8000):
    for _ in range(int(t/100)):
        b=ev('__G.botoes()')
        if b: return b
        espera(100)
    return None
# 1) leitura do texto
L=lambda t,nv,c: G("var r=G.leGuia(%s,%d,%d);return [r.dados||'',r.tipo||'',r.salv||'',!!r.metade,r.ataque||'',!!r.cura,r.conds]"%(json.dumps(t),nv,c))
confere('Raio Lunar', L('Um feixe de 1,5 m de luz: 2d10 radiante (Constituição para metade); transmorfos voltam à forma.',5,2), ['2d10','radiante','con',True,'',False,[]])
confere('Produzir Chama no 5º nível', L('Uma chama na mão ilumina e pode ser arremessada: 1d8 de fogo (aumenta nos níveis 5, 11 e 17).',5,0)[:2], ['2d8','fogo'])
confere('Chicote de Espinhos', L('Ataque mágico corpo a corpo: 1d6 de perfuração e puxa o alvo 3 m na sua direção (aumenta nos níveis 5, 11 e 17).',3,0)[:5], ['1d6','perfuração','',False,'corpo'])
confere('Badalar dos Mortos', L('Sabedoria ou 1d8 de necrótico (1d12 se o alvo estiver ferido); aumenta nos níveis 5, 11 e 17.',5,0)[:3], ['2d8','necrótico','sab'])
confere('Presença Feérica (condições)', L('Ação: criaturas num cubo de 3 m ficam enfeitiçadas ou amedrontadas até o fim do seu próximo turno (Sabedoria).',3,-1)[6], ['enfeiticado','amedrontado'])
confere('cura', L('Toca uma criatura: recupera 2d8 PV.',3,1)[5], True)
so('Zarek','Pip','Goblin'); pv('Goblin',80)
# 2) o menu do Pip mostra as magias guiadas no círculo delas; a reação guiada aparece sem poder usar
vez('Pip'); poe('Pip',5,7); poe('Goblin',8,7); poe('Zarek',4,7); G("G.menu()")
confere('Badalar dos Mortos no menu', item('Badalar dos Mortos')[:2], [True,'guiada · 18 m'])
confere('Espíritos Guardiões (pessoal, 4,5 m)', item('Espíritos Guardiões')[:2], [True,'guiada · pessoal (4,5 m)'])
tela('guiado_menu')
# 3) Badalar dos Mortos no goblin: falha na Sabedoria → sugere aplicar o dano; o mestre aplica
hp0=U('Goblin')['hp']; d20(2); escolhe('Badalar dos Mortos'); toca(8,7); bt=painel(); novos()
confere('botões (sugestão marcada)', [x.split(' ')[0] for x in bt], ['*Aplicar','Metade','Nada'])
tela('guiado_painel')
n=int(bt[0].split(' ')[1]); ev("__G.clicaPainel(%s)"%json.dumps(bt[0][1:])); pronto(); novos()
confere('dano aplicado e ação gasta', (hp0-U('Goblin')['hp'], U('Pip')['acao']), (n, False))
# 4) Escudo da Fé (ação bônus, 1º círculo, sem dados): gasta o bônus e o espaço; o mestre escolhe Nada
s1=G("return G.U[4].slots[1]"); escolhe('Escudo da Fé'); toca(4,7); bt=painel()
confere('só Nada', bt, ['*Nada']); ev("__G.responde(false)"); pronto(); novos()
confere('gastou bônus e espaço', (U('Pip')['bonus'], G("return G.U[4].slots[1]")), (False, s1-1))
# 5) Espíritos Guardiões no goblin a 4,5 m: passou na salvaguarda → sugere metade
vez('Pip'); poe('Goblin',7,7); G("G.menu()"); hp0=U('Goblin')['hp']; s3=G("return G.U[4].slots[3]")
d20(19); escolhe('Espíritos Guardiões'); toca(7,7); bt=painel(); novos()
confere('sugere metade', [x.split(' ')[0] for x in bt], ['Aplicar','*Metade','Nada'])
m=int(bt[1].split('(')[1].rstrip(')')); ev("__G.responde(true)") ; pronto(); novos()
confere('Enter/Usar aplica a sugestão (metade)', (hp0-U('Goblin')['hp'], G("return G.U[4].slots[3]")), (m, s3-1))
# 6) a reação guiada do Zarek (Repreensão Infernal) aparece, sem poder usar no turno
vez('Zarek'); G("G.menu()"); it=item('Repreensão Infernal')
confere('Repreensão Infernal', (it[0], 'Reação' in it[2]), (False, True))
# 7) sem ação, a magia guiada de ação fica indisponível
vez('Pip'); G("G.U[4].acao=false;G.menu()"); confere('sem ação', item('Badalar dos Mortos')[0], False)
