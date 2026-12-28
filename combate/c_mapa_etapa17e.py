# Etapa 17, 3º mapa de talentos: os que dão manobra, estilo, metamagia, invocação ou magia, o Cozinheiro e o Envenenador (textos do Livro do Jogador e do Caldeirão de Tasha)
exec(open('/tmp/vila/c_etapa9_base.py').read())
def v(q,js): return G("var u=%s;return %s"%(u_(q),js))
def zera(q): vez(q); G("%s.acao=true;%s.bonus=true;%s.interacao=true;G.menu()"%((u_(q),)*3))
ev("__G.reacoes('nunca')")
# Adepto Marcial: "You learn two maneuvers [...] You gain one superiority die, which is a d6"
confere('Marcial: duas manobras e um d6', v('Marcial',"[u.fi.manobras,u.rec.superioridade,u.fi.dadoSup]"), [['ataque-derrubar','aparar'],1,6])
# Iniciado em Luta (Defesa): +1 de CA vestindo armadura; camisão de malha 13 + Destreza (até 2)
confere('Lutador: Defesa soma 1 na armadura', v('Lutador',"u.fi.ca-13-Math.min(2,R5.mod(u.fi.atr.des))"), 1)
# Adepto em Metamagia: "two Metamagic options [...] 2 sorcery points [...] can be used only on Metamagic"
zera('Arcana'); confere('Arcana: duas opções, 2 pontos só de metamagia, sem Fonte de Magia', [v('Arcana',"[u.fi.meta,u.rec.metaTal,u.rec.feiticaria==null]"),item('Magia Acelerada') is not None,item('Criar espaço de 1º')], [[['sutil','acelerada'],2,True],True,None])
escolhe('Magia Acelerada'); espera(300); escolhe('Raio de Fogo'); espera(300); d20(15); tocaU('Goblin C'); pronto(); d20(); confere('Acelerada: ação bônus, 2 pontos gastos, a ação sobra', v('Arcana',"[u.rec.metaTal,u.acao,u.bonus]"), [0,True,False])
# Adepto Místico: Armadura das Sombras (sem pré-requisito) em quem não é bruxo
confere('Mística: sempre de Armadura Arcana', v('Mística',"[u.fi.invT,!!u.ef.armaduraArcana]"), [['armadura-sombras'],True])
# Tocado pelas Fadas e pelas Sombras: cada magia 1 vez por descanso longo sem espaço
confere('Fada: Passo Nebuloso e Perdição, um uso cada', v('Fada',"[u.fi.magias.slice().sort(),u.rec['raca_passo-nebuloso'],u.rec.raca_perdicao]"), [['passo-nebuloso','perdicao'],1,1])
confere('Sombra: Invisibilidade e Vitalidade Falsa', v('Sombra',"u.fi.magias.slice().sort()"), ['invisibilidade','vitalidade-falsa'])
zera('Sombra'); conj('Sombra','vitalidade-falsa'); confere('gasta o uso do talento; sem espaços, não sai de novo', [v('Sombra',"[u.rec['raca_vitalidade-falsa'],u.pvt>0]"),v('Sombra',"G.temEspaco(u,'vitalidade-falsa')")], [[0,True],False])
# Iniciado em Magia (mago): dois truques e uma magia de 1º; Iniciado Artífice: um truque e uma de 1º
confere('Aprendiz', v('Aprendiz',"[u.fi.magias.slice().sort(),u.rec.raca_escudo,u.fi.conjurador.atr]"), [['escudo','maos-magicas','raio-fogo'],1,'int'])
confere('Inventora', v('Inventora',"[u.fi.magias.slice().sort(),u.rec.raca_curar]"), [['curar','raio-fogo'],1])
# Cozinheiro: "cook a number of treats equal to your proficiency bonus [...] use a bonus action to eat one [...] temporary hit points equal to your proficiency bonus"
zera('Cozinheira'); confere('três petiscos', v('Cozinheira',"u.rec.petiscos"), 3)
escolhe('Comer um petisco'); espera(300); confere('come: 3 PV temporários, ação bônus', v('Cozinheira',"[u.pvt,u.rec.petiscos,u.bonus]"), [3,2,False])
poe('Envenenadora',7,6); zera('Cozinheira'); escolhe('Dar um petisco'); tocaU('Envenenadora'); pronto(); confere('dá um a quem está ao lado (interação)', [v('Cozinheira',"[u.rec.petiscos,u.interacao,u.bonus]"),v('Envenenadora',"u.petiscos")], [[1,False,True],[3]])
zera('Envenenadora'); escolhe('Comer um petisco'); espera(300); confere('ela come o dela', v('Envenenadora',"[u.pvt,u.petiscos.length]"), [3,0])
# Envenenador: ação bônus; CD 14 Constituição ou 2d8 e envenenado; ignora resistência a veneno
zera('Envenenadora'); poe('Goblin E',8,6); G("%s.hp=%s.hpMax=200"%((u_('Goblin E'),)*2)); escolhe('Envenenar: rapieira'); espera(300)
confere('a arma fica envenenada: ação bônus e uma dose', v('Envenenadora',"[!!u.ef.venenoArma,u.rec.venenoDoses,u.bonus]"), [True,2,False])
h=hp('Goblin E'); limpalog(); d20(18,1,1); faces(4,5,4); Ga("await G.atacar(%s,%s,%s.fi.armas.filter(function(a){return a.nome==='Rapieira'})[0],null)"%(u_('Envenenadora'),u_('Goblin E'),u_('Envenenadora'))); pronto(); semfaces(); d20()
confere('acerta: falha na salvaguarda, sofre veneno e fica envenenado; o veneno acaba', [logtem('de veneno'),ef1('Goblin E','envenenado'),ef1('Envenenadora','venenoArma')], [True,True,False])
zera('Envenenadora'); arco="%s.fi.armas.filter(function(a){return a.distancia&&a.nome.indexOf('Arco')===0})[0]"%u_('Envenenadora'); escolhe('Envenenar: arco curto'); espera(300); confere('uma flecha pronta', ef1('Envenenadora','venenoArma'), True); poe('Goblin D',12,6)
d20(1,1); Ga("await G.atacar(%s,%s,%s,null)"%(u_('Envenenadora'),u_('Goblin D'),arco)); pronto(); d20(); confere('flecha envenenada que erra se perde', ef1('Envenenadora','venenoArma'), False)
