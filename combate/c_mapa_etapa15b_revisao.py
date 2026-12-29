# Revisão da etapa 15, 2ª parte (27/12/2026): invocações, Pacto da Corrente e Recipiente do Gênio pelo texto do Livro do Jogador, do Manual dos Monstros, de Xanathar e de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
SO,ML,LA,LE,TA,GE,CO=[u_(n) for n in ['Sombras','Maldições','Ladrão','Levistus','Talismã','Gênio','Corrente']]
casaDe={n:G("return [%s.x,%s.z]"%(u_(n),u_(n))) for n in N}
def P(n,k): return G('return %s.%s'%(u_(n),k))
def F(js): return G("var f=G.familiarDe(%s);return %s"%(CO,js))
def zera(q,luz='penumbra'):
    G("G.U.forEach(function(u){if(u.forma)G.voltaForma(u)});if(G.familiarDe(%s))G.tiraFamiliar(%s)"%(CO,CO)); ev("__G.luz('%s')"%luz)
    volta(casaDe); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);if(u.fi.brux){u.slots={3:2};u.slotsMax={3:2}}})"); vez(q); G("G.menu()"); limpalog()
def ficha(n,js): G("var u=%s;u.fi=Object.assign({},u.fi,%s)"%(u_(n),js))
def sabe(n,*ids): G("var u=%s;u.fi=Object.assign({},u.fi,{magias:u.fi.magias.concat(%s)})"%(u_(n),json.dumps(list(ids))))
def junto(a,b,dx=1,dz=0): G("var a=%s,g=%s;g.x=g.px=a.x+(%d);g.z=g.pz=a.z+(%d);g.py=G.H(g.x,g.z);G.checaVisao()"%(u_(a),u_(b),dx,dz))
def lance(rot,alvo=None):
    G("G.menu()"); r=ev("__G.escolhe(%s)"%json.dumps(rot)); espera(250)
    if alvo: tocaU(alvo)
    pronto(); return r
def tem(rot): G("G.menu()"); r=item(rot); return bool(r and r[0])
def ataca(a,b,*d,i=0): d20(*(d or (19,19))); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[%d])"%(u_(a),u_(b),u_(a),i)); pronto(); d20()
def fere(b,q,tipo,a=None,opt='null'): Ga("await G.dano(%s,%s,'%s',%s,%s)"%(b if '(' in b else u_(b),q,tipo,u_(a) if a else 'null',opt)); pronto()
def salva(n,atr,cd,extra='{}'): Ga("window.__s=await G.salvaguarda(%s,'%s',%d,'teste',%s)"%(u_(n),atr,cd,extra)); pronto(); return ev("window.__s")
ev("__G.reacoes('sempre')")

# ---------- Um com as Sombras: "When you are in an area of dim light or darkness, you can use your action to become invisible until you move or take an action or a reaction"
def nas_sombras():
    """invisível desde o turno anterior, com a vez e a ação livre"""
    zera('Sombras'); lance('Um com as Sombras'); fim('Sombras'); vez('Sombras'); G("G.menu()"); return ef1('Sombras','invisivel')
for ac in ['Esquivar','Desengajar','Disparada']:
    a=nas_sombras(); lance(ac); confere(ac+' é uma ação: volta a ser visto', [a,ef1('Sombras','invisivel'),P('Sombras','acao')], [True,False,False])
a=nas_sombras(); poe('Maldições',1,2); G("G.menu()"); r=[m for m in ev("__G.menu()") if m.startswith('Ajudar')]; lance(r[0]) if r else None
if r and G("return %s.acao"%SO): tocaU('Maldições'); pronto()
G("G.menu()"); confere('Ajudar também', [bool(r),P('Sombras','acao'),ef1('Sombras','invisivel')], [True,False,False]); raiz()
a=nas_sombras(); escolhe('Preparar'); escolhe('Adaga'); pronto(); confere('e Preparar', [a,P('Sombras','acao'),ef1('Sombras','invisivel')], [True,False,False]); raiz()
a=nas_sombras(); sabe('Sombras','bruxaria'); opcao('for'); lance('Bruxaria','Goblin B'); confere('ação bônus não é ação: continua invisível', [P('Sombras','bonus'),ef1('Goblin B','bruxaria'),ef1('Sombras','invisivel')], [False,True,True])
a=nas_sombras(); poe('Goblin B',8,8); poe('Goblin C',9,8); d20(12,12,12,12); escolhe('Rajada Mística'); tocaU('Goblin F'); tocaU('Goblin F'); pronto(); d20(); confere('o primeiro raio sai com vantagem e ela volta a ser vista (decisão de 28/12/2026)', [ef1('Sombras','invisivel'),logtem('volta a ser vist'),logtem('acerta Goblin F'),logtem('vantagem')], [False,True,True,True])
a=nas_sombras(); vez('Goblin B'); G("%s.reacao=true"%SO); d20(15); Ga("var g=%s,c=G.caminhosDe(g)['4,3'];await G.andar(g,c)"%u_('Goblin B')); pronto(); d20(); confere('a reação (ataque de oportunidade) também acaba', [a,P('Sombras','reacao'),ef1('Sombras','invisivel')], [True,False,False])
# perder a ação não é usá-la: a maldição que rouba a ação e ficar incapacitado
zera('Sombras'); lance('Um com as Sombras'); fim('Sombras'); G("G.poeEf(%s,'maldicao',{k:'agir',cd:30,fonte:%s},true)"%(SO,u_('Goblin B'))); vez('Sombras'); G("G.menu()"); confere('ação perdida para a maldição não é ação usada', [P('Sombras','acao'),ef1('Sombras','invisivel')], [False,True])
nas_sombras(); G("G.poeEf(%s,'atordoado',{fonte:%s});G.menu()"%(SO,u_('Goblin B'))); confere('atordoado perde a ação, mas segue escondido nas sombras', [P('Sombras','acao'),ef1('Sombras','invisivel')], [False,True])
# "dim light or darkness": de dia não; na Escuridão mágica, sim
zera('Sombras','dia'); a=tem('Um com as Sombras'); sabe('Levistus','escuridao'); vez('Levistus'); conj('Levistus','escuridao',None,casaDe['Sombras']); vez('Sombras'); confere('de dia não dá; dentro da Escuridão, dá', [a,tem('Um com as Sombras')], [False,True])

