# Duas batalhas automáticas com grupos sorteados (semente fixa): níveis 3 e 5
exec(open('/tmp/vila/c_base.py').read())
import random
random.seed(20261210)
ev('__G.auto(true)')
NOMES=['Ana','Beto','Caio','Duda','Eva']
for nivel in (3,5):
    pronto(60000)
    cls=ev("CRIADOR5.D.classes.map(function(c){return [c.k,c.subs.map(function(s){return s.k})]})"); rac=ev("CRIADOR5.D.races.map(function(r){return [r.k,r.subs.map(function(s){return s.k})]})")
    for i in range(5):
        c=random.choice(cls); r=random.choice(rac)
        cfg={'nome':NOMES[i],'cls':c[0],'sub':random.choice(c[1]),'race':r[0],'sr':random.choice(r[1]) if r[1] else '','lvl':nivel}
        pronto(60000)
        print('  ', NOMES[i], ev("__G.forca(function(G){return G.trocaUnidade(G.U[%d],%s)&&G.U[%d].cls})"%(i,json.dumps(cfg),i)))
    for volta in range(40):
        e=pronto(60000); nome=e['ativo']
        if not nome: print('   fim de jogo na rodada', e['rodada']); break
        m=ev('__G.menu()')
        if not m: espera(300); continue
        # conjura uma magia de alvo simples quando dá; senão ataca o mais perto
        alvos=ev("""(function(){var a=__G.U.filter(function(o){return o.name===__G.estado().ativo})[0];var L=__G.U.filter(function(o){return o.team!==a.team&&!o.morto&&o.hp>0&&!o.ef.escondido});L.sort(function(p,q){return __G.R5.dist(a.x,a.z,p.x,p.z)-__G.R5.dist(a.x,a.z,q.x,q.z)});return L.map(function(o){return [o.name,o.x,o.z]})})()""")
        mag=[x for x in ('Mísseis Mágicos','Raio Guia','Raio de Fogo','Chama Sagrada','Raio Ardente') if x in m]
        if mag and alvos:
            ev("__G.escolhe(%s)"%json.dumps(mag[0])); espera(80); toca(alvos[0][1],alvos[0][2]); pronto(); raiz()
        elif alvos: toca(alvos[0][1],alvos[0][2]); pronto()
        escolhe('Encerrar turno'); pronto()
    L=ev('window.__LOG'); er=[l for l in L if 'Erro' in l or 'undefined' in l or 'NaN' in l]
    for l in er: print('ERR', l)
    print('   nível',nivel,': linhas no registro',len(L))
    ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
    pg.reload(); espera(2500); ev('__G.rapido()'); ev('__G.auto(true)')
    ev("window.__LOG=[];new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.tagName==='LI')__LOG.push(n.textContent)})})}).observe(document.querySelector('#reg'),{childList:true})")
