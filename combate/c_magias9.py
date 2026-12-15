# Etapa 7 (8ª parte): Comando com a ordem Largue, Duelo Compelido, Bom Fruto e Elo Bestial
exec(open('/tmp/vila/c_acao_base.py').read())
def fi(quem,js): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));%s"%(N[quem],js))
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def conj(quem,id,alvo=None,ponto=None): Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def novo(n,v=60): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.spr.visible=true;g.ef={};g.reacao=true;G.orderBar()"%(N[n],v))
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def atk(a,t,i=0): return Ga("r=await G.atacar(G.U[%d],G.U[%d],G.U[%d].fi.armas[%d])"%(N[a],N[t],N[a],i))
so('Zarek','Pip','Senna','Goblin','Goblin B','Zumbi','Capitão Rask')
fi('Pip',"u.fi.magias=u.fi.magias.concat(['comando']);u.slots={1:9,2:3,3:2};u.slotsMax={1:9,2:3,3:2}")
fi('Zarek',"u.fi.magias=(u.fi.magias||[]).concat(['duelo-compelido']);u.fi.conjurador=u.fi.conjurador||{atr:'car',cd:13,ataque:5};u.slots={1:4};u.slotsMax={1:4}")
fi('Senna',"u.fi.magias=(u.fi.magias||[]).concat(['bom-fruto','elo-bestial']);u.fi.conjurador=u.fi.conjurador||{atr:'sab',cd:13,ataque:5};u.slots={1:4};u.slotsMax={1:4}")
for n in ('Goblin','Goblin B','Zumbi','Zarek','Pip','Senna'): pv(n,60)
vez('Pip')

# ---- Comando: Largue (a luz e a arma de fabricação que usou por último; volta com a interação livre) ----
poe('Pip',3,7); poe('Goblin',6,7); poe('Zarek',3,9); poe('Senna',2,6); poe('Goblin B',12,12); poe('Zumbi',13,12)
G("var g=G.U[5];(g.luzes=g.luzes||[]).push({tipo:'tocha'})")
confere('a cimitarra do goblin é de fabricação; a pancada do zumbi, não', (G("return G.armaFabricada(G.U[5].fi.armas[0])"), G("return G.armaFabricada(G.U[8].fi.armas[0])")), (True, False))
ordem('largue'); d20(1); conj('Pip','comando','Goblin'); vez('Goblin')
confere('Largue: a tocha e a cimitarra caem na casa dele e o turno acaba', (G("return G.LUZ_CHAO().filter(function(l){return l.x===6&&l.z===7}).length"), G("return G.chaoPerto(G.U[5]).map(function(c){return c.arma.nome})"), logtem('larga a tocha e cimitarra no chão e encerra o turno')), (1, ['Cimitarra'], True))
confere('sem a cimitarra na mão, não ataca com ela', G("var u=G.U[5];return G.alcanca(u,G.U[4],u.fi.armas[0])"), False)
vez('Goblin'); confere('no turno seguinte, Pegar cimitarra (interação livre)', item('Pegar cimitarra')[0], True)
escolhe('Pegar cimitarra'); confere('pegou: volta a atacar com ela', (G("return G.chaoPerto(G.U[5]).length"), G("var u=G.U[5];return G.alcanca(u,G.U[4],u.fi.armas[0])")), (0, False))
poe('Goblin',4,7); confere('ao lado do Clérigo, a cimitarra alcança', G("var u=G.U[5];return G.alcanca(u,G.U[4],u.fi.armas[0])"), True)
# a última arma usada é a que cai: o Capitão atacou com a cimitarra (a 2ª da ficha)
G("G.U[7].ultArma=G.U[7].fi.armas[1]")
confere('o Capitão larga a cimitarra, a última que usou', G("return G.armaLargue(G.U[7]).nome"), 'Cimitarra')
G("G.U[7].ultArma=null"); confere('sem ter usado nenhuma: a primeira da ficha', G("return G.armaLargue(G.U[7]).nome"), 'Besta Leve')
# a IA pega a arma de volta sozinha
vez('Pip'); novo('Goblin'); poe('Goblin',6,7); ordem('largue'); d20(1); conj('Pip','comando','Goblin'); vez('Goblin')
confere('caiu de novo', len(G("return G.chaoPerto(G.U[5])")), 1)
vez('Goblin'); G("G.U[5]._ia=-1"); Ga("await G.ia(G.U[5])"); espera(500); pronto()
confere('a IA pega a cimitarra (interação livre) antes de agir', (len(G("return G.chaoPerto(G.U[5])")), sum(1 for l in ev('window.__LOG') if 'Goblin pega cimitarra do chão' in l)==2), (0, True))

