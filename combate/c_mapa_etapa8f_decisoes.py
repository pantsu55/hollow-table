# Decisões do Gabriel de 26/12/2026: Vínculo de Proteção repassa dano sem tipo; Crescer Espinhos é camuflado (Percepção)
exec(open('/tmp/vila/c_mapa_etapa8f.py').read().split('# ---------------- Sopro do Dragão')[0])

# ---------------- Vínculo: o dano repassado não tem tipo ----------------
conj('Clérigo','vinculo-protecao','Guerreiro')
G("G.U[1].fi.resist=['cortante'];G.U[1].fi.vuln=['fogo'];G.U[2].hp=G.U[2].hpMax=G.U[1].hp=G.U[1].hpMax=100")
Ga("await G.dano(G.U[2],10,'cortante',G.U[3])")
confere('o Clérigo resiste a cortante, mas sofre os mesmos 5 do Guerreiro', (100-hp('Guerreiro'),100-hp('Clérigo')), (5,5))
G("G.U[2].hp=G.U[1].hp=100")
Ga("await G.dano(G.U[2],10,'fogo',G.U[3])")
confere('o Clérigo é vulnerável a fogo, mas sofre os mesmos 5', (100-hp('Guerreiro'),100-hp('Clérigo')), (5,5))
G("G.U[1].hp=100"); Ga("await G.dano(G.U[1],10,'cortante',G.U[3])")
confere('no dano direto a resistência dele continua valendo', 100-hp('Clérigo'), 5)
G("G.U[1].fi.resist=[];G.U[1].fi.vuln=[];G.U[1].hp=G.U[1].hpMax=200;G.U[2].hp=G.U[2].hpMax=200")
volta()

# ---------------- Crescer Espinhos: camuflagem ----------------
def viu(n): return G("var a=G.magico().filter(function(a){return a.tipo==='espinhos'})[0],v=G.U[%d].viuEsp;return v&&v[a.eid]!==undefined?v[a.eid]:null"%N[n])
def fogo(n,casa='8,2'): return G("G.U[%d].mov=12;var c=G.caminhosDe(G.U[%d])['%s'];return c?c.fogo:null"%(N[n],N[n],casa))
def prepara():
    G("G.U[3].viuEsp={}"); novo('Goblin A'); poe('Goblin A',8,0); vez('Goblin A')
    G("var u=G.U[3];u.mov=12;G.U.forEach(function(o){o.reacao=false});window.__LOG=[]")
