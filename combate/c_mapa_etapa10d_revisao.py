# Revisão da etapa 10, 4ª parte (26/12/2026): Tiros Arcanos e Banidora pelo texto do Guia de Xanathar
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Cavaleiro':(4,3),'Arqueiro':(2,5),'Arcano':(4,7),'Goblin F':(6,3),'Goblin A':(5,3),'Goblin B':(8,5),'Goblin C':(9,5),'Goblin D':(9,6),'Goblin E':(7,7)}
A,E,C,GB=u_('Arqueiro'),u_('Arcano'),u_('Cavaleiro'),u_('Goblin B')
def zera():
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.punir=null;u.tiroUsado=false;u.atqTurno=0;u.fi.imuneCond=undefined;u.fi.tracosR=u.fi.tracosR0||u.fi.tracosR})")
def ataca(q,alvo,arma='fi.armas[0]',opt='{}'):
    h=hp(alvo); Ga("await G.atacar(%s,%s,%s.%s,%s)"%(u_(q),u_(alvo),u_(q),arma,opt)); pronto(); return h-hp(alvo)
def arma(k): G("%s.fi.tiros=['%s'];%s.rec.tiro=2;%s.tiroUsado=false;%s.acao=true;%s.ef.tiroArcano={k:'%s'}"%(A,k,A,A,A,A,k))
def tiro(alvo,d,f): d20(*d); faces(*f); r=ataca('Arqueiro',alvo); d20(); semfaces(); return r

# "Once per turn when you fire an arrow from a shortbow or longbow as part of the Attack action"
zera(); arma('debilitante'); vez('Goblin B'); tiro('Goblin B',(15,2),(4,3,3))
confere('fora da própria ação de Atacar (ação preparada, no turno de outro), o tiro não sai', (ef1('Arqueiro','tiroArcano'),G("return %s.rec.tiro"%A),ef1('Goblin B','debilitado')), (True,2,False))

# Banidora: "the target's speed is 0, and it is incapacitated": perde a concentração; quem estava agarrado se solta; o lugar não o alcança enquanto está fora
zera(); vez('Arqueiro'); arma('banimento'); G("%s.conc={magia:'bencao',efeito:'bencao',alvos:[],rodadas:10}"%GB); poe('Cavaleiro',7,5); G("G.poeEf(%s,'agarrado',{fonte:%s})"%(GB,C)); tiro('Goblin B',(15,20,2),(4,))   # 20: mantém a concentração no golpe; 2: falha no Carisma
confere('banido: fora do mapa, sem concentração e sem estar agarrado', (ef1('Goblin B','banido'),G("return !!%s.conc"%GB),ef1('Goblin B','agarrado')), (True,False,False))
G("G.magico().push({tipo:'adagas',zd:1,x:8,z:5,dono:%s,dano:'4d4',tipoD:'cortante',pegou:new Map(),cd:10})"%A); h=hp('Goblin B'); vez('Goblin B'); espera(1200); pronto()
confere('começa e termina o turno fora do campo: a Nuvem de Adagas do lugar não o fere', h-hp('Goblin B'), 0)
confere('"At the end of its next turn, the target reappears in the space it vacated"', (ef1('Goblin B','banido'),U('Goblin B')['x'],U('Goblin B')['z']), (False,8,5))
G("var M=G.magico();for(var i=M.length-1;i>=0;i--)if(M[i].tipo==='adagas')M.splice(i,1)")

# Agarradora: "The target or any creature that can reach it can use its action to remove the brambles with a successful Strength (Athletics) check"
zera(); vez('Arqueiro'); arma('agarradora'); tiro('Goblin B',(15,),(4,3,3)); vez('Goblin C')
it=item('Arrancar os espinhos'); confere('o vizinho do alvo pode arrancar os espinhos', (it and it[0],it and it[1]), (True,'Goblin B'))
d20(20); escolhe('Arrancar os espinhos'); pronto(); d20(); confere('passando no Atletismo, gasta a ação e solta', (ef1('Goblin B','agarradora'),U('Goblin C')['acao']), (False,False))
zera(); vez('Arqueiro'); arma('agarradora'); tiro('Goblin B',(15,),(4,3,3)); vez('Goblin E'); confere('quem não alcança, não', item('Arrancar os espinhos'), None)
vez('Goblin B'); G("%s.acao=false;%s.acaoExtra=true;G.menu()"%(GB,GB)); confere('a ação extra da Velocidade (só Atacar, Disparada, Desengajar, Esconder ou Usar um Objeto) não serve', item('Arrancar os espinhos')[0], False)