# ---------- Manto de Moscas: "advantage on Charisma (Intimidation) checks but disadvantage on all other Charisma checks. Any other creature that starts its turn in the aura takes poison damage"
zera('Sombras'); vt=lambda ex: G("return G.vantTeste(%s,'car',%s)"%(SO,ex)); a=[vt("{per:'intimidacao'}"),vt("{per:'persuasao'}"),vt('null')]; lance('Manto de Moscas')
confere('vantagem em Intimidação, desvantagem nos outros testes de Carisma (Contramágica, Dissipar)', [a,[vt("{per:'intimidacao'}"),vt("{per:'persuasao'}"),vt('null'),G("return G.vantTeste(%s,'sab',null)"%SO)]], [[0,0,0],[1,-1,-1,0]])
car=G("return %s.fi.brux.car"%SO); poe('Maldições',1,2); h=hp('Maldições'); Ga("await G.inicioDeTurno(%s)"%ML); pronto(); confere('"any other creature": o aliado também', h-hp('Maldições'), car)
h=hp('Sombras'); vez('Sombras'); confere('o próprio bruxo, não', h-hp('Sombras'), 0)
lance('Dispensar o Manto de Moscas') if item('Dispensar o Manto de Moscas') else [lance(m) for m in ev("__G.menu()") if 'Moscas' in m and '(x)' not in m][:1]
confere('"or you dismiss it as a bonus action"', [ef1('Sombras','moscas'),P('Sombras','bonus')], [False,False])

# ---------- Maldição Enlouquecedora: "psychic damage to the cursed target and each creature of your choice that you can see within 5 feet of it"
def enlouquece(efeito,op,alvo='Goblin E'):
    zera('Maldições'); G("G.poeEf(%s,'maldicao',{k:'dano',fonte:%s},true);G.poeEf(%s,%s)"%(u_('Goblin D'),ML,u_(alvo),efeito)); opcao(*op); lance('Maldição Enlouquecedora','Goblin D'); opcao()
    return [200-hp('Goblin D'),200-hp('Goblin E')]
car=G("return %s.fi.brux.car"%ML)
confere('vizinho dormindo: dá para deixar de fora', enlouquece("'dormindo',{fonte:%s}"%ML,['sem']), [car,0])
confere('ou ferir assim mesmo, e ele acorda', [enlouquece("'dormindo',{fonte:%s}"%ML,['todos']),ef1('Goblin E','dormindo')], [[car,car],False])
confere('o mesmo com quem está sob o Padrão Hipnótico', enlouquece("'incapacitado',{fonte:%s,padrao:1}"%ML,['sem']), [car,0])
confere('sem nada a perder, não pergunta: pega todos', enlouquece("'lento',{}",['sem']), [car,car])
zera('Maldições'); G("G.poeEf(%s,'maldicao',{k:'dano',fonte:%s},true)"%(u_('Goblin D'),ML)); poe('Goblin E',11,9); poe('Sombras',6,6); h=hp('Sombras'); lance('Maldição Enlouquecedora','Goblin D'); confere('"of your choice": o aliado ao lado fica de fora', [200-hp('Goblin D'),h-hp('Sombras')], [car,0])

