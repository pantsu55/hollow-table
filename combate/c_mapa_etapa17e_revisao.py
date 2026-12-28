# Revisão da 3ª parte dos talentos (28/12/2026), pelo texto dos livros de 2014. Cada bloco cita a frase que confere
exec(open('/tmp/vila/c_etapa9_base.py').read())
def v(q,js): return G("var u=%s;return %s"%(u_(q),js))
def zera(q): vez(q); G("%s.acao=true;%s.bonus=true;%s.interacao=true;%s.reacao=true;G.menu()"%((u_(q),)*4)); limpalog()
def troca(q,cfg):
    """outra ficha na mesma pessoa (o nome fica)"""
    pronto(); c=dict(race='humano',sr='padrao',lvl=5,nome=q,fem=1); c.update(cfg); ok=G("return G.trocaUnidade(%s,%s)"%(u_(q),json.dumps(c))); pronto(); return ok
T=lambda f: {'4':{'t':'feat','f':f}}
def ataca(a,b,arma,*d): d20(*d); Ga("window.__r=await G.atacar(%s,%s,%s,null)"%(u_(a),u_(b),arma)); pronto(); d20(); return ev("!!(window.__r&&window.__r.acerto)")
def arma(q,nome): return "%s.fi.armas.filter(function(a){return a.nome===%s})[0]"%(u_(q),json.dumps(nome))
def gordo(q): G("%s.hp=%s.hpMax=400;%s.fi.resist=[];%s.fi.imune=[];%s.ef={};%s.reacao=false"%((u_(q),)*6))
ev("__G.reacoes('nunca')")
# os dados que saem: expressão do R5.rolar e faces do R5.d
ev("window.__ex=[];(function(){var r=R5.rolar,d=R5.d;R5.rolar=function(e,c){__ex.push(String(e));return r(e,c)};R5.d=function(n){__ex.push('d'+n);return d(n)}})()")
def dados(q=r'^1?d(6|8)$'):
    import re
    L=[x for x in ev('window.__ex') if re.match(q,x)]; ev('window.__ex=[]'); return L

# ---------------- Adepto Marcial: "this die is added to any superiority dice you have from another source": quatro d8 e um d6, nunca dois d6
M='Marcial'; confere('Mestre da Batalha com o talento', troca(M,{'cls':'guerreiro','sub':'mestre','asi':T('adepto-marcial'),'ch':{'manobra':['ataque-derrubar','aparar','ataque-varredura','contra-ataque','ataque-preciso']}}), True)
confere('cinco dados, cinco manobras', v(M,"[u.rec.superioridade,u.fi.manobras.length]"), [5,5])
poe(M,3,1); poe('Goblin A',4,1); poe('Goblin B',4,2); zera(M); saiu=[]
for i in range(5):
    gordo('Goblin A'); gordo('Goblin B'); G("%s.ef.manobra={k:'ataque-derrubar'};%s.ataquesRest=0;%s.acao=true"%((u_(M),)*3)); dados(); ataca(M,'Goblin A',"%s.fi.armas[0]"%u_(M),15,20); saiu+=[x for x in dados(r'^1d(6|8)$')]
confere('o d6 a mais é o último dado', (saiu,v(M,"u.rec.superioridade")), (['1d8','1d8','1d8','1d8','1d6'],0))
# nas reações também: com dois dados sobrando, o que sai é o d8
G("%s.rec.superioridade=2;%s.ef.manobra={k:'ataque-varredura'}"%((u_(M),)*2)); gordo('Goblin A'); gordo('Goblin B'); G("%s.reacao=false"%u_(M)); dados(); ataca(M,'Goblin A',"%s.fi.armas[0]"%u_(M),19); confere('Varredura: d8 no goblin do lado', dados(r'^d(6|8)$'), ['d8'])
ev("__G.reacoes('sempre')")
G("%s.rec.superioridade=2;%s.reacao=true;%s.hp=%s.hpMax"%((u_(M),)*4)); dados(); ataca('Goblin A',M,"%s.fi.armas[0]"%u_('Goblin A'),19); confere('Aparar: d8', dados(r'^d(6|8)$')[:1], ['d8'])
G("%s.rec.superioridade=2;%s.reacao=true;%s.hp=%s.hpMax"%((u_(M),)*4)); dados(); ataca('Goblin A',M,"%s.fi.armas[0]"%u_('Goblin A'),1,19); confere('Contra-ataque: 1d8 a mais', [x for x in dados(r'^1d(6|8)$')][:1], ['1d8'])
ev("__G.reacoes('nunca')")

