# Mapa de teste da etapa 10 (1ª parte): Bárbaro (Fúria, Ataque Descuidado, Sentido de Perigo, Movimento Rápido) e o Crítico Aprimorado do Campeão
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Bárbaro':(3,5),'Goblin A':(4,5),'Goblin B':(9,5),'Goblin C':(9,7)}
confere('elenco', list(N), ['Bárbaro','Goblin A','Goblin B','Goblin C'])
B=u_('Bárbaro')
def zera():
    volta(P); G("%s.rec.furia=3;%s.atacouDesde=false;%s.sofreuDesde=false;%s.fi.critico=0;%s.fi.vestes=null"%((B,)*5))
def ataca(q,alvo,arma='fi.armas[0]'):
    h=hp(alvo); Ga("await G.atacar(%s,%s,%s.%s)"%(u_(q),u_(alvo),u_(q),arma)); pronto(); return h-hp(alvo)
def furia(): escolhe('Fúria'); espera(300); pronto()
def fimT(): Ga("await G.fimDeTurno(%s)"%B); pronto()
def van(a,b): return G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false,null,%s)"%(u_(a),u_(b),u_(a),u_(a)))
def em(): return ef1('Bárbaro','furiaB')
zera()
confere('ficha de Bárbaro humano de nível 5: Fúria +2, Ataque Extra, 3 Fúrias', G("var f=%s.fi;return [f.nivel,f.furiaB.dano,!!f.descuidado,!!f.perigo,f.extra,%s.rec.furia]"%(B,B)), [5,2,True,True,2,3])
# Movimento Rápido: "Starting at 5th level, your speed increases by 10 feet": 30 + 10 pés
confere('Movimento Rápido: 12 m (30 + 10 pés) no 5º nível de um humano', G("return G.deslocPes(%s)"%B), 40)

# ---------------- Fúria ----------------
vez('Bárbaro'); d20(15); faces(6); base=ataca('Bárbaro','Goblin A'); zera(); vez('Bárbaro'); G("G.menu()")
confere('o item Fúria está no menu, habilitado', item('Fúria')[0], True)
furia(); confere('entrou em Fúria com a ação bônus: a ação continua, uma Fúria a menos', (em(),U('Bárbaro')['bonus'],U('Bárbaro')['acao'],G("return %s.rec.furia"%B)), (True,False,True,2))
# "When you make a melee weapon attack using Strength, you gain a bonus to the damage roll"
d20(15); faces(6); confere('golpe com Força: +2 no dano', ataca('Bárbaro','Goblin A')-base, 2)
d20(20); faces(6,6); confere('no crítico, o +2 não dobra (6+6+4+2)', ataca('Bárbaro','Goblin A'), 18)
d20(15); a=ataca('Bárbaro','Goblin A','fi.desarmado'); confere('o ataque desarmado também é corpo a corpo com Força (1+4+2)', a, 7)
poe('Goblin A',6,5); d20(15); faces(6); h=hp('Goblin A'); Ga("await G.atacar(%s,%s,G.arremessada(%s.fi.armas[2]))"%(B,u_('Goblin A'),B)); pronto()
confere('machadinha arremessada (ataque à distância): sem o +2', h-hp('Goblin A'), 10)
# "resistance to bludgeoning, piercing, and slashing damage"
def leva(tipo): h=hp('Bárbaro'); Ga("await G.dano(%s,10,'%s',%s)"%(B,tipo,u_('Goblin A'))); return h-hp('Bárbaro')
confere('resistência a contundente, perfurante e cortante; a fogo, não', [leva(t) for t in ('contundente','perfurante','cortante','fogo')], [5,5,5,10])
# "advantage on Strength checks and Strength saving throws"
def salva(atr): limpalog(); d20([3,18]); Ga("await G.salvaguarda(%s,'%s',12,'t')"%(B,atr)); d20(); return logtem('(vantagem')
confere('vantagem em testes e salvaguardas de Força, não de Constituição', (G("return [G.vantTeste(%s,'for'),G.vantTeste(%s,'con')]"%(B,B)),salva('for'),salva('con')), ([1,0],True,False))
# "you can't cast them or concentrate on them while raging"
G("%s.circEsc=null"%B); limpalog(); Ga("await G.conjurar(%s,'bencao',null,[%s],null)"%(B,B)); confere('em Fúria não conjura', (logtem('não consegue conjurar'),ef1('Bárbaro','bencao')), (True,False))
zera(); vez('Bárbaro'); G("%s.conc={magia:'bencao',efeito:'bencao',alvos:[%s],rodadas:10};%s.ef.bencao={fonte:%s}"%(B,B,B,B)); furia()
confere('entrar em Fúria acaba a concentração', (G("return %s.conc"%B),ef1('Bárbaro','bencao')), (None,False))
# "if you aren't wearing heavy armor"
zera(); G("%s.fi.vestes={arm:{ct:'pesada'}}"%B); vez('Bárbaro'); furia(); d20(15); faces(6)
confere('de armadura pesada: sem o dano, sem a resistência e sem a vantagem', (ataca('Bárbaro','Goblin A')-base,leva('cortante'),G("return G.vantTeste(%s,'for')"%B)), (0,10,0))
# "It ends early if you are knocked unconscious or if your turn ends and you haven't attacked a hostile creature since your last turn or taken damage since then"
zera(); vez('Bárbaro'); furia(); fimT(); confere('turno sem atacar nem sofrer dano: a Fúria acaba', em(), False)
zera(); vez('Bárbaro'); furia(); d20(2); ataca('Bárbaro','Goblin A'); fimT(); confere('atacou (e errou): continua', em(), True)
vez('Goblin A'); d20(15); ataca('Goblin A','Bárbaro'); vez('Bárbaro'); fimT(); confere('no turno seguinte não atacou, mas sofreu dano desde o último: continua', em(), True)
vez('Goblin B'); vez('Bárbaro'); fimT(); confere('nem um nem outro: acaba', em(), False)
zera(); vez('Bárbaro'); furia(); d20(2); ataca('Bárbaro','Goblin A'); fimT(); vez('Goblin A'); d20(15); ataca('Bárbaro','Goblin A'); vez('Bárbaro'); fimT()
confere('um ataque de oportunidade no turno de outro também conta', em(), True)
Ga("await G.dano(%s,%s.hp,'fogo',%s)"%(B,B,u_('Goblin A'))); pronto(); confere('caiu com 0 PV: a Fúria acaba', (hp('Bárbaro'),em()), (0,False))
zera(); vez('Bárbaro'); furia(); n=G("return %s.ef.furiaB.dur.n"%B); G("%s.ef.furiaB.dur.n=1;%s.atacouDesde=true"%(B,B)); vez('Goblin A'); vez('Bárbaro')
confere('dura 1 minuto (10 rodadas), mesmo atacando', (n,em()), (10,False))
# "You can also end your rage on your turn as a bonus action"
zera(); vez('Bárbaro'); furia(); G("%s.bonus=true;G.menu()"%B); escolhe('Acabar a Fúria'); pronto(); confere('acabar com a ação bônus', (em(),U('Bárbaro')['bonus']), (False,False))
zera(); G("%s.rec.furia=0"%B); vez('Bárbaro'); G("G.menu()"); confere('sem Fúrias, o item fica desabilitado', item('Fúria')[0], False)

