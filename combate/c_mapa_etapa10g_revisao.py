# Revisão da etapa 10, 7ª parte (26/12/2026): manobras e Técnica Superior pelo texto do Livro do Jogador e do Caldeirão de Tasha
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Mestre':(3,5),'Técnico':(3,7),'Vendado':(3,3),'Goblin A':(4,5),'Goblin B':(7,5),'Goblin C':(4,7)}
M,T,V,GA,GB,GC=[u_(n) for n in ('Mestre','Técnico','Vendado','Goblin A','Goblin B','Goblin C')]
def zera():
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.largadas={};u.ultArma=null;u.agarraGolpe=null;u.atqTurno=0})"); vez('Mestre')
def arma(k): G("%s.ef.manobra={k:%s}"%(M,json.dumps(k)))
def dados(): return G("return %s.rec.superioridade"%M)
def ataca(q,a,opt='{}'): h=G("return %s.hp"%a); Ga("await G.atacar(%s,%s,%s.fi.armas[0],%s)"%(q,a,q,opt)); pronto(); return h-G("return %s.hp"%a)
ev("__G.reacoes('sempre')"); FM=G("return R5.mod(%s.fi.atr.for)"%M)

# "When you make a melee weapon attack on your turn, you can expend one superiority die to increase your reach for that attack by 5 feet. If you hit, you add the superiority die to the attack's damage roll"
zera(); poe('Goblin A',5,5); arma('golpe-estendido'); d20(2); ataca(M,GA); d20(); confere('errou a 3 m: o dado se gasta do mesmo jeito', (dados(),ef1('Mestre','manobra')), (3,False))
zera(); poe('Goblin A',5,5); arma('golpe-estendido'); d20(15); faces(4,6); BASE=G("return %s.fi.armas[0].dano"%M); d=ataca(M,GA); d20(); semfaces(); MOD=int(BASE.split('+')[1]); confere('acertou: a arma (4+%d) e o d8 (6)'%MOD, (d,dados()), (4+MOD+6,3))
zera(); arma('golpe-estendido'); vez('Goblin A'); d20(15); ataca(M,GA); d20(); confere('"on your turn": no ataque de oportunidade, não gasta', (dados(),ef1('Mestre','manobra')), (4,True))

# "That creature gains temporary hit points equal to the superiority die roll + your Charisma modifier"; PV temporários não somam: ficam os maiores
zera(); G("%s.pvt=20;G.menu()"%T); escolhe('Reunir'); espera(200); tocaU('Técnico'); espera(100); confirma(); pronto(); confere('Reunir em quem já tem 20 PV temporários: fica com os 20, e o dado se gasta', (G("return %s.pvt"%T),dados()), (20,3))

# Técnica Superior: "You learn one maneuver of your choice from among those available to the Battle Master archetype"
def cria(cfg): return G("var f=FICHA5.cria(%s);return [f.manobras,f.recursos.superioridade,f.dadoSup,!!f.dadoExtra]"%json.dumps(cfg))
C=dict(cls='guerreiro',race='humano',sr='padrao',lvl=5)
confere('Campeão com o estilo: a manobra escolhida e um d6', cria(dict(C,sub='campeao',ch={'estg':['superior'],'manobraT':['contra-ataque']})), [['contra-ataque'],1,6,False])
confere('Mestre da Batalha com o estilo: as três dele e mais uma, 4d8 e 1d6', cria(dict(C,sub='mestre',ch={'estg':['superior'],'manobra':['ataque-finta','reuniao','troca'],'manobraT':['emboscada']})), [['ataque-finta','reuniao','troca','emboscada'],5,8,True])
G("G.abreFicha(%s)"%T); espera(300); ev("document.querySelector('#trF').click()"); espera(700)
SEL="[].filter.call(document.querySelectorAll('#fichaC select'),function(s){return s.dataset.k==='manobraT'})[0]"
confere('e a escolha aparece no Trocar personagem', ev("(function(){var s=%s;return s&&[s.parentNode.firstChild.textContent,s.value,s.options.length]})()"%SEL), ['Técnica Superior: manobra','ataque-derrubar',23]); ev("%s.scrollIntoView({block:'center'})"%SEL); espera(200); tela('e10g_tecnica')
ev("(function(){var s=%s;s.value='contra-ataque';s.dispatchEvent(new Event('change',{bubbles:true}))})()"%SEL); espera(300); ev("document.querySelector('#fichaC [data-t=ok]').click()"); espera(700); pronto()
confere('trocando, o herói entra com a manobra nova', G("return %s.fi.manobras"%T), ['contra-ataque'])

# Firmar Posição: "moves into the reach you have with the melee weapon you're wielding"
zera(); poe('Goblin B',6,5); poe('Goblin A',9,9); G("%s.largadas={};%s.fi.armas.forEach(function(a){%s.largadas[a.id]=1})"%(M,M,M)); vez('Goblin B'); G("%s.mov=6"%GB); limpalog(); Ga("await G.andar(%s,G.caminhosDe(%s)['4,4'])"%(GB,GB)); pronto()
confere('sem arma na mão, não firma a posição', (logtem('firma a posição'),dados()), (False,4))

# Troca Tática: quem troca entra na casa do outro, com o que houver nela
zera(); poe('Vendado',3,4); G("G.magico().push({tipo:'adagas',zd:1,x:3,z:5,dono:%s,dano:'4d4',tipoD:'cortante',pegou:new Map([[%s,G.rodada()+':x']])})"%(GA,M)); h=hp('Vendado'); opcao('eu'); Ga("await G.trocaTatica(%s,%s,8)"%(M,V)); pronto()
confere('o aliado levado para dentro da Nuvem de Adagas sofre como quem entra', (U('Vendado')['z'],hp('Vendado')<h), (5,True)); G("var M=G.magico();for(var i=M.length-1;i>=0;i--)if(M[i].tipo==='adagas')M.splice(i,1)")
