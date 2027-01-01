# Etapa 17b (invocações): as telas como o jogador vê: escolher a casa e a forma, o menu e a ficha completa de cada espírito. Rode também em 1180x820 e 390x844 com foto.py (toque)
exec(open('/tmp/vila/c_etapa9_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
def cabe(sel,altura=True): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1&&(%s||r.bottom<=innerHeight+1)})})()"%(json.dumps(sel),'false' if altura else 'true'))
def espirito(): return ev("(function(){var o=__G.U.filter(function(o){return o.fi.invocacao&&!o.morto&&o.hp>0});return o.length===1?[o[0].name,o[0].fi.invocacao.forma,o[0].x,o[0].z]:o.length})()")
volta({'Maga':(2,5),'Guerreiro':(3,6),'Goblin A':(6,5),'Goblin B':(9,7),'Goblin C':(12,9)}); vez('Maga'); ev("__G.semConfirma(true)")
CASOS=[('Invocar Fada','fada',['Furioso','Alegre','Trapaceiro'],'Trapaceiro','trapaceiro',['Espada Curta','Passo Feérico'],['Passo Feérico (ação bônus)','1d6+6 perfurante + 1d6 energia']),
 ('Invocar Morto-Vivo','morto',['Fantasmagórico','Pútrido','Esquelético'],'Pútrido','putrido',['Garra Podre'],['Aura Pútrida','Garra Podre','Imune às condições']),
 ('Invocar Cria das Sombras','sombra',['Fúria','Desespero','Medo'],'Fúria','furia',['Rasgo Gélido','Grito Pavoroso'],['Grito Pavoroso','Frenesi do Terror'])]
for magia,nome,rots,rot,forma,itens,textos in CASOS:
    vez('Maga'); G("var u=%s;if(u.conc)G.fimConc(u,null);u.acao=true;u.bonus=true;u.slots={3:9};G.menu()"%u_('Maga')); ev("window.__opcaoR=undefined;__G.reacoes(null)")
    ok=escolhe(magia,'3º círculo'); espera(400); foto('e17j_%s_casa'%nome); toca(5,5); espera(900)
    formas=ev("[].map.call(document.querySelectorAll('#reage .ci'),function(b){return b.innerText.trim()})"); ms=ev("(document.querySelector('#reage .ms')||{}).innerText||''")
    confere('%s: as três formas, com o que cada uma faz, cabem na tela'%magia, (ok,formas,[r for r in rots if r+':' not in ms],cabe('#reage,#reage .ci')), (True,rots,[],True)); foto('e17j_%s_forma'%nome)
    ev("document.querySelectorAll('#reage .ci')[%d].click()"%formas.index(rot)); ev("__G.reacoes('sempre')"); pronto(); espera(1200)
    e=espirito(); confere('%s: surge a forma escolhida, na casa escolhida'%nome, e[1:] if isinstance(e,list) else e, [forma,5,5])
    vez(e[0]); G("G.menu()"); espera(700); m=' '.join(ev('__G.menu()'))
    confere('%s: o menu tem o que é dele e cabe na largura'%nome, ([i for i in itens if i not in m],cabe('#cmd .ci',False)), ([],True)); foto('e17j_%s_menu'%nome)
    G("G.abreFicha(window.__e=G.U.filter(function(o){return o.fi.invocacao&&!o.morto&&o.hp>0})[0])"); espera(400); t=ev("document.querySelector('#fichaC').innerText")
    confere('%s: a ficha completa explica o que ele faz e cabe na largura'%nome, ([x for x in textos if x not in t],cabe('#fichaC',False)), ([],True)); foto('e17j_%s_ficha'%nome); G("G.fechaFicha()")
print('fotos feitas', TAM); print('erros:', errs)
