# Mapa de teste da etapa 9 (4ª parte): Flechas Flamejantes, Arma Elemental, Manto do Cruzado, Mortalha Espiritual e Aura de Vitalidade
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(3,5),'Guerreiro':(4,6),'Goblin A':(8,5),'Goblin B':(5,5),'Patrulheira':(2,5)}
confere('elenco', list(N), ['Maga','Guerreiro','Goblin A','Goblin B','Patrulheira'])
confere('as magias da etapa estão na ficha da Maga', G("return %s.fi.magias"%u_('Maga')), ['flechas-flamejantes','arma-elemental','manto-cruzado','mortalha-espiritual','aura-vitalidade'])
def ataca(q,alvo):
    """ataque com a arma da ficha; devolve o dano que o alvo sofreu"""
    h=hp(alvo); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_(q),u_(alvo),u_(q))); pronto(); return h-hp(alvo)
def noCirculo(id,campo,*cs): return G("var u=%s,r=[];%s.forEach(function(c){u.circEsc={id:'%s',c:c};r.push(G.mgDe(u,'%s').%s)});u.circEsc=null;return r"%(u_('Maga'),json.dumps(list(cs)),id,id,campo))
def alto(n,niveis): G("%s.ef.levita={fonte:%s,alt:%d}"%(u_(n),u_('Maga'),niveis))   # 1 nível = 0,75 m
s3=3

# ---------------- Flechas Flamejantes ----------------
# "When a target is hit by a ranged weapon attack using a piece of ammunition drawn from the quiver, the target takes an extra 1d6 fire damage"
volta(P); vez('Maga'); conj('Maga','flechas-flamejantes','Patrulheira')
confere('12 flechas, concentração, espaço de 3º círculo', G("return [%s.ef.flechas.n,%s.conc.efeito,%s.slots[3]]"%(u_('Patrulheira'),u_('Maga'),u_('Maga'))), [12,'flechas',s3])
vez('Patrulheira'); d20(15); faces(3,5); d=ataca('Patrulheira','Goblin A')
confere('o tiro que acerta: 1d8+4 da flecha e 1d6 de fogo (3+4+5)', (d,G("return %s.ef.flechas.n"%u_('Patrulheira'))), (12,11))
# "The spell's magic ends on a piece of ammunition when it hits or misses"
d20(2); d=ataca('Patrulheira','Goblin A')
confere('o tiro que erra também gasta a flecha', (d,G("return %s.ef.flechas.n"%u_('Patrulheira'))), (0,10))
# só munição da aljava: o machado do Guerreiro não leva fogo nem gasta flecha
volta(P); vez('Maga'); conj('Maga','flechas-flamejantes','Guerreiro'); vez('Guerreiro'); d20(15); faces(5,6)
confere('golpe corpo a corpo: só 1d10+3, e nenhuma flecha a menos', (ataca('Guerreiro','Goblin B'),G("return %s.ef.flechas.n"%u_('Guerreiro'))), (8,12))
# "the spell ends when twelve pieces of ammunition have been drawn from the quiver"
volta(P); vez('Maga'); conj('Maga','flechas-flamejantes','Patrulheira'); G("%s.ef.flechas.n=1"%u_('Patrulheira')); vez('Patrulheira'); d20(2); ataca('Patrulheira','Goblin A')
confere('a 12ª flecha, mesmo errando, acaba a magia e a concentração', (ef1('Patrulheira','flechas'),G("return %s.conc"%u_('Maga'))), (False,None))
confere('círculos 3, 4 e 5: 12, 14 e 16 flechas', noCirculo('flechas-flamejantes','muni',3,4,5), [12,14,16])

