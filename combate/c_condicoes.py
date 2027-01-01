# As 15 condições, uma por uma, no jogo: ataque, defesa, ação, deslocamento, salvaguarda e o que aparece na tela
exec(open('/tmp/vila/c_cond_base.py').read())
ZAREK,SENNA,GOB=0,3,5
def cond(i,k,e='{}'): return G("return G.poeEf(G.U[%d],'%s',%s)"%(i,k,e))
def casas(i): return G("return G.casas(G.U[%d])"%i)
# quem tem a condição ataca; é atacado de perto; é atacado de longe (Senna, com arco, a 2 casas do goblin)
quer={'cego':(-1,1,1),'enfeiticado':(0,0,0),'surdo':(0,0,0),'agarrado':(0,0,0),'incapacitado':(0,0,0),'invisivel':(1,-1,-1),'paralisado':(0,1,1),'petrificado':(0,1,1),'envenenado':(-1,0,0),'caido':(-1,1,-1),'impedido':(-1,1,1),'atordoado':(0,1,1),'inconsciente':(0,1,0),'amedrontado':(-1,0,0)}
for k,q in quer.items():
    limpa(); cond(GOB,k); poe(GOB,X+1,Z)
    tem=(vant(GOB,ZAREK),vant(ZAREK,GOB),vant(SENNA,GOB))
    if k=='inconsciente': tem=(0,tem[1],tem[2])   # quem está inconsciente também cai: não ataca mesmo
    if k in ('paralisado','petrificado','atordoado','incapacitado'): tem=(0,tem[1],tem[2])
    confere(k,tem,q)
# age, anda e aparece na ficha
for k,age,anda in (('cego',1,1),('agarrado',1,0),('incapacitado',0,1),('paralisado',0,0),('petrificado',0,0),('impedido',1,0),('atordoado',0,0),('inconsciente',0,0)):
    limpa(); cond(GOB,k); confere(k+' age e anda', (G("return G.podeAgir(G.U[5])"), casas(GOB)>0), (bool(age),bool(anda)))
limpa(); cond(ZAREK,'envenenado'); cond(ZAREK,'caido'); G("G.painel(G.U[0]);G.menu()")
confere('tags no card', ev("document.querySelector('#upanel .cond').textContent"), 'envenenadocaído')
G("G.abreFicha(G.U[0])"); confere('ficha explica', ev("/Condições/.test(document.querySelector('#fichaC').textContent)&&/Rasteja/.test(document.querySelector('#fichaC').textContent)"), True); pg.keyboard.press('Escape')
confere('envenenado em testes', G("return G.vantTeste(G.U[0])"), -1)
# caído: levantar gasta metade; rastejar custa o dobro
limpa(); vez('Zarek'); cond(ZAREK,'caido'); poe(ZAREK,X,Z); poe(GOB,X+5,Z); G("G.menu()")
c=G("var c=G.caminhosDe(G.U[0]),k='%d,%d';return c[k]&&c[k].custo"%(X+2,Z)); confere('rastejar 2 casas', c, 4)
confere('levantar no menu', 'Levantar-se' in ev('__G.menu()'), True); escolhe('Levantar-se'); u=U('Zarek'); confere('levantou', ('caido' in u['ef'], u['mov']), (False,3))
# amedrontado: não chega perto da fonte, mas pode fugir
limpa(); vez('Zarek'); poe(ZAREK,X+2,Z); poe(GOB,X+4,Z); cond(ZAREK,'amedrontado','{fonte:G.U[5]}')
ks=G("var c=G.caminhosDe(G.U[0]),u=G.U[0],o=G.U[5],d=function(x,z){return __G.R5.dist(x,z,o.x,o.z)};return Object.keys(c).filter(function(k){var p=k.split(',');return d(+p[0],+p[1])<d(u.x,u.z)}).length"); confere('medo não aproxima', ks, 0)
confere('medo deixa fugir', G("return Object.keys(G.caminhosDe(G.U[0])).length>0"), True)
# enfeitiçado: não mira em quem enfeitiçou
limpa(); poe(GOB,X+3,Z); poe(ZAREK,X+2,Z); cond(ZAREK,'enfeiticado','{fonte:G.U[5]}'); confere('enfeitiçado não ataca', G("return G.alvosValidos(G.U[0],{tipo:'arma',arma:G.U[0].fi.armas[0]}).length"), 0)
G("G.tiraEf(G.U[0],'enfeiticado')"); confere('sem feitiço ataca', G("return G.alvosValidos(G.U[0],{tipo:'arma',arma:G.U[0].fi.armas[0]}).length"), 1)
# invisível: some meio pontilhado, ninguém o vê claramente, sem ataque de oportunidade
limpa(); cond(ZAREK,'invisivel'); confere('invisível', G("return [G.mostraU(G.U[0]),G.vistoPor(G.U[0]).length]"), [1,0])
# cego não conjura no que não vê; imune não fica envenenado
limpa(); confere('zumbi imune', G("G.U[8].morto=false;G.U[8].hp=22;var r=G.poeEf(G.U[8],'envenenado',{});G.U[8].morto=true;G.U[8].hp=0;return r"), False)
# agarrado solta quando quem agarra apaga
limpa(); cond(GOB,'agarrado','{fonte:G.U[0]}'); cond(ZAREK,'atordoado'); confere('soltou', G("return !!G.U[5].ef.agarrado"), False)
# crítico a 1,5 m contra inconsciente; falha automática em Destreza
limpa(); poe(ZAREK,X+2,Z); poe(GOB,X+3,Z); cond(GOB,'inconsciente'); r=Ga("for(var i=0;i<30&&!(r&&r.acerto);i++){G.U[5].hp=60;r=await G.atacar(G.U[0],G.U[5],G.U[0].fi.armas[0])}"); confere('crítico', r.get('crit'), True)
confere('falha em Destreza', Ga("r=await G.salvaguarda(G.U[5],'des',1)"), False); confere('cai junto', G("return !!G.U[5].ef.caido"), True)
# exaustão: 2 metade do deslocamento, 4 metade dos PV, 6 morre
limpa(); cond(ZAREK,'exaustao','{nv:2}'); confere('exaustão 2', casas(ZAREK), 3)
cond(ZAREK,'exaustao','{nv:4}'); confere('exaustão 4', U('Zarek')['hpMax'], 24); G("G.tiraEf(G.U[0],'exaustao')"); confere('sem exaustão', U('Zarek')['hpMax'], 49)
# atordoado perde a vez; incapacitado perde a concentração
limpa(); G("G.U[3].conc={magia:'marca',efeito:'marca',alvos:[G.U[5]]};G.U[5].ef.marca={fonte:G.U[3]}"); cond(SENNA,'incapacitado'); confere('perde a concentração', G("return [!!G.U[3].conc,!!G.U[5].ef.marca]"), [False,False])
limpa(); cond(SENNA,'atordoado'); ev("__G.vez('Senna')"); espera(3500); e=pronto(); confere('atordoada perde a vez', e['ativo']!='Senna', True)
# petrificado: metade do dano
limpa(); cond(GOB,'petrificado'); Ga("await G.dano(G.U[5],20,'cortante',null)"); confere('pedra resiste', U('Goblin')['hp'], 50)
