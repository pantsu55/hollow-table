# Etapa 5b: tela de preparação (escolher quem entra e onde fica, antes da iniciativa)
import json
def ev(js): return pg.evaluate(js)
def espera(ms): pg.wait_for_timeout(ms)
def confere(nome, tem, quer): print(('   ok ' if tem==quer else 'ERR ')+nome+': '+repr(tem)+('' if tem==quer else ' devia ser '+repr(quer)))
def P(): return ev('__G.prep()')
def botao(rot): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){var s=b.querySelector('span');return s&&s.textContent===%s})[0];if(b&&!b.getAttribute('aria-disabled'))b.click();return !!b&&!b.getAttribute('aria-disabled')})()"%json.dumps(rot))
def heroi(n): return ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci.hr'),function(b){return b.querySelector('span').textContent===%s})[0];if(b)b.click();return !!b})()"%json.dumps(n))
def aj(): return ev("document.querySelector('#cmd .aj').textContent")
ev("try{localStorage.removeItem('vila.prep')}catch(e){}")
espera(300)
e=ev('__G.estado()'); confere('começa na preparação', (e['prep'], e['ativo'], e['rodada']), (True, None, 0))
p=P(); confere('cinco heróis na batalha', len(p['na']), 5); confere('Zarek escolhido', p['sel'], 'Zarek'); confere('área azul', p['zona'], 23)
confere('faixa de iniciativa vazia', ev("document.querySelectorAll('#order li').length"), 0)
# mudar de lugar: escolher Pip e tocar numa casa azul livre
heroi('Pip'); confere('Pip escolhido', P()['sel'], 'Pip')
ev('__G.toca(7,9)'); espera(100)
confere('Pip foi para 7,9', [n for n in P()['na'] if n[0]=='Pip'][0], ['Pip',7,9])
# casa fora da área: não muda
ev('__G.toca(10,2)'); espera(100)
confere('fora da área não anda', [n for n in P()['na'] if n[0]=='Pip'][0], ['Pip',7,9]); confere('aviso', aj(), 'Escolha uma casa azul: é a área dos heróis.')
# casa com outro herói: troca de lugar (Zarek em 6,7)
# toque direto na casa do Zarek (sem pegar o boneco): os dois trocam
ev("__G.prepToca(6,7)"); espera(100)
na={n[0]:(n[1],n[2]) for n in P()['na']}
confere('Pip na casa do Zarek', na['Pip'], (6,7)); confere('Zarek na casa do Pip', na['Zarek'], (7,9))
# tocar no boneco de outro herói escolhe ele
ev("__G.prepToca(null,null,'Vesh')"); espera(100); confere('tocar no boneco escolhe', P()['sel'], 'Vesh')
# tirar da batalha
confere('Tirar da batalha', botao('Tirar da batalha'), True)
p=P(); confere('Vesh fora', p['fora'], ['Vesh']); confere('quatro na batalha', len(p['na']), 4)
confere('Vesh some do mapa', ev("__G.forca(function(G){var u=G.U.filter(function(o){return o.name==='Vesh'})[0];return [G.mostraU(u),G.occ(5,8)===null]})"), [0, True])
confere('ajuda de quem está fora', aj(), 'Vesh está fora: toque numa casa azul para pôr na batalha.')
# voltar tocando numa casa azul
ev('__G.toca(3,9)'); espera(100); p=P(); confere('Vesh volta em 3,9', [n for n in p['na'] if n[0]=='Vesh'][0], ['Vesh',3,9]); confere('ninguém fora', p['fora'], [])
# tirar e pôr de novo pelo botão
botao('Tirar da batalha'); confere('Pôr na batalha', botao('Pôr na batalha'), True); confere('Vesh volta', P()['fora'], [])
# não dá para tirar o último
for n in ['Zarek','Ilyra','Senna','Pip']:
    heroi(n); botao('Tirar da batalha')
heroi('Vesh'); confere('o último não sai', botao('Tirar da batalha'), False)
p=P(); confere('só Vesh', [n[0] for n in p['na']], ['Vesh'])
for n in ['Zarek','Senna']:
    heroi(n); botao('Pôr na batalha')
p=P(); confere('Zarek, Vesh e Senna', sorted(n[0] for n in p['na']), ['Senna','Vesh','Zarek'])
# monstro e casa ocupada por monstro
ev("__G.prepToca(10,7,'Goblin')"); espera(100); confere('monstro não é escolhido', P()['sel'], 'Senna')
# guardar a formação
g=ev("JSON.parse(localStorage.getItem('vila.prep'))"); confere('formação guardada', sorted(g['fora']), ['ilyra','pip'])
# luz da batalha na preparação (etapa 5c): dia, penumbra, noite e de volta
confere('Luz: Dia', botao('Luz: Dia'), True); confere('virou penumbra', ev('__G.luz()'), 'penumbra')
botao('Luz: Penumbra'); confere('virou noite', ev('__G.luz()'), 'noite')
confere('opções acompanham', ev("document.querySelector('#luzSel [aria-pressed=true]').textContent"), 'Noite')
pg.screenshot(path='/tmp/vila/ui/prep_noite.png')
botao('Luz: Noite'); confere('voltou ao dia', ev('__G.luz()'), 'dia')
pg.screenshot(path='/tmp/vila/ui/prep_a.png')
# começar
confere('Começar a batalha', botao('Começar a batalha'), True); espera(2500)
for _ in range(100):
    e=ev('__G.estado()')
    if e['ativo']: break
    espera(100)
e=ev('__G.estado()'); confere('batalha começou', (e['prep'], e['rodada']>=1, bool(e['ativo'])), (False, True, True))
confere('heróis na batalha', sorted(u for u in ev("__G.U.filter(function(u){return u.team==='a'}).map(function(u){return u.name})")), ['Senna','Vesh','Zarek'])
confere('índices em ordem', ev("__G.U.every(function(u,i){return u.i===i})"), True)
confere('iniciativa sem quem ficou fora', ev("[].map.call(document.querySelectorAll('#order li[data-u]'),function(l){return __G.U[+l.dataset.u].name}).filter(function(n){return n==='Pip'||n==='Ilyra'}).length"), 0)
confere('registro diz quem ficou fora', ev("[].some.call(document.querySelectorAll('#reg li'),function(l){return /Ilyra, Pip ficam fora da batalha/.test(l.textContent)})"), True)
ev('__G.rapido()')
# a batalha anda: os heróis agem sozinhos até o fim ou 3 rodadas
def pronto(t=40000):
    for _ in range(int(t/100)):
        e=ev('__G.estado()')
        if not e['busy']: return e
        espera(100)
    print('!! travou', ev('__G.estado()')); return ev('__G.estado()')
for volta in range(40):
    e=pronto(); nome=e['ativo']
    if not nome or e['rodada']>3: break
    ok=ev("__G.escolhe('Agir sozinho')") or ev("__G.escolhe('Encerrar turno')"); espera(300)
    if not ok: print('ERR sem Agir sozinho nem Encerrar turno:', nome, ev('__G.menu()')); break
e=pronto(); confere('batalha passa da 3ª rodada', e['rodada']>3 or not e['ativo'], True)
confere('ninguém de fora voltou', ev("__G.U.some(function(u){return u.fora})"), False)
