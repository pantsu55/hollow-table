# Revisão da etapa 17b, 1ª parte (29/12/2026): drake na preparação, Um com as Sombras, Vesh com arco, armadura com espinhos e espinhos camuflados, pelo texto dos livros e pelas decisões de 27 e 28/12
exec(open('/tmp/vila/c_etapa9_base.py').read())
def botao(rot): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){var s=b.querySelector('span');return s&&s.textContent.indexOf(%s)===0})[0];if(b&&!b.getAttribute('aria-disabled'))b.click();return !!b&&!b.getAttribute('aria-disabled')})()"%json.dumps(rot))
def det(rot): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){var s=b.querySelector('span');return s&&s.textContent.indexOf(%s)===0})[0];return b?b.querySelector('span').textContent:null})()"%json.dumps(rot))
def linha(n): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd [data-s]'),function(b){return b.querySelector('span').textContent===%s})[0];return b?b.querySelector('.det').textContent:null})()"%json.dumps(n))
def acha(n): return "G.U.filter(function(o){return o.name===%s})[0]"%json.dumps(n)
def sobra(a,b): return ev("(function(){function r(q){var e=document.querySelector(q);return !e||e.hidden?null:e.getBoundingClientRect()}var a=r(%s),b=r(%s);return !a||!b||a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top})()"%(json.dumps(a),json.dumps(b)))
def comeca():
    botao('Começar a batalha'); ev('__G.rapido()'); ev('__G.auto(false)'); ev("__G.reacoes('nunca')")
    for _ in range(100):
        if ev('__G.estado()')['ativo']: break
        espera(100)
    pronto()
def nomes(): global N; N=dict((n,i) for i,n in enumerate(G("return G.U.map(function(u){return u.name})")))
R,DR='Patrulheira','Drake de Patrulheira'

# ================ Preparação ================
# o menu fica acima da ficha de baixo já ao abrir, também depois de girar a tela; e a pergunta não cobre o menu
confere('ao abrir, o menu não cobre a ficha', sobra('#cmd','#upanel'), True)
ev("__G.reacoes(null)"); W0=(ev('innerWidth'),ev('innerHeight'))
for w,h in ((1180,820),(390,844),(820,1180),W0): pg.set_viewport_size({'width':w,'height':h}); espera(350); botao('Drake:'); espera(250); confere('%dx%d: menu, pergunta e ficha não se cobrem'%(w,h), [sobra('#cmd','#upanel'),sobra('#cmd','#reage'),sobra('#reage','#upanel')], [True]*3); ev("document.querySelector('#reage .ci').click()"); espera(150)
confere('"Ainda não foi invocado": segue sem drake', [det('Drake:'),G("return !!%s.drakeUsado"%acha(R))], ['Drake: não invocado',False])
ev("__G.reacoes('nunca')"); opcao('elétrico'); botao('Drake:'); espera(300); confere('o elemento em português: "drake elétrico"', det('Drake:'), 'Drake: elétrico')
# o drake escolhido no mapa sai junto com o dono: nada fica "na mão"
ev("__G.prepToca(null,null,'%s')"%R); ev("__G.prepToca(null,null,'%s')"%DR); botao('Tirar da batalha'); espera(150); ev("__G.prepToca(null,null,'Vesh')"); confere('tirada a patrulheira com o drake escolhido, tocar na Vesh escolhe a Vesh', ev('__G.prep()')['sel'], 'Vesh')
ev("__G.prepToca(null,null,'%s')"%R); botao('Pôr na batalha'); espera(150); opcao('frio'); botao('Drake:'); espera(300)
# "Once you summon the drake, you can't do so again until you finish a long rest": o uso é de quem o invocou, e não de quem entra no lugar
G("G.trocaUnidade(%s,{cls:'patrulheiro',sub:'dragao',race:'humano',sr:'padrao',lvl:5,nome:'%s',fem:1})"%(acha(R),R)); espera(300); confere('Trocar personagem: sem drake e com o uso do dia', [det('Drake:'),G("return !!%s.drakeUsado"%acha(R)),G("return G.U.filter(function(o){return o.companheiroDe}).length")], ['Drake: não invocado',False,0])
# Surpresa: o painel diz de cada um, e a batalha segue o painel
opcao('frio'); botao('Drake:'); espera(300); botao('Surpresa:'); ev("__G.prepToca(null,null,'%s')"%R); confere('só a patrulheira surpreendida', [linha(R),linha(DR)], ['surpreendida','atento'])
botao('Ninguém'); botao('Todos os heróis'); confere('todos os heróis: o drake também', linha(DR), 'surpreendido'); botao('Ninguém'); ev("__G.prepToca(null,null,'%s')"%R); botao('Pronto'); espera(150)
opcao('fogo'); botao('Drake:'); espera(300); botao('Surpresa:'); confere('o drake posto depois da marca nasce com ela', linha(DR), 'surpreendido'); ev("__G.prepToca(null,null,'%s')"%DR); confere('e o mestre pode tirá-la', linha(DR), 'atento'); botao('Pronto')
comeca(); nomes(); L=[l for l in ev('window.__LOG') if l.startswith('Surpresa:')]; confere('o registro só surpreende a patrulheira', [len(L),DR in L[0],R in L[0]], [1,False,True])

