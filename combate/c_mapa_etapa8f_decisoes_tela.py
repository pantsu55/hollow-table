# Decisões de 26/12: tela (foto.py) do aviso de Percepção dos espinhos camuflados
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Guerreiro':2,'Goblin A':3,'Goblin B':4,'Goblin arqueiro':5,'Zumbi':6}
TAM=ev("window.innerWidth")
def conj(quem,id,alvo=None,ponto=None,circ=0):
    G("G.U[%d].circEsc=%s"%(N[quem],"{id:%s,c:%d}"%(json.dumps(id),circ) if circ else "null"))
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null'))
def ordem(*o): ev("window.__opcaoR=%s"%json.dumps(list(o)))
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
poe('Goblin A',8,0); G("G.U[3].ef.cego={}"); vez('Maga'); conj('Maga','crescer-espinhos',None,[8,5]); G("delete G.U[3].ef.cego")
vez('Goblin A'); G("G.U[3].mov=12;G.U.forEach(function(o){o.reacao=false})"); d20(20)
ev("(function(){var G=__G.forca(function(g){return g});window.__p=G.andar(G.U[3],G.caminhosDe(G.U[3])['8,2'])})()"); espera(120); foto('dec_espinhos'); espera(2500)
print('fotos feitas',TAM)
