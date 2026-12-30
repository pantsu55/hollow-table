# Etapa 17: o mapa da Surpresa, da preparação ao primeiro turno de cada um, pelo texto dos livros de 2014
exec(open('/tmp/vila/c_etapa9_base.py').read())
W=ev('innerWidth'); Hh=ev('innerHeight')
def foto(k): pg.screenshot(path='/tmp/vila/ui/e17f_%s_%dx%d.png'%(k,W,Hh))
def P(): return ev('__G.prep()')
def botao(rot): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){var s=b.querySelector('span');return s&&s.textContent.indexOf(%s)===0})[0];if(b&&!b.getAttribute('aria-disabled'))b.click();return !!b&&!b.getAttribute('aria-disabled')})()"%json.dumps(rot))
def linha(n): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd [data-s]'),function(b){return b.querySelector('span').textContent===%s})[0];return b?[b.querySelector('.det').textContent,!!b.getAttribute('aria-disabled')]:null})()"%json.dumps(n))
def na_tela(sel): return ev("(function(){var r=document.querySelector(%s).getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5})()"%json.dumps(sel))
def pergunta(): return ev("(function(){var r=document.querySelector('#reage');return r&&!r.hidden?r.textContent:''})()")
confere('abre na preparação, com três heróis', [ev('__G.estado()')['prep'],[x[0] for x in P()['na']]], [True,['Assassina','Bugbear','Vigia']])
foto('prep'); botao('Surpresa: ninguém'); espera(250)
# Alerta: "You can't be surprised while you are conscious"
confere('a Vigia não pode ser marcada', linha('Vigia'), ['Alerta: não pode ser surpreendida',True]); botao('Todos os heróis'); confere('emboscada: todos menos ela', sorted(P()['surpresos']), ['Assassina','Bugbear']); botao('Ninguém')
botao('Todos os inimigos'); confere('os três goblins', sorted(P()['surpresos']), ['Goblin A','Goblin B','Goblin C']); espera(200); foto('surpresa')
confere('o painel e o botão Pronto cabem na tela', [na_tela('#cmd'),na_tela('#cmd .pe')], [True,True])
ev("__G.prepToca(null,null,'Goblin C')"); confere('o goblin de trás estava atento', sorted(P()['surpresos']), ['Goblin A','Goblin B'])
botao('Pronto')
# quem entra no lugar de outro e sabe armar Armadilha: a pergunta do mestre aparece nessa hora (antes, só se alguém já a tivesse ao abrir)
ev("__G.reacoes(null)"); confere('ninguém com Armadilha: sem pergunta', pergunta(), ''); G("G.trocaUnidade(%s,{cls:'patrulheiro',sub:'cacador',race:'humano',sr:'padrao',lvl:5,asi:{4:{t:'feat',f:'alerta'}},magias:['snare','cure-wounds','hunters-mark'],nome:'Vigia',fem:1})"%u_('Vigia')); espera(300)
confere('trocou por quem tem: o mestre responde', 'tiveram tempo' in pergunta(), True); ev("document.querySelector('#reage [data-i=\"1\"]').click()"); espera(250)
confere('começar', botao('Começar a batalha'), True); ev('__G.rapido()'); ev('__G.auto(false)')
for _ in range(100):
    if ev('__G.estado()')['ativo']: break
    espera(100)
pronto(); confere('o registro diz quem foi pego de surpresa', [l for l in ev('window.__LOG') if l.startswith('Surpresa:')], ['Surpresa: Goblin A, Goblin B não andam nem agem no primeiro turno, e só reagem depois dele.']); espera(300); foto('batalha')

# daqui em diante, cada regra no seu turno
def prepara(alvo,marca=True):
    G("%s.hp=%s.hpMax=400;%s.fi.ca=10;%s.fi.resist=[];%s.fi.imune=[];%s.ef=%s;%s.turnoNum=0;%s.reacao=true;%s.morto=false;delete %s.foiSurpreso"%((u_(alvo),)*6+('{surpreso:{}}' if marca else '{}',)+(u_(alvo),)*4))
