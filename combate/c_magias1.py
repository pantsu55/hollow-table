# Etapa 7 (1ª parte): magias de 1º círculo de dano. Mãos Flamejantes (cone, Destreza, metade, acende objetos), Onda Trovejante
# (cubo, Constituição, empurra 3 m quem falha), Braços de Hadar (em volta, Força, sem reação), Infligir Ferimentos (toque),
# Raio Nauseante (envenenado até o fim do próximo turno de quem conjura) e Orbe Cromático (escolhe o tipo).
exec(open('/tmp/vila/c_acao_base.py').read())
semMagiaRaca()   # a Repreensão Infernal do Zarek gastava um d20 da fila e feria quem não devia
def da(quem,*ids): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=u.fi.magias.concat(%s)"%(N[quem],json.dumps(list(ids))))
def conj(quem,id,alvo=None,ponto=None,alvos=None):
    a='G.U[%d]'%N[alvo] if alvo else 'null'; p=json.dumps(ponto) if ponto else 'null'
    o='{alvos:[%s]}'%','.join('G.U[%d]'%N[x] for x in alvos) if alvos else 'null'
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,%s)"%(N[quem],json.dumps(id),a,p,o))
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def slots(n): return U(n)['slots']
so('Ilyra','Pip','Zarek','Goblin','Goblin B','Zumbi')
da('Ilyra','maos-flamejantes','onda-trovejante','bracos-hadar','raio-nauseante','orbe-cromatico')
da('Pip','infligir')
for n in ('Goblin','Goblin B','Zumbi'): pv(n,60)

