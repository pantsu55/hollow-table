# Mapa de teste da etapa 8 (9ª parte): Garra Terrena de Maximilian, Lâmina Sombria e Vento Protetor
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Zumbi':4}
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def novo(n,v=100): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.pvt=0;g.spr.visible=true;g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.mov=20;g.largadas={};G.orderBar()"%(N[n],v))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def mg(quem,id,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    r=G("var m=G.mgDe(G.U[%d],%s);return {tempo:m.tempo,alcance:m.alcance,conc:m.conc,rod:m.rod,dano:m.dano}"%(N[quem],json.dumps(id)))
    G("G.U[%d].circEsc=null"%N[quem]); return r
def garra(): return G("var a=G.magico().filter(function(a){return a.tipo==='garra'})[0];return a?{x:a.x,z:a.z,preso:a.preso&&a.preso.name}:null")
def menu(): return json.dumps(ev("__G.menu()"),ensure_ascii=False)
def arma(n): return G("return G.U[%d].fi.armas.filter(function(a){return a.id==='lamina-sombria'})[0]||null"%N[n])
def vant(a,b,id,dist): return G("var u=G.U[%d],o=G.U[%d],w=u.fi.armas.filter(function(a){return a.id===%s})[0]||u.fi.armas.filter(function(a){return %s?a.distancia:!a.distancia})[0]||u.fi.armas[0];var r=G.vantagemDe(u,o,w,%s);return {pos:r.pos,neg:r.neg}"%(N[a],N[b],json.dumps(id),'true' if dist else 'false','true' if dist else 'false'))
def volta():
    for n in N:
        G("if(G.U[%d].conc)G.fimConc(G.U[%d],'limpa')"%(N[n],N[n]))
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(3,8),'Goblin A':(10,1),'Goblin B':(11,8),'Zumbi':(8,5)}.items():
        novo(n); poe(n,x,z)
    G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2};window.__LOG=[]")
    G("G.magico().length=0;G.luzChao.length=0")

confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
ev("__G.rapido()")
volta()

# ================= Garra Terrena =================
confere('Garra: ação, 9 m, concentração, 1 minuto, 2d6', mg('Maga','garra-terrena'), {'tempo':'acao','alcance':30,'conc':1,'rod':10,'dano':'2d6'})
confere('Garra em círculo maior não muda', mg('Maga','garra-terrena',4)['dano'], '2d6')
d20(2); faces(3,4); conj('Maga','garra-terrena',None,[7,5]); pronto(); semfaces()
confere('a mão surge e agarra o Zumbi', garra(), {'x':7,'z':5,'preso':'Zumbi'})
confere('o Zumbi sofre 7 e fica impedido', (hp('Zumbi'),'impedido' in ef('Zumbi')), (93,True))
confere('a Maga concentra', U('Maga')['conc'], 'garra-terrena')
vez('Maga'); m=menu()
confere('menu: esmagar, agarrar outra e mover', ('Esmagar com a garra' in m,'Agarrar outra criatura' in m,'Mover a garra' in m), (True,True,True))
d20(20); faces(6,6); Ga("await G.garraEsmaga(G.magico()[0])"); pronto(); semfaces()
confere('esmagar passando na salvaguarda: metade (6)', hp('Zumbi'), 87)
d20(2); faces(1,2); Ga("await G.garraEsmaga(G.magico()[0])"); pronto(); semfaces()
confere('esmagar falhando: dano todo (3)', hp('Zumbi'), 84)
# o preso se solta com Força
d20(20); Ga("await G.puxaVinhas(G.U[4],G.U[4])"); pronto()
confere('com um teste de Força bom ele se solta', ('impedido' in ef('Zumbi'),garra()['preso']), (False,None))
confere('a mão continua e a concentração também', (U('Maga')['conc'],garra() is not None), ('garra-terrena',True))
# agarrar outra criatura
poe('Goblin A',7,4); poe('Zumbi',11,5); d20(2); faces(2,2)
Ga("await G.garraOutra(G.magico()[0])"); pronto(); semfaces()
confere('agarra outra criatura a 1,5 m da mão', garra()['preso'], 'Goblin A')
preso=garra()['preso']
# empurrado para longe, solta
poe(preso,11,5)
confere('levado para longe, fica livre', ('impedido' in ef(preso),garra()['preso']), (False,None))
poe(preso,8,5); poe('Goblin A',10,1); poe('Zumbi',8,5)
d20(2); faces(1,1); Ga("await G.garraOutra(G.magico()[0])"); pronto(); semfaces()
confere('agarra de novo', garra()['preso'], 'Zumbi')
G("G.fimConc(G.U[0],'teste')")
confere('sem concentração a garra some e solta', (garra(),'impedido' in ef('Zumbi')), (None,False))
# passando na salvaguarda não sofre nada
volta(); d20(20); conj('Maga','garra-terrena',None,[7,5]); pronto()
confere('passando: sem dano e livre, a mão fica', (hp('Zumbi'),'impedido' in ef('Zumbi'),garra()['preso']), (100,False,None))
# só aliado por perto: pergunta, e a primeira opção é ninguém
volta(); poe('Guerreiro',6,5); poe('Zumbi',11,1); conj('Maga','garra-terrena',None,[7,5]); pronto()
confere('só com aliado perto, não agarra sozinha', ('impedido' in ef('Guerreiro'),garra()['preso']), (False,None))