def arma(n,nome): return "%s.fi.armas.filter(function(a){return a.nome===%s})[0]"%(u_(n),json.dumps(nome))
ev("window.__ex=[];(function(){var r=R5.rolar;R5.rolar=function(e,c){__ex.push([String(e),!!c]);return r(e,c)}})()")
def dados(): L=ev('window.__ex'); ev('window.__ex=[]'); return L
def ataca(a,b,qual,*d): d20(*d); dados(); Ga("window.__r=await G.atacar(%s,%s,%s,null)"%(u_(a),u_(b),qual)); pronto(); d20(); return dados()
ev("__G.reacoes('nunca')")
# Assassinate: "You have advantage on attack rolls against any creature that hasn't taken a turn in the combat yet. In addition, any hit you score against a creature that is surprised is a critical hit."
A='Assassina'; vez(A); prepara('Goblin A'); poe(A,6,4); poe('Goblin A',7,4); poe('Goblin B',7,8); poe('Bugbear',3,8); poe('Vigia',2,8); poe('Goblin C',12,1); G("%s.furtivoUsado=false"%u_(A)); limpalog()
L=ataca(A,'Goblin A',arma(A,'Rapieira'),[9,10]); confere('acerto comum no dado vira crítico: rapieira e Ataque Furtivo com os dados em dobro', [logtem('acerta quem está surpreendido'),[c for e,c in L if e in ('1d8+4','3d6')]], [True,[True,True]])
prepara('Goblin B'); poe('Goblin B',12,4); G("%s.furtivoUsado=false"%u_(A)); limpalog(); L=ataca(A,'Goblin B',arma(A,'Arco Curto'),[9,10]); confere('de longe também: "any hit"', [logtem('acerta quem está surpreendido'),all(c for e,c in L)], [True,True])
prepara('Goblin C',False); poe('Goblin C',7,5); G("%s.furtivoUsado=false"%u_(A)); confere('quem ainda não agiu, sem estar surpreendido: vantagem', G("return G.vantagemDe(%s,%s,%s,false).pos.indexOf('Assassinar')>=0"%(u_(A),u_('Goblin C'),arma(A,'Rapieira'))), True)
limpalog(); L=ataca(A,'Goblin C',arma(A,'Rapieira'),[9,10]); confere('mas o acerto é comum', [logtem('acerta quem está surpreendido'),any(c for e,c in L)], [False,False])
# erro continua erro: "any hit you score"
prepara('Goblin A'); limpalog(); ataca(A,'Goblin A',arma(A,'Rapieira'),[1,1]); confere('erro não vira crítico', [logtem('acerta quem está surpreendido'),hp('Goblin A')], [False,400])
# bugbear (Volo): "If you surprise a creature and hit it with an attack on your first turn in combat, the attack deals an extra 2d6 damage to it. You can use this trait only once per combat."
B='Bugbear'; prepara('Goblin A'); poe('Goblin A',7,4); poe(B,6,4); poe(A,1,1); G("%s.turnoNum=0;%s.surpresaUsada=false"%(u_(B),u_(B))); vez(B); confere('é o primeiro turno dele', G("return %s.turnoNum"%u_(B)), 1)
g0="%s.fi.armas[0]"%u_(B); G("%s.ataquesRest=2"%u_(B)); L=ataca(B,'Goblin A',g0,15); confere('primeiro acerto: 2d6 a mais, sem crítico', [x for x in L if x[0]=='2d6'], [['2d6',False]])
L=ataca(B,'Goblin A',g0,15); confere('uma vez por combate', [x for x in L if x[0]=='2d6'], [])
G("%s.surpresaUsada=false"%u_(B)); prepara('Goblin A',False); L=ataca(B,'Goblin A',g0,15); confere('alvo atento: sem 2d6', [x for x in L if x[0]=='2d6'], [])
# "you can't move or take an action on your first turn of the combat, and you can't take a reaction until that turn ends"
ev("__G.reacoes('sempre')"); prepara('Goblin A'); poe(B,6,4); poe('Goblin A',7,4); poe('Goblin B',12,8); poe('Goblin C',12,9); G("%s.mov=6;%s.hp=%s.hpMax;%s.interacao=true"%((u_(B),)*4)); G("G.menu()"); h=hp(B); toca(4,4); espera(1500); pronto(); confere('o Bugbear sai do lado do goblin surpreendido sem levar golpe', [U(B)['x'],U(B)['z'],hp(B)-h,G("return %s.reacao"%u_('Goblin A'))], [4,4,0,True])
limpalog(); x0=[U('Goblin A')['x'],U('Goblin A')['z']]; ev("__G.vez('Goblin A')"); espera(400); a=U('Goblin A'); confere('no turno dele: nem anda, nem age', [a['acao'],a['bonus'],a['mov']], [False,False,0])
for _ in range(80):
    if ev('__G.estado()')['ativo']!='Goblin A': break
    espera(100)
pronto(); confere('a vez passa sozinha, ele fica onde estava e já pode reagir', [ev('__G.estado()')['ativo']!='Goblin A',[U('Goblin A')['x'],U('Goblin A')['z']],ef1('Goblin A','surpreso'),G("%s.reacao=true;return G.reacaoLivre(%s)"%(u_('Goblin A'),u_('Goblin A')))], [True,x0,False,True])
ev("__G.reacoes('nunca')"); vez(A); G("%s.hp=400"%u_('Goblin A')); poe(A,6,4); poe(B,1,8); poe('Goblin A',7,4); G("%s.furtivoUsado=true"%u_(A)); limpalog(); ataca(A,'Goblin A',arma(A,'Rapieira'),15); confere('passado o turno dele: nem vantagem, nem crítico', [G("return G.vantagemDe(%s,%s,%s,false).pos.indexOf('Assassinar')>=0"%(u_(A),u_('Goblin A'),arma(A,'Rapieira'))),logtem('acerta quem está surpreendido')], [False,False])

# o bugbear age depois de o goblin surpreendido perder a vez (decisão de 29/12/2026): o livro só pede que a criatura tenha sido surpreendida e o primeiro turno do bugbear
G("%s.turnoNum=0;%s.surpresaUsada=false"%(u_(B),u_(B))); vez(B); poe(A,1,1); poe(B,6,4); poe('Goblin A',7,4); prepara('Goblin C',False); poe('Goblin C',5,4); G("%s.ataquesRest=5"%u_(B))
confere('primeiro turno do Bugbear; o goblin já perdeu a vez', [G("return %s.turnoNum"%u_(B)),ef1('Goblin A','surpreso')], [1,False])
L=ataca(B,'Goblin C',g0,15); confere('no goblin que estava atento: sem 2d6', [x for x in L if x[0]=='2d6'], [])
L=ataca(B,'Goblin A',g0,15); confere('no que foi surpreendido: 2d6 a mais, sem crítico', [x for x in L if x[0]=='2d6'], [['2d6',False]])
G("%s.surpresaUsada=false;%s.turnoNum=2"%(u_(B),u_(B))); L=ataca(B,'Goblin A',g0,15); confere('no segundo turno do Bugbear, não', [x for x in L if x[0]=='2d6'], [])
