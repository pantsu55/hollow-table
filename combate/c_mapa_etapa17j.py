# Mapa de teste da etapa 17b (invocações do Tasha): Invocar Fada, Morto-Vivo e Cria das Sombras, com a frase do livro de cada regra.
# Dados fixos: nada depende do acaso. As regras que cruzam com o resto do jogo estão em c_mapa_etapa17j_revisao
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(2,5),'Guerreiro':(3,6),'Goblin A':(9,4),'Goblin B':(9,6),'Goblin C':(11,8)}
def E(): return "%s.conc.invocado"%u_('Maga')
def inv(): return G("var u=%s,c=u.conc&&u.conc.invocado;if(!c)return null;var f=c.fi;return {n:c.name,hp:c.hp,ca:G.ca(c),pes:G.deslocPes(c),voa:!!c.ef.voo,tam:f.tam,prof:f.prof,pp:f.pp,atr:['for','des','con','int','sab','car'].map(function(k){return f.atr[k]}),salv:['for','des','con','int','sab','car'].map(function(k){return f.salvBonus[k]}),escuro:f.escuro,imune:f.imune||[],resist:f.resist||[],cond:(f.imuneCond||[]).slice().sort(),n_atq:f.extra,arma:[f.armas.length,f.armas[0].nome,G.bonusAtaque(c,f.armas[0]),f.armas[0].dano,f.armas[0].tipo,f.armas[0].dano2||'',f.armas[0].tipo2||''],team:c.team,x:c.x,z:c.z}"%u_('Maga'))
def invoca(mg,forma,x=5,z=5,circ=None):
    """a Maga conjura de verdade e fica window.__c = o espírito"""
    volta(P); vez('Maga'); G("window.__opcaoR=[%s]"%json.dumps(forma)); conj('Maga',mg,None,[x,z],circ); G("window.__c=%s"%E()); return inv()
