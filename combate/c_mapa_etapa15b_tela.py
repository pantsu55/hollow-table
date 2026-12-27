# Etapa 15, 2ª parte: telas do Pacto da Corrente, das invocações e do Recipiente do Gênio
exec(open('/tmp/vila/c_etapa9_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
def dentro(sel): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1})})()"%json.dumps(sel))
CO,ML,SO,GE=[u_(n) for n in ['Corrente','Maldições','Sombras','Gênio']]
G("G.U.forEach(function(u){if(u.team==='b')u.hp=u.hpMax=200;if(u.fi.brux){u.slots={3:2};u.slotsMax={3:2}}})")
# as invocações no menu: o que é à vontade e o que gasta o uso
vez('Maldições'); G("G.menu()"); espera(1500); foto('e15b_menu'); confere('os botões cabem na largura', dentro('#cmd .ci'), True)
# a pergunta da Maldição Enlouquecedora (na hora, com os botões)
G("G.poeEf(%s,'maldicao',{k:'dano',fonte:%s},true);G.poeEf(%s,'dormindo',{})"%(u_('Goblin D'),ML,u_('Goblin E'))); ev("__G.reacoes(null)"); G("G.menu()"); escolhe('Maldição Enlouquecedora'); tocaU('Goblin D'); espera(1200); foto('e15b_pergunta')
confere('a pergunta aparece e cabe', [bool(ev("__G.pergunta()")),dentro('[data-r],[data-o]')], [True,True]); ev("(function(){var b=document.querySelector('[data-r=nao],[data-o]');if(b)b.click()})()"); espera(600); ev("__G.reacoes('sempre')"); raiz(); pronto()
# o bruxo da Corrente com o familiar
G("%s.famModo='voo';G.poeFamiliar(%s,'cr_imp');var f=G.familiarDe(%s);G.ordem().push(f)"%(CO,CO,CO)); vez('Corrente'); G("G.menu()"); espera(1500); foto('e15b_corrente'); confere('os botões cabem na largura', dentro('#cmd .ci'), True)
vez(G("return G.familiarDe(%s).name"%CO)); G("G.menu()"); espera(1500); foto('e15b_familiar'); confere('os botões cabem na largura', dentro('#cmd .ci'), True)
# dentro do recipiente
G("%s.hp=20;%s.rec.pocao=1"%(GE,GE)); vez('Gênio'); G("G.menu()"); escolhe('Entrar no recipiente'); pronto(); espera(1500)
confere('a barra de iniciativa mostra o recipiente inteiro (8/8), não os PV de quem entrou', ev("(function(){var u=__G.U.filter(function(o){return o.name==='Gênio'})[0],li=document.querySelector('#order li[data-u=\"'+u.i+'\"]');return [li.querySelector('.hp b').style.width,[u.busto,u.rosto].indexOf(li.querySelector('img').src)>=0]})()"), ['100%',True]); foto('e15b_recipiente'); confere('os botões cabem na largura', dentro('#cmd .ci'), True)
print('fotos feitas', TAM)
