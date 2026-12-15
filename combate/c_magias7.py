# Etapa 7 (6ª parte): magias de zona: Enredar, Área Escorregadia, Fogo das Fadas e Névoa Obscurecente
exec(open('/tmp/vila/c_acao_base.py').read())
def fi(quem,js): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));%s"%(N[quem],js))
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def conj(quem,id,ponto): Ga("await G.conjurar(G.U[%d],%s,null,%s,null)"%(N[quem],json.dumps(id),json.dumps(ponto)))
def novo(n,v=60): G("var g=G.U[%d];g.morto=false;g.hp=g.hpMax=%d;g.spr.visible=true;g.ef={};g.reacao=true;G.orderBar()"%(N[n],v))
def conc(n): return U(n)['conc']
def zona(t): return sorted(G("return G.magicos().filter(function(a){return a.tipo==='%s'}).map(function(a){return a.x+','+a.z})"%t))
so('Ilyra','Zarek','Goblin','Goblin B','Zumbi')
fi('Ilyra',"u.fi.magias=u.fi.magias.concat(['enredar','area-escorregadia','fogo-fadas','nevoa-obscurecente']);u.slots={1:9,2:3};u.slotsMax={1:9,2:3}")
for n in ('Goblin','Goblin B','Zumbi','Zarek'): pv(n,60)
vez('Ilyra')

# ---- Enredar: quadrado de 6 m; vinhas = terreno difícil; Força ou impedido; só o próprio se solta ----
poe('Ilyra',2,7); poe('Goblin',7,7); poe('Goblin B',8,8); poe('Zarek',2,9); poe('Zumbi',13,12)
d20(1,20); conj('Ilyra','enredar',[7,7])
confere('vinhas no quadrado (terreno difícil)', (len(zona('vinhas'))>=12, G("return G.info(7,7).dificil")), (True, True))
confere('o goblin falhou: impedido; o outro passou', ('impedido' in ef('Goblin'), 'impedido' in ef('Goblin B'), conc('Ilyra')), (True, False, 'enredar'))
vez('Goblin B'); poe('Goblin B',8,7); G("G.menu()")
confere('o vizinho não solta (no Enredar, só o próprio)', item('Soltar das vinhas'), None)
vez('Goblin'); confere('o preso tem Soltar das vinhas', item('Soltar das vinhas')[0], True)
G("G.fimConc(G.U[2],'teste')"); confere('fim da concentração: as vinhas somem e ele se solta', (zona('vinhas'), 'impedido' in ef('Goblin')), ([], False))

# ---- Área Escorregadia: 3x3? não: quadrado de 3 m (2x2); Destreza ou caído ao aparecer, ao entrar e ao terminar o turno ----
vez('Ilyra'); novo('Goblin'); novo('Goblin B'); poe('Goblin',5,6); poe('Goblin B',9,7)
d20(1); conj('Ilyra','area-escorregadia',[5,6])
confere('graxa em 4 casas; quem estava caiu', (len(zona('graxa')), 'caido' in ef('Goblin'), G("return G.info(6,7).dificil")), (4, True, True))
vez('Goblin B'); G("G.U[6].mov=6;G.menu()"); d20(1)
escolhe('Mover'); ev("__G.toca(6,7)"); espera(300); pronto()
confere('quem entra e falha cai e para', ('caido' in ef('Goblin B'), (U('Goblin B')['x'],U('Goblin B')['z'])), (True, (6,7)))
G("G.tiraEf(G.U[6],'caido')"); d20(1); fim()
confere('quem termina o turno nela faz outra salvaguarda', 'caido' in ef('Goblin B'), True)

# ---- Fogo das Fadas: quadrado de 6 m; Destreza ou contornado: vantagem contra, sem invisibilidade, penumbra ----
vez('Ilyra'); novo('Goblin'); novo('Goblin B'); poe('Goblin',7,3); poe('Goblin B',8,3)
G("G.U[5].ef.invisivel={}")
d20(1,20); conj('Ilyra','fogo-fadas',[7,3])
confere('o goblin contornado (concentração nele); o outro escapou', ('fadas' in ef('Goblin'), 'fadas' in ef('Goblin B'), conc('Ilyra')), (True, False, 'fogo-fadas'))
confere('invisível, mas contornado: aparece', G("return G.ve(G.U[0],G.U[5])"), True)
confere('ataque contra ele tem vantagem', G("var v=G.vantagemDe(G.U[0],G.U[5],G.U[0].fi.armas[0],false);return v.v>0&&v.mo.indexOf('Fogo das Fadas')>=0&&!v.mo.some(function(m){return /invis/.test(m)})"), True)
confere('penumbra de 3 m em volta dele', G("return G.fontesLuz().some(function(f){return f.f.nome==='Fogo das Fadas'})"), True)
G("G.fimConc(G.U[2],'teste')"); confere('fim da concentração', 'fadas' in ef('Goblin'), False)

# ---- Névoa Obscurecente: esfera de 6 m; ninguém vê dentro nem através ----
vez('Ilyra'); novo('Goblin'); novo('Goblin B'); poe('Ilyra',2,7); poe('Goblin',8,7); poe('Zarek',2,9); poe('Goblin B',13,7)
confere('antes: a Maga vê o goblin', G("return G.ve(G.U[2],G.U[5])"), True)
conj('Ilyra','nevoa-obscurecente',[8,7])
confere('dentro da névoa: não vê', G("return G.ve(G.U[2],G.U[5])"), False)
confere('através da névoa: não vê o Goblin B', G("return G.ve(G.U[2],G.U[6])"), False)
confere('concentração', conc('Ilyra'), 'nevoa-obscurecente')
poe('Zarek',8,8); G("G.U[0].reacao=false"); d20([12,5]); Ga("await G.atacar(G.U[5],G.U[0],G.U[5].fi.armas[0])")
l=[x for x in ev('window.__LOG') if 'Goblin (Cimitarra)' in x][-1]; print('  ', l)
confere('regra da casa: na névoa, só desvantagem (não ser visto não dá vantagem)', ('d20 12 e 5 → 5 (desvantagem: não vê o alvo (névoa))' in l, '(vantagem:' in l), (True, False))
poe('Zarek',2,9); confere('de fora, atirando na névoa: desvantagem', G("return G.vantagemDe(G.U[0],G.U[5],G.U[0].fi.armas[0],false).v"), -1)
confere('de dentro, atacando quem está fora: desvantagem', G("return G.vantagemDe(G.U[5],G.U[0],G.U[5].fi.armas[0],false).v"), -1)
espera(800); tela('nevoa')
confere('no 2º círculo, raio de 12 m', G("var u=G.U[2];u.circEsc={id:'nevoa-obscurecente',c:2};var x=G.mgDe(u,'nevoa-obscurecente');u.circEsc=null;return x.raio"), 40)
G("G.fimConc(G.U[2],'teste')"); confere('fim: a névoa some', G("return G.ve(G.U[2],G.U[5])"), True)
