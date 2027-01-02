# Etapa 17b (invocações, 3ª parte): Animar Mortos (Livro do Jogador): preparação, Servidão Imortal, ordens pela ação bônus e o zumbi
exec(open('/tmp/vila/c_acao_base.py').read())
N=dict((n,i) for i,n in enumerate(G("return G.U.map(function(u){return u.name})")))
def u_(n): return "G.U.filter(function(o){return o.name===%s})[0]"%json.dumps(n)
def opcao(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def cmdtxt(): return ev("document.querySelector('#cmd').textContent")
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def limpalog(): ev("window.__LOG=[]")
M=u_('Maga'); B=u_('Bruxo')
def mortos(q): return G("return G.mortosDe(%s).map(function(o){return [o.name,o.x,o.z,o.team]})"%q)
def botao(n,sel='animar'): ev("(function(){var i=__G.forca(function(G){return %s.i});document.querySelector('[data-p=%s][data-u=\"'+i+'\"]').click()})()"%(u_(n),sel)); espera(500)
ev("__G.rapido()")
G("%s.slots={1:4,2:3,3:2,4:1,5:0};%s.slotsMax={1:4,2:3,3:2,4:1,5:0};%s.slots={2:2};%s.slotsMax={2:2}"%(M,M,B,B))
G("G.menu&&0"); ev("__G.forca(function(G){return 0})")
confere('abre na preparação', ev('__G.estado()')['prep'], True)
confere('o botão Animar Mortos para a Maga (pela magia) e para o Bruxo (pela Servidão Imortal)', cmdtxt().count('Animar Mortos:'), 2)
# "Casting Time: 1 minute. Range: 10 feet. Duration: Instantaneous"
confere('1 minuto, 3º círculo, só na preparação', G("var m=G.mgDe(%s,'animar-mortos');return [m.tempo,m.circ,m.alvo]"%M), ['minuto',3,'preparo'])
# "a skeleton if you chose bones or a zombie if you chose a corpse"
opcao(3,'cr_skeleton'); botao('Maga')
confere('espaço de 3º: um esqueleto, do lado dos heróis, em casa azul', (len(mortos(M)),mortos(M)[0][0],mortos(M)[0][3],G("return G.U.filter(function(o){return o.animadoDe}).every(function(o){return o.x<=4})")), (1,'Esqueleto 1 de Maga','a',True))
confere('gasta o espaço', G("return %s.slots[3]"%M), 1)
# "+2 creatures for each slot level above 3rd"
opcao(4,'cr_zombie'); botao('Maga')
confere('espaço de 4º: mais três zumbis', (len(mortos(M)),sum(1 for m in mortos(M) if m[0].startswith('Zumbi')),G("return %s.slots[4]"%M)), (4,3,0))
opcao('desfaz'); botao('Maga'); confere('tirar devolve os espaços', (len(mortos(M)),G("return [%s.slots[3],%s.slots[4]]"%(M,M))), (0,[2,1]))
# o controle dura 24 horas: animado antes do último descanso, o espaço já voltou
opcao(3,'cr_skeleton','antes'); botao('Maga'); confere('animado antes do descanso: o esqueleto entra e nada é gasto', (len(mortos(M)),G("return %s.slots[3]"%M)), (1,2))
opcao('desfaz'); botao('Maga'); confere('tirar não devolve o que não foi gasto', (len(mortos(M)),G("return %s.slots[3]"%M)), (0,2))
G("%s.slots[3]=0;%s.slots[4]=0"%(M,M)); opcao(4,'cr_zombie','antes'); botao('Maga'); confere('sem espaço hoje, ainda dá para pôr os de antes', (len(mortos(M)),G("return %s.slots[4]"%M)), (3,0))
opcao('desfaz'); botao('Maga'); opcao(3,'cr_zombie','nada'); botao('Maga'); confere('cancelar na pergunta não põe ninguém', len(mortos(M)), 0)
G("%s.slots[3]=2;%s.slots[4]=1"%(M,M))
# Servidão Imortal: "cast animate dead without using a spell slot. Once you do so, you can't do so again until you finish a long rest"
opcao('servidao','cr_zombie'); botao('Bruxo'); confere('Servidão Imortal: um zumbi, sem gastar espaço', (len(mortos(B)),G("return %s.slots[2]"%B)), (1,2))
opcao('nada'); botao('Bruxo'); confere('uma vez por descanso longo: não há segundo', len(mortos(B)), 1)
opcao('servidao','cr_skeleton','antes'); botao('Bruxo'); confere('mas o de antes do descanso ainda entra, sem contar o uso', (len(mortos(B)),G("return %s.rec.servidaoUsada"%B)), (2,1))
opcao('desfaz'); botao('Bruxo'); opcao('servidao','cr_zombie'); botao('Bruxo'); confere('tirando antes da luta, o uso volta', len(mortos(B)), 1)
opcao(3,'cr_skeleton'); botao('Maga'); opcao(3,'cr_zombie'); botao('Maga')
Z=mortos(M)[1][0]; E=mortos(M)[0][0]; ZB=mortos(B)[0][0]
confere('o zumbi pelo Livro dos Monstros: CA 8, 22 PV, 6 m, pancada +3 1d6+1', G("var c=R5.CRIATURAS.cr_zombie;return [c.ca,c.pv,c.desloc,'+'+c.armas[0].ataque+' '+c.armas[0].dano,!!c.mortoVivo,c.imune,c.salvBonus.sab]"), [8,22,20,'+3 1d6+1',True,['veneno'],0])
# mover um morto-vivo no mapa
ev("document.querySelector('[data-h]').click()"); espera(200)
ev('__G.toca(%d,%d)'%tuple(mortos(M)[0][1:3])); espera(300); ev('__G.toca(1,4)'); espera(300)
confere('dá para mudar o morto-vivo de lugar', mortos(M)[0][1:3], [1,4])
ev("document.querySelector('[data-p=vai]').click()"); espera(2500); pronto()
ev("window.__LOG=[];new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.tagName==='LI')__LOG.push(n.textContent)})})}).observe(document.querySelector('#reg'),{childList:true})")
nlog=0
confere('a batalha começa; os mortos-vivos agem logo depois de quem os animou', G("var o=G.ordem(),i=o.indexOf(%s),j=o.indexOf(%s);return [o[i+1].animadoDe===%s,o[i+2].animadoDe===%s,o[j+1].animadoDe===%s,o[i+1].ini===o[i].ini]"%(M,B,M,M,B)), [True,True,True,True])
def arruma():
    for n,(x,z) in {'Maga':(2,5),'Bruxo':(2,8),E:(3,4),Z:(3,6),ZB:(3,9),'Goblin A':(12,2),'Goblin B':(12,3),'Goblin C':(13,9)}.items():
        G("var u=%s;u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(%d,%d);u.hp=u.hpMax=200;u.ef={};G.checaVisao()"%(u_(n),x,z,x,z))
# "If you issue no commands, the creature only defends itself against hostile creatures"
arruma(); x0=G("return %s.x"%u_(E)); vez(E); espera(2500); pronto()
confere('sem ordem e longe de todos: fica parado e se defende', (G("return [%s.x,!!%s.ef.esquiva]"%(u_(E),u_(E)))), [3,True])
arruma(); G("var g=%s;g.x=g.px=4;g.z=g.pz=4;G.checaVisao()"%u_('Goblin A')); limpalog(); vez(E); espera(3000); pronto()
confere('sem ordem, com um inimigo ao lado: ataca só ele', (logtem('Goblin A'),G("return %s.x"%u_(E))), (True,3))
# "you can use a bonus action to mentally command any creature you made with this spell if the creature is within 60 feet"
arruma(); vez('Maga'); confere('ação bônus no menu da Maga, com os dois a até 18 m', item('Mandar os mortos-vivos')[:2], [True,'2 a até 18 m'])
G("var m=%s;m.x=m.px=15;m.z=m.pz=0;G.checaVisao()"%u_(Z)); confere('o que está a mais de 18 m não recebe', G("return G.mortosPerto(%s).length"%M), 1)
arruma(); opcao('agora'); Ga("await G.mandaMortos(%s)"%M); pronto()
confere('gasta a ação bônus', G("return %s.bonus"%M), False)
ev("__G.escolhe('Encerrar turno')"); espera(1500); pronto()
confere('"você joga": o menu é do jogador no turno do morto-vivo', (ev('__G.estado()')['ativo'], 'Encerrar turno' in ev('__G.menu()')), (E,True))
arruma(); vez('Maga'); opcao('atacar'); Ga("await G.mandaMortos(%s)"%M); pronto(); G("%s.mov=0"%u_(E))
limpalog(); d0=G("var a=%s;return R5.dist(a.x,a.z,12,3)"%u_(E)); vez(E); espera(3500); pronto()
confere('ordem geral: o esqueleto ataca sozinho quem está longe (de arco)', logtem('Esqueleto 1 de Maga (Arco Curto)'), True)
arruma(); vez('Maga'); confere('"Once given an order, the creature continues to follow it": segue a ordem', G("return %s.mvOrdem"%u_(E)), 'atacar')
opcao('parar'); Ga("await G.mandaMortos(%s)"%M); pronto(); confere('parar cancela a ordem', G("return [%s.mvOrdem,%s.mvTurno]"%(u_(E),u_(E))), [None,None])
# o zumbi: "Undead Fortitude: If damage reduces the zombie to 0 hit points, it must make a Constitution saving throw with a DC of 5 + the damage taken, unless the damage is radiant or from a critical hit"
G("%s.hp=5"%u_(Z)); d20(20); Ga("await G.dano(%s,8,'cortante',null)"%u_(Z)); pronto(); d20()
confere('fortitude: passa e fica com 1 PV', G("return [%s.hp,!!%s.morto]"%(u_(Z),u_(Z))), [1,False])
Ga("await G.dano(%s,3,'radiante',null)"%u_(Z)); pronto(); confere('radiante mata, sem cair inconsciente', G("return [!!%s.morto,!!%s.ef.caido]"%(u_(Z),u_(Z))), [True,False])
Ga("var e=%s;e.hp=1;await G.dano(e,30,'contundente',null)"%u_(E)); pronto(); confere('o esqueleto a 0 PV morre', G("return !!%s.morto"%u_(E)), True)
# os mortos-vivos não contam como heróis de pé
G("[%s,%s].forEach(function(u){u.hp=0;u.morto=true})"%(M,B))
confere('só com mortos-vivos de pé, os heróis caíram', G("return [G.fimDeJogo(),G.mortosDe(%s).length]"%B), [True,1])
print('erros:', errs)
