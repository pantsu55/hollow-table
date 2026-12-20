# Etapa 7 (12ª parte): Armadilha. Mapa etapa7f, com a tela de preparação: o mestre diz se os heróis tiveram tempo, quem tem a magia arma em casas azuis
exec(open('/tmp/vila/c_base.py').read())
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def G(js): return ev("__G.forca(function(G){%s})"%js)
def Ga(js): return ev("(async function(){var G=__G.forca(function(g){return g}),r=null;%s;return r})()"%js)
def d20(*v):
    ev("(function(){window.__fila=%s;if(!R5._d20){R5._d20=R5.d20;R5.d20=function(v){if(window.__fila&&__fila.length){var x=__fila.shift();if(Array.isArray(x))return {dados:x,v:v>0?Math.max(x[0],x[1]):Math.min(x[0],x[1])};return {dados:[x],v:x}}return R5._d20(v)}}})()"%json.dumps(list(v)))
def ef(n): return sorted(U(n)['ef'])
def item(rot): return ev("__G.item(%s)"%json.dumps(rot))
def tela(nome): pg.locator('#stage').screenshot(path='/tmp/vila/ui/%s.png'%nome)
def traps(): return G("return G.magicos().filter(function(a){return a.tipo==='armadilha'}).map(function(a){return [a.x,a.z,a.dono.name,a.preso?a.preso.name:null]})")
def cmdtxt(): return ev("document.querySelector('#cmd').textContent")
def aj(): return ev("(function(){var a=document.querySelector('#cmd .aj');return a?a.textContent:''})()")
def slots(n): return U(n)['slots']['1']
def poe(n,x,z): G("var u=G.U.filter(function(o){return o.name==='%s'})[0];u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(%d,%d);G.checaVisao();G.painel(u)"%(n,x,z,x,z))
try: tam='%dx%d'%(W,Hh)
except NameError: tam='1200x900'

# ---- a pergunta do mestre ----
confere('abre na preparação', ev('__G.estado()')['prep'], True)
confere('a pergunta está aberta', ev("!document.querySelector('#reage').hidden"), True)
confere('antes da resposta não há o grupo Preparar a luta', 'Preparar a luta' in cmdtxt(), False)
espera(600); tela('armadilha_pergunta_'+tam)
ev("document.querySelector('#reage [data-i=\"1\"]').click()"); espera(300)
confere('com Não: a pergunta fecha e não há Armar Armadilha', (ev("document.querySelector('#reage').hidden"), 'Armar Armadilha' in cmdtxt()), (True, False))
pg.reload(); espera(3000); ev('__G.rapido()')   # reabre a preparação
ev("window.__LOG=[];new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.tagName==='LI')__LOG.push(n.textContent)})})}).observe(document.querySelector('#reg'),{childList:true})")
nlog=0
confere('reabriu a preparação', ev('__G.estado()')['prep'], True)
ev("document.querySelector('#reage [data-i=\"0\"]').click()"); espera(300)
confere('com Sim: aparece Armar Armadilha para a Maga e a Patrulheira', cmdtxt().count('Armar Armadilha'), 2)
tela('armadilha_prep_'+tam)

