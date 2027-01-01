# Durações, gatilhos de turno, salvaguarda no fim do turno, PV temporários, tipos de dano, concentração que acaba
exec(open('/tmp/vila/c_cond_base.py').read())
def passa(): escolhe('Encerrar turno'); espera(200); pronto()
def voltas(n,ate='Zarek'):
    for _ in range(n):
        for _ in range(12):
            passa(); 
            if ev('__G.estado().ativo')==ate: break
G("G.U[3].morto=false;G.U[3].hp=44")
# duração de 2 começos de turno de Zarek
G("G.poeEf(G.U[5],'cego',{dur:{n:2,u:G.U[0]}})"); voltas(1); confere('1 rodada: ainda cego', 'cego' in U('Goblin')['ef'], True); voltas(1); confere('2 rodadas: passou', 'cego' in U('Goblin')['ef'], False)
# até o fim do próximo turno de quem causou: o fim do turno atual não conta
G("G.poeEf(G.U[5],'surdo',{dur:{n:1,u:G.U[0],quando:'fim'}})"); passa(); confere('fim deste turno não conta', 'surdo' in U('Goblin')['ef'], True)
for _ in range(12):
    if ev('__G.estado().ativo')=='Zarek': break
    passa()
passa(); confere('fim do próximo turno tira', 'surdo' in U('Goblin')['ef'], False)
# a duração corre mesmo se quem causou cai morto
vez('Zarek'); G("G.poeEf(G.U[5],'cego',{dur:{n:1,u:G.U[3]}});G.U[3].morto=true;G.U[3].hp=0"); voltas(1); confere('causador morto: passa igual', 'cego' in U('Goblin')['ef'], False); G("G.U[3].morto=false;G.U[3].hp=44;G.tiraEf(G.U[3],'caido')")
# dano e cura a cada turno
G("G.U[5].hp=60;G.poeEf(G.U[5],'acido',{gat:{quando:'inicio',dano:'4',tipo:'ácido',nome:'Ácido'},dur:{n:1,u:G.U[5],quando:'fim'}})"); voltas(1); confere('dano no começo do turno', U('Goblin')['hp'], 56)
confere('acabou', 'acido' in U('Goblin')['ef'], False)
vez('Zarek'); G("G.U[0].hp=20;G.poeEf(G.U[0],'regen',{gat:{quando:'inicio',cura:'5',nome:'Regeneração'}})"); voltas(1); confere('cura no começo do turno', U('Zarek')['hp'], 25); G("G.tiraEf(G.U[0],'regen')")
# salvaguarda no fim do turno: CD 1 sempre passa, e a concentração de quem causou acaba junto
G("G.iniciaConc(G.U[3],'marca','paralisado',[G.U[5]]);G.poeEf(G.U[5],'paralisado',{fonte:G.U[3],conc:true,salva:{atr:'sab',cd:-20,quando:'fim',nome:'teste'}})"); confere('paralisado', 'paralisado' in U('Goblin')['ef'], True); voltas(1)
confere('livrou no fim do turno', ('paralisado' in U('Goblin')['ef'], U('Senna')['conc']), (False,None))
# concentração com prazo
G("G.iniciaConc(G.U[0],'bencao','bencao',[G.U[0]]);G.U[0].ef.bencao={};G.U[0].conc.rodadas=2"); voltas(1); confere('Bênção segue', U('Zarek')['conc'], 'bencao'); voltas(1); confere('Bênção acabou', (U('Zarek')['conc'],'bencao' in U('Zarek')['ef']), (None,False))
# PV temporários: gastam primeiro, não somam
G("G.U[0].hp=40;G.poePVT(G.U[0],8);G.poePVT(G.U[0],5)"); confere('ficam os maiores', G("return G.U[0].pvt"), 8)
confere('aparecem no card', '+8' in ev("document.querySelector('#upanel .pv').textContent"), True)
Ga("await G.dano(G.U[0],10,'cortante',null)"); confere('gastam primeiro', (U('Zarek')['hp'],G("return G.U[0].pvt")), (38,0))
# resistência por tipo num golpe de dois tipos (Zarek resiste a fogo): 10 cortante + 10 fogo = 15
Ga("await G.dano(G.U[0],20,'cortante',null,{partes:[{q:10,tipo:'cortante'},{q:10,tipo:'fogo'}]})"); confere('dois tipos', U('Zarek')['hp'], 23)
G("G.U[5].fi=Object.assign({},G.U[5].fi,{vuln:['frio']});G.U[5].hp=60"); Ga("await G.dano(G.U[5],10,'frio',null)"); confere('vulnerável', U('Goblin')['hp'], 40)
# vantagem e desvantagem se anulam, sejam quantas forem
G("G.tiraEf(G.U[5],'paralisado');G.poeEf(G.U[0],'envenenado',{});G.poeEf(G.U[0],'cego',{});G.poeEf(G.U[5],'impedido',{})"); confere('anula', vant(0,5), 0)
# cair a 0 deixa caído; curado volta caído
G("G.U[0].ef={};G.U[0].hp=5"); Ga("await G.dano(G.U[0],6,'cortante',null)"); G("G.cura(G.U[0],9)"); confere('volta caído', (U('Zarek')['hp'],'caido' in U('Zarek')['ef']), (9,True))
