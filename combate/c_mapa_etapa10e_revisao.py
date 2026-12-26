# Revisão da etapa 10, 5ª parte (26/12/2026): Guerreiro Psiônico e Cavaleiro Rúnico pelo texto do Caldeirão de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Psiônico':(3,3),'Rúnico':(3,5),'Gélido':(3,7),'Goblin A':(4,3),'Goblin B':(4,5),'Goblin C':(4,7),'Goblin D':(9,4),'Goblin E':(9,6)}
Q,R,Z,GA,GB,GC=[u_(n) for n in ('Psiônico','Rúnico','Gélido','Goblin A','Goblin B','Goblin C')]
def zera():
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.psiUsado=u.giganteUsado=false;u.atqTurno=0;u.fi.imuneCond=undefined;u.fi.resist=undefined;if(u.team==='b')u.fi.tracosR=undefined})"); ev("__G.reacoes('sempre')")
def ataca(q,alvo,arma='fi.armas[0]',opt='{}'):
    h=hp(alvo); Ga("await G.atacar(%s,%s,%s.%s,%s)"%(u_(q),u_(alvo),u_(q),arma,opt)); pronto(); return h-hp(alvo)
def rec(n,k): return G("return %s.rec['%s']"%(u_(n),k))
def leva(n,q,tipo,fonte=None): h=hp(n); Ga("await G.dano(%s,%d,'%s',%s)"%(u_(n),q,tipo,u_(fonte) if fonte else 'null')); pronto(); return h-hp(n)
def dados8(*v): ev("(function(){var L=%s;if(!R5.__d)R5.__d=R5.d;R5.d=function(f){return f===8&&L.length?L.shift():R5.__d(f)}})()"%json.dumps(list(v)))

INT=G("return R5.mod(%s.fi.atr.int)"%Q)
zera(); confere('a ficha dá Inteligência ao Psiônico (soma nos dois poderes)', (INT>0,G("return %s.fi.psi.mod"%Q)), (True,INT))
# "Once on each of your turns, immediately after you hit a target within 30 feet of you with an attack and deal damage to it with a weapon"
G("%s.ef.golpePsi={}"%Q); vez('Goblin A'); d20(15); ataca('Psiônico','Goblin A'); d20(); confere('no turno de outro (reação), o Golpe Psíquico não sai', (rec('Psiônico','psi'),ef1('Psiônico','golpePsi')), (6,True))
zera(); vez('Psiônico'); poe('Goblin D',13,3); G("%s.ef.golpePsi={}"%Q); BESTA="fi.armas.filter(function(a){return a.distancia})[0]"; d20(15); ataca('Psiônico','Goblin D',BESTA); d20()
confere('a 15 m, longe demais (só até 9 m)', (rec('Psiônico','psi'),ef1('Psiônico','golpePsi')), (6,True))
poe('Goblin D',9,3); d20(15); ataca('Psiônico','Goblin D',BESTA); d20(); confere('a 9 m, sai', (rec('Psiônico','psi'),ef1('Psiônico','golpePsi')), (5,False))

