# Etapa 7 (1ª parte): espaço maior (o menu pergunta o círculo só quando há mais de um possível) e as magias de 1º círculo
# de proteção e reforço: Vitalidade Falsa, Armadura de Agathys, Armadura Arcana, Escudo da Fé, Favor Divino e Perdição.
exec(open('/tmp/vila/c_acao_base.py').read())
def da(quem,*ids): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=u.fi.magias.concat(%s)"%(N[quem],json.dumps(list(ids))))
def fi(quem,js): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));%s"%(N[quem],js))
def conj(quem,id,alvo=None,ponto=None,alvos=None):
    a='G.U[%d]'%N[alvo] if alvo else 'null'; p=json.dumps(ponto) if ponto else 'null'
    o='{alvos:[%s]}'%','.join('G.U[%d]'%N[x] for x in alvos) if alvos else 'null'
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,%s)"%(N[quem],json.dumps(id),a,p,o))
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def slots(n): return U(n)['slots']
def setslots(n,d): G("var u=G.U[%d];u.slots=%s"%(N[n],json.dumps(d)))
def pvt(n): return G("return G.U[%d].pvt||0"%N[n])
def ca(n): return G("return G.ca(G.U[%d])"%N[n])
def menu(): return ev('__G.menu()')
def cabec(): return ev("(function(){return [].map.call(document.querySelectorAll('#cmd .sec span'),function(s){return s.textContent})})()")
so('Ilyra','Pip','Zarek','Vesh','Goblin','Goblin B','Zumbi')
da('Ilyra','vitalidade-falsa','armadura-arcana','perdicao')
da('Pip','perdicao','favor-divino','infligir')
fi('Vesh',"u.fi.conjurador={atr:'car',cd:13,ataque:5};u.fi.pacto=3;u.fi.espacos={3:2};u.slots={3:2};u.slotsMax={3:2};u.fi.magias=['agathys','bracos-hadar']")

# ---- espaço maior ----
vez('Ilyra'); poe('Ilyra',4,7); poe('Goblin',8,7); pv('Goblin',60)
setslots('Ilyra',{'1':4,'2':3,'3':2})
confere('círculos possíveis dos Mísseis', G("return G.circulosPossiveis(G.U[2],'misseis')"), [1,2,3])
escolhe('Mísseis Mágicos')
confere('o menu pergunta o círculo', cabec()[-1:], ['Em que círculo conjurar Mísseis Mágicos?'])
confere('os três círculos e Voltar', [m for m in menu()], ['1º círculo','2º círculo','3º círculo','◂ Voltar'])
confere('a dica diz o que muda', G("return G.ganhoCirculo(G.U[2],'misseis',2)"), '4 dardos')
tela('m2_circulo')
escolhe('2º círculo'); confere('depois de escolher, vai para o alvo', ev("__G.estado().modo"), 'magia')
tocaU('Goblin'); pronto()
confere('4 dardos no 2º círculo', sum(1 for l in ev('window.__LOG') if 'Mísseis Mágicos acertam' in l), 1)
confere('gastou o espaço de 2º', slots('Ilyra'), {'1':4,'2':2,'3':2})
confere('o registro diz 2º círculo', logtem('Mísseis Mágicos (Magic Missile) (2º círculo)'), True)
confere('o dano veio de 4 dardos (4 a 20)', 4*2<=60-hp('Goblin')<=4*5, True)
# Voltar desfaz a escolha; cancelar a mira também
vez('Ilyra'); escolhe('Mísseis Mágicos','◂ Voltar'); confere('Voltar volta ao menu', 'Cajado' in menu(), True)
escolhe('Mísseis Mágicos','3º círculo'); raiz(); confere('cancelar a mira esquece o círculo', G("return G.U[2].circEsc||null"), None)
# só um círculo possível: não pergunta (e usa o maior, que é o que sobra)
setslots('Ilyra',{'1':0,'2':1,'3':0}); pv('Goblin',60)
escolhe('Mísseis Mágicos'); confere('com um só círculo possível, não pergunta', ev("__G.estado().modo"), 'magia')
tocaU('Goblin'); pronto()
confere('sem espaço de 1º, usa o de 2º (e sai mais forte)', (slots('Ilyra')['2'], 4*2<=60-hp('Goblin')<=4*5), (0, True))
vez('Ilyra'); setslots('Ilyra',{'1':0,'2':0,'3':0})
confere('sem espaço nenhum: o motivo', item('Mísseis Mágicos')[0:1]+[('Sem espaços de 1º círculo ou maior' in item('Mísseis Mágicos')[2])], [False, True])
# Sono, Curar e Bênção crescem; Escudo Arcano não muda (a dica avisa)
setslots('Ilyra',{'1':4,'2':3,'3':2})
confere('Sono no 3º', G("return G.ganhoCirculo(G.U[2],'sono',3)"), '9d8 de PV de criaturas')
confere('Passos Longos ainda não cresce (a dica avisa)', G("return G.ganhoCirculo(G.U[2],'passos-longos',2)"), '')
confere('Curar Ferimentos no 2º', G("return G.ganhoCirculo(G.U[4],'curar',2)"), 'cura 2d8')
# Preparar também pergunta
vez('Ilyra'); poe('Goblin',4,12); escolhe('Preparar','Mísseis Mágicos'); confere('Preparar pergunta o círculo', menu()[:2], ['1º círculo','2º círculo'])
escolhe('2º círculo'); confere('preparou no 2º', (slots('Ilyra')['2'], G("return G.U[2].ef.preparado.circ")), (2, 2))
G("G.fimConc(G.U[2],null)")
# Magia de Pacto: espaço do pacto, sem perguntar
vez('Vesh'); confere('bruxa: só o círculo do pacto', G("return G.circulosPossiveis(G.U[1],'agathys')"), [3])