# ---------- Tumba de Levistus: "10 temporary hit points per warlock level, which take as much of the triggering damage as possible [...] These effects, including any remaining temporary hit points, all end when the ice melts"
def tumba(q,tipo='frio',pvt=0): G("var u=%s;u.hp=30;u.pvt=%d;u.pvtDe=null;u.reacao=true"%(LE,pvt)); fere('Levistus',q,tipo,'Goblin H')
zera('Goblin H'); tumba(20); confere('50 PV temporários no 5º nível, que seguram o próprio golpe', [hp('Levistus'),P('Levistus','pvt'),P('Levistus','rec.tumba'),P('Levistus','reacao')], [30,30,0,False])
confere('"your speed is reduced to 0, and you are incapacitated"', G("return [G.casas(%s),G.podeAgir(%s)]"%(LE,LE)), [0,False])
fere('Levistus',5,'fogo','Goblin H'); confere('"you gain vulnerability to fire damage"', P('Levistus','pvt'), 20)
a=ef1('Levistus','tumba'); vez('Levistus'); confere('derrete no fim do próximo turno (que passa sozinho: ele não pode agir) e leva os PV que sobraram', [a,ef1('Levistus','tumba'),P('Levistus','pvt'),ev("__G.estado().ativo")!='Levistus'], [True,False,0,True])
zera('Goblin H'); tumba(45); G("G.poePVT(%s,20,null,'Vitalidade Falsa')"%LE); a=P('Levistus','pvt'); vez('Levistus'); confere('PV temporários de outra fonte não derretem com o gelo', [a,ef1('Levistus','tumba'),P('Levistus','pvt')], [20,False,20])
zera('Levistus'); tumba(10); fim('Levistus'); a=ef1('Levistus','tumba'); vez('Levistus'); confere('usada no próprio turno: "the end of your next turn" é o do turno seguinte', [a,ef1('Levistus','tumba')], [True,False])

# ---------- Repreensão do Talismã: "When the wearer of your talisman is hit by an attacker you can see within 30 feet of you, you can use your reaction to deal psychic damage to the attacker equal to your proficiency bonus and push it up to 10 feet away"
def golpeia(dist=1,js=''):
    zera('Goblin I'); poe('Goblin H',11,9); G("var a=%s,g=%s;g.x=g.px=a.x+(%d);g.z=g.pz=a.z;%s;G.checaVisao()"%(TA,u_('Goblin I'),dist,js)); ataca('Goblin I','Talismã')
    return [200-hp('Goblin I'),U('Goblin I')['x']-casaDe['Talismã'][0]]
pb=G("return %s.fi.brux.pb"%TA)
confere('acertou: dano psíquico e 3 m para longe', golpeia(), [pb,3])
f0=G("return %s.fi"%TA); ficha('Talismã',"{imune:['cortante','perfurante','contundente']}"); confere('"is hit": o golpe que não causa dano também conta', golpeia(), [pb,3]); G("var u=%s;u.fi=Object.assign({},u.fi);delete u.fi.imune"%TA)
confere('e o golpe que derruba', [golpeia(js='a.hp=1'),hp('Talismã')], [[pb,3],0])
confere('atacante que o bruxo não vê: não', golpeia(js='G.poeEf(a,"cego",{})')[0], 0)
zera('Goblin I'); junto('Talismã','Goblin I'); d20(1,1); limpalog(); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Goblin I'),TA,u_('Goblin I'))); pronto(); d20(); confere('errou: não', [200-hp('Goblin I'),P('Talismã','reacao')], [0,True])

# ---------- Pacto da Corrente
def fam(k,modo='voo',x=6,z=1):
    G("%s.famModo='%s';G.poeFamiliar(%s,'%s');var f=G.familiarDe(%s);f.x=f.px=%d;f.z=f.pz=%d;f.py=G.H(f.x,f.z);G.checaVisao()"%(CO,modo,CO,k,CO,x,z))
def palco(k,modo='voo'):
    """o familiar em (6,1), o Goblin A ao lado e os outros longe; a vez é do bruxo"""
    zera('Corrente'); poe('Levistus',11,8); poe('Goblin H',11,9); fam(k,modo); poe('Goblin A',7,1); limpalog()
cdB=G("return %s.fi.conjurador.cd"%CO)
# "The familiar's weapon attacks are considered magical [...] If the familiar forces a creature to make a saving throw, it uses your spell save DC [...] flying speed or swimming speed (your choice) of 40 feet"
palco('cr_imp','nado'); confere('Investidura: natação ou voo de 12 m, ataques mágicos e a CD do bruxo', F("[f.fi.nado,f.fi.voo,f.fi.armasFam[0].magica,f.fi.armasFam[0].veneno.cd]"), [40,40,1,cdB])
palco('cr_quasit','voo'); confere('o quasit não voa: ganha 12 m; o Susto também usa a CD do bruxo', F("[f.fi.voo,f.fi.susto.cd]"), [40,cdB])
inv=G("return %s.fi.brux.inv"%CO); G("var u=%s;u.fi=Object.assign({},u.fi,{brux:Object.assign({},u.fi.brux,{inv:[]})})"%CO); palco('cr_imp'); a=F("[f.fi.armasFam[0].veneno.cd,f.fi.armasFam[0].magica||0]"); G("G.menu()"); m=ev("__G.menu()"); G("var u=%s;u.fi=Object.assign({},u.fi,{brux:Object.assign({},u.fi.brux,{inv:%s})})"%(CO,json.dumps(inv)))
confere('sem a Investidura: CD 11 da ficha, ataque comum e nada de ordenar com a ação bônus', [a,any(x.startswith('Ordenar') for x in m),any(x.startswith('Familiar: Ferrão') for x in m)], [[11,0],False,True])
# "forgo one of your own attacks to allow your familiar to use its reaction to make one attack of its own"
palco('cr_imp'); G("G.familiarDe(%s).ef.semReacao={}"%CO); confere('sem reação livre, o familiar não ataca no lugar dele nem entrega toque', [tem('Familiar: Ferrão'),G("return !!G.familiarPara(%s,{alvo:'inimigo',alcance:5})"%CO)], [False,False])
# "When the familiar takes damage, you can use your reaction to grant it resistance against that damage"
def leva(q,tipo,opt='null'):
    G("%s.reacao=true;var f=G.familiarDe(%s);f.hp=f.hpMax=40"%(CO,CO)); fere('G.familiarDe(%s)'%CO,q,tipo,'Goblin A',opt); return [40-F("f.hp"),P('Corrente','reacao')]
