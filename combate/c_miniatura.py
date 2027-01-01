# Etapa 5b (2ª parte): bonecos montados com as peças do editor de miniatura do app (MINI5), com a arma da ficha
exec(open('/tmp/vila/c_base.py').read())
def confere(nome, tem, quer):
    print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def sel(t,v,k=''):
    ev("(function(){var s=document.querySelector('.tp [data-t=%s][data-k=\"%s\"]');s.value=%s;s.dispatchEvent(new Event('change',{bubbles:true}))})()"%(t,k,json.dumps(v))); espera(120)
def val(k): return ev("document.querySelector('.tp [data-t=mini][data-k=%s]').value"%k)
def mini(i): return ev("__G.U[%d].F.mini||null"%i)
def troca(i,cfg): ev("__G.forca(function(G){G.trocaUnidade(G.U[%d],%s)})"%(i,json.dumps(cfg))); espera(100)
ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
# os heróis de exemplo continuam com as folhas deles
confere('Zarek com a folha dele', mini(0), None)
# padrão pela raça e pela classe (decisão de 13/12/2026) e a arma principal da ficha
casos=[({'nome':'A','cls':'guerreiro','race':'tiferino','sr':'asmodeus','lvl':5,'mini':{'set':'guerreiro'}},{'raca':'tiefling','pele':'vermelha','roupa':'','chapeu':'','arma':'espada','set':'guerreiro'}),
 ({'nome':'A','cls':'mago','race':'elfo','sr':'alto','lvl':3,'mini':{'set':'guerreira'}},{'raca':'elfo','pele':'clara','roupa':'maga2','chapeu':'mago','arma':'cajado','set':'guerreira'}),
 ({'nome':'A','cls':'mago','race':'humano','lvl':3,'mini':{'set':'guerreiro'}},{'raca':'humano','pele':'clara','roupa':'mago','chapeu':'mago','arma':'cajado','set':'guerreiro'}),
 ({'nome':'A','cls':'bruxo','race':'meioorc','lvl':1,'mini':{'set':'guerreira'}},{'raca':'meio-orc','pele':'cinza','roupa':'maga3','chapeu':'','arma':'besta','set':'guerreira'}),
 ({'nome':'A','cls':'bardo','race':'meioelfo','lvl':2,'mini':{'set':'guerreiro'}},{'raca':'meio-elfo','pele':'clara','roupa':'bardo','chapeu':'bardo','arma':'espada','set':'guerreiro'}),
 ({'nome':'A','cls':'barbaro','race':'orc','lvl':1,'mini':{'set':'guerreiro'}},{'raca':'orc','pele':'verde','roupa':'','chapeu':'','arma':'machado','set':'guerreiro'}),
 ({'nome':'A','cls':'monge','race':'anao','sr':'colina','lvl':1,'mini':{'set':'guerreira'}},{'raca':'humano','pele':'clara','roupa':'ladino','chapeu':'','arma':'espada','set':'guerreira'}),
 ({'nome':'A','cls':'clerigo','race':'halfling','sr':'pesleves','lvl':1,'mini':{'set':'guerreiro'}},{'raca':'humano','pele':'clara','roupa':'clerigo','chapeu':'','arma':'maca','set':'guerreiro'}),
 ({'nome':'A','cls':'druida','race':'gnomo','sr':'floresta','lvl':1,'mini':{'set':'guerreira'}},{'raca':'humano','pele':'clara','roupa':'ranger','chapeu':'','arma':'espada','set':'guerreira'})]
for cfg,quer in casos:
    troca(4,cfg); m=mini(4)
    confere('padrão de %s %s (arma: %s)'%(cfg['cls'],cfg['race'],ev('__G.U[4].fi.armas[0].nome')), {k:m[k] for k in quer}, quer)
