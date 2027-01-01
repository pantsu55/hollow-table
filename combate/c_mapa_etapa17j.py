# Mapa de teste da etapa 17b (invocações do Tasha): Invocar Fada, Morto-Vivo e Cria das Sombras. Dados fixos: nada depende do acaso
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(2,5),'Guerreiro':(3,6),'Goblin A':(9,4),'Goblin B':(9,6),'Goblin C':(11,8)}
NOMES="var nm=function(o){return o&&o.name};"
def inv(): return G("var u=%s,c=u.conc&&u.conc.invocado;return c?{i:G.U.indexOf(c),n:c.name,hp:c.hp,ca:G.ca(c),ef:Object.keys(c.ef).sort(),ex:c.fi.extra,armas:c.fi.armas.map(function(a){return [a.nome,a.ataque,a.dano,a.tipo]}),team:c.team,x:c.x,z:c.z}:null"%u_('Maga'))
def E(): return "%s.conc.invocado"%u_('Maga')
def invoca(mg,forma,x,z,circ=None):
    volta(P); vez('Maga'); G("var u=%s;u.slots[3]=2;window.__opcaoR=[%s]"%(u_('Maga'),json.dumps(forma)))
    conj('Maga',mg,None,[x,z],circ)
def fimC(): G("var u=%s;if(u.conc)G.fimConc(u,null)"%u_('Maga'))
def turnoE():
    G("window.__c=%s"%E()); ev("(async function(){var G=__G.forca(function(g){return g});await G.inicioDeTurno(window.__c)})()"); espera(1200); pronto()
cd=G("return G.cjDe(%s,'invocar-fada')"%u_('Maga')); atq=cd['ataque']; cd=cd['cd']
confere('a Maga tem as três magias', G("return G.U[0].fi.magias"), ['invocar-fada','invocar-morto-vivo','invocar-cria-sombras'])
# ---------------- Fada ----------------
# "AC 12 + the level of the spell; Hit Points 30 + 10 for each spell level above 3rd; Multiattack: half this spell's level (rounded down); Shortsword 1d6 + 3 + the spell's level piercing + 1d6 force"
invoca('invocar-fada','furioso',5,5); f=inv()
confere('fada: PV 30, CA 15, 1 ataque, com o ataque mágico da Maga', (f['n'],f['hp'],f['ca'],f['ex'],f['armas']), ('Fada furiosa de Maga',30,15,1,[['Espada Curta',atq,'1d6+6','perfurante']]))
confere('gasta o espaço de 3º e concentra', G("var u=%s;return [u.slots[3],u.conc.magia,u.conc.rodadas]"%u_('Maga')), [1,'invocar-fada',600])
confere('age logo depois da Maga', G("var o=G.ordem();return o[o.indexOf(%s)+1]===%s"%(u_('Maga'),E())), True)
confere('não é humanoide; é fada', G("var c=%s;return [!!c.fi.humanoide,!!c.fi.fada,c.fi.imuneCond]"%E()), [False,True,['enfeiticado']])
fimC(); confere('fim da concentração: a fada some', G("return G.U.filter(function(o){return o.fi.espirito&&!o.fora}).length"), 0)
invoca('invocar-fada','furioso',5,5,4); f=inv()
if f: confere('com espaço de 4º: PV 40, CA 16, 2 ataques, dano +7', (f['hp'],f['ca'],f['ex'],f['armas'][0][2]), (40,16,2,'1d6+7'))
fimC()

