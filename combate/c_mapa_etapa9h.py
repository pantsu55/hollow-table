# Mapa de teste da etapa 9 (8ª parte): Tempestade de Granizo, Sinal de Esperança, Fortaleza do Intelecto e Flecha Relâmpago
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(0,5),'Guerreiro':(1,5),'Goblin A':(5,5),'Goblin B':(9,5),'Goblin C':(9,7),'Patrulheira':(0,7)}
confere('elenco', list(N), ['Maga','Guerreiro','Goblin A','Goblin B','Goblin C','Patrulheira'])
confere('as magias estão na ficha da Maga e da Patrulheira', (G("return %s.fi.magias"%u_('Maga')),G("return %s.fi.magias"%u_('Patrulheira'))), (['tempestade-granizo','sinal-esperanca','fortaleza-intelecto','flecha-relampago'],['flecha-relampago']))
s3=3
def noCirculo(id,campo,c): return G("var u=%s;u.circEsc={id:'%s',c:%d};var x=G.mgDe(u,'%s').%s;u.circEsc=null;return x"%(u_('Maga'),id,c,id,campo))
def caido(n): return ef1(n,'caido')
def alto(n,niveis): G("%s.ef.levita={fonte:%s,alt:%d}"%(u_(n),u_('Maga'),niveis))   # 1 nível = 0,75 m
def granizo(x,z,*dados):
    vez('Maga'); d20(*dados); conj('Maga','tempestade-granizo',None,[x,z]); d20()

# ---------------- Tempestade de Granizo ----------------
# "exposed flames in the area are doused": tocha na mão, tocha no chão e fogo; a lanterna, fechada, não
volta(P); G("%s.luzes=[{tipo:'tocha'}];%s.luzes=[{tipo:'lanterna'}];G.luzChao.push({x:10,z:4,tipo:'tocha',dono:null});G.acende(11,4)"%(u_('Goblin B'),u_('Goblin C')))
granizo(13,5,20,20,20,20)
def tipos(n): return G("return (%s.luzes||[]).map(function(l){return l.tipo})"%u_(n))
confere('apaga as chamas expostas da área; a lanterna continua', (tipos('Goblin B'),tipos('Goblin C'),G("return G.luzChao.filter(function(l){return l.tipo==='tocha'}).length"),G("return Object.keys(G.FOGO).length")), ([],['lanterna'],0,0))
confere('concentração, espaço e raio de 12 m', G("return [%s.conc.zona,%s.slots[3],!!G.granizoEm(5,5),!!G.granizoEm(4,5)]"%(u_('Maga'),u_('Maga'))), ['granizo',s3,True,False])
# "The area is heavily obscured", "making it difficult terrain"
confere('área densamente obscurecida: quem está dentro não vê quem está ao lado', G("return G.ve(%s,%s)"%(u_('Goblin B'),u_('Goblin C'))), False)
vez('Goblin B'); G("%s.mov=6;delete %s.ef.caido"%((u_('Goblin B'),)*2)); confere('terreno difícil: cada casa custa 2', custo('Goblin B',9,4), 2)
# "starts its turn there, it must make a Dexterity saving throw. On a failed save, it falls prone"
G("G.proxRodada()"); d20(1); vez('Goblin B'); confere('começa o turno no gelo e falha: cai', caido('Goblin B'), True)
G("G.proxRodada();delete %s.ef.caido"%u_('Goblin B')); d20(20); vez('Goblin B'); confere('passou: fica de pé', caido('Goblin B'), False)
# "enters the spell's area for the first time on a turn"
G("G.proxRodada()"); poe('Goblin A',4,5); d20(); vez('Goblin A'); G("%s.mov=6"%u_('Goblin A')); d20(1); Ga("await G.andar(%s,G.caminhosDe(%s)['5,5'])"%(u_('Goblin A'),u_('Goblin A'))); pronto()
confere('entra andando e falha: cai', (caido('Goblin A'),U('Goblin A')['x']), (True,5))
# "If a creature starts its turn in the area and is concentrating on a spell, the creature must make a successful Constitution saving throw against your spell save DC"
cd=G("return G.cjDe(%s,'tempestade-granizo').cd"%u_('Maga')); con=G("return %s.fi.salvBonus.con"%u_('Goblin B'))
def concentra(dado):
    G("G.proxRodada();delete %s.ef.caido;%s.conc={magia:'bencao',efeito:'bencao',alvos:[],rodadas:10}"%((u_('Goblin B'),)*2)); d20(20,dado); vez('Goblin B'); return G("return !!%s.conc"%u_('Goblin B'))