# Sedutora: "This effect ends early if the chosen ally attacks the charmed target, deals damage to it, or forces it to make a saving throw"
def seduz(): zera(); vez('Arqueiro'); arma('encantadora'); poe('Arcano',8,6); poe('Cavaleiro',0,0); tiro('Goblin B',(15,2),(4,3,3)); return ef1('Goblin B','enfeiticado')
confere('enfeitiçado pelo Arcano', seduz(), True)
d20(2); ataca('Arcano','Goblin B'); d20(); confere('o Arcano ataca, mesmo errando: acaba', ef1('Goblin B','enfeiticado'), False)
seduz(); G("G.fimSeducao(%s,%s,'pediu uma salvaguarda')"%(GB,C)); confere('um pedido de salvaguarda de outro não acaba', ef1('Goblin B','enfeiticado'), True)
G("%s.slots={1:4};%s.fi.magias=['maos-flamejantes'].concat(%s.fi.magias)"%(E,E,E)); d20(18,18); G("%s.x=%s.px=7"%(E,E)); Ga("await G.conjurar(%s,'maos-flamejantes',null,[8,5])"%E); pronto(); d20()
confere('uma magia do Arcano que pede salvaguarda acaba (aqui também feriu)', ef1('Goblin B','enfeiticado'), False)
zera(); vez('Arqueiro'); arma('encantadora'); poe('Arcano',8,6); G("%s.fi.tracosR0=%s.fi.tracosR||[];%s.fi.tracosR=['Ancestral Feérico']"%(GB,GB,GB)); limpalog(); tiro('Goblin B',(15,[2,3]),(4,3,3))
confere('"advantage on saving throws against being charmed" (elfos) vale contra a Sedutora', logtem('Ancestral Feérico'), True); G("%s.fi.tracosR=%s.fi.tracosR0"%(GB,GB))

# Debilitante: "the damage dealt by its weapon attacks is halved": a metade é do total, não de cada tipo
zera(); vez('Goblin B'); poe('Arcano',8,6); G("%s.ef.debilitado={fonte:%s,ate:{u:%s,quando:'inicio'}}"%(GB,A,A)); d20(19); faces(5,5)
d=ataca('Goblin B','Arcano',"fi.armas[0]&&{nome:'Lâmina',alcance:5,ataque:9,dano:'1d6',tipo:'cortante',dano2:'1d6',tipo2:'fogo',anim:'corpo'}"); d20(); semfaces()
confere('5 de corte + 5 de fogo = 10, metade 5 (e não 2 + 2)', d, 5)

# Buscadora: "choose one creature you have seen in the past minute ... moving around corners if necessary and ignoring cover"
zera(); vez('Arqueiro'); arma('busca'); G("delete %s.ef.tiroArcano;%s.ef.escondido={cd:15,x:8,z:5,r:G.rodada()};G.menu()"%(A,GB))
it=item('Flecha Buscadora: Goblin B'); confere('quem se escondeu há menos de 1 minuto aparece pelo nome (sem marcar a casa no mapa)', (it and it[0],it and it[1]), (True,'escondido'))
confere('não entra na lista dos alvos à vista', G("return G.alvosTiroDireto(%s,'busca').some(function(o){return o.name==='Goblin B'})"%A), False)
h=hp('Goblin B'); d20(3); faces(5,4); escolhe('Flecha Buscadora: Goblin B'); pronto(); d20(); semfaces(); MD=G("return R5.mod(%s.fi.atr.des)"%A)
confere('falha na Destreza: a flecha (5+%d) e 1d6 (4) de energia; "you learn the target\'s current location"'%MD, (h-hp('Goblin B'),ef1('Goblin B','escondido')), (9+MD,False))
G("%s.ef.escondido={cd:15,x:8,z:5,r:G.rodada()-11}"%GB); confere('escondido há mais de 1 minuto (10 rodadas), não', G("return G.buscaEscondidos(%s).length"%A), 0)