# ================ Drake ================
# "In combat, the drake shares your initiative count, but it takes its turn immediately after yours"
O=G("return G.ordem().map(function(u){return u.name})"); confere('na ordem, logo depois da dona', O.index(DR), O.index(R)+1)
confere('"Damage Immunities determined by the drake\'s Draconic Essence trait"; PV 5 + 5 por nível; CA 14 + proficiência', G("var d=%s;return [d.fi.imune,d.hp,d.fi.ca]"%u_(DR)), [['fogo'],30,17])
# "If you are incapacitated, the drake can take any action of its choice": com os heróis caídos, a luta segue enquanto ele estiver de pé
vez('Goblin C'); G("G.U.forEach(function(u){if(u.team==='a'&&!u.criatura){u.h0=u.hp;u.hp=0}})"); confere('heróis caídos, drake de pé: a batalha continua', G("return G.fimDeJogo()"), False); G("G.U.forEach(function(u){if(u.h0){u.hp=u.h0;delete u.h0}})")
# "The drake remains until it is reduced to 0 hit points" ... "when the drake vanishes"; de novo, "unless you expend a spell slot of 1st level or higher"
limpalog(); Ga("await G.dano(%s,99,'cortante',%s)"%(u_(DR),u_('Goblin A'))); pronto(); confere('a 0 PV ele some do mapa, como o invocado na batalha', [logtem('desaparece'),G("var d=%s;return [!!d.fora,G.occ(d.x,d.z)===d]"%u_(DR))], [True,[True,False]])
G("delete %s.ef.surpreso"%u_(R)); vez(R); s0=U(R)['slots']['1']; opcao('frio'); escolhe('Invocar Drake'); pronto(); espera(300); nomes(); confere('de novo, com um espaço de 1º; só há um drake na lista', [s0-U(R)['slots']['1'],G("return G.U.filter(function(o){return /^Drake/.test(o.name)}).map(function(o){return [!!o.morto,o.fi.imune[0]]})")], [1,[[False,'frio']]])

# ================ Vesh: Atirador Aguçado ================
V=u_('Vesh'); arco="%s.fi.armas[1]"%V
def posto(**p):
    q={'Vesh':(1,5),'Goblin A':(12,1),'Goblin B':(12,8),'Goblin C':(20,5),'Sombras':(1,9),'Furioso':(3,9),R:(1,1),DR:(1,2)}; q.update(p); volta(q); G("G.U.forEach(function(u){u.viuEsp={}})")
def tiro(alvo,n,dano,pesado=False,arma='Arco Curto'):
    vez('Vesh'); G("G.menu()"); escolhe('Golpe pesado') if pesado else None; limpalog(); d20([n,1]) if isinstance(n,tuple) else d20(n); faces(dano); escolhe(arma); tocaU(alvo); pronto(); d20(); semfaces(); return [200-hp(alvo),[l for l in ev('window.__LOG') if 'Vesh' in l and ('acerta' in l or 'erra' in l)][-1]]