confere('concentrado: um a menos que a CD da Maga (%d) perde a concentração; a CD mantém'%cd, (concentra(cd-1-con),concentra(cd-con)), (False,True))
G("%s.conc=null"%u_('Goblin B'))
# cilindro de 6 m de altura
d20(); vez('Goblin C')   # o primeiro turno dele na tempestade está pago (regra da casa)
for niv,quer in ((7,True),(8,False)):
    G("G.proxRodada();delete %s.ef.caido"%u_('Goblin C')); alto('Goblin C',niv); d20(1); vez('Goblin C')
    confere('a %s m de altura, o granizo %s'%(('%g'%(niv*.75)).replace('.',','),'alcança' if quer else 'não alcança'), ev('window.__fila.length')==0, quer)
G("delete %s.ef.levita"%u_('Goblin C')); d20()
G("G.fimConc(%s,'t')"%u_('Maga')); confere('acabando a concentração, somem o gelo e a neblina', (G("return !!G.granizoEm(9,5)"),G("return G.ve(%s,%s)"%(u_('Goblin B'),u_('Goblin C')))), (False,True))
# regra da casa (Gabriel, 25/12/2026): surgindo em cima de alguém, a tempestade vale na hora, e o começo do primeiro turno dele está pago (a salvaguarda da concentração, que só existe ali, continua)
def aoConjurar(fere):
    volta(P); G("G.areaSurge(%s)"%('true' if fere else 'false')); granizo(13,5,1,1,1,1); return (caido('Goblin B'),caido('Guerreiro'))
confere('com a regra ligada, quem está na área já escorrega; desligada (o livro), só ao entrar ou começar o turno', (aoConjurar(True),aoConjurar(False)), ((True,False),(False,False)))
aoConjurar(True); G("delete %s.ef.caido;%s.conc={magia:'bencao',efeito:'bencao',alvos:[],rodadas:10}"%((u_('Goblin B'),)*2)); d20(1); vez('Goblin B')
confere('no primeiro turno não faz Destreza de novo; o 1 vai para a concentração, que cai', (caido('Goblin B'),G("return %s.conc"%u_('Goblin B')),ev('window.__fila.length')), (False,None,0))
G("G.proxRodada()"); d20(1); vez('Goblin B'); confere('no turno seguinte, faz: falha e cai', caido('Goblin B'), True)
G("G.areaSurge(true);G.fimConc(%s,'t')"%u_('Maga'))

# ---------------- Sinal de Esperança ----------------
# "Choose any number of creatures within range": sem limite; quem está a mais de 9 m fica de fora
volta(P); poe('Patrulheira',7,5); vez('Maga'); L=G("return G.alvosValidos(%s,{tipo:'magia',id:'sinal-esperanca'}).map(function(o){return o.name})"%u_('Maga'))
confere('alvos: a própria Maga e os aliados a até 9 m', sorted(L), ['Guerreiro','Maga'])
G("%s.hp=1"%u_('Guerreiro')); Ga("await G.conjurar(%s,'sinal-esperanca',null,[%s,%s],null)"%(u_('Maga'),u_('Maga'),u_('Guerreiro'))); pronto()
confere('concentração, espaço e efeito nos dois', (G("return [%s.conc.efeito,%s.slots[3]]"%(u_('Maga'),u_('Maga'))),ef1('Maga','esperanca'),ef1('Guerreiro','esperanca')), (['esperanca',s3],True,True))
# "regains the maximum number of hit points possible from any healing"
mod=G("return R5.mod(%s.fi.atr[G.cjDe(%s,'curar').atr])"%(u_('Maga'),u_('Maga')))
G("%s.acao=true"%u_('Maga')); faces(1); conj('Maga','curar','Guerreiro'); confere('Curar Ferimentos com 1 no d8 cura o máximo: 8 + modificador', hp('Guerreiro')-1, 8+mod)
# "advantage on Wisdom saving throws and death saving throws"
def vant(n,atr): limpalog(); d20([3,18]); ok=Ga("r=await G.salvaguarda(%s,'%s',12,'t')"%(u_(n),atr)); d20(); return ok
confere('vantagem em Sabedoria; em Carisma, não', (vant('Guerreiro','sab'),logtem('(vantagem'),vant('Guerreiro','car'),logtem('(vantagem')), (True,True,False,False))
def morte(*d):
    G("var g=%s;g.hp=0;g.estavel=false;g.mortes={s:0,f:0}"%u_('Guerreiro')); ev("(function(){window.__fd=%s;if(!R5._d){R5._d=R5.d;R5.d=function(n){return n===20&&__fd.length?__fd.shift():R5._d(n)}}})()"%json.dumps(d)); Ga("await G.salvaContraMorte(%s)"%u_('Guerreiro')); pronto(); m=G("return %s.mortes"%u_('Guerreiro')); ev('window.__fd=[]'); return (m['s'],m['f'])
