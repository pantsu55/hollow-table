# Revisão da 7ª parte da etapa 8 (23/12/2026): o que o livro pede e a rodada não fazia. Cada bloco falha no código do commit 0391290
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Ladina':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Zumbi':5,'Corvo':6}
CASA={'Maga':(3,1),'Ladina':(4,5),'Guerreiro':(4,1),'Goblin A':(9,3),'Goblin B':(10,7),'Zumbi':(10,5),'Corvo':(8,5)}
def hp(n): return U(n)['hp']
def conc_(n): return U(n)['conc']
def logtem(*t): return any(all(x in l for x in t) for l in ev('window.__LOG'))
def limpa(): ev('window.__LOG=[]')
def novo(n,v=100): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.pvt=0;g.spr.visible=true;g.ef=g.fi.voo?{voo:{pes:g.fi.voo,nat:1}}:{};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;G.orderBar()"%(N[n],v))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def fila(): return ev('window.__fila?__fila.length:0')
def conj(quem,id,alvo=None,ponto=None):
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def conjL(quem,id,lista): Ga("await G.conjurar(G.U[%d],%s,null,[%s],null)"%(N[quem],json.dumps(id),','.join('G.U[%d]'%N[a] for a in lista)))
def fim(n='Maga'): G("if(G.U[%d].conc)G.fimConc(G.U[%d],'solta')"%(N[n],N[n]))
def aprimora(atr,n): ordem(atr); conjL('Maga','aprimorar-habilidade',[n])
def volta():
    for n in N: fim(n)
    for n in N: novo(n)
    for n,(x,z) in CASA.items(): poe(n,x,z)
    G("G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2};window.__LOG=[]")
def pp(o,h=None): return G("return G.ppDe(G.U[%d]%s)"%(N[o],',G.U[%d]'%N[h] if h else ''))
def desl(n): return G("return G.deslocPes(G.U[%d])"%N[n])
def pct(a,b): t=G("return G.prevDisputa(G.U[%d],G.U[%d],'atletismo',['atletismo','acrobacia'])"%(N[a],N[b])); return int(t.split('%')[0]),t
volta()

# (1) Aprimorar Habilidade na chance mostrada: antes, só a rolagem tinha a vantagem
p0,_=pct('Guerreiro','Goblin A'); aprimora('for','Guerreiro'); p1,_=pct('Guerreiro','Goblin A')
confere('Força do Touro: a chance de agarrar e empurrar já conta a vantagem', (p0,p1>p0+10), (66,True))
G("G.poeEf(G.U[2],'envenenado',{fonte:G.U[3]})"); p2,_=pct('Guerreiro','Goblin A')
confere('envenenado, vantagem e desvantagem se anulam: a chance volta à de antes', p2, p0)
limpa(); d20(9); Ga("var t=await G.rolaTeste(G.U[2],'for');r=t.v")
fim(); G("G.tiraEf(G.U[2],'envenenado')")
# o alvo escolhe a melhor perícia contando a vantagem: Guerreiro (Atletismo +6, Acrobacia +1) segue no Atletismo; a Ladina com o Touro troca a Acrobacia +7 pelo Atletismo +3 só se compensar
confere('a Ladina se defende com a Acrobacia (+7)', 'contra Acrobacia +7' in pct('Goblin A','Ladina')[1], True)
aprimora('for','Guerreiro'); G("G.poeEf(G.U[1],'aprimorado',{fonte:G.U[0],atr:'for'},true)")
confere('com vantagem em Força, +3 com dois dados ainda é pior que +7: continua na Acrobacia', 'contra Acrobacia +7' in pct('Goblin A','Ladina')[1], True)
G("G.U[1].fi.per.atletismo=6"); confere('com Atletismo +6 e a vantagem, passa a usar o Atletismo', 'contra Atletismo +6' in pct('Goblin A','Ladina')[1], True)
G("G.U[1].fi.per.atletismo=3;G.tiraEf(G.U[1],'aprimorado')"); volta()

# (2) Percepção passiva (Livro do Jogador: vantagem +5, desvantagem -5)
pas=pp('Guerreiro'); aprimora('sab','Guerreiro'); confere('Sabedoria da Coruja: Percepção passiva +5', pp('Guerreiro')-pas, 5)
fim(); poe('Ladina',3,0); pasL=pp('Ladina'); aprimora('sab','Ladina'); G("G.trocaLuzBat('penumbra')")   # a Ladina é humana: não enxerga no escuro
confere('contra quem está na penumbra, a desvantagem anula a vantagem (nem +5 nem -5)', (pp('Ladina')-pasL,pp('Ladina','Goblin A')-pasL), (5,0))
fim(); confere('sem a Coruja, a penumbra tira 5', pp('Ladina','Goblin A')-pasL, -5)
G("G.trocaLuzBat('dia')"); poe('Ladina',4,5); G("G.poeEf(G.U[2],'envenenado',{fonte:G.U[3]})")
confere('envenenado (desvantagem em testes): Percepção passiva -5', pp('Guerreiro')-pas, -5)
volta(); aprimora('sab','Guerreiro'); G("G.U[3].ef.escondido={cd:18,x:9,z:3}"); d20([3,16]); limpa(); Ga("await G.procurar(G.U[2])")
confere('Procurar com a Coruja: dois dados (3 e 16, +4 = 20) e acha o goblin', (fila(),'escondido' in ef('Goblin A'),logtem('3 e 16','Aprimorar Habilidade')), (0,False,True))
volta()