# ---------------- Envenenador
E='Envenenadora'; confere('ladra com adagas, maça e arco', troca(E,{'cls':'ladino','sub':'ladrao','asi':T('envenenador'),'itens':[{'n':'Couro batido'},{'n':'Rapieira'},{'n':'Adaga','q':2},{'n':'Maça'},{'n':'Arco curto'}]}), True)
poe(E,7,6); poe('Goblin E',8,6); poe('Goblin D',12,1); L=lambda: v(E,"G.venenosDe(u).map(function(x){return x.arma}).sort()")
# "You can apply poison to a weapon or piece of ammunition": qualquer arma, a maça também; cada uma guarda o seu veneno
zera(E); confere('a maça também se envenena; o punho, não', [item('Envenenar: maça')[0],item('Envenenar: ataque desarmado')], [True,None])
escolhe('Envenenar: rapieira'); espera(200); zera(E); escolhe('Envenenar: arco curto'); espera(200); confere('duas armas, cada uma com o seu', L(), ['arco curto','rapieira'])
confere('a rapieira já está; outra flecha ainda dá', [item('Envenenar: rapieira')[1],'1 pronta' in item('Envenenar: arco curto')[1]], ['envenenada',True])
# a flecha que erra se perde, mesmo atirada em quem está ao lado; o veneno da rapieira continua
gordo('Goblin E'); ataca(E,'Goblin E',arma(E,'Arco Curto'),1,1); confere('flecha perdida, rapieira envenenada', L(), ['rapieira'])
ataca(E,'Goblin E',arma(E,'Rapieira'),1,1); confere('a rapieira que erra continua envenenada: "until you hit with the weapon"', L(), ['rapieira'])
# "When a creature takes damage from the coated weapon": sem dano não há salvaguarda, e o veneno se foi com o acerto
gordo('Goblin E'); G("%s.fi.imune=['perfurante']"%u_('Goblin E')); limpalog(); ataca(E,'Goblin E',arma(E,'Rapieira'),18,1); confere('acerto que não fere: sem salvaguarda, sem veneno', [logtem('contra o veneno'),ef1('Goblin E','envenenado'),L()], [False,False,[]])
# "it ignores resistance to poison damage"; "succeed on a DC 14 Constitution saving throw or take 2d8 poison damage and become poisoned"
G("%s.rec.venenoDoses=3"%u_(E)); zera(E); escolhe('Envenenar: rapieira'); espera(200); gordo('Goblin E'); G("%s.fi.resist=['veneno'];%s.fi.imune=['perfurante'].slice(1)"%((u_('Goblin E'),)*2)); con=v('Goblin E',"u.fi.salvBonus?u.fi.salvBonus.con:R5.mod(u.fi.atr.con)")
G("%s.furtivoUsado=G.turnoId()"%u_(E)); faces(3,8,8); ataca(E,'Goblin E',arma(E,'Rapieira'),18,13-con); semfaces(); base=3+v(E,"R5.mod(u.fi.atr.des)"); confere('13 na salvaguarda falha: 16 de veneno inteiros, apesar da resistência', [400-hp('Goblin E'),ef1('Goblin E','envenenado')], [base+16,True])
# "until the end of your next turn"
fim(E); confere('depois deste turno continua', ef1('Goblin E','envenenado'), True); vez(E); confere('no turno seguinte também', ef1('Goblin E','envenenado'), True); fim(E); confere('acaba no fim do turno seguinte', ef1('Goblin E','envenenado'), False)
zera(E); escolhe('Envenenar: rapieira'); espera(200); gordo('Goblin E'); G("%s.furtivoUsado=G.turnoId()"%u_(E)); faces(3); ataca(E,'Goblin E',arma(E,'Rapieira'),18,14-con); semfaces(); confere('14 passa: só o dano da rapieira', [400-hp('Goblin E'),ef1('Goblin E','envenenado')], [base,False])
# a adaga arremessada que erra cai no chão com o veneno; quem a pega de volta em 1 minuto ainda o tem
G("%s.rec.venenoDoses=3"%u_(E)); zera(E); escolhe('Envenenar: adaga'); espera(200); gordo('Goblin D'); poe('Goblin D',8,5); ataca(E,'Goblin D',"G.arremessada(%s)"%arma(E,'Adaga'),1,1)
confere('a adaga caiu com o veneno', [L(),G("return G.CHAO().filter(function(c){return c.dono===%s}).map(function(c){return !!c.veneno})"%u_(E)),v(E,"u.qtd.adaga")], [[],[True],1])
G("G.pega(%s,G.CHAO().filter(function(c){return c.dono===%s})[0])"%(u_(E),u_(E))); confere('de volta à mão, ainda envenenada', [L(),v(E,"u.qtd.adaga")], [['adaga'],2])
G("%s.turnoNum+=10"%u_(E)); confere('passado 1 minuto, o veneno perde a força', L(), []); G("delete %s.ef.venenoArma"%u_(E))
# o Santuário manda o golpe para outro alvo: o veneno vai em quem o golpe acertou
zera(E); escolhe('Envenenar: rapieira'); espera(200); gordo('Goblin E'); gordo('Goblin D'); poe('Goblin E',8,6); poe('Goblin D',8,5); G("G.poeEf(%s,'santuario',{fonte:%s,cd:30},true)"%(u_('Goblin E'),u_('Goblin D'))); ev('window.__santR=0')
G("%s.furtivoUsado=G.turnoId()"%u_(E)); ataca(E,'Goblin E',arma(E,'Rapieira'),1,18,1); ev('window.__santR=null'); alvo=[ef1('Goblin E','envenenado'),ef1('Goblin D','envenenado'),hp('Goblin E'),hp('Goblin D')<400]; confere('envenena quem levou o golpe', alvo, [False,True,400,True])
G("delete %s.ef.santuario"%u_('Goblin E'))

