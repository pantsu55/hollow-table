# Mapa de teste da etapa 8 (14ª parte): Esquentar Metal (etiquetas de material) e Sugestão
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3}
def hp(n): return U(n)['hp']
def reset(n,v=None):
    G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=%s;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.interacao=true;g.largadas={};g.spr.visible=true;g.mov=60;G.orderBar()"%(N[n],v or "g.fi.pv"))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+(r.mod||0)}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def opcao(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,null,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null'))
def slots(): G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2}")
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def volta():
    for n in ('Maga','Guerreiro'): reset(n)
    reset('Goblin A',200); reset('Goblin B',200)
    G("G.CHAO_&&0")
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(4,6),'Goblin A':(9,4),'Goblin B':(10,7)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); ev("window.__opcaoR=[]"); semfaces(); slots()
def it(r):
    G('G.menu()'); espera(150); return item(r)
def mat(n): return G("return G.carregaMat(G.U[%d],'metal').map(function(o){return o.tipo+':'+o.nome})"%N[n])
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
confere('materiais das armas', ev("[R5.materialArma('Espada longa'),R5.materialArma('Bordão'),R5.materialArma('Arco longo'),R5.materialArma('Besta leve'),R5.materialArma('Chicote'),R5.materialArma('Cimitarra')]"), ['metal','madeira','madeira','madeira','couro','metal'])
confere('materiais das armaduras', ev("['Cota de malha','Armadura de couro','Armadura acolchoada','Escudo de madeira','Armadura de placas','Gibão de peles','Camisão de malha'].map(R5.materialArmadura)"), ['metal','couro','tecido','madeira','metal','couro','metal'])
volta()
confere('Goblin A carrega metal: a cimitarra e a cota de malha', mat('Goblin A'), ['arma:cimitarra','armadura:cota de malha'])
confere('Goblin B só tem o bordão (madeira): nada de metal', mat('Goblin B'), [])
print('   Guerreiro carrega:', mat('Guerreiro'), '| ficha vestes:', G("return G.U[1].fi.vestes||null"))
confere('Esquentar Metal e Sugestão estão na ficha', G("return G.U[0].fi.magias"), ['esquentar-metal','sugestao','comando'])

# ---------------- Esquentar Metal ----------------
vez('Maga')
confere('só o Goblin A é alvo válido do Esquentar Metal', G("return G.alvosValidos?G.alvosValidos(G.U[0],{tipo:'magia',id:'esquentar-metal'}).map(function(o){return o.name}):null"), ['Goblin A'])
# 1) a cimitarra: 2d8 (5+4=9), Constituição falha (1) -> larga
opcao(0); d20(1); faces(5,4); conj('Maga','esquentar-metal','Goblin A')
confere('2d8 de fogo na cimitarra (9)', hp('Goblin A'), 191)
confere('falhou na Constituição: largou a cimitarra', G("return [!!G.U[2].largadas.cimitarra,G.U[2].ef.queimado===undefined]"), [True,True])
confere('a concentração é de Esquentar Metal', G("return [G.U[0].conc.magia,G.U[0].conc.efeito,G.U[0].conc.alvos[0].name]"), ['esquentar-metal','metalQuente','Goblin A'])
confere('gastou um espaço de 2º círculo', G("return G.U[0].slots[2]"), 8)
mi=it('Esquentar de novo'); confere('Esquentar de novo (ação bônus) sem objeto na mão: desabilitado', mi[0], False)
G("G.fimConc(G.U[0],null)")
# 2) a armadura: não se larga -> desvantagem
reset('Goblin A',200); volta(); vez('Maga')
opcao(1); d20(1); faces(3,3); conj('Maga','esquentar-metal','Goblin A')
confere('2d8 de fogo na armadura (6)', hp('Goblin A'), 194)
confere('armadura não se larga: fica queimado (desvantagem)', ef('Goblin A'), ['metalQuente','queimado'])
confere('desvantagem nos testes de habilidade', G("return G.motivosTeste(G.U[2],'for').neg"), ['Metal em brasa'])
mi=it('Esquentar de novo'); confere('no turno em que conjurou, ainda não ("on each of your subsequent turns")', (mi[0],'próximo turno' in mi[2]), (False,True))
vez('Maga')
confere('a desvantagem acabou no começo do turno da Maga', ef('Goblin A'), ['metalQuente'])
mi=it('Esquentar de novo'); confere('no turno seguinte, Esquentar de novo habilitado (ação bônus)', mi[0], True)
d20(20); faces(2,2); ev("__G.escolhe('Esquentar de novo')"); pronto()
confere('gastou a ação bônus', U('Maga')['bonus'], False)
confere('segunda queimadura: mais 4 (passou na Constituição) e fica queimado de novo', (hp('Goblin A'),ef('Goblin A')), (190,['metalQuente','queimado']))
# acabar a concentração tira o efeito
G("G.fimConc(G.U[0],'t')"); confere('sem concentração, o metal esfria', ef('Goblin A'), [])
# 3) alvo sem metal: a magia se perde sem efeito
volta(); vez('Maga'); slots(); d20(1); faces(8,8); conj('Maga','esquentar-metal','Goblin B')
confere('Goblin B só tem bordão: nenhum dano', hp('Goblin B'), 200)
confere('o registro avisa', logtem('não carrega nada de metal'), True)
# 4) círculo maior: 3d8
confere('com espaço do 3º círculo: 3d8', G("var u=G.U[0];u.circEsc={id:'esquentar-metal',c:3};var x=G.mgDe(u,'esquentar-metal');u.circEsc=null;return x.dano"), '3d8')