d='var c=%s;'
# Passo Feérico (ação bônus): "teleport up to 30 feet"; furioso: "advantage on the next attack roll it makes before the end of this turn"
invoca('invocar-fada','furioso',5,5); poe('Goblin A',9,4); turnoE()
confere('o item do Passo está no menu da fada', (item('Passo Feérico') or [False])[0], True)
G("window.__c=%s"%E()); Ga("await G.passoDaFada(window.__c,8,4)"); pronto()
confere('teleportou, gastou a bônus e ganhou a vantagem', G("var c=window.__c;return [c.x,c.z,c.bonus,!!c.ef.passoFuria,G.vantagemDe(c,%s,c.fi.armas[0],false).mo.indexOf('Passo Feérico')>=0]"%u_('Goblin A')), [8,4,False,True,True])
d20([3,15]); faces(4,5,4,5); h=hp('Goblin A'); Ga("await G.atacar(window.__c,%s,window.__c.fi.armas[0])"%u_('Goblin A'))
confere('o ataque usa a vantagem uma vez só', G("return !!window.__c.ef.passoFuria"), False)
confere('dano: 1d6+6 perfurante + 1d6 de força', h-hp('Goblin A')>=8, True)
fimC()
# alegre: Sabedoria ou "charmed by you and the fey for 1 minute or until it takes any damage"
invoca('invocar-fada','alegre',5,5); poe('Goblin A',9,4); turnoE(); G("window.__c=%s"%E()); d20(1); Ga("await G.passoDaFada(window.__c,8,4)"); pronto()
confere('o goblin fica enfeitiçado', ef1('Goblin A','enfeiticado'), True)
confere('não pode mirar a fada nem a Maga', G("var g=%s;return [g.ef.enfeiticado.fonte===window.__c,g.ef.enfeiticado.tambem===%s]"%(u_('Goblin A'),u_('Maga'))), [True,True])
Ga("await G.dano(%s,1,'fogo',%s)"%(u_('Goblin A'),u_('Guerreiro'))); confere('sofrer dano acaba o encanto', ef1('Goblin A','enfeiticado'), False)
fimC()
# trapaceiro: "fill a 5-foot cube within 5 feet of it with magical darkness, which lasts until the end of its next turn"
invoca('invocar-fada','trapaceiro',5,5); turnoE(); G("window.__c=%s"%E()); Ga("await G.passoDaFada(window.__c,7,5)"); pronto(); G("window.__c.turnoNum+=0")
toca(8,5); espera(600); pronto()
confere('a casa escolhida fica escura, só ela', G("return G.magico().filter(function(a){return a.tipo==='treva'}).map(function(a){return [a.x,a.z]})"), [[8,5]])
confere('a casa diz', G("return G.magicoTxt(8,5)"), ' · escuridão mágica')
fimC(); confere('sem a fada, a escuridão vai junto', G("return G.magico().filter(function(a){return a.tipo==='treva'}).length"), 0)
invoca('invocar-fada','trapaceiro',5,5); turnoE(); G("window.__c=%s"%E()); Ga("await G.passoDaFada(window.__c,7,5)"); pronto(); toca(8,5); espera(600); pronto()
Ga("await G.fimDeTurno(window.__c)"); confere('no fim deste turno ainda está lá', G("return G.magico().filter(function(a){return a.tipo==='treva'}).length"), 1)
turnoE(); Ga("await G.fimDeTurno(window.__c)"); confere('acaba no fim do turno seguinte', G("return G.magico().filter(function(a){return a.tipo==='treva'}).length"), 0)
fimC()
# ---------------- Morto-vivo ----------------
# "AC 11 + the level; Hit Points 30 (Ghostly and Putrid only) or 20 (Skeletal only) + 10 per level above 3rd; fly 40 ft. (hover) (Ghostly only)"
invoca('invocar-morto-vivo','fantasma',5,5); f=inv()
confere('fantasma: PV 30, CA 14, voa', (f['hp'],f['ca'],'voo' in f['ef'],f['armas']), (30,14,True,[['Toque Mortal',atq,'1d8+6','necrótico']]))
confere('morto-vivo, com as imunidades', G("var c=%s;return [!!c.fi.mortoVivo,c.fi.imune,c.fi.imuneCond]"%E()), [True,['necrótico','veneno'],['amedrontado','paralisado','envenenado']])
# "It can move through other creatures and objects as if they were difficult terrain"
poe('Goblin A',6,5); poe('Goblin B',6,4); poe('Goblin C',6,6); G("window.__c=%s"%E()); turnoE()
confere('atravessa o inimigo pagando terreno difícil, sem parar nele', G("var r=G.caminhosDe(window.__c);return [r['7,5']&&r['7,5'].custo,!!r['6,5']]"), [3,False])
# "the creature must succeed on a Wisdom saving throw or be frightened of the undead until the end of the target's next turn"
d20(15,1); faces(5); Ga("await G.atacar(window.__c,%s,window.__c.fi.armas[0])"%u_('Goblin A'))
confere('Toque Mortal: amedrontado do fantasma', G("var e=%s.ef.amedrontado;return !!e&&e.fonte===window.__c&&e.dur.quando"%u_('Goblin A')), 'fim')
fimC()
invoca('invocar-morto-vivo','esqueleto',5,5); f=inv()
confere('esqueleto: PV 20, Raio do Túmulo 2d4+6 a até 45 m', (f['hp'],f['armas'],G("return %s.fi.armas[0].distancia"%E())), (20,[['Raio do Túmulo',atq,'2d4+6','necrótico']],[150,150]))
poe('Goblin A',11,5); turnoE(); G("window.__c=%s"%E()); d20(15); faces(2,3); h=hp('Goblin A'); Ga("await G.atacar(window.__c,%s,window.__c.fi.armas[0])"%u_('Goblin A'))
confere('o raio acerta de longe: 2+3+6', h-hp('Goblin A'), 11)
fimC()
# Aura Pútrida: "Any creature, other than you, that starts its turn within 5 feet of the spirit must succeed on a Constitution saving throw or be poisoned until the start of its next turn"
invoca('invocar-morto-vivo','putrido',5,5); poe('Goblin A',6,5); poe('Guerreiro',4,5); poe('Maga',5,6); G("window.__c=%s"%E())
for n in ['Goblin A','Guerreiro']:
    d20(1); G("window.__t=%s"%u_(n)); Ga("await G.aurasEspiritos(window.__t)")
    confere('a aura envenena '+n+' (aliado também)', ef1(n,'envenenado'), True)