poe('Goblin A',8,0); G("G.U[3].ef.cego={}")
conj('Maga','crescer-espinhos',None,[8,5]); G("delete G.U[3].ef.cego")
confere('quem conjurou, o lado dela e quem via a área sabem dos espinhos; o goblin cego na hora não', (viu('Maga'),viu('Clérigo'),viu('Guerreiro'),viu('Goblin B'),viu('Goblin A')), (1,1,1,1,None))
poe('Goblin B',8,0); confere('o caminho de quem sabe conta os espinhos (dá a volta se puder)', fogo('Goblin B')>0, True)
poe('Goblin B',10,7)
prepara(); confere('o de quem não sabe não conta', fogo('Goblin A'), 0)
d20(1); faces(1,4,4,4)
Ga("var u=G.U[3];await G.andar(u,G.caminhosDe(u)['8,2'])"); semfaces()
# "When a creature moves into or within the area, it takes 2d4 piercing damage for every 5 feet it travels": andar é escolha de quem anda, então quem se fere sem saber para ali e decide de novo
confere('falhou na Percepção: pisa na primeira casa, leva 2d4, passa a saber e para', ((G("return [G.U[3].x,G.U[3].z]")),200-hp('Goblin A'),viu('Goblin A'),logtem('não percebe os espinhos')), ([8,1],5,1,True))
confere('e a casa cobra o terreno difícil que ele não conhecia (3 m)', G("return G.U[3].mov"), 10)
prepara(); d20(20)
Ga("var u=G.U[3];await G.andar(u,G.caminhosDe(u)['8,2'])")
confere('passou na Percepção: para antes de pisar, sem dano e com o deslocamento que sobrou', ((G("return [G.U[3].x,G.U[3].z]")),hp('Goblin A'),viu('Goblin A'),G("return G.U[3].mov>=12"),logtem('percebe os espinhos camuflados e para')), ([8,0],200,1,True,True))
confere('e o caminho dele passa a contar os espinhos', fogo('Goblin A')>0, True)
G("window.__LOG=[]"); d20(1); faces(1,1); Ga("var u=G.U[3];await G.andar(u,G.caminhosDe(u)['8,1'])"); semfaces()
confere('não testa de novo: pisa sabendo e sofre só os 2d4 (nada de fogo)', (logtem('notar'),logtem('não percebe'),200-hp('Goblin A')), (False,False,2))
# o livro: "Any creature that can't see the area at the time the spell is cast": quem está no escuro também não viu; e "moves into" vale para quem é empurrado, que então passa a saber
G("G.fimConc(G.U[0],'solta');G.U.forEach(function(u){u.viuEsp={}});G.trocaLuzBat('noite')"); poe('Goblin A',8,0)
G("window.__se=[G.U[3].fi.sentidos,G.U[3].fi.escuro];G.U[3].fi.sentidos={};G.U[3].fi.escuro=0"); escuro=G("return G.luzPara(G.U[3],8,3)"); conj('Maga','crescer-espinhos',None,[8,5])
confere('no escuro, sem visão no escuro: não viu a magia', (escuro,viu('Goblin A')), (0,None)); G("G.U[3].fi.sentidos=window.__se[0];G.U[3].fi.escuro=window.__se[1];G.trocaLuzBat('dia')")
prepara(); poe('Goblin A',8,1); faces(1,1); G("G.U[3].hp=200"); Ga("await G.moveForcado(G.U[3],8,2,'empurrão')"); semfaces(); confere('empurrado para dentro: 2d4, sem teste, e passa a saber', (200-hp('Goblin A'),logtem('notar'),viu('Goblin A')), (2,False,1))
G("G.fimConc(G.U[0],'solta')")
# Lufada de Vento na diagonal: também três faixas (a do meio e uma de cada lado), só para a frente
cs=G("return G.B5.area({forma:'linha',tam:60,larg:15,de:'si'},{x:2,z:2},{x:6,z:6},14,14)"); confere('na diagonal, três faixas para a frente', (sorted(set(x-z for x,z in cs)),all(x+z>4 for x,z in cs),[3,3] in cs,[2,2] in cs), ([-1,0,1],True,True,False))

# ---------------- o desenho só aparece para quem é do grupo, ou depois de alguém descobrir ou se ferir ----------------
def desenho(): espera(200); return G("return G.magico().filter(function(a){return a.tipo==='espinhos'}).map(function(a){return a.mesh.visible}).filter(function(v,i,l){return l.indexOf(v)===i})")
def inimiga(cega=True):
    """a Maga conjura do lado dos goblins; cegos na hora, os heróis não veem a área"""
    volta(); G("G.U.forEach(function(u){u.viuEsp={}});G.U[0].team=G.U[3].team")
    if cega: G("[1,2].forEach(function(i){G.U[i].ef.cego={}})")
    conj('Maga','crescer-espinhos',None,[8,5]); G("[1,2].forEach(function(i){delete G.U[i].ef.cego})")
