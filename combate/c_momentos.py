# Os oito momentos de reação disparam no motor (etapa 4). Para os momentos que ainda não têm reação de verdade
# (elas chegam com as magias, classes e talentos), o teste registra reações de mentira no Pip e confere que
# cada momento chama a reação e que o efeito dela vale: desvantagem, total menor, CA, dano de volta, magia anulada, queda sem dano.
exec(open('/tmp/vila/c_acao_base.py').read())
semMagiaRaca()
ev('__G.reacoes("sempre")')
so('Zarek','Ilyra','Pip','Goblin'); pv('Goblin',80)
vez('Zarek'); poe('Zarek',5,7); poe('Goblin',6,7); poe('Pip',4,8); poe('Ilyra',2,11)
G("""window.__T={};function T(k,mom,pode,usa){G.REACOES[k]={nome:'Teste '+mom,mom:mom,tem:function(u){return u.name==='Pip'&&window.__liga===mom},txt:'teste',
  pode:pode,diz:function(){return ''},prev:function(){return ''},usa:async function(r,c){__T[mom]=(__T[mom]||0)+1;await usa(r,c)}}}
 T('t_antes','antes',function(r,c){return c.alvo.team===r.team},function(r,c){c.neg.push('teste')});
 T('t_jogada','jogada',function(r,c){return c.alvo.team===r.team},function(r,c){c.mod-=10;c.mods.push('teste −10')});
 T('t_atingido','atingido',function(r,c){return c.alvo.team===r.team&&!c.misseis},function(r,c){c.caTot+=10;c.caMais.push('teste +10');c.fimTxt='bloqueado'});
 T('t_dano','dano',function(r,c){return c.alvo.team===r.team&&c.fonte&&c.fonte.team!==r.team},async function(r,c){await G.dano(c.fonte,3,'radiante',r)});
 T('t_erra','erra',function(r,c){return c.alvo.team===r.team},function(r,c){});
 T('t_conjura','conjura',function(r,c){return c.quem.team===r.team&&c.quem!==r},function(r,c){c.anula=true});
 T('t_move','move',function(r,c){return c.fase==='sai'&&c.quem.team!==r.team},function(r,c){});
 T('t_cai','cai',function(r,c){return c.quem===r},function(r,c){c.anula=true});""")
def liga(m): G("window.__liga=%s;G.U.forEach(function(u){u.reacao=true})"%json.dumps(m))
def T(m): return ev("window.__T[%s]||0"%json.dumps(m))
B=4; CAZ=G("return G.ca(G.U[0])")
# 1) antes da jogada: desvantagem (15 e 3 → fica o 3, erra)
liga('antes'); d20([15,3]); r=Ga("r=(await G.atacar(G.U[5],G.U[0],G.U[5].fi.armas[0])).acerto"); novos()
confere('antes da jogada', (T('antes'), r), (1, False))
# 2) depois da jogada: −10 no total vira erro
liga('jogada'); d20(CAZ+2-B); r=Ga("r=(await G.atacar(G.U[5],G.U[0],G.U[5].fi.armas[0])).acerto"); novos()
confere('depois da jogada', (T('jogada'), r), (1, False))
# 3) ao ser atingido: +10 de CA vira erro
liga('atingido'); d20(CAZ+2-B); r=Ga("r=(await G.atacar(G.U[5],G.U[0],G.U[5].fi.armas[0])).acerto"); novos()
confere('ao ser atingido', (T('atingido'), r), (1, False))
# 4) ao sofrer dano: 3 radiantes de volta em quem bateu
liga('dano'); hpG=U('Goblin')['hp']; d20(18); r=Ga("r=(await G.atacar(G.U[5],G.U[0],G.U[5].fi.armas[0])).acerto"); novos()
confere('ao sofrer dano', (T('dano'), r, hpG-U('Goblin')['hp']), (1, True, 3))
# 5) quando um inimigo erra
liga('erra'); d20(2); Ga("await G.atacar(G.U[5],G.U[0],G.U[5].fi.armas[0])"); novos()
confere('quando um inimigo erra', T('erra'), 1)
# 6) quando alguém conjura: a magia se perde (o espaço de círculo também)
liga('conjura'); poe('Goblin',8,11); hpG=U('Goblin')['hp']; s1=G("return G.U[2].slots[1]")
Ga("await G.conjurar(G.U[2],'misseis',G.U[5])"); novos()
confere('quando alguém conjura', (T('conjura'), U('Goblin')['hp'], G("return G.U[2].slots[1]")), (1, hpG, s1-1))
# 7) quando alguém se move (saindo do alcance)
liga('move'); ev("__G.ajuste('Pip','oportunidade','nunca')"); vez('Goblin'); poe('Zarek',2,12); poe('Pip',5,7); poe('Goblin',6,7); G("G.menu()"); escolhe('Mover'); toca(9,7); pronto(); novos()
confere('quando alguém se move', T('move'), 1); ev("localStorage.removeItem('vila.reacoes')")
# 8) ao cair: a queda não machuca
liga('cai'); hpP=U('Pip')['hp']; r=Ga("r=await G.caiDeAltura(G.U[4],8,2)"); novos()
confere('ao cair', (T('cai'), r, U('Pip')['hp']), (1, False, hpP))
# uma reação por rodada: depois de usar, o mesmo momento não dispara de novo
liga('antes'); G("G.U[4].reacao=false"); d20(15); Ga("await G.atacar(G.U[5],G.U[0],G.U[5].fi.armas[0])"); novos()
confere('sem reação, não dispara', T('antes'), 1)
G("Object.keys(G.REACOES).forEach(function(k){if(/^t_/.test(k))delete G.REACOES[k]});window.__liga=null")
