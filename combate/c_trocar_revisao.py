# Trocar personagem no meio da batalha (revisão de 29/12/2026): quem entra entra como quem começou a luta (traços, talentos, invocações, elixir, companheiros),
# e nada de quem saiu fica na vaga (forma, usos do dia, elixires, Prodígio, companheiros)
exec(open('/tmp/vila/c_etapa9_base.py').read())
def troca(n,cls,sub,**x):
    c=dict(cls=cls,sub=sub,race='humano',sr='padrao',lvl=5,nome=n); c.update(x); G("G.trocaUnidade(%s,%s)"%(u_(n),json.dumps(c))); espera(200); pronto()
def comp(n): return G("return G.U.filter(function(o){return o.companheiroDe===%s&&!o.fora}).map(function(o){return o.fi.nome})"%u_(n))
def P(n,k): return G("var v=%s.%s;return v===undefined?null:v"%(u_(n),k))
ev("__G.reacoes('nunca')"); vez('Zarek')

# "You revert to your normal form [...] when you drop to 0 hit points": a forma era da druida que saiu; o guerreiro que entrou cai como guerreiro
troca('Senna','druida','lua'); vez('Senna'); G("G.menu()"); escolhe('Forma Selvagem','Urso-Pardo'); pronto()
a=[bool(G("return !!%s.forma"%u_('Senna')))]; troca('Senna','guerreiro','campeao'); a.append(G("return !!%s.forma"%u_('Senna')))
Ga("await G.dano(%s,%s.hp,'cortante',%s)"%(u_('Senna'),u_('Senna'),u_('Goblin'))); pronto(); confere('quem entra não volta para a forma de quem saiu', [a,hp('Senna'),P('Senna','cls')[:9]], [[True,False],0,'Guerreiro'])
troca('Senna','patrulheiro','cacador')

# elixir experimental ("Whenever you finish a long rest, you can magically produce an experimental elixir") e Prodígio ("When you finish a long rest, roll two d20s"): quem entra já os tem; quem entra depois, não
troca('Pip','artifice','alquimista'); a=len(P('Pip','elixires') or []); troca('Pip','clerigo','vida'); confere('elixir: o alquimista tem um; o clérigo que entra depois, nenhum', [a,len(P('Pip','elixires') or [])], [1,0])
troca('Ilyra','mago','adivinhacao'); a=len(P('Ilyra','presagios') or []); troca('Ilyra','mago','evocacao'); confere('Prodígio: dois números; o evocador que entra depois, nenhum', [a,len(P('Ilyra','presagios') or [])], [2,0])

# invocações sempre ativas e talento de resistência: valem também para quem entra no meio
troca('Ilyra','bruxo','arquifada',ch={'inv':['visao-diabo','armadura-sombras']},itens=[{'n':'Adaga'}]); des=G("return R5.mod(%s.fi.atr.des)"%u_('Ilyra')); confere('Visão do Diabo e, sem armadura, Armadura das Sombras (CA 13 + Destreza)', [ef1('Ilyra','visaoDiabo'),G("return G.ca(%s)"%u_('Ilyra'))], [True,13+des])
troca('Zarek','guerreiro','campeao',race='tiferino',sr='asmodeus',asi={'4':{'t':'feat','f':'constituicao-infernal'}}); confere('Constituição Infernal: resiste a frio e veneno', sorted(x for x in (P('Zarek','fi.resist') or []) if x in ('frio','veneno')), ['frio','veneno'])

# companheiros: entram com o dono, agem logo depois dele, e saem com ele
troca('Pip','artifice','ferreiro',ch={'infusao':['servo-homunculo','arma-aprimorada']}); o=G("return G.ordem().map(function(u){return u===%s?'dono':u.companheiroDe===%s?'dele':'-'})"%(u_('Pip'),u_('Pip'))); i=o.index('dono')
confere('Defensor de Aço e Homúnculo entram e agem depois do dono', [sorted(comp('Pip')),o[i+1:i+3]], [['Defensor de Aço','Homúnculo'],['dele','dele']])
troca('Pip','clerigo','vida'); confere('e saem com ele', comp('Pip'), [])

# o uso do dia do drake é de quem o invocou
troca('Senna','patrulheiro','dragao'); vez('Senna'); G("G.menu()")
opcao('fogo'); escolhe('Invocar Drake'); pronto(); espera(200); a=[comp('Senna'),bool(P('Senna','drakeUsado'))]; troca('Senna','patrulheiro','dragao',nome='Senna'); vez('Senna'); G("G.menu()")
confere('outro Guardião Dracônico entra com o uso do dia inteiro', [a,comp('Senna'),item('Invocar Drake')], [[['Drake'],True],[],[True,'uma vez por descanso longo',item('Invocar Drake')[2]]])

# trocar o dono na vez do companheiro: ele sai, e a vez vai para o próximo da ordem, sem pular ninguém
opcao('fogo'); escolhe('Invocar Drake'); pronto(); espera(200); O=G("return G.ordem().filter(function(u){return !u.morto}).map(function(u){return u.name})"); dk=[n for n in O if n.startswith('Drake')][0]; prox=O[(O.index(dk)+1)%len(O)]
vez(dk); troca('Senna','guerreiro','campeao'); espera(900); pronto(); confere('o próximo da ordem joga', [ev('__G.estado()')['ativo'],comp('Senna')], [prox,[]])
ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
