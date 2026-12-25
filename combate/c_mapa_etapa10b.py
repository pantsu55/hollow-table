# Etapa 10 (2ª parte): manobras do Mestre da Batalha e estilos Proteção, Interceptação, Armas Grandes, Arremesso e Desarmado
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Mestre':(3,5),'Maga':(3,6),'Goblin A':(4,5),'Goblin B':(9,2),'Goblin C':(9,7)}
confere('elenco', list(N), ['Mestre','Maga','Goblin A','Goblin B','Goblin C'])
M=u_('Mestre'); GA=u_('Goblin A')
def zera(**k):
    volta(P); G("%s.rec.superioridade=4;%s.fi.escudo=1;%s.fi.protecao=1;%s.fi.interceptacao=1;%s.fi.armasGrandes=0;%s.fi.arremesso=0;%s.fi.estiloDesarmado=0"%((M,)*7)); ev("__G.reacoes('nunca')"); dado()
def dado(*v):
    """os próximos dados avulsos (superioridade, 1d10 da Interceptação, 1d4), na ordem"""
    ev("(function(){window.__fd=%s;if(!R5._d){R5._d=R5.d;R5.d=function(f){return window.__fd&&__fd.length?__fd.shift():R5._d(f)}}})()"%json.dumps(list(v)))
def ataca(q,alvo,arma='fi.armas[0]'):
    h=hp(alvo); Ga("await G.atacar(%s,%s,%s)"%(u_(q),u_(alvo),arma if arma.startswith('G.') else u_(q)+'.'+arma)); pronto(); return h-hp(alvo)
def arma_(k): G("%s.ef.manobra={k:'%s'}"%(M,k))
def dados_(): return G("return %s.rec.superioridade"%M)
def van(a,b): return G("return G.vantagemDe(%s,%s,%s.fi.armas[0],false,null,%s).v"%(u_(a),u_(b),u_(a),u_(a)))
zera(); mod=G("return +(%s.fi.armas[0].dano.split('+')[1]||0)"%M); face=G("return +%s.fi.armas[0].dano.match(/d(\\d+)/)[1]"%M)
print('arma:', G("return [%s.fi.armas[0].nome,%s.fi.armas[0].dano]"%(M,M)))

# ---------------- dados de superioridade ----------------
# "You have four superiority dice, which are d8s ... You regain all of your expended superiority dice when you finish a short or long rest"; CD 8 + proficiência + Força ou Destreza
confere('4 dados d8 e CD 15 no 5º nível', G("return [%s.rec.superioridade,%s.fi.dadoSup,%s.fi.cdManobra]"%(M,M,M)), [4,8,15])
G("%s.rec.superioridade=1;G.descansa(%s,'curto')"%(M,M)); confere('o descanso curto devolve os dados', dados_(), 4)
vez('Mestre'); G("G.menu()"); confere('a manobra está no menu, habilitada', item('Ataque para Derrubar')[0], True)
escolhe('Ataque para Derrubar'); espera(200); confere('armar não gasta o dado', (ef1('Mestre','manobra'),dados_()), (True,4))

# ---------------- manobras de golpe ----------------
# "When you hit a creature with a weapon attack, you can expend one superiority die ... You add the superiority die to the attack's damage roll"
def golpe(k,salv,d=5,w=3):
    zera(); vez('Mestre'); arma_(k); d20(15,salv); faces(w,d); r=ataca('Mestre','Goblin A'); d20(); semfaces(); return r
