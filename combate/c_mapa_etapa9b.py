# Mapa de teste da etapa 9 (2ª parte): Lentidão, Medo e Padrão Hipnótico
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin A':2,'Goblin B':3,'Goblin C':4}
def hp(n): return U(n)['hp']
def reset(n,v=None):
    G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=%s;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.interacao=true;g.largadas={};g.spr.visible=true;g.mov=60;G.orderBar()"%(N[n],v or "g.fi.pv"))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+(r.mod||0)}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def opcao(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def slots(): G("G.U[0].slots={1:4,2:9,3:4,4:2};G.U[0].slotsMax={1:4,2:9,3:4,4:2}")
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def volta():
    for n in ('Maga','Guerreiro'): reset(n)
    for n in ('Goblin A','Goblin B','Goblin C'): reset(n,200)
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(1,1),'Goblin A':(6,5),'Goblin B':(7,5),'Goblin C':(10,8)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); ev("window.__opcaoR=[]"); semfaces(); slots()
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('as magias da etapa estão na ficha da Maga', G("return G.U[0].fi.magias"), ['lentidao','medo','padrao-hipnotico'])
CD=G("return G.cjDe?G.cjDe(G.U[0],'lentidao').cd:null")

# ---------------- Lentidão ----------------
vez('Maga')
ca0=G("return G.ca(G.U[2])"); d0=G("return G.deslocPes(G.U[2])")
d20(1,1,20)
Ga("await G.conjurar(G.U[0],'lentidao',G.U[2],null,{alvos:[G.U[2],G.U[3],G.U[4]]})")
confere('Lentidão: A e B falharam, C passou', (ef('Goblin A').count('lentidao'),ef('Goblin B').count('lentidao'),ef('Goblin C').count('lentidao')), (1,1,0))
confere('concentração e espaço de 3º círculo', G("return [G.U[0].conc.efeito,G.U[0].slots[3]]"), ['lentidao',3])
confere('CA −2 e deslocamento pela metade', G("return [G.ca(G.U[2]),G.deslocPes(G.U[2])]"), [ca0-2,d0//2])
confere('sem reações', G("return [G.reacaoLivre(G.U[2]),G.reacaoLivre(G.U[4])]"), [False,True])
# −2 na salvaguarda de Destreza: compara a mensagem do dado
ev("window.__LOG=[]"); d20(10); G("var o=G.U[2];window.__r=null");
Ga("window.__sv=await G.salvaguarda(G.U[2],'des',100,'teste')")
confere('a salvaguarda de Destreza mostra Lentidão −2', logtem('Lentidão −2'), True)
# ação OU ação bônus: usar a ação gasta a ação bônus também (vale no turno do afetado)
vez('Goblin B'); G("G.U[3].acao=true;G.U[3].bonus=true;G.U[3].ef.lentidao=G.U[3].ef.lentidao")
ev("window.__LOG=[]"); escolhe('Esquivar'); pronto()
confere('lento: depois de uma ação, a ação bônus some também', (U('Goblin B')['acao'],U('Goblin B')['bonus']), (False,False))
# fim de turno: repete a salvaguarda; passou, acaba para ele
vez('Maga'); G("G.U[3].ef.lentidao&&(G.U[3].ef.lentidao.salva.cd=1)")
confere('o efeito tem a salvaguarda de Sabedoria no fim do turno', G("return G.U[2].ef.lentidao.salva.atr+G.U[2].ef.lentidao.salva.quando"), 'sabfim')
G("G.fimConc(G.U[0],'t')"); confere('acabando a concentração, a Lentidão sai de todos', (ef('Goblin A').count('lentidao'),ef('Goblin B').count('lentidao')), (0,0))
confere('CA e deslocamento voltam ao normal', G("return [G.ca(G.U[2]),G.deslocPes(G.U[2])]"), [ca0,d0])

# ---------------- Medo ----------------
volta(); vez('Maga'); poe('Goblin A',5,5); poe('Goblin B',6,5)
G("G.U[2].luzes=[{tipo:'tocha'}]")
d20(1,20)
conj('Maga','medo',None,[9,5])
confere('Medo: A falhou, B passou', (ef('Goblin A').count('amedrontado'),ef('Goblin B').count('amedrontado')), (1,0))
confere('concentração em Medo e espaço de 3º círculo', G("return [G.U[0].conc.efeito,G.U[0].slots[3]]"), ['amedrontado',3])
confere('A largou a tocha no chão', (G("return (G.U[2].luzes||[]).filter(function(l){return l.tipo==='tocha'}).length"),logtem('larga')), (0,True))
# no turno dele, A foge de quem conjurou (Disparada)
d0=G("return Math.abs(G.U[2].x-G.U[0].x)+Math.abs(G.U[2].z-G.U[0].z)")
vez('Goblin A')
d1=G("return Math.abs(G.U[2].x-G.U[0].x)+Math.abs(G.U[2].z-G.U[0].z)")
confere('no turno dele, A fugiu de quem conjurou', d1>d0, True)
confere('a fuga gastou a ação', U('Goblin A')['acao'], False)
G("G.fimConc(G.U[0],'t')"); confere('acabando a concentração, o medo passa', ef('Goblin A').count('amedrontado'), 0)
# quem está fora do cone não é atingido
volta(); vez('Maga'); poe('Goblin A',3,9); poe('Goblin B',12,0); d20(1); conj('Maga','medo',None,[9,5])
confere('fora do cone: ninguém fica com medo e a concentração não começa', (ef('Goblin A').count('amedrontado'),G("return G.U[0].conc")), (0,None))

# ---------------- Padrão Hipnótico ----------------
volta(); vez('Maga'); poe('Goblin A',8,4); poe('Goblin B',9,5); poe('Goblin C',13,9)
d20(1,20,20); conj('Maga','padrao-hipnotico',None,[8,5])
confere('Padrão: A falhou; B e C passaram ou estão fora', (ef('Goblin A'),ef('Goblin B').count('enfeiticado')), (['enfeiticado','incapacitado'],0))
confere('concentração e espaço', G("return [G.U[0].conc.efeito,G.U[0].slots[3]]"), ['incapacitado',3])
confere('A não anda (deslocamento 0)', G("return G.deslocPes(G.U[2])"), 0)
# sacudir
poe('Guerreiro',7,4); vez('Guerreiro')
confere('o item Sacudir aparece para quem está ao lado', G("G.menu();return 1") and item('Sacudir')[0], True)
escolhe('Sacudir'); pronto()
confere('sacudir acorda A', ef('Goblin A').count('enfeiticado')+ef('Goblin A').count('incapacitado'), 0)
# dano acorda
volta(); vez('Maga'); poe('Goblin A',8,4); poe('Goblin B',9,5); poe('Goblin C',13,9)
d20(1,1,20); conj('Maga','padrao-hipnotico',None,[8,5])
confere('A e B hipnotizados', (ef('Goblin A').count('incapacitado'),ef('Goblin B').count('incapacitado')), (1,1))
Ga("await G.dano(G.U[2],3,'cortante',G.U[1])")
confere('dano acorda só quem apanhou', (ef('Goblin A').count('incapacitado'),ef('Goblin B').count('incapacitado')), (0,1))
G("G.fimConc(G.U[0],'t')"); confere('acabando a concentração, B acorda (as duas condições saem)', ef('Goblin B').count('incapacitado')+ef('Goblin B').count('enfeiticado'), 0)
# imune a encantamento
volta(); vez('Maga'); poe('Goblin A',8,4); G("G.U[2].fi.imuneCond=['enfeiticado']"); d20(1); conj('Maga','padrao-hipnotico',None,[8,5])
confere('imune a enfeitiçado: não é afetado', ef('Goblin A').count('incapacitado'), 0)
G("G.U[2].fi.imuneCond=[]")
print('FIM')
