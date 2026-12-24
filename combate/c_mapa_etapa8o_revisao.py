# Revisão da 14ª parte (24/12/2026): Esquentar Metal e Sugestão. Cada bloco falhava no código anterior.
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3}
def hp(n): return U(n)['hp']
def novo(n,v=200): G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=%d;g.pvt=0;g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.interacao=true;g.largadas={};g.spr.visible=true;g.mov=20;G.orderBar()"%(N[n],v))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def opcao(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,G.U[%d],null,null)"%(N[quem],json.dumps(id),N[alvo])); pronto()
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def it(r): G('G.menu()'); espera(150); return item(r)
def volta():
    for n in N: novo(n)
    G("G.CHAO().length=0;G.U[0].slots={1:4,2:9,3:3,4:2};G.U[0].slotsMax={1:4,2:9,3:3,4:2}")
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(4,8),'Goblin A':(9,4),'Goblin B':(12,8)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); opcao(); faces()
ev("__G.rapido()")

# ================= Esquentar Metal =================
# o dano do círculo maior vale também para as repetições
volta(); vez('Maga'); opcao(1); d20(20); faces(1,1,1); conj('Maga','esquentar-metal','Goblin A',3)
confere('com espaço do 3º círculo: 3d8 ao conjurar', 200-hp('Goblin A'), 3)
vez('Maga'); confere('o item mostra 3d8', '3d8' in it('Esquentar de novo')[1], True)
d20(20); faces(2,2,2); ev("__G.escolhe('Esquentar de novo')"); pronto(); faces()
confere('a repetição também dá 3d8', 197-hp('Goblin A'), 6)
# conjurada a magia, o alcance não conta mais (Livro do Jogador, cap. 10, Alcance)
vez('Maga'); poe('Maga',0,0); poe('Goblin A',13,9)
confere('a mais de 18 m a ação bônus continua valendo', (G("return R5.distPes3(G.U[0],G.U[2],G.altura(G.U[0]),G.altura(G.U[2]))")>60, it('Esquentar de novo')[0]), (True,True))
# "and takes the damage from it": quem não sofre o dano não larga nem fica com desvantagem
volta(); vez('Maga'); G("G.U[2].fi.imune=['fogo']"); opcao(0); d20(1); conj('Maga','esquentar-metal','Goblin A')
confere('imune a fogo: sem dano, a cimitarra continua na mão e sem desvantagem', (hp('Goblin A'),G("return !!G.U[2].largadas.cimitarra"),ef('Goblin A')), (200,False,['metalQuente']))
G("delete G.U[2].fi.imune")
# a arma largada continua quente: de novo na mão, a ação bônus volta a queimar
volta(); vez('Maga'); opcao(0); d20(1); conj('Maga','esquentar-metal','Goblin A')
confere('falhou: a cimitarra está no chão', G("return G.CHAO().map(function(c){return c.arma.id})"), ['cimitarra'])
vez('Maga'); confere('no chão, não há o que esquentar', it('Esquentar de novo')[0], False)
G("G.pega(G.U[2],G.CHAO()[0])")
confere('pegou de volta: a ação bônus volta a valer', it('Esquentar de novo')[0], True)
# arma que se consome (azagaia): largar uma não deixa a outra quente
volta(); G("var g=G.U[2];g.fi=Object.assign({},g.fi,{armas:[{id:'azagaia',nome:'Azagaia',alcance:5,arremesso:[30,120],consome:1,qtd:3,ataque:4,dano:'1d6+2',tipo:'perfurante',anim:'corpo'}],vestes:null});g.qtd={azagaia:3}")
vez('Maga'); d20(1); conj('Maga','esquentar-metal','Goblin A'); vez('Maga')
confere('largou a azagaia quente; as outras duas não queimam', (G("return G.U[2].qtd.azagaia"),it('Esquentar de novo')[0]), (2,False))

# a desvantagem dura até o começo do próximo turno de quem conjurou, mesmo que ele morra antes (sem isso, ficava para sempre)
volta(); vez('Maga'); opcao(1); d20(20); conj('Maga','esquentar-metal','Goblin A')
confere('na armadura, fica queimado', 'queimado' in ef('Goblin A'), True)
G("var o=G.ordem();o.length=0;[0,2,1,3].forEach(function(i){o.push(G.U[i])});G.U[0].morto=true;G.U[0].hp=0"); vez('Goblin B'); ev("__G.escolhe('Encerrar turno')"); espera(400); pronto()
confere('com a Maga morta, a desvantagem acaba quando seria a vez dela', (ev("__G.estado().ativo"),'queimado' in ef('Goblin A')), ('Goblin A',False))
G("G.U[0].morto=false")

# ================= Sugestão =================
# "a creature you can see within range that can hear and understand you"
volta(); vez('Maga'); G("G.poeEf(G.U[3],'surdo',{})"); poe('Goblin B',6,8); opcao('durma'); d20(1); conj('Maga','sugestao','Goblin B')
confere('surdo não ouve: sem efeito', ('sugerido' in ef('Goblin B'),logtem('não ouve')), (False,True))
# Inteligência baixa não impede: só quem não entende o idioma (as feras) fica de fora, como no Comando
volta(); vez('Maga'); poe('Goblin B',6,8); G("G.U[3].fi=Object.assign({},G.U[3].fi,{atr:Object.assign({},G.U[3].fi.atr,{int:3})})"); opcao('durma'); d20(1); conj('Maga','sugestao','Goblin B')
confere('Inteligência 3 (como o Zumbi, que entende os idiomas que sabia em vida) pode ser alvo', 'sugerido' in ef('Goblin B'), True)
volta(); vez('Maga'); poe('Goblin B',6,8); G("G.U[3].fi=Object.assign({},G.U[3].fi,{fera:1})"); opcao('durma'); d20(1); conj('Maga','sugestao','Goblin B')
confere('fera não entende: sem efeito', 'sugerido' in ef('Goblin B'), False)
G("G.U[3].fi=Object.assign({},G.U[3].fi,{fera:0})")
# Ataque Aliado: quem não pode atacar também não vai atrás (IA)
volta(); vez('Maga'); poe('Goblin A',8,4); opcao('poupa'); d20(1); conj('Maga','sugestao','Goblin A')
vez('Goblin A'); Ga("await G.iaTurno(G.U[2])"); pronto()
confere('sob Ataque Aliado, o goblin da IA não persegue os heróis', (U('Goblin A')['x'],U('Goblin A')['z']), (8,4))
G("G.fimConc(G.U[0],null)"); vez('Goblin A'); Ga("await G.iaTurno(G.U[2])"); pronto()
confere('acabada a magia, ele volta a avançar', (U('Goblin A')['x'],U('Goblin A')['z'])!=(8,4), True)
volta()