# ---------------- Cozinheiro: "These special treats last 8 hours after being made": o que o aliado guardou não passa do descanso longo
C='Cozinheira'; poe(E,7,6); poe(C,7,5); zera(C); escolhe('Dar um petisco'); tocaU(E); pronto(); a=v(E,"(u.petiscos||[]).length"); G("G.descansa(%s,'curto')"%u_(E)); b1=v(E,"(u.petiscos||[]).length"); G("G.descansa(%s,'longo')"%u_(E)); confere('guarda no descanso curto, estraga no longo', [a,b1,v(E,"(u.petiscos||[]).length")], [1,1,0])

# ---------------- magia de talento: um uso sem espaço, e os espaços depois ("You can also cast these spells using spell slots you have of the appropriate level")
F='Fada'; confere('maga tocada pelas fadas que já conhece o Passo Nebuloso', troca(F,{'cls':'mago','sub':'evocacao','asi':T('toque-feerico'),'ch':{'feericaM':['bane']},'magias':['misty-step','magic-missile']}), True)
poe(F,1,5); zera(F); s2=v(F,"u.slots[2]"); confere('o menu mostra o uso', item('Passo Nebuloso')[1].endswith('· 1×'), True); escolhe('Passo Nebuloso'); espera(200)
confere('no 2º círculo é de graça; no 3º, gasta o espaço', [item('2º círculo')[1],'●' in item('3º círculo')[1]], ['sem gastar espaço',True]); escolhe('2º círculo'); espera(200); toca(3,5); pronto()
confere('usou o do talento, sem mexer nos espaços', [v(F,"[u.x,u.z,u.rec['raca_passo-nebuloso'],u.slots[2]]"),logtem('usa a magia do talento Tocado pelas Fadas, sem gastar espaço')], [[3,5,0,s2],True])
zera(F); escolhe('Passo Nebuloso'); espera(200); confere('sem o uso, o 2º círculo gasta o espaço', '●' in item('2º círculo')[1], True); escolhe('◂ Voltar'); espera(100)
limpalog(); G("G.descansa(%s,'longo')"%u_(F)); confere('o descanso diz o nome da magia', [logtem('Passo Nebuloso'),logtem('raca_')], [True,False])
S='Sombra'; zera(S); confere('dois usos: Invisibilidade e a de 1º círculo', [item('Invisibilidade')[1].endswith('1×'),item('Vitalidade Falsa')[1].endswith('1×')], [True,True]); G("%s.rec['raca_vitalidade-falsa']=0;G.menu()"%u_(S)); confere('gasta: o menu diz quando volta', item('Vitalidade Falsa')[2], 'Já foi usada: volta no descanso longo.')
# Iniciado em Magia da própria classe: o mago precisa ter a magia preparada para gastar um espaço (Sage Advice); o feiticeiro, que conhece as magias, não
A='Aprendiz'; ms=['sleep','magic-missile','misty-step','fireball','haste','fly','scorching-ray','burning-hands','mage-armor','web']
troca(A,{'cls':'mago','sub':'evocacao','asi':T('iniciado-magia'),'ch':{'iniC':['mago'],'iniM_mago':['shield']},'magias':ms}); a=G("return G.circulosPossiveis(%s,'escudo')"%u_(A)); G("%s.rec.raca_escudo=0"%u_(A)); b1=G("return G.circulosPossiveis(%s,'escudo')"%u_(A)); confere('mago sem a magia preparada: só o uso do talento', [a,b1], [[1],[]])
troca(A,{'cls':'feiticeiro','sub':'draconico','asi':T('iniciado-magia'),'ch':{'iniC':['feiticeiro'],'iniM_feiticeiro':['shield']},'magias':['sleep','magic-missile','misty-step','fireball']}); a=G("return G.circulosPossiveis(%s,'escudo')"%u_(A)); G("%s.rec.raca_escudo=0"%u_(A)); b1=G("return G.circulosPossiveis(%s,'escudo')"%u_(A)); confere('feiticeiro: o uso do talento e os espaços', [a,b1], [[1,2,3],[1,2,3]])

