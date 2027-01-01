# Mapa de teste da etapa 9 (3ª parte): Fome de Hadar e Névoa Fétida
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Maga':(0,5),'Guerreiro':(8,5),'Goblin A':(9,5),'Goblin B':(12,9)}
confere('elenco', list(N), ['Maga','Guerreiro','Goblin A','Goblin B'])
confere('as magias da etapa estão na ficha da Maga', G("return %s.fi.magias"%u_('Maga')), ['fome-hadar','nevoa-fetida'])

# ---------------- Fome de Hadar ----------------
# esfera de 6 m de raio, 1 minuto de concentração; "creatures fully within the area are blinded" (a escuridão), sem dano ao conjurar
volta(P); vez('Maga'); s3=G("return %s.slots[3]"%u_('Maga')); conj('Maga','fome-hadar',None,[8,5]); z=hp('Guerreiro')
confere('concentração, espaço de 3º círculo e escuridão até 6 m do ponto', G("return [%s.conc.efeito,%s.slots[3],G.magico().some(function(a){return a.hadar&&a.x===8&&a.z===9}),G.magico().some(function(a){return a.hadar&&a.x===13&&a.z===5})]"%(u_('Maga'),u_('Maga'))), ['treva',s3-1,True,False])
confere('ninguém sofre dano na hora', (hp('Guerreiro'),hp('Goblin A')), (z,200))
confere('quem está dentro não vê quem está ao lado', G("return G.ve(%s,%s)"%(u_('Guerreiro'),u_('Goblin A'))), False)
# "Any creature that starts its turn in the area takes 2d6 cold damage": sem salvaguarda
d20(20); faces(3,4); vez('Guerreiro')
confere('começa o turno dentro: 2d6 de frio (7), mesmo com 20 no d20', hp('Guerreiro'), z-7)
# "the area is difficult terrain": cada casa custa o dobro
confere('terreno difícil: a casa ao lado, dentro, custa 2; fora da área, 1', (custo('Guerreiro',8,4),G("var u=%s,v=u.z,w=u.x;u.x=u.px=1;u.z=u.pz=1;var c=G.caminhosDe(u)['1,2'].custo;u.x=u.px=w;u.z=u.pz=v;return c"%u_('Guerreiro'))), (2,1))
# "Any creature that ends its turn in the area must succeed on a Dexterity saving throw or take 2d6 acid damage"
d20(1); faces(2,3); fim('Guerreiro')
confere('termina o turno dentro e falha em Destreza: 2d6 de ácido (5)', hp('Guerreiro'), z-12)
faces(3,4); vez('Guerreiro'); d20(20); faces(6,6); limpalog(); fim('Guerreiro')
confere('passou em Destreza: nenhum ácido', (hp('Guerreiro'),logtem('escapa dos tentáculos')), (z-19,True))
# só no começo e no fim do turno: entrar não fere
poe('Goblin B',12,9); h=hp('Goblin B'); faces(6,6); vez('Goblin B'); Ga("await G.andar(%s,G.caminhosDe(%s)['11,7'])"%(u_('Goblin B'),u_('Goblin B'))); pronto()
confere('entrar na área, no meio do turno, não fere', (G("return [%s.x,%s.z]"%(u_('Goblin B'),u_('Goblin B'))),hp('Goblin B')), ([11,7],h))
poe('Guerreiro',8,0); h=hp('Guerreiro'); faces(6,6); vez('Guerreiro'); faces(6,6); fim('Guerreiro')
confere('fora da esfera: nada no começo nem no fim do turno', hp('Guerreiro'), h)
G("G.fimConc(%s,'t')"%u_('Maga')); h=hp('Goblin A'); faces(6,6); vez('Goblin A')
confere('acabando a concentração, a escuridão, o dano e o terreno difícil somem', (hp('Goblin A'),G("return G.magico().filter(function(a){return a.hadar}).length"),custo('Goblin A',9,4)), (h,0,1))

# ---------------- Névoa Fétida ----------------
volta(P); vez('Maga'); conj('Maga','nevoa-fetida',None,[8,5])
confere('concentração, espaço e névoa densa', G("return [%s.conc.efeito,%s.slots[3],G.ve(%s,%s)]"%(u_('Maga'),u_('Maga'),u_('Guerreiro'),u_('Goblin A'))), ['nevoa',s3-1,False])
confere('ninguém perde a ação na hora', U('Guerreiro')['acao'], True)
# "at the start of its turn must make a Constitution saving throw. On a failed save, the creature spends its action that turn retching and reeling"
d20(1); vez('Guerreiro')
confere('Constituição falhou: gasta a ação, mas ainda tem o movimento e a ação bônus', (U('Guerreiro')['acao'],U('Guerreiro')['bonus'],U('Guerreiro')['mov']>0), (False,True,True))
d20(20); vez('Goblin A')
confere('Constituição passou: age normalmente', U('Goblin A')['acao'], True)
# "Creatures that don't need to breathe or are immune to poison automatically succeed"
def outraRodada(): G("G.proxRodada()")   # a nuvem só conta uma vez por turno: a mesma criatura precisa de outra rodada
outraRodada(); G("%s.fi.imune=(%s.fi.imune||[]).concat(['veneno'])"%(u_('Goblin A'),u_('Goblin A'))); d20(1); vez('Goblin A')
confere('imune a veneno: passa sem rolar', U('Goblin A')['acao'], True)
outraRodada(); G("%s.fi.imune=[];%s.fi.mortoVivo=true"%(u_('Goblin A'),u_('Goblin A'))); d20(1); vez('Goblin A')
confere('morto-vivo não respira: passa sem rolar', U('Goblin A')['acao'], True)
outraRodada(); G("%s.fi.mortoVivo=false"%u_('Goblin A')); d20(1); vez('Goblin A')
confere('de volta a um goblin vivo, o 1 falha', U('Goblin A')['acao'], False)
d20(1); vez('Goblin B')
confere('fora da nuvem: age normalmente', U('Goblin B')['acao'], True)
# o vento forte dispersa a nuvem: as casas limpas não enjoam mais
n=G("return G.magico().filter(function(a){return a.fetida}).length")
Ga("await G.conjurar(%s,'lufada-vento',null,[1,5],null)"%u_('Maga')); pronto()
confere('Lufada de Vento limpa as casas por onde passa (e troca a concentração, então a nuvem acaba)', G("return G.magico().filter(function(a){return a.fetida}).length"), 0)
volta(P); vez('Maga'); conj('Maga','nevoa-fetida',None,[8,5]); G("%s.slots={2:2};%s.fi.conjurador={atr:'int',cd:12,ataque:4}"%(u_('Goblin B'),u_('Goblin B'))); poe('Goblin B',13,5)
Ga("await G.conjurar(%s,'lufada-vento',null,[12,5],null)"%u_('Goblin B')); pronto()
m=G("return G.magico().filter(function(a){return a.fetida}).length")
confere('vento de outra pessoa: só as casas da linha ficam limpas', (0<m<n,G("return G.magico().some(function(a){return a.fetida&&a.x===9&&a.z===5})"),G("return G.magico().some(function(a){return a.fetida&&a.x===8&&a.z===8})")), (True,False,True))
G("G.fimConc(%s,'t');G.fimConc(%s,'t')"%(u_('Goblin B'),u_('Maga'))); d20(1); vez('Guerreiro')
confere('acabando a concentração, a nuvem some', (U('Guerreiro')['acao'],G("return G.magico().filter(function(a){return a.fetida}).length")), (True,0))
print('FIM')
