# Etapa 7 (5ª parte): Sussurros Dissonantes, Tremor de Terra, Infusão Cáustica de Tasha, Raio do Caos e Raio de Bruxa
exec(open('/tmp/vila/c_acao_base.py').read())
def fi(quem,js): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));%s"%(N[quem],js))
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def conta(txt): return sum(1 for l in ev('window.__LOG') if txt in l)
def conj(quem,id,alvo=None,ponto=None): Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def novo(n,v=60): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.spr.visible=true;g.ef={};g.reacao=true;G.orderBar()"%(N[n],v))
def faces(*v):
    """os próximos dados de dano (R5.rolar) saem com estas faces, na ordem"""
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
so('Ilyra','Zarek','Goblin','Goblin B','Zumbi')
fi('Ilyra',"u.fi.magias=u.fi.magias.concat(['sussurros','tremor-terra','acido-tasha','raio-caos','raio-bruxa']);u.slots={1:9,2:3};u.slotsMax={1:9,2:3}")
for n in ('Goblin','Goblin B','Zumbi','Zarek','Ilyra'): pv(n,60)
vez('Ilyra')

# ---- Sussurros Dissonantes: falhou, 3d6 e foge com a reação; passou, metade e fica ----
poe('Ilyra',4,7); poe('Goblin',6,7); poe('Zarek',7,8); poe('Goblin B',13,13); poe('Zumbi',13,12)
h=hp('Goblin'); d20(1); conj('Ilyra','sussurros','Goblin'); g=U('Goblin')
confere('falhou: dano psíquico e foge para longe', (hp('Goblin')<h, G("return R5.dist(G.U[5].x,G.U[5].z,4,7)")>2, G("return G.U[5].reacao")), (True, True, False))
novo('Goblin'); poe('Goblin',6,7); h=hp('Goblin'); d20(20); conj('Ilyra','sussurros','Goblin')
confere('passou: metade e não sai do lugar', (logtem('passa na salvaguarda e sofre metade'), hp('Goblin')<h, (U('Goblin')['x'],U('Goblin')['z']), G("return G.U[5].reacao")), (True, True, (6,7), True))
novo('Goblin'); poe('Goblin',6,7); G("G.U[5].reacao=false"); d20(1); conj('Ilyra','sussurros','Goblin')
confere('sem reação: sofre e fica', ((U('Goblin')['x'],U('Goblin')['z']), logtem('não tem reação para fugir')), ((6,7), True))

# ---- Tremor de Terra: raio de 3 m; Destreza ou 1d6 e caído; o chão vira terreno difícil ----
novo('Goblin'); novo('Goblin B'); poe('Goblin',5,7); poe('Goblin B',4,9); poe('Zarek',13,13); poe('Zumbi',8,7)
h1=hp('Goblin'); h2=hp('Goblin B'); d20(1,20); conj('Ilyra','tremor-terra')
confere('quem falha: dano e caído; quem passa: nada', (hp('Goblin')<h1, 'caido' in ef('Goblin'), hp('Goblin B'), 'caido' in ef('Goblin B'), hp('Zumbi')), (True, True, h2, False, 60))
confere('terreno difícil em volta (não embaixo dela)', (G("return G.info(5,7).dificil"), G("return G.info(4,7).dificil"), G("return G.info(8,7).dificil")), (True, False, False))
confere('não conta no limite de Moldar a Terra', G("return G.magicos().filter(function(a){return a.tremor}).length")>2, True)