# ---------------- Sugestão ----------------
volta(); vez('Maga'); slots()
# Goblin A falha em Sabedoria (1): ordem "Rasteje"? não: "Durma" a cada turno
opcao('durma'); d20(1); conj('Maga','sugestao','Goblin A')
confere('Sugestão: o goblin falhou e está sob a ordem Durma', G("return [G.U[2].ef.sugerido&&G.U[2].ef.sugerido.ordem,G.U[0].conc.efeito]"), ['durma','sugerido'])
vez('Goblin A')
confere('no turno dele: cai no chão e o turno acaba', (ef('Goblin A').count('caido')),1)
G("G.U[2].ef.caido&&delete G.U[2].ef.caido")
vez('Guerreiro'); vez('Goblin A')
confere('na rodada seguinte a ordem continua valendo (cai de novo)', ef('Goblin A').count('caido'), 1)
# machucar acaba a magia (a Maga ou um aliado)
G("delete G.U[2].ef.caido"); Ga("await G.dano(G.U[2],3,'cortante',G.U[1])")
confere('um aliado da Maga machuca o alvo: a Sugestão acaba', (G("return G.U[2].ef.sugerido===undefined"),G("return G.U[0].conc===null")), (True,True))
# Ataque Aliado: não mira em quem conjurou nem nos aliados dele
volta(); vez('Maga'); slots(); poe('Goblin A',4,5)
alvosA="return G.alvosValidos(G.U[2],{tipo:'arma',arma:G.U[2].fi.armas[0]}).map(function(o){return o.name}).sort()"
confere('antes da Sugestão o goblin pode atacar a Maga e o Guerreiro', G(alvosA), ['Guerreiro','Maga'])
opcao('poupa'); d20(1); conj('Maga','sugestao','Goblin A')
confere('Ataque Aliado: o goblin não pode atacar a Maga nem o Guerreiro', G(alvosA), [])
vez('Goblin A'); confere('no turno dele só avisa e o turno segue livre', logtem('Ataque Aliado'), True)
G("G.fimConc(G.U[0],null)"); confere('acabando a concentração, ele volta a poder atacar', G(alvosA), ['Guerreiro','Maga'])
# Sabedoria passou: nada acontece
volta(); vez('Maga'); slots()
opcao('fuja'); d20(20); conj('Maga','sugestao','Goblin A')
confere('passou na Sabedoria: sem efeito e sem concentração (a magia se perde, o espaço foi gasto)', (ef('Goblin A'),G("return G.U[0].slots[2]")), ([],8))
# a ordem Aproxime-se a cada turno
volta(); vez('Maga'); slots()
opcao('aproxime'); d20(1); conj('Maga','sugestao','Goblin A')
vez('Goblin A')
confere('Aproxime-se: o goblin andou até ficar ao lado da Maga', ev('R5.dist(%d,%d,3,5)<=5'%(U('Goblin A')['x'],U('Goblin A')['z'])), True)
print('   goblin A agora em', (U('Goblin A')['x'],U('Goblin A')['z']), '| sugerido:', ef('Goblin A'))
confere('a ordem continua depois de cumprida (persistente)', 'sugerido' in ef('Goblin A'), True)
# outra ordem (decisão do mestre): só avisa
volta(); vez('Maga'); slots()
opcao('livre'); d20(1); conj('Maga','sugestao','Goblin A')
vez('Goblin A')
confere('Outra ordem: o registro avisa que o mestre decide', logtem('o mestre decide na mesa'), True)
vez('Maga')
mi=it('Lembrar a sugestão'); confere('na vez da Maga o botão aparece', mi[0], True)