# "Attacking at long range doesn't impose disadvantage on your ranged weapon attack rolls": a 28,5 m, o arco curto (24 m) rola um dado só
posto(); r=tiro('Goblin C',15,3); confere('a 28,5 m: 15 + 7 = 22, sem desvantagem; 3 + 4 de dano', [r[0],'d20 15 +' in r[1],'= 22 contra' in r[1],'desvantagem' in r[1]], [7,True,True,False])
# "you can choose to take a -5 penalty to the attack roll. If the attack hits, you add +10 to the attack's damage": e o registro mostra as duas contas
posto(); r=tiro('Goblin C',15,3,True); confere('golpe pesado: 15 + 7 − 5 = 17; 3 + 4 + 10', [r[0],'− 5 Golpe pesado = 17 contra' in r[1]], [17,True])
posto(); G("%s.ef.golpePesado={}"%V); c1=G("return G.chanceTxt(%s,%s,%s)"%(V,u_('Goblin C'),arco)); G("delete %s.ef.golpePesado"%V); c0=G("return G.chanceTxt(%s,%s,%s)"%(V,u_('Goblin C'),arco)); confere('a chance mostrada também: 5 pontos no d20 são 25%, e o dano diz +10', [int(c0.split('%')[0])-int(c1.split('%')[0]),'+10' in c1,'+10' in c0], [25,True,False])
posto(**{'Goblin B':(2,5)}); r=tiro('Goblin B',15,3,True,'Rapieira'); confere('com a rapieira ("a ranged weapon"), nada muda', [r[0],'Golpe pesado' in r[1]], [7,False])
# "Your ranged weapon attacks ignore half cover and three-quarters cover": com uma criatura no caminho, a CA do alvo não sobe para ela; para a patrulheira, +2
posto(**{'Goblin B':(10,5),R:(2,5)}); confere('criatura no caminho: sem cobertura para a Vesh, +2 para a patrulheira', [G("return G.coberturaAtaque(%s,%s,%s).b"%(V,u_('Goblin C'),arco)),G("var p=%s;return G.coberturaAtaque(p,%s,p.fi.armas[0]).b"%(u_(R),u_('Goblin C')))], [0,2])

# ================ Furioso de Batalha ================
# "Spiked Armor: 14 + Dexterity modifier (max 2) [...] Stealth: Disadvantage"; Destreza 13: CA 15
F=u_('Furioso'); posto(); vez('Furioso'); confere('CA 15; Furtividade com desvantagem', G("return [G.ca(%s),G.vantTeste(%s,'des',{per:'furtividade'})]"%(F,F)), [15,-1])
# "a leather coat and leggings covered with spikes": é de couro (decisão de 29/12/2026), então nem Esquentar Metal a pega, nem o Toque Chocante tem vantagem
confere('armadura de couro: nada de metal nela', G("var f=%s,s=%s;return [f.fi.vestes.arm.mat,G.carregaMat(f,'metal').filter(function(o){return o.tipo==='armadura'}).length,G.vantagemDe(s,f,{magia:1,contraMetal:1,atk:7},false).pos.indexOf('armadura de metal')]"%(F,u_('Sombras'))), ['couro',0,-1])
# "While you are wearing spiked armor and are raging, you can use a bonus action to make one melee weapon attack with your armor spikes [...] 1d4 piercing damage. You use your Strength modifier"
posto(Furioso=(11,8)); vez('Furioso'); G("G.menu()"); a=item('Espinhos da armadura'); Ga("await G.entraFuria(%s)"%F); pronto(); G("%s.bonus=true;G.menu()"%F); d20(10); faces(2); limpalog(); escolhe('Espinhos da armadura'); tocaU('Goblin B'); pronto(); d20(); semfaces()
confere('só em Fúria: ação bônus, 10 + 7, e 2 + 4 (Força) + 2 (Fúria)', [a,200-hp('Goblin B'),U('Furioso')['bonus'],U('Furioso')['acao'],logtem('= 17 contra')], [None,8,False,True,True])