# ---- Infusão Cáustica de Tasha: linha de 9 m; Destreza ou coberto de ácido, 2d4 no começo de cada turno; ação raspa ----
novo('Goblin'); novo('Goblin B'); poe('Goblin',6,3); poe('Goblin B',8,3); poe('Ilyra',4,3); poe('Zumbi',13,12)
d20(1,1); conj('Ilyra','acido-tasha',None,[5,3])
confere('os dois cobertos, concentração neles', ('caustico' in ef('Goblin'), 'caustico' in ef('Goblin B'), G("return G.U[2].conc.alvos.length"), G("return G.U[2].conc.efeito")), (True, True, 2, 'caustico'))
confere('sem dano na hora', (hp('Goblin'), hp('Goblin B')), (60, 60))
vez('Goblin'); confere('no começo do turno, 2d4 de ácido', hp('Goblin')<60, True)
confere('o goblin pode raspar com a ação', item('Raspar o ácido')[0], True)
escolhe('Raspar o ácido'); confere('raspou: a concentração segue no outro', ('caustico' in ef('Goblin'), G("return G.U[2].conc.alvos.map(function(o){return o.name})")), (False, ['Goblin B']))
G("G.U[2].conc&&G.fimConc(G.U[2],'teste')"); confere('fim da concentração tira o ácido', 'caustico' in ef('Goblin B'), False)

# ---- Raio do Caos: 2d8 + 1d6; escolhe o tipo entre os d8; d8 iguais saltam para outro inimigo a até 9 m ----
vez('Ilyra'); novo('Goblin'); novo('Goblin B'); novo('Zumbi'); poe('Ilyra',4,7); poe('Goblin',8,7); poe('Goblin B',10,7); poe('Zumbi',8,10); poe('Zarek',9,8)
ev("window.__opcaoR=['psíquico']"); d20(18); faces(3,7,4); conj('Ilyra','raio-caos','Goblin')
confere('tipo escolhido entre os dois d8 (3 fogo, 7 psíquico)', (logtem('d8 3 e 7 → psíquico'), hp('Goblin'), logtem('o raio vai saltar')), (True, 60-14, False))
novo('Goblin'); d20(18,18); faces(5,5,2, 1,2,1); conj('Ilyra','raio-caos','Goblin')
confere('d8 iguais: elétrico e salta para outro inimigo (não para o Paladino)', (logtem('d8 5 e 5 → elétrico; os d8 empataram'), hp('Goblin'), any(hp(n)<60 for n in ('Goblin B','Zumbi')), hp('Zarek')), (True, 60-12, True, 60))
confere('no 2º círculo, 2d8 + 2d6', G("var u=G.U[2];u.circEsc={id:'raio-caos',c:2};var x=G.mgDe(u,'raio-caos');u.circEsc=null;return x.caos"), '2d6')

# ---- Raio de Bruxa: ataque 1d12; depois, a ação mantém (1d12 automático); outra ação, distância ou fim da concentração acabam ----
novo('Goblin'); novo('Goblin B'); poe('Goblin',7,7); poe('Goblin B',13,13); poe('Zumbi',13,12)
d20(18); conj('Ilyra','raio-bruxa','Goblin')
confere('acertou: ligado, concentração', ('raioBruxa' in ef('Goblin'), U('Ilyra')['conc']), (True, 'raio-bruxa'))
fim(); vez('Ilyra'); confere('o menu tem Manter o Raio de Bruxa', item('Manter o Raio de Bruxa')[0], True)
h=hp('Goblin'); escolhe('Manter o Raio de Bruxa'); pronto(); confere('1d12 automático', (hp('Goblin')<h, logtem('mantém o Raio de Bruxa')), (True, True))
fim(); confere('manteve: não acaba no fim do turno', U('Ilyra')['conc'], 'raio-bruxa')
vez('Ilyra'); d20(15); Ga("var u=G.U[2];u.acao=false;await G.atacar(u,G.U[6],u.fi.armas[0])"); fim()
confere('usou a ação em outra coisa: acaba', (U('Ilyra')['conc'], 'raioBruxa' in ef('Goblin')), (None, False))
vez('Ilyra'); d20(18); conj('Ilyra','raio-bruxa','Goblin'); poe('Goblin',11,13); fim()
confere('alvo a mais de 9 m: acaba', U('Ilyra')['conc'], None)
