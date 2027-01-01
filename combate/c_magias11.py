# Ajustes do Gabriel depois de testar a etapa 7 (15/12/2026): Santuário no ataque de oportunidade, Amizade Animal muda de lado,
# Saltar, frutinhas na ficha, Virar e virar sozinho, aura dos efeitos, chuva com poças, molhado e água eletrificada
exec(open('/tmp/vila/c_acao_base.py').read())
def fi(quem,js): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));%s"%(N[quem],js))
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def conj(quem,id,alvo=None,ponto=None): Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def novo(n,v=60): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.spr.visible=true;g.ef={};g.reacao=true;G.orderBar()"%(N[n],v))
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def santR(*o): ev("window.__santR=%s"%json.dumps(list(o)))
so('Zarek','Ilyra','Pip','Senna','Goblin','Goblin B','Zumbi')
fi('Senna',"u.fi.magias=(u.fi.magias||[]).concat(['bom-fruto','amizade-animal','criar-destruir-agua']);u.fi.conjurador=u.fi.conjurador||{atr:'sab',cd:13,ataque:5};u.slots={1:6,2:2};u.slotsMax={1:6,2:2}")
fi('Pip',"u.fi.magias=u.fi.magias.concat(['santuario','detectar-magia','detectar-bem-mal']);u.slots={1:9,2:3};u.slotsMax={1:9,2:3}")
fi('Ilyra',"u.fi.magias=u.fi.magias.concat(['salto'])")
for n in ('Goblin','Goblin B','Zumbi','Zarek','Pip','Senna','Ilyra'): pv(n,60)

# ---- Santuário: o ataque de oportunidade do goblin que falha não vai para outro (perde) ----
vez('Ilyra'); poe('Ilyra',5,7); poe('Goblin',6,7); poe('Zarek',6,8); poe('Pip',3,7); poe('Senna',2,9); poe('Goblin B',12,12); poe('Zumbi',13,12)
G("G.poeEf(G.U[2],'santuario',{fonte:G.U[4],cd:20},true)")
santR(0); d20(1); Ga("var u=G.U[5];u.reacao=true;r=await G.atacar(u,G.U[2],u.fi.armas[0])")
confere('fora do turno dele (reação): falhou e perde o ataque, sem mudar de alvo', (logtem('Goblin muda o alvo'), logtem('Goblin perde o ataque (Santuário)')), (False, True))
confere('o efeito de runas não fica no mapa', G("return G.fxVivos?G.fxVivos().length:0")<=2, True)
confere('as runas giram em volta da Maga enquanto o Santuário dura', G("return !!G.U[2]._sant"), True)
G("delete G.U[2].ef.santuario"); espera(200)
confere('acabou: as runas somem', G("return !!G.U[2]._sant"), False)

# ---- Amizade Animal: a fera enfeitiçada passa para o lado de quem conjurou; ferida por um herói, volta ----
lobo=ev("__G.poeCriatura('cr_wolf',4,9,'b')"); print('   pôs', lobo)
W="G.U.filter(function(o){return o.name===%s})[0]"%json.dumps(lobo)
vez('Senna'); d20(1); Ga("await G.conjurar(G.U[3],'amizade-animal',%s,null,null)"%W)
confere('o lobo passa para os heróis', G("return %s.team"%W), 'a')
confere('e ataca os goblins (não os heróis)', G("var w=%s;return [G.alcanca(w,G.U[2],w.fi.armas[0]),w.team!==G.U[5].team]"%W), [False, True])
Ga("await G.dano(%s,1,'cortante',G.U[0])"%W)
confere('ferido por um herói: o feitiço acaba e ele volta para o lado de antes', G("var w=%s;return [!!w.ef.enfeiticado,w.team]"%W), [False, 'b'])
G("var w=%s;w.hp=0;w.morto=true;w.spr.visible=false;G.orderBar()"%W)

# ---- Saltar: o item mostra só os pousos de salto ----
vez('Ilyra'); G("var u=G.U[2];u.mov=30;G.menu()")
it=item('Saltar'); print('   Saltar:', it)
confere('o item Saltar existe e diz o alcance', (it is not None, it and 'parado' in it[1]), (True, True))
n0=G("return Object.keys(G.caminhosDe(G.U[2],{soSalto:true})).length")
conj('Ilyra','salto','Ilyra'); G("var u=G.U[2];u.mov=30")
n1=G("return Object.keys(G.caminhosDe(G.U[2],{soSalto:true})).length")
print('   pousos de salto antes/depois do Salto:', n0, n1)
confere('com Salto há mais pousos', n1>=n0, True)
confere('todos os pousos terminam num salto', G("var c=G.caminhosDe(G.U[2],{soSalto:true});return Object.keys(c).every(function(k){return !!c[k].passo.salto})"), True)

