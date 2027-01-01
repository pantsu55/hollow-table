# Revisão da altitude e da Levitação (24/12/2026): cada bloco falhava no código anterior
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Guerreiro':1,'Goblin':2,'Zumbi':3}
def d(n,js): return G("var u=G.U[%d];return %s"%(N[n],js))
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo): Ga("await G.conjurar(G.U[%d],%s,G.U[%d],null,null)"%(N[quem],json.dumps(id),N[alvo])); pronto()
def limpo():
    for n in N: G("var u=G.U[%d];if(u.conc)G.fimConc(u,null);u.ef={};u.hp=u.hpMax=u.fi.pv;u.morto=false"%N[n])
    G("G.magico().length=0;G.U[0].slots={1:4,2:9,3:3};G.U[0].slotsMax={1:4,2:9,3:3}")
    for n,(x,z) in {'Maga':(3,5),'Guerreiro':(4,8),'Goblin':(7,5),'Zumbi':(11,8)}.items(): poe(n,x,z)
ev("__G.rapido()")
LV=ev("__V.LV")

# 1) "You can change the target's altitude by up to 20 feet in either direction on your turn": 6 m por turno, mesmo com movimento sobrando
limpo(); vez('Maga'); conj('Maga','levitacao','Maga')
G("G.U[0].mov=6;G.menu()"); espera(200)
confere('quem se levita gasta 1,5 m de movimento por 1,5 m', item('Mudar a altitude')[0], True)
for i in range(4):
    ordem('sobe'); Ga("await G.mudaAltitude(G.U[0],G.U[0])")
confere('quatro passos: subiu 6 m (8 níveis) e ainda tem 2 casas de movimento', (d('Maga',"u.ef.levita.alt"),U('Maga')['mov']), (16,2))
G("G.menu()"); espera(200)
confere('a 5ª vez no turno não deixa', (item('Mudar a altitude')[0],item('Mudar a altitude')[2]), (False,'A altitude já mudou 6 m neste turno.'))
ordem('sobe'); Ga("await G.mudaAltitude(G.U[0],G.U[0])")
confere('nem pela função', (d('Maga',"u.ef.levita.alt"),U('Maga')['mov']), (16,2))
vez('Maga')
confere('no turno seguinte deixa de novo', item('Mudar a altitude')[0], True)

# 2) "the target must remain within the spell's range": o outro alvo não pode passar de 18 m de quem conjurou (em 3D)
limpo(); vez('Maga'); poe('Goblin',13,5); d20(1); conj('Maga','levitacao','Goblin')
G("G.U[2].ef.levita.alt=16;G.U[0].acao=true")   # a 15 m na horizontal e 12 m de altura
vez('Maga'); ordem('sobe'); Ga("await G.mudaAltitude(G.U[0],G.U[2])")
alc=G("return R5.distPes3(G.U[0],G.U[2],G.altura(G.U[0]),G.altura(G.U[2]))")
confere('subindo, o Goblin fica dentro dos 18 m da magia', alc<=60, True)

# 3) voltar a jogada: a altura dos olhos continua acompanhando a altitude (antes ela congelava)
limpo(); vez('Maga'); conj('Maga','levitacao','Maga')
G("window.__f=G.fotoJogada();G.poeFoto(window.__f)")
confere('depois de voltar, no ar', d('Maga',"Math.round((u.alt-u.alt0)*100)/100"), 8*LV)
G("G.fimConc(G.U[0],null)")
confere('e, acabada a magia, a altura volta à do chão', d('Maga',"u.alt===u.alt0"), True)

# 4) quem levita não toca o chão: graxa, armadilha, teia e nuvem de adagas ficam embaixo; o Raio Lunar (cilindro de 12 m) alcança
limpo(); vez('Maga'); d20(1); conj('Maga','levitacao','Goblin')
G("G.magico().push({tipo:'graxa',x:7,z:5,dono:G.U[1],cd:30,fim:99,pegou:new Map()})")
Ga("await G.fimDeTurno(G.U[2])")
confere('graxa: não escorrega no ar', 'caido' in ef('Goblin'), False)
confere('armadilha: não dispara', Ga("r=await G.disparaArmadilha(G.U[2],{tipo:'armadilha',x:7,z:5,dono:G.U[1],cd:30,preso:null},'passa por cima da')"), False)
G("G.magico().length=0;G.magico().push({tipo:'teia',x:7,z:5,dono:G.U[1],cd:30})"); vez('Goblin')
confere('teia: começar o turno 6 m acima dela não prende', 'impedido' in ef('Goblin'), False)
h0=U('Goblin')['hp']
G("G.magico().length=0;G.magico().push({tipo:'adagas',zd:1,x:7,z:5,dono:G.U[1],cd:30,dano:'4d4',tipoD:'cortante',salv:null,nome:'Nuvem de Adagas',lugar:'nuvem de adagas',fx:'golpe',pegou:new Map()})")
Ga("await G.tocaZona(G.U[2],'começa o turno na')")
confere('nuvem de adagas (cubo de 1,5 m): não alcança', U('Goblin')['hp'], h0)
G("G.U[2].hp=G.U[2].hpMax=99;G.magico().length=0;G.magico().push({tipo:'lua',zd:1,x:7,z:5,dono:G.U[1],cd:30,dano:'2d10',tipoD:'radiante',salv:'con',metade:true,nome:'Raio Lunar',lugar:'luz do Raio Lunar',fx:'chama_sagrada',pegou:new Map()})")
Ga("await G.tocaZona(G.U[2],'começa o turno na')")
confere('Raio Lunar: alcança', U('Goblin')['hp']<99, True)
G("G.magico().length=0;G.U[2].ef.levita.alt=0;G.magico().push({tipo:'teia',x:7,z:5,dono:G.U[1],cd:30})"); vez('Goblin')
confere('de volta ao chão (altitude 0), a teia prende', 'impedido' in ef('Goblin'), True)
limpo()