# (3) Resistência do Urso: "os PV temporários acabam com a magia" vale só para os dela
G("G.U[2].pvt=12"); faces(4,6); aprimora('con','Guerreiro'); semfaces()
confere('já tinha 12 de outra fonte e o Urso rolou 10: ficam os 12', G("return G.U[2].pvt"), 12)
confere('o registro não diz que ganhou os 10', logtem('ganha 10'), False)
G("G.U[2].pvt=8"); fim(); confere('gastou 4 e a magia acabou: os 8 que sobraram não eram do Urso e ficam', G("return G.U[2].pvt"), 8)
volta(); faces(4,6); aprimora('con','Guerreiro'); semfaces(); G("G.poePVT(G.U[2],11)"); G("G.U[2].pvt=5"); fim()
confere('trocou os do Urso (10) por 11 de outra fonte: acabando a magia, os que sobram ficam', G("return G.U[2].pvt"), 5)
volta(); faces(4,6); aprimora('con','Guerreiro'); semfaces(); Ga("await G.dano(G.U[2],4,'frio',null)"); fim()
confere('os do Urso, mesmo já gastos em parte (6 de 10), acabam com a magia', G("return G.U[2].pvt||0"), 0)
volta()

# (4) Graça do Gato: sem dano não há o que a Queda Suave evitar, e a prévia não promete dano
G("G.U[0].fi.magias.push('queda-suave')"); aprimora('des','Guerreiro'); s1=G("return G.U[0].slots[1]"); vez('Guerreiro')
confere('a prévia do caminho diz queda sem dano', G("return G.passosTxt(G.caminhosDe(G.U[2])['5,1'])"), '1 casa · queda: sem dano (Graça do Gato)')
confere('e a do empurrão também', G("return G.textoDestino(G.destinoEmpurrao({x:3,z:1},G.U[2]))"), 'cai 6 m (sem dano: Graça do Gato)')
G("G.U[0].reacao=true"); toca(5,1); pronto()
confere('desce sem dano, e a Maga não gasta a reação nem o espaço da Queda Suave', (hp('Guerreiro'),G("return G.U[0].slots[1]"),G("return G.U[0].reacao")), (100,s1,True))
volta(); G("G.U[0].reacao=true"); vez('Guerreiro'); toca(5,1); pronto()
confere('sem a Graça do Gato, a Queda Suave continua valendo (gasta o espaço e a reação)', (hp('Guerreiro'),G("return G.U[0].slots[1]"),G("return G.U[0].reacao")), (100,s1-1,False))
G("G.U[0].fi.magias.pop()"); volta()

# (5) Prender à Terra: o deslocamento de voo é 0 também para o voo que chega depois (magia Voo de verdade)
G("G.U[0].fi.magias.push('voo');G.U[3].conc={magia:'prender-terra',efeito:'terrenado',alvos:[G.U[1]],rodadas:10};G.poeEf(G.U[1],'terrenado',{fonte:G.U[3],conc:true})")
poe('Ladina',3,2); d0=desl('Ladina'); conj('Maga','voo','Ladina')
confere('Voo em quem está preso à terra: não voa enquanto durar', ('voo' in ef('Ladina'),desl('Ladina'),U('Maga')['conc']), (False,d0,'voo'))
fim('Goblin A'); confere('acabando Prender à Terra, o Voo (ainda concentrado) passa a valer: 18 m', ('voo' in ef('Ladina'),desl('Ladina')), (True,60))
fim(); confere('e acaba com a concentração da Maga', ('voo' in ef('Ladina'),desl('Ladina')), (False,d0))
G("G.U[0].fi.magias.pop()"); volta()
# no turno do voador (ação preparada): o que sobrava do voo também sai
vez('Corvo'); confere('o Corvo começa o turno com 10 casas de voo', U('Corvo')['mov'], 10)
d20(3); conj('Maga','prender-terra','Corvo'); confere('preso à terra no próprio turno: só as 2 casas a pé', U('Corvo')['mov'], 2)
fim(); confere('a magia acabou no mesmo turno: as 10 de volta', U('Corvo')['mov'], 10)
# dois conjuradores no mesmo alvo: o segundo toma conta do efeito, e o voo natural não se perde
volta(); d20(3); conj('Maga','prender-terra','Corvo')
G("G.U[1].conc={magia:'prender-terra',efeito:'terrenado',alvos:[G.U[6]],rodadas:10};G.poeEf(G.U[6],'terrenado',{fonte:G.U[1],conc:true},true)")
fim(); confere('o primeiro solta a concentração: o efeito é do segundo e continua', (ef('Corvo'),desl('Corvo')), (['terrenado'],10))
fim('Ladina'); confere('o segundo também: o Corvo volta a voar (o voo natural não se perdeu)', (ef('Corvo'),desl('Corvo')), (['voo'],50))
volta()