# ================ Um com as Sombras ================
# "until you move or take an action or a reaction"; decisão de 28/12: o primeiro ataque feito invisível, também o da reação, sai com vantagem
S=u_('Sombras')
def lance(rot,alvo=None):
    G("G.menu()"); r=ev("__G.escolhe(%s)"%json.dumps(rot)); espera(250); tocaU(alvo) if alvo else None; pronto(); return r
def nas_sombras(**p):
    posto(**p); vez('Sombras'); lance('Um com as Sombras'); fim('Sombras'); vez('Sombras'); G("G.menu()"); limpalog(); return ef1('Sombras','invisivel')
a=nas_sombras(Sombras=(3,7),**{'Goblin B':(4,7),'Furioso':(1,8)}); ev("__G.reacoes('sempre')"); G("%s.reacao=true"%S); vez('Goblin B'); limpalog(); d20([5,18]); Ga("var g=%s,c=G.caminhosDe(g)['7,8'];await G.andar(g,c)"%u_('Goblin B')); pronto(); d20(); ev("__G.reacoes('nunca')")
confere('ataque de oportunidade de dentro das sombras: vantagem, e ela aparece', [a,logtem('5 e 18 → 18 (vantagem'),ef1('Sombras','invisivel')], [True,True,False])
# esconder-se com a ação: a invisibilidade acaba antes, então à vista não dá; o menu avisa em vez de gastar a ação
a=nas_sombras(Sombras=(3,7),**{'Goblin B':(6,7)}); it=item('Esconder'); confere('Esconder à vista deles: apagado, com o motivo, e ela segue invisível', [a,it[0],'Usar a ação acaba com a invisibilidade' in it[2],ef1('Sombras','invisivel')], [True,False,True,True])
Ga("var u=%s;u.acao=false;await G.esconder(u)"%S); pronto(); confere('mesmo forçado, não rola a Furtividade: à vista, não se esconde', [ef1('Sombras','escondido'),logtem('não consegue se esconder')], [False,True])
a=nas_sombras(Sombras=(3,7),**{'Goblin B':(6,7)}); confere('invisível na casa dela; noutra casa (andar acaba com ela), à vista', G("var u=%s;return [G.vistoPor(u).length,G.vistoPor(u,{x:u.x,z:u.z+1}).length>0]"%S), [0,True])
# a magia sem jogada de ataque é a ação: quem conjura já está à vista (Contramágica, "a creature that you can see")
a=nas_sombras(Sombras=(3,7),**{'Goblin B':(6,7)}); d20(1); lance('Badalar dos Mortos','Goblin B'); d20(); L=ev('window.__LOG'); confere('magia de salvaguarda: aparece antes de conjurar', [a,[i for i,l in enumerate(L) if 'volta a ser vist' in l][0]<[i for i,l in enumerate(L) if 'conjura' in l][0]], [True,True])

# ================ Espinhos camuflados ================
# o lado de quem os fez sabe onde estão ("Any creature that can't see the area at the time the spell is cast must make a Wisdom (Perception) check"); os heróis, não
def sabem(): return G("return G.U.filter(function(u){return Object.keys(u.viuEsp||{}).length>0&&!u.fora}).map(function(u){return u.name})")
pg.reload(); espera(2500); ev("__G.reacoes('nunca')"); comeca(); nomes(); confere('no começo, só os goblins sabem', sorted(sabem()), ['Goblin A','Goblin B','Goblin C'])
for g in ('Goblin B','Goblin C'): vez(g); Ga("await G.ia(%s)"%u_(g)); espera(300); pronto(60000)
confere('os goblins dão a volta: ninguém pisa, nada é revelado', [G("return G.magico().some(function(m){return m.tipo==='espinhos'&&m.revelado})"),sorted(sabem())], [False,['Goblin A','Goblin B','Goblin C']])
