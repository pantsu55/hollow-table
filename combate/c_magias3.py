# Etapa 7 (2ª parte): Causar Medo, Riso Histérico de Tasha, Enfeitiçar Pessoa, Heroísmo e Faca de Gelo
exec(open('/tmp/vila/c_acao_base.py').read())
def da(quem,*ids): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=u.fi.magias.concat(%s)"%(N[quem],json.dumps(list(ids))))
def conj(quem,id,alvo=None,ponto=None,alvos=None):
    a='G.U[%d]'%N[alvo] if alvo else 'null'; p=json.dumps(ponto) if ponto else 'null'
    o='{alvos:[%s]}'%','.join('G.U[%d]'%N[x] for x in alvos) if alvos else 'null'
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,%s)"%(N[quem],json.dumps(id),a,p,o))
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def pvt(n): return G("return G.U[%d].pvt||0"%N[n])
so('Ilyra','Pip','Zarek','Goblin','Goblin B','Zumbi')
da('Ilyra','causar-medo','riso-historico','enfeiticar','faca-gelo'); da('Pip','heroismo')
for n in ('Goblin','Goblin B','Zumbi'): pv(n,60)
vez('Ilyra'); poe('Ilyra',4,7); poe('Goblin',7,7); poe('Goblin B',7,8); poe('Zumbi',9,4); poe('Zarek',3,8); poe('Pip',3,6)
# Causar Medo: Sabedoria ou amedrontado da Ilyra (não chega mais perto dela); repete no fim do turno; morto-vivo é imune
d20(1); conj('Ilyra','causar-medo','Goblin')
confere('goblin amedrontado da Ilyra, com concentração', ('amedrontado' in ef('Goblin'), U('Ilyra')['conc'], G("return G.U[5].ef.amedrontado.fonte===G.U[2]")), (True, 'causar-medo', True))
cs=G("var cs=G.caminhosDe(G.U[5]);return Object.keys(cs)")
confere('não chega mais perto da Ilyra', any(G("return __G.R5.dist(%s,4,7)<__G.R5.dist(7,7,4,7)"%k) for k in cs), False)
conj('Ilyra','causar-medo','Zumbi'); confere('morto-vivo é imune', ('amedrontado' in ef('Zumbi'), logtem('Zumbi é imune a Causar Medo')), (False, True))
G("G.U[2].circEsc={id:'causar-medo',c:2}"); confere('no 2º círculo, 2 alvos', G("return G.nAlvosMagia(G.U[2],G.mgDe(G.U[2],'causar-medo'))"), 2); G("G.U[2].circEsc=null")
vez('Goblin'); d20(18); fim(); confere('passou no fim do turno: livre', 'amedrontado' in ef('Goblin'), False)
# Riso Histérico: caído e incapacitado; dano pede nova salvaguarda com vantagem
vez('Ilyra'); G("G.fimConc(G.U[2],null)"); d20(1); conj('Ilyra','riso-historico','Goblin B')
confere('Goblin B caído e incapacitado de tanto rir', ('incapacitado' in ef('Goblin B'), 'caido' in ef('Goblin B'), logtem('cai no chão de tanto rir')), (True, True, True))
d20([3,17]); Ga("await G.dano(G.U[6],2,'contundente',G.U[0])")
confere('o dano dá nova salvaguarda com vantagem e ele para de rir', ('incapacitado' in ef('Goblin B'), 'caido' in ef('Goblin B'), U('Ilyra')['conc']), (False, True, None))
G("var z=G.U[8];z.fi=JSON.parse(JSON.stringify(z.fi))"); confere('Inteligência 3 do zumbi: não entende', (conj('Ilyra','riso-historico','Zumbi'), 'incapacitado' in ef('Zumbi'))[1], False)
# Enfeitiçar Pessoa: humanoide, salvaguarda com vantagem (a luta), não ataca quem enfeitiçou; acaba com dano do lado dela
G("G.fimConc(G.U[2],null);G.tiraEf(G.U[6],'caido')")
confere('só humanoides', G("return G.alvosValidos(G.U[2],{tipo:'magia',id:'enfeiticar'}).map(function(o){return o.name})").count('Zumbi'), 0)
d20([2,5]); conj('Ilyra','enfeiticar','Goblin B')
confere('a salvaguarda tem vantagem e ele falha: enfeitiçado', ('enfeiticado' in ef('Goblin B'), logtem('vantagem: quem conjura luta contra ele')), (True, True))
confere('não ataca a Ilyra', G("return G.alcanca(G.U[6],G.U[2],G.U[6].fi.armas[0])"), False)
Ga("await G.dano(G.U[6],1,'cortante',G.U[0])"); confere('o Zarek fere: acaba', 'enfeiticado' in ef('Goblin B'), False)
# Heroísmo: imune a amedrontado e PV temporários no começo do turno
vez('Pip'); G("G.U[0].ef.amedrontado={fonte:G.U[5]}")
Ga("await G.conjurar(G.U[4],'heroismo',null,[G.U[0]],null)")
m=G("return __G.R5.mod(G.U[4].fi.atr.sab)")
confere('tira o medo e fica imune', ('amedrontado' in ef('Zarek'), G("return G.poeEf(G.U[0],'amedrontado',{fonte:G.U[5]})")), (False, False))
vez('Zarek'); confere('PV temporários no começo do turno', pvt('Zarek'), m)
# Faca de Gelo: acerta ou erra, explode a 1,5 m (Destreza ou 2d6 frio)
vez('Ilyra'); G("G.fimConc(G.U[4],null)"); poe('Goblin',7,7); poe('Goblin B',7,8); pv('Goblin',60); pv('Goblin B',60)
d20(1,1,20); conj('Ilyra','faca-gelo','Goblin')
confere('errou, mas o gelo explodiu: goblin falhou, Goblin B passou', (hp('Goblin')<60, hp('Goblin B'), logtem('o gelo explode')), (True, 60, True))
G("G.U[2].circEsc={id:'faca-gelo',c:2}"); confere('no 2º círculo, explosão 3d6', G("return G.ganhoCirculo(G.U[2],'faca-gelo',2)"), 'explosão 3d6'); G("G.U[2].circEsc=null")
print('fim')