# ---- armar ----
s0=slots('Maga')
ev("document.querySelector('[data-p=armar][data-u=\"0\"]').click()"); espera(200)
confere('o aviso diz como armar', 'Toque numa casa azul livre para armar a Armadilha de Maga' in aj(), True)
ev('__G.toca(8,5)'); espera(150)
confere('fora da área azul não arma', (traps(), 'casa azul' in aj()), ([], True))
ev('__G.toca(3,5)'); espera(150)
confere('casa ocupada não arma', (traps(), aj()), ([], 'Essa casa está ocupada.'))
ev('__G.toca(4,5)'); espera(300)
confere('armou em 4,5 e gastou um espaço de 1º', (traps(), slots('Maga')), ([[4,5,'Maga',None]], s0-1))
ev('__G.toca(4,5)'); espera(200)
confere('tocar de novo desfaz e devolve o espaço', (traps(), slots('Maga')), ([], s0))
ev('__G.toca(5,5)'); espera(200)
ev("document.querySelector('[data-p=armar][data-u=\"1\"]').click()"); espera(200)
confere('trocar para a Patrulheira', 'Armadilha de Patrulheira' in aj(), True)
ev('__G.toca(5,5)'); espera(150)
confere('a armadilha da Maga não é da Patrulheira', (traps(), aj()), ([[5,5,'Maga',None]], 'Essa armadilha é de Maga.'))
ev('__G.toca(5,3)'); espera(300)
confere('a Patrulheira arma em 5,3', sorted(traps()), [[5,3,'Patrulheira',None],[5,5,'Maga',None]])
espera(600); tela('armadilha_marcas_'+tam)
ev("document.querySelector('[data-p=armar][data-u=\"1\"]').click()"); espera(200)   # sai do modo de armar
ev('document.querySelector("[data-p=vai]").click()'); espera(1500); pronto()
ev('__G.rapido()')
confere('a batalha começou com as duas armadilhas', (ev('__G.estado()')['prep'], len(traps())), (False, 2))
confere('a casa diz que há uma armadilha', 'armadilha de Maga' in G("return G.magicoTxt(5,5)"), True)

# ---- no menu da batalha: leva 1 minuto ----
vez('Maga'); escolhe('Magia','1º círculo')
it=item('Armadilha'); confere('no menu: Armadilha apagada, 1 minuto', (it[0], it[1]), (False, '1 minuto'))
raiz()

# ---- disparar: o goblin falha, fica pendurado ----
vez('Goblin A'); poe('Goblin A',8,5); G("var u=G.U[3];u.mov=6;G.menu()")
d20(1); escolhe('Mover'); ev('__G.toca(5,5)'); espera(1450); tela('armadilha_disparo_'+tam); pronto(); novos()
confere('Goblin A preso na armadilha da Maga', (ef('Goblin A'), traps()[1] if False else [t for t in traps() if t[0]==5 and t[1]==5][0][3]), (['impedido'], 'Goblin A'))
confere('o goblin parou na casa', (U('Goblin A')['x'],U('Goblin A')['z']), (5,5))
espera(1200)
confere('ele está pendurado: de cabeça para baixo e no alto', G("var u=G.U[3];return [u.pen>.9, Math.abs(u.mat.rotation-Math.PI)<.05]"), [True, True])
confere('a corda existe', G("return !!G.armadilhaDe(G.U[3]).obj"), True)
tela('armadilha_preso_'+tam)

# ---- fim do turno: repete a Destreza (falha: segue preso) ----
d20(1); fim()
confere('falhou de novo: segue preso', 'impedido' in ef('Goblin A'), True)
# ---- Arcanismo: a Maga, ao lado, tenta soltar (falha), e depois consegue ----
poe('Maga',4,5); vez('Maga'); G("G.menu()")
confere('a Maga ao lado tem o item', item('Desfazer a armadilha')[1], 'Goblin A')
d20(1); escolhe('Desfazer a armadilha'); espera(1200); pronto()
confere('Arcanismo falhou: segue preso e a Maga gastou a ação', ('impedido' in ef('Goblin A'), U('Maga')['acao']), (True, False))
d20(20); fim(); vez('Maga'); G("var u=G.U[0];u.acao=true;G.menu()")
d20(20); escolhe('Desfazer a armadilha'); espera(1500); pronto(); novos()
confere('Arcanismo passou: solto, sem armadilha, sem impedido', (ef('Goblin A'), [t for t in traps() if t[0]==5 and t[1]==5]), ([], []))
espera(900)
confere('o goblin caiu no chão: sem altura e de pé', G("var u=G.U[3];return [u.pen<.02, u.mat.rotation===0, !!G.armadilhaDe(u)]"), [True, True, False])

# ---- passou na Destreza ao pisar: a corda se desfaz, ninguém fica preso ----
vez('Goblin B'); poe('Goblin B',8,3); G("var u=G.U[4];u.mov=6;u.ef={};G.menu()")
d20(20); ev('__G.toca(5,3)'); espera(900); pronto()
confere('Goblin B passou: não está preso e a armadilha da Patrulheira sumiu', (ef('Goblin B'), [t for t in traps() if t[0]==5 and t[1]==3]), ([], []))