# ---- Duelo Compelido ----
vez('Zarek'); novo('Goblin'); novo('Goblin B'); poe('Zarek',4,7); poe('Goblin',5,7); poe('Goblin B',8,9); poe('Pip',4,9); poe('Senna',3,6)
d20(1); conj('Zarek','duelo-compelido','Goblin')
confere('falhou: em duelo (concentração do Paladino; ação bônus)', ('duelo' in ef('Goblin'), U('Zarek')['conc'], U('Zarek')['bonus']), (True, 'duelo-compelido', True))
confere('desvantagem contra os outros', G("var v=G.vantagemDe(G.U[5],G.U[4],G.U[5].fi.armas[0],false);return [v.v,v.mo.indexOf('Duelo Compelido')>=0]"), [-1, True])
confere('contra quem o desafiou, não', G("return G.vantagemDe(G.U[5],G.U[0],G.U[5].fi.armas[0],false).mo.indexOf('Duelo Compelido')>=0"), False)
# afastar-se mais de 9 m: Sabedoria; falhando, para
vez('Goblin'); G("var u=G.U[5];u.mov=12;u.ef.duelo.livre=-1;G.U[0].reacao=false;G.U[4].reacao=false;G.U[3].reacao=false")
LONGE="var u=G.U[5],z=G.U[0],c=G.caminhosDe(u),b=null,bd=0;for(var k in c){var p=k.split(','),d=R5.dist(+p[0],+p[1],z.x,z.z);if(c[k].custo&&!c[k].fogo&&!c[k].queda&&d>bd){bd=d;b=c[k]}}"
d20(1); Ga(LONGE+";await G.andar(u,b)")
confere('falhou: parou antes de passar de 9 m', (G("var u=G.U[5],z=G.U[0];return R5.dist(u.x,u.z,z.x,z.z)*5")<=30, logtem('não consegue se afastar mais de 9 m de Zarek')), (True, True))
d20(20); Ga(LONGE+";await G.andar(u,b)")
confere('passou: anda livre neste turno', (G("var u=G.U[5],z=G.U[0];return R5.dist(u.x,u.z,z.x,z.z)*5")>30, G("return G.U[5].ef.duelo.livre===G.U[5].turnoNum")), (True, True))
vez('Zarek'); fim()
confere('o Paladino terminou o turno a mais de 9 m: acaba', ('duelo' in ef('Goblin'), U('Zarek')['conc']), (False, None))
# quem conjurou ataca outra criatura: acaba
vez('Zarek'); novo('Goblin'); poe('Goblin',5,7); d20(1); conj('Zarek','duelo-compelido','Goblin')
poe('Goblin B',4,8); d20(15); atk('Zarek','Goblin B')
confere('o Paladino ataca outro: acaba', ('duelo' in ef('Goblin'), logtem('Zarek ataca outra criatura')), (False, True))
# um aliado de quem conjurou fere o duelista: acaba
novo('Goblin'); d20(1); conj('Zarek','duelo-compelido','Goblin')
Ga("await G.dano(G.U[5],3,'perfurante',G.U[3])")
confere('a Patrulheira fere o duelista: acaba', ('duelo' in ef('Goblin'), logtem('Senna fere Goblin')), (False, True))

# ---- Bom Fruto: 10 frutinhas; comer gasta a ação e cura 1 PV ----
vez('Senna'); conj('Senna','bom-fruto')
confere('10 frutinhas na mão', G("return G.U[3].frutas"), 10)
G("var u=G.U[3];u.hp=50;G.menu()"); confere('o item aparece em Outras ações', item('Comer uma frutinha')[0:2], [True, '10 frutinhas'])
escolhe('Comer uma frutinha'); espera(300); pronto()
confere('cura 1 PV e gasta a ação', (hp('Senna'), G("return G.U[3].frutas"), U('Senna')['acao']), (51, 9, False))
vez('Senna'); G("G.U[3].hp=G.U[3].hpMax;G.menu()"); confere('com os PV cheios, apagado', item('Comer uma frutinha')[0], False)

# ---- Elo Bestial: fera amiga (ou enfeitiçada) com Inteligência 3 ou menos ----
lobo=ev("__G.poeCriatura('cr_wolf',4,5,'a')"); print('   pôs', lobo); vez('Senna'); poe('Senna',3,5)
alvos=G("return G.alvosValidos(G.U[3],{tipo:'magia',id:'elo-bestial'}).map(function(o){return o.name})")
confere('só o lobo (fera ao toque) é alvo', alvos, [lobo])
Ga("await G.conjurar(G.U[3],'elo-bestial',G.U.filter(function(o){return o.name===%s})[0],null,null)"%json.dumps(lobo))
poe('Goblin',3,4); novo('Goblin')
confere('o lobo tem vantagem contra quem está ao lado da Patrulheira', G("var w=G.U.filter(function(o){return o.name===%s})[0];var v=G.vantagemDe(w,G.U[5],w.fi.armas[0],false);return [v.v>0,v.mo.indexOf('Elo Bestial')>=0]"%json.dumps(lobo)), [True, True])
poe('Goblin',7,5)
confere('longe da Patrulheira, não', G("var w=G.U.filter(function(o){return o.name===%s})[0];return G.vantagemDe(w,G.U[5],w.fi.armas[0],false).mo.indexOf('Elo Bestial')>=0"%json.dumps(lobo)), False)
confere('concentração da Patrulheira', U('Senna')['conc'], 'elo-bestial')
