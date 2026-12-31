# Revisão das muralhas (31/12/2026): o que a primeira versão deixou passar, com a frase do livro de cada regra
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(2,5),'Guerreiro':(3,6),'Goblin A':(10,5),'Goblin B':(10,6),'Goblin C':(12,9),'Patrulheira':(2,7),'Corvo':(12,2)}
def muro(id,x,z,giro=1): G("%s.giroArea=%d"%(u_('Maga'),giro)); conj('Maga',id,None,[x,z])
def fimC(): G("var u=%s;if(u.conc)G.fimConc(u,null)"%u_('Maga'))
def voa(n,sim=True): G("var g=%s;%s"%(u_(n),"g.ef.voo={fonte:g}" if sim else "delete g.ef.voo"))
def nevoaEm(*q): return [G("return G.naNuvem(%d,%d)"%c) for c in q]
def nuvem(x,z,raio,extra=''): G("G.NUVENS().push({x:%d,z:%d,raio:%d,fim:999,dono:null,nevoa:1%s});G.checaVisao()"%(x,z,raio,extra))
def semNuvem(): G("G.NUVENS().length=0")
volta(P); vez('Maga')
# ---------------- Vento: "The strong wind keeps fog, smoke, and other gases at bay" ----------------
muro('muralha-vento',6,5); limpalog()
conj('Patrulheira','nevoa-obscurecente',None,[8,5]); confere('névoa de 6 m com o centro a 3 m da parede: enche o lado dela, não entra na parede e não passa para cá', nevoaEm((9,5),(7,5),(6,5),(5,5),(4,5)), [True,True,False,False,False])
confere('o registro conta', logtem('A Muralha de Vento barra a névoa'), True)
G("G.fimConc(%s,null)"%u_('Patrulheira'))
nuvem(8,5,40); confere('"spreads around corners": névoa grande (12 m) contorna a ponta da parede, sem atravessá-la', nevoaEm((5,11),(6,11),(5,5),(6,5)), [True,True,False,False]); semNuvem()
nuvem(4,5,20,',fumaca:1'); confere('fumaça também, do outro lado', nevoaEm((5,5),(7,5)), [True,False]); semNuvem()
# a Névoa Fétida enjoa pela casa (MAGICO), não só pelo desenho da nuvem
G("var g=%s;g.fi=Object.assign({},g.fi,{conjurador:{atr:'int',cd:13,ataque:5}});g.slots={3:2};g.slotsMax={3:2}"%u_('Goblin B')); conj('Goblin B','nevoa-fetida',None,[8,5])
fet=[tuple(c) for c in G("return G.magico().filter(function(a){return a.tipo==='fetida'}).map(function(a){return [a.x,a.z]})")]
confere('Névoa Fétida lançada depois da parede: nada na parede nem deste lado', (len([c for c in fet if c[0]>6])>20,[c for c in fet if c[0]<=6]), (True,[])); G("G.fimConc(%s,null)"%u_('Goblin B')); fimC()
nuvem(8,5,20); muro('muralha-vento',6,5); confere('névoa que já estava lá quando a parede sobe: o lado de cá limpa', nevoaEm((8,5),(6,5),(5,5)), [True,False,False]); semNuvem()
# ---------------- Vento: "Small or smaller [...] objects can't pass through the wall" ----------------
volta(P); vez('Maga'); muro('muralha-vento',6,5)
G("var z=%s;z.fi=Object.assign({},z.fi,{armas:z.fi.armas.concat([{id:'machadinha',nome:'Machadinha',alcance:5,ataque:5,dano:'1d6+3',tipo:'cortante',anim:'corpo',arremesso:[20,60],consome:1}])});z.qtd=z.qtd||{};z.qtd.machadinha=2"%u_('Guerreiro'))
MA="G.arremessada(%s.fi.armas.filter(function(a){return a.id==='machadinha'})[0])"%u_('Guerreiro')
def noChao(): return [(x,z) for x in range(14) for z in range(12) if 'machadinha' in G("return G.chaoTxt(%d,%d)"%(x,z))]
poe('Guerreiro',4,5); poe('Goblin A',8,5); limpalog(); d20(20); r=Ga("r=await G.atacar(%s,%s,%s)"%(u_('Guerreiro'),u_('Goblin A'),MA))
confere('arma arremessada: erra e cai do lado de quem jogou, encostada na parede', (r['acerto'],noChao(),logtem('ela cai deste lado')), (False,[(5,5)],True))
poe('Guerreiro',8,7); poe('Goblin A',11,7); d20(1); Ga("r=await G.atacar(%s,%s,%s)"%(u_('Guerreiro'),u_('Goblin A'),MA)); confere('sem parede no caminho, cai aos pés do alvo, como sempre', (11,7) in noChao(), True); poe('Guerreiro',3,6)
# Pedra Encantada: magia numa pedra de verdade; Catapulta: um objeto de até 2,5 kg
G("var u=%s;u.pedras={n:3,fonte:u}"%u_('Maga')); poe('Goblin A',8,5); h=hp('Goblin A'); d20(20)
confere('Pedra Encantada: a pedra também não passa', (G("return G.chanceTxt(%s,%s,G.pedraArma(%s))"%(u_('Maga'),u_('Goblin A'),u_('Maga'))),Ga("r=(await G.atacar(%s,%s,G.pedraArma(%s))).acerto"%(u_('Maga'),u_('Goblin A'),u_('Maga'))),h-hp('Goblin A')), ('0% · o vento desvia',False,0))
def voo(x,z,a,b): return G("return G.vooCatapulta(%s,G.mgDe(%s,'catapulta'),%d,%d,%d,%d)"%(u_('Maga'),u_('Maga'),x,z,a,b))
confere('Catapulta: o objeto para antes da parede, e quem está atrás não é alvo', (voo(4,5,8,5),'Goblin A' in G("return G.alvosCatapulta(%s,G.mgDe(%s,'catapulta'),4,5).map(function(o){return o.name})"%(u_('Maga'),u_('Maga')))), ([[5,5]],False))
# a Flecha Relâmpago deixa de ser flecha: "the weapon's ammunition [...] transforms into a bolt of lightning"
confere('Flecha Relâmpago passa', G("var u=%s;u.ef.flechaRel={fonte:u};var r=G.ventoDesvia(u,%s,u.fi.armas.filter(function(w){return w.distancia})[0]);delete u.ef.flechaRel;return r"%(u_('Patrulheira'),u_('Goblin A'))), False)
# "other ordinary projectiles": raio, força e chama não são projéteis nem objetos, e passam; mas são "ranged weapon attacks", então a Muralha de Água lhes dá desvantagem. Flecha e lâmina arremessada não passam
ARMAS="[FICHA5.cria({cls:'artifice',sub:'armeiro',race:'humano',sr:'padrao',lvl:5,ch:{modelo3:['infiltrador']}}).armas[0],G.fichaCompanheiro({k:'homunculo',pb:3,int:3,nv:5,atq:6}).armas[0],G.fichaCompanheiro({k:'fogo',pb:3,sab:3,nv:5}).armas[0],FICHA5.cria({cls:'ladino',sub:'lamina',race:'humano',sr:'padrao',lvl:5}).armas.filter(function(w){return w.psiLamina&&w.distancia})[0],%s.fi.armas.filter(function(w){return w.distancia})[0]]"%u_('Patrulheira')
confere('Lançador de Raios, Golpe de Força e Semente de Fogo passam; lâmina arremessada e flecha, não', G("return %s.map(function(w){return [w.nome,G.ventoDesvia(%s,%s,w)]})"%(ARMAS,u_('Patrulheira'),u_('Goblin A'))), [['Lançador de Raios',False],['Golpe de Força',False],['Semente de Fogo',False],['Lâmina Psíquica (arremesso)',True],['Arco Longo',True]])
# "project a puff of noxious gas from your palm": a Rajada de Veneno também é gás
def alvosDe(id): return G("return G.alvosValidos(%s,{tipo:'magia',id:%s}).map(function(o){return o.name})"%(u_('Maga'),json.dumps(id)))
poe('Maga',5,5); poe('Goblin A',7,5); a=alvosDe('rajada-veneno'); poe('Goblin A',5,7); confere('Rajada de Veneno (3 m): não passa pela parede; deste lado, alcança', (a,alvosDe('rajada-veneno')), ([],['Goblin A'])); poe('Maga',2,5)
# ---------------- Vento: ninguém barrado passa empurrado nem puxado; o servo some; a IA não gasta flecha à toa ----------------
poe('Guerreiro',4,5); poe('Goblin A',5,5); voa('Goblin A')
confere('empurrar o goblin voador contra o vento não o faz passar', G("return G.destinoEmpurrao(%s,%s).erro"%(u_('Guerreiro'),u_('Goblin A'))), 'a Muralha de Vento não deixa passar')
poe('Goblin A',7,5); confere('puxar também não', G("return G.destinoPuxao(%s,%s,3)"%(u_('Goblin A'),u_('Guerreiro'))), None)
voa('Goblin A',False); confere('no chão, sim', G("return G.destinoPuxao(%s,%s,3)"%(u_('Goblin A'),u_('Guerreiro'))), [5,5]); poe('Guerreiro',3,6)
poe('Goblin A',8,5); confere('a IA não escolhe o arco contra quem está atrás do vento', G("return G.iaArma(%s,%s)"%(u_('Goblin A'),u_('Maga'))), None)
fimC(); confere('sem a parede, escolhe', G("var a=G.iaArma(%s,%s);return a&&a.id"%(u_('Goblin A'),u_('Maga'))), 'arco-curto')
# "each creature within its area [...] takes 3d8": o servo invisível (1 PV) que estiver na área se desfaz
G("G.magico().push({tipo:'servo',id:99,x:6,z:3,dono:%s,fim:999})"%u_('Maga')); muro('muralha-vento',6,5); confere('o Servo Invisível na área se desfaz', G("return G.magico().filter(function(a){return a.tipo==='servo'}).length"), 0); fimC()
# ---------------- Água: "fire damage is halved if the fire effect passes through the wall" ----------------
volta(P); vez('Maga'); muro('muralha-agua',6,5)
confere('"any ranged weapon attack": também os de energia têm desvantagem na água', G("return %s.map(function(w){return G.vantagemDe(%s,%s,w,true).mo.indexOf('muralha de água')>=0})"%(ARMAS,u_('Patrulheira'),u_('Goblin A'))), [True]*5)
def fogo(partes): h=hp('Goblin A'); Ga("await G.dano(%s,%d,'fogo',%s,{deFogo:%s,partes:%s})"%(u_('Goblin A'),sum(p['q'] for p in partes),u_('Maga'),u_('Maga'),json.dumps(partes))); return h-hp('Goblin A')
confere('a metade é do total de fogo (5 + 5 = 5, não 2 + 2)', fogo([{'q':5,'tipo':'fogo'},{'q':5,'tipo':'fogo'}]), 5)
confere('só o fogo cai: 8 perfurante + 7 de fogo = 8 + 3', fogo([{'q':8,'tipo':'perfurante'},{'q':7,'tipo':'fogo'}]), 11)
# a Esfera Flamejante que rola até alguém do outro lado também "passes through the wall to reach its target"
G("G.magico().push({tipo:'esfera',x:4,z:5,dono:%s,cd:12,dano:'2d6'})"%u_('Patrulheira'))
def rola(x): poe('Goblin A',x,5); G("var e=G.esferaDe(%s);e.x=4;e.z=5"%u_('Patrulheira')); h=hp('Goblin A'); d20(1); faces(6,4); Ga("await G.moveEsfera(%s,G.esferaDe(%s),%d,5)"%(u_('Patrulheira'),u_('Patrulheira'),x)); semfaces(); return h-hp('Goblin A')
confere('Esfera Flamejante (10 de dano): rolando pela água, 5; sem a água no caminho, 10', (rola(8),rola(5)), (5,10)); G("var m=G.magico(),i=m.findIndex(function(a){return a.tipo==='esfera'});m.splice(i,1)")
# ---------------- Água congelada (decisão do Gabriel, 31/12/2026: o gelo barra o movimento e o ataque à distância até ser destruído) ----------------
def gelo(): return sorted(q[:2] for q in G("return G.magico().filter(function(a){return a.gelo>0}).map(function(a){return [a.x,a.z]})"))
def agua(*cong): fimC(); muro('muralha-agua',6,5); G("G.congelaMuro(%s)"%json.dumps([list(c) for c in cong])) if cong else None
TODA=[(6,z) for z in range(3,9)]
# "Spells that deal cold damage that pass through the wall": o caco da Faca de Gelo atravessa a parede; o Raio do Caos, quando o tipo que sai é frio
volta(P); vez('Maga'); agua(); d20(1,20,20,20); conj('Maga','faca-gelo','Goblin A'); confere('Faca de Gelo: o caco congela por onde passa, mesmo errando', gelo(), [[6,5]])
agua(); d20(15,20,20,20); faces(2,3,1,1,1); G("%s.circEsc=null"%u_('Maga')); conj('Maga','faca-gelo','Goblin A'); poe('Goblin A',7,5); agua(); d20(1,20,20,20); conj('Maga','faca-gelo','Goblin A'); confere('explodindo encostada na parede, congela também as casas a 1,5 m', gelo(), [[6,4],[6,5],[6,6]]); poe('Goblin A',10,5)
agua(); opcao('frio'); d20(15); faces(2,7,4); conj('Maga','raio-caos','Goblin A'); a=gelo(); agua(); opcao('psíquico'); d20(15); faces(2,7,4); conj('Maga','raio-caos','Goblin A'); opcao()
confere('Raio do Caos: frio congela; psíquico, não', (a,gelo()), ([[6,5]],[]))
# "o ataque à distância": toda mira de ataque à distância, e não só a das armas e das magias comuns
poe('Goblin A',8,5); poe('Goblin B',8,6); poe('Goblin C',8,4); poe('Corvo',13,11); G("var u=%s;u.pedras={n:3,fonte:u};u.luzes=[{tipo:'chamaMao'}];u.acao=true"%u_('Maga'))
def pode(*its): G("G.menu()"); return [bool((item(i) or [0])[0]) for i in its]
agua(); a=pode('Pedra Encantada','Arremessar a chama'); agua(*TODA); G("%s.acao=true"%u_('Maga')); confere('Pedra Encantada e a chama de Produzir Chama: sem mira através do gelo', (a,pode('Pedra Encantada','Arremessar a chama')), ([True,True],[False,False])); G("var u=%s;u.pedras=null;u.luzes=[]"%u_('Maga'))
G("var u=%s;window.__fiP=u.fi;u.fi=Object.assign({},u.fi,{artif:{int:3},conjurador:{atr:'int',cd:14,ataque:6}})"%u_('Patrulheira')); limpalog(); Ga("await G.disparaCanhao(%s,{k:'balista',x:2,z:7})"%u_('Patrulheira')); confere('o canhão balista também não tem quem mirar', logtem('O canhão não tem quem mirar'), True); G("%s.fi=window.__fiP"%u_('Patrulheira'))
confere('e a tela diz por quê', (G("return G.motivoLonge(%s,%s)"%(u_('Patrulheira'),u_('Goblin A'))),'ou do gelo da muralha' in G("return G.motivoMagia(%s,G.mgDe(%s,'raio-ardente'))"%((u_('Maga'),)*2))), ('O gelo da muralha barra o tiro',True))
confere('a IA não escolhe o arco contra quem está atrás do gelo', G("return G.iaArma(%s,%s)"%(u_('Goblin A'),u_('Maga'))), None)
# movimento forçado: enxame, Esmagador e Infestação também param no gelo (e o voador Pequeno, no vento)
poe('Guerreiro',4,5); poe('Goblin A',5,5); leva=lambda: '6,5' in G("return G.casasLevar(%s,%s,3)"%(u_('Guerreiro'),u_('Goblin A')))
def anda(): limpalog(); ev("window.__rd=window.__rd||R5.d;R5.d=function(n){return n===4?2:window.__rd(n)}"); Ga("await G.infesta(%s)"%u_('Goblin A')); ev("R5.d=window.__rd"); q=(U('Goblin A')['x'],U('Goblin A')['z']); poe('Goblin A',5,5); return q
a=(leva(),anda()); agua(); a2=(leva(),anda()); confere('no gelo não entra; na água, sim', (a,a2), ((False,(5,5)),(True,(6,5))))
fimC(); muro('muralha-vento',6,5); a=(leva(),anda()); voa('Goblin A'); a2=(leva(),anda()); confere('no vento, o goblin a pé entra e o voador não', (a,a2), ((True,(6,5)),(False,(5,5)))); voa('Goblin A',False); poe('Goblin A',10,5)
# atacar o gelo é o mesmo bloco de atacar a teia: imunidades de objeto (veneno e psíquico), e "makes an attack" acaba o Santuário
G("G.trocaUnidade(%s,{cls:'ladino',sub:'lamina',race:'humano',sr:'padrao',lvl:5,nome:'Guerreiro'})"%u_('Guerreiro')); ev('__G.rapido()'); poe('Guerreiro',5,5); agua((6,5))
confere('a Lâmina Psíquica não fere o gelo: vai a Rapieira', G("return G.prevGelo(%s,6,5)"%u_('Guerreiro')).split(':')[0], 'Rapieira')
G("%s.ef.santuario={fonte:%s,cd:14}"%(u_('Guerreiro'),u_('Maga'))); d20(1); Ga("await G.atacaGelo(%s,6,5)"%u_('Guerreiro')); confere('atacar o gelo acaba o Santuário', 'santuario' in ef('Guerreiro'), False)
# o desenho: bloco inteiro, na medida do pixel, sem esticar nem esmaecer; pontilhado só quando esconde alguém
espera(200); D="var a=G.geloEm(6,5),m=a.mesh.material[0];return [m.transparent,m.opacity,m.map.image.width,m.map.image.height,a.nivel.value]"
a=G(D); poe('Guerreiro',12,11); espera(200); confere('gelo: 16x32 pixels, sem transparência; pontilhado com alguém atrás, inteiro sem ninguém', (a,G(D)[4]), ([False,1,16,32,.5],1)); fimC()
G("G.trocaUnidade(%s,null);%s.name='Guerreiro'"%((u_('Guerreiro'),)*2)); ev('__G.rapido()'); volta(P); vez('Maga'); muro('muralha-agua',6,5)
# ---------------- Forma Gasosa voa: passa por cima da água e da areia (3 m), como todo voador ----------------
G("var z=%s;z.ef.gasosa={fonte:z}"%u_('Guerreiro')); poe('Guerreiro',5,5); confere('névoa por cima da água: não é terreno difícil', custo('Guerreiro',6,5), 1)
muro('muralha-areia',6,5); poe('Guerreiro',6,5); confere('por cima da areia: não cega nem custa mais', (ef('Guerreiro'),custo('Guerreiro',7,5)), (['gasosa'],1)); G("delete %s.ef.gasosa"%u_('Guerreiro'))
# ---------------- Areia: "must spend 3 feet of movement for every 1 foot it moves there" ----------------
poe('Guerreiro',5,5); G("%s.ef.caido={}"%u_('Guerreiro')); confere('rastejando na areia: 3 + 1', custo('Guerreiro',6,5), 4); G("%s.ef={}"%u_('Guerreiro'))
G("G.magico().push({tipo:'terra',x:6,z:5,dono:%s})"%u_('Maga')); confere('terreno difícil dentro da areia: 3 + 1 (não é terreno difícil, então soma, como a Lufada de Vento)', custo('Guerreiro',6,5), 4); G("var m=G.magico(),i=m.findIndex(function(a){return a.tipo==='terra'});m.splice(i,1)")
confere('em diagonal, a primeira casa também custa 3', custo('Guerreiro',6,6), 3)
# "A creature is blinded while in the wall's space": Restauração Menor não adianta lá dentro
poe('Guerreiro',6,5); RM="{restaura:['cego','surdo','paralisado','envenenado','doente']}"
confere('Restauração Menor não oferece a cegueira da areia; a de outra fonte, sim', (G("return G.restauraveis(%s,%s)"%(u_('Guerreiro'),RM)),G("%s.ef.cego={fonte:%s};return G.restauraveis(%s,%s)"%(u_('Goblin B'),u_('Maga'),u_('Goblin B'),RM))), ([],['cego'])); G("%s.ef={}"%u_('Goblin B'))
# ---------------- "at a point you can see within range" (Água e Areia); a de Vento, "at a point you choose within range" ----------------
def motivo(id,x,z): return G("return G.motivoPonto(%s,G.mgDe(%s,%s),%d,%d)"%(u_('Maga'),u_('Maga'),json.dumps(id),x,z))
poe('Guerreiro',3,6); confere('atrás da areia a Maga não vê: a de Água e a de Areia não dão; a de Vento dá', [motivo(m,9,5) for m in ('muralha-agua','muralha-areia','muralha-vento')], ['Precisa ser um ponto que Maga veja.']*2+['']); fimC()
confere('à vista, dão', (motivo('muralha-agua',9,5),motivo('muralha-agua',12,8)), ('',''))
poe('Maga',0,0); confere('18 m é o alcance da de Água', (motivo('muralha-agua',12,0),motivo('muralha-agua',13,0)), ('','Longe demais: o alcance é de 18 m.')); poe('Maga',2,5)
# quem está escondido na areia continua cego, mas o registro não entrega que ele está ali
volta(P); vez('Maga'); poe('Goblin A',6,5); G("var g=%s;g.ef.escondido={cd:30,x:6,z:5}"%u_('Goblin A')); muro('muralha-areia',6,5); confere('goblin escondido que a areia cobre: cego, e o registro não fala dele', ('cego' in ef('Goblin A'),any('Goblin A' in l for l in ev('window.__LOG'))), (True,False)); fimC()
confere('a parede some e ele fica à vista de todos: aí, sim, é avistado', (ef('Goblin A'),logtem('avista Goblin A')), ([],True))
# a parede preparada (Preparar) também gira na hora de soltar
def espe(f,t=8000):
    for _ in range(int(t/100)):
        if f(): return True
        espera(100)
    return False