def fimC(): G("var u=%s;if(u.conc)G.fimConc(u,null)"%u_('Maga'))
def turnoE(): ev("(async function(){var G=__G.forca(function(g){return g});await G.inicioDeTurno(window.__c)})()"); espera(1200); pronto()
def golpeia(n): h=hp(n); Ga("await G.atacar(window.__c,%s,window.__c.fi.armas[0])"%u_(n)); return h-hp(n)
def fx(f,*ks): return tuple(f[k] for k in ks)
cj=G("return G.cjDe(%s,'invocar-fada')"%u_('Maga')); atq=cj['ataque']; cd=cj['cd']; prof=G("return %s.fi.prof"%u_('Maga'))
confere('a Maga tem as três magias', G("return G.U[0].fi.magias"), ['invocar-fada','invocar-morto-vivo','invocar-cria-sombras'])
confere('as três: ação, 27 m, concentração, 1 hora, 3º círculo', [G("var m=G.mgDe(G.U[0],%s);return [m.tempo,m.alcance,!!m.conc,m.rod,m.circ]"%json.dumps(k)) for k in ('invocar-fada','invocar-morto-vivo','invocar-cria-sombras')], [['acao',90,True,600,3]]*3)
# ---------------- Espírito Feérico ----------------
# "Small fey. Armor Class 12 + the level of the spell. Hit Points 30 + 10 for each spell level above 3rd. Speed 40 ft. STR 13 DEX 16 CON 14 INT 14 WIS 11 CHA 16. Condition Immunities charmed. Darkvision 60 ft., passive Perception 10. Proficiency Bonus equals your bonus"
f=invoca('invocar-fada','furioso')
confere('fada: pequena, 30 PV, CA 15, 12 m, visão no escuro 18 m, imune a encanto', fx(f,'n','tam','hp','ca','pes','escuro','cond','pp','prof'), ('Fada furiosa de Maga','P',30,15,40,60,['enfeiticado'],10,prof))
confere('fada: atributos, e salvaguardas sem proficiência', (f['atr'],f['salv']), ([13,16,14,14,11,16],[1,3,2,2,0,3]))
# "Shortsword. Your spell attack modifier to hit, reach 5 ft. Hit: 1d6 + 3 + the spell's level piercing damage + 1d6 force damage"; "a number of attacks equal to half this spell's level (rounded down)"
confere('fada: um ataque, Espada Curta 1d6+6 perfurante e 1d6 de energia, com o ataque mágico da Maga', (f['n_atq'],f['arma']), (1,[1,'Espada Curta',atq,'1d6+6','perfurante','1d6','energia']))
confere('gasta o espaço de 3º e concentra por 1 hora', G("var u=%s;return [u.slots[3],u.conc.magia,u.conc.rodadas]"%u_('Maga')), [3,'invocar-fada',600])
# "it takes its turn immediately after yours"
confere('age logo depois da Maga, do lado dela', (G("var o=G.ordem();return o[o.indexOf(%s)+1]===window.__c"%u_('Maga')),f['team']), (True,'a'))
confere('é fada, e não humanoide', G("return [!!window.__c.fi.humanoide,G.tipoProtBM(window.__c)]"), [False,True])
# "The creature disappears when [...] the spell ends" e "when it drops to 0 hit points"
fimC(); confere('fim da concentração: a fada some', G("return [window.__c.fora,G.mostraU(window.__c)]"), [True,0])
invoca('invocar-fada','furioso'); limpalog(); Ga("await G.dano(window.__c,30,'cortante',%s)"%u_('Goblin A')); pronto(); espera(200)
confere('a 0 PV some, e a Maga para de se concentrar', (G("return window.__c.fora"),U('Maga')['conc'],logtem('viu o espírito cair')), (True,None,True))
f=invoca('invocar-fada','furioso',circ=4)
confere('com espaço de 4º: 40 PV, CA 16, 2 ataques, 1d6+7', (f['hp'],f['ca'],f['n_atq'],f['arma'][3]), (40,16,2,'1d6+7'))
poe('Goblin A',6,5); turnoE(); d20(15,15); faces(1,1,1,1); h=hp('Goblin A'); escolhe('Espada Curta'); tocaU('Goblin A'); pronto(); espera(300); tocaU('Goblin A'); pronto(); espera(300)
confere('os 2 ataques saem na mesma ação: (1+7+1) duas vezes, e acabou', (h-hp('Goblin A'),G("return G.podeAtacar(window.__c)")), (18,False))
# "Fey Step. The fey magically teleports up to 30 feet to an unoccupied space it can see". Fuming: "advantage on the next attack roll it makes before the end of this turn"
invoca('invocar-fada','furioso'); poe('Goblin A',9,4); turnoE(); m=ev('__G.menu()')
confere('o Passo é ação bônus: gasta a bônus, e não a ação', 'Passo Feérico' in m, True)
escolhe('Passo Feérico'); confere('até 9 m, numa casa livre: 6 casas sim, 7 não, a do goblin não', G("var c=G.modo().casas;return [c.indexOf('11,5')>=0,c.indexOf('12,5')>=0,c.indexOf('9,4')>=0]"), [True,False,False])
toca(8,4); pronto(); espera(500)
confere('teleportou; a ação e o deslocamento ficam', G("var c=window.__c;return [c.x,c.z,c.bonus,c.acao,c.mov]"), [8,4,False,True,8])
d20([3,15]); faces(4,5); limpalog(); dn=golpeia('Goblin A'); espera(100)
confere('com vantagem (3 e 15: vale o 15): 4+6 perfurante e 5 de energia', (dn,logtem('Passo Feérico'),logtem('energia 1d6 = 5')), (15,True,True))
confere('só no próximo ataque', G("return G.vantagemDe(window.__c,%s,window.__c.fi.armas[0],false).v"%u_('Goblin A')), 0)
invoca('invocar-fada','furioso'); poe('Goblin A',9,4); turnoE(); Ga("await G.passoDaFada(window.__c,8,4)"); pronto(); Ga("await G.fimDeTurno(window.__c)")
confere('e só até o fim deste turno', G("return !!window.__c.ef.passoFuria"), False)
# Mirthful: "force one creature it can see within 10 feet of it to make a Wisdom saving throw [...] charmed by you and the fey for 1 minute or until the target takes any damage"
invoca('invocar-fada','alegre'); poe('Goblin A',9,4); poe('Maga',9,3); poe('Guerreiro',10,4); turnoE(); d20(1); limpalog(); Ga("await G.passoDaFada(window.__c,8,4)"); pronto(); espera(100)
confere('falhou em Sabedoria: enfeitiçado por 1 minuto', G("var e=%s.ef.enfeiticado;return [!!e,e&&e.dur.n]"%u_('Goblin A')), [True,10])
confere('o registro pede a CD da Maga e conta uma vez só', (logtem('contra CD %d'%cd),sum('fica enfeitiçad' in l for l in ev('window.__LOG'))), (True,1))
confere('não ataca a fada nem a Maga, que estão ao lado; o Guerreiro, sim', G("var g=%s,a=g.fi.armas[0];return [window.__c,%s,%s].map(function(o){return G.alcanca(g,o,a)})"%(u_('Goblin A'),u_('Maga'),u_('Guerreiro'))), [False,False,True])
confere('a IA também não a escolhe', G("return G.iaAlvo(%s).name"%u_('Goblin A')), 'Guerreiro')
Ga("await G.dano(%s,1,'fogo',%s)"%(u_('Goblin A'),u_('Guerreiro'))); confere('qualquer dano acaba o encanto', ef1('Goblin A','enfeiticado'), False)
d20(20); G("window.__c.bonus=true"); Ga("await G.passoDaFada(window.__c,8,5)"); pronto(); confere('passou: nada', ef1('Goblin A','enfeiticado'), False)
# Tricksy: "fill a 5-foot cube within 5 feet of it with magical darkness, which lasts until the end of its next turn". Pela tela: o Passo e, em seguida, a casa da escuridão
def treva(): return sorted(G("return G.magico().filter(function(a){return a.tipo==='treva'}).map(function(a){return [a.x,a.z]})"))
invoca('invocar-fada','trapaceiro'); turnoE(); escolhe('Passo Feérico'); toca(7,5); espera(900); pronto()
confere('depois do Passo, o jogo pede a casa: só até 1,5 m da fada', G("var m=G.modo();return m&&[m.tipo,m.casas.length,m.casas.indexOf('8,5')>=0,m.casas.indexOf('9,5')>=0]"), ['casa',9,True,False])
toca(8,5); espera(500); pronto()
confere('a casa escolhida fica escura, e só ela', (treva(),G("return [G.naNuvem(8,5),G.naNuvem(9,5),G.naNuvem(7,5)]"),G("return G.magicoTxt(8,5)")), ([[8,5]],[True,False,False],' · escuridão mágica'))
poe('Goblin A',9,5); confere('através dela, ninguém se vê', G("return [G.ve(window.__c,%s),G.ve(%s,window.__c)]"%(u_('Goblin A'),u_('Goblin A'))), [False,False])
Ga("await G.fimDeTurno(window.__c)"); confere('no fim deste turno ainda está lá', treva(), [[8,5]])
turnoE(); confere('no próximo turno dela também', treva(), [[8,5]]); Ga("await G.fimDeTurno(window.__c)"); confere('e acaba no fim dele', (treva(),G("return G.naNuvem(8,5)")), ([],False)); fimC()
# ---------------- Espírito Morto-Vivo ----------------
# "Medium undead. Armor Class 11 + the level. Hit Points 30 (Ghostly and Putrid only) or 20 (Skeletal only) + 10 per level above 3rd. Speed 30 ft.; fly 40 ft. (hover) (Ghostly only). STR 12 DEX 16 CON 15 INT 4 WIS 10 CHA 9.
#  Damage Immunities necrotic, poison. Condition Immunities exhaustion, frightened, paralyzed, poisoned. Darkvision 60 ft."
f=invoca('invocar-morto-vivo','fantasma')
confere('fantasmagórico: médio, 30 PV, CA 14, voa 12 m', fx(f,'tam','hp','ca','pes','voa','escuro'), ('M',30,14,40,True,60))
confere('imunidades do morto-vivo: necrótico, veneno e quatro condições', fx(f,'imune','cond'), (['necrótico','veneno'],['amedrontado','envenenado','exaustao','paralisado']))
confere('atributos e salvaguardas', fx(f,'atr','salv'), ([12,16,15,4,10,9],[1,3,2,-3,0,-1]))
# "Deathly Touch. Hit: 1d8 + 3 + the spell's level necrotic damage, and the creature must succeed on a Wisdom saving throw [...] or be frightened of the undead until the end of the target's next turn"
confere('Toque Mortal 1d8+6 necrótico', f['arma'], [1,'Toque Mortal',atq,'1d8+6','necrótico','',''])
poe('Goblin A',6,5); turnoE(); d20(15,1); faces(5); limpalog(); dn=golpeia('Goblin A'); espera(100)
confere('5+6, e falhando em Sabedoria fica amedrontado dele; o registro conta uma vez só', (dn,G("var e=%s.ef.amedrontado;return !!e&&e.fonte===window.__c"%u_('Goblin A')),sum('fica amedrontad' in l for l in ev('window.__LOG'))), (11,True,1))
confere('amedrontado: desvantagem contra quem vê o fantasma', G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false).v"%(u_('Goblin A'),u_('Guerreiro'),u_('Goblin A'))), -1)
Ga("await G.fimDeTurno(window.__c)"); confere('passa pelo fim do turno do fantasma', ef1('Goblin A','amedrontado'), True)
vez('Goblin A'); Ga("await G.fimDeTurno(%s)"%u_('Goblin A')); confere('e acaba no fim do próximo turno do goblin', ef1('Goblin A','amedrontado'), False); fimC()
# "Grave Bolt (Skeletal Only). Ranged Spell Attack: range 150 ft. Hit: 2d4 + 3 + the spell's level necrotic damage"
f=invoca('invocar-morto-vivo','esqueleto')
confere('esquelético: 20 PV, sem voo, 9 m, Raio do Túmulo 2d4+6 a até 45 m', fx(f,'hp','ca','voa','pes','arma')+(G("return window.__c.fi.armas[0].distancia"),), (20,14,False,30,[1,'Raio do Túmulo',atq,'2d4+6','necrótico','',''],[150,150]))
poe('Goblin A',13,5); turnoE(); d20(15); faces(2,3); confere('o raio acerta de longe: 2+3+6', golpeia('Goblin A'), 11); fimC()
# "Festering Aura (Putrid Only). Any creature, other than you, that starts its turn within 5 feet of the spirit must succeed on a Constitution saving throw or be poisoned until the start of its next turn"
f=invoca('invocar-morto-vivo','putrido'); confere('pútrido: 30 PV, Garra Podre 1d6+6 cortante', fx(f,'hp','voa','arma'), (30,False,[1,'Garra Podre',atq,'1d6+6','cortante','','']))
poe('Goblin A',6,5); poe('Goblin B',7,5); poe('Guerreiro',4,5); poe('Maga',5,6)
def comeca(n,v): d20(v); vez(n); d20(); return ef1(n,'envenenado')   # o turno começa de verdade
confere('começou o turno ao lado: envenenado, e o aliado também', [comeca('Goblin A',1),comeca('Guerreiro',1)], [True,True])
confere('menos quem invocou, e quem está a 3 m', [comeca('Maga',1),comeca('Goblin B',1)], [False,False])
confere('quem passa em Constituição escapa (e o de antes acabou no começo do turno)', comeca('Goblin A',20), False)
# "Rotting Claw. Hit: 1d6 + 3 + the spell's level slashing damage. If the target is poisoned, it must succeed on a Constitution saving throw or be paralyzed until the end of its next turn"
vez(f['n']); d20(15,1); faces(3); confere('quem não está envenenado só leva o golpe: 3+6', (golpeia('Goblin A'),ef1('Goblin A','paralisado')), (9,False))
comeca('Goblin A',1); d20(15,1); faces(3); golpeia('Goblin A'); confere('envenenado, falha em Constituição: paralisado', ef1('Goblin A','paralisado'), True); fimC()
# ---------------- Espírito das Sombras ----------------
# "Medium monstrosity. Armor Class 11 + the level. Hit Points 35 + 15 per level above 3rd. Speed 40 ft. STR 13 DEX 16 CON 15 INT 4 WIS 10 CHA 16. Damage Resistances necrotic. Condition Immunities frightened. Darkvision 120 ft."
f=invoca('invocar-cria-sombras','furia')
confere('sombra: 35 PV, CA 14, 12 m, visão no escuro 36 m, resiste a necrótico, imune a medo', fx(f,'tam','hp','ca','pes','escuro','resist','cond'), ('M',35,14,40,120,['necrótico'],['amedrontado']))
confere('atributos e salvaguardas', fx(f,'atr','salv'), ([13,16,15,4,10,16],[1,3,2,-3,0,3]))
confere('no 4º círculo: 50 PV', invoca('invocar-cria-sombras','furia',circ=4)['hp'], 50)
# "Chilling Rend. Hit: 1d12 + 3 + the spell's level cold damage"
f=invoca('invocar-cria-sombras','furia'); confere('Rasgo Gélido 1d12+6 de frio', f['arma'], [1,'Rasgo Gélido',atq,'1d12+6','frio','',''])
# "Dreadful Scream (1/Day). Each creature within 30 feet of it must succeed on a Wisdom saving throw or be frightened for 1 minute. [...] repeat the saving throw at the end of each of its turns, ending the effect on itself on a success"
poe('Goblin A',11,5); poe('Goblin B',12,5); poe('Guerreiro',4,5); poe('Maga',2,5); turnoE(); d20(1,1,1,1,1); G("G.menu()"); escolhe('Grito Pavoroso'); pronto(); espera(300); d20()
confere('o grito pega quem está a 9 m, dos dois lados, e a própria Maga; não quem está a 10,5 m', [ef1(n,'amedrontado') for n in ('Goblin A','Guerreiro','Maga','Goblin B')], [True,True,True,False])
confere('gasta a ação, e só uma vez por dia', (G("return window.__c.acao"),G("window.__c.acao=true;G.menu();return null"),(item('Grito Pavoroso') or [True])[0]), (False,None,False))
# "Terror Frenzy (Fury Only). The spirit has advantage on attack rolls against frightened creatures"
confere('Frenesi do Terror: vantagem em quem está amedrontado, e só nele', G("var c=window.__c,a=c.fi.armas[0];return [G.vantagemDe(c,%s,a,false).v,G.vantagemDe(c,%s,a,false).v]"%(u_('Goblin A'),u_('Goblin B'))), [1,0])
vez('Goblin A'); d20(1); Ga("await G.fimDeTurno(%s)"%u_('Goblin A')); a=ef1('Goblin A','amedrontado'); d20(20); Ga("await G.fimDeTurno(%s)"%u_('Goblin A')); confere('repete a salvaguarda no fim de cada turno: falhou, continua; passou, acabou', (a,ef1('Goblin A','amedrontado')), (True,False)); d20(); fimC()
# "Weight of Sorrow (Despair Only). Any creature, other than you, that starts its turn within 5 feet of the spirit has its speed reduced by 20 feet until the start of that creature's next turn"
invoca('invocar-cria-sombras','desespero'); poe('Goblin A',6,5); poe('Goblin B',7,5); poe('Maga',5,6)
def casasNoTurno(n): vez(n); return G("return G.casas(%s)"%u_(n))
confere('6 m a menos no goblin ao lado; nada no que está a 3 m nem na Maga', [casasNoTurno(n) for n in ('Goblin A','Goblin B','Maga')], [2,6,6])
poe('Goblin A',9,4); confere('no turno seguinte, longe dela, o deslocamento volta', casasNoTurno('Goblin A'), 6); fimC()
# "Shadow Stealth (Fear Only). While in dim light or darkness, the spirit takes the Hide action" (ação bônus)
invoca('invocar-cria-sombras','medo'); turnoE(); confere('de dia, não há Furtividade Sombria', (item('Furtividade Sombria') or [True])[0], False)
ev("__G.luz('noite')"); poe('Goblin A',13,11); poe('Goblin B',13,10); poe('Goblin C',13,9); G("[%s,%s,%s].forEach(function(g){g.ef.cego={}});G.checaVisao();G.menu()"%(u_('Goblin A'),u_('Goblin B'),u_('Goblin C')))
confere('no escuro, fora da vista deles, sim', (item('Furtividade Sombria') or [False])[0], True)
d20(20); escolhe('Furtividade Sombria'); pronto(); espera(200); confere('esconde-se com a ação bônus', G("var c=window.__c;return [!!c.ef.escondido,c.bonus,c.acao]"), [True,False,True]); d20()
ev("__G.luz('dia')"); fimC()
