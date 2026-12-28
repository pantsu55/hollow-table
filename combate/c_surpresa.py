# Etapa 17: Surpresa (decisão do Gabriel, 27/12/2026). "If you're surprised, you can't move or take an action on your first turn of the combat,
# and you can't take a reaction until that turn ends." Assassinar: "any hit you score against a creature that is surprised is a critical hit."
exec(open('/tmp/vila/c_acao_base.py').read())
def log(): return ev("[].map.call(document.querySelectorAll('#reg li'),function(l){return l.textContent})")
def tem(t): return any(t in l for l in log())
def limpalog(): ev("document.querySelectorAll('#reg li').forEach(function(l){l.remove()})")
ev('__G.rapido()'); ev('__G.auto(false)')
so('Zarek','Vesh','Goblin'); semMagiaRaca()
poe('Zarek',6,7); poe('Goblin',7,7); poe('Vesh',5,7); pv('Goblin',80); pv('Zarek',60)
G("G.U[%d].ef.surpreso={};G.orderBar()"%N['Goblin'])
confere('a etiqueta diz surpreendido', ev("/surpreendido/.test(document.querySelector('#order').innerHTML)"), True)
confere('sem reação enquanto surpreendido', G("return G.reacaoLivre(G.U[5])"), False)
confere('não está incapacitado (não é condição)', G("return G.podeAgir(G.U[5])"), True)
# sair do alcance dele não provoca ataque de oportunidade antes do primeiro turno dele
vez('Zarek'); limpalog(); ev('__G.toca(6,10)'); espera(1500); pronto()
confere('Zarek se afasta sem ser atacado', (U('Zarek')['x'],U('Zarek')['z'],U('Zarek')['hp']), (6,10,60)); confere('o Goblin não reage', tem('Goblin ataca') or tem('oportunidade'), False)
# controle: sem a marca, o mesmo passo provoca o ataque de oportunidade
poe('Zarek',6,7); G("delete G.U[5].ef.surpreso;G.U[5].reacao=true"); vez('Zarek'); limpalog(); ev('__G.toca(6,10)'); espera(2500); pronto()
confere('sem surpresa, o mesmo passo provoca o ataque', G("return G.U[5].reacao"), False)
pv('Zarek',60); G("G.U[5].ef.surpreso={}")
# Assassinar: acerto contra surpreendido é crítico; contra quem não está, não
poe('Zarek',9,9); poe('Vesh',6,7); G("G.U[1].fi.assassino=1")
G("G.U[5].turnoNum=0")
confere('Assassinar: vantagem contra quem ainda não agiu', G("var v=G.U[1],g=G.U[5];return G.vantagemDe(v,g,v.fi.armas[0],false).pos.indexOf('Assassinar')>=0"), True)
limpalog(); d20([12,12]); Ga("await G.atacar(G.U[1],G.U[5],G.U[1].fi.armas[0])")
confere('12 no dado contra surpreendido: crítico', (tem('acerta quem está surpreendido'), tem('CRÍTICO') or tem('crítico')), (True, True))
d20([1,1]); limpalog(); Ga("await G.atacar(G.U[1],G.U[5],G.U[1].fi.armas[0])"); confere('quem erra não faz crítico', tem('acerta quem está surpreendido'), False)
G("delete G.U[5].ef.surpreso"); limpalog(); d20([12,12]); Ga("await G.atacar(G.U[1],G.U[5],G.U[1].fi.armas[0])"); confere('sem a marca, 12 é acerto comum', tem('acerta quem está surpreendido'), False)
d20(); pv('Goblin',80); G("G.U[5].ef.surpreso={}")
# o turno do surpreendido passa sozinho: não anda, não age, e depois volta a reagir
x0=(U('Goblin')['x'],U('Goblin')['z']); limpalog(); ev("__G.vez('Goblin')"); espera(400)
confere('no turno: sem ação, bônus nem movimento', (U('Goblin')['acao'],U('Goblin')['bonus'],U('Goblin')['mov']), (False,False,0))
for _ in range(60):
    if ev('__G.estado()')['ativo']!='Goblin': break
    espera(100)
confere('a vez passa sozinha', ev('__G.estado()')['ativo']!='Goblin', True)
confere('registro diz que está surpreendido', tem('Goblin está surpreendido: não anda nem age'), True)
confere('não saiu do lugar', (U('Goblin')['x'],U('Goblin')['z']), x0)
confere('a marca sai no fim do turno', 'surpreso' in ef('Goblin'), False); confere('já pode reagir', G("G.U[5].reacao=true;return G.reacaoLivre(G.U[5])"), True)
# herói surpreendido: o menu não abre e a vez passa
pronto(); G("G.U[0].ef.surpreso={}"); limpalog(); ev("__G.vez('Zarek')"); espera(300)
confere('herói surpreendido não tem menu na tela', ev("(function(){var c=document.querySelector('#cmd');return c.hidden||getComputedStyle(c).display==='none'||!c.querySelector('.ci')})()"), True)
for _ in range(60):
    if ev('__G.estado()')['ativo']!='Zarek': break
    espera(100)
confere('a vez do herói passa', (ev('__G.estado()')['ativo']!='Zarek', tem('Zarek está surpreendido')), (True, True))
confere('herói sem a marca depois', 'surpreso' in ef('Zarek'), False)
# morto ou caído não carrega a marca para a volta
pronto(); G("G.U[5].ef.surpreso={};G.U[5].hp=0;G.U[5].morto=true")
for _ in range(4):
    pronto(); ev("__G.escolhe('Encerrar turno')"); espera(500)
confere('quem morreu perde a marca', G("return !!G.U[5].ef.surpreso"), False)