confere('Derrubar: o dado (5) entra no dano, gasta um, e quem falha em Força cai', (golpe('ataque-derrubar',1),dados_(),ef1('Goblin A','caido')), (3+mod+5,3,True))
confere('passou em Força: sofre o dano, mas fica de pé', (golpe('ataque-derrubar',20),ef1('Goblin A','caido')), (3+mod+5,False))
zera(); vez('Mestre'); arma_('ataque-derrubar'); d20(2); confere('errou: o dado não se gasta e a manobra segue armada', (ataca('Mestre','Goblin A'),dados_(),ef1('Mestre','manobra')), (0,4,True))
# "if the target is Large or smaller"
zera(); G("%s.fi.tam='E'"%GA); vez('Mestre'); arma_('ataque-derrubar'); d20(15,1); faces(3,5); d=ataca('Mestre','Goblin A'); G("%s.fi.tam='P'"%GA); confere('alvo Enorme: sofre o dado de dano, mas não cai', (d,ef1('Goblin A','caido')), (3+mod+5,False))
# "you push the target up to 15 feet away from you"
golpe('ataque-empurrar',1); confere('Empurrar: 4,5 m para longe (de 4 para 7)', G("return [%s.x,%s.z]"%(GA,GA)), [7,5])
# "frightened of you until the end of your next turn"
golpe('ataque-ameacador',1); r=[ef1('Goblin A','amedrontado')]; fim('Mestre'); r.append(ef1('Goblin A','amedrontado')); vez('Goblin B'); vez('Mestre'); r.append(ef1('Goblin A','amedrontado')); fim('Mestre'); r.append(ef1('Goblin A','amedrontado'))
confere('Ameaçador: amedrontado até o fim do próximo turno do Mestre, não deste', r, [True,True,True,False])
# "disadvantage on all attack rolls against targets other than you until the end of your next turn"
golpe('ataque-provocante',1); r=[van('Goblin A','Maga'),van('Goblin A','Mestre')]; fim('Mestre'); r.append(van('Goblin A','Maga')); vez('Goblin B'); vez('Mestre'); fim('Mestre'); r.append(van('Goblin A','Maga'))
confere('Provocante: desvantagem contra a Maga, não contra o Mestre, até o fim do próximo turno dele', r, [-1,0,-1,0])
# "The next attack roll against the target by an attacker other than you has advantage if the attack is made before the start of your next turn"
golpe('ataque-distracao',10); r=[van('Mestre','Goblin A'),van('Maga','Goblin A')]; d20([3,2]); ataca('Maga','Goblin A'); r.append(van('Maga','Goblin A'))
confere('Distração: vantagem no próximo ataque de outra pessoa, uma vez só; não no dele', r, [0,1,0])
golpe('ataque-distracao',10); fim('Mestre'); vez('Goblin B'); vez('Mestre'); confere('sem ninguém aproveitar, acaba no começo do próximo turno dele', van('Maga','Goblin A'), 0)

# ---------------- Ataque de Varredura ----------------
# "When you hit a creature with a melee weapon attack ... another creature within 5 feet of the original target and within your reach. If the original attack roll would hit the second creature, it takes damage equal to the number you roll"
def varre(x,z,jogada=15,antes=''):
    zera(); poe('Goblin B',x,z); G(antes or 'return 0'); vez('Mestre'); arma_('ataque-varredura'); d20(jogada); faces(3); dado(6); a=ataca('Mestre','Goblin A'); return (a,200-hp('Goblin B'),dados_())
confere('o alvo sofre só o golpe; o dado (6) é o dano do outro', varre(4,4), (3+mod,6,3))
confere('ninguém ao lado do alvo e ao alcance: o dado não se gasta', (varre(5,5),ef1('Mestre','manobra')), ((3+mod,0,4),True))
r=varre(4,4,G("return G.ca(%s)-%s.fi.armas[0].ataque"%(u_('Goblin B'),M))-1,"%s.ef.lentidao={fonte:%s}"%(GA,M)); confere('a jogada (CA − 1) acerta o alvo lento, mas não acertaria o outro: o dado fica', r, (3+mod,0,4))
zera(); poe('Goblin B',4,4); vez('Mestre'); arma_('ataque-varredura'); d20(18); dado(6); Ga("await G.atacar(%s,%s,Object.assign({},%s.fi.armas[0],{distancia:[80,320],base:null}))"%(M,GA,M)); pronto(); confere('num tiro, não vale', (hp('Goblin B'),dados_()), (200,4))

# ---------------- Ataque Preciso ----------------
# "before or after making the attack roll, but before any effects of the attack are applied"
ca=G("return G.ca(%s)"%GA); bon=G("return %s.fi.armas[0].ataque"%M)
zera(); vez('Mestre'); arma_('ataque-preciso'); d20(ca-bon-3); dado(3); a=ataca('Mestre','Goblin A'); confere('erraria por 3 e o dado deu 3: acerta', (a>0,dados_()), (True,3))
zera(); vez('Mestre'); arma_('ataque-preciso'); d20(ca-bon-3); dado(2); a=ataca('Mestre','Goblin A'); confere('o dado deu 2: erra, e o dado se foi', (a,dados_()), (0,3))
zera(); vez('Mestre'); arma_('ataque-preciso'); d20(ca-bon); ataca('Mestre','Goblin A'); confere('já acertava: não gasta', dados_(), 4)

# ---------------- reações ----------------
def reagindo(so):
    """liga só a reação citada (as outras ficam em 'nunca')"""
    ev("__G.reacoes('sempre')"); G("G.reacoesDe(%s).forEach(function(k){G.mudaAjuste(%s,k,k==='%s'?'sempre':'nunca')})"%(M,M,so)); G("G.reacoesDe(%s).forEach(function(k){G.mudaAjuste(%s,k,'nunca')})"%(u_('Maga'),u_('Maga')))