volta(P); poe('Maga',0,5); poe('Goblin A',13,5); ev('__G.reacoes(null)'); ev("R5.MAGIAS['muralha-vento'].alcance=30"); vez('Maga'); G("G.menu()"); escolhe('Preparar'); escolhe('Muralha de Vento','3º círculo'); poe('Goblin A',8,5); vez('Goblin A'); escolhe('Mover'); toca(6,5); espe(lambda: ev('__G.pergunta()')); ev('__G.responde(true)'); espe(lambda: ev('__G.pontoR()')); espera(200)
g0=G("return !!%s.giroArea"%u_('Maga')); bt=ev("!!document.querySelector('#reage [data-r=gira]')"); ev("document.querySelector('#reage [data-r=gira]').click()"); espera(100); g1=G("return !!%s.giroArea"%u_('Maga')); d20(20,20,20); toca(4,5); espera(100); ev('__G.responde(true)'); pronto()
W=[tuple(c) for c in G("return G.magico().filter(function(a){return a.tipo==='muroVento'}).map(function(a){return [a.x,a.z]})")]
confere('Preparar a Muralha de Vento: o painel tem Girar, e a parede sai virada', (bt,g0!=g1,len(W),len(set(x for x,z in W))==1 if g1 else len(set(z for x,z in W))==1), (True,True,len(W),True)); ev("R5.MAGIAS['muralha-vento'].alcance=120"); ev("__G.reacoes('sempre')"); fimC()
# "Control Air and Water" (Volo, p. 118): o tritão do 5º nível conjura a Muralha de Água uma vez por descanso longo, sem espaço, com Carisma
volta(P); G("G.trocaUnidade(%s,{cls:'guerreiro',sub:'campeao',race:'tritao',lvl:5,nome:'Tritão'})"%u_('Guerreiro')); ev('__G.rapido()'); T_=u_('Guerreiro'); poe('Guerreiro',3,6); vez('Tritão')
agua=lambda: G("return G.magico().filter(function(a){return a.tipo==='muroAgua'}).length"); pode=lambda: item('Muralha de Água')
a=pode(); escolhe('Muralha de Água'); espera(200); toca(7,6); confirma(); pronto()
confere('o guerreiro tritão conjura pelo menu: seis casas de parede, sem espaço, no 3º círculo', (bool(a and a[0]),agua(),G("return [%s.rec['raca_muralha-agua'],%s.conc.circ,%s.acao]"%(T_,T_,T_))), (True,6,[0,3,False]))
G("%s.acao=true;G.fimConc(%s,null);G.menu()"%(T_,T_)); a=pode(); confere('usada, só volta no descanso longo', (a[0],a[2],agua()), (False,'Já foi usada: volta no descanso longo.',0))
G("G.descansa(%s,'curto')"%T_); r1=G("return %s.rec['raca_muralha-agua']"%T_); G("G.descansa(%s,'longo')"%T_); confere('descanso curto não devolve; o longo, sim', (r1,G("return %s.rec['raca_muralha-agua']"%T_)), (0,1))
# na tela: a prévia diz por que não dá, e "ninguém na área" no lugar de "0 na área"
poe('Maga',0,0); vez('Maga'); escolhe('Muralha de Água','3º círculo'); espera(200)
confere('a prévia fala', (G("return G.previa({t:[13,0]})"),G("return G.previa({t:[8,3]})")), ('Longe demais: o alcance é de 18 m.','ninguém na área')); raiz()
print('erros:', errs)