palco('cr_imp'); confere('metade de qualquer tipo, com a reação', [leva(11,'trovejante'),leva(11,'psíquico')], [[5,False],[5,False]])
confere('diabrete imune a fogo e resistente a frio: nem pergunta', [leva(10,'fogo'),leva(10,'frio')], [[0,True],[5,True]])
confere('golpe comum ele já resiste; o mágico, a Investidura segura', [leva(10,'cortante','{ataque:true}'),leva(10,'cortante','{ataque:true,magico:true}')], [[5,True],[5,False]])
confere('vale só para aquele dano', [leva(10,'trovejante')[0],(fere('G.familiarDe(%s)'%CO,10,'trovejante','Goblin A'),40-F("f.hp"))[1]], [5,15])
# Diabrete: "Magical darkness doesn't impede the imp's darkvision" (não é a invocação Visão do Diabo)
zera('Corrente','dia'); poe('Goblin H',11,9); fam('cr_imp'); sabe('Levistus','escuridao'); poe('Levistus',11,8); vez('Levistus'); G("%s.x=%s.px=11"%(LE,LE)); conj('Levistus','escuridao',None,[8,2])
L=lambda k: F("[G.luzPara(f,8,1,null),G.luzPara(%s,8,1,null)]"%CO)
a=L(0); fam('cr_quasit'); confere('na Escuridão o diabrete vê como na penumbra; o quasit e o bruxo não veem', [a,L(0)], [[1,0],[0,0]])
# "a familiar can deliver touch spells: it must use its reaction [...] as if it had cast the spell" e "Invisibility. The sprite magically turns invisible until it attacks or casts a spell" (o diabrete e o quasit, até atacar)
def entrega(k,id,dado=15):
    palco(k); sabe('Corrente','infligir','toque-arrepiante'); G("var f=G.familiarDe(%s);G.poeEf(f,'invisivel',{fonte:f,fere:1,conc:true},true);f.conc={magia:'invisibilidade',efeito:'invisivel',alvos:[f],rodadas:0};%s.pvt=0"%(CO,CO)); d20(dado,dado); conj('Corrente',id,'Goblin A'); d20(); return [logtem('entrega o toque'),F("!!f.ef.invisivel")]
confere('entregar um toque que é ataque acaba com a invisibilidade (sprite e diabrete)', [entrega('cr_sprite','infligir'),entrega('cr_imp','infligir')], [[True,False],[True,False]])
# Resistência à Magia: "advantage on saving throws against spells and other magical effects" (diabrete, quasit e pseudodragão; a sprite não tem)
def rm(k):
    palco(k); d20([3,17]); Ga("window.__s=await G.salvaguarda(G.familiarDe(%s),'des',12,'teste',{contra:'magia'})"%CO); pronto(); d20(); return logtem('Resistência à Magia')
confere('Resistência à Magia nos três que a têm', [rm(k) for k in ['cr_imp','cr_quasit','cr_pseudodragon','cr_sprite']], [True,True,True,False])
# Pseudodragão: "must succeed on a DC 11 Constitution saving throw or become poisoned for 1 hour. If the saving throw fails by 5 or more, the target falls unconscious"; sprite: "If its saving throw result is 5 or lower"
def veneno(k,i,tot):
    G("var g=%s;g.hp=200;g.ef={}"%u_('Goblin A')); d20(tot-G("return %s.fi.salvBonus.con"%u_('Goblin A'))); Ga("var f=G.familiarDe(%s);await G.efeitosDoGolpe(f,%s,f.fi.armasFam[%d])"%(CO,u_('Goblin A'),i)); pronto(); d20(); return [ef1('Goblin A','envenenado'),ef1('Goblin A','dormindo')]