# Aparar: "reduce the damage by the number you roll on your superiority die + your Dexterity modifier", só contra corpo a corpo
dx=G("return R5.mod(%s.fi.atr.des)"%M)
zera(); reagindo('apararManobra'); vez('Goblin A'); d20(19); faces(6); dado(1); a=ataca('Goblin A','Mestre'); confere('Aparar: 1d6+2 menos (1 + Destreza), um dado e a reação', (a,dados_(),G("return %s.reacao"%M)), (max(0,8-1-dx),3,False))
# Contra-ataque: "When a creature misses you with a melee attack"; uma manobra por ataque
zera(); reagindo('contraAtaque'); arma_('ataque-derrubar'); vez('Goblin A'); d20(2,15,1); faces(3,5); h=hp('Goblin A'); ataca('Goblin A','Mestre')
confere('Contra-ataque: o golpe e um dado só (a manobra armada fica para depois)', (h-hp('Goblin A'),dados_(),ef1('Mestre','manobra'),ef1('Goblin A','caido')), (3+mod+5,3,True,False))
# Proteção: "impose disadvantage on the attack roll. You must be wielding a shield"
def contraMaga(prepara=''):
    G(prepara) if prepara else None; vez('Goblin A'); poe('Goblin A',4,6); limpalog(); d20([19,3]); return ataca('Goblin A','Maga')
zera(); reagindo('protecao'); a=contraMaga(); confere('Proteção: o ataque na Maga ao lado sai com desvantagem (fica o 3)', (a,G("return %s.reacao"%M)), (0,False))
zera(); reagindo('protecao'); a=contraMaga("%s.fi.escudo=0"%M); confere('sem escudo, não', G("return %s.reacao"%M), True)
zera(); reagindo('protecao'); poe('Mestre',3,3); contraMaga(); confere('a mais de 1,5 m da Maga, não', G("return %s.reacao"%M), True)
# Interceptação: "reduce the damage the target takes by 1d10 + your proficiency bonus ... wielding a shield or a simple or martial weapon"
zera(); reagindo('interceptacao'); vez('Goblin A'); poe('Goblin A',4,6); d20(19); faces(6); dado(2); a=ataca('Goblin A','Maga'); confere('Interceptação: 1d6+2 (8) menos 2+3', (a,G("return %s.reacao"%M)), (3,False))
zera(); reagindo('interceptacao'); G("%s.fi.escudo=0;%s.fi.armas.forEach(function(w){%s.largadas[w.id]=1})"%(M,M,M)); vez('Goblin A'); poe('Goblin A',4,6); d20(19); faces(6); a=ataca('Goblin A','Maga'); G("%s.largadas={}"%M)
confere('sem escudo e sem arma na mão, não intercepta', (a,G("return %s.reacao"%M)), (8,True))

# ---------------- estilos no dano ----------------
# Armas Grandes: "When you roll a 1 or 2 on a damage die for an attack you make with a melee weapon that you are wielding with two hands, you can reroll the die and must use the new roll"
zera(); G("%s.fi.armasGrandes=1"%M); vez('Mestre'); d20(15); faces(2); dado(7)
MT="{id:'mont',nome:'Montante',dano:'1d12+4',tipo:'cortante',alcance:5,ataque:7,duasMaos:1}"
Ga("await G.atacar(%s,%s,%s)"%(M,GA,MT)); pronto(); confere('arma de duas mãos: o 2 vira o novo dado (7)', 200-hp('Goblin A'), 11)
zera(); G("%s.fi.armasGrandes=1"%M); vez('Mestre'); d20(15); faces(2); dado(7); confere('com uma mão só, o 2 fica', ataca('Mestre','Goblin A'), 2+mod)
zera(); G("%s.fi.armasGrandes=1"%M); vez('Mestre'); arma_('ataque-distracao'); d20(15); faces(5,1); dado(7); Ga("await G.atacar(%s,%s,%s)"%(M,GA,MT)); pronto()
confere('só os dados da arma: o 1 no dado da manobra fica', 200-hp('Goblin A'), 5+4+1)
# Arremesso: +2 no dano à distância com arma arremessada
J="{id:'mach2',nome:'Machadinha',dano:'1d6+4',tipo:'cortante',alcance:5,ataque:7,arremesso:[20,60],consome:1}"
def joga(estilo):
    zera(); G("%s.fi.arremesso=%d;%s.qtd.mach2=3"%(M,estilo,M)); poe('Goblin A',6,5); vez('Mestre'); d20(15); faces(3); Ga("await G.atacar(%s,%s,G.arremessada(%s))"%(M,GA,J)); pronto(); return 200-hp('Goblin A')
confere('machadinha arremessada: 1d6+4, e +2 com o estilo', (joga(0),joga(1)), (7,9))
# Desarmado: "At the start of each of your turns, you can deal 1d4 bludgeoning damage to one creature grappled by you"
zera(); G("%s.fi.estiloDesarmado=1;%s.ef.agarrado={fonte:%s}"%(M,GA,M)); h=hp('Goblin A'); dado(3); vez('Mestre'); confere('no começo do turno, 1d4 em quem ele agarra', h-hp('Goblin A'), 3)
zera(); G("%s.ef.agarrado={fonte:%s}"%(GA,M)); h=hp('Goblin A'); vez('Mestre'); confere('sem o estilo, nada', h-hp('Goblin A'), 0)
print('FIM')
