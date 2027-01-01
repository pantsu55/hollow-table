# base dos cenários da etapa 9: quem está no mapa vem do próprio jogo, com os atalhos que as partes repetiam
exec(open('/tmp/vila/c_acao_base.py').read())
N=dict((n,i) for i,n in enumerate(G("return G.U.map(function(u){return u.name})")))
def u_(n): return 'G.U[%d]'%N[n]
def hp(n): return U(n)['hp']
def ef1(n,k): return G("var e=%s.ef[%s];return !!e"%(u_(n),json.dumps(k)))
def reset(n,v=None):
    G("var g=%s;if(g.conc)G.fimConc(g,null);g.morto=false;g.estavel=false;g.hp=g.hpMax=%s;g.pvt=0;g.mortes={s:0,f:0};g.ef={};g.reacao=true;g.conc=null;g.acao=true;g.bonus=true;g.interacao=true;g.largadas={};g.luzes=[];g.disparadas=0;g.ataquesRest=0;g.magiaAcao=false;g.magiaBonus=false;g.spr.visible=true;g.mov=60;G.orderBar()"%(u_(n),v or "g.fi.pv"))
def faces(*v):
    """as próximas faces dos dados de dano e cura, na ordem"""
    ev("(function(){window.__faces=%s;if(!R5._rolar){R5._rolar=R5.rolar;R5.rolar=function(e,c){var r=R5._rolar(e,c);if(window.__faces&&__faces.length){var t=0;r.faces.forEach(function(f){if(__faces.length)f.v=__faces.shift();t+=f.v});r.total=t+R5.expr(e).mod}return r}}})()"%json.dumps(list(v)))
def semfaces(): ev('window.__faces=[]')
def opcao(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def casa(*o): ev("window.__casaR=%s"%json.dumps(list(o)))
def conj(quem,id,alvo=None,ponto=None,circ=0,opt=None):
    G("%s.circEsc=%s"%(u_(quem),"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(%s,%s,%s,%s,%s)"%(u_(quem),json.dumps(id),u_(alvo) if alvo else 'null',json.dumps(ponto) if ponto else 'null',opt or 'null')); pronto()
def slots(n='Maga'): G("%s.slots={1:4,2:9,3:4,4:2,5:1};%s.slotsMax={1:4,2:9,3:4,4:2,5:1}"%(u_(n),u_(n)))
def logtem(t): return any(t in l for l in ev('window.__LOG'))
def limpalog(): ev("window.__LOG=[]")
def fim(n):
    """termina o turno de verdade (só vale para quem está com a vez)"""
    ev("__G.escolhe('Encerrar turno')"); espera(300); pronto()
def custo(n,x,z):
    """casas de movimento até (x, z), ou None se não alcança"""
    return G("var c=G.caminhosDe(%s)['%d,%d'];return c?c.custo:null"%(u_(n),x,z))
def volta(postos):
    """todos inteiros nos postos dados; inimigos com 200 PV"""
    for n in N: G("var g=%s;if(g.conc)G.fimConc(g,null)"%u_(n))
    for n in N: reset(n,200 if G("return %s.team"%u_(n))=='b' else None)
    for n,(x,z) in postos.items(): poe(n,x,z)
    limpalog(); opcao(); casa(); semfaces(); d20()
    for n in N:
        if G("return %s.team"%u_(n))=='a': slots(n)
ev("__G.rapido()")
