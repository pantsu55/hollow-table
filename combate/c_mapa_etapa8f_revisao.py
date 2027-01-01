# Revisão (Opus, 22/12/2026) da etapa 8, 6ª parte: o que o livro diz e o que a rodada deixou passar.
# Cada bloco falha no código de antes da revisão (commit 16f71dc), a não ser os marcados "(livro)", que só prendem a regra.
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Goblin arqueiro':5,'Zumbi':6}
def hp(n): return U(n)['hp']
def novo(n,v=200): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.spr.visible=true;g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.acaoExtra=false;g.magiaBonus=false;g.magiaAcao=false;G.orderBar()"%(N[n],v))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def ca(n): return G("return G.ca(G.U[%d])"%N[n])
def slots():
    for k in (0,1,2): G("G.U[%d].slots={1:4,2:9,3:3,4:2};G.U[%d].slotsMax={1:4,2:9,3:3,4:2}"%(k,k))
def volta():
    for n in N:
        G("if(G.U[%d].conc)G.fimConc(G.U[%d],'limpa')"%(N[n],N[n]))
        novo(n)
    for n,(x,z) in {'Maga':(3,5),'Clérigo':(3,7),'Guerreiro':(4,6),'Goblin A':(8,3),'Goblin B':(10,7),'Goblin arqueiro':(12,8),'Zumbi':(10,3)}.items(): poe(n,x,z)
    G("window.__LOG=[]")
    slots()
def semReacoes(): G("G.U.forEach(function(o){o.reacao=false})")
ev("__G.rapido()")
volta()

# ---------------- Sopro do Dragão ----------------
# (livro) no 3º círculo o dano sobe 1d6, e é o efeito que guarda o dado (não só a conta do menu)
ordem('fogo'); conj('Maga','sopro-dragao','Guerreiro',circ=3)
confere('(livro) conjurado no 3º círculo, o sopro guarda 4d6', G("return G.U[2].ef.sopro.dano"), '4d6')
volta()
# (livro) a CD é a de quem conjurou: com o d20 que dá CD − 1 falha (dano inteiro), com o que dá a CD passa (metade)
ordem('fogo'); conj('Maga','sopro-dragao','Guerreiro')
cd=G("return G.U[0].fi.conjurador.cd"); bd=G("return G.U[3].fi.salvBonus.des")
confere('(livro) a CD do sopro é a da Maga, não a do Guerreiro', G("return G.U[2].ef.sopro.cd"), cd)
poe('Goblin A',6,6); semReacoes()
faces(3,3,3); d20(cd-1-bd); Ga("await G.conjurar(G.U[2],'sopro-exala',null,[7,6],null)"); semfaces()
confere('(livro) d20 + bônus = CD − 1: falha e sofre os 9', 200-hp('Goblin A'), 9)
novo('Goblin A'); poe('Goblin A',6,6); semReacoes()
faces(3,3,3); d20(cd-bd); Ga("await G.conjurar(G.U[2],'sopro-exala',null,[7,6],null)"); semfaces()
confere('(livro) d20 + bônus = CD: passa e sofre metade (4)', 200-hp('Goblin A'), 4)
volta()
# pelo menu: exalar gasta a ação do Guerreiro (uma vez por turno) e nenhum espaço da Maga
ordem('fogo'); conj('Maga','sopro-dragao','Guerreiro'); slots()
s0=U('Maga')['slots']
vez('Guerreiro'); poe('Goblin A',6,6); semReacoes()
escolhe('Exalar o sopro'); toca(7,6); espera(300); pronto()
confere('(livro) exalar pelo menu gasta a ação do turno', U('Guerreiro')['acao'], False)
confere('(livro) e não dá para exalar de novo no mesmo turno', (item('Exalar o sopro') or [None])[0], False)
confere('(livro) exalar não gasta espaço de magia da Maga', U('Maga')['slots'], s0)
# a ação extra da Velocidade não serve para exalar (só atacar com arma, Disparada, Desengajar, Esconder ou usar objeto)
G("var g=G.U[2];g.acao=false;g.acaoExtra=true;G.menu()")
confere('com só a ação extra da Velocidade, Exalar o sopro fica apagado', (item('Exalar o sopro') or [None])[0], False)
G("var g=G.U[2];g.acao=true;g.acaoExtra=false;G.menu()")
confere('com a ação do turno, volta a valer', (item('Exalar o sopro') or [None])[0], True)
# exalar não é conjurar: dentro do Silêncio pode, e a Invisibilidade de quem exala não acaba
conj('Clérigo','silencio',None,[4,6])
confere('(livro) o Guerreiro está no Silêncio (surdo)', 'surdo' in ef('Guerreiro'), True)
confere('(livro) mas exalar não é magia: o Silêncio não impede', G("return G.motivoMagia(G.U[2],G.mgDe(G.U[2],'sopro-exala'))"), '')
G("G.fimConc(G.U[1],'solta')")
G("G.poeEf(G.U[2],'invisivel',{fonte:G.U[1],mag:1},true)")
novo('Goblin A'); poe('Goblin A',6,6); semReacoes(); faces(1,1,1); d20(1)
Ga("await G.conjurar(G.U[2],'sopro-exala',null,[7,6],null)"); semfaces()
confere('(livro) a Invisibilidade não acaba ao exalar (não é ataque nem magia)', ('invisivel' in ef('Guerreiro'), 200-hp('Goblin A')), (True,3))
volta()

