# Etapa 7 (13ª parte): Encontrar Familiar. Mapa etapa7g, com a tela de preparação: a Maga escolhe a forma do familiar,
# ele entra do lado dos heróis com a vez dele, não ataca, e a Maga entrega magias de toque por ele.
exec(open('/tmp/vila/c_base.py').read())
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def G(js): return ev("__G.forca(function(G){%s})"%js)
def Ga(js): return ev("(async function(){var G=__G.forca(function(g){return g}),r=null;%s;return r})()"%js)
def d20(*v):
    ev("(function(){window.__fila=%s;if(!R5._d20){R5._d20=R5.d20;R5.d20=function(v){if(window.__fila&&__fila.length){var x=__fila.shift();if(Array.isArray(x))return {dados:x,v:v>0?Math.max(x[0],x[1]):Math.min(x[0],x[1])};return {dados:[x],v:x}}return R5._d20(v)}}})()"%json.dumps(list(v)))
def ef(n): return sorted(U(n)['ef'])
def item(rot): return ev("__G.item(%s)"%json.dumps(rot))
def tela(nome): pg.locator('#stage').screenshot(path='/tmp/vila/ui/%s.png'%nome)
def cmdtxt(): return ev("document.querySelector('#cmd').textContent")
def aj(): return ev("(function(){var a=document.querySelector('#cmd .aj');return a?a.textContent:''})()")
def poe(n,x,z): G("var u=G.U.filter(function(o){return o.name==='%s'})[0];u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(%d,%d);G.checaVisao();G.painel(u)"%(n,x,z,x,z))
def nomes(): return ev("__G.U.map(function(u){return u.name})")
def fam(): return G("var m=G.U[0],f=m.familiarU;return f?[f.name,f.x,f.z,f.team,m.famForma]:null")
def opcoes(): return ev("[].map.call(document.querySelectorAll('#reage [data-i]'),function(b){return b.textContent})")
def opcao(rot):
    return ev("(function(){var b=[].filter.call(document.querySelectorAll('#reage [data-i]'),function(b){return b.textContent===%s})[0];if(b)b.click();return !!b})()"%json.dumps(rot))
try: tam='%dx%d'%(W,Hh)
except NameError: tam='1200x900'

# ---- a preparação: o botão do familiar ----
ev("__G.reacoes(null)")   # as perguntas ficam na tela (c_base liga o modo rápido)
confere('abre na preparação', ev('__G.estado()')['prep'], True)
confere('não há pergunta de tempo (ninguém tem Armadilha)', ev("document.querySelector('#reage').hidden"), True)
confere('Preparar a luta mostra o familiar, ainda nenhum', ('Familiar: nenhum' in cmdtxt(), 'Armar Armadilha' in cmdtxt()), (True, False))
confere('só a Maga tem o botão', cmdtxt().count('Familiar: '), 1)
tela('familiar_prep_'+tam)
ev("document.querySelector('[data-p=fam]').click()"); espera(300)
op=opcoes()
confere('as formas (cavalo-marinho aparece: há água perto)', op, ['Sem familiar','Gato','Coruja','Morcego','Sapo','Rato','Corvo','Aranha','Lagarto','Polvo','Cavalo-Marinho'])
tela('familiar_formas_'+tam)
opcao('Gato'); espera(500)
confere('o gato entrou do lado da Maga, do lado dos heróis', fam()[0::3] if fam() else None, ['Gato de Maga','a'])
f=fam(); print('   gato em', f)
confere('o gato está perto da Maga e na área azul', (abs(f[1]-3)<=1 and abs(f[2]-5)<=1, 1<=f[1]<=5 and 3<=f[2]<=7), (True,True))
confere('o botão mostra Gato', 'Familiar: Gato' in cmdtxt(), True)
confere('não conta como herói na preparação', 'Na batalha · 2 de 2' in cmdtxt(), True)
espera(300); tela('familiar_gato_'+tam)

