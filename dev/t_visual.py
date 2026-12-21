# Cenário do redesenho: exercita o que mudou de comportamento (com o banco falso). Uso: python3 dev/t_visual.py .
import sys, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = os.path.join(AQUI, 'fotos'); os.makedirs(OUT, exist_ok=True)
sys.argv = ['x', RAIZ, OUT, 'nada']
exec(open(AQUI + '/telas.py').read().split('with servidor(RAIZ)')[0])
falhas = []
def ve(nome, ok):
    print(('ok     ' if ok else 'FALHOU ') + nome)
    if not ok: falhas.append(nome)
with servidor(RAIZ) as base, sync_playwright() as pw:
    b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    c, p = nova(b, 1180, 820); p.goto(base + 'index.html'); p.wait_for_timeout(1800)
    J = lambda s: p.evaluate(s)
    lig = lambda: J("document.querySelectorAll('.console [data-action=amb][aria-pressed=true]').length")
    J("document.querySelectorAll('.console [data-action=amb]')[0].click()"); J("document.querySelectorAll('.console [data-action=amb]')[1].click()"); ve('dois ambientes ligados', lig() == 2)
    clica(p, '[data-action=stop]'); ve('parar sons', lig() == 0); clica(p, '[data-action=unstop]'); ve('trazer de volta', lig() == 2)
    clica(p, '[data-action=tab][data-id=adv]'); ve('notas continuam à vista com os adversários abertos', J("document.querySelector('.notas').getBoundingClientRect().width>300 && !!document.querySelector('.adv')"))
    ve('nenhum efeito com texto cortado', J("(()=>{document.querySelector('[data-action=tab][data-id=som]').click();return [...document.querySelectorAll('.pad .n')].every(e=>e.scrollWidth<=e.clientWidth+1)})()"))
    clica(p, '[data-action=goPrep], [data-mode=prep]'); p.wait_for_timeout(300)
    for k in ['notas', 'sons', 'imagens', 'adv', 'contagem']:
        clica(p, f'.sec-a[data-id=sec-{k}]'); ve('aba de Preparar: ' + k, J(f"!!document.getElementById('sec-{k}')"))
    clica(p, '.sec-a[data-id=sec-notas]')
    t = p.locator('[id="f-notes.1.text"]'); t.click(); t.evaluate("e=>{e.value='uma linha';e.dispatchEvent(new Event('input',{bubbles:true}));e.setSelectionRange(0,3)}")
    p.locator('[data-action=noteFmt][data-i="1"][data-id=b]').click(); ve('negrito', t.input_value() == '**uma** linha')
    p.locator('[data-action=noteFmt][data-i="1"][data-id=l]').click(); ve('lista', t.input_value() == '- **uma** linha')
    p.locator('[data-action=noteCueOpen][data-i="1"]').click(); p.locator('.cue-pick .cue-pill').first.click(); ve('som no texto', '[[' in t.input_value())
    p.wait_for_timeout(2500); clica(p, '[data-mode=mesa]'); ve('texto aparece em Narrar', J("document.querySelector('.notas').textContent.includes('uma linha')"))
    for pal in ['pergaminho', 'sangue', 'gelo']:
        J(f"document.documentElement.setAttribute('data-palette','{pal}')"); p.wait_for_timeout(200); p.screenshot(path=f'{OUT}/pal_{pal}.png')
    ve('sem rolagem de lado no Mestre', J("document.documentElement.scrollWidth<=innerWidth")); c.close()
    c, p = nova(b, 390, 844); p.goto(base + 'jogar.html'); p.wait_for_timeout(900)
    abre = lambda n: (p.evaluate("n=>[...document.querySelectorAll('[data-camp]')].find(x=>x.textContent.includes(n)).click()", n), p.wait_for_timeout(300), clica(p, '[data-tab=ficha]'), p.wait_for_timeout(900))
    abre('Cripta'); vida = lambda: p.evaluate("document.querySelector('.vida-n').textContent")
    p.fill('#hpq', '6'); clica(p, '[data-hpa=dmg]'); ve('dano tira primeiro dos temporários (19+4, dano 6 = 17)', vida().startswith('17de 28') and 'temp' not in vida())
    p.fill('#hpq', '50'); clica(p, '[data-hpa=heal]'); ve('cura para no máximo', vida().startswith('28de 28'))
    p.fill('#hpq', '99'); clica(p, '[data-hpa=dmg]'); ve('em 0 PV aparecem os testes contra a morte', p.evaluate("!!document.querySelector('[data-pip=\"death.okT\"]')"))
    p.wait_for_timeout(1500); ve('gravou na nuvem', p.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('falso-db-v4'));return d.pdocs.find(x=>x.data.dnd5e).data.dnd5e.hp.cur===0})()"))
    for k in ['mod:des', 'sv:des', 'sk:percepcao', 'atk:0', 'atks.0.dmg', 'ini', 'spa']:
        n = p.evaluate("JSON.parse(localStorage.getItem('falso-db-v4')).rolls.length"); clica(p, f'[data-ck="{k}"]'); p.wait_for_timeout(250)
        ve('rola ' + k, p.evaluate("JSON.parse(localStorage.getItem('falso-db-v4')).rolls.length") == n + 1)
    r = p.evaluate("JSON.parse(localStorage.getItem('falso-db-v4')).rolls.map(x=>x.expr)"); ve('bônus certos: ' + str(r[-7:]), [x.lstrip('1') for x in r[-7:]] == ['d20+3','d20+5','d20+6','d20+7','d8+3','d20+3','d20+4'])
    clica(p, '[data-shed="1"]'); ve('editar ficha', p.evaluate("!!document.querySelector('[data-k=\"@name\"]')")); clica(p, '[data-shed="0"]'); ve('voltar ao jogo', p.evaluate("!!document.querySelector('.fj')"))
    for t in ['ficha', 'mochila', 'memoria', 'jogo', 'notas', 'dados']:
        clica(p, f'[data-tab={t}]'); p.wait_for_timeout(350); ve('sem rolagem de lado: ' + t, p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    clica(p, '[data-a=lobby]'); p.wait_for_timeout(300); abre('Sinos'); clica(p, '[data-ck="dh:agi"]'); p.wait_for_timeout(300); ve('Dualidade pela ficha', 'dualidade' in p.evaluate("JSON.parse(localStorage.getItem('falso-db-v4')).rolls.slice(-1)[0].expr"))
    c.close(); b.close()
ve('sem erros de JS ' + str(erros[:3]), not erros)
print('cenário ok' if not falhas else 'cenário FALHOU'); sys.exit(1 if falhas else 0)
