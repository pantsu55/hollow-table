# Revisão de 02/01/2027 (etapa 17b, 2ª parte): quem entra na água sem andar (empurrado, teleportado) molha na hora; quem levita só está nela quando está mesmo dentro; o texto do Dissipar Magia concorda com a fera; a exaustão não pega no esqueleto
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(2,5),'Guerreiro':(3,7),'Goblin A':(14,10),'Goblin B':(14,9),'Goblin C':(13,11)}
M,A,B=u_('Maga'),u_('Goblin A'),u_('Goblin B')
mol=lambda n='Goblin A': ef1(n,'molhado')
def muralha(): volta(P); vez('Maga'); G("%s.giroArea=0"%M); conj('Maga','muralha-agua',None,[9,5])
def levita(n,alt): G("%s.ef.levita={alt:%d,fonte:null}"%(u_(n),alt))   # alt em níveis de 75 cm
def fimT(n='Goblin A'): Ga("await G.fimDeTurno(%s)"%u_(n)); pronto()
# a Muralha de Água molha quem está nela (decisão do Gabriel, 01/01/2027), e ela tem "10 feet high": a 6 m de altura, ninguém está nela
muralha(); poe('Goblin A',9,5); levita('Goblin A',8); G("delete %s.ef.molhado"%A); fimT(); confere('levitando a 6 m, por cima da muralha, não molha', mol(), False)
levita('Goblin A',2); fimT(); confere('a 1,5 m, dentro dela, molha', mol(), True)
# dano elétrico passa para quem está na mesma água a até 3 m (decisão de 15/12/2026): vale para quem levita dentro da muralha, dos dois lados
muralha(); poe('Goblin A',9,5); poe('Goblin B',10,5); levita('Goblin A',2); h=hp('Goblin B'); d20(1); Ga("await G.dano(%s,20,'elétrico',%s)"%(A,M)); pronto(); confere('quem levita dentro da muralha conduz para o vizinho', hp('Goblin B')<h, True)
h=hp('Goblin A'); d20(1); Ga("await G.dano(%s,20,'elétrico',%s)"%(B,M)); pronto(); confere('e recebe do vizinho', hp('Goblin A')<h, True)
levita('Goblin A',8); h=hp('Goblin A'); d20(1); Ga("await G.dano(%s,20,'elétrico',%s)"%(B,M)); pronto(); confere('por cima dela, não recebe', h-hp('Goblin A'), 0)
# o lago: só molha e conduz quem está na superfície dele
volta(P); poe('Goblin A',6,1); levita('Goblin A',8); G("delete %s.ef.molhado"%A); fimT(); confere('levitando a 6 m sobre o lago, não molha', mol(), False)
levita('Goblin A',0); fimT(); confere('no lago, molha', mol(), True)
# empurrado ou teleportado para a água: molha na hora, como quem entra andando
volta(P); poe('Goblin A',6,3); G("delete %s.ef.molhado"%A); Ga("await G.moveForcado(%s,6,2)"%A); pronto(); confere('empurrado para o lago, molha na hora', (U('Goblin A')['z'],mol()), (2,True))
muralha(); poe('Goblin A',9,6); Ga("await G.moveForcado(%s,9,5)"%A); pronto(); confere('empurrado para a muralha, molha na hora', (U('Goblin A')['z'],mol()), (5,True))
muralha(); poe('Goblin A',9,7); Ga("await G.surgeEm(%s,9,5,'nevoa','#ffffff')"%A); pronto(); confere('teleportado para a muralha, molha na hora', (U('Goblin A')['z'],mol()), (5,True))
volta(P); poe('Goblin A',8,6); Ga("await G.moveForcado(%s,8,5)"%A); pronto(); confere('sem água na casa, não molha', mol(), False)
# o texto do registro concorda com a fera
def conjura(k): volta(P); vez('Maga'); opcao(1,k,'perto'); casa(); d20(10); conj('Maga','conjurar-animais',None,[6,6]); d20()
for k,t in (('cr_lion','some: a magia que o trouxe foi dissipada'),('cr_giant_spider','some: a magia que a trouxe foi dissipada')):
    conjura(k); limpalog(); G("var f=%s.conc.grupo[0];G.magiasNaCriatura(f).filter(function(m){return m.nome==='Conjurar Animais'})[0].tira()"%M); confere('registro do Dissipar Magia: '+k, logtem(t), True)
# esqueleto, no Livro dos Monstros: "Damage Immunities poison; Condition Immunities exhaustion, poisoned"
n=G("return G.U.length"); ev("__G.poeCriatura('cr_skeleton',7,7,'b')"); E_='G.U[%d]'%n
h=G("return %s.hp"%E_); Ga("await G.dano(%s,9,'veneno',null)"%E_); pronto(); confere('esqueleto: dano de veneno não faz nada', h-G("return %s.hp"%E_), 0)
G("return !!G.poeEf(%s,'exaustao',{nv:1})"%E_); confere('nem ganha exaustão', G("return !!%s.ef.exaustao"%E_), False)
print('erros:', errs)
