# Etapa 17b (invocações): as telas como o jogador vê: escolher a forma, o menu de cada espírito e as três no mapa. Rode também em 1180x820 e 390x844 com foto.py (toque)
exec(open('/tmp/vila/c_etapa9_base.py').read())
TAM=ev("window.innerWidth")
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
def cabe(sel): return ev("(function(){return [].every.call(document.querySelectorAll(%s),function(b){var r=b.getBoundingClientRect();if(!r.width)return true;return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})})()"%json.dumps(sel))
def G(js): return ev("__G.forca(function(G){%s})"%js)
def rosto(): return ev("__G.U.filter(function(o){return o.fi.espirito&&!o.morto&&o.hp>0}).map(function(o){return o.name})")
volta({'Maga':(2,5),'Guerreiro':(3,6),'Goblin A':(8,5),'Goblin B':(9,7),'Goblin C':(12,9)}); vez('Maga'); ev("__G.semConfirma(true)")
def abre(magia):
    G("var u=G.U[0];if(u.conc)G.fimConc(u,null);u.acao=true;u.bonus=true;u.slots={3:9};G.menu()"); ok=escolhe(magia,'3º círculo'); espera(400); return ok
def poeEsp(x,z,forma):
    ev("window.__opcaoR=undefined"); toca(x,z); espera(900)
for magia,nome,forma,ação in (('Invocar Fada','fada','furioso','Passo Feérico'),('Invocar Morto-Vivo','morto','fantasma',None),('Invocar Cria das Sombras','sombra','medo','Grito Pavoroso')):
    ev('__G.reacoes(null)'); ok=abre(magia); foto('e17j_%s_casa'%nome); toca(4,5); espera(900)
    confere('%s: a escolha de forma cabe na tela'%magia, (ok,ev("document.querySelectorAll('#reage .ci').length")>=2, cabe('#reage,#reage .ci')), (True,True,True)); foto('e17j_%s_forma'%nome)
    ev("(function(){var b=document.querySelectorAll('#reage .ci');if(b.length)b[0].click()})()"); ev("__G.reacoes('sempre')"); pronto(); espera(1200)
    confere('%s: o espírito está no mapa'%nome, len(rosto()), 1); e=rosto()[0] if rosto() else None
    if e:
        vez(e); G("G.menu()"); espera(900); foto('e17j_%s_menu'%nome)
        confere('%s: o menu cabe na largura'%nome, ev("[].every.call(document.querySelectorAll('#cmd .ci'),function(b){var r=b.getBoundingClientRect();return !r.width||(r.left>=0&&r.right<=innerWidth+1)})"), True)
        if ação:
            confere('%s: o item %s está no menu'%(nome,ação), ação in ' '.join(ev('__G.menu()')), True)
    vez('Maga')
print('fotos feitas', TAM); print('erros:', errs)
