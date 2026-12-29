# Etapa 17b, decisões de dezembro: drake na preparação, Um com as Sombras, Vesh com arco e Atirador Aguçado, armadura com espinhos e espinhos camuflados com um aviso só
exec(open('/tmp/vila/c_etapa9_base.py').read())
W=ev('innerWidth'); Hh=ev('innerHeight')
def foto(k): pg.screenshot(path='/tmp/vila/ui/e17g_%s_%dx%d.png'%(k,W,Hh))
def botao(rot): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){var s=b.querySelector('span');return s&&s.textContent.indexOf(%s)===0})[0];if(b&&!b.getAttribute('aria-disabled'))b.click();return !!b&&!b.getAttribute('aria-disabled')})()"%json.dumps(rot))
def det(rot): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){var s=b.querySelector('span');return s&&s.textContent.indexOf(%s)===0})[0];return b?b.querySelector('span').textContent:null})()"%json.dumps(rot))
def D(): return G("var d=G.companheiroDe(%s);return d?[d.name,d.x,d.z,%s.drakeUsado===true]:[null,0,0,!!%s.drakeUsado]"%((u_('Patrulheiro'),)*3))
confere('abre na preparação', [ev('__G.estado()')['prep'],det('Drake:')], [True,'Drake: não invocado'])
foto('prep')
ev("__G.reacoes('nunca')"); opcao('__nao'); botao('Drake:'); espera(300); confere('"ainda não foi invocado": nada muda', D(), [None,0,0,False])
opcao('frio'); botao('Drake:'); espera(400); d=D()
confere('já está ao lado: entra na área azul e conta o uso do dia', [d[0],d[3],det('Drake:')], ['Drake de Patrulheiro',True,'Drake: de frio'])
confere('ao lado do patrulheiro', G("var a=%s,d=G.companheiroDe(a);return Math.max(Math.abs(a.x-d.x),Math.abs(a.z-d.z))"%u_('Patrulheiro')), 1)
foto('drake')
nd=d[0]
# mudar de lugar na preparação, como o familiar
ev("__G.prepToca(null,null,%s)"%json.dumps(nd)); ev("__G.prepToca(1,7)"); confere('toque no drake e numa casa azul: ele muda', D()[1:3], [1,7])
# tirar o patrulheiro da batalha leva o drake e devolve o uso
ev("__G.prepToca(null,null,'Patrulheiro')"); botao('Tirar da batalha'); espera(200); confere('fora da batalha: sem drake, uso de volta', [D()[0],D()[3],G("return G.U.filter(function(o){return o.companheiroDe}).length")], [None,False,0])
botao('Pôr na batalha'); espera(200); opcao('frio'); botao('Drake:'); espera(400)
confere('e volta', [D()[3],det('Drake:')], [True,'Drake: de frio'])
confere('começar', botao('Começar a batalha'), True); ev('__G.rapido()'); ev('__G.auto(false)')
for _ in range(100):
    if ev('__G.estado()')['ativo']: break
    espera(100)
pronto(); ev("__G.reacoes('nunca')")
N=dict((n,i) for i,n in enumerate(G("return G.U.map(function(u){return u.name})")))
nd=[n for n in N if G("return !!%s.companheiroDe"%u_(n))][0]
confere('o drake age logo depois do dono', G("var O=G.ordem?G.ORDEM_S:null,a=%s,d=%s;return [d.companheiroDe===a,d.ini===a.ini]"%(u_('Patrulheiro'),u_(nd))), [True,True])
foto('batalha')

# ---------- Vesh: Atirador Aguçado (no lugar de Alerta) e arco curto
V=u_('Vesh')
confere('talento, iniciativa e armas', G("var v=%s;return [v.fi.talentos,v.fi.ini,v.fi.armas.map(function(a){return a.nome})]"%V), [['atirador'],4,['Rapieira','Arco Curto']])
casaDe={n:G("return [%s.x,%s.z]"%(u_(n),u_(n))) for n in N}
arco="%s.fi.armas[1]"%V
poe('Vesh',1,5); poe('Goblin C',20,5); G("G.checaVisao()")
confere('além do alcance normal (24 m) sem desvantagem', G("return G.vantagemDe(%s,%s,%s,true).neg.indexOf('longe')"%(V,u_('Goblin C'),arco)), -1)
vez('Vesh'); G("G.menu()"); confere('golpe pesado no menu', bool(item('Golpe pesado')), True)