# (6) toque entregue pelo familiar numa magia de aliados: gasta a reação dele
G("G.poeFamiliar(G.U[0],'cr_cat',[3,5])"); G("G.U[7].reacao=true"); limpa(); aprimora('des','Ladina')
confere('a Ladina está longe da Maga e ao lado do gato: o gato entrega o toque e gasta a reação', (G("return G.vantTeste(G.U[1],'des')"),G("return G.U[7].reacao"),logtem('entrega o toque','Ladina')), (1,False,True))
fim(); G("G.tiraFamiliar(G.U[0])"); volta()

# (7) quem é rastreado (Agulha Mental) não se esconde nem com a Máscara da Natureza, e aparece mesmo debaixo da terra
G("G.U[3].fi.mascara=true;G.U[0].conc={magia:'cravo-mental',efeito:'rastreado',alvos:[G.U[3]],rodadas:600};G.U[3].ef.rastreado={fonte:G.U[0],conc:true}"); ev("__G.tempo('neve')")
confere('na neve, com a Máscara da Natureza, quem rastreia ainda conta', G("return G.vistoPor(G.U[3]).map(function(o){return o.name})"), ['Maga'])
ev("__G.tempo('limpo')"); G("G.U[3].fi.mascara=false"); vez('Maga'); G("G.U[3].subterraneo=true")
confere('debaixo da terra e rastreado: aparece pontilhado na vez da Maga', G("return G.mostraU(G.U[3])"), 1)
fim(); confere('sem o rastreio, some', G("return G.mostraU(G.U[3])"), 0)
G("G.U[3].subterraneo=false"); volta()

# (8) a chance mostrada e os dados na tela são os da rolagem
poe('Guerreiro',8,3); G("G.poeEf(G.U[2],'agarrado',{fonte:G.U[3],cd:14})"); vez('Guerreiro')
confere('agarrado por criatura com CD de fuga 14: a chance é contra a CD (Atletismo +6: 65%), e não uma disputa', item('Escapar')[2].split('.')[0], '65% de escapar (Atletismo +6 contra CD 14)')
G("G.tiraEf(G.U[2],'agarrado');G.poeEf(G.U[2],'agarrado',{fonte:G.U[3]})"); vez('Guerreiro')
confere('agarrado numa disputa (sem CD): a chance é a da disputa', 'de vencer (Atletismo +6 contra Atletismo' in item('Escapar')[2], True)
volta(); aprimora('for','Guerreiro'); G("G.poeEf(G.U[2],'orientacao',{fonte:G.U[0]})"); d20([4,17])
chips=Ga("var t=await G.rolaTeste(G.U[2],'for');r=G.chipsD20(t).map(function(c){return c.v+(c.cls==='off'?' apagado':'')})")
confere('vantagem com a Orientação: só o dado que não valeu aparece apagado', chips, ['4 apagado','17'])
volta()

# (9) livro: "you lose concentration on a spell if you cast another spell that requires concentration", mesmo que a nova não pegue ninguém
G("G.U[0].fi.magias.push('fogo-fadas','raio-bruxa')")
aprimora('for','Guerreiro'); d20(20,20,20,20); conj('Maga','fogo-fadas',None,[9,4])
confere('Fogo das Fadas em quem resiste: a concentração do Aprimorar acaba do mesmo jeito', (conc_('Maga'),'aprimorado' in ef('Guerreiro'),'fadas' in ef('Goblin A')), (None,False,False))
aprimora('for','Guerreiro'); d20(2); conj('Maga','raio-bruxa','Goblin A')
confere('Raio de Bruxa que erra: idem', (conc_('Maga'),'aprimorado' in ef('Guerreiro'),hp('Goblin A')), (None,False,100))
aprimora('for','Guerreiro'); d20(15); conj('Maga','raio-fogo','Goblin A')
confere('magia sem concentração não mexe na que está em curso', (conc_('Maga'),'aprimorado' in ef('Guerreiro')), ('aprimorar-habilidade',True))
fim(); G("G.U[0].fi.magias.splice(-2)"); volta()
print('fim')