palco('cr_pseudodragon'); confere('pseudodragão: falhar por 4 envenena; por 5, derruba', [veneno('cr_pseudodragon',1,cdB),veneno('cr_pseudodragon',1,cdB-4),veneno('cr_pseudodragon',1,cdB-5)], [[False,False],[True,False],[True,True]])
palco('cr_sprite'); confere('sprite: total 6 envenena; 5 ou menos, derruba', [veneno('cr_sprite',1,6),veneno('cr_sprite',1,5)], [[True,False],[True,True]])
# "or until another creature takes an action to shake it awake"
zera('Maldições'); poe('Sombras',1,5); G("G.poeEf(%s,'envenenado',{fonte:%s});G.poeEf(%s,'dormindo',{fonte:%s})"%(SO,u_('Goblin B'),SO,u_('Goblin B'))); limpalog(); lance('Acordar Sombras'); confere('sacudir quem dorme ao lado gasta a ação e acorda; o veneno e a queda ficam', [ef1('Sombras','dormindo'),ef1('Sombras','envenenado'),ef1('Sombras','caido'),P('Maldições','acao')], [False,True,True,False])
zera('Maldições'); G("G.poeEf(%s,'dormindo',{})"%SO); poe('Sombras',1,3); G("G.menu()"); confere('longe, não', item('Acordar Sombras'), None)
# Susto (1/dia): volta no descanso longo, e só o quasit o tem
palco('cr_quasit'); a=F("f.rec.susto"); confere('Susto: um por descanso longo', [a,G("return G.B5.volta(G.familiarDe(%s).fi,'susto')"%CO)], [1,'longo'])
palco('cr_cat'); confere('o gato não tem Susto', F("f.rec.susto===undefined"), True)
# Dádiva dos Eternos: "treat any dice rolled to determine the hit points you regain as having rolled their maximum value"; o registro da poção diz a cura que saiu
palco('cr_imp'); G("%s.hp=1;%s.rec.pocao=1;G.menu()"%(CO,CO)); faces(1,1); limpalog(); lance([m for m in ev("__G.menu()") if 'oção' in m][0],'Corrente'); semfaces(); confere('poção com o familiar por perto: 2d4 no máximo + 2', [hp('Corrente'),logtem('+10 PV')], [11,True])
palco('cr_imp'); poe('Corrente',0,9); fam('cr_imp',x=11,z=0); G("var f=G.familiarDe(%s);f.fi=Object.assign({},f.fi)"%CO); confere('a menos de 30 m ainda vale', G("return G.curaMax(%s,{faces:[{f:8,v:2}]},2)"%CO), 8)
G("G.tiraFamiliar(%s)"%CO); confere('sem familiar, o dado vale o que saiu', G("return G.curaMax(%s,{faces:[{f:8,v:2}]},2)"%CO), 2)

# ---------- Recipiente do Gênio: "The vessel's AC equals your spell save DC. Its hit points equal your warlock level plus your proficiency bonus, and it is immune to poison and psychic damage"
def entra(js=''):
    zera('Gênio'); G("var u=%s;u.hp=20;%s"%(GE,js)); lance('Entrar no recipiente'); limpalog(); return G("return !!(%s.forma&&%s.forma.vaso)"%(GE,GE))