# ================= Lâmina Sombria =================
volta()
confere('Lâmina: ação bônus, concentração, 1 minuto, 2d8', mg('Maga','lamina-sombria'), {'tempo':'bonus','alcance':0,'conc':1,'rod':10,'dano':'2d8'})
confere('no 3º e 4º círculo, 3d8', (mg('Maga','lamina-sombria',3)['dano'],mg('Maga','lamina-sombria',4)['dano']), ('3d8','3d8'))
confere('no 5º e 7º círculo, 4d8 e 5d8', (mg('Maga','lamina-sombria',5)['dano'],mg('Maga','lamina-sombria',7)['dano']), ('4d8','5d8'))
conj('Maga','lamina-sombria'); pronto()
a=arma('Maga')
m_=G("var f=G.U[0].fi;return {m:Math.max(R5.mod(f.atr.for),R5.mod(f.atr.des)),p:f.prof}")
confere('a espada aparece nas armas', a is not None, True)
confere('ataque = proficiência + melhor entre Força e Destreza', a['ataque'], m_['m']+m_['p'])
confere('dano psíquico, leve, acuidade e arremesso 6/18 m', (a['dano'],a['tipo'],a['leve'],a['sutil'],a['arremesso']), ('2d8+%d'%m_['m'],'psíquico',1,1,[20,60]))
confere('o menu oferece o ataque com ela', (vez('Maga'),'Lâmina Sombria' in menu())[1], True)
poe('Zumbi',4,5)
confere('de dia, sem vantagem pela espada', 'Lâmina Sombria (penumbra ou escuro)' in vant('Maga','Zumbi','lamina-sombria',False)['pos'], False)
G("G.trocaLuzBat('noite')")
confere('de noite, vantagem contra o alvo', 'Lâmina Sombria (penumbra ou escuro)' in vant('Maga','Zumbi','lamina-sombria',False)['pos'], True)
G("G.trocaLuzBat('dia')")
# arremesso: some e volta com a ação bônus em outro turno
novo_=G("var u=G.U[0],a=u.fi.armas.filter(function(w){return w.id==='lamina-sombria'})[0];G.soltaArremesso(u,G.U[4],G.arremessada(a));return {sem:!G.temArma(u,a),chao:G.chao().filter(function(c){return c.arma.id==='lamina-sombria'}).length}")
confere('arremessada, sai da mão e não fica no chão', novo_, {'sem':True,'chao':0})
G('G.menu()'); espera(300)
confere('no mesmo turno ainda não volta', (item('Fazer a lâmina voltar') or [None])[0], False)
vez('Maga')
confere('no turno seguinte a ação bônus a traz de volta', (item('Fazer a lâmina voltar') or [None])[0], True)
# golpe de verdade: corpo a corpo e arremessada pelo caminho normal do ataque
G("G.U[0].largadas={};")
def golpe(arr):
    Ga("var u=G.U[0],a=u.fi.armas.filter(function(w){return w.id==='lamina-sombria'})[0];await G.atacar(u,G.U[4],%s)"%('G.arremessada(a)' if arr else 'a')); pronto()
