# Mapa de teste da etapa 9 (5ª parte): Toque Vampírico, Transferência de Vida, Dissipar Magia, Rogar Maldição e Remover Maldição
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(3,5),'Guerreiro':(4,6),'Goblin A':(4,5),'Goblin B':(9,5)}
confere('elenco', list(N), ['Maga','Guerreiro','Goblin A','Goblin B'])
confere('as magias da etapa estão na ficha da Maga', G("return %s.fi.magias.slice(0,5)"%u_('Maga')), ['toque-vampirico','transferencia-vida','dissipar-magia','rogar-maldicao','remover-maldicao'])
s3=3
def lentidao(circ,*alvos):
    """o Goblin B conjura Lentidão, e todos os alvos falham"""
    G("%s.slots={3:4,4:4};%s.circEsc=%s"%(u_('Goblin B'),u_('Goblin B'),"{id:'lentidao',c:%d}"%circ if circ else 'null'))
    d20(*[1]*len(alvos)); L='[%s]'%','.join(u_(a) for a in alvos)
    Ga("await G.conjurar(%s,'lentidao',%s,null,{alvos:%s})"%(u_('Goblin B'),u_(alvos[0]),L)); d20()
def concB(): return G("return %s.conc&&%s.conc.efeito"%(u_('Goblin B'),u_('Goblin B')))

# ---------------- Toque Vampírico ----------------
# "On a hit, the target takes 3d6 necrotic damage, and you regain hit points equal to half the amount of necrotic damage dealt"
volta(P); vez('Maga'); G("%s.hp=20"%u_('Maga')); d20(15); faces(3,3,3); conj('Maga','toque-vampirico','Goblin A')
confere('9 necrótico, cura 4, concentração e espaço', (hp('Goblin A'),hp('Maga'),G("return [%s.conc.efeito,%s.slots[3]]"%(u_('Maga'),u_('Maga')))), (191,24,['vampirico',s3]))
# "you can make the attack again on each of your turns as an action"
G("%s.acao=true;G.menu()"%u_('Maga')); confere('o item de repetir aparece habilitado', item('Toque Vampírico')[0], True)
d20(15); faces(2,2,2); escolhe('Toque Vampírico'); pronto()
confere('repetir gasta a ação: mais 6 de dano e cura 3, sem espaço', (hp('Goblin A'),hp('Maga'),U('Maga')['acao'],G("return %s.slots[3]"%u_('Maga'))), (185,27,False,s3))
# metade do dano que ele de fato sofreu
G("%s.acao=true;%s.fi.resist=['necrótico'];G.menu()"%(u_('Maga'),u_('Goblin A'))); d20(15); faces(3,3,3); escolhe('Toque Vampírico'); pronto(); G("%s.fi.resist=[]"%u_('Goblin A'))
confere('alvo resistente: sofre 4 e ela só recupera 2', (hp('Goblin A'),hp('Maga')), (181,29))
G("%s.acao=true;G.menu()"%u_('Maga')); d20(2); escolhe('Toque Vampírico'); pronto()
confere('errou: nem dano nem cura', (hp('Goblin A'),hp('Maga')), (181,29))
G("G.fimConc(%s,'t');%s.acao=true;G.menu()"%(u_('Maga'),u_('Maga')))
confere('acabando a concentração, o item de repetir some (fica só a magia)', item('Toque Vampírico')[2].startswith('Ação: '), False)
confere('4º círculo: 4d6', G("var u=%s;u.circEsc={id:'toque-vampirico',c:4};var x=G.mgDe(u,'toque-vampirico').dano;u.circEsc=null;return x"%u_('Maga')), '4d6')

# ---------------- Transferência de Vida ----------------
# "You take 4d8 necrotic damage, which can't be reduced in any way, and one creature regains twice the necrotic damage you take"
volta(P); vez('Maga'); G("%s.hp=1;%s.fi.resist=['necrótico']"%(u_('Guerreiro'),u_('Maga'))); poe('Guerreiro',6,5); m=hp('Maga'); faces(5,5,5,5); conj('Maga','transferencia-vida','Guerreiro'); G("%s.fi.resist=[]"%u_('Maga'))
confere('a Maga sofre 20 mesmo com resistência; o Guerreiro recupera 40', (m-hp('Maga'),hp('Guerreiro')), (20,41))
volta(P); vez('Maga'); G("%s.hp=5"%u_('Maga')); faces(5,5,5,5); conj('Maga','transferencia-vida','Maga')
confere('não dá para usar em si', hp('Maga'), 5)
# sofrer dano pede o teste de concentração: CD 10, ou metade do dano
volta(P); G("%s.hp=1"%u_('Guerreiro')); vez('Maga'); d20(1); conj('Maga','lentidao','Goblin B',None,0,"{alvos:[%s]}"%u_('Goblin B')); G("%s.acao=true"%u_('Maga'))
d20(1); faces(5,5,5,5); conj('Maga','transferencia-vida','Guerreiro')
confere('perdeu 20 PV e falhou em Constituição: a concentração cai', G("return %s.conc"%u_('Maga')), None)
confere('4º círculo: 5d8', G("var u=%s;u.circEsc={id:'transferencia-vida',c:4};var x=G.mgDe(u,'transferencia-vida').dano;u.circEsc=null;return x"%u_('Maga')), '5d8')

