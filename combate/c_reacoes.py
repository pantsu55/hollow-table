# Reações (etapa 4): a pergunta no estilo do BG3 (Usar / Não usar), os ajustes Perguntar, Sempre e Nunca,
# e as reações migradas (ataque de oportunidade, ação preparada, Aparar, Esquiva Sobrenatural) mais o Escudo Arcano.
exec(open('/tmp/vila/c_acao_base.py').read())
def bg(js):
    """começa algo assíncrono sem esperar (a pergunta da reação fica na tela)"""
    ev("window.__p=null;(async function(){var G=__G.forca(function(g){return g});%s})().then(function(r){window.__p={r:r===undefined?null:r}},function(e){window.__p={e:String(e.stack||e)}});null"%js)
def fimbg(t=30000):
    for _ in range(int(t/100)):
        p=ev('window.__p')
        if p is not None:
            if 'e' in p: print('ERR assíncrono: '+p['e'][:300])
            return p.get('r')
        espera(100)
    print('ERR travou esperando'); return None
def pergunta(t=6000):
    for _ in range(int(t/100)):
        p=ev('__G.pergunta()')
        if p: return p
        espera(100)
    return None
def slots(n): return G("return JSON.stringify(G.U[%d].slots)"%N[n])
ev('__G.reacoes(null)'); ev("localStorage.removeItem('vila.reacoes')")
so('Zarek','Vesh','Ilyra','Goblin'); pv('Goblin',80)
vez('Zarek'); poe('Zarek',2,12); poe('Ilyra',5,7); poe('Goblin',6,7); poe('Vesh',4,9); poe('Capitão Rask',12,3)
CA=G("return G.ca(G.U[2])"); B=4
confere('ajuste padrão: herói pergunta, monstro faz sempre', (ev("__G.ajuste('Ilyra','escudo')"), ev("__G.ajuste('Capitão Rask','aparar')")), ('perguntar','sempre'))
confere('reações de cada um', (G("return G.reacoesDe(G.U[2])"), G("return G.reacoesDe(G.U[1])"), G("return G.reacoesDe(G.U[7])")),
        (['oportunidade','escudo'], ['oportunidade','esquiva'], ['oportunidade','aparar']))
# 1) o goblin acertaria por 1: pergunta o Escudo Arcano; Usar → a CA vira CA+5 e o ataque erra
hp0=U('Ilyra')['hp']; s0=G("return G.U[2].slots[1]")
d20(CA+1-B); bg("return (await G.atacar(G.U[5],G.U[2],G.U[5].fi.armas[0])).acerto"); p=pergunta()
confere('perguntou o Escudo Arcano', bool(p) and 'Escudo Arcano' in p and ('A CA vira %d'%(CA+5)) in p and 'Goblin acerta Ilyra' in p, True)
tela('reacao_escudo')
ev('__G.responde(true)'); r=fimbg(); novos()
confere('o ataque errou, sem dano', (r, U('Ilyra')['hp']), (False, hp0))
confere('gastou um espaço de 1º e a reação', (G("return G.U[2].slots[1]"), G("return G.U[2].reacao")), (s0-1, False))
confere('fica com +5 de CA', ('escudoArcano' in ef('Ilyra'), G("return G.ca(G.U[2])")), (True, CA+5))
# 2) com o escudo, 18 contra 20 erra sem perguntar nada
d20(CA+3-B); bg("return (await G.atacar(G.U[5],G.U[2],G.U[5].fi.armas[0])).acerto"); r=fimbg()
confere('segundo ataque erra pelo escudo', (r, ev('__G.pergunta()')), (False, None))
# 3) acaba no começo do turno da Ilyra
vez('Ilyra'); novos(); confere('o escudo acabou', ('escudoArcano' in ef('Ilyra'), G("return G.ca(G.U[2])")), (False, CA))
confere('o menu mostra o Escudo Arcano como reação', item('Escudo Arcano')[:2], [False, 'reação · Perguntar'])
# 4) ataque que acertaria mesmo com +5, ou que já erraria: não pergunta
for d,quer in ((CA+5-B, True), (CA-1-B, False)):
    d20(d); bg("return (await G.atacar(G.U[5],G.U[2],G.U[5].fi.armas[0])).acerto"); espera(600)
    confere('não pergunta (d20 %d)'%d, ev('__G.pergunta()'), None); confere('resultado', fimbg(), quer)
