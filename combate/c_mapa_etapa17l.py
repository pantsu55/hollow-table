# Etapa 17b (invocações, 3ª parte): Invocar Demônios Menores, com a frase do livro de cada regra (Xanathar), e as ações dos demônios (Nuvem Fétida, Vômito). Animar Mortos está em c_mapa_etapa17l_formacao
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(3,5),'Bruxo':(2,8),'Goblin A':(11,4),'Goblin B':(11,5),'Goblin C':(13,8)}
M=u_('Maga')
def d6(*v): ev("(function(){window.__d6=%s;if(!R5._d){R5._d=R5.d;R5.d=function(n){if(n===6&&window.__d6&&__d6.length)return __d6.shift();return R5._d(n)}}})()"%json.dumps(list(v)))
def grupo(): return G("var c=%s.conc;return c&&c.grupo?c.grupo.map(function(f){return [f.name,f.x,f.z,f.ini,f.team]}):null"%M)
def conjura(face,*ops,**k):
    volta(P); vez('Maga'); d6(face); opcao(*ops); casa(*k.get('casas',[])); d20(*k.get('d',[10]));
    if k.get('circ',0)>=6: G("%s.slots[%d]=1;%s.slotsMax[%d]=1"%(M,k['circ'],M,k['circ']))
    conj('Maga','invocar-demonios',None,list(k.get('em',(7,7))),k.get('circ',0)); d20(); d6(); ev("window.__nc=(window.__nc||0)+1"); G("var c=%s.conc;if(c&&c.grupo)c.grupo.forEach(function(f){f.name+=' #'+window.__nc})"%M); return grupo()   # nomes únicos: os que sumiram continuam na ordem, e o vez() pega pelo nome
def fimC(): G("if(%s.conc)G.fimConc(%s,null)"%(M,M))
def dem(i=0): G("window.__f=%s.conc.grupo[%d]"%(M,i))
# "Casting Time: 1 action. Range: 60 feet. Duration: Concentration, up to 1 hour"
confere('ação, 18 m, concentração, 1 hora, 3º círculo', G("var m=G.mgDe(%s,'invocar-demonios');return [m.tempo,m.alcance,!!m.conc,m.rod,m.circ]"%M), ['acao',60,True,600,3])
# ---------------- a tabela do d6 ----------------
# "1–2: Two demons of challenge rating 1 or lower; 3–4: Four demons of challenge rating 1/2 or lower; 5–6: Eight demons of challenge rating 1/4 or lower"
confere('ND 1 ou menor', G("return G.demoniosDe(1).map(function(k){return k.slice(3)})"), ['maw_demon','quasit','dretch','abyssal_wretch','manes'])
confere('ND 1/2 ou menor: não há demônio de ND 1/2 nos livros, ficam os de 1/4 e 1/8', G("return G.demoniosDe(.5).map(function(k){return k.slice(3)})"), ['dretch','abyssal_wretch','manes'])
for face,n,nd in ((1,2,'cr_maw_demon'),(2,2,'cr_quasit'),(3,4,'cr_dretch'),(4,4,'cr_manes'),(5,8,'cr_abyssal_wretch'),(6,8,'cr_dretch')):
    g=conjura(face,nd,'nao','perto'); confere('d6 = %d: %d demônios'%(face,n), len(g), n); fimC()
