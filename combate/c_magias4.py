# Etapa 7 (3ª parte): o próximo acerto com arma (Destruição Lancinante, Trovejante e Colérica, Golpe Enredante, Saraivada de Espinhos),
# Golpe do Zéfiro e Bruxaria
exec(open('/tmp/vila/c_acao_base.py').read())
def da(quem,*ids): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=(u.fi.magias||[]).concat(%s);u.fi.conjurador=u.fi.conjurador||{atr:'car',cd:13,ataque:5};u.fi.espacos={1:4,2:3};u.slots={1:4,2:3};u.slotsMax={1:4,2:3}"%(N[quem],json.dumps(list(ids))))
def conj(quem,id,alvo=None): Ga("await G.conjurar(G.U[%d],%s,%s,null,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'G.U[%d]'%N[quem]))
def atk(quem,alvo,i=0): Ga("var u=G.U[%d];await G.atacar(u,G.U[%d],u.fi.armas[%d])"%(N[quem],N[alvo],i))
def hp(n): return U(n)['hp']
def novo(n): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=60;g.spr.visible=true;g.ef={};G.orderBar()"%N[n])
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
so('Zarek','Senna','Ilyra','Goblin','Goblin B','Zumbi')
semMagiaRaca('Zarek')   # tiefling: a Repreensão Infernal entrava no meio das salvaguardas dos espinhos
da('Zarek','destruicao-lancinante','destruicao-trovejante','destruicao-colerica','golpe-zefiro')
da('Senna','golpe-enredante','saraivada-espinhos')
da('Ilyra','bruxaria')
for n in ('Goblin','Goblin B','Zumbi'): pv(n,60)
vez('Zarek'); poe('Zarek',5,7); poe('Goblin',6,7); poe('Goblin B',6,8); poe('Senna',2,7); poe('Ilyra',3,9); poe('Zumbi',11,3)
# Destruição Lancinante: +1d6 fogo e o goblin pega fogo; no turno dele, 1d6 e Constituição
conj('Zarek','destruicao-lancinante'); confere('golpe preparado', ('proxGolpe' in ef('Zarek'), U('Zarek')['conc']), (True, 'destruicao-lancinante'))
d20(15); atk('Zarek','Goblin')
confere('o acerto soma o fogo e incendeia', (logtem('Destruição Lancinante 1d6'), 'queimando' in ef('Goblin'), 'proxGolpe' in ef('Zarek')), (True, True, False))
confere('a concentração passa para o goblin', G("return G.U[0].conc.alvos.map(function(o){return o.name})"), ['Goblin'])
h=hp('Goblin'); vez('Goblin'); confere('no começo do turno dele, queima', hp('Goblin')<h, True)
confere('o goblin pode apagar com a ação', item('Apagar as chamas')[0] if 'queimando' in ef('Goblin') else True, True)
if 'queimando' in ef('Goblin'): escolhe('Apagar as chamas')
confere('apagou: a magia termina', ('queimando' in ef('Goblin'), U('Zarek')['conc']), (False, None))
# Destruição Trovejante: Força ou empurrado 3 m e caído
vez('Zarek'); poe('Goblin',6,7); conj('Zarek','destruicao-trovejante'); d20(15,1); atk('Zarek','Goblin')
confere('empurrado 3 m e caído; a magia acaba', ((U('Goblin')['x'],U('Goblin')['z']), 'caido' in ef('Goblin'), U('Zarek')['conc']), ((8,7), True, None))
# Destruição Colérica: Sabedoria ou amedrontado; ação de Sabedoria vence o medo
poe('Goblin',6,7); G("G.tiraEf(G.U[5],'caido')"); conj('Zarek','destruicao-colerica'); d20(15,1); atk('Zarek','Goblin')
confere('amedrontado do Zarek', ('amedrontado' in ef('Goblin'), G("return G.U[5].ef.amedrontado.fonte===G.U[0]")), (True, True))
vez('Goblin'); confere('o goblin tem Vencer o medo', item('Vencer o medo')[0], True)
d20(20); escolhe('Vencer o medo'); pronto(); confere('venceu o medo', ('amedrontado' in ef('Goblin'), U('Zarek')['conc']), (False, None))
# Golpe do Zéfiro: sem ataque de oportunidade; uma vez, vantagem, +1d8 e +9 m
vez('Zarek'); poe('Goblin',6,7); conj('Zarek','golpe-zefiro'); m0=U('Zarek')['mov']
d20([3,17]); atk('Zarek','Goblin')
confere('o registro soma o total do dano', any('Golpe do Zéfiro 1d8' in l and '; total = ' in l for l in ev('window.__LOG')), True)
confere('vantagem, +1d8 de energia e +9 m', (logtem('vantagem: Golpe do Zéfiro'), logtem('Golpe do Zéfiro 1d8'), U('Zarek')['mov']), (True, True, m0+6))
d20(10); atk('Zarek','Goblin'); confere('só uma vez', sum(1 for l in ev('window.__LOG') if 'usa o Golpe do Zéfiro' in l), 1)
confere('sair do alcance não provoca ataque de oportunidade', G("return G.REACOES.oportunidade.pode(G.U[5],{quem:G.U[0],fase:'sai',para:{x:3,z:7}})"), False)
# Golpe Enredante (Senna, arco): Força ou impedido; 1d6 no começo do turno; Força de quem está ao lado solta
G("G.fimConc(G.U[0],null)"); novo('Goblin'); vez('Senna'); conj('Senna','golpe-enredante'); d20(18,1); atk('Senna','Goblin')
confere('preso nas vinhas', ('impedido' in ef('Goblin'), U('Senna')['conc']), (True, 'golpe-enredante'))
h=hp('Goblin'); vez('Goblin'); confere('as vinhas ferem no começo do turno', hp('Goblin')<h, True)
d20(20); escolhe('Soltar das vinhas'); pronto(); confere('soltou: a magia termina', ('impedido' in ef('Goblin'), U('Senna')['conc']), (False, None))
# Saraivada de Espinhos: só à distância; explode no alvo e a 1,5 m (Destreza, metade)
novo('Goblin'); novo('Goblin B'); vez('Senna'); conj('Senna','saraivada-espinhos'); d20(18,1,1,1); atk('Senna','Goblin')   # Zarek e os dois goblins falham: passando, metade de um 1 no d10 era 0 e o teste falhava 1 em 10
confere('os espinhos pegam os dois goblins', (logtem('espinhos explodem em volta de Goblin'), hp('Goblin B')<60), (True, True))
G("G.U[3].circEsc={id:'saraivada-espinhos',c:2}"); confere('no 2º círculo: 2d10', G("return G.ganhoCirculo(G.U[3],'saraivada-espinhos',2)"), '2d10 em volta'); G("G.U[3].circEsc=null")
# Bruxaria: +1d6 necrótico em cada acerto da Ilyra (mesmo com magia) e desvantagem nos testes do atributo
novo('Goblin'); vez('Ilyra'); ev("window.__opcaoR=['for']"); conj('Ilyra','bruxaria','Goblin')
confere('Bruxaria no goblin (Força)', G("return G.U[5].ef.bruxaria.atr"), 'for')
d20(18); Ga("await G.conjurar(G.U[2],'raio-fogo',G.U[5],null,null)"); confere('acerto da Ilyra soma 1d6 necrótico', logtem('Bruxaria 1d6'), True)
d20([15,4],10); Ga("await G.disputa(G.U[5],'atletismo',G.U[0],['atletismo'],'Goblin empurra')")
confere('teste de Força com desvantagem', logtem('d20 15 e 4 → 4 (desvantagem: Bruxaria)'), True)
pv('Goblin',1); d20(18); Ga("await G.conjurar(G.U[2],'raio-fogo',G.U[5],null,null)"); G("G.menu()")
confere('o alvo caiu: Mover a Bruxaria', item('Mover a Bruxaria')[0], True)
escolhe('Mover a Bruxaria'); tocaU('Goblin B'); pronto(); confere('a Bruxaria passa para o Goblin B, com o mesmo atributo', G("return G.U[6].ef.bruxaria&&G.U[6].ef.bruxaria.atr"), 'for')
print('fim')
