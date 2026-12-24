# Mapa de teste da etapa 8 (10ª parte): Coroa da Loucura, Acalmar Emoções e Pirotecnia
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Goblin C':5}
def hp(n): return U(n)['hp']
def novo(n,v=100): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.pvt=0;g.spr.visible=true;g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.mov=20;g.luzes=[];G.orderBar()"%(N[n],v))
def conj(quem,id,alvo=None,ponto=None):
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null')); pronto()
def mg(quem,id): return G("var m=G.mgDe(G.U[%d],%s);return {tempo:m.tempo,alcance:m.alcance,conc:!!m.conc,rod:m.rod||0}"%(N[quem],json.dumps(id)))
def opcao(*v): ev('window.__opcaoR=%s'%json.dumps(list(v)))
def volta():
    for n in N: G("if(G.U[%d].conc)G.fimConc(G.U[%d],'limpa')"%(N[n],N[n]))
    for n,(x,z) in {'Maga':(3,5),'Clérigo':(3,8),'Guerreiro':(2,2),'Goblin A':(9,4),'Goblin B':(10,4),'Goblin C':(12,8)}.items():
        novo(n); poe(n,x,z)
    G("G.U[0].slots={1:4,2:9};G.U[1].slots={1:4,2:9};G.nuvens().length=0;G.luzChao.length=0;window.__LOG=[]")
def turno(n): vez(n)
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
ev("__G.rapido()")
volta()

# ================= Coroa da Loucura =================
confere('Coroa: ação, 36 m, concentração, 1 minuto', mg('Maga','coroa-loucura'), {'tempo':'acao','alcance':120,'conc':True,'rod':10})
turno('Maga'); d20(2); conj('Maga','coroa-loucura','Goblin A')
confere('o Goblin A fica enfeitiçado pela coroa', ('enfeiticado' in ef('Goblin A'), U('Maga')['conc']), (True,'coroa-loucura'))
h=hp('Goblin B'); opcao(0); d20(18); turno('Goblin A')
confere('no turno dele, ataca quem a Maga escolheu (o Goblin B)', hp('Goblin B')<h, True)
confere('e a ação dele foi gasta', U('Goblin A')['acao'], False)
opcao()
# manter
turno('Maga')
confere('o menu oferece Manter a coroa', (item('Manter a coroa') or [None])[0], True)
G("G.U[0].conc.mantida=G.U[0].turnoNum"); Ga("await G.fimDeTurno(G.U[0])")
confere('mantida, a magia segue', U('Maga')['conc'], 'coroa-loucura')
turno('Maga'); Ga("await G.fimDeTurno(G.U[0])")
confere('sem manter, a magia acaba no fim do turno', (U('Maga')['conc'],'enfeiticado' in ef('Goblin A')), (None,False))
# a salvaguarda no fim do turno do alvo encerra
volta(); turno('Maga'); d20(2); conj('Maga','coroa-loucura','Goblin A'); d20(20); Ga("await G.fimDeTurno(G.U[3])"); pronto()
confere('passando no fim do turno dele, a magia acaba', (U('Maga')['conc'],'enfeiticado' in ef('Goblin A')), (None,False))

# ================= Acalmar Emoções =================
volta()
confere('Acalmar: ação, 18 m, concentração, 1 minuto', mg('Clérigo','acalmar-emocoes'), {'tempo':'acao','alcance':60,'conc':True,'rod':10})
G("G.U[2].ef.amedrontado={fonte:G.U[5]}"); poe('Guerreiro',8,5)
turno('Clérigo'); d20(2,2); conj('Clérigo','acalmar-emocoes',None,[9,4])
confere('os goblins na área ficam calmos; o de fora não', ('calmo' in ef('Goblin A'),'calmo' in ef('Goblin B'),'calmo' in ef('Goblin C')), (True,True,False))
confere('o medo do aliado fica suspenso', ('calmo' in ef('Guerreiro'),'amedrontado' in ef('Guerreiro')), (True,False))
confere('indiferente não pode atacar o lado do Clérigo', G("return G.alvosValidos(G.U[3],{tipo:'arma',arma:G.U[3].fi.armas[0]}).map(function(o){return o.name})"), [])
Ga("await G.dano(G.U[3],3,'cortante',G.U[2])"); pronto()
confere('ferido, a calma dele acaba, e a do amigo que viu também', ('calmo' in ef('Goblin A'),'calmo' in ef('Goblin B')), (False,False))
G("G.fimConc(G.U[1],'teste')")
confere('acabando a magia, o medo volta', 'amedrontado' in ef('Guerreiro'), True)

# ataque que erra também acaba com a calma; medo cuja origem acabou não volta
volta(); G("G.U[2].ef.amedrontado={fonte:G.U[5],conc:true};G.U[5].conc={magia:'medo',efeito:'amedrontado',alvos:[G.U[2]]}"); poe('Guerreiro',8,5)
turno('Clérigo'); d20(2,2); conj('Clérigo','acalmar-emocoes',None,[9,4])
d20(1); Ga("await G.atacar(G.U[2],G.U[3],G.U[2].fi.armas[0])"); pronto()
confere('atacado (mesmo errando), a calma acaba', 'calmo' in ef('Goblin A'), False)
G("G.U[5].conc=null"); G("G.fimConc(G.U[1],'teste')")
confere('o medo de uma magia que já acabou não volta', 'amedrontado' in ef('Guerreiro'), False)

# ================= Pirotecnia =================
volta()
confere('Pirotecnia: ação, 18 m', mg('Maga','pirotecnia'), {'tempo':'acao','alcance':60,'conc':False,'rod':0})
G("G.U[3].luzes=[{tipo:'tocha'}]"); turno('Maga'); opcao('fogos'); d20(2,20); conj('Maga','pirotecnia',None,[9,4])
confere('a tocha se apaga', G("return G.U[3].luzes.length"), 0)
confere('os fogos cegam quem falha, não quem passa', ('cego' in ef('Goblin A'),'cego' in ef('Goblin B')), (True,False))
Ga("await G.fimDeTurno(G.U[0])"); confere('continua cego até o fim do próximo turno da Maga', 'cego' in ef('Goblin A'), True)
turno('Maga'); Ga("await G.fimDeTurno(G.U[0])"); confere('no fim do turno seguinte, passa', 'cego' in ef('Goblin A'), False)
volta(); G("G.U[3].luzes=[{tipo:'tocha'}]"); turno('Maga'); opcao('fumaca'); conj('Maga','pirotecnia',None,[9,4])
confere('fumaça densa em volta (6 m)', (G("return G.naNuvem(9,4)"),G("return G.naNuvem(12,4)"),G("return G.naNuvem(3,4)")), (True,True,False))
G("G.U[0].conc=null;G.iniciaConc(G.U[0],'coroa-loucura','x',[]);G.fimConc(G.U[0],'x')")
confere('a fumaça não depende de concentração', G("return G.naNuvem(9,4)"), True)
pronto()