# Mãos Flamejantes: cone de 4,5 m saindo da Ilyra; uma rolagem para todos, metade para quem passa
poe('Ilyra',4,7); poe('Goblin',6,7); poe('Goblin B',7,8); poe('Zumbi',8,3); poe('Pip',2,9); poe('Zarek',3,9)
cel=G("return G.celulas(G.U[2],__G.R5.MAGIAS['maos-flamejantes'],[6,7]).map(function(q){return q.join(',')})")
confere('o cone pega as duas casas dos goblins', ('6,7' in cel, '7,8' in cel, '8,3' in cel), (True, True, False))
s0=slots('Ilyra')['1']
d20(1,20); conj('Ilyra','maos-flamejantes',ponto=[6,7])
da1,da2=60-hp('Goblin'),60-hp('Goblin B')
confere('quem falha sofre tudo, quem passa a metade da mesma rolagem', (da1>=3 and da1<=18, da2==da1//2), (True, True))
confere('gastou um espaço de 1º', slots('Ilyra')['1'], s0-1)
confere('o registro diz o círculo', logtem('Mãos Flamejantes (Burning Hands) (1º círculo)'), True)
# objetos na área pegam fogo (um barril no caminho do cone)
bar=G("for(var x=0;x<G.V.COLS;x++)for(var z=0;z<G.V.ROWS;z++)if(G.M[x][z].barrel&&!G.FOGO[x+','+z])return [x,z];return null")
if bar:
    bx,bz=bar; achou=None
    for dx,dz in ((-1,0),(1,0),(0,-1),(0,1),(-2,0),(2,0),(0,-2),(0,2)):
        x,z=bx+dx,bz+dz
        if G("var t=G.M[%d]&&G.M[%d][%d];return !!(t&&t.walk&&!t.barrel&&!t.tree&&!G.occ(%d,%d))"%(x,x,z,x,z)):
            achou=(x,z); break
    if achou:
        poe('Ilyra',achou[0],achou[1]); conj('Ilyra','maos-flamejantes',ponto=[bx,bz])
        confere('o barril no cone pega fogo', (str(bx)+','+str(bz)) in G("return Object.keys(G.FOGO)"), True)
    else: print('   (sem casa livre perto do barril)')
else: print('   (vila sem barril)')

# Onda Trovejante: cubo de 4,5 m ao lado de quem conjura; empurra 3 m quem falha, metade e sem empurrão quem passa
G("Object.keys(G.FOGO).forEach(function(k){delete G.FOGO[k]})")
poe('Ilyra',4,7); poe('Goblin',5,7); poe('Goblin B',6,8)
pv('Goblin',60); pv('Goblin B',60)
cel=G("return G.celulas(G.U[2],__G.R5.MAGIAS['onda-trovejante'],[5,7]).map(function(q){return q.join(',')})")
confere('o cubo tem 9 casas, todas do lado de lá', (len(cel), '4,7' in cel, '5,7' in cel, '7,8' in cel), (9, False, True, True))
d20(1,20); conj('Ilyra','onda-trovejante',ponto=[5,7])
g,gb=U('Goblin'),U('Goblin B')
confere('quem falhou foi empurrado 3 m para longe da Ilyra', (g['x'],g['z']), (7,7))
confere('quem passou fica no lugar', (gb['x'],gb['z']), (6,8))
confere('metade para quem passou', 60-gb['hp']==(60-g['hp'])//2, True)

# Braços de Hadar: todos a até 3 m de quem conjura (aliados também), Força; quem falha fica sem reação até o próximo turno dele
poe('Ilyra',4,7); poe('Goblin',5,7); poe('Goblin B',6,7); poe('Zarek',4,9); poe('Zumbi',8,7); pv('Zarek',60)
d20(20,1,1); conj('Ilyra','bracos-hadar')   # a ordem é a da lista: Zarek, Goblin, Goblin B
confere('pegou os dois goblins e o Zarek, não o zumbi a 6 m', (hp('Goblin')<60, hp('Goblin B')<60, hp('Zarek')<60, hp('Zumbi')), (True, True, True, 60))
confere('quem falhou está sem reação', ('semReacao' in ef('Goblin'), 'semReacao' in ef('Goblin B')), (True, True))
confere('quem passou reage', 'semReacao' in ef('Zarek'), False)
vez('Goblin'); confere('no turno dele a reação volta', 'semReacao' in ef('Goblin'), False)
vez('Ilyra')

# Infligir Ferimentos: ataque mágico corpo a corpo, 3d10 necrótico
poe('Pip',5,6); poe('Goblin',5,7); pv('Goblin',60)
d20(15); conj('Pip','infligir',alvo='Goblin')
d=60-hp('Goblin'); confere('Infligir Ferimentos tira 3d10', 3<=d<=30, True)
confere('é necrótico', logtem('necrótico'), True)

# Raio Nauseante: 2d8 de veneno; Constituição ou envenenado até o fim do próximo turno de quem conjura
poe('Ilyra',4,7); poe('Goblin',8,7); pv('Goblin',60)
vez('Ilyra'); d20(15,1); conj('Ilyra','raio-nauseante',alvo='Goblin')
confere('acertou e o goblin falhou: envenenado', 'envenenado' in ef('Goblin'), True)
fim(); confere('o fim do turno em que conjurou não conta', 'envenenado' in ef('Goblin'), True)
vez('Goblin'); confere('continua envenenado no turno dele', 'envenenado' in ef('Goblin'), True)
vez('Ilyra'); confere('ainda no começo do próximo turno da Ilyra', 'envenenado' in ef('Goblin'), True)
fim(); confere('acaba no fim do próximo turno da Ilyra', 'envenenado' in ef('Goblin'), False)
vez('Ilyra')
poe('Zumbi',8,8); d20(15,1); conj('Ilyra','raio-nauseante',alvo='Zumbi')
confere('o zumbi é imune a veneno e a envenenado', (hp('Zumbi'), 'envenenado' in ef('Zumbi')), (60, False))

# Orbe Cromático: escolhe o tipo
pv('Goblin',60); ev("window.__opcaoR=['frio']"); d20(15); conj('Ilyra','orbe-cromatico',alvo='Goblin')
confere('Orbe Cromático de frio', (logtem('Orbe Cromático: frio.'), hp('Goblin')<60, logtem('de frio') or logtem('frio')), (True, True, True))
ev("window.__opcaoR=['veneno']"); d20(15); conj('Ilyra','orbe-cromatico',alvo='Zumbi')
confere('de veneno no zumbi: imune', hp('Zumbi'), 60)
print('fim')
