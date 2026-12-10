# Trocar personagem: a tela, a entrada na batalha, as magias pelo nível, o pacto do bruxo, guardar e voltar ao exemplo
exec(open('/tmp/vila/c_base.py').read())
def confere(nome, tem, quer):
    print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def sel(t,v,k=''):
    ev("(function(){var s=document.querySelector('.tp [data-t=%s][data-k=\"%s\"]');s.value=%s;s.dispatchEvent(new Event('change',{bubbles:true}))})()"%(t,k,json.dumps(v))); espera(80)
def bot(t,v=None):
    q=".tp button[data-t=%s]"%t+('' if v is None else '[data-v="%s"]'%v)
    ev("document.querySelector(%s).click()"%json.dumps(q)); espera(120)
def num(i): return ev("document.querySelectorAll('.tp .num b')[%d].textContent"%i)
def un(i): return ev("(function(){var u=__G.U[%d];return {n:u.name,cls:u.cls,hp:u.hp,hpMax:u.hpMax,slots:u.slots,ca:u.fi.ca,x:u.x,z:u.z,arma:u.fi.armas[0].nome,ini:u.ini}})()"%i)
antes=un(0); vez('Zarek')
# pela ficha completa
ev("document.querySelector('#upanel').click()"); espera(200)
ev("document.querySelector('#trF').click()"); espera(200)
confere('título', ev("document.querySelector('.tp h2').textContent"), 'Trocar personagem')
# classe, raça e nível atualizam os números na hora
sel('cls','barbaro'); sel('race','meioorc'); bot('lvl','1')
confere('CA', num(0), '13'); confere('PV', num(1), '14')
confere('subclasse travada no 1º nível', ev("document.querySelector('.tp [data-t=sub]').disabled"), True)
# atributos: tira da Força (15 -> 14), não deixa passar de 27 pontos
ev("document.querySelector('.tp [data-t=at][data-k=for][data-v=\"-1\"]').click()"); espera(80)
confere('Força depois de tirar', ev("document.querySelector('.tp .atb i').textContent"), '14')
confere('aviso de pontos', ev("/Ainda sobram 2 pontos/.test(document.querySelector('.tp .rod').textContent)"), True)
ev("document.querySelector('.tp [data-t=at][data-k=for][data-v=\"1\"]').click()"); espera(80)
confere('não passa de 27', ev("[].every.call(document.querySelectorAll('.tp [data-t=at][data-v=\"1\"]'),function(b){return b.disabled})"), True)
# perícia: escolher outra tira a última
ev("document.querySelector('.tp [data-t=sk][aria-pressed=false]').click()"); espera(80)
confere('perícias da classe', ev("document.querySelectorAll('.tp [data-t=sk][aria-pressed=true]').length"), 2)
# talento no 4º nível muda os PV (Robusto: +2 por nível)
bot('lvl','5'); pv=int(num(1)); sel('tal','f:robusto','a4')
confere('Robusto', int(num(1)) > pv, True)
# nome repetido não entra; nome com HTML é limpo
sel('nome','Vesh'); bot('ok'); confere('nome repetido', ev("/Já tem alguém/.test(document.querySelector('.tp .rod').textContent)"), True)
sel('nome','<b>Grum</b>'); confere('nome limpo', ev("document.querySelector('.tp [data-t=nome]').value"), 'bGrum/b')
sel('nome','Grum'); bot('ok'); pronto()
d=un(0); confere('entrou', (d['n'],d['cls'],d['x'],d['z'],d['ini']), ('Grum','Bárbaro 5 · meio-orc',antes['x'],antes['z'],antes['ini']))
confere('PV cheios', d['hp'], d['hpMax'])
confere('tela fechou', ev("document.querySelector('#fundoF').hidden"), True)
m=ev('__G.menu()'); print('   menu', m); confere('arma no menu', any(x.startswith('Machado Grande') for x in m), True)
novos()
# ataca com ele
ev("__G.forca(function(G){var u=G.U[0],o=G.U[5];u.x=u.px=8;u.z=u.pz=7;u.py=G.H(8,7);o.x=o.px=9;o.z=o.pz=7;o.py=G.H(9,7);G.menu()})")
if escolhe('Machado Grande'): tocaU('Goblin'); pronto()
else: print('ERR não conseguiu atacar')
novos()
# ficha completa do novo
ev("__G.forca(function(G){G.abreFicha(G.U[0])})"); espera(200)
t=ev("document.querySelector('#fichaC').textContent")
confere('ficha com fúria e características', 'Fúrias' in t and 'Ataque Descuidado' in t and 'undefined' not in t, True)
pg.keyboard.press('Escape'); espera(100)
# bruxo do 5º nível: só espaços de 3º; a magia de 1º sobe com o espaço
ev("__G.forca(function(G){G.trocaUnidade(G.U[2],{nome:'Ilyra',cls:'bruxo',sub:'arquifada',race:'humano',sr:'padrao',lvl:5})})")
confere('espaços do bruxo', un(2)['slots'], {'3':2})
vez('Ilyra'); confere('Sono sobe para o 3º círculo', ev("__G.forca(function(G){return G.mgDe(G.U[2],'sono').sono})"), '9d8')
if escolhe('Sono'):
    toca(11,7); pronto(); confere('gastou espaço de 3º', un(2)['slots'], {'3':1})
else: print('ERR bruxo não conjurou')
novos()
# truque antes do 5º nível: um dado
ev("__G.forca(function(G){G.trocaUnidade(G.U[2],{nome:'Ilyra',cls:'mago',race:'humano',sr:'padrao',lvl:1})})")
confere('Raio de Fogo no 1º nível', ev("__G.forca(function(G){return G.mgDe(G.U[2],'raio-fogo').dano})"), '1d10')
# truque de mago de um alto elfo guerreiro usa Inteligência
ev("__G.forca(function(G){G.trocaUnidade(G.U[4],{nome:'Pip',cls:'guerreiro',race:'elfo',sr:'alto',lvl:5})})")
confere('truque da raça', ev("__G.U[4].fi.conjurador.atr+' '+__G.U[4].fi.magias.join()"), 'int raio-fogo')
# guarda no navegador: recarregar mantém o grupo, e dá para voltar ao exemplo
pg.reload(); espera(2500); ev('__G.rapido()'); pronto()
d=un(0); confere('guardado', (d['n'],d['cls']), ('Grum','Bárbaro 5 · meio-orc'))
vez('Grum'); ev("document.querySelector('#bOpc').click()"); espera(150); ev("document.querySelector('#bTroca').click()"); espera(200)
confere('reabre com a ficha dele', ev("document.querySelector('.tp [data-t=cls]').value"), 'barbaro')
bot('volta'); pronto()
d=un(0); confere('voltou ao exemplo', (d['n'],d['cls'],d['hp'],d['ca'],d['arma']), ('Zarek','Guerreiro 5 · tiefling',49,17,'Machado de Batalha'))
confere('menu do Zarek', [x for x in ev('__G.menu()') if x.startswith('Machado') or x.startswith('Surto')][0].startswith('Machado de Batalha'), True)
# quem caiu pode ser trocado: volta de pé
ev("__G.forca(function(G){var u=G.U[1];u.hp=0;u.morto=true;G.trocaUnidade(u,{nome:'Vesh',cls:'monge',race:'humano',lvl:3})})")
confere('caída volta de pé', (un(1)['hp']>0, ev("!__G.U[1].morto")), (True, True))
ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
