# Feras e criaturas (etapa 5): fichas do SRD entram no combate e agem; regras dos blocos de estatísticas.
exec(open('/tmp/vila/c_acao_base.py').read())
semMagiaRaca()   # a Repreensão Infernal do Zarek gastava um d20 da fila e feria quem não devia
so('Zarek','Vesh','Ilyra','Senna','Pip','Goblin')
vez('Zarek'); poe('Zarek',5,7); poe('Goblin',2,2)
C=G("var r={};Object.keys(G.R5.CRIATURAS||{}).forEach(function(k){r[k]=!G.R5.CRIATURAS[k].faltam});return r") if False else ev("(function(){var r={};Object.keys(R5.CRIATURAS).forEach(function(k){r[k]=!R5.CRIATURAS[k].faltam});return r})()")
print('   prontas', sum(C.values()), 'de', len(C))
# 1) toda criatura pronta entra no mapa, com marcador e na iniciativa, e age sozinha sem erro
ev('__G.auto(true)')
casas=[(x,z) for z in range(14) for x in range(14)]
livres=ev("(function(){var L=[];for(var x=0;x<14;x++)for(var z=0;z<14;z++){var t=__G.forca(function(G){return G.M[x][z]});if(t.walk&&!t.tree&&!t.barrel&&!__G.forca(function(G){return G.occ(x,z)}))L.push([x,z])}return L})()")
ok=0; erros=[]
for k,pronta in C.items():
    if not pronta:
        confere('não pronta fica de fora: '+k, ev("__G.poeCriatura(%s,%d,%d)"%(json.dumps(k),livres[0][0],livres[0][1])), None); continue
    aquatica=ev("(function(){var f=R5.CRIATURAS[%s];return !f.desloc&&!f.voo})()"%json.dumps(k))
    if aquatica:
        x,z=ev("(function(){for(var x=0;x<14;x++)for(var z=0;z<14;z++){var t=__G.forca(function(G){return G.M[x][z]});if(t.water&&!__G.forca(function(G){return G.occ(x,z)}))return [x,z]}})()")
    else: x,z=livres.pop(0)
    nome=ev("__G.poeCriatura(%s,%d,%d,'b')"%(json.dumps(k),x,z))
    if not nome: erros.append(k); continue
    r=ev("(async function(){var G=__G.forca(function(g){return g}),u=G.U.filter(function(o){return o.name===%s})[0];G.U[0].hp=G.U[0].hpMax=999;u.mov=G.casas(u);u.acao=true;u.bonus=true;u.ataquesRest=0;var p=[u.x,u.z];await G.iaTurno(u);return [u.ini!=null, u.x!==p[0]||u.z!==p[1]||!u.acao]})()"%json.dumps(nome))
    if r[0]: ok+=1
    else: erros.append(k)
    G("var u=G.U.filter(function(o){return o.name===%s})[0];u.hp=0;u.morto=true;u.spr.visible=false;u.sh.visible=false"%json.dumps(nome))
    if not aquatica: livres.append((x,z))
confere('todas as prontas entram e agem', (ok, erros), (sum(C.values()), []))
novos()