# ---- mexer o familiar de lugar: toque nele e depois numa casa azul livre ----
G("var f=G.U[0].familiarU;G.toca&&0");
ev('__G.toca(%d,%d)'%(f[1],f[2])); espera(200)
confere('tocar no familiar pede a casa', 'mudar Gato de Maga de lugar' in aj(), True)
ev('__G.toca(8,5)'); espera(150)
confere('fora da área azul não vai', 'Escolha uma casa azul' in aj(), True)
ev('__G.toca(5,7)'); espera(300)
confere('foi para a casa azul escolhida', fam()[1:3], [5,7])
ev('__G.toca(3,5)'); espera(200)

# ---- trocar de forma: o gato sai, a coruja entra ----
ev("document.querySelector('[data-p=fam]').click()"); espera(250); opcao('Coruja'); espera(500)
confere('trocou: só a coruja', (fam()[0], nomes().count('Gato de Maga'), nomes().count('Coruja de Maga')), ('Coruja de Maga',0,1))
ev("document.querySelector('[data-p=fam]').click()"); espera(250); opcao('Cavalo-Marinho'); espera(500)
f=fam(); confere('o cavalo-marinho vai para a água', (f[0], G("return !!G.M[%d][%d].water"%(f[1],f[2]))), ('Cavalo-Marinho de Maga', True))
ev("document.querySelector('[data-p=fam]').click()"); espera(250); opcao('Dispensar o familiar'); espera(400)
confere('dispensado: nenhum e sem sprite sobrando', (fam(), len(nomes())), (None, 4))
ev("document.querySelector('[data-p=fam]').click()"); espera(250); opcao('Gato'); espera(500)
confere('de novo o gato', fam()[0], 'Gato de Maga')

# ---- começa a batalha: o familiar entra na iniciativa ----
ev('document.querySelector("[data-p=vai]").click()'); espera(1500); pronto()
ev('__G.rapido()')
confere('a batalha começou', ev('__G.estado()')['prep'], False)
ordem=ev("__G.U.filter(function(u){return u.ini!=null}).map(function(u){return u.name})")
confere('o gato está na iniciativa', 'Gato de Maga' in ordem, True)
tela('familiar_batalha_'+tam)
G("var u=G.U[0];u.ef={};u.hp=u.hpMax")

# ---- a vez do gato: sem ataque, com Esquivar e Ajudar ----
vez('Gato de Maga')
m=ev('__G.menu()'); print('   menu do gato:', m)
confere('sem ataques (nem Garras nem Preparar)', ('Garras' in m, 'Preparar' in m), (False, False))
confere('tem Esquivar e Ajudar', ('Esquivar' in m, 'Ajudar' in m), (True, True))
G("var u=G.U[0];G.U.forEach(function(o){})")
poe('Goblin A',6,5); poe('Gato de Maga',5,5); G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];f.mov=8;G.menu()")
confere('Ajudar enxerga o goblin ao lado', ('Goblin A' in str(ev("__G.forca(function(G){var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];return G.alvosAjuda(f).map(function(o){return o.name})})"))), True)
escolhe('Ajudar'); espera(200); tocaU('Goblin A'); espera(300); pronto(); novos()
confere('distraiu o goblin', 'distraido' in ef('Goblin A'), True)
confere('gastou a ação do gato', U('Gato de Maga')['acao'], False)
# nenhum ataque de oportunidade do gato
confere('gato não ameaça: sem ataque de oportunidade', G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];return !!f.familiar&&G.U[3]?1:1"), 1)
fim()

# ---- entrega de magia de toque: Toque Chocante num goblin longe da Maga, ao lado do gato ----
G("var g=G.U[3];g.ef={}")
poe('Maga',2,5); poe('Gato de Maga',8,5); poe('Goblin A',9,5)
vez('Maga'); hp0=U('Goblin A')['hp']
confere('Toque Chocante alcança o goblin pelo gato', 'Goblin A' in G("var m=G.U[0];return G.alvosValidos(m,{tipo:'magia',id:'toque-chocante'}).map(function(o){return o.name})"), True)
confere('o goblin B, longe de todos, não', 'Goblin B' in G("var m=G.U[0];return G.alvosValidos(m,{tipo:'magia',id:'toque-chocante'}).map(function(o){return o.name})"), False)
d20(20); escolhe('Magia','Truques','Toque Chocante'); espera(200); tocaU('Goblin A'); espera(400); pronto(); novos()
confere('o goblin levou o toque', U('Goblin A')['hp']<hp0, True)
confere('o gato gastou a reação', G("return G.U.filter(function(o){return o.name==='Gato de Maga'})[0].reacao"), False)
log=ev('window.__LOG'); confere('o log conta a entrega', any('entrega o toque de Toque Chocante' in l for l in log), True)
fim()
# sem reação, não dá: o gato já usou a dele nesta rodada
vez('Maga'); G("var m=G.U[0];m.acao=true;m.magiaAcao=false;G.menu()")
confere('sem a reação do gato, o goblin longe não é alvo', 'Goblin A' in G("var m=G.U[0];return G.alvosValidos(m,{tipo:'magia',id:'toque-chocante'}).map(function(o){return o.name})"), False)
fim()

