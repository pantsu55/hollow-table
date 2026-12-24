# Revisão da 9ª à 11ª partes (24/12/2026): Acalmar Emoções, Coroa da Loucura, Garra Terrena, Força Fantasmagórica. Cada bloco falhava no código anterior.
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Goblin C':5}
def hp(n): return U(n)['hp']
def novo(n,v=100): G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.hp=g.hpMax=%d;g.pvt=0;g.spr.visible=true;g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.mov=20;g.luzes=[];G.orderBar()"%(N[n],v))
def conj(quem,id,alvo=None,ponto=None):
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null')); pronto()
def opcao(*v): ev('window.__opcaoR=%s'%json.dumps(list(v)))
def volta():
    for n in N: novo(n)
    for n,(x,z) in {'Maga':(3,5),'Clérigo':(3,8),'Guerreiro':(2,2),'Goblin A':(9,4),'Goblin B':(10,4),'Goblin C':(12,8)}.items(): poe(n,x,z)
    G("G.magico().length=0;G.U[0].slots={1:4,2:9};G.U[1].slots={1:4,2:9};G.nuvens().length=0;G.luzChao.length=0;window.__LOG=[]")
def muro(x,h):
    """parede na coluna x (altura h em níveis) e a visão refeita"""
    G("for(var z=0;z<G.V.ROWS;z++)G.M[%d][z].h=%s;G.luzChao.push({tipo:'vela',x:0,z:0});G.ventoApaga(null,[[0,0]],true)"%(x,h))
ev("__G.rapido()")

# ================= Acalmar Emoções =================
# "witnesses any of its friends being harmed": quem está atrás de uma parede não viu
volta(); vez('Clérigo'); poe('Goblin A',7,4); poe('Goblin B',10,4); d20(2,2); conj('Clérigo','acalmar-emocoes',None,[9,4])
confere('os dois goblins ficam calmos', ('calmo' in ef('Goblin A'),'calmo' in ef('Goblin B')), (True,True))
muro(8,12)
confere('a parede tapa a visão entre eles', G("return G.linhaDeVisao(G.U[4],G.U[3])"), False)
Ga("await G.dano(G.U[3],3,'cortante',G.U[2])"); pronto()
confere('o ferido deixa de estar calmo; o que não viu continua', ('calmo' in ef('Goblin A'),'calmo' in ef('Goblin B')), (False,True))
muro(8,1)
Ga("await G.dano(G.U[3],3,'cortante',G.U[2])"); pronto()
confere('sem a parede, ele vê o amigo ferido e a calma acaba', 'calmo' in ef('Goblin B'), False)
# "provided that its duration has not expired in the meantime": o medo suspenso continua gastando a duração
volta(); poe('Guerreiro',8,5); G("G.poeEf(G.U[2],'amedrontado',{fonte:G.U[5],dur:{n:2,u:G.U[5],quando:'fim'}})")
vez('Clérigo'); d20(20,20); conj('Clérigo','acalmar-emocoes',None,[9,4])
confere('o medo do Guerreiro fica suspenso', ('calmo' in ef('Guerreiro'),'amedrontado' in ef('Guerreiro')), (True,False))
G("G.proxRodada();G.proxRodada();G.proxRodada()")
G("G.fimConc(G.U[1],'teste')")
confere('três rodadas depois, o medo de duas rodadas já acabou e não volta', 'amedrontado' in ef('Guerreiro'), False)
volta(); poe('Guerreiro',8,5); G("G.poeEf(G.U[2],'amedrontado',{fonte:G.U[5],dur:{n:30,u:G.U[5],quando:'fim'}})")
vez('Clérigo'); d20(20,20); conj('Clérigo','acalmar-emocoes',None,[9,4]); vez('Clérigo'); G("G.fimConc(G.U[1],'teste')")
confere('o medo comprido volta', 'amedrontado' in ef('Guerreiro'), True)

# ================= quem está escondido não aparece para quem conjura =================
volta(); poe('Goblin B',10,5); poe('Goblin A',8,5); G("G.U[4].ef.escondido={x:10,z:5}")
confere('Garra: só agarra "uma criatura que você possa ver"; o goblin escondido ao lado da mão não entra na lista', G("return G.garraAlvos({x:9,z:5,dono:G.U[0],preso:null}).map(function(o){return o.name})"), ['Goblin A'])
confere('Redemoinho: a casa do escondido aparece livre, como as outras (não entrega onde ele está)', '10,5' in G("return G.casasLugar(G.U[0],G.mgDe(G.U[0],'redemoinho-poeira'))"), True)
volta(); vez('Maga'); d20(2); conj('Maga','coroa-loucura','Goblin A'); G("G.U[4].ef.invisivel={};G.U[4].ef.escondido={x:10,z:4}"); opcao(0); h=hp('Goblin B'); d20(18); vez('Goblin A')
confere('Coroa: a Maga não escolhe quem está escondido dela', (hp('Goblin B'),'escondido' in ef('Goblin B')), (h,True))
opcao()

# ================= Força Fantasmagórica =================
# a Investigação é um teste de Inteligência: a Bruxaria em Inteligência e as outras vantagens e desvantagens valem
volta(); vez('Maga'); d20(2); opcao(1); conj('Maga','forca-fantasma','Goblin A')
G("G.U[3].ef.bruxaria={fonte:G.U[0],atr:'int'}"); ev("window.__LOG=[]"); d20([20,3])
Ga("await G.examinaIlusao(G.U[3])"); pronto()
confere('com a Bruxaria em Inteligência, dois dados e fica o pior: continua acreditando', ('fantasma' in ef('Goblin A'),any('Bruxaria' in l for l in ev('window.__LOG'))), (True,True))
G("delete G.U[3].ef.bruxaria"); vez('Goblin A')
confere('o menu mostra a chance do teste', '% de perceber' in item('Examinar a ilusão')[2], True)
opcao(); volta()