# ---- Bom Fruto: as frutinhas aparecem nos Recursos da ficha, com a duração ----
vez('Senna'); conj('Senna','bom-fruto'); G("G.abreFicha(G.U[3])"); espera(300)
txt=ev("(function(){var f=document.querySelector('#ficha')||document.body;return f.textContent})()")
confere('a ficha mostra as frutinhas e quando perdem a força', ('10 frutinhas do Bom Fruto' in txt, 'perdem a força em 24 h' in txt), (True, True))
pg.keyboard.press('Escape'); espera(200)

# ---- Virar: escolhe a direção; sem escolher, vira para o inimigo mais perto ao encerrar ----
vez('Zarek'); poe('Zarek',5,9); poe('Goblin',5,11); G("G.U[0].f=[1,0];G.menu()")
fim(); confere('ao encerrar, vira para o goblin', G("return G.U[0].f"), [0,1])
vez('Zarek'); escolhe('Virar'); toca(4,9); espera(100); pronto()
confere('Virar: fica virado para a casa escolhida', G("return [G.U[0].f,G.U[0].virou===G.U[0].turnoNum]"), [[-1,0], True])
fim(); confere('e não muda ao encerrar', G("return G.U[0].f"), [-1,0])

# ---- aura: contorno na cor do efeito; Detectar Magia faz pulsar ----
vez('Pip'); G("G.U[0].ef.bencao={};"); espera(150)
confere('com Bênção: contorno dourado', G("var a=G.U[0].aura.c.value;return [a.w,Math.round(a.x*255)>200,Math.round(a.z*255)<200]"), [1, True, True])
G("delete G.U[0].ef.bencao;G.poeEf(G.U[0],'envenenado',{},true)"); espera(150)
confere('envenenado: contorno vermelho', G("var a=G.U[0].aura.c.value;return [a.w,a.x>a.z]"), [1, True])
G("G.tiraEf(G.U[0],'envenenado')"); espera(150)
confere('sem efeito: sem contorno', G("return G.U[0].aura.c.value.w"), 0)

# ---- Criar Água: nuvem por 2 rodadas, poças, molhado; dano elétrico na poça eletrifica ----
vez('Senna'); novo('Goblin'); novo('Goblin B'); poe('Goblin',8,7); poe('Goblin B',9,7); poe('Zarek',2,2)
ordem('criar'); conj('Senna','criar-destruir-agua',ponto=[8,7])
confere('chuva no cubo e poças no chão', (G("return G.naChuva(8,7)"), G("return G.magicos().filter(function(a){return a.tipo==='poca'}).length")>=20), (True, True))
confere('os dois goblins ficam molhados', ('molhado' in ef('Goblin'), 'molhado' in ef('Goblin B')), (True, True))
confere('molhado: vulnerável a elétrico, resistente a fogo', G("var e=G.U[5].ef.molhado;return [e.vuln,e.resist]"), [['elétrico','frio'],['fogo']])
h1,h2=hp('Goblin'),hp('Goblin B')
d20(1); Ga("await G.dano(G.U[5],4,'elétrico',G.U[2])")
confere('choque no goblin na poça: 8 nele (vulnerável); o Goblin B ao lado falha em Destreza e leva a metade (2, vulnerável: 4)', (h1-hp('Goblin'), h2-hp('Goblin B'), logtem('fica eletrificada (até 3 m)')), (8, 4, True))
h2=hp('Goblin B'); d20(20); Ga("await G.dano(G.U[5],4,'elétrico',G.U[2])")
confere('passando em Destreza, nada', h2-hp('Goblin B'), 0)
poe('Goblin B',11,7); h2=hp('Goblin B'); d20(1); Ga("await G.dano(G.U[5],4,'elétrico',G.U[2])")
confere('a mais de 3 m pela água: não pega', h2-hp('Goblin B'), 0)
poe('Goblin B',9,7); G("G.U[3].x=G.U[3].px=9;G.U[3].z=G.U[3].pz=8"); hs=hp('Senna'); d20(1,1); Ga("await G.dano(G.U[5],4,'elétrico',G.U[3])")
confere('quem causou o dano (na poça, ao lado) não é atingido', hs-hp('Senna'), 0)
confere('a nuvem dura 2 rodadas e as poças 10', G("var m=G.magicos(),c=m.filter(function(a){return a.tipo==='chuva'})[0],p=m.filter(function(a){return a.tipo==='poca'})[0];return [c.fim-p.fim]"), [-8])
G("G.magicos().filter(function(a){return a.tipo==='chuva'})[0].fim=0;G.venceMagico(G.U[3])")
confere('depois de 2 rodadas a nuvem para; as poças continuam', (G("return G.naChuva(8,7)"), G("return G.magicos().filter(function(a){return a.tipo==='poca'}).length")>0), (False, True))
espera(500); tela('chuva_pocas')