def fim(): G("G.fimConc(G.U[0],'solta');G.U[0].team='a'")
volta(); G("G.U.forEach(function(u){u.viuEsp={}})")
conj('Maga','crescer-espinhos',None,[8,5])
confere('conjurados pelo grupo: o desenho aparece', desenho(), [True])
G("G.fimConc(G.U[0],'solta')")
inimiga()
confere('do inimigo, sem ninguém do grupo ter visto: não aparece ', desenho(), [False])
poe('Clérigo',8,0); vez('Clérigo'); G("G.U[1].mov=12;G.U.forEach(function(o){o.reacao=false})"); d20(20)
Ga("var u=G.U[1];await G.andar(u,G.caminhosDe(u)['8,2'])")
confere('um herói passa na Percepção: aparece', desenho(), [True])
fim()
inimiga()
poe('Zumbi',8,0); faces(2,2); Ga("await G.moveForcado(G.U[6],8,1,null)"); semfaces()
confere('alguém do lado do conjurador cai neles: aparece', desenho(), [True])
fim()
inimiga(False)
confere('do inimigo, à vista do grupo (quem viu a magia sabe, como no livro): aparece', desenho(), [True])
fim()
# ---------------- escondidos, nada mais os entrega ----------------
def custoAte(n,casa): return G("G.U[%d].mov=12;var c=G.caminhosDe(G.U[%d])['%s'];return c?c.custo:null"%(N[n],N[n],casa))
def dicaEm(x,z):
    """o texto que aparece ao passar o mouse na casa"""
    q=ev("""__G.forca(function(G){var V=G.V,v=new THREE.Vector3(V.WX(%d)+.5,G.H(%d,%d)*V.LV+.05,V.WZ(%d)+.5).project(V.cam),r=V.renderer.domElement.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]})"""%(x,x,z,z))
    pg.mouse.move(5,5); espera(120); pg.mouse.move(q[0],q[1]); espera(300); return ev("document.querySelector('#th').textContent")
MGD="{alcance:120,apoio:'dissipar'}"
inimiga(); poe('Clérigo',8,0); vez('Clérigo')
confere('o alcance do movimento de quem não sabe não muda (o preço de 3 m por casa entregaria os espinhos)', custoAte('Clérigo','8,2'), 2)
confere('o texto da casa não fala deles', (G("return [G.magicoTxt(7,4),G.info(7,4).soEspinhos]"),dicaEm(7,4)), (['',True],'altura 0 m'))
confere('Dissipar Magia não os oferece a quem não os conhece', G("return G.casasMagicas(G.U[1],%s).length"%MGD), 0)
G("G.U[1].viuEsp={};var a=G.magico().filter(function(a){return a.tipo==='espinhos'})[0];G.U[1].viuEsp[a.eid]=1")
confere('quem sabe: o caminho custa 3 m por casa, a casa diz o que há e Dissipar Magia alcança', (custoAte('Clérigo','8,2'),dicaEm(7,4),G("return G.casasMagicas(G.U[1],%s).length>20"%MGD)), (4,'altura 0 m · terreno difícil · espinhos (Crescer Espinhos)',True))
fim()
# "Any creature that can't see the area at the time the spell is cast": quem está desacordado não viu
volta(); G("G.U.forEach(function(u){u.viuEsp={}});G.poeEf(G.U[4],'dormindo',{fonte:G.U[0]})"); conj('Maga','crescer-espinhos',None,[8,5]); G("G.tiraEf(G.U[4],'dormindo')")
confere('desacordado na hora: não viu; o outro goblin, acordado, viu', (viu('Goblin B'),viu('Goblin A')), (None,1)); G("G.fimConc(G.U[0],'solta')")
# o nome de cada magia no chão: antes, toda magia sem nome próprio aparecia como "mão mágica"
volta(); conj('Clérigo','silencio',None,[8,5]); confere('Silêncio no texto da casa', G("return G.magicoTxt(8,5)"), ' · Silêncio'); G("G.fimConc(G.U[1],'solta')")
# o monstro que nota os espinhos (ou pisa neles) refaz o caminho no mesmo turno, em vez de ficar parado na beira
def monstro(d,*f):
    volta(); G("G.U.forEach(function(u){u.viuEsp={}});G.U[3].ef.cego={}"); conj('Maga','crescer-espinhos',None,[8,5]); G("delete G.U[3].ef.cego")
    poe('Goblin A',9,0); vez('Goblin A'); G("var u=G.U[3];u.mov=6;u.acao=true;G.U.forEach(function(o){o.reacao=false});window.__LOG=[]"); d20(d); faces(*f); Ga("await G.iaTurno(G.U[3])"); pronto(); d20(); semfaces()
    r=G("return [G.U[3].x,G.U[3].z,G.U[3].mov]"); G("G.fimConc(G.U[0],'solta')"); return r
a=monstro(20); confere('notou: segue por outro lado', (logtem('percebe os espinhos'),a[:2]!=[9,0],a[2]<6), (True,True,True))