G("G.U[2].hp=G.U[2].hpMax")
# 5) Não usar: o ataque acerta, o espaço fica e a reação continua livre
s1=G("return G.U[2].slots[1]"); d20(CA+1-B); bg("return (await G.atacar(G.U[5],G.U[2],G.U[5].fi.armas[0])).acerto"); p=pergunta()
ev('__G.responde(false)'); r=fimbg(); novos()
confere('Não usar', (r, G("return G.U[2].slots[1]"), G("return G.U[2].reacao")), (True, s1, True))
# 6) Nunca: nem pergunta; Sempre: usa sozinho
ev("__G.ajuste('Ilyra','escudo','nunca')"); d20(CA+1-B); bg("return (await G.atacar(G.U[5],G.U[2],G.U[5].fi.armas[0])).acerto"); espera(600)
confere('Nunca: não pergunta', ev('__G.pergunta()'), None); confere('Nunca: acertou', fimbg(), True)
ev("__G.ajuste('Ilyra','escudo','sempre')"); d20(CA+1-B); bg("return (await G.atacar(G.U[5],G.U[2],G.U[5].fi.armas[0])).acerto"); espera(600)
confere('Sempre: não pergunta', ev('__G.pergunta()'), None); confere('Sempre: bloqueou', fimbg(), False)
confere('o ajuste fica salvo no navegador', ev("JSON.parse(localStorage.getItem('vila.reacoes')).Ilyra.escudo"), 'sempre')
ev("__G.ajuste('Ilyra','escudo','perguntar')"); G("G.tiraEf(G.U[2],'escudoArcano');G.U[2].hp=G.U[2].hpMax")
# 7) Mísseis Mágicos contra quem tem Escudo Arcano (a Vesh ganha a magia só neste teste)
G("var v=G.U[1];v._fi=v.fi;v.fi=Object.assign({},v.fi,{magias:['escudo']});v.slots={1:1};v.reacao=true")
hpV=U('Vesh')['hp']; bg("await G.conjurar(G.U[2],'misseis',G.U[1])"); p=pergunta()
confere('pergunta contra os mísseis', bool(p) and 'Mísseis Mágicos em Vesh' in p and 'não causam dano' in p, True)
ev('__G.responde(true)'); fimbg(); novos()
confere('mísseis bloqueados', (U('Vesh')['hp'], G("return G.U[1].slots[1]"), 'escudoArcano' in ef('Vesh')), (hpV, 0, True))
G("var v=G.U[1];v.fi=v._fi;delete v._fi;G.tiraEf(v,'escudoArcano');v.reacao=true")
# 8) Esquiva Sobrenatural: a Vesh corta o dano pela metade (antes da resistência)
poe('Goblin',5,9); hpV=U('Vesh')['hp']; d20(18); bg("return (await G.atacar(G.U[5],G.U[1],G.U[5].fi.armas[0])).dano"); p=pergunta()
confere('pergunta a Esquiva', bool(p) and 'Esquiva Sobrenatural' in p and 'metade' in p, True)
tela('reacao_esquiva')
ev('__G.responde(true)'); d=fimbg(); novos()
confere('metade do dano', hpV-U('Vesh')['hp'], d//2)
# 9) Aparar do Capitão Rask (monstro, Sempre): sem pergunta
G("G.U[7].reacao=true"); poe('Capitão Rask',3,12); CAR=G("return G.ca(G.U[7])"); BZ=G("return G.U[0].fi.armas[0].ataque")
d20(CAR+1-BZ); bg("return (await G.atacar(G.U[0],G.U[7],G.U[0].fi.armas[0])).acerto"); espera(600)
confere('Aparar sem pergunta', ev('__G.pergunta()'), None); r=fimbg(); novos()
confere('aparado', (r, G("return G.U[7].reacao")), (False, False))
poe('Capitão Rask',12,3)
# 10) ataque de oportunidade pergunta ao jogador; Usar ataca
vez('Goblin'); poe('Ilyra',2,11); poe('Vesh',2,13); poe('Goblin',6,7); poe('Zarek',5,7); G("G.U[0].reacao=true;G.menu()"); hpG=U('Goblin')['hp']
d20(18); escolhe('Mover'); toca(9,7); p=pergunta()
confere('pergunta o ataque de oportunidade', bool(p) and 'Ataque de oportunidade' in p and 'Goblin vai sair do alcance de Zarek' in p, True)
tela('reacao_oportunidade')
ev('__G.responde(true)'); pronto(); novos()
confere('o goblin levou o ataque e seguiu', (U('Goblin')['hp']<hpG, (U('Goblin')['x'],U('Goblin')['z'])), (True,(9,7)))
# 11) ação preparada pergunta; Não usar deixa preparada para o próximo inimigo
vez('Zarek'); poe('Goblin',8,7); G("G.menu()"); escolhe('Preparar'); escolhe('Machado de Batalha')
vez('Goblin'); escolhe('Mover'); toca(6,7); p=pergunta()
confere('pergunta a ação preparada', bool(p) and 'Ação preparada' in p and 'chega ao alcance' in p, True)
ev('__G.responde(false)'); pronto(); novos()
confere('continua preparado e com reação', ('preparado' in ef('Zarek'), G("return G.U[0].reacao")), (True, True))
# 12) na ficha completa, os três ajustes por reação
ev("__G.forca(function(G){G.abreFicha(G.U[2])})"); espera(300)
confere('bloco Reações', ev("[].map.call(document.querySelectorAll('#fichaC .rea .nm'),function(e){return e.textContent.trim()})"), ['Ataque de oportunidade','Escudo Arcano'])
ev("document.querySelector('#fichaC [data-ra=escudo][data-aj=nunca]').click()"); espera(100)
confere('Nunca escolhido na ficha', (ev("__G.ajuste('Ilyra','escudo')"), ev("document.querySelector('#fichaC [data-ra=escudo][data-aj=nunca]').getAttribute('aria-pressed')")), ('nunca','true'))
ev("document.querySelector('#fichaC .rea').scrollIntoView()"); tela('reacao_ficha')
ev("document.querySelector('#fichaC [data-ra=escudo][data-aj=perguntar]').click()"); ev("__G.forca(function(G){})"); pg.keyboard.press('Escape')