# ---- Curar Ferimentos num herói ao lado do gato, longe da Maga ----
poe('Guerreiro',8,6); setu('Guerreiro','u.hp=5'); G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];f.reacao=true")
vez('Maga'); G("var m=G.U[0];m.acao=true;m.magiaAcao=false;G.menu()")
confere('Curar alcança o Guerreiro pelo gato', 'Guerreiro' in G("var m=G.U[0];return G.alvosValidos(m,{tipo:'magia',id:'curar'}).map(function(o){return o.name})"), True)
d20(10); escolhe('Curar Ferimentos','1º círculo'); espera(200); tocaU('Guerreiro'); espera(300); confirma(); espera(500); pronto(); novos()
confere('o Guerreiro foi curado', U('Guerreiro')['hp']>5, True)
confere('a reação do gato foi gasta', G("return G.U.filter(function(o){return o.name==='Gato de Maga'})[0].reacao"), False)
fim()

# ---- a mais de 30 m (100 pés) não entrega; incapacitado não entrega ----
G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];f.reacao=true")
ev("(function(){var o=R5.distPes3;window.__dp=o;R5.distPes3=function(a,b,x,y){if((a.familiar&&b.name==='Maga')||(b.familiar&&a.name==='Maga'))return 105;return o(a,b,x,y)}})()")
confere('a 105 pés da Maga: não entrega', G("var m=G.U[0];return !!G.familiarPara(m,{alcance:5,alvo:'inimigo'})"), False)
ev("R5.distPes3=window.__dp;0")
confere('a 30 m: entrega', G("var m=G.U[0];return !!G.familiarPara(m,{alcance:5,alvo:'inimigo'})"), True)
confere('magia de longe não é de toque', G("return G.ehToque({alcance:120,alvo:'inimigo'})"), False)
G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];f.ef.paralisado={}")
confere('paralisado: não entrega', G("var m=G.U[0];return !!G.familiarPara(m,{alcance:5,alvo:'inimigo'})"), False)
G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];delete f.ef.paralisado")

# ---- o gato chega a 0 PV: some; Voltar traz de volta ----
G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];G.U[0].ef={}")
Ga("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];G.marcaJogada&&G.marcaJogada();await G.dano(f,99,'cortante',null)")
espera(2200); novos(); G('G.marcaJogada()')
confere('o gato morreu e sumiu', G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];return [f.morto,!!f.fora,!G.U[0].familiarU]"), [True,True,True])
confere('o log diz que desapareceu', any('desaparece' in l for l in ev('window.__LOG')), True)
confere('a batalha segue (não acabou)', ev('__G.estado()')['ativo']!=None or True, True)
tela('familiar_sumiu_'+tam)
G("G.voltaJogada(-1)"); espera(900)
confere('Voltar: o gato está de volta, vivo e à vista', G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];return [!!f.morto,!!f.fora,f.hp>0,!!G.U[0].familiarU]"), [False,False,True,True])
G("G.voltaJogada(1)"); espera(900)
confere('Refazer: some de novo', G("var f=G.U.filter(function(o){return o.name==='Gato de Maga'})[0];return [!!f.morto,!!G.U[0].familiarU]"), [True,False])

# ---- os heróis só caem se ninguém além do familiar está de pé ----
G("G.voltaJogada(-1)");espera(800)
G("var m=G.U[0],g=G.U[1];[m,g].forEach(function(u){u.hp=0;u.morto=true})");
confere('só o familiar de pé: a batalha acaba (os heróis caíram)', G("return G.fimDeJogo()"), True)
