# Etapa 6 (1ª parte): os truques de dano. Uma seção por magia.
exec(open('/tmp/vila/c_acao_base.py').read())
def ilyra(*ids): G("var u=G.U[2];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=u.fi.magias.concat(%s)"%json.dumps(list(ids)))
def conj(quem,id,alvo=None,alvos=None):
    a='G.U[%d]'%N[alvo] if alvo else 'null'
    o='{alvos:[%s]}'%','.join('G.U[%d]'%N[x] for x in alvos) if alvos else 'null'
    Ga("await G.conjurar(G.U[%d],%s,%s,null,%s)"%(N[quem],json.dumps(id),a,o))
def hp(n): return U(n)['hp']
def novo():
    """PV cheios (60) e sem efeitos para quem apanha, a cada seção: o dano rolado não derruba ninguém no meio do cenário"""
    G("[0,5,6,8].forEach(function(i){var u=G.U[i];u.fi=JSON.parse(JSON.stringify(u.fi));u.hp=u.hpMax=u.fi.pv=60;u.morto=false;u.ef={};u.spr.visible=true})")
def logtem(txt): return ev("[].some.call(document.querySelectorAll('#reg li'),function(l){return l.textContent.indexOf(%s)>=0})"%json.dumps(txt))
so('Ilyra','Zarek','Goblin','Goblin B','Zumbi')
novo()
ilyra('rajada-mistica','badalar','zombaria','rajada-veneno','respingo-acido','toque-arrepiante','enregelar','lasca-mental','selvageria','estrondo','explosao-espadas','palavra-radiante','chicote-espinhos','infestacao','atracao-eletrica')
poe('Ilyra',4,7); poe('Zarek',3,7); poe('Goblin',8,7); poe('Goblin B',8,8); poe('Zumbi',12,7)
# --- Rajada Mística: 2 raios no 5º nível, um alvo por raio (pode repetir)
confere('Rajada Mística: 2 raios no 5º nível', G("return G.nAlvosMagia(G.U[2],G.R5?null:__G.R5.MAGIAS['rajada-mistica'])") if False else G("return G.nAlvosMagia(G.U[2],__G.R5.MAGIAS['rajada-mistica'])"), 2)
g0,b0=hp('Goblin'),hp('Goblin B'); d20(18,18); conj('Ilyra','rajada-mistica','Goblin',['Goblin','Goblin B'])
confere('um raio em cada goblin', (hp('Goblin')<g0, hp('Goblin B')<b0), (True, True))
vez('Ilyra'); escolhe('Rajada Mística'); toca(8,7); espera(100)
confere('primeiro raio escolhido, falta o segundo', ev("__G.estado().modo"), 'magia')
d20(18,18); g1=hp('Goblin'); toca(8,7); pronto()
confere('os dois raios no mesmo goblin', hp('Goblin')<g1, True)
novo()
# --- Badalar dos Mortos: 1d8 (2d8 no 5º); ferido, 2d12
d20(1); conj('Ilyra','badalar','Goblin'); confere('Badalar: sem ferimento, o dado normal', logtem('(ferido'), False)
G("G.U[5].hp=30"); d20(1); conj('Ilyra','badalar','Goblin'); confere('Badalar: dado do ferido', logtem('(ferido'), True)
novo()
# --- Zombaria Viciosa: desvantagem no próximo ataque do alvo, e só no próximo
d20(1); conj('Ilyra','zombaria','Goblin B'); confere('zombado', 'zombado' in ef('Goblin B'), True)
v=G("var r=G.vantagemDe(G.U[6],G.U[2],G.U[6].fi.armas[0],false);return [r.v,r.mo]"); confere('desvantagem do zombado', (v[0], 'Zombaria Viciosa' in v[1]), (-1, True))
poe('Goblin B',5,7); d20(10); Ga("await G.atacar(G.U[6],G.U[2],G.U[6].fi.armas[0])"); confere('passa depois do ataque', 'zombado' in ef('Goblin B'), False); poe('Goblin B',8,8)
novo()
# --- Rajada de Veneno: só até 3 m
confere('veneno: goblin a 6 m fora do alcance', G("return G.alvosValidos(G.U[2],{tipo:'magia',id:'rajada-veneno'}).map(function(o){return o.name})"), [])
poe('Goblin',5,8); d20(1); h=hp('Goblin'); conj('Ilyra','rajada-veneno','Goblin'); confere('veneno a 1,5 m', hp('Goblin')<h, True); poe('Goblin',8,7)
novo()
# --- Respingo Ácido: dois alvos a até 1,5 m um do outro, uma rolagem de dano
d20(1,1); g0,b0=hp('Goblin'),hp('Goblin B'); conj('Ilyra','respingo-acido','Goblin',['Goblin','Goblin B'])
confere('os dois sofrem o mesmo dano', (g0-hp('Goblin'))==(b0-hp('Goblin B'))>0, True)
vez('Ilyra'); escolhe('Respingo Ácido'); toca(8,7); toca(12,7); espera(100)
confere('zumbi longe do goblin não entra', ev("document.querySelector('#pede .pv').textContent"), 'Os alvos precisam estar a até 1,5 m um do outro.')
raiz()
novo()
# --- Toque Arrepiante: não recupera PV; morto-vivo com desvantagem contra quem conjurou
d20(18); conj('Ilyra','toque-arrepiante','Zumbi'); confere('sem cura e arrepiado', sorted(x for x in ef('Zumbi') if x in ('semCura','arrepiado')), ['arrepiado','semCura'])
h=hp('Zumbi'); G("G.cura(G.U[8],5,null)"); confere('não cura', hp('Zumbi'), h)
v=G("var r=G.vantagemDe(G.U[8],G.U[2],G.U[8].fi.armas[0],false);return r.mo"); confere('zumbi com desvantagem contra a Ilyra', 'Toque Arrepiante' in v, True)
novo()
# --- Enregelar: desvantagem no próximo ataque com arma (não com magia)
d20(1); conj('Ilyra','enregelar','Goblin'); confere('enregelado', 'enregelado' in ef('Goblin'), True)
v=G("var r=G.vantagemDe(G.U[5],G.U[0],G.U[5].fi.armas[0],false);return r.mo"); confere('ataque com arma com desvantagem', 'Enregelar' in v, True)
G("delete G.U[5].ef.enregelado")
novo()
# --- Lasca Mental: −1d4 na próxima salvaguarda
d20(1); conj('Ilyra','lasca-mental','Goblin B'); confere('lasca', 'lasca' in ef('Goblin B'), True)
d20(10); conj('Ilyra','badalar','Goblin B'); confere('a salvaguarda perdeu 1d4', logtem('Lasca Mental −'), True); confere('lasca usada', 'lasca' in ef('Goblin B'), False)
novo()
# --- Selvageria Primitiva: ataque mágico corpo a corpo
poe('Goblin',5,7); d20(18); h=hp('Goblin'); conj('Ilyra','selvageria','Goblin'); confere('selvageria acerta', hp('Goblin')<h, True)
novo()
novo()
# --- Estrondo e Explosão de Espadas: todos a 1,5 m (aliados também), menos quem conjura
d20(1,1); z0,g0,i0=hp('Zarek'),hp('Goblin'),hp('Ilyra'); conj('Ilyra','estrondo')
confere('Estrondo fere o goblin; o Zarek passa por Esculpir Magias (maga da Evocação) e a Ilyra fica de fora', (hp('Zarek')==z0, hp('Goblin')<g0, hp('Ilyra')==i0), (True, True, True))
d20(20,1); z0,g0=hp('Zarek'),hp('Goblin'); conj('Ilyra','explosao-espadas'); confere('Explosão: quem passa não sofre', (hp('Zarek')==z0, hp('Goblin')<g0), (True, True))
novo()
# --- Palavra Radiante: só inimigos escolhidos
d20(1); z0,g0=hp('Zarek'),hp('Goblin'); conj('Ilyra','palavra-radiante'); confere('Palavra Radiante: só o goblin', (hp('Zarek')==z0, hp('Goblin')<g0), (True, True))
novo()
novo()
# --- Chicote de Espinhos: 9 m de alcance, puxa 3 m
poe('Goblin',9,7); d20(18); conj('Ilyra','chicote-espinhos','Goblin'); confere('puxado 3 m', (U('Goblin')['x'],U('Goblin')['z']), (7,7))
novo()
# --- Infestação: 1,5 m numa direção do d4, sem ataque de oportunidade
poe('Goblin',8,10); d20(1); x0,z0=U('Goblin')['x'],U('Goblin')['z']; conj('Ilyra','infestacao','Goblin'); x1,z1=U('Goblin')['x'],U('Goblin')['z']
confere('infestação mexe no máximo 1,5 m', abs(x1-x0)+abs(z1-z0)<=1, True); confere('rolou o d4', logtem('Infestação (d4 = '), True)
novo()
# --- Atração Elétrica: puxa 3 m; só causa dano se terminar a 1,5 m
poe('Goblin',7,7); d20(1); h=hp('Goblin'); conj('Ilyra','atracao-eletrica','Goblin'); confere('puxado para o lado e atingido', (U('Goblin')['x'], hp('Goblin')<h), (5, True))
poe('Goblin',7,11); d20(1); h=hp('Goblin'); conj('Ilyra','atracao-eletrica','Goblin'); confere('não chegou a 1,5 m: sem dano', hp('Goblin'), h)
novo()
# --- truques antes do 5º nível: um dado
confere('1º nível: Rajada com 1 raio e Badalar 1d8/1d12', G("var u=G.U[2];var a=u.fi.nivel;u.fi.nivel=1;var r=[G.nAlvosMagia(u,__G.R5.MAGIAS['rajada-mistica']),G.mgDe(u,'badalar').dano,G.mgDe(u,'badalar').danoFerido];u.fi.nivel=a;return r"), [1,'1d8','1d12'])
tela('truques1')