confere('o dretch pela CA, PV, golpes e resistências do livro', G("var c=R5.CRIATURAS.cr_dretch;return [c.ca,c.pv,c.desloc,c.armas.map(function(a){return '+'+a.ataque+' '+a.dano}),c.multi,c.resist,c.imune,c.imuneCond]"), [11,18,20,['+2 1d6','+2 2d4'],['bite','claws'],['frio','fogo','elétrico'],['veneno'],['envenenado']])
confere('manes, miserável abissal e bocarra: CA, PV e golpe', G("return ['manes','abyssal_wretch','maw_demon'].map(function(k){var c=R5.CRIATURAS['cr_'+k];return [c.ca,c.pv,c.desloc,'+'+c.armas[0].ataque+' '+c.armas[0].dano]})"), [[9,9,20,'+2 2d4'],[11,18,20,'+3 1d8+1'],[13,33,30,'+4 2d8+2']])
# "Use a higher-level slot: 6th or 7th, twice as many; 8th or 9th, three times"
g=conjura(3,'cr_manes','nao','perto',circ=6); confere('com espaço de 6º, o dobro', len(g), 8); fimC()
g=conjura(1,'cr_manes','nao','perto',circ=8); confere('com espaço de 8º, o triplo', len(g), 6); fimC()
# ---------------- hostis a todos ----------------
# "The demons are hostile to all creatures, including you. Roll initiative for the summoned demons as a group"
g=conjura(1,'cr_maw_demon','nao','uma',casas=['9,9']); confere('na casa escolhida e a segunda casa a casa, time próprio', [g[0][1:3],g[1][1:3],g[0][4],g[1][4]], [[7,7],[9,9],'c','c'])
confere('uma iniciativa só para o grupo, um atrás do outro', (g[0][3]==g[1][3],G("var o=G.ordem(),c=%s.conc.grupo;return o.indexOf(c[1])===o.indexOf(c[0])+1"%M)), (True,True))
dem(); confere('inimigo de quem conjurou e dos goblins; não dos outros demônios', G("var f=window.__f;return [G.hostil(f,%s),G.hostil(f,%s),G.hostil(%s,f),G.hostil(%s,f),G.hostil(f,%s.conc.grupo[1])]"%(M,u_('Goblin A'),M,u_('Goblin A'),M)), [True,True,True,True,False])
confere('é um corruptor (Proteção contra o Bem e o Mal, Abjurar)', G("return G.tipoProtBM(window.__f)"), True)
confere('gasta o espaço de 3º e concentra', G("return [%s.slots[3],%s.conc.magia,%s.conc.rodadas]"%(M,M,M)), [3,'invocar-demonios',600])
# ---------------- sem círculo e com círculo ----------------
poe('Goblin A',14,1)
confere('sem círculo, o demônio ao lado alcança a Maga', G("var f=window.__f;f.x=4;f.z=5;return G.alcanca(f,%s,f.fi.armas[0])"%M), True); fimC()
g=conjura(1,'cr_maw_demon','sim','perto'); dem()
confere('o círculo fica na casa da Maga', G("return G.magico().filter(function(a){return a.tipo==='sangue'}).map(function(a){return [a.x,a.z,a.dono.name]})"), [[3,5,'Maga']])
confere('e o toque na casa diz o que é', 'círculo de sangue' in G("return G.magicoTxt(3,5)"), True)
# "While the spell lasts, demons can't cross the circle or harm it, and they can't target anyone within it"
confere('ao lado dela, o demônio não a tem como alvo', G("var f=window.__f;f.x=f.px=4;f.z=f.pz=5;G.checaVisao();return [G.alcanca(f,%s,f.fi.armas[0]),G.iaAlvo(f)]"%M), [False,None])
G("var g=%s;g.x=g.px=3;g.z=g.pz=1;var m=%s;m.x=m.px=1;m.z=m.pz=1;G.checaVisao()"%(u_('Goblin A'),M))
confere('a Maga sai: o demônio continua sem poder entrar na casa do círculo', G("var f=window.__f;f.mov=30;return !!G.caminhosDe(f)['3,5']"), False)
confere('um goblin entra', G("var g=%s;g.x=g.px=4;g.z=g.pz=6;g.mov=30;return !!G.caminhosDe(g)['3,5']"%u_('Goblin A')), True)
confere('quem fica no círculo não é alvo, mesmo outro', G("var g=%s;g.x=g.px=3;g.z=g.pz=5;var f=window.__f;G.checaVisao();return G.alcanca(f,g,f.fi.armas[0])"%u_('Goblin A')), False)
fimC(); confere('fim da concentração: somem demônios e círculo', (G("return G.U.filter(function(o){return o.fi.demonio&&!o.fora}).length"),G("return G.magico().filter(function(a){return a.tipo==='sangue'}).length")), (0,0))
# ---------------- 0 PV, dissipar, fim da luta ----------------
g=conjura(3,'cr_manes','nao','perto'); dem(); Ga("await G.dano(window.__f,99,'cortante',null)"); pronto(); espera(200)
confere('"disappears when it drops to 0 hit points": só ele', (G("return window.__f.fora"),len(grupo()),U('Maga')['conc']), (True,3,'invocar-demonios'))
G("G.magiasNaCriatura(%s.conc.grupo[0]).filter(function(m){return m.nome==='Invocar Demônios Menores'})[0].tira()"%M); confere('Dissipar Magia num deles tira só aquele', len(grupo()), 2)
G("%s.hp=0;%s.morto=true;%s.hp=0;%s.morto=true;%s.hp=0;%s.morto=true"%(u_('Goblin A'),u_('Goblin A'),u_('Goblin B'),u_('Goblin B'),u_('Goblin C'),u_('Goblin C')))
confere('com os goblins caídos e demônios de pé, a luta continua', G("return G.fimDeJogo()"), False)
Ga("var c=%s.conc.grupo.slice();for(var i=0;i<c.length;i++)await G.dano(c[i],99,'cortante',null)"%M); pronto(); confere('sem nenhum demônio, a concentração acaba', U('Maga')['conc'], None)
confere('e a vitória é dos heróis', G("return G.fimDeJogo()"), True)
pg.reload(); espera(2500); exec(open('/tmp/vila/c_etapa9_base.py').read()); M=u_('Maga')
# ---------------- a IA ----------------
g=conjura(1,'cr_maw_demon','nao','perto'); G("window.__f=%s.conc.grupo[0]"%M)
G("var g=%s;g.x=g.px=10;g.z=g.pz=7;g.hp=g.hpMax=200;var m=%s;m.hp=3;G.checaVisao()"%(u_('Goblin A'),M))
confere('"pursue and attack the nearest non-demons": o mais perto, mesmo com a Maga mais fraca', G("window.__f.rec.vomito=0;var f=window.__f;f.x=f.px=9;f.z=f.pz=7;%s.x=%s.px=8;%s.z=%s.pz=8;G.checaVisao();return G.iaAlvo(f).name"%(u_('Bruxo'),u_('Bruxo'),u_('Bruxo'),u_('Bruxo'))) in ('Goblin A','Bruxo'), True)
G("var f=window.__f;f.x=f.px=14;f.z=f.pz=1;f.mov=30;G.checaVisao()"); poe('Goblin A',1,2); poe('Goblin B',1,1); poe('Goblin C',1,10); poe('Bruxo',1,8); poe('Maga',1,5)
confere('vai na direção do mais perto (Goblin A)', G("var d=G.iaDestino(window.__f);return d&&[d.x,d.z][0]<14"), True)
G("var f=window.__f;f.rec.vomito=0;G.U.forEach(function(o){if(o!==f)o.hp=o.hpMax=200})"); n0=G("return window.__f.x"); limpalog(); G("window.__f.mov=0"); vez(G("return window.__f.name")); ev("__G.escolhe('Agir sozinho')"); espera(3000); pronto(); ev("__G.auto(false)")
ev("__G.auto(false)")
confere('longe demais: dispara atrás do mais perto', (logtem('dispara atrás'),G("return window.__f.x")<n0), (True,True)); fimC()
# ---------------- Nuvem Fétida ----------------
g=conjura(3,'cr_dretch','nao','perto'); G("window.__f=%s.conc.grupo[0]"%M)
G("var f=window.__f;f.x=f.px=8;f.z=f.pz=5;G.checaVisao()"); poe('Goblin A',10,5); poe('Goblin B',8,7); poe('Goblin C',15,11)
confere('a nuvem sai uma vez por dia', G("return window.__f.rec.nuvem"), 1)
vez(G("return window.__f.name")); confere('está no menu do dretch', item('Nuvem Fétida')[0], True)
Ga("await G.nuvemFetida(window.__f)"); pronto()
confere('3 m de raio, sem concentração, 1 minuto', (G("return [G.magico().filter(function(a){return a.tipo==='miasma'&&a.x===10&&a.z===5}).length,G.magico().filter(function(a){return a.tipo==='miasma'&&a.x===11&&a.z===5}).length,window.__f.conc,window.__f.rec.nuvem]")), [1,0,None,0])
confere('não tapa a visão (levemente obscurecida)', G("return G.naNuvem(10,5)"), False)
# "Any creature that starts its turn in that area must succeed on a DC 11 Constitution saving throw or be poisoned until the start of its next turn"
d20(2); vez('Goblin A'); d20()
confere('falha no começo do turno: envenenado e sem reação', (ef1('Goblin A','envenenado'),ef1('Goblin A','semReacao')), (True,True))
confere('"either an action or a bonus action, not both"', G("var g=%s;return [g.acao,g.bonus]"%u_('Goblin A')), [True,True])
G("var g=%s;g.acao=false;G.menu()"%u_('Goblin A')); espera(700)
confere('gastou a ação: sem ação bônus', G("return %s.bonus"%u_('Goblin A')), False)
d20(18); vez('Goblin B'); d20(); confere('passando, nada', ef1('Goblin B','envenenado'), False)
G("var g=%s;g.x=g.px=14;g.z=g.pz=3"%u_('Goblin A')); vez('Goblin A'); confere('no próximo turno dele, fora da nuvem, acaba', (ef1('Goblin A','envenenado'),ef1('Goblin A','miasma'),ef1('Goblin A','semReacao')), (False,False,False))
limpalog(); vez(G("return window.__f.name")); confere('o dretch é imune a veneno', (ef1(G("return window.__f.name"),'envenenado') if False else G("return !!window.__f.ef.envenenado"),logtem('imune a veneno')), (False,True))
G("for(var i=0;i<10;i++)G.proxRodada()"); vez('Maga'); confere('passado 1 minuto, a nuvem se desfaz', G("return G.magico().filter(function(a){return a.tipo==='miasma'}).length"), 0); fimC()
# ---------------- Vômito ----------------
g=conjura(1,'cr_maw_demon','nao','uma',casas=['15,11']); G("window.__f=%s.conc.grupo[0]"%M)
G("var f=window.__f;f.x=f.px=8;f.z=f.pz=5;G.checaVisao()"); poe('Goblin A',9,5); poe('Goblin B',11,4); poe('Goblin C',12,5)
confere('cubo de 4,5 m para o lado escolhido', G("return G.vomitoPega(window.__f,[9,5]).map(function(o){return o.name}).sort()"), ['Goblin A','Goblin B'])
vez(G("return window.__f.name")); confere('está no menu', item('Vômito') and item('Vômito')[0], True)
G("%s.hp=%s.hpMax=50;%s.hp=%s.hpMax=50"%(u_('Goblin A'),u_('Goblin A'),u_('Goblin B'),u_('Goblin B'))); faces(6,7); d20(2,19); Ga("await G.vomita(window.__f,[9,5])"); pronto(); semfaces(); d20()
confere('Destreza CD 11: quem falha leva 2d10 de ácido e cai; quem passa, nada', (50-hp('Goblin A'),ef1('Goblin A','caido'),50-hp('Goblin B'),ef1('Goblin B','caido')), (13,True,0,False))
confere('gasta a ação e fica recarregando', G("return [window.__f.acao,window.__f.rec.vomito]"), [False,0])
d6(5); Ga("await G.recarrega(window.__f)"); confere('com 5 não volta', G("return window.__f.rec.vomito"), 0); d6(6); Ga("await G.recarrega(window.__f)"); confere('com 6 volta', G("return window.__f.rec.vomito"), 1); d6()
poe('Goblin A',9,5); G("%s.ef={}"%u_('Goblin A')); vez(G("return window.__f.name")); limpalog(); ev("__G.escolhe('Agir sozinho')"); espera(3500); pronto(); ev("__G.auto(false)"); confere('sozinho, vomita quando pega mais não demônios', logtem('vomita'), True)
fimC()
# a quasit invocada tem o Susto e a Invisibilidade no menu
g=conjura(1,'cr_quasit','nao','perto'); G("window.__f=%s.conc.grupo[0]"%M); poe('Goblin A',9,7); vez(G("return window.__f.name"))
m=' '.join(ev('__G.menu()')); confere('Susto e Invisibilidade no menu da quasit', ('Susto' in m,'Invisibilidade' in m), (True,True))
fimC()
print('erros:', errs)