# ---------------- Crescer Espinhos ----------------
conj('Maga','crescer-espinhos',None,[8,5])
# (livro) 2d4 a cada 1,5 m percorridos: três diagonais na regra 5-10-5 são 6 m (8d4), e o terreno difícil não muda a distância
poe('Goblin A',5,2); vez('Goblin A'); G("var u=G.U[3];u.mov=12"); semReacoes()
faces(*([1]*8))
Ga("var u=G.U[3],c=G.caminhosDe(u)['8,5'];await G.andar(u,c)"); semfaces()
confere('(livro) três diagonais dentro dos espinhos: 6 m = 8d4 (8 com os dados em 1)', (200-hp('Goblin A'),[U('Goblin A')['x'],U('Goblin A')['z']]), (8,[8,5]))
# puxão de 3 m (Chicote de Espinhos) que atravessa a borda: conta cada casa do caminho, não só a última
G("G.U[0].fi.magias.push('chicote-espinhos')")
novo('Goblin A'); poe('Maga',2,5); poe('Goblin A',5,5); semReacoes()
faces(1,1,4,4); d20(18); conj('Maga','chicote-espinhos','Goblin A'); semfaces()
confere('puxado de dentro para fora: a casa de dentro custa 2d4 (8), a de fora nada; chicote 2', (200-hp('Goblin A'),[U('Goblin A')['x'],U('Goblin A')['z']]), (10,[3,5]))
novo('Goblin A'); poe('Maga',5,5); poe('Goblin A',2,5); semReacoes()
faces(1,1,1,1,1,1); d20(18); conj('Maga','chicote-espinhos','Goblin A'); semfaces()
confere('puxado de fora para dentro: só a 2ª casa está nos espinhos, 2d4 (2) e não 4d4; chicote 2', (200-hp('Goblin A'),[U('Goblin A')['x'],U('Goblin A')['z']]), (4,[4,5]))
volta()

# ---------------- Silêncio ----------------
# (livro) conjurar magia com componente verbal é impossível lá dentro, inclusive para Preparar (Preparar conjura agora e segura)
conj('Clérigo','silencio',None,[8,5]); poe('Maga',8,5)
vez('Maga'); escolhe('Preparar')
it=item('Bola de Fogo')
confere('no Silêncio, Preparar não deixa conjurar Bola de Fogo (verbal)', (it[0],'Silêncio' in (it[2] or '')), (False,True))
raiz(); poe('Maga',2,5); G("G.menu()"); escolhe('Preparar')
confere('fora do Silêncio, Preparar Bola de Fogo volta a valer', (item('Bola de Fogo') or [None])[0], True)
raiz()
volta()