# ---------------- Arma Elemental ----------------
# "the weapon has a +1 bonus to attack rolls and deals an extra 1d4 damage of the chosen type when it hits": o +1 não entra no dano
volta(P); vez('Guerreiro'); d20(15); faces(5); base=ataca('Guerreiro','Goblin B')
volta(P); vez('Maga'); opcao('fogo'); conj('Maga','arma-elemental','Guerreiro')
confere('concentração, fogo e +1', G("var e=%s.ef.armaMagica;return [e.mais,e.elem,%s.conc.efeito]"%(u_('Guerreiro'),u_('Maga'))), [1,'fogo','armaMagica'])
bon=G("return G.bonusAtaque(%s,%s.fi.armas[0])-%s.fi.armas[0].ataque"%(u_('Guerreiro'),u_('Guerreiro'),u_('Guerreiro')))
vez('Guerreiro'); d20(15); faces(5,2)
confere('+1 no ataque; no dano, só 1d4 de fogo a mais (2)', (bon,ataca('Guerreiro','Goblin B')-base), (1,2))
G("%s.fi.imune=['fogo']"%u_('Goblin B')); d20(15); faces(5,4)
confere('quem é imune a fogo não sofre a parte de fogo', ataca('Guerreiro','Goblin B')-base, 0)
G("%s.fi.imune=[]"%u_('Goblin B'))
confere('círculos 3, 4, 5, 6 e 7: +1, +1, +2, +2 e +3', noCirculo('arma-elemental','mais',3,4,5,6,7), [1,1,2,2,3])
volta(P); vez('Maga'); opcao('frio'); conj('Maga','arma-elemental','Guerreiro',None,5); vez('Guerreiro'); d20(15); faces(5,2,3)
confere('5º círculo: 2d4 (2+3)', ataca('Guerreiro','Goblin B')-base, 5)

# ---------------- Manto do Cruzado ----------------
# aura de 9 m: "each nonhostile creature in the aura (including you) deals an extra 1d4 radiant damage when it hits with a weapon attack"
volta(P); vez('Maga'); conj('Maga','manto-cruzado')
confere('concentração e espaço', G("return [%s.conc.efeito,%s.slots[3]]"%(u_('Maga'),u_('Maga'))), ['manto',s3])
vez('Guerreiro'); d20(15); faces(5,3); confere('golpe do Guerreiro na aura: +1d4 radiante (3)', ataca('Guerreiro','Goblin B')-base, 3)
poe('Guerreiro',9,6); poe('Goblin B',10,6); d20(15); faces(5,3)
confere('a 9 m dela: ainda vale', ataca('Guerreiro','Goblin B')-base, 3)
poe('Guerreiro',10,6); poe('Goblin B',11,6); d20(15); faces(5,3)
confere('a 10,5 m: não vale', ataca('Guerreiro','Goblin B')-base, 0)
poe('Goblin A',4,5); h=hp('Maga'); vez('Goblin A'); d20(15); faces(3,4); d=ataca('Goblin A','Maga')
confere('o golpe do inimigo dentro da aura não ganha nada (1d6+2)', d, 5)