cdG=G("return %s.fi.conjurador.cd"%GE); nv=G("return %s.fi.brux.nv+%s.fi.brux.pb"%(GE,GE))
confere('CA e PV do recipiente', [entra(),G("return [G.ca(%s),%s.hp]"%(GE,GE))], [True,[cdG,nv]])
fere('Gênio',4,'psíquico','Goblin J'); fere('Gênio',4,'veneno','Goblin J'); confere('imune a veneno e psíquico', hp('Gênio'), nv)
G("var u=%s;G.poeEf(u,'escudoFe',{});G.poeEf(u,'esquiva',{})"%GE); confere('a CA é a do objeto, sem bônus de quem está dentro', G("return G.ca(%s)"%GE), cdG)
entra("u.conc={magia:'bruxaria',efeito:'bruxaria',alvos:[%s],rodadas:10}"%u_('Goblin J')); d20(1); fere('Gênio',3,'cortante','Goblin J'); d20(); confere('golpe no recipiente não fere quem está dentro: sem teste de concentração', [nv-hp('Gênio'),P('Gênio','conc')!=None,logtem('oncentração')], [3,True,False])
G("var u=%s;u.rec.tumba=1;u.fi=Object.assign({},u.fi,{brux:Object.assign({},u.fi.brux,{inv:u.fi.brux.inv.concat(['tumba-levistus'])})});u.reacao=true"%GE); fere('Gênio',2,'cortante','Goblin J'); confere('nem reação ao dano', [ef1('Gênio','tumba'),P('Gênio','reacao')], [False,True])
# "Objects always fail Strength and Dexterity saving throws, and they are immune to effects that require other saves" (Livro do Jogador, p. 185)
entra(); d20(20,20,20,20); confere('objeto: falha sempre em Força e Destreza; o resto não o afeta', [salva('Gênio','des',5),salva('Gênio','for',5),salva('Gênio','con',30),salva('Gênio','sab',30)], [False,False,True,True]); d20()
sabe('Levistus','bola-fogo'); entra(); vez('Levistus'); faces(*[1]*8); d20(20); conj('Levistus','bola-fogo',None,casaDe['Gênio']); semfaces(); d20(); confere('Bola de Fogo (8 de dano) quebra o recipiente de 8 PV; quem estava dentro sai ileso, na casa dele', [G("return !!%s.forma"%GE),hp('Gênio'),[U('Gênio')['x'],U('Gênio')['z']]], [False,20,casaDe['Gênio']])
entra(); fere('Gênio',500,'fogo','Goblin J'); confere('o que passa dos PV do recipiente não chega a quem está dentro', [hp('Gênio'),P('Gênio','morto'),logtem('se quebra')], [20,False,True])
entra(); sabe('Talismã','curar'); poe('Talismã',casaDe['Gênio'][0],casaDe['Gênio'][1]-1); G("%s.hp=2"%GE); confere('objeto não é curado nem ajudado; inimigo pode atacá-lo', [G("return G.alvosValidos(%s,{tipo:'magia',id:'curar'}).indexOf(%s)>=0"%(TA,GE)),(junto('Gênio','Goblin J'),G("return G.alvosValidos(%s,{tipo:'arma',arma:%s.fi.armas[0]}).indexOf(%s)>=0"%(u_('Goblin J'),u_('Goblin J'),GE)))[1]], [False,True])
G("G.poeEf(%s,'lento',{fonte:%s});G.voltaForma(%s)"%(GE,u_('Goblin J'),GE)); confere('o que pega no recipiente fica nele', ef1('Gênio','lento'), False)
# as condições de quem está dentro não são do objeto: nem a invisibilidade e o Nublar o escondem, nem a cegueira dá vantagem contra ele
v0="var v=G.vantagemDe(%s,%s,%s.fi.armas[0],false);return [v.pos,v.neg,G.ve(%s,%s)]"%(u_('Goblin J'),GE,u_('Goblin J'),u_('Goblin J'),GE)
zera('Gênio'); junto('Gênio','Goblin J'); G("G.poeEf(%s,'nublar',{fonte:%s});G.poeEf(%s,'cego',{fonte:%s})"%(GE,GE,GE,u_('Goblin J'))); a=G(v0); G("var u=%s;u.ef.invisivel={fonte:u,mag:1}"%GE); b_=G("return G.ve(%s,%s)"%(u_('Goblin J'),GE)); lance('Entrar no recipiente'); confere('no recipiente não contam o Nublar, a cegueira nem a Invisibilidade de quem entrou', [bool(a[0]),bool(a[1]),b_,G(v0)], [True,True,False,[[],[],True]])
# "you can magically vanish": nada segura quem sumiu
zera('Gênio'); junto('Gênio','Goblin J'); G("G.poeEf(%s,'agarrado',{fonte:%s,cd:12});G.poeEf(%s,'impedido',{fonte:%s,vinhas:{cd:12,so:1}})"%(GE,u_('Goblin J'),GE,u_('Goblin J'))); lance('Entrar no recipiente'); a=[ef1('Gênio','agarrado'),ef1('Gênio','impedido')]; G("G.voltaForma(%s)"%GE); confere('entrar solta do agarrão e do que prendia', [a,[ef1('Gênio','agarrado'),ef1('Gênio','impedido')]], [[False,False],[False,False]])
# "you can use a bonus action to leave [...] you appear in the unoccupied space closest to it": a casa do próprio recipiente, mesmo cercado
entra(); x,z=casaDe['Gênio']; gs=[n for n in N if n.startswith('Goblin')]; k=0
for dx in (-1,0,1):
    for dz in (-1,0,1):
        if dx or dz: poe(gs[k],x+dx,z+dz); k+=1
vez('Gênio'); lance('Sair do recipiente'); confere('cercado, sai na casa do recipiente, com a ação bônus', [G("return !!%s.forma"%GE),[U('Gênio')['x'],U('Gênio')['z']],P('Gênio','bonus'),P('Gênio','acao')], [False,[x,z],False,True])
# lá dentro: só sair e beber a própria poção, que cura quem bebe
entra("u.rec.pocao=1;u.mov=2"); m=[i.replace(' (x)','') for i in ev("__G.menu()")]; confere('o menu de dentro', m, ['Sair do recipiente','Poção de Cura','Encerrar turno']); vez('Gênio'); G("G.menu()"); faces(2,2); lance('Poção de Cura'); semfaces(); confere('a poção cura quem está dentro, não o recipiente', [P('Gênio','forma.hp'),hp('Gênio'),P('Gênio','rec.pocao'),P('Gênio','acao')], [26,nv,0,False])
lance('Sair do recipiente'); confere('e sai com esses PV', hp('Gênio'), 26)
zera('Gênio'); G("%s.mov=2"%GE); lance('Entrar no recipiente'); lance('Sair do recipiente'); confere('entrar e sair no mesmo turno não devolve o movimento gasto', P('Gênio','mov'), 2)
# Voltar e refazer a jogada devolvem a ficha certa
zera('Gênio'); G("%s.hp=20;G.menu()"%GE); lance('Entrar no recipiente'); a=[hp('Gênio'),P('Gênio','rec.vaso')]; ev("document.getElementById('bVolta').click()"); espera(500); b_=[G("return !!%s.forma"%GE),hp('Gênio'),P('Gênio','rec.vaso'),P('Gênio','acao')]; ev("document.getElementById('bRefaz').click()"); espera(500)
confere('voltar e refazer a jogada', [a,b_,[G("return !!(%s.forma&&%s.forma.vaso)"%(GE,GE)),hp('Gênio'),G("return G.ca(%s)"%GE)]], [[nv,0],[False,20,1,True],[True,nv,cdG]])
# o Manto de Moscas não atravessa o recipiente
entra("G.poeEf(u,'moscas',{fonte:u},true)"); junto('Gênio','Goblin J'); h=hp('Goblin J'); Ga("await G.inicioDeTurno(%s)"%u_('Goblin J')); pronto(); confere('de dentro do recipiente as moscas não alcançam ninguém', h-hp('Goblin J'), 0)