# ---------------- Dissipar Magia ----------------
# "Any spell of 3rd level or lower on the target ends"
volta(P); vez('Maga'); lentidao(0,'Guerreiro'); confere('o Guerreiro está lento por magia do Goblin B', (ef1('Guerreiro','lentidao'),concB()), (True,'lentidao'))
conj('Maga','dissipar-magia','Guerreiro')
confere('3º círculo: acaba sozinha, e o Goblin B deixa de se concentrar', (ef1('Guerreiro','lentidao'),concB()), (False,None))
# só no alvo: os outros continuam sob a magia
volta(P); vez('Guerreiro'); lentidao(0,'Guerreiro','Maga'); G("%s.acao=true"%u_('Maga')); d20(5,20); conj('Maga','dissipar-magia','Guerreiro')
confere('dissipada só no Guerreiro: a Maga segue lenta e o Goblin B, concentrado', (ef1('Guerreiro','lentidao'),ef1('Maga','lentidao'),concB()), (False,True,'lentidao'))
# "For each spell of 4th level or higher on the target, make an ability check using your spellcasting ability. The DC equals 10 + the spell's level"
mi=G("return R5.mod(%s.fi.atr[G.cjDe(%s,'dissipar-magia').atr])"%(u_('Maga'),u_('Maga')))
volta(P); vez('Maga'); lentidao(4,'Guerreiro'); d20(13-mi); conj('Maga','dissipar-magia','Guerreiro')
confere('conjurada no 4º círculo: total 13 contra CD 14 não basta', ef1('Guerreiro','lentidao'), True)
G("%s.acao=true"%u_('Maga')); slots(); d20(14-mi); conj('Maga','dissipar-magia','Guerreiro')
confere('total 14: dissipada', ef1('Guerreiro','lentidao'), False)
# "you automatically end the effects of a spell on the target if the spell's level is equal to or less than the level of the spell slot you used"
volta(P); vez('Maga'); lentidao(4,'Guerreiro'); d20(1); conj('Maga','dissipar-magia','Guerreiro',None,4)
confere('com um espaço de 4º círculo, acaba sem teste', ef1('Guerreiro','lentidao'), False)
# magia sem concentração também é magia
volta(P); Ga("await G.conjurar(%s,'armadura-arcana',%s,null,null)"%(u_('Maga'),u_('Guerreiro'))); pronto(); G("%s.ef.armaduraArcana=%s.ef.armaduraArcana||{fonte:%s}"%(u_('Guerreiro'),u_('Guerreiro'),u_('Maga'))); vez('Maga'); conj('Maga','dissipar-magia','Guerreiro')
confere('Armadura Arcana (sem concentração): acaba', ef1('Guerreiro','armaduraArcana'), False)
# o que não é magia fica
volta(P); G("%s.ef.envenenado={}"%u_('Guerreiro')); vez('Maga'); conj('Maga','dissipar-magia','Guerreiro')
confere('veneno comum não é magia: fica, e o espaço se gasta', (ef1('Guerreiro','envenenado'),logtem('não há magia'),G("return %s.slots[3]"%u_('Maga'))), (True,True,s3))
# "one creature, object, or magical effect within range": uma zona no mapa
volta(P); G("%s.slots={3:4}"%u_('Goblin B')); vez('Maga'); Ga("await G.conjurar(%s,'fome-hadar',null,[10,3],null)"%u_('Goblin B')); pronto()
confere('a Fome de Hadar do Goblin B está no mapa, e as casas dela são alvo', (G("return G.magico().some(function(a){return a.hadar})"),G("return G.casasMagicas(%s,G.mgDe(%s,'dissipar-magia')).indexOf('10,3')>=0"%(u_('Maga'),u_('Maga'))),G("return G.casasMagicas(%s,G.mgDe(%s,'dissipar-magia')).indexOf('0,9')>=0"%(u_('Maga'),u_('Maga')))), (True,True,False))
conj('Maga','dissipar-magia',None,[10,3])
confere('dissipada na casa: a zona some e a concentração acaba', (G("return G.magico().some(function(a){return a.hadar})"),concB()), (False,None))

# ---------------- Rogar Maldição ----------------
def maldiz(k,atr=None,alvo='Goblin A',circ=0):
    volta(P); vez('Maga'); opcao(*([k]+([atr] if atr else []))); d20(1); conj('Maga','rogar-maldicao',alvo,None,circ); d20(); opcao(); G("%s.acao=true"%u_('Maga'))