poe('Zumbi',4,5); d20(18); faces(4,5); golpe(False); semfaces()
confere('o golpe corpo a corpo acerta: 9 + modificador de dano psíquico', hp('Zumbi'), 100-9-m_['m'])
poe('Zumbi',7,5); G("G.U[0].acao=true"); d20(18); faces(1,1); golpe(True); semfaces()
confere('arremessada acerta e sai da mão', (hp('Zumbi'), G("return !!(G.U[0].largadas||{})['lamina-sombria']")), (100-9-2-2*m_['m'], True))
G("G.U[0].largadas={};")
G("G.fimConc(G.U[0],'teste')")
confere('sem concentração a espada some das armas', arma('Maga'), None)

# desfazer a jogada: a espada acompanha o efeito (a ficha não entra na foto)
volta(); G("var f=G.fotoJogada();window.__f=f"); conj('Maga','lamina-sombria'); pronto(); G("window.__f2=G.fotoJogada();G.poeFoto(window.__f)")
confere('voltar para antes de conjurar tira a espada', (arma('Maga'),U('Maga')['conc']), (None,None))
G("G.poeFoto(window.__f2)")
confere('refazer devolve a espada', arma('Maga') is not None, True)
confere('espada é a primeira arma (ataque padrão)', G("return G.U[0].fi.armas[0].id"), 'lamina-sombria')
confere('na outra mão, sem o modificador', arma('Maga')['danoOff'], '2d8')
G("G.fimConc(G.U[0],'teste')")

# ================= Vento Protetor =================
volta()
confere('Vento Protetor: ação, pessoal, concentração, 10 minutos', mg('Maga','vento-protetor'), {'tempo':'acao','alcance':0,'conc':1,'rod':100,'dano':None})
poe('Guerreiro',4,5); conj('Maga','vento-protetor'); pronto()
confere('a Maga e o Guerreiro dentro ficam surdos', ('surdo' in ef('Maga'),'surdo' in ef('Guerreiro'),'surdo' in ef('Zumbi')), (True,True,False))
poe('Guerreiro',9,8)
confere('saindo, volta a ouvir', 'surdo' in ef('Guerreiro'), False)
poe('Guerreiro',4,5)
def neg(a,b): return 'Vento Protetor' in vant(a,b,'',True)['neg']
confere('tiro de fora para dentro: desvantagem', neg('Goblin A','Maga'), True)
confere('tiro de dentro para fora: desvantagem', neg('Guerreiro','Goblin A') if G("return !!G.U[1].fi.armas.filter(function(a){return a.distancia})[0]") else True, True)
poe('Goblin A',0,5); poe('Goblin B',12,5)
confere('tiro que atravessa a área: desvantagem', neg('Goblin A','Goblin B'), True)
poe('Goblin A',8,0); poe('Goblin B',12,0)
confere('tiro que passa longe: sem desvantagem', neg('Goblin A','Goblin B'), False)
poe('Goblin A',2,5); poe('Guerreiro',4,5)
confere('dentro para dentro: sem desvantagem', neg('Goblin A','Guerreiro'), False)
confere('ataque corpo a corpo não muda', 'Vento Protetor' in vant('Zumbi','Maga','',False)['neg'], False)
# terreno difícil para os outros
def custo(n,x,z):
    return G("var c=G.caminhosDe(G.U[%d])['%d,%d'];return c?c.custo:null"%(N[n],x,z))
poe('Goblin A',10,1); poe('Guerreiro',3,8); poe('Zumbi',7,5)
confere('o Zumbi paga o dobro para entrar na área', custo('Zumbi',5,5), 3)
confere('quem conjurou anda normal', custo('Maga',5,5), 2)
# apaga chama pequena; névoa não entra
G("G.U[1].luzes=[{tipo:'tocha'}]"); poe('Guerreiro',4,5)
confere('apaga a tocha de quem está dentro', G("return G.U[1].luzes.length"), 0)
G("G.nuvens().push({nevoa:true,x:3,z:5,raio:20,fim:999,dono:G.U[4]})")
confere('a névoa não entra no vento, mas continua fora', (G("return G.naNuvem(3,5)"),G("return G.naNuvem(6,5)")), (False,True))
G("G.nuvens().length=0")
poe('Guerreiro',9,8); G("G.fimConc(G.U[0],'teste')")
confere('acabando, ninguém fica surdo', ('surdo' in ef('Maga'),custo('Zumbi',5,5)), (False,2))
pronto()