# ---------------- Ataque Descuidado ----------------
# "When you make your first attack on your turn, you can decide to attack recklessly": vantagem nos golpes com Força neste turno, e nos ataques contra ele até o próximo turno
zera(); vez('Bárbaro'); G("G.menu()"); confere('antes do primeiro ataque, o item vale', item('Ataque Descuidado')[0], True)
d20(15); ataca('Bárbaro','Goblin A'); G("G.menu()"); confere('depois do primeiro ataque do turno, não', item('Ataque Descuidado')[0], False)
zera(); vez('Bárbaro'); escolhe('Ataque Descuidado'); espera(200); pronto()
confere('vantagem no golpe dele e no de quem o ataca', (van('Bárbaro','Goblin A')['v'],van('Goblin A','Bárbaro')['v']), (1,1))
vez('Goblin A'); confere('no turno do goblin: a do goblin continua; a do bárbaro (num ataque de oportunidade), não', (van('Goblin A','Bárbaro')['v'],van('Bárbaro','Goblin A')['v']), (1,0))
vez('Bárbaro'); confere('no começo do próximo turno dele, acaba', (ef1('Bárbaro','descuidado'),van('Goblin A','Bárbaro')['v']), (False,0))

# ---------------- Sentido de Perigo ----------------
# "advantage on Dexterity saving throws ... you can't be blinded, deafened, or incapacitated"
zera(); r=[salva('des')]
for k in ('cego','surdo','incapacitado'): G("%s.ef={};%s.ef.%s={}"%(B,B,k)); r.append(salva('des'))
G("%s.ef={}"%B); confere('vantagem em Destreza, a não ser cego, surdo ou incapacitado', r, [True,False,False,False])

# ---------------- Campeão: Crítico Aprimorado ----------------
# "your weapon attacks score a critical hit on a roll of 19 or 20"
zera(); G("%s.fi.critico=19"%B); vez('Bárbaro'); d20(19); faces(6,6); c19=ataca('Bárbaro','Goblin A'); d20(18); faces(6)
confere('19 dobra os dados da arma; 18, não', (c19,ataca('Bárbaro','Goblin A')), (16,10))
d20(19); faces(6,6); h=hp('Goblin A'); Ga("await G.atacar(%s,%s,{nome:'Raio',dano:'1d12',tipo:'fogo',magia:1,atk:20})"%(B,u_('Goblin A'))); pronto(); confere('ataque mágico com 19: não é crítico', h-hp('Goblin A'), 6)
zera(); vez('Bárbaro'); d20(19); faces(6,6); confere('sem o Crítico Aprimorado, 19 é um acerto comum', ataca('Bárbaro','Goblin A'), 10)
print('FIM')