d20(1); G("window.__t=%s"%u_('Maga')); Ga("await G.aurasEspiritos(window.__t)"); confere('menos quem invocou', ef1('Maga','envenenado'), False)
# "If the target is poisoned, it must succeed on a Constitution saving throw or be paralyzed until the end of its next turn"
d20(15,1); faces(3); Ga("await G.atacar(window.__c,%s,window.__c.fi.armas[0])"%u_('Goblin A'))
confere('a garra paralisa o envenenado', ef1('Goblin A','paralisado'), True)
fimC()
# ---------------- Cria das Sombras ----------------
# "AC 11 + the level; HP 35 + 15 per level above 3rd; necrotic resistance; frightened immunity"
invoca('invocar-cria-sombras','furia',5,5); f=inv()
confere('sombra: PV 35, CA 14, Mão Gélida 1d12+6 de frio', (f['hp'],f['ca'],f['armas']), (35,14,[['Mão Gélida',atq,'1d12+6','frio']]))
# "Dreadful Scream (1/Day). Each creature within 30 feet of it must succeed on a Wisdom saving throw or be frightened of the spirit for 1 minute"
poe('Goblin A',7,5); poe('Goblin B',13,11); poe('Guerreiro',4,5); poe('Maga',2,5); turnoE(); G("window.__c=%s"%E())
d20(1,1,1,1,1); Ga("await G.gritoPavoroso(window.__c)"); pronto()
confere('o grito pega os dois lados, e não quem está longe', (ef1('Goblin A','amedrontado'),ef1('Guerreiro','amedrontado'),ef1('Maga','amedrontado'),ef1('Goblin B','amedrontado')), (True,True,True,False))
G("G.menu()"); espera(300)
confere('uma vez por dia', (item('Grito Pavoroso') or [True])[0], False)
# Terror Frenzy: "advantage on attack rolls against frightened creatures"
confere('Frenesi do Terror', G("var c=window.__c;return G.vantagemDe(c,%s,c.fi.armas[0],false).mo.indexOf('Frenesi do Terror')>=0"%u_('Goblin A')), True)
fimC(); confere('a duração passa a contar pelos turnos da Maga', G("return %s.ef.amedrontado&&%s.ef.amedrontado.dur.u===%s"%(u_('Goblin A'),u_('Goblin A'),u_('Maga'))), True)
# Weight of Sorrow: "starts its turn within 5 feet of the spirit has its speed reduced by 20 feet until the start of that creature's next turn"
invoca('invocar-cria-sombras','desespero',5,5); poe('Goblin A',6,5); G("window.__t=%s"%u_('Goblin A')); a=G("return G.casas(window.__t)"); Ga("await G.aurasEspiritos(window.__t)")
confere('o goblin perde 6 m (4 casas)', a-G("return G.casas(window.__t)"), 4)
fimC()
invoca('invocar-cria-sombras','medo',5,5); turnoE()
confere('de dia, não há Furtividade Sombria', (item('Furtividade Sombria') or [True])[0], False)
fimC()