# arco: o ataque usa os 8 quadros do tiro; quem conjura tem a linha de conjurar
troca(3,{'nome':'Senna','cls':'patrulheiro','race':'elfo','sr':'floresta','lvl':5,'mini':{'set':'guerreira'}})
confere('arma da patrulheira', mini(3)['arma'], ev("__G.U[3].fi.armas[0].nome.indexOf('Arco')===0")and'arco' or 'espada')
troca(3,{'nome':'Senna','cls':'guerreiro','race':'humano','lvl':5,'itens':None,'mini':{'set':'guerreira'}})
troca(2,{'nome':'Ilyra','cls':'mago','race':'elfo','sr':'alto','lvl':5,'mini':{'set':'guerreira'}})
confere('maga com conjurar', ev("!!__G.U[2].F.n.cast"), True)
confere('guerreiro sem conjurar', ev("!__G.U[3].F.n.cast"), True)
confere('folha de 64 px com os pés na linha 49', ev("(function(){var F=__G.U[2].F;return [F.q.idle.DL[0].width, F.top>0&&F.top<20]})()"), [64, True])
# a tela: bloco Miniatura, troca de corpo, cor e cabeça, e o retrato acompanha
vez('Zarek'); ev("document.querySelector('#upanel').click()"); espera(200); ev("document.querySelector('#trF').click()"); espera(300)
confere('bloco Miniatura', ev("document.querySelector('.tp .cp.todo').textContent"), 'Miniatura · peças do editor do app · arma da ficha: Espada (Espada Longa)')
confere('corpo do Zarek', val('set'), 'guerreiro'); confere('pele pela raça', val('pele'), 'vermelha')
r0=ev("document.querySelector('.tp .rtg img').src")
sel('cls','mago'); sel('race','elfo')
confere('roupa e chapéu de mago', (val('roupa'), val('cab')), ('mago','mago')); confere('pele volta à clara', val('pele'), 'clara')
sel('mini','guerreira','set'); confere('corpo feminino: vestido longo', val('roupa'), 'maga2')
sel('mini','azul','tecido'); sel('mini','preto','cabelo'); sel('mini','hime','pent'); sel('mini','elmo','cab')
confere('escolhas guardadas', (val('tecido'),val('cabelo'),val('pent'),val('cab')), ('azul','preto','hime','elmo'))
confere('retrato mudou', ev("document.querySelector('.tp .rtg img').src")!=r0, True)
pg.locator('#fichaC').screenshot(path='/tmp/vila/ui/mini_troca.png')
sel('nome','Lys'); ev("document.querySelector('.tp button[data-t=ok]').click()"); espera(300); pronto()
m=mini(0); confere('entrou montada', {k:m[k] for k in ('set','raca','roupa','tecido','cabelo','pent','elmo','chapeu','arma')},
  {'set':'guerreira','raca':'elfo','roupa':'maga2','tecido':'azul','cabelo':'preto','pent':'hime','elmo':True,'chapeu':'','arma':'cajado'})
confere('nome e classe', (ev('__G.U[0].name'), ev('__G.U[0].cls')), ('Lys','Maga 5 · alta elfa'))
# trocar a classe some com a roupa e a cabeça escolhidas (voltam ao padrão da classe nova)
ev("document.querySelector('#bOpc').click()"); espera(150); ev("document.querySelector('#bTroca').click()"); espera(300)
confere('reabre com o que foi escolhido', (val('cab'), val('tecido')), ('elmo','azul'))
sel('cls','bardo'); confere('classe nova: roupa e chapéu de barda', (val('roupa'), val('cab')), ('bardo','bardo')); confere('cor da roupa fica', val('tecido'), 'azul')
pg.keyboard.press('Escape'); espera(100)
# guardado no navegador: recarregar monta igual
pg.reload(); espera(3000); ev('__G.rapido()'); pronto()
m=mini(0); confere('recarregou montada', (m['roupa'], m['pent'], m['elmo']), ('maga2','hime',True))
# ataca e conjura com a folha montada
ev("__G.forca(function(G){var u=G.U[0],o=G.U[5];u.x=u.px=8;u.z=u.pz=7;u.py=G.H(8,7);o.x=o.px=9;o.z=o.pz=7;o.py=G.H(9,7);G.checaVisao()})")
vez('Lys'); arma=[x for x in ev('__G.menu()') if x.startswith('Bordão') or x.startswith('Adaga')]
if arma and escolhe(arma[0].split(' (')[0]): tocaU('Goblin'); pronto()
else: print('ERR sem arma no menu', ev('__G.menu()'))
confere('atacou com a folha montada', ev("[].some.call(document.querySelectorAll('#reg li'),function(l){return /Lys/.test(l.textContent)&&/Goblin/.test(l.textContent)})"), True)
pg.locator('#stage').screenshot(path='/tmp/vila/ui/mini_mapa.png')
ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