# ---------------- Vínculo de Proteção ----------------
# o dano repassado vem da magia, não do protegido: o Santuário da Maga (protegida) não acaba quando o Clérigo sofre o dano do vínculo
poe('Maga',3,6)
conj('Clérigo','vinculo-protecao','Maga'); G("G.U[0].ef.santuario={fonte:G.U[1],cd:13}")
confere('a Maga (ao toque) fica ligada ao Clérigo', G("return !!G.U[0].ef.vinculo&&G.U[0].ef.vinculo.fonte===G.U[1]"), True)
Ga("await G.dano(G.U[0],10,'fogo',G.U[3])")
confere('fogo de 10 na Maga: ela sofre 5 (resistência) e o Clérigo os mesmos 5', (200-hp('Maga'),200-hp('Clérigo')), (5,5))
confere('o Santuário da Maga continua (quem feriu o Clérigo foi a magia, não ela)', 'santuario' in ef('Maga'), True)
volta()
# (livro) a magia acaba se quem conjurou cair a 0 PV: na mesma hora, sem a resistência sobrar para o golpe seguinte
conj('Clérigo','vinculo-protecao','Guerreiro'); G("G.U[1].hp=3;G.U[2].hp=G.U[2].hpMax=100")
Ga("await G.dano(G.U[2],10,'cortante',G.U[3])")
confere('o Clérigo cai com o dano repassado e o vínculo acaba na hora (o livro: acaba a 0 PV)', (hp('Clérigo'),'vinculo' in ef('Guerreiro')), (0,False))
Ga("await G.dano(G.U[2],10,'cortante',G.U[3])")
confere('o golpe seguinte no Guerreiro vem inteiro: 5 + 10', 100-hp('Guerreiro'), 15)
volta()
# (livro) vale enquanto estão a até 18 m: a 18 m continua, a 19,5 m acaba
conj('Clérigo','vinculo-protecao','Guerreiro'); ca0=G("return G.U[2].fi.ca")
poe('Clérigo',0,5); poe('Guerreiro',12,5)
confere('(livro) a exatamente 18 m o vínculo continua (+1 na CA)', ('vinculo' in ef('Guerreiro'),ca('Guerreiro')), (True,ca0+1))
poe('Guerreiro',13,5)
confere('(livro) a 19,5 m acaba', ('vinculo' in ef('Guerreiro'),ca('Guerreiro')), (False,ca0))
volta()
# a ação extra da Velocidade não desfaz o vínculo (desfazer gasta a ação do turno)
conj('Clérigo','vinculo-protecao','Guerreiro'); vez('Clérigo')
G("var g=G.U[1];g.acao=false;g.acaoExtra=true;G.menu()")
confere('com só a ação extra da Velocidade, Desfazer o vínculo fica apagado', (item('Desfazer o vínculo com Guerreiro') or [None])[0], False)
volta()

# ---------------- Lâmina Flamejante (5ª parte), mesmo caso da Velocidade ----------------
vez('Maga'); poe('Goblin A',4,5); G("var m=G.U[0];m.ef.laminaFogo={fonte:m,dano:'3d6'};m.acao=false;m.acaoExtra=true;G.menu()")
confere('a ação extra da Velocidade também não ataca com a Lâmina Flamejante (ataque mágico não é a ação Atacar)', (item('Atacar com a lâmina') or [None])[0], False)
G("var m=G.U[0];m.acao=true;m.acaoExtra=false;G.menu()")
confere('com a ação do turno, ataca', (item('Atacar com a lâmina') or [None])[0], True)
print('sem erros')