# ---------- à vontade: "without expending a spell slot"; quem também conhece a magia pela classe (o Imortal, a Vitalidade Falsa) ainda pode gastar o espaço
zera('Maldições'); G("G.menu()"); r=item('Vitalidade Falsa'); confere('o menu diz que é à vontade', [bool(r and 'à vontade' in r[1]),bool(r and 'à vontade' in r[2])], [True,True])
confere('só pela invocação: 1º círculo e nada mais', G("return [%s.fi.aVontade['vitalidade-falsa'],G.circulosPossiveis(%s,'vitalidade-falsa')]"%(ML,ML)), [1,[1]])
G("%s.fi=Object.assign({},%s.fi,{aVontade:{'vitalidade-falsa':2}})"%(ML,ML)); faces(1); conj('Maldições','vitalidade-falsa',circ=3); a=[P('Maldições','pvt'),P('Maldições','slots')['3']]; semfaces()
G("%s.pvt=0;%s.acao=true;%s.magiaAcao=false"%(ML,ML,ML)); faces(1); conj('Maldições','vitalidade-falsa',circ=1); semfaces(); confere('conhece as duas: no 3º círculo gasta o espaço (+10); no 1º, à vontade', [a,[P('Maldições','pvt'),P('Maldições','slots')['3']]], [[15,1],[5,1]])
# "You can cast bane/slow once using a warlock spell slot. You can't do so again until you finish a long rest"
zera('Ladrão'); G("G.menu()"); r=item('Perdição'); d20(2,2,2); conj('Ladrão','perdicao','Goblin F'); d20(); G("%s.acao=true;%s.magiaAcao=false;G.menu()"%(LA,LA)); r2=item('Perdição'); confere('o menu conta o uso; gasto, não repete', [bool(r and '1×' in r[1]),bool(r2 and r2[0]),P('Ladrão','slots')['3']], [True,False,1])
tela('e15b_revisao')

# ---------- Servo Homúnculo (artífice, Caldeirão de Tasha, p. 21-22)
AR=u_('Artífice'); HO='%s.homU'%AR; DE='%s.compU'%AR
def zeraA(q='Artífice'):
    """todos nos postos, o homúnculo à direita do artífice e o defensor abaixo, inteiros"""
    zera(q); G("var a=%s,h=%s,d=%s;[[h,a.x+1,a.z],[d,a.x,a.z+1]].forEach(function(p){var u=p[0];u.x=u.px=p[1];u.z=u.pz=p[2];u.hp=u.hpMax=u.fi.pv;u.ef={};u.morto=false;u.fora=false;u.reacao=true});h.ef.voo={pes:30,nat:1};a.slots={1:4,2:2};a.slotsMax={1:4,2:2};G.checaVisao()"%(AR,HO,DE)); poe('Goblin G',11,0); poe('Goblin F',10,0); vez(q); G("G.menu()"); limpalog()
