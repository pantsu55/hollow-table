# Etapa 11 (3ª parte): os caminhos de ladino
exec(open('/tmp/vila/c_etapa9_base.py').read())
P={'Assassina':(2,1),'Inquisidor':(2,3),'Mentora':(2,5),'Batedor':(2,7),'Espada':(8,1),'Fantasma':(8,3),'Lâmina':(8,5),'Trapaceiro':(8,7),'Goblin A':(3,1),'Goblin B':(3,3),'Goblin C':(3,7),'Goblin D':(9,1),'Goblin E':(9,3),'Goblin F':(11,5)}
confere('elenco', sorted(N), sorted(P))
def zera(q):
    volta(P); G("G.U.forEach(function(u){Object.assign(u.rec,u.fi.recursos);u.furtivoUsado=false;u.acaoLamina=null;u.semOAde=null})"); vez(q)
def ataca(q,t,d=15):
    d20(d,d); Ga("await G.atacar(%s,%s,%s.fi.armas[0])"%(u_(q),u_(t),u_(q))); pronto(); d20()
ev("__G.reacoes('sempre')")

zera('Assassina'); G("%s.turnoNum=0"%u_('Goblin A')); limpalog(); ataca('Assassina','Goblin A'); confere('vantagem contra quem não agiu', logtem('Assassinar'), True)
zera('Inquisidor'); d20(20,2); Ga("await G.perspicaz(%s,%s)"%(u_('Inquisidor'),u_('Goblin B'))); pronto(); d20(); confere('Luta Perspicaz vence', ef1('Inquisidor','perspicaz'), True)
limpalog(); ataca('Inquisidor','Goblin B'); confere('Furtivo sem vantagem nem aliado', logtem('Ataque Furtivo'), True)
zera('Mentora'); G("G.menu()"); escolhe('Ajudar (Mestre da Tática)'); tocaU('Goblin C'); pronto(); confere('Ajudar a distância como ação bônus', [ef1('Goblin C','distraido'), U('Mentora')['bonus'], U('Mentora')['acao']], [True,False,True])
zera('Batedor'); casa('1,7'); Ga("await G.fimDeTurno(%s)"%u_('Goblin C')); pronto(); confere('Escaramuçador se afasta sem provocar', [U('Batedor')['x'], logtem('oportunidade')], [1,False])
zera('Espada'); limpalog(); ataca('Espada','Goblin D'); confere('Furtivo no um contra um', logtem('Ataque Furtivo'), True)
confere('Audácia: Carisma na iniciativa', G("return %s.fi.ini>=%s.fi.atr.des/2-5"%(u_('Espada'),u_('Espada'))), True)
G("%s.mov=6"%u_('Espada')); limpalog(); Ga("await G.andar(%s,G.caminhosDe(%s)['6,1'])"%(u_('Espada'),u_('Espada'))); pronto(); confere('quem ele atacou não faz ataque de oportunidade', logtem('oportunidade'), False)
zera('Fantasma'); poe('Espada',9,4); limpalog(); opcao(0); ataca('Fantasma','Goblin E'); confere('Lamentos: outro sofre necrótico e gasta um uso', [logtem('Lamentos'), G("return %s.rec.lamento"%u_('Fantasma'))], [True,2])
zera('Lâmina'); poe('Goblin F',9,5); G("G.consomeAtaque(%s,%s.fi.armas[0])"%(u_('Lâmina'),u_('Lâmina'))); G("G.menu()"); it=item('Segunda lâmina (bônus)'); confere('segunda lâmina depois de atacar', bool(it and it[0]), True)
h=hp('Goblin F'); d20(15); escolhe('Segunda lâmina (bônus)'); tocaU('Goblin F'); pronto(); d20(); confere('a segunda causa dano e gasta a bônus', [h-hp('Goblin F')>0, U('Lâmina')['bonus']], [True,False])
confere('Trapaceiro conjura magias de mago', G("return [!!%s.fi.conjurador,(%s.fi.magias||[]).length>=3]"%(u_('Trapaceiro'),u_('Trapaceiro'))), [True,True])
