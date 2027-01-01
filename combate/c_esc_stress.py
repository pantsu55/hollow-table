exec(open('/tmp/vila/c_base.py').read())
import random
random.seed(3)
ev('__G.auto(true)')
for volta in range(60):
    e=pronto(60000); nome=e['ativo']
    if not nome: print('fim de jogo'); break
    m=ev('__G.menu()')
    if not m: espera(300); continue
    # herói: ataca o inimigo visível mais perto (clique direto), às vezes tenta se esconder
    alvos=ev("""(function(){var a=__G.U.filter(function(o){return o.name===__G.estado().ativo})[0];var L=__G.U.filter(function(o){return o.team!==a.team&&!o.morto&&o.hp>0&&!o.ef.escondido});L.sort(function(p,q){return __G.R5.dist(a.x,a.z,p.x,p.z)-__G.R5.dist(a.x,a.z,q.x,q.z)});return L.map(function(o){return [o.name,o.x,o.z]})})()""")
    if 'Procurar' in m and random.random()<.5: escolhe('Procurar'); pronto()
    elif alvos:
        toca(alvos[0][1],alvos[0][2]); pronto()
        m=ev('__G.menu()')
        if alvos and any(x.startswith('Esconder (ardilosa)') and not x.endswith('(x)') for x in m): escolhe('Esconder (ardilosa)'); pronto()
    escolhe('Encerrar turno'); pronto()
novos_l=ev('window.__LOG')
print('linhas no registro:', len(novos_l))
for l in novos_l[:60]:
    print("  .", l)
for l in []:
    if any(k in l for k in ('escond','avista','esbarra','procura','desengaja','Erro','venceram','caíram')): print('  ', l)
print('estado final', ev('__G.estado()'))