nvA,intA,pbA=G("var a=%s;return [a.fi.nivel,R5.mod(a.fi.atr.int),a.fi.prof]"%AR); zeraA()
confere('a ficha do bloco: CA 13, PV 1 + Int + nível, 6 m e voo de 9 m, Destreza com proficiência, veneno', G("var h=%s,f=h.fi;return [G.ca(h),h.hpMax,f.desloc,f.voo,f.salvBonus.des,f.per.percepcao,f.per.furtividade,f.pp,f.imune,f.imuneCond,f.escuro]"%HO), [13,1+intA+nvA,20,30,2+pbA,2*pbA,2+pbA,10+2*pbA,['veneno'],['exaustao','envenenado'],60])
confere('Golpe de Força: ataque mágico do artífice, 9 m, 1d4 + proficiência de energia', G("var a=%s.fi.armas[0];return [a.ataque,a.distancia,a.dano,a.tipo]"%HO), [pbA+intA,[30,30],'1d4+%d'%pbA,'energia'])
# "it takes its turn immediately after yours. It can move and use its reaction on its own, but the only action it takes on its turn is the Dodge action, unless you take a bonus action on your turn to command it"
G("%s.bonus=true;G.menu()"%AR); m=ev("__G.menu()"); escolhe('Homúnculo: Disparada'); pronto(); G("G.menu()"); m2=ev("__G.menu()"); confere('uma ação bônus, uma ordem: ou ele, ou o Defensor', [[x in m for x in ['Comandar: Golpe de Força','Comandar: Pancada de Força']],[x in m2 for x in ['Comandar: Golpe de Força','Comandar: Pancada de Força','Defensor: Disparada']]], [[True,True],[False,False,False]])
zeraA(); vez(G("return %s.name"%HO)); confere('sem ordem, na vez dele só anda e se esquiva', [G("return !!%s.ef.esquiva"%HO),bool(item('Golpe de Força') and item('Golpe de Força')[0]),G("return %s.mov"%HO)], [True,False,6])
# "If you are incapacitated, the homunculus can take any action of its choice"
zeraA(); G("G.poeEf(%s,'atordoado',{fonte:%s})"%(AR,u_('Goblin A'))); vez(G("return %s.name"%HO)); confere('com o artífice incapacitado, age por conta própria', bool(item('Golpe de Força') and item('Golpe de Força')[0]), True)
# Evasão: "it instead takes no damage if it succeeds on the saving throw, and only half damage if it fails. It can't use this trait if it's incapacitated"
sabe('Levistus','bola-fogo','chama-sagrada'); sabe('Artífice','curar')
def bola(d,js=''):
    zeraA('Levistus'); G("%s.slots={3:2};var h=%s;h.x=h.px=11;h.z=h.pz=9;h.hp=h.hpMax=60;%s"%(LE,HO,js)); poe('Goblin H',0,0); faces(*[4]*8); d20(d); limpalog(); conj('Levistus','bola-fogo',None,[11,9]); semfaces(); d20(); return G("return 60-%s.hp"%HO)
r=[bola(20)]; semEsc=not logtem('o escudo segura tudo'); r+=[bola(1),bola(20,"G.poeEf(h,'atordoado',{fonte:%s})"%LE)]; confere('Bola de Fogo de 32: passou, nada; falhou, 16; incapacitado, 32 inteiros', [r,semEsc], [[0,16,32],True])
zeraA('Levistus'); G("var h=%s;h.x=h.px=8;h.z=h.pz=0;h.hp=h.hpMax=60"%HO); faces(8,8); d20(1); G("G.checaVisao()"); Ga("await G.conjurar(%s,'chama-sagrada',%s)"%(LE,HO)); pronto(); semfaces(); d20(); confere('Chama Sagrada não é "half damage": a Evasão não ajuda', G("return 60-%s.hp"%HO), 16)
# Canalizar Magia (reação): "delivers a spell you cast that has a range of touch. The homunculus must be within 120 feet of you"; Curar Ferimentos: "no effect on undead or constructs"
def alcA(id='curar'): return G("return G.alvosValidos(%s,{tipo:'magia',id:'%s'}).map(function(o){return o.name})"%(AR,id))
zeraA(); G("var h=%s;h.x=h.px=11;h.z=h.pz=9;%s.hp=1;G.checaVisao()"%(HO,LE)); poe('Levistus',10,9); poe('Goblin H',0,0); a=alcA(); faces(5); limpalog(); conj('Artífice','curar','Levistus'); semfaces()
confere('entrega o toque longe do artífice, com a reação dele', [a,hp('Levistus'),G("return %s.reacao"%HO),logtem('entrega o toque')], [['Levistus'],1+5+intA,False,True])
G("%s.hp=1"%LE); confere('sem a reação, não entrega', alcA(), [])
zeraA(); G("%s.hp=1;%s.hp=1;%s.hp=1"%(HO,DE,AR)); sabe('Artífice','palavra','palavra-massa'); confere('magia de cura não tem efeito em constructo', [alcA('curar'),alcA('palavra'),alcA('palavra-massa')], [['Artífice']]*3)
# "If you or the homunculus dies, it vanishes, leaving its heart in its space"
zeraA(); Ga("await G.dano(%s,99,'fogo',null)"%HO); pronto(); espera(1800); G("G.menu()"); confere('morto, some e deixa a gema', [G("return [%s.morto,%s.fora]"%(HO,HO)),logtem('a gema que era o coração'),any('Homúnculo' in x for x in ev("__G.menu()")),any('Defensor' in x for x in ev("__G.menu()"))], [[True,True],True,False,True])
zeraA(); G("var a=%s;a.mortes={s:0,f:2};a.hp=0"%AR); limpalog(); Ga("await G.dano(%s,99,'fogo',null)"%AR); pronto(); espera(1800); confere('e some com a morte do artífice', [G("return [%s.morto,%s.morto,%s.fora]"%(AR,HO,HO)),logtem('a gema que era o coração')], [[True,True,True],True])
print('fim homúnculo')