maldiz('dano')
confere('falhou na Sabedoria: amaldiçoado, concentração, espaço', G("return [%s.ef.maldicao.k,%s.conc.efeito,%s.slots[3]]"%(u_('Goblin A'),u_('Maga'),u_('Maga'))), ['dano','maldicao',s3])
# "your attacks and spells deal an extra 1d8 necrotic damage to the target"
h=hp('Goblin A'); d20(18); faces(5,6); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Maga'),u_('Goblin A'),u_('Maga'))); pronto()
confere('o golpe da Maga (1d8−1) soma 1d8 necrótico', h-hp('Goblin A'), 4+6)
poe('Goblin A',11,5); h=hp('Goblin A'); d20(1,1); faces(1,1,1,1,1,1,1,1,7); conj('Maga','bola-fogo',None,[11,5])   # longe da Maga e do Guerreiro
confere('a magia da Maga também (8 de fogo e 7 necrótico)', h-hp('Goblin A'), 15); poe('Goblin A',4,5)
poe('Guerreiro',5,5); h=hp('Goblin A'); d20(15); faces(5); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_('Guerreiro'),u_('Goblin A'),u_('Guerreiro'))); pronto()
confere('o golpe de outra pessoa, não', h-hp('Goblin A'), 8)
# "disadvantage on attack rolls against you"
maldiz('atq'); poe('Guerreiro',5,5)
def van(a,b): return G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false,null,%s)"%(u_(a),u_(b),u_(a),u_(a)))
confere('desvantagem nos ataques contra a Maga, e só contra ela', ('Rogar Maldição' in json.dumps(van('Goblin A','Maga'),ensure_ascii=False),'Rogar Maldição' in json.dumps(van('Goblin A','Guerreiro'),ensure_ascii=False)), (True,False))
# "disadvantage on ability checks and saving throws made with that ability score"
maldiz('atr','sab')
d20([20,2]); ok1=Ga("r=await G.salvaguarda(%s,'sab',12,'t')"%u_('Goblin A')); d20([20,2]); ok2=Ga("r=await G.salvaguarda(%s,'des',12,'t')"%u_('Goblin A'))
confere('salvaguarda de Sabedoria com desvantagem (20 e 2: fica o 2); de Destreza, não', (ok1,logtem('desvantagem')), (False,True))
confere('testes de Sabedoria com desvantagem; de Força, não', (G("return G.vantTeste(%s,'sab')"%u_('Goblin A')),G("return G.vantTeste(%s,'for')"%u_('Goblin A'))), (-1,0))
# "at the start of each of its turns ... If it fails, it wastes its action that turn"
maldiz('agir'); d20(1); vez('Goblin A'); confere('falhou no começo do turno: perde a ação', U('Goblin A')['acao'], False)
d20(20); vez('Goblin A'); confere('passou: age normalmente', U('Goblin A')['acao'], True)
volta(P); vez('Maga'); opcao('dano'); d20(20); conj('Maga','rogar-maldicao','Goblin A')
confere('passou na salvaguarda da magia: sem maldição', ef1('Goblin A','maldicao'), False)
# círculos maiores: 4º, até 10 minutos; "5th level or higher grants a duration that doesn't require concentration"
maldiz('dano',None,'Goblin A',4); confere('4º círculo: concentração até 10 minutos', G("return [%s.conc.efeito,%s.conc.rodadas]"%(u_('Maga'),u_('Maga'))), ['maldicao',100])
maldiz('dano',None,'Goblin A',5); confere('5º círculo: amaldiçoado sem concentração', (ef1('Goblin A','maldicao'),G("return %s.conc"%u_('Maga'))), (True,None))

# ---------------- Remover Maldição ----------------
# "all curses affecting one creature end"
volta(P); G("%s.slots={1:4,3:4}"%u_('Goblin B')); d20(1); opcao('dano'); poe('Goblin B',5,6); Ga("await G.conjurar(%s,'rogar-maldicao',%s,null,null)"%(u_('Goblin B'),u_('Guerreiro'))); pronto()
confere('o Guerreiro está amaldiçoado pelo Goblin B', (ef1('Guerreiro','maldicao'),concB()), (True,'maldicao'))
vez('Maga'); conj('Maga','remover-maldicao','Guerreiro')
confere('a maldição acaba, e a concentração de quem a rogou também', (ef1('Guerreiro','maldicao'),concB()), (False,None))
volta(P); opcao('for'); Ga("await G.conjurar(%s,'bruxaria',%s,null,null)"%(u_('Goblin B'),u_('Guerreiro'))); pronto(); vez('Maga'); conj('Maga','remover-maldicao','Guerreiro')
confere('Bruxaria também é maldição', (ef1('Guerreiro','bruxaria'),concB()), (False,None))
# a maldição sem concentração sai sem mexer no que o outro está mantendo
volta(P); lentidao(0,'Guerreiro'); G("%s.ef.maldicao={fonte:%s,k:'dano',cd:12}"%(u_('Guerreiro'),u_('Goblin B'))); vez('Maga'); conj('Maga','remover-maldicao','Guerreiro')
confere('maldição sem concentração: sai, e a Lentidão do Goblin B continua', (ef1('Guerreiro','maldicao'),ef1('Guerreiro','lentidao'),concB()), (False,True,'lentidao'))
volta(P); vez('Maga'); conj('Maga','remover-maldicao','Guerreiro'); confere('sem maldição: só avisa', logtem('nenhuma maldição'), True)
print('FIM')