# Campo Protetor: "When you or another creature you can see within 30 feet of you takes damage" (não só de ataque) "... reduce the damage taken by the number rolled plus your Intelligence modifier (minimum reduction of 1)"
zera(); dados8(4); confere('fogo do chão no aliado: 10 - (4+%d)'%INT, (leva('Rúnico',10,'fogo'),rec('Psiônico','psi')), (10-4-INT,5))
zera(); dados8(4); G("%s.fi.resist=['fogo']"%R); confere('corta antes da resistência: metade de (20 - 4 - %d)'%INT, leva('Rúnico',20,'fogo'), (20-4-INT)//2)
zera(); dados8(8); confere('mais do que o dano: nada passa, e ninguém é tratado como imune', (leva('Rúnico',3,'fogo'),logtem('imune')), (0,False))
zera(); G("%s.fi.psi=Object.assign({},%s.fi.psi,{mod:-1})"%(Q,Q)); dados8(1); confere('"minimum reduction of 1" (1 no dado e -1 de Inteligência)', leva('Rúnico',10,'fogo'), 9); G("%s.fi.psi.mod=%d"%(Q,INT))
zera(); poe('Rúnico',12,3); dados8(4); confere('a mais de 9 m, não alcança', (leva('Rúnico',10,'fogo'),rec('Psiônico','psi')), (10,6))
zera(); G("%s.rec.runa_nuvem=0"%Z); d20(20); faces(6); dados8(5); d=ataca('Goblin B','Rúnico'); d20(); semfaces(); confere('num ataque, continua valendo, uma vez só', (rec('Psiônico','psi'),logtem('Campo Protetor')), (5,True))

# Movimento Telecinético: "As an action ... to an unoccupied space you can see"
zera(); vez('Psiônico'); G("%s.acao=false;%s.acaoExtra=true;G.menu()"%(Q,Q)); confere('é uma ação própria: a ação extra da Velocidade não serve', item('Movimento Telecinético')[0], False)
zera(); ev("__G.luz('noite')"); poe('Gélido',4,2); G("G.U.forEach(function(u){u.luzes=[]});%s.luzes=[{tipo:'tocha'}];G.checaVisao()"%Q); L=G("return G.teleCasas(%s,%s)"%(Q,Z))
confere('de noite, só casas que o Psiônico enxerga (humano, com uma tocha)', ('5,3' in L, G("return G.teleCasas(%s,%s).every(function(k){var p=k.split(',');return G.luzPara(%s,+p[0],+p[1])>0})"%(Q,Z,Q))), (True,True))
G("%s.luzes=[]"%Q); G("G.checaVisao()"); confere('no escuro, nenhuma', G("return G.teleCasas(%s,%s).length"%(Q,Z)), 0); ev("__G.luz('dia')")
zera(); vez('Psiônico'); G("G.magico().push({tipo:'adagas',zd:1,x:6,z:3,dono:%s,dano:'4d4',tipoD:'cortante',pegou:new Map()})"%GA); casa('6,3'); ev("__G.reacoes('sempre')"); G("%s.rec.psi=0"%Q); h=hp('Gélido'); Ga("await G.telecinese(%s,%s)"%(Q,Z)); pronto()
confere('quem é posto numa área sofre como quem entra nela', (U('Gélido')['x'],hp('Gélido')<h), (6,True)); G("var M=G.magico();for(var i=M.length-1;i>=0;i--)if(M[i].tipo==='adagas')M.splice(i,1)")

# Poder do Gigante: "Once on each of your turns" e "you become Large"
zera(); vez('Rúnico'); escolhe('Poder do Gigante'); vez('Goblin B'); limpalog(); d20(15); ataca('Rúnico','Goblin B'); d20(); confere('no ataque de oportunidade, sem o 1d6', logtem('Poder do Gigante 1d6'), False)
confere('conta como Grande para agarrar e empurrar: alcança um Enorme', (G("return G.tamN(%s)"%R),G("%s.fi.tam='E';var r=G.podeManobra(%s,%s);delete %s.ef.gigante;var s=G.podeManobra(%s,%s);%s.fi.tam='P';return [r,s]"%(GB,R,GB,R,R,GB,GB))), (3,[True,False]))
G("%s.ef.aumentado={k:'aum',fonte:%s}"%(R,Q)); confere('Aumentar também muda o tamanho (Médio vira Grande)', G("return G.tamN(%s)"%R), 3); G("delete %s.ef.aumentado"%R)

# Runa da Nuvem: "choose a different creature within 30 feet of you, other than the attacker"
zera(); poe('Goblin D',8,7); ev("__G.reacoes(null)"); G("%s.rec.psi=0;G.U.forEach(function(u){if(u.name!=='Gélido')u.reacao=false})"%Q); hb,hd=hp('Goblin B'),hp('Goblin D'); d20(20); faces(4,4)
ev("(function(){var G=__G.forca(function(g){return g});window.__f=0;G.atacar(%s,%s,%s.fi.armas[0]).then(function(){window.__f=1})})();null"%(GC,Z,GC))
for _ in range(60):
    if ev("__G.pergunta()"): break
    espera(100)
confere('a pergunta avisa que dá para escolher', 'à sua escolha' in (ev("__G.pergunta()") or ''), True); ev("__G.responde(true)"); espera(300)
confere('escolhe no mapa, entre os goblins a até 9 m', 'Para quem vai o golpe' in (ev("__G.pergunta()") or ''), True); tocaU('Goblin D'); ev("document.querySelector('#reage [data-r=sim]').click()")
for _ in range(150):
    if ev("window.__f"): break
    espera(100)
pronto(); d20(); semfaces(); confere('o golpe vai para o escolhido (Goblin D), não para o mais perto', (hp('Goblin D')<hd,hp('Goblin B')==hb,rec('Gélido','runa_nuvem')), (True,True,0)); ev("__G.reacoes('sempre')")

# Runa da Pedra: "darkvision out to a range of 120 feet"; "the creature is charmed by you for 1 minute. While charmed in this way, the creature has a speed of 0 and is incapacitated"
zera(); confere('visão no escuro de 36 m, só com a Runa da Pedra', (G("return G.dvDe(%s)"%R),G("return G.dvDe(%s)"%Z)), (120,0))
def pedra(): d20([2,3],2); Ga("await G.fimDeTurno(%s)"%GB); pronto(); d20(); return (ef1('Goblin B','enfeiticado'),ef1('Goblin B','incapacitado'))
confere('falhou: enfeitiçado pelo Rúnico, incapacitado e parado', (pedra(),G("return G.deslocPes(%s)"%GB)), ((True,True),0))
G("G.tiraEf(%s,'incapacitado')"%GB); confere('os dois acabam juntos', (ef1('Goblin B','enfeiticado'),ef1('Goblin B','incapacitado')), (False,False))
zera(); G("%s.fi.imuneCond=['enfeiticado']"%GB); confere('quem é imune a encanto não é pego, e a runa não se gasta', (pedra(),rec('Rúnico','runa_pedra')), ((False,False),1))
zera(); G("%s.fi.tracosR=['Ancestral Feérico']"%GB); limpalog(); pedra(); confere('"advantage on saving throws against being charmed" vale', logtem('Ancestral Feérico'), True)

# Runa do Gelo: "+2 bonus to all ability checks and saving throws that use Strength or Constitution"
zera(); vez('Gélido'); escolhe('Runa do Gelo'); bA=G("return G.perDe(%s,'atletismo')"%Z); confere('a chance de agarrar mostra o +2', ('%+d contra'%(bA+2)) in G("return G.prevDisputa(%s,%s,'atletismo',['atletismo','acrobacia'])"%(Z,GC)), True)
G("%s.ef.orientacao={fonte:%s}"%(Z,Q)); limpalog(); d20(11,5); faces(3); Ga("r=await G.disputa(%s,'atletismo',%s,['atletismo'],'teste')"%(Z,GC)); pronto(); d20(); semfaces(); L=[l for l in ev('window.__LOG') if 'Atletismo d20' in l]
confere('com a Orientação, o registro separa o dado, o +2 e o 1d4', bool(L) and 'd20 11 ' in L[0] and '+ 2 (Runa do Gelo)' in L[0] and '+ 3 (1d4 Orientação) = %d;'%(11+bA+2+3) in L[0], True)
if not (L and '+ 2 (Runa do Gelo)' in L[0]): print(L)