confere('contra a morte, com vantagem: 3 e 15 é sucesso', morte(3,15), (1,0))
G("G.fimConc(%s,'t')"%u_('Maga')); confere('acabando a concentração, o Sinal some e o 3 é falha', (ef1('Guerreiro','esperanca'),morte(3,15)), (False,(0,1)))
G("%s.hp=1;%s.acao=true"%(u_('Guerreiro'),u_('Maga'))); faces(1); conj('Maga','curar','Guerreiro'); confere('sem o Sinal, a cura vale o que rolou', hp('Guerreiro')-1, 1+mod)

# ---------------- Fortaleza do Intelecto ----------------
# "resistance to psychic damage, as well as advantage on Intelligence, Wisdom, and Charisma saving throws"
volta(P); vez('Maga'); conj('Maga','fortaleza-intelecto','Guerreiro')
confere('concentração, espaço e efeito', (G("return [%s.conc.efeito,%s.slots[3]]"%(u_('Maga'),u_('Maga'))),ef1('Guerreiro','fortaleza')), (['fortaleza',s3],True))
h=hp('Guerreiro'); Ga("await G.dano(%s,10,'psíquico',%s)"%(u_('Guerreiro'),u_('Goblin A'))); a=h-hp('Guerreiro'); h=hp('Guerreiro'); Ga("await G.dano(%s,10,'frio',%s)"%(u_('Guerreiro'),u_('Goblin A')))
confere('dano psíquico pela metade; o de frio, inteiro', (a,h-hp('Guerreiro')), (5,10))
confere('vantagem em Int, Sab e Car; não em For, Des e Con', [vant('Guerreiro',k) and logtem('(vantagem') for k in ('int','sab','car','for','des','con')], [True,True,True,False,False,False])

# ---------------- Flecha Relâmpago ----------------
# "The target takes 4d8 lightning damage on a hit, or half as much damage on a miss, instead of the weapon's normal damage": sem o 1d8+4 do arco
def tiro(dado,*fs):
    volta(P); poe('Goblin A',5,5); poe('Goblin B',7,5); poe('Goblin C',8,5); vez('Patrulheira'); G("%s.slots={1:4,2:3,3:2}"%u_('Patrulheira')); conj('Patrulheira','flecha-relampago')
    p=G("return [%s.conc.efeito,%s.slots[3],%s.ef.flechaRel.dano]"%((u_('Patrulheira'),)*3)); d20(dado,1); faces(*fs); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Patrulheira'),u_('Goblin A'),u_('Patrulheira'))); pronto(); return p
est=tiro(15,5,5,5,5,3,4)
confere('ação bônus: concentração, espaço e 4d8', est, ['flechaRel',1,'4d8'])
confere('acertou: 4d8 elétrico (20) no lugar do dano do arco', 200-hp('Goblin A'), 20)
# "each creature within 10 feet of the target must make a Dexterity saving throw", 2d8, metade se passar
confere('quem está a 3 m do alvo e falha sofre 2d8 (7); a 4,5 m, nada', (200-hp('Goblin B'),200-hp('Goblin C')), (7,0))
confere('usada a flecha, a magia e a concentração acabam', (ef1('Patrulheira','flechaRel'),G("return %s.conc"%u_('Patrulheira'))), (False,None))
tiro(2,5,5,5,5,3,4); confere('errou: metade de 4d8 (10), e o clarão sai do mesmo jeito', (200-hp('Goblin A'),200-hp('Goblin B')), (10,7))
confere('4º círculo: 5d8 e 3d8', (noCirculo('flecha-relampago','dano',4),noCirculo('flecha-relampago','dano2',4)), ('5d8','3d8'))
print('FIM')
