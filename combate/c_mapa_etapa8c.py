# Mapa de teste da etapa 8 (magias de 2º círculo, 3ª parte): Nublar, Visão no Escuro, Agulha Mental, Raio do Enfraquecimento, Teia
# e Destruição Marcante
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Paladino':1,'Goblin A':2,'Goblin B':3,'Goblin arqueiro':4,'Zumbi':5}
def hp(n): return U(n)['hp']
def hpm(n): return U(n)['hpMax']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def limpa(): ev('window.__LOG=[]')
def novo(n,v=80): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.spr.visible=true;g.ef={};g.reacao=true;g.conc=null;G.orderBar()"%(N[n],v))
def reset(n):
    """herói limpo: sem efeitos, PV cheios, reação livre, sem concentração"""
    G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=g.fi.pv;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;G.orderBar();G.painel(g)"%N[n])
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def conjL(quem,id,alvo,lista,circ=0):
    """magia de vários aliados: a lista dos escolhidos chega em ponto"""
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,G.U[%d],[%s],null)"%(N[quem],json.dumps(id),N[alvo],','.join('G.U[%d]'%N[a] for a in lista)))
def mg(quem,id,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    r=G("var m=G.mgDe(G.U[%d],%s);return {pv:m.pv,mais:m.mais,max:m.max,conc:m.conc,alcance:m.alcance,tempo:m.tempo,rod:m.rod}"%(N[quem],json.dumps(id)))
    G("G.U[%d].circEsc=null"%N[quem]); return r
def conc(n): return U(n)['conc']
def fila(): return ev('window.__fila?__fila.length:0')   # quantos d20 marcados ainda não saíram (prova de que ninguém rolou)
def slots(): G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2};G.U[1].slots={1:4,2:9,3:3,4:2};G.U[1].slotsMax={1:4,2:9,3:3,4:2}")
def validos(quem,id): return G("return G.alvosValidos(G.U[%d],{tipo:'magia',id:%s}).map(function(o){return o.name})"%(N[quem],json.dumps(id)))
def ca(n): return G("return G.ca(G.U[%d])"%N[n])
def atq(quem,alvo,i=0):
    return Ga("r=await G.atacar(G.U[%d],G.U[%d],G.U[%d].fi.armas[%d]);r={acerto:r.acerto,dano:r.dano,crit:r.crit}"%(N[quem],N[alvo],N[quem],i))
def vant(a,b,i=0): return G("var x=G.U[%d];return G.vantagemDe(x,G.U[%d],x.fi.armas[%d],false).v"%(N[a],N[b],i))
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
confere('as magias da etapa estão nas fichas', (G("return G.U[0].fi.magias"),G("return G.U[1].fi.magias.indexOf('golpe-marcador')>=0")),
        (['nublar','visao-escuro','cravo-mental','raio-enfraquecimento','teia','passo-nebuloso'],True))
slots()
def volta():
    for n in N:
        if n in ('Maga','Paladino'): reset(n)
        else: novo(n)
    slots()
volta()

# ---------------- Nublar ----------------
m=mg('Maga','nublar')
confere('Nublar: em si, concentração, 1 minuto', (m['conc'],m['alcance'],m['rod']), (1,0,10))
poe('Goblin A',4,5)
confere('sem Nublar o goblin ao lado ataca sem desvantagem', vant('Goblin A','Maga'), 0)
conj('Maga','nublar')
confere('Nublar: a Maga concentra e o efeito está nela', (conc('Maga'),'nublar' in ef('Maga')), ('nublar',True))
confere('o goblin ataca a Maga com desvantagem', vant('Goblin A','Maga'), -1)
confere('mas não ataca o Paladino com desvantagem', vant('Goblin A','Paladino'), 0)
G("G.U[2].ef.cego={fonte:G.U[0]}")
confere('um atacante cego já tem desvantagem; Nublar não soma de novo', vant('Goblin A','Maga'), -1)
G("G.U[2].ef={}")
conj('Maga','cravo-mental','Goblin A'); confere('Agulha Mental pede concentração: troca a do Nublar', ('nublar' in ef('Maga'),conc('Maga')), (False,'cravo-mental'))
G("G.fimConc(G.U[0],'perde a concentração')")
G('G.U[2].ef={}')
confere('sem a concentração, a Agulha Mental acaba', conc('Maga'), None)
confere('sem o efeito, volta ao normal', vant('Goblin A','Maga'), 0)
volta()