# ---------- Furioso: Armadura com espinhos
F=u_('Furioso')
confere('veste a armadura: CA 14 + Destreza (até 2), ataque dos espinhos, barulhenta', G("var f=%s;return [f.fi.ca===14+Math.min(2,Math.floor((f.fi.atr.des-10)/2)),f.fi.espinhosB,f.fi.vestes.arm.nome,!!f.fi.vestes.arm.barulho]"%F), [True,1,'Armadura com espinhos',True])
G("G.trocaUnidade(%s,{cls:'barbaro',sub:'batalha',race:'anao',sr:'montanha',lvl:5,nome:'Furioso',itens:[{n:'Machado grande'}]})"%F); espera(300)
confere('sem vestir a armadura: sem o ataque dos espinhos', G("var f=%s;return [!!f.fi.espinhosB,!!f.fi.armadura]"%F), [False,False])
G("G.trocaUnidade(%s,{cls:'barbaro',sub:'batalha',race:'anao',sr:'montanha',lvl:5,nome:'Furioso'})"%F); espera(300)

# ---------- espinhos camuflados: um aviso basta
S,B=u_('Sombras'),u_('Goblin A')
def sabe(n): return G("var u=%s;return Object.keys(u.viuEsp||{}).length"%u_(n))
confere('ninguém sabe ainda', [sabe('Sombras'),sabe('Vesh')], [0,0])
poe('Vesh',7,4); vez('Vesh'); G("%s.mov=12;G.menu()"%V); d20(20); limpalog(); Ga("var g=%s,c=G.caminhosDe(g)['9,4'];await G.andar(g,c)"%V); pronto(); d20()
confere('o primeiro rola Percepção, percebe e para antes', [logtem('percebe os espinhos'),U('Vesh')['x']], [True,7])
poe('Sombras',7,6); vez('Sombras'); G("%s.mov=12;G.menu()"%S); limpalog(); h=hp('Sombras'); d20(1); Ga("var g=%s,c=G.caminhosDe(g)['8,6'];if(c)await G.andar(g,c)"%S); pronto(); d20()
confere('o outro herói já sabe: sem rolar Percepção, e entra sabendo', [logtem('espinhos camuflados'),U('Sombras')['x'],h>hp('Sombras')], [False,8,True])

# ---------- Um com as Sombras: o primeiro ataque sai com vantagem
def lance(rot,alvo=None):
    G("G.menu()"); r=ev("__G.escolhe(%s)"%json.dumps(rot)); espera(250)
    if alvo: tocaU(alvo)
    pronto(); return r
def nas_sombras():
    G("var u=%s;u.ef={};u.hp=u.hpMax=80;u.viuEsp={}"%S); vez('Sombras'); lance('Um com as Sombras'); inv=ef1('Sombras','invisivel'); fim('Sombras'); vez('Sombras'); G("G.menu()"); return inv
poe('Sombras',3,7); poe('Goblin A',8,8); poe('Goblin B',9,8); G("%s.hp=%s.hpMax=200;%s.hp=%s.hpMax=200"%(u_('Goblin A'),u_('Goblin A'),u_('Goblin B'),u_('Goblin B')))
a=nas_sombras(); confere('invisível no turno seguinte', [a,ef1('Sombras','invisivel')], [True,True])
d20([3,15],12); limpalog(); escolhe('Rajada Mística'); tocaU('Goblin A'); tocaU('Goblin A'); pronto(); d20()
L=ev('window.__LOG'); at=[l for l in L if 'Goblin A' in l and ('acerta' in l or 'erra' in l)]
confere('o primeiro raio sai com vantagem, o segundo não, e ela volta a ser vista', [ef1('Sombras','invisivel'),logtem('volta a ser vist'),len([l for l in L if 'vantagem' in l.lower() and 'desvantagem' not in l.lower() and ('acerta' in l or 'erra' in l)])], [False,True,1])
a=nas_sombras()
x=G("var u=%s,g=%s,arma=u.fi.armas[0];return G.vantagemDe(u,g,arma,true).v"%(S,u_('Goblin A'))); confere('invisível, a jogada de ataque tem vantagem', x, 1)
Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(S,u_('Goblin A'),S)); pronto()
confere('depois do ataque: visível e sem vantagem', [ef1('Sombras','invisivel'),G("var u=%s,g=%s;return G.vantagemDe(u,g,u.fi.armas[0],true).v"%(S,u_('Goblin A')))], [False,0])
a=nas_sombras(); lance('Esquivar'); confere('uma ação sem ataque acaba na hora', [a,ef1('Sombras','invisivel'),G("return %s.acao"%S)], [True,False,False])
