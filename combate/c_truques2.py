# Etapa 6 (2ª parte): lâminas, Golpe Certeiro, Proteção contra Lâminas, Produzir Chama, Pedra Encantada,
# Shillelagh, Orientação, Resistência e Rajada de Vento. Uma seção por magia.
exec(open('/tmp/vila/c_acao_base.py').read())
def ilyra(*ids): G("var u=G.U[2];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=u.fi.magias.concat(%s)"%json.dumps(list(ids)))
def conj(quem,id,alvo=None):
    a='G.U[%d]'%N[alvo] if alvo else 'null'
    Ga("await G.conjurar(G.U[%d],%s,%s,null,null)"%(N[quem],json.dumps(id),a))
def hp(n): return U(n)['hp']
def novo():
    """PV cheios (60) e sem efeitos para quem apanha, a cada seção"""
    G("[0,2,5,6].forEach(function(i){var u=G.U[i];u.fi=JSON.parse(JSON.stringify(u.fi));u.hp=u.hpMax=u.fi.pv=60;u.morto=false;u.ef={};u.conc=null;u.luzes=[];u.spr.visible=true})")
def logtem(txt): return ev("[].some.call(document.querySelectorAll('#reg li'),function(l){return l.textContent.indexOf(%s)>=0})"%json.dumps(txt))
so('Ilyra','Zarek','Goblin','Goblin B')
novo()
ilyra('lamina-trovejante','lamina-fogo','golpe-certeiro','protecao-laminas','produzir-chama','pedra-encantada','shillelagh','orientacao','resistencia','rajada-vento')
poe('Ilyra',4,7); poe('Zarek',3,9); poe('Goblin',5,7); poe('Goblin B',6,7)
# --- escala no 5º nível
confere('Lâmina Trovejante no 5º: +1d8 no acerto, 2d8 se andar', G("var m=G.mgDe(G.U[2],'lamina-trovejante');return [m.danoAcerto,m.danoMove]"), ['1d8','2d8'])
confere('Produzir Chama no 5º: 2d8', G("return G.mgDe(G.U[2],'produzir-chama').dano"), '2d8')
# --- Lâmina Trovejante: ataque com a arma; se o alvo andar, 2d8 trovejante
d20(18); h=hp('Goblin'); conj('Ilyra','lamina-trovejante','Goblin')
confere('acertou com o cajado e o trovão envolve o goblin', (hp('Goblin')<h, 'trovejante' in ef('Goblin')), (True, True))
confere('o dano do acerto tem a parte trovejante', logtem('Lâmina Trovejante'), True)
h=hp('Goblin'); vez('Goblin'); escolhe('Mover'); toca(5,9); pronto()
confere('ao andar o goblin sofre o trovão e o efeito acaba', (hp('Goblin')<h, 'trovejante' in ef('Goblin'), logtem('energia trovejante explode')), (True, False, True))
poe('Goblin',5,7)
novo()
# --- sem arma corpo a corpo ao alcance, as lâminas não aparecem
confere('Goblin B a 3 m: fora das lâminas', 'Goblin B' in G("return G.alvosValidos(G.U[2],{tipo:'magia',id:'lamina-fogo'}).map(function(o){return o.name})"), False)
# --- Lâmina de Fogo Esverdeado: o fogo salta para o vizinho do alvo
d20(18); h=hp('Goblin B'); conj('Ilyra','lamina-fogo','Goblin')
confere('o fogo salta para o Goblin B', (hp('Goblin B')<h, logtem('fogo esverdeado salta')), (True, True))
novo()
# --- Golpe Certeiro: vantagem no primeiro ataque contra o alvo, só no próximo turno
conj('Ilyra','golpe-certeiro','Goblin'); confere('concentração no Golpe Certeiro', U('Ilyra')['conc'], 'golpe-certeiro')
v=G("return G.vantagemDe(G.U[2],G.U[5],G.U[2].fi.armas[0],false).mo"); confere('no mesmo turno ainda não', 'Golpe Certeiro' in v, False)
G("G.U[2].turnoNum=(G.U[2].turnoNum||0)+1")
v=G("return G.vantagemDe(G.U[2],G.U[5],G.U[2].fi.armas[0],false).mo"); confere('no turno seguinte tem vantagem', 'Golpe Certeiro' in v, True)
v=G("return G.vantagemDe(G.U[2],G.U[6],G.U[2].fi.armas[0],false).mo"); confere('só contra o alvo escolhido', 'Golpe Certeiro' in v, False)
d20([18,3]); Ga("await G.atacar(G.U[2],G.U[5],G.U[2].fi.armas[0])"); confere('gasto no primeiro ataque', ('golpeCerteiro' in ef('Ilyra'), U('Ilyra')['conc']), (False, None))
novo()
# --- Proteção contra Lâminas: metade do dano físico de ataque com arma
conj('Ilyra','protecao-laminas'); confere('proteção', 'protecaoLaminas' in ef('Ilyra'), True)
import re
h=hp('Ilyra'); d20(19); Ga("await G.atacar(G.U[5],G.U[2],G.U[5].fi.armas[0])")
tot=[int(m.group(1)) for m in (re.search(r'acerta Ilyra .*: \S+ \S+ = (\d+)',l) for l in ev("[].map.call(document.querySelectorAll('#reg li'),function(l){return l.textContent})")) if m][-1]
confere('resistência ao dano da arma: metade, para baixo', h-hp('Ilyra'), tot//2)
novo()
# --- Produzir Chama: luz na mão; arremessar é um ataque mágico (9 m) e apaga a chama
conj('Ilyra','produzir-chama'); confere('chama na mão', G("return (G.U[2].luzes||[]).map(function(l){return l.tipo})"), ['chamaMao'])
confere('a chama ilumina a casa da Ilyra à noite', G("__G.luz('noite');return G.nivelLuz?G.nivelLuz(4,7):2"), 2)
G("__G.luz('dia')")
vez('Ilyra'); confere('Arremessar a chama no menu', item('Arremessar a chama')[:2], [True, '9 m · 2d8'])
d20(18); h=hp('Goblin B'); Ga("await G.arremessaChama(G.U[2],G.U[6])")
confere('acertou e a chama sumiu da mão', (hp('Goblin B')<h, G("return (G.U[2].luzes||[]).length")), (True, 0))
novo()
# --- Pedra Encantada: três pedras, cada uma um ataque mágico à distância
conj('Ilyra','pedra-encantada'); confere('três pedras', G("return G.U[2].pedras.n"), 3)
vez('Ilyra'); confere('Pedra Encantada no menu', item('Pedra Encantada')[0], True)
escolhe('Pedra Encantada'); d20(18); h=hp('Goblin B'); toca(6,7); pronto()
confere('uma pedra a menos e o goblin apanhou', (G("return G.U[2].pedras.n"), hp('Goblin B')<h), (2, True))
novo()
# --- Shillelagh: o cajado vira d8 e usa o melhor entre a Força e o atributo de conjuração
conj('Ilyra','shillelagh'); confere('shillelagh', 'shillelagh' in ef('Ilyra'), True)
a=G("var u=G.U[2],a=G.comShillelagh(u,u.fi.armas[0]),m=Math.max(__G.R5.mod(u.fi.atr[u.fi.conjurador.atr]),__G.R5.mod(u.fi.atr.for));return [a.dano,a.ataque===u.fi.prof+m,!!a.magica]")
confere('dado d8, ataque com o atributo melhor, mágico', (a[0][:3], a[1], a[2]), ('1d8', True, True))
confere('o machado do Zarek não muda', G("var u=G.U[0];u.ef.shillelagh={};var a=G.comShillelagh(u,u.fi.armas[0]);delete u.ef.shillelagh;return a===u.fi.armas[0]"), True)
novo()
# --- Orientação: +1d4 no próximo teste de atributo (concentração)
conj('Ilyra','orientacao','Zarek'); confere('Zarek com Orientação', 'orientacao' in ef('Zarek'), True)
G("G.rolaTeste(G.U[0])"); confere('somou 1d4 e acabou', ('orientacao' in ef('Zarek'), logtem('Orientação'), U('Ilyra')['conc']), (False, True, None))
novo()
# --- Resistência: +1d4 na próxima salvaguarda
conj('Ilyra','resistencia','Zarek'); confere('Zarek com Resistência', 'resistencia' in ef('Zarek'), True)
d20(10); Ga("await G.salvaguarda(G.U[0],'des',15)"); confere('somou 1d4 e acabou', ('resistencia' in ef('Zarek'), logtem('Resistência +')), (False, True))
novo()
# --- Rajada de Vento: Força ou é empurrado 1,5 m
poe('Goblin B',8,9); poe('Goblin',5,7); d20(1); conj('Ilyra','rajada-vento','Goblin')
confere('goblin empurrado 1,5 m para longe', (U('Goblin')['x'], U('Goblin')['z']), (6, 7))
poe('Goblin',5,7); d20(20); conj('Ilyra','rajada-vento','Goblin'); confere('passou na salvaguarda: fica', (U('Goblin')['x'], U('Goblin')['z']), (5, 7))
G("G.U[0].fi.tam='G'"); confere('criatura Grande fora da Rajada de Vento', 'Zarek' in G("var t0=G.U[0].team;G.U[0].team=G.U[5].team;var r=G.alvosValidos(G.U[2],{tipo:'magia',id:'rajada-vento'}).map(function(o){return o.name});G.U[0].team=t0;return r"), False)
G("G.U[0].fi.tam='M'")
print('fim')