# ---------------- Mortalha Espiritual ----------------
# "any attack you make deals 1d8 extra damage when you hit a creature within 10 feet of you"; quem sofre esse dano não recupera PV até o começo do próximo turno dela
volta(P); vez('Maga'); poe('Goblin B',4,5); d20(18); faces(5); baseM=ataca('Maga','Goblin B')
volta(P); vez('Maga'); poe('Goblin B',4,5); opcao('frio'); conj('Maga','mortalha-espiritual')
confere('ação bônus, concentração, frio e 1d8', G("return [%s.conc.efeito,%s.ef.mortalha.tipo,%s.ef.mortalha.dado,%s.acao]"%((u_('Maga'),)*4)), ['mortalha','frio','1d8',True])
d20(18); faces(5,6)
confere('o golpe causa mais 1d8 (6) e impede a cura', (ataca('Maga','Goblin B')-baseM,ef1('Goblin B','semCura')), (6,True))
confere('acertar não freia: só quem começa o turno perto anda menos', ef1('Goblin B','lento'), False)
h=hp('Goblin B'); G("G.cura(%s,10,null)"%u_('Goblin B')); confere('tentar curar o alvo: nada', hp('Goblin B')-h, 0)
# "any creature of your choice that you can see that starts its turn within 10 feet of you has its speed reduced by 10 feet until the start of your next turn"
dA=G("return G.deslocPes(%s)"%u_('Goblin A')); vez('Goblin B')
confere('começou o turno a 1,5 m dela: 3 m a menos', G("return G.deslocPes(%s)"%u_('Goblin B')), dA-10)
vez('Goblin A'); confere('quem começou o turno longe anda normalmente', G("return G.deslocPes(%s)"%u_('Goblin A')), dA)
vez('Guerreiro'); confere('o aliado a 3 m também', ef1('Guerreiro','lento'), False)
vez('Maga'); confere('no começo do próximo turno dela, o freio e o "sem cura" acabam', (ef1('Goblin B','lento'),ef1('Goblin B','semCura')), (False,False))
# a distância é em linha reta: a 1,5 m no mapa, mas 6 m acima, fica fora
alto('Goblin B',8); d20(18); faces(5,6); G("%s.fi.armas[0].alcance=30"%u_('Maga')); d=ataca('Maga','Goblin B'); G("%s.fi.armas[0].alcance=5;%s.ef.levita=null;delete %s.ef.levita"%(u_('Maga'),u_('Goblin B'),u_('Goblin B')))
confere('alvo 6 m acima: sem o bônus', d-baseM, 0)
confere('círculos 3, 4, 5, 6 e 7: 1d8, 1d8, 2d8, 2d8 e 3d8', noCirculo('mortalha-espiritual','dado',3,4,5,6,7), ['1d8','1d8','2d8','2d8','3d8'])

# ---------------- Aura de Vitalidade ----------------
# "You can use a bonus action to cause one creature in the aura (including you) to regain 2d6 hit points"
volta(P); vez('Maga'); conj('Maga','aura-vitalidade')
confere('concentração e espaço', G("return [%s.conc.efeito,%s.slots[3]]"%(u_('Maga'),u_('Maga'))), ['auraVit',s3])
G("%s.hp=%s.hpMax-20;%s.bonus=true;G.menu()"%(u_('Guerreiro'),u_('Guerreiro'),u_('Maga'))); m=U('Guerreiro')['hpMax']
confere('há ferido na aura: o item está habilitado', item('Aura de Vitalidade')[0], True)
faces(3,4); escolhe('Aura de Vitalidade'); pronto()
confere('a ação bônus curou 2d6 (7)', (hp('Guerreiro'),U('Maga')['bonus']), (m-13,False))
# quem está caído também é uma criatura na aura: volta a si
Ga("await G.dano(%s,%s.hp,'cortante',%s,{})"%(u_('Guerreiro'),u_('Guerreiro'),u_('Goblin A'))); pronto(); G("%s.bonus=true;G.menu()"%u_('Maga'))
confere('com alguém caído na aura, o item vale', (hp('Guerreiro'),G("return G.podeAgir(%s)"%u_('Guerreiro')),item('Aura de Vitalidade')[0]), (0,False,True))
faces(2,2); escolhe('Aura de Vitalidade'); pronto()
confere('o caído volta com 4 PV', (hp('Guerreiro'),G("return G.podeAgir(%s)"%u_('Guerreiro'))), (4,True))
G("%s.bonus=true;%s.hp=%s.hpMax;G.menu()"%(u_('Maga'),u_('Guerreiro'),u_('Guerreiro')))
confere('ninguém ferido: item desabilitado', item('Aura de Vitalidade')[0], False)
poe('Guerreiro',10,5); G("%s.hp=5;%s.bonus=true;G.menu()"%(u_('Guerreiro'),u_('Maga')))
confere('ferido a 10,5 m: fora da aura', item('Aura de Vitalidade')[0], False)
print('FIM')