# ---------------- Adepto Místico: Vigor Infernal à vontade não tira do mago o direito de subir a Vitalidade Falsa que ele preparou
Q='Mística'; troca(Q,{'cls':'mago','sub':'abjuracao','asi':T('adepto-mistico'),'ch':{'inv':['vigor-infernal']},'magias':['false-life','magic-missile','misty-step','fireball']}); confere('1º à vontade; 2º e 3º com espaço', G("return G.circulosPossiveis(%s,'vitalidade-falsa')"%u_(Q)), [1,2,3])
zera(Q); G("%s.pvt=0"%u_(Q)); s=v(Q,"[u.slots[1],u.slots[2]]"); faces(1); conj(Q,'vitalidade-falsa',Q,circ=1); semfaces(); a=[v(Q,"u.pvt"),v(Q,"[u.slots[1],u.slots[2]]")==s]; zera(Q); G("%s.pvt=0"%u_(Q)); faces(1); conj(Q,'vitalidade-falsa',Q,circ=2); semfaces(); confere('1d4+4 de graça; no 2º, 1d4+9 e um espaço', [a,v(Q,"[u.pvt,u.slots[2]]")], [[5,True],[10,s[1]-1]])
# "once using a warlock spell slot": quem não é bruxo não ganha nada com ela, e não perde a Perdição da própria classe
troca(Q,{'cls':'bardo','sub':'conhecimento','asi':T('adepto-mistico'),'ch':{'inv':['ladrao-destinos']},'magias':['bane','heroism','sleep']}); confere('a invocação não entra; a Perdição do bardo sai com os espaços dele', [v(Q,"(u.fi.invT||[]).indexOf('ladrao-destinos')"),G("return G.circulosPossiveis(%s,'perdicao')"%u_(Q))[:2]], [-1,[1,2]])