# ---- Destreza no fim do turno solta ----
G("G.poeArmadilhaTeste(G.U[0],7,7)"); poe('Zumbi',9,7); vez('Zumbi'); G("var u=G.U[5];u.mov=6;u.ef={};G.menu()")
d20(1); ev('__G.toca(7,7)'); espera(1300); pronto()
confere('o zumbi (Médio) também cai', 'impedido' in ef('Zumbi'), True)
# Voltar desfaz a queda na armadilha (sem preso e sem corda); Refazer pendura de novo
G("G.voltaJogada(-1)"); espera(700)
confere('Voltar: o zumbi está solto, a armadilha de volta e sem corda', G("var u=G.U[5],a=G.armadilhaEm(7,7);return [!!u.ef.impedido,!!a,!!(a&&a.preso),!!(a&&a.obj)]"), [False, True, False, False])
G("G.voltaJogada(1)"); espera(1200)
confere('Refazer: pendurado outra vez, com a corda', G("var u=G.U[5],a=G.armadilhaDe(u);return [!!u.ef.impedido,!!a,!!(a&&a.obj),u.pen>.5]"), [True, True, True, True])
d20(20); fim()
confere('no fim do turno passou na Destreza: solto e armadilha desfeita', (ef('Zumbi'), [t for t in traps() if t[0]==7 and t[1]==7]), ([], []))

# ---- quem não dispara: aliado, criatura Enorme, criatura miúda, quem voa ----
G("G.poeArmadilhaTeste(G.U[0],7,5)"); G("G.poeArmadilhaTeste(G.U[0],7,3)"); G("G.poeArmadilhaTeste(G.U[0],9,7)")
Ga("var u=G.U[2];u.x=u.px=6;u.z=u.pz=5;u.py=G.H(6,5);await G.disparaArmadilha(u,G.armadilhaEm(7,5),'pisa na')")
confere('aliado dos heróis não dispara', ef('Guerreiro'), [])
G("var u=G.U[3];u.hp=u.hpMax;u.morto=false;u.ef={};u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.tam='E';u.x=u.px=7;u.z=u.pz=3;u.py=G.H(7,3)")
Ga("await G.disparaArmadilha(G.U[3],G.armadilhaEm(7,3),'pisa na')")
confere('criatura Enorme não dispara', (ef('Goblin A'), bool(G("return !!G.armadilhaEm(7,3)"))), ([], True))
G("var u=G.U[3];u.fi.tam='MI'")
Ga("await G.disparaArmadilha(G.U[3],G.armadilhaEm(7,3),'pisa na')")
confere('criatura Miúda não dispara', ef('Goblin A'), [])
G("var u=G.U[3];u.fi.tam='P';u.ef.voo={}")
Ga("await G.disparaArmadilha(G.U[3],G.armadilhaEm(7,3),'pisa na')")
confere('quem voa não dispara', ef('Goblin A'), ['voo'])
G("var u=G.U[3];u.ef={}")

# ---- empurrado para a casa dispara ----
G("var u=G.U[4];u.ef={};u.x=u.px=6;u.z=u.pz=7;u.py=G.H(6,7)")
d20(1); Ga("await G.moveForcado(G.U[4],7,7,null)"); espera(900)
confere('empurrado para a casa (9,7 ainda livre; aqui 7,7 não tem mais): sem armadilha lá', ef('Goblin B'), [])
G("var u=G.U[4];u.ef={};u.x=u.px=8;u.z=u.pz=7;u.py=G.H(8,7)")
d20(1); Ga("await G.moveForcado(G.U[4],9,7,'empurrado')"); espera(1200)
confere('empurrado para a casa 9,7: dispara e prende', (ef('Goblin B'), [t for t in traps() if t[0]==9 and t[1]==9 or (t[0]==9 and t[1]==7)][0][3]), (['impedido'], 'Goblin B'))


# ---- morrer pendurado solta o corpo e desfaz a armadilha ----
vez('Goblin B'); G("var u=G.U[4];u.hp=0;u.morto=true;G.U[4].fi=G.U[4].fi")
G("G.venceMagico(G.U[4])")
confere('morto: a armadilha se desfaz', [t for t in traps() if t[3]=='Goblin B'], [])
print('fim')
