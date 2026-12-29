# Etapa 17: Surpresa marcada na preparação (toque no mapa ou na lista); Alerta não pode; o companheiro divide a surpresa do dono
import json
def ev(js): return pg.evaluate(js)
def espera(ms): pg.wait_for_timeout(ms)
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def P(): return ev('__G.prep()')
def botao(rot): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){var s=b.querySelector('span');return s&&s.textContent.indexOf(%s)===0})[0];if(b&&!b.getAttribute('aria-disabled'))b.click();return !!b&&!b.getAttribute('aria-disabled')})()"%json.dumps(rot))
def linha(n): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd [data-s]'),function(b){return b.querySelector('span').textContent===%s})[0];return b?[b.querySelector('.det').textContent,b.getAttribute('aria-pressed'),!!b.getAttribute('aria-disabled')]:null})()"%json.dumps(n))
def aj(): return ev("document.querySelector('#cmd .aj').textContent")
def log(): return ev("[].map.call(document.querySelectorAll('#reg li'),function(l){return l.textContent})")
def tem(t): return any(t in l for l in log())
def sup(): return sorted(P()['surpresos'])
W=ev('innerWidth'); Hh=ev('innerHeight'); nome='%dx%d'%(W,Hh)
def foto(k): pg.screenshot(path='/tmp/vila/ui/surpresa_%s_%s.png'%(nome,k))
def dentro_da_tela(sel):
    return ev("(function(){var r=document.querySelector(%s).getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5})()"%json.dumps(sel))
ev("try{localStorage.removeItem('vila.prep');localStorage.removeItem('vila.grupo')}catch(e){}"); pg.reload(); espera(2500)
ev("if(document.querySelector('#escolha'))0")
ev("(function(){var b=[].filter.call(document.querySelectorAll('#pede .ci,#cmd .ci,#reage .ci'),function(b){return /não deu tempo/.test(b.textContent)})[0];if(b)b.click()})()"); espera(200)
foto('a')
# a Vesh de exemplo trocou Alerta por Atirador Aguçado (28/12/2026): para medir a imunidade, ela ganha Alerta de volta neste cenário
ev("__G.forca(function(G){var v=G.U.filter(function(o){return o.name==='Vesh'})[0];v.fi=Object.assign({},v.fi,{talentos:['alerta']})})")
confere('ninguém surpreendido no começo', ev("[].some.call(document.querySelectorAll('#cmd .ci span'),function(s){return s.textContent==='Surpresa: ninguém'})"), True)
confere('abre a Surpresa', botao('Surpresa: ninguém'), True); espera(200)
ini=ev("__G.U.filter(function(u){return u.team==='b'}).map(function(u){return u.name})")
confere('lista tem os inimigos', all(linha(n) for n in ini), True)
confere('Vesh tem Alerta: desligada', linha('Vesh'), ['Alerta: não pode ser surpreendida','false',True])
confere('todos os inimigos', botao('Todos os inimigos'), True); confere('marcou os inimigos', sup(), sorted(ini))
foto('b')
ev("__G.prepToca(null,null,%s)"%json.dumps(ini[0])); confere('tocar no boneco desmarca', ini[0] in sup(), False)
ev("__G.prepToca(null,null,%s)"%json.dumps(ini[0])); confere('tocar de novo marca', ini[0] in sup(), True)
ev("__G.prepToca(null,null,'Vesh')"); confere('Alerta não marca pelo mapa', 'Vesh' in sup(), False); confere('aviso', aj(), 'Vesh tem Alerta: não pode ser surpreendida.')
confere('tocar no chão não move ninguém', (ev('__G.prepToca(7,9)') or True) and P()['sel'], 'Zarek'); confere('aviso do chão', aj(), 'Toque numa criatura para marcar ou desmarcar.')
confere('menu na tela', dentro_da_tela('#cmd'), True); confere('Pronto na tela', dentro_da_tela('#cmd .pe'), True)
confere('Ninguém limpa', botao('Ninguém'), True); confere('limpo', sup(), [])
confere('todos os heróis, menos quem tem Alerta', botao('Todos os heróis') and sup(), ['Ilyra','Pip','Senna','Zarek'])
botao('Ninguém'); botao('Todos os inimigos')
# marcar Zarek pela lista
confere('Zarek pela lista', ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd [data-s]'),function(b){return b.querySelector('span').textContent==='Zarek'})[0];b.click();return true})()"), True)
confere('Zarek marcado', 'Zarek' in sup(), True)
confere('Pronto', botao('Pronto'), True); espera(100)
confere('o botão conta', ev("[].some.call(document.querySelectorAll('#cmd .ci span'),function(s){return s.textContent==='Surpresa: %d surpreendidos'})"%(len(ini)+1)), True)
confere('a lista dos heróis diz surpreendido', ev("[].some.call(document.querySelectorAll('#cmd .ci.hr'),function(b){return /Zarek/.test(b.textContent)&&/surpreendido/.test(b.textContent)})"), True)
foto('c')
# Patrulheiro Mestre das Feras: o companheiro primal nasce junto e divide a surpresa do dono
ev("__G.forca(function(G){var u=G.U.filter(function(o){return o.name==='Senna'})[0];G.trocaUnidade(u,{cls:'patrulheiro',sub:'bestial',race:'elfo',sr:'floresta',lvl:5,nome:'Fera Dona',fem:1})})"); espera(300)
confere('trocar o personagem tira a marca dele', 'Fera Dona' in sup(), False)
ev("__G.prepToca(null,null,'Fera Dona')") if False else None
botao('Surpresa:'); ev("__G.prepToca(null,null,'Fera Dona')"); botao('Pronto')
confere('começar', botao('Começar a batalha'), True)
ev('__G.rapido()'); ev('__G.auto(false)')
for _ in range(100):
    if ev('__G.estado()')['ativo']: break
    espera(100)
confere('registro anuncia a surpresa', tem('Surpresa:'), True)
confere('Alerta não entrou', any('Vesh' in l for l in log() if l.startswith('Surpresa:')), False)
comp=ev("__G.U.filter(function(u){return u.companheiroDe&&u.companheiroDe.name==='Fera Dona'}).map(function(u){return [u.name,!!u.ef.surpreso||u.turnoNum>0]})")
confere('o companheiro nasce surpreendido', [c[1] for c in comp], [True])
foto('d')
# anda uma rodada e meia: os surpreendidos perdem a vez, os outros agem
def pronto(t=40000):
    for _ in range(int(t/100)):
        e=ev('__G.estado()')
        if not e['busy']: return e
        espera(100)
    print('!! travou', ev('__G.estado()')); return ev('__G.estado()')
for volta in range(40):
    e=pronto()
    if not e['ativo'] or e['rodada']>1: break
    confere_=ev("__G.U.filter(function(u){return u.name===%s})[0].ef.surpreso"%json.dumps(e['ativo']))
    if confere_: espera(300); continue
    ev("__G.escolhe('Encerrar turno')"); espera(400)
pronto()
confere('chegou à rodada 2', ev('__G.estado()')['rodada']>=2, True)
confere('ninguém surpreendido na rodada 2', ev("__G.U.filter(function(u){return u.ef.surpreso}).length"), 0)
confere('cada surpreendido perdeu a vez', sum(1 for l in log() if 'está surpreendid' in l), len(ini)+3)
foto('e')
