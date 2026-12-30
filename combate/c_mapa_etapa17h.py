# Mapa de teste da etapa 17b (magias, 2ª parte): Revivificar, Piscar, Forma Gasosa e Inimigos por Todos os Lados. O caminho comum de cada magia; os casos finos estão em c_mapa_etapa17h_revisao
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Goblin C':5}
def i(n): return N[n]
def reset(n,v=None):
    G("var g=G.U[%d];if(g.conc)G.fimConc(g,null);g.morto=false;g.morreu=null;g.hp=g.hpMax=%s;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.mov=6;g.fora=false;g.spr.visible=true;G.orderBar()"%(N[n],v or "g.fi.pv"))
def faces(*v):
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+(r.mod||0)}return r}}})()"%json.dumps(list(v)))
def opcao(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo=None):
    Ga("await G.conjurar(G.U[%d],%s,%s,null,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null'))
def dn(*v):
    ev("(function(){window.__dn=%s;if(!R5._d){R5._d=R5.d;R5.d=function(n){return window.__dn&&__dn.length?__dn.shift():R5._d(n)}}})()"%json.dumps(list(v)))
def mortos(): return G("return G.alvosValidos(G.U[1],{tipo:'magia',id:'revivificar'}).map(function(o){return o.name})")
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def volta():
    for n in ('Maga','Clérigo','Guerreiro'): reset(n)
    for n in ('Goblin A','Goblin B','Goblin C'): reset(n,200)
    for n,(x,z) in {'Maga':(3,5),'Clérigo':(2,3),'Guerreiro':(2,4),'Goblin A':(8,5),'Goblin B':(9,5),'Goblin C':(12,8)}.items(): poe(n,x,z)
    ev("window.__LOG=[]"); ev("window.__opcaoR=[]"); ev("window.__casaR=[]"); ev("window.__faces=[]")
    G("var u=G.U[0];u.slots={1:4,2:3,3:6};u.slotsMax={1:4,2:3,3:6};var p=G.U[1];p.slots={1:4,2:3,3:6};p.slotsMax={1:4,2:3,3:6}")
ev("__G.rapido()")
confere('elenco', G("return G.U.map(function(u){return u.name})"), list(N.keys()))
volta()
confere('o Clérigo do domínio da Vida tem Revivificar', G("return G.U[1].fi.magias.indexOf('revivificar')>=0"), True)
confere('a Maga tem as três', G("return G.U[0].fi.magias"), ['piscar','forma-gasosa','inimigos-por-todos-os-lados'])

# ---------------- Revivificar ----------------
# "You touch a creature that has died within the last minute. That creature returns to life with 1 hit point"
vez('Clérigo')
confere('sem ninguém morto, a magia fica apagada', G("return G.motivoMagia(G.U[1],R5.MAGIAS.revivificar).slice(0,12)"), 'Ninguém que ')
G("G.U[2].hp=0;G.morre(G.U[2])")
confere('o Guerreiro morreu, a 1,5 m: dá para revivificar', (G("return [G.U[2].morto,G.motivoMagia(G.U[1],R5.MAGIAS.revivificar)]"),mortos()), ([True,''],['Guerreiro']))
poe('Clérigo',5,3)
confere('longe (toque), não', mortos(), [])
poe('Clérigo',2,3)
G("var z=G.U[2];z.morreu-=11")
confere('depois de 1 minuto (10 rodadas), não', mortos(), [])
G("var z=G.U[2];z.hp=0;z.morto=false;G.morre(z)")
slot3=G("return G.U[1].slots[3]")
conj('Clérigo','revivificar')
confere('revive com 1 PV, caído, sem estar morto', G("var z=G.U[2];return [z.morto,z.hp,!!z.ef.caido,z.morreu]"), [False,1,True,None])
confere('gastou um espaço de 3º círculo', G("return G.U[1].slots[3]"), slot3-1)
confere('o registro fala do diamante de 300 po', logtem('diamante de 300 po'), True)
G("G.U[3].hp=0;G.morre(G.U[3])"); poe('Goblin A',3,3)
confere('inimigo morto também pode voltar ("a creature")', mortos(), ['Goblin A'])
G("var g=G.U[3];g._f=g.fi;g.fi=Object.assign({},g.fi,{classe:'Morto-vivo médio'})")
confere('morto-vivo também: o texto de 2014 só exclui quem morreu de velhice', mortos(), ['Goblin A']); G("G.U[3].fi=G.U[3]._f")

# ---------------- Piscar ----------------
# "Roll a d20 at the end of each of your turns [...] On a roll of 11 or higher, you vanish [...] At the start of your next turn [...] you return to an unoccupied space of your choice that you can see within 10 feet"
volta(); vez('Maga')
conj('Maga','piscar','Maga')
confere('Piscar: efeito, sem concentração', G("var u=G.U[0];return [!!u.ef.piscar,u.conc,!!u.ef.etereo]"), [True,None,False])
d20(3); Ga("await G.fimDeTurno(G.U[0])")
confere('d20 3: fica', G("return !!G.U[0].ef.etereo"), False)
d20(15); Ga("await G.fimDeTurno(G.U[0])")
confere('d20 15: some para o Etéreo', G("return [!!G.U[0].ef.etereo,G.dentro(G.U[0]),G.mostraU(G.U[0]),G.occ(3,5)]"), [True,True,1,None])
confere('nada a alcança: não é alvo e não reage', G("return [G.alvosValidos(G.U[3],{tipo:'arma',arma:G.U[3].fi.armas[0]}).indexOf(G.U[0]),G.reacaoLivre(G.U[0]),!!G.iaAlvo(G.U[3])&&G.iaAlvo(G.U[3]).name==='Maga']"), [-1,False,False])
tela('17h_etereo')
ev("window.__casaR=['4,5']")
vez('Maga')
confere('volta no começo do turno, na casa escolhida', (U('Maga')['x'],U('Maga')['z'],'etereo' in ef('Maga')), (4,5,False))
confere('o Piscar continua', 'piscar' in ef('Maga'), True)
G("G.U[0].acao=true")
escolhe('Encerrar o Piscar'); pronto()
confere('encerrado com a ação', (('piscar' in ef('Maga')),U('Maga')['acao']), (False,False))

# ---------------- Forma Gasosa ----------------
# "the target's only method of movement is a flying speed of 10 feet. The target can enter and occupy the space of another creature. The target has resistance to nonmagical damage, and it has advantage on
# Strength, Dexterity, and Constitution saving throws [...] The target can't attack or cast spells"
volta(); vez('Maga')
poe('Guerreiro',3,4)
conj('Maga','forma-gasosa','Guerreiro')
confere('Forma Gasosa: efeito e concentração', G("return [!!G.U[2].ef.gasosa,G.U[0].conc.efeito,G.U[0].slots[3]]"), [True,'gasosa',5])
confere('deslocamento 3 m, voando, sem armas nem ataque de oportunidade', G("var z=G.U[2];return [G.deslocPes(z),G.noAr(z),G.temArma(z,z.fi.armas[0]),G.podeAtacar(z),G.reacoesDe(z).indexOf('oportunidade')]"), [10,True,False,False,-1])
confere('não conjura', G("return G.motivoConjura(G.U[2],R5.MAGIAS.revivificar).slice(0,17)"), 'Em forma gasosa n')
vez('Guerreiro')
rots=[r.replace(' (x)','') for r in ev('__G.menu()')]; print(rots)
confere('menu sem armas, magias nem objetos; as ações comuns ficam', ([r for r in ('Disparada','Esquivar','Desengajar','Esconder','Encerrar turno') if r not in rots], [r for r in rots if r in ('Machado de Batalha','Ataque desarmado','Machadinha','Preparar','Poção de Cura','Agarrar')]), ([],[]))
tela('17h_gasosa')
# passa através de um inimigo, e pode ficar no espaço dele; uma parede de três goblins não a segura
poe('Guerreiro',5,5); poe('Goblin A',6,4); poe('Goblin B',6,5); poe('Goblin C',6,6); G("G.U[2].mov=3")
confere('passa pelo goblin (o espaço dele é terreno difícil) e pode parar nele', G("var c=G.caminhosDe(G.U[2]);return [c['7,5'].custo,c['6,5'].custo]"), [3,2])
G("delete G.U[2].ef.gasosa"); confere('sem a forma, a parede de goblins barra', G("var c=G.caminhosDe(G.U[2]);return [!!c['7,5'],!!c['6,5']]"), [False,False])
G("G.U[2].ef.gasosa={fonte:G.U[0],conc:true}")
# dano: arma comum pela metade, magia inteira
pv('Guerreiro',40); Ga("await G.dano(G.U[2],10,'cortante',G.U[3],{ataque:true,magico:false})")
confere('arma comum: metade', U('Guerreiro')['hp'], 35)
Ga("await G.dano(G.U[2],10,'cortante',G.U[3],{ataque:true,magico:true})")
confere('arma mágica: inteiro', U('Guerreiro')['hp'], 25)
Ga("await G.dano(G.U[2],10,'trovejante',G.U[0],{mag:1})")
confere('magia: inteiro', U('Guerreiro')['hp'], 15)
Ga("await G.dano(G.U[2],10,'frio',null,{naoMagia:1})")
confere('fonte comum (não mágica): metade', U('Guerreiro')['hp'], 10)
for atr,q in (('for',True),('des',True),('con',True),('int',False),('sab',False),('car',False)):
    d20([1,20]); Ga("window.__sv=await G.salvaguarda(G.U[2],'%s',15,'teste')"%atr); confere(('vantagem' if q else 'sem vantagem')+' na salvaguarda de '+atr+' (d20 1 e 20, CD 15)', ev("window.__sv"), q)
d20()
Ga("await G.dano(G.U[2],30,'trovejante',G.U[0],{mag:1})")
confere('a 0 PV a forma acaba, e a concentração da Maga também', G("return [!!G.U[2].ef.gasosa,G.U[2].hp,G.U[0].conc]"), [False,0,None])

# ---------------- Inimigos por Todos os Lados ----------------
volta(); vez('Maga')
d20(1)
conj('Maga','inimigos-por-todos-os-lados','Goblin A')
confere('Inimigos por Todos os Lados: falhou em Inteligência', G("return [!!G.U[3].ef.loucura,G.U[0].conc.efeito,G.U[3].ef.loucura.cd>0]"), [True,'loucura',True])
confere('os aliados dele viram alvo', G("return G.alvosValidos(G.U[3],{tipo:'arma',arma:G.U[3].fi.armas[0]}).map(function(o){return o.name}).indexOf('Goblin B')>=0"), True)
confere('a IA dele vai no Goblin B, o único ao alcance', G("return G.iaAlvo(G.U[3]).name"), 'Goblin B')
poe('Guerreiro',7,5); vez('Goblin A'); ev("window.__LOG=[]")
# dois ao alcance (Guerreiro e Goblin B): o dado 1d2 escolhe quem
dn(2); d20(2); Ga("await G.atacar(G.U[3],G.U[2],G.U[3].fi.armas[0],{})"); dn()
confere('o alvo sai ao acaso (Goblin B no lugar do Guerreiro)', (logtem('sai ao acaso'),logtem('Goblin B')), (True,True))
ev("window.__faces=[]")
# repete a salvaguarda ao sofrer dano
d20(1); Ga("await G.dano(G.U[3],3,'cortante',G.U[2],{ataque:true})")
confere('dano: falhou de novo, continua', 'loucura' in ef('Goblin A'), True)
ev('window.__LOG=[]'); d20(20); Ga("await G.dano(G.U[3],3,'cortante',G.U[2],{ataque:true})")
confere('dano: passou, acaba e a Maga solta a concentração', ('loucura' in ef('Goblin A'), U('Maga')['conc']), (False,None))
# ataque de oportunidade obrigatório contra o aliado
volta(); vez('Maga'); d20(1); conj('Maga','inimigos-por-todos-os-lados','Goblin A')
poe('Goblin B',8,6); G("G.U[3].reacao=true"); vez('Goblin B'); ev("window.__LOG=[]")
d20(2); Ga("await G.reage('move',{quem:G.U[4],fase:'sai',de:{x:8,z:6},para:{x:8,z:8}})")
confere('ataque de oportunidade no próprio aliado', (logtem('ataque de oportunidade em Goblin B'), U('Goblin A')['ef'].count('loucura'), G("return G.U[3].reacao")), (True,1,False))
# imune a medo passa direto
volta(); vez('Maga'); G("G.U[3].fi.imuneCond=['amedrontado']")
conj('Maga','inimigos-por-todos-os-lados','Goblin A')
confere('imune a medo: nada acontece', (('loucura' in ef('Goblin A')), logtem('não sente medo')), (False,True))
G("delete G.U[3].fi.imuneCond")
print('erros:', errs)