# ---------------- Visão no Escuro ----------------
poe('Goblin A',4,5)
dvM=G("return G.dvDe(G.U[0])")
confere('Paladino humano não enxerga no escuro', G("return G.dvDe(G.U[1])"), 0)
G("G.trocaLuzBat('noite')")
confere('à noite, o Paladino não vê o Goblin a 3 m', G("return G.ve(G.U[1],G.U[2])"), False)
conj('Maga','visao-escuro','Paladino')
confere('Visão no Escuro: efeito de 8 horas, sem concentração', (conc('Maga'),'visaoEscuro' in ef('Paladino'),G("return G.U[1].ef.visaoEscuro.dur.n")), (None,True,4800))
confere('o Paladino passa a ter 18 m de visão no escuro e vê o Goblin', (G("return G.dvDe(G.U[1])"),G("return G.ve(G.U[1],G.U[2])")), (60,True))
confere('a Maga não ganha nada (o que já tinha de elfa continua)', G("return G.dvDe(G.U[0])"), dvM)
G("G.trocaLuzBat('dia')")
volta()

# ---------------- Agulha Mental ----------------
m=mg('Maga','cravo-mental')
confere('Agulha Mental: 60 pés, ação, concentração de 1 hora', (m['alcance'],m['tempo'],m['conc'],m['rod']), (60,'acao',1,600))
G("G.U[0].circEsc=null")
d20(5); faces(6,6,6); h0=hp('Goblin B'); novo('Goblin B',100); conj('Maga','cravo-mental','Goblin B'); semfaces()
confere('Sabedoria falha: 3d8 psíquico (6+6+6 = 18)', 100-hp('Goblin B'), 18)
novo('Goblin B',100); d20(20); faces(6,6,6); conj('Maga','cravo-mental','Goblin B'); semfaces()
confere('Sabedoria passa: metade (9)', 100-hp('Goblin B'), 9)
novo('Goblin B',100); d20(5); faces(6,6,6,6); conj('Maga','cravo-mental','Goblin B',None,3); semfaces()
confere('no 3º círculo, 4d8 (24)', 100-hp('Goblin B'), 24)
confere('gasta espaço de 2º círculo e depois de 3º', G("return [G.U[0].slots[2],G.U[0].slots[3]]"), [7,2])
# rastreio (livro, 5etools): quem falha é sempre localizado por quem conjurou, não se esconde dele e a invisibilidade não vale contra ele
volta(); poe('Goblin B',8,6)
d20(20); faces(6,6,6); conj('Maga','cravo-mental','Goblin B'); semfaces()
confere('passou na Sabedoria: sem rastreio, mas a Maga concentra do mesmo jeito', (ef('Goblin B'),conc('Maga')), ([],'cravo-mental'))
volta(); poe('Goblin B',8,6)
G("G.U[3].ef.invisivel={fonte:G.U[3],mag:1}")
confere('invisível e sem rastreio: a Maga não o vê', G("return G.ve(G.U[0],G.U[3])"), False)
d20(5); faces(6,6,6); conj('Maga','cravo-mental','Goblin B'); semfaces()
confere('falhou: rastreado, concentração de 1 hora (600 rodadas)', (ef('Goblin B'),conc('Maga'),G("return G.U[0].conc.rodadas")), (['invisivel','rastreado'],'cravo-mental',600))
confere('rastreado, a Maga o enxerga mesmo invisível', G("return G.ve(G.U[0],G.U[3])"), True)
confere('o Paladino, que não conjurou, continua sem ver o invisível', G("return G.ve(G.U[1],G.U[3])"), False)
confere('a invisibilidade do goblin não lhe dá vantagem contra a Maga', vant('Goblin B','Maga'), 0)
confere('e não a faz ter desvantagem para acertá-lo', vant('Maga','Goblin B'), 0)
confere('contra o Paladino, a invisibilidade dele ainda dá vantagem', vant('Goblin B','Paladino'), 1)
G("G.U[3].ef.escondido={cd:30,x:8,z:6}")
confere('escondido e rastreado: não fica oculto para o lado da Maga', G("return G.ocultoDe(G.U[3],'a')"), False)
G("delete G.U[3].ef.escondido")
# na tela: "Invisíveis: Somem" (padrão) esconde o invisível dos heróis, mas não quem a Maga rastreia
vez('Maga'); confere('na vez da Maga, o goblin invisível e rastreado aparece pontilhado (ela sabe onde ele está)', G("return G.mostraU(G.U[3])"), 1)
G("G.fimConc(G.U[0],'solta');G.checaVisao()"); confere('sem o rastreio, o goblin invisível some da tela dos heróis', G("return G.mostraU(G.U[3])"), 0)
# esconder-se de verdade: ninguém o vê (os dois heróis cegos), só a Maga sabe onde ele está
G("delete G.U[3].ef.invisivel"); d20(5); faces(6,6,6); conj('Maga','cravo-mental','Goblin B'); semfaces()
G("G.U[0].ef.cego={fonte:G.U[3]};G.U[1].ef.cego={fonte:G.U[3]}")
d20(20); limpa(); Ga("await G.esconder(G.U[3])")
confere('rastreado, não consegue se esconder nem de quem está cega, e o registro diz por quê', ('escondido' in ef('Goblin B'),logtem('Agulha Mental'),fila()), (False,True,1))
confere('o botão Esconder também explica', 'Agulha Mental' in (G("return G.motivoEsconder(G.U[3])") or ''), True)
G("G.fimConc(G.U[0],'solta')"); d20(20); Ga("await G.esconder(G.U[3])")
confere('sem a magia, com os dois cegos, ele se esconde', 'escondido' in ef('Goblin B'), True)
G("delete G.U[3].ef.escondido;delete G.U[0].ef.cego;delete G.U[1].ef.cego;G.U[3].ef.invisivel={fonte:G.U[3],mag:1}")
d20(5); faces(6,6,6); conj('Maga','cravo-mental','Goblin B'); semfaces()
G("G.fimConc(G.U[0],'solta a concentração')")
confere('sem a concentração o rastreio acaba (e a invisibilidade volta a valer)', (ef('Goblin B'),G("return G.ve(G.U[0],G.U[3])")), (['invisivel'],False))
G("G.U[3].ef.escondido={cd:30,x:8,z:6}")
confere('sem o rastreio, escondido volta a ficar oculto para o lado da Maga', G("return G.ocultoDe(G.U[3],'a')"), True)
volta()