# ---- Vitalidade Falsa e Armadura de Agathys ----
vez('Ilyra'); conj('Ilyra','vitalidade-falsa',alvo='Ilyra')
confere('Vitalidade Falsa: 1d4+4 PV temporários', 5<=pvt('Ilyra')<=8, True)
G("G.U[2].pvt=0"); G("G.U[2].circEsc={id:'vitalidade-falsa',c:2}"); conj('Ilyra','vitalidade-falsa',alvo='Ilyra')
confere('no 2º círculo, +5', 10<=pvt('Ilyra')<=13, True)
vez('Vesh'); poe('Vesh',4,9); conj('Vesh','agathys',alvo='Vesh')
confere('Agathys no pacto (3º): 15 PV temporários', (pvt('Vesh'), 'agathys' in ef('Vesh')), (15, True))
poe('Goblin',5,9); pv('Goblin',60); vez('Goblin'); d20(18)
Ga("var g=G.U[5],v=G.U[1];await G.atacar(g,v,g.fi.armas[0])")
confere('o goblin acertou corpo a corpo e levou 15 de frio', (hp('Goblin'), pvt('Vesh')<15), (45, True))
G("G.U[1].pvt=0;delete G.U[1].ef.agathys")
d20(18); Ga("var g=G.U[5],v=G.U[1];await G.atacar(g,v,g.fi.armas[0])")
confere('sem os PV da magia, não devolve', hp('Goblin'), 45)

# ---- Armadura Arcana ----
vez('Ilyra'); poe('Ilyra',4,7); poe('Vesh',4,8); poe('Zarek',5,7)
fi('Vesh',"u.fi.armadura=0;u.fi.ca=13")
alvos=G("return G.alvosValidos(G.U[2],{tipo:'magia',id:'armadura-arcana'}).map(function(o){return o.name})")
confere('só em quem está sem armadura (a Ilyra já tem a dela)', alvos, ['Vesh'])
cv=G("return 13+__G.R5.mod(G.U[1].fi.atr.des)")
conj('Ilyra','armadura-arcana',alvo='Vesh'); confere('a CA da Vesh vira 13 + Destreza', ca('Vesh'), cv)

# ---- Escudo da Fé ----
vez('Pip'); poe('Pip',3,7); c0=ca('Zarek')
escolhe('Escudo da Fé','1º círculo'); tocaU('Zarek'); pronto()
confere('Escudo da Fé: +2 de CA, ação bônus, concentração', (ca('Zarek'), U('Pip')['bonus'], U('Pip')['conc']), (c0+2, False, 'escudo-fe'))
G("G.fimConc(G.U[4],'perde a concentração')"); confere('sem concentração, a CA volta', ca('Zarek'), c0)

# ---- Favor Divino ----
vez('Pip'); escolhe('Favor Divino','1º círculo'); pronto()
confere('Favor Divino no Pip', ('favorDivino' in ef('Pip'), U('Pip')['conc']), (True, 'favor-divino'))
poe('Goblin',4,7); pv('Goblin',60); d20(18)
Ga("var u=G.U[4],g=G.U[5];await G.atacar(u,g,u.fi.armas[0])")
confere('o acerto com arma soma 1d4 radiante', logtem('Favor Divino 1d4'), True)

# ---- Perdição ----
G("G.fimConc(G.U[4],null)")
vez('Pip'); poe('Goblin',6,7); poe('Goblin B',6,8); poe('Zumbi',7,7); pv('Goblin',60); pv('Goblin B',60)
escolhe('Perdição','1º círculo'); confere('mira de até 3 inimigos', 'até 3 inimigos e confirme' in ev("document.querySelector('#pede .ms').textContent"), True)
tocaU('Goblin'); tocaU('Goblin B'); d20(1,20); confirma(); pronto()
confere('quem falhou fica com a Perdição', ('perdicao' in ef('Goblin'), 'perdicao' in ef('Goblin B')), (True, False))
confere('concentração do Pip só no que falhou', G("return G.U[4].conc&&G.U[4].conc.alvos.map(function(o){return o.name})"), ['Goblin'])
d20(10); Ga("var g=G.U[5];window.__sv=await G.salvaguarda(g,'sab',30)")
confere('a salvaguarda tira 1d4 (e o registro mostra o dado)', logtem('(1d4 Perdição)'), True)
d20(10); Ga("var g=G.U[5],v=G.U[0];await G.atacar(g,v,g.fi.armas[0])")
confere('o ataque também', sum(1 for l in ev('window.__LOG') if ' −' in l and 'Goblin' in l and 'contra CA' in l)>=1, True)
pc=G("return G.chanceTxt(G.U[5],G.U[0],G.U[5].fi.armas[0])"); G("delete G.U[5].ef.perdicao"); pc2=G("return G.chanceTxt(G.U[5],G.U[0],G.U[5].fi.armas[0])")
confere('a chance de acerto mostra a Perdição', int(pc.split('%')[0])<int(pc2.split('%')[0]), True)
G("G.U[4].circEsc={id:'perdicao',c:2}"); confere('no 2º círculo, 4 alvos', G("return G.nAlvosMagia(G.U[4],G.mgDe(G.U[4],'perdicao'))"), 4); G("G.U[4].circEsc=null")
print('fim')
