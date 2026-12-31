# Escavar (texugo e texugo gigante): só em terra ou grama; debaixo da terra some, não é alvo, não faz nem sofre ataque de oportunidade
exec(open('/tmp/vila/c_acao_base.py').read())
semMagiaRaca(); G("G.U[0].rec.superioridade=0")   # sem a Repreensão Infernal e o Contra-ataque do Zarek, que podiam derrubar o texugo no meio do cenário
def cria(k,x,z,t='b'): return ev("__G.poeCriatura(%s,%d,%d,%s)"%(json.dumps(k),x,z,json.dumps(t)))
def Uk(n): return "G.U.filter(function(o){return o.name===%s})[0]"%json.dumps(n)
so('Zarek','Goblin'); pv('Zarek',300); poe('Goblin',2,2)
# casas de grama vizinhas (longe de árvores) e uma de calçamento
gr=G("for(var x=1;x<G.V.COLS-2;x++)for(var z=1;z<G.V.ROWS-2;z++){if(G.terraCava(x,z)&&G.terraCava(x+1,z)&&G.terraCava(x+2,z)&&!G.occ(x,z)&&!G.occ(x+1,z)&&!G.occ(x+2,z))return [x,z]}return null")
pd=G("for(var x=0;x<G.V.COLS;x++)for(var z=0;z<G.V.ROWS;z++){var t=G.M[x][z];if(t.walk&&!t.water&&!G.terraCava(x,z)&&!t.tree&&!t.barrel&&!G.occ(x,z)&&t.top==='cobble')return [x,z]}return null")
print('    grama', gr, 'calçamento', pd)
tx=cria('cr_badger',pd[0],pd[1]); vez(tx); G("G.menu()")
it=item('Cavar'); confere('no calçamento não cava', (it[0], 'terra ou grama' in it[2]), (False, True))
G("var u=%s;u.x=u.px=%d;u.z=u.pz=%d;u.py=G.H(u.x,u.z);G.menu()"%(Uk(tx),gr[0],gr[1]))
poe('Zarek',gr[0]+1,gr[1]); G("G.checaVisao()")
it=item('Cavar'); confere('na grama cava', it[0], True)
escolhe('Cavar'); pronto()
confere('debaixo da terra', (G("return !!%s.subterraneo"%Uk(tx)), G("return G.occ(%d,%d)"%tuple(gr))), (True, None))
confere('texugo (1,5 m de escavação) não anda mais debaixo da terra', G("return Object.keys(G.caminhosDe(%s)).length"%Uk(tx)), 0)
it=item('Mordida'); confere('debaixo da terra não morde', it[0], False)
# o Zarek não alcança nem vê o texugo
vez('Zarek'); G("G.menu()")
confere('Zarek não alcança o texugo', G("return !!G.ataqueAgora(G.U[0],%s,G.U[0].fi.armas[0])"%Uk(tx)), False)
# sair do alcance: sem ataque de oportunidade de quem está debaixo da terra
n0=ev('window.__LOG.length'); escolhe('Mover'); toca(gr[0]+1,gr[1]+3); pronto()
confere('sem ataque de oportunidade do texugo', 'oportunidade' in ' '.join(ev('window.__LOG')[n0:]), False)
# na vez do texugo: sai e morde
vez(tx); G("G.menu()"); it=item('Sair da terra'); confere('sair da terra', it[0], True)
escolhe('Sair da terra'); pronto(); confere('voltou ao mapa', G("var u=%s;return [!!u.subterraneo,G.occ(u.x,u.z)===u]"%Uk(tx)), [False, True])
# texugo gigante: 3 m de escavação, anda 1 casa debaixo da terra, só por terra/grama
G("var u=%s;u.hp=0;u.morto=true;u.spr.visible=false;u.sh.visible=false"%Uk(tx))
tg=cria('cr_giant_badger',gr[0],gr[1]); vez(tg); G("G.menu()"); escolhe('Cavar'); pronto()
cs=G("var c=G.caminhosDe(%s),L=[];for(var k in c){var p=k.split(',');if(c[k].custo)L.push([c[k].custo,G.terraCava(+p[0],+p[1])])}return L"%Uk(tg))
confere('texugo gigante cava 1 casa, só em terra ou grama', (len(cs)>0, all(c[0]<=1 and c[1] for c in cs)), (True, True))
toca(gr[0]+1,gr[1]); pronto(); confere('andou debaixo da terra', (U(tg)['x'], G("return !!%s.subterraneo"%Uk(tg))), (gr[0]+1, True))
tela('escavar')
# área de fora não pega quem está debaixo da terra; IA sai e ataca
poe('Zarek',gr[0]+2,gr[1]+1); G("G.checaVisao()")
vez(tg); d20(18,18); Ga("await G.iaTurno(%s)"%Uk(tg)); pronto()
confere('IA sai da terra', G("return !!%s.subterraneo"%Uk(tg)), False)
# alguém em cima: sai numa casa ao lado
G("var u=%s;u.subterraneo=true;u.mov=6;var z=G.U[0];z.x=z.px=u.x;z.z=z.pz=u.z;z.py=G.H(u.x,u.z)"%Uk(tg))
vez(tg); G("var u=%s;u.subterraneo=true;var z=G.U[0];z.x=z.px=u.x;z.z=z.pz=u.z;G.menu()"%Uk(tg))
it=item('Sair da terra'); confere('com alguém em cima, sai ao lado', (it[0], 'ao lado' in it[2]), (True, True))
escolhe('Sair da terra'); pronto()
confere('saiu numa casa vizinha livre', G("var u=%s,z=G.U[0];return [!!u.subterraneo,u.x!==z.x||u.z!==z.z,Math.max(Math.abs(u.x-z.x),Math.abs(u.z-z.z)),G.occ(u.x,u.z)===u]"%Uk(tg)), [False, True, 1, True])
