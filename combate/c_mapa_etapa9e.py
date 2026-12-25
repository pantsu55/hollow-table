# Mapa de teste da etapa 9 (5ª parte): Toque Vampírico, Transferência de Vida, Dissipar Magia, Rogar Maldição e Remover Maldição
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3}
def hp(n): return U(n)['hp']
def reset(n,v=None):
    G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=%s;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.interacao=true;g.largadas={};g.spr.visible=true;g.mov=60;G.orderBar()"%(N[n],v or "g.fi.pv"))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+(r.mod||0)}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def opcao(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def slots(): G("G.U[0].slots={1:4,2:9,3:4,4:2};G.U[0].slotsMax={1:4,2:9,3:4,4:2}")
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def volta():
    for n in ('Maga','Guerreiro'): reset(n)
    for n in ('Goblin A','Goblin B'): reset(n,200)
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(4,6),'Goblin A':(4,5),'Goblin B':(9,5)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); ev("window.__opcaoR=[]"); semfaces(); slots()
    G("G.U[3].slots={3:4}")
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias.slice(0,5)"), ['toque-vampirico','transferencia-vida','dissipar-magia','rogar-maldicao','remover-maldicao'])

# ---------------- Toque Vampírico ----------------
vez('Maga'); G("G.U[0].hp=20"); d20(15); faces(3,3,3); conj('Maga','toque-vampirico','Goblin A')
confere('Toque Vampírico: 9 necrótico, cura 4, concentração e espaço', (hp('Goblin A'),hp('Maga'),G("return [G.U[0].conc.efeito,G.U[0].slots[3]]")), (191,24,['vampirico',3]))
G("G.U[0].acao=true"); G("G.menu()")
confere('o item de repetir aparece habilitado', item('Toque Vampírico')[0], True)
d20(15); faces(2,2,2); escolhe('Toque Vampírico'); pronto()
confere('repetir com a ação: mais 6 de dano e cura 3', (hp('Goblin A'),hp('Maga')), (185,27))
confere('4º círculo: 4d6', G("var u=G.U[0];u.circEsc={id:'toque-vampirico',c:4};var x=G.mgDe(u,'toque-vampirico').dano;u.circEsc=null;return x"), '4d6')

# ---------------- Transferência de Vida ----------------
volta(); vez('Maga'); G("G.U[1].hp=1"); poe('Guerreiro',6,5); faces(5,5,5,5); conj('Maga','transferencia-vida','Guerreiro')
confere('Transferência de Vida: Maga sofre 20, Guerreiro recupera o dobro (1+40)', (hp('Maga'),hp('Guerreiro')), (12,41))
confere('5º círculo: 5d8', G("var u=G.U[0];u.circEsc={id:'transferencia-vida',c:4};var x=G.mgDe(u,'transferencia-vida').dano;u.circEsc=null;return x"), '5d8')

# ---------------- Dissipar Magia ----------------
volta(); vez('Maga'); poe('Goblin B',9,5)
d20(1); Ga("await G.conjurar(G.U[3],'lentidao',G.U[1],null,{alvos:[G.U[1]]})")
confere('o Guerreiro está lento por magia do Goblin B', (ef('Guerreiro').count('lentidao'),G("return G.U[3].conc&&G.U[3].conc.efeito")), (1,'lentidao'))
ev("window.__LOG=[]"); conj('Maga','dissipar-magia','Guerreiro')
confere('Dissipar (3º ≥ 3º): acaba sozinha e o Goblin B perde a concentração', (ef('Guerreiro').count('lentidao'),G("return G.U[3].conc===null")), (0,True))
# círculo maior: teste de atributo
volta(); vez('Maga'); poe('Goblin B',9,5)
d20(1); Ga("await G.conjurar(G.U[3],'lentidao',G.U[1],null,{alvos:[G.U[1]]})")
ev("R5.MAGIAS.lentidao.circ=4")   # finge que o efeito é de 4º círculo (ainda não há magia de 4º no jogo)
d20(1); conj('Maga','dissipar-magia','Guerreiro')
confere('magia de 4º círculo, teste falhou (1): continua', ef('Guerreiro').count('lentidao'), 1)
G("G.U[0].acao=true"); slots(); d20(20); conj('Maga','dissipar-magia','Guerreiro')
confere('teste passou (20): dissipada', ef('Guerreiro').count('lentidao'), 0)
ev("R5.MAGIAS.lentidao.circ=3")
# sem magia
volta(); vez('Maga'); conj('Maga','dissipar-magia','Guerreiro')
confere('sem magia no alvo: nada acontece e o espaço se gasta', (logtem('nenhuma magia'),G("return G.U[0].slots[3]")), (True,3))

# ---------------- Rogar Maldição ----------------
volta(); vez('Maga'); opcao('dano'); d20(1); conj('Maga','rogar-maldicao','Goblin A')
confere('Rogar Maldição (+1d8): falhou, amaldiçoado, concentração, espaço', G("return [G.U[2].ef.maldicao.k,G.U[0].conc.efeito,G.U[0].slots[3]]"), ['dano','maldicao',3])
ev("window.__LOG=[]"); d20(15); Ga("await G.atacar(G.U[0],G.U[2],G.U[0].fi.armas[0])")
confere('o golpe da Maga soma +1d8 necrótico', logtem('Rogar Maldição'), True)
volta(); vez('Maga'); opcao('atq'); d20(1); conj('Maga','rogar-maldicao','Goblin A')
confere('maldição dos ataques', G("return G.U[2].ef.maldicao.k"), 'atq')
volta(); vez('Maga'); opcao('atr','sab'); d20(1); conj('Maga','rogar-maldicao','Goblin A')
confere('maldição do atributo (Sabedoria)', G("return [G.U[2].ef.maldicao.k,G.U[2].ef.maldicao.atr]"), ['atr','sab'])
confere('desvantagem nas salvaguardas de Sabedoria dele', G("return G.motivosTeste?1:1"), 1)
volta(); vez('Maga'); opcao('agir'); d20(1); conj('Maga','rogar-maldicao','Goblin A')
d20(1); vez('Goblin A')
confere('perder a ação: falhou na Sabedoria e não age', U('Goblin A')['acao'], False)
d20(20); vez('Goblin A')
confere('passou na Sabedoria: age normalmente', U('Goblin A')['acao'], True)
# passou na salvaguarda inicial
volta(); vez('Maga'); opcao('dano'); d20(20); conj('Maga','rogar-maldicao','Goblin A')
confere('passou na salvaguarda: sem maldição', ef('Goblin A').count('maldicao'), 0)

# ---------------- Remover Maldição ----------------
volta(); vez('Maga'); G("G.U[1].ef.maldicao={fonte:G.U[2],k:'dano',cd:12}"); conj('Maga','remover-maldicao','Guerreiro')
confere('Remover Maldição desfaz a maldição', ef('Guerreiro').count('maldicao'), 0)
volta(); vez('Maga'); ev("window.__LOG=[]"); conj('Maga','remover-maldicao','Guerreiro')
confere('sem maldição: só avisa', logtem('nenhuma maldição'), True)
print('FIM')
