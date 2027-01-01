# Uma batalha automática por subclasse das classes em CLASSES (padrão: Guerreiro e Bárbaro), nos níveis 1, 3 e 5, usando os recursos do menu.
# Fora da bateria diária (demora): python3 teste.py teste.html ui/x.png c_etapa10_batalhas.py
exec(open('/tmp/vila/c_acao_base.py').read())
import random,os
random.seed(10)
SEMPRE={'Encerrar turno','Virar','Saltar','Esconder','Desengajar','Esquivar','Disparada','Empurrar','Derrubar'}
CLASSES=os.environ.get('CLASSES','guerreiro,barbaro').split(',')
subs=ev("(function(){var L=[];CRIADOR5.D.classes.forEach(function(c){if(%s.indexOf(c.k)>=0)c.subs.forEach(function(s){L.push([c.k,s.k])})});return L})()"%json.dumps(CLASSES))
niveis=[int(x) for x in os.environ.get('NIVEIS','1,3,5').split(',')]
ruins=[];usados={}
def menu(): return ev('__G.menu()') or []
def alvo_do_modo():
    return ev("(function(){var m=__G.modo&&__G.modo();if(!m)return null;var a=m.alvos&&m.alvos[0];return a?[a.x,a.z]:[-1,-1]})()")
for nivel in niveis:
    lista=subs if nivel>1 else [[c,None] for c in CLASSES]
    for g in range(0,len(lista),5):
        grupo=lista[g:g+5]
        pg.reload(); espera(2500); ev('__G.rapido()'); ev('__G.auto(true)'); ev("__G.reacoes('sempre')")
        ev("window.__LOG=[];new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.tagName==='LI')__LOG.push(n.textContent)})})}).observe(document.querySelector('#reg'),{childList:true})")
        nomes=[]
        for i,(cls,sub) in enumerate(grupo):
            nome=(sub or cls)[:10]; nomes.append(nome)
            cfg={'nome':nome,'cls':cls,'sub':sub,'race':random.choice(['humano','anao','meioorc','elfo']),'lvl':nivel}
            pronto(60000); ok=ev("__G.forca(function(G){return G.trocaUnidade(G.U[%d],%s)})"%(i,json.dumps(cfg)))
            if not ok: ruins.append(('não entrou',nome,nivel))
        for volta in range(45):
            e=pronto(60000); nome=e['ativo']
            if not nome: break
            if e['busy']: ruins.append(('travou',nome,nivel,menu())); break
            if nome not in nomes:
                if menu(): escolhe('Encerrar turno'); pronto()
                else: espera(300)
                continue
            # até três recursos do menu, escolhidos ao acaso
            for k in range(3):
                m=[x for x in menu() if not x.endswith(' (x)') and x.split(' (')[0] not in SEMPRE and not x.startswith('Pegar') and x!='Agarrar']
                if not m: break
                x=random.choice(m)
                ev('__G.escolhe(%s)'%json.dumps(x)); espera(120)
                usados[x]=usados.get(x,0)+1
                a=alvo_do_modo()
                if a and a[0]>=0: toca(a[0],a[1])
                pronto()
                if alvo_do_modo(): raiz()
            # ataca o inimigo mais perto
            al=ev("""(function(){var a=__G.U.filter(function(o){return o.name===__G.estado().ativo})[0];if(!a)return [];var L=__G.U.filter(function(o){return o.team!==a.team&&!o.morto&&o.hp>0&&!o.ef.escondido});L.sort(function(p,q){return __G.R5.dist(a.x,a.z,p.x,p.z)-__G.R5.dist(a.x,a.z,q.x,q.z)});return L.map(function(o){return [o.x,o.z]})})()""")
            if al and pronto()['ativo'] in nomes: toca(al[0][0],al[0][1]); pronto()
            if pronto()['ativo'] in nomes: escolhe('Encerrar turno'); pronto()
        L=ev('window.__LOG')
        for l in L:
            if 'undefined' in l or 'NaN' in l or '[object' in l: ruins.append(('registro',l,nivel))
        print('nível',nivel,nomes,': linhas no registro',len(L),flush=True)
        ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
print('recursos usados:',len(usados),sorted(usados))
confere('batalhas sem problema', ruins, [])