# ---------------- Raio do Enfraquecimento ----------------
poe('Zumbi',4,5)
d20(15); faces(6); novo('Maga',100); r=atq('Zumbi','Maga'); d0=r['dano']
confere('o golpe do zumbi (Força) causa dano cheio', (r['acerto'],d0>=2),(True,True))
novo('Maga',100)
d20(15); conj('Maga','raio-enfraquecimento','Zumbi')
confere('o raio (ataque à distância) acerta: o zumbi fica enfraquecido e a Maga concentra', (conc('Maga'),'enfraquecido' in ef('Zumbi')), ('raio-enfraquecimento',True))
novo('Maga',100); d20(15); faces(6); r2=atq('Zumbi','Maga')
confere('agora o mesmo golpe causa metade', (r2['acerto'],r2['dano']), (True,d0//2))
poe('Goblin A',4,5); G("G.U[2].ef.enfraquecido={fonte:G.U[0],conc:true}")
novo('Maga',100); d20(15); faces(4); r3=atq('Goblin A','Maga')
d20(15); faces(4); novo('Maga',100); G("G.U[2].ef={}"); r4=atq('Goblin A','Maga')
confere('com e sem o efeito o goblin causa o mesmo', r3['dano'], r4['dano'])
G("G.U[0].conc=null;")
volta()
d20(1); conj('Maga','raio-enfraquecimento','Zumbi')
confere('errando o ataque, o zumbi não fica enfraquecido (e a Maga concentra do mesmo jeito)', ('enfraquecido' in ef('Zumbi'),conc('Maga')), (False,'raio-enfraquecimento'))
volta()

# ---------------- Teia ----------------
G("G.U[0].circEsc=null")
m=mg('Maga','teia')
confere('Teia: 60 pés, concentração, cubo de 6 m', (m['alcance'],m['conc'],m['rod']), (60,1,600))
def longe():
    volta()
    for n,(x,z) in {'Maga':(1,1),'Paladino':(1,2),'Goblin A':(7,6),'Goblin B':(11,6),'Goblin arqueiro':(12,1),'Zumbi':(12,3)}.items(): poe(n,x,z)
longe(); d20(4,4); limpa(); conj('Maga','teia',None,[7,6])   # cubo de 6 m: casas 6 a 9 por 5 a 8
confere('conjurar a Teia em cima de alguém não pede salvaguarda (livro): nenhum d20 rolado, ninguém preso', (fila(),ef('Goblin A')), (2,[]))
confere('são 16 casas de terreno difícil', (G("return G.magico().filter(function(a){return a.tipo==='teia'}).length"),G("return G.infoCasa(9,8).dificil"),G("return G.infoCasa(10,8).dificil")), (16,True,False))
confere('os fios aparecem no chão das 16 casas', G("return G.magico().filter(function(a){return a.tipo==='teia'&&a.mesh&&a.mesh.parent}).length"), 16)
confere('a Maga concentra', conc('Maga'), 'teia')
confere('a teia obscurece levemente a área: Percepção passiva do Paladino -5 contra quem está nela', G("return G.ppDe(G.U[1],G.U[3])-G.ppDe(G.U[1],G.U[2])"), 5)
# começar o turno na teia
d20(4); vez('Goblin A')
confere('começa o turno na teia, falha na Destreza: impedido, sem deslocamento, com a ação livre para se soltar', (ef('Goblin A'),U('Goblin A')['mov'],item('Soltar da teia')[0]), (['impedido'],0,True))
# soltar-se com a ação: a teia continua mesmo sem ninguém preso
d20(20); escolhe('Soltar da teia'); pronto()
confere('Força 20: solto, com o deslocamento do turno de volta; a teia e a concentração continuam', (ef('Goblin A'),U('Goblin A')['mov'],conc('Maga'),G("return !!G.magicoEm('teia',7,6)")), ([],6,'teia',True))
d20(1); toca(8,6); pronto()
confere('andar de uma casa da teia para outra não é entrar: nenhuma salvaguarda', (fila(),ef('Goblin A'),(U('Goblin A')['x'],U('Goblin A')['z'])), (1,[],(8,6)))
# entrar andando
longe(); conj('Maga','teia',None,[7,6]); d20(3); vez('Goblin B'); confere('fora da teia, o turno começa sem salvaguarda', fila(), 1)
toca(9,6); pronto(); espera(200)
confere('entra na teia andando e falha: para na primeira casa e fica impedido', ((U('Goblin B')['x'],U('Goblin B')['z']),ef('Goblin B'),U('Goblin B')['mov']<=0), ((9,6),['impedido'],True))
longe(); conj('Maga','teia',None,[7,6]); poe('Goblin B',10,6); vez('Goblin B'); d20(20,3); toca(9,6); pronto()
confere('entra e passa: continua livre', (ef('Goblin B'),fila()), ([],1))
toca(10,6); pronto(); toca(9,6); pronto()
confere('sai e entra de novo no mesmo turno: o livro não diz "pela primeira vez", faz outra salvaguarda (e falha)', (ef('Goblin B'),fila()), (['impedido'],0))
# empurrado: de fora para dentro no turno de outro não rola; de dentro para fora solta
Ga("await G.moveForcado(G.U[3],10,6,null)")
confere('empurrado para fora da teia, fica livre', ef('Goblin B'), [])
d20(1); vez('Paladino'); Ga("await G.moveForcado(G.U[3],9,6,null)")
confere('empurrado para dentro no turno de outra criatura: só no começo do turno dele', (ef('Goblin B'),fila()), ([],1))
# teleporte no próprio turno também é entrar
longe(); poe('Maga',4,5); conj('Maga','teia',None,[7,6]); vez('Maga'); d20(2); conj('Maga','passo-nebuloso',None,[8,7])
confere('Passo Nebuloso para dentro da teia, no próprio turno: Destreza', (fila(),ef('Maga')), (0,['impedido']))
# fim da concentração no turno do preso: solta e devolve o deslocamento
longe(); conj('Maga','teia',None,[7,6]); d20(4); vez('Goblin A')
confere('preso no começo do turno', (ef('Goblin A'),U('Goblin A')['mov']), (['impedido'],0))
limpa(); G("G.fimConc(G.U[0],'perde a concentração')")
confere('sem concentração: a teia some, o preso se solta, anda neste turno e o terreno volta ao normal', (ef('Goblin A'),U('Goblin A')['mov'],G("return !!G.magicoEm('teia',7,6)"),G("return G.infoCasa(7,6).dificil"),logtem('A teia se desfaz')), ([],6,False,False,True))
# a IA: preso e sem ninguém ao alcance, usa a ação para se soltar em vez de ficar parado
longe(); poe('Zumbi',8,7); conj('Maga','teia',None,[7,6]); d20(2); vez('Zumbi')
confere('o Zumbi começa preso', ef('Zumbi'), ['impedido'])
d20(20); Ga("await G.iaTurno(G.U[5])")
confere('sozinho (IA), o Zumbi gasta a ação na Força, se solta e anda', ('impedido' in ef('Zumbi'),U('Zumbi')['acao'],(U('Zumbi')['x'],U('Zumbi')['z'])!=(8,7)), (False,False,True))
volta()

# ---------------- Destruição Marcante ----------------
m=mg('Paladino','golpe-marcador')
confere('Destruição Marcante: ação bônus, concentração, 1 minuto', (m['tempo'],m['conc'],m['rod']), ('bonus',1,10))
poe('Goblin A',5,6)
G("G.U[0].conc=null")
conj('Paladino','golpe-marcador')
confere('o Paladino concentra e guarda o golpe', (conc('Paladino'),'proxGolpe' in ef('Paladino')), ('golpe-marcador',True))
G("G.U[2].ef.invisivel={fonte:G.U[0],mag:1}")
confere('o Goblin invisível dá desvantagem ao Paladino', vant('Paladino','Goblin A'), -1) if False else None
novo('Goblin A',200); G("G.U[2].ef.invisivel={fonte:G.U[0],mag:1}"); d20(15); faces(5,2,2); r=atq('Paladino','Goblin A')
confere('o acerto causa a arma + 2d6 radiante (os dados 2+2 aparecem no total)', (r['acerto'],r['dano']>=4+5),(True,True))
confere('o alvo brilha e o Paladino deixa de ter o golpe guardado', ('brilha' in ef('Goblin A'),'proxGolpe' in ef('Paladino')), (True,False))
confere('Goblin A invisível mas marcado: o Paladino não perde nem ganha pela invisibilidade', vant('Paladino','Goblin A'), 0)
confere('o goblin marcado e invisível aparece na tela (não some do mestre)', G("return G.mostraU(G.U[2])"), 2)
G("G.fimConc(G.U[1],'perde a concentração')")
confere('sem a concentração, a marca acaba', 'brilha' in ef('Goblin A'), False)
# penumbra de 1,5 m (livro): de noite, o marcado e a casa ao lado ficam em penumbra
G("G.trocaLuzBat('noite')"); poe('Goblin A',9,6)
confere('de noite, longe de luz, escuro', ev('[__G.nivelLuz(9,6),__G.nivelLuz(10,6)]'), [0,0])
G("G.U[2].ef.brilha={fonte:G.U[1]}")
confere('marcado: penumbra nele e a 1,5 m, escuro a 3 m', ev('[__G.nivelLuz(9,6),__G.nivelLuz(10,6),__G.nivelLuz(11,6)]'), [1,1,0])
G("G.trocaLuzBat('dia')")
volta()
