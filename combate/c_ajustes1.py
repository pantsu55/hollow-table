# Ajustes pedidos pelo Gabriel depois dos testes da etapa 7 (14/12/2026): o fogo esverdeado salta mesmo se o alvo cair;
# o registro mostra cada dado (os dois d20 da vantagem) e cada bônus; card da magia ao lado do menu; magia sem alvo pede
# confirmação; os efeitos têm descrição (etiqueta e ficha completa).
exec(open('/tmp/vila/c_acao_base.py').read())
semMagiaRaca()   # a Repreensão Infernal do Zarek gastava um d20 da fila e feria quem não devia
def da(quem,*ids): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));u.fi.magias=u.fi.magias.concat(%s)"%(N[quem],json.dumps(list(ids))))
def conj(quem,id,alvo=None): Ga("await G.conjurar(G.U[%d],%s,%s,null,null)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null'))
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def card(): return ev("(function(){var c=document.querySelector('#cmd .mgc');return c?c.innerText:null})()")
so('Ilyra','Pip','Zarek','Goblin','Goblin B')
da('Ilyra','lamina-fogo','golpe-certeiro','vitalidade-falsa','maos-flamejantes')

# 1) Lâmina de Fogo Esverdeado: o golpe derruba o alvo e o fogo salta mesmo assim
vez('Ilyra'); poe('Ilyra',4,7); poe('Goblin',5,7); poe('Goblin B',6,7); pv('Goblin',1); pv('Goblin B',60)
d20(18); conj('Ilyra','lamina-fogo','Goblin')
confere('o goblin caiu e o fogo saltou para o Goblin B', (U('Goblin')['morto'], hp('Goblin B')<60, logtem('O fogo esverdeado salta para Goblin B')), (True, True, True))

# 2) registro: os dois d20 da vantagem, qual ficou, e cada bônus
pv('Goblin B',60); G("G.U[6].ef.distraido={fonte:G.U[4]}")
d20([4,16]); Ga("var u=G.U[0];await G.atacar(u,G.U[6],u.fi.armas[0])")
confere('vantagem: os dois dados e qual ficou', logtem('d20 4 e 16 → 16 (vantagem: ajuda de Pip)'), True)
confere('cada bônus do ataque separado', logtem('+ 3 Força + 3 proficiência'), True)
G("G.U[0].ef.orientacao={fonte:G.U[4]}"); d20(14)
Ga("await G.disputa(G.U[0],'atletismo',G.U[6],['atletismo','acrobacia'],'Ilyra empurra')")
confere('teste com Orientação: o d4 aparece com o nome', any('d20 14 + 3 Força + 3 proficiência +' in l and '(1d4 Orientação)' in l for l in ev('window.__LOG')), True)
d20(9); Ga("await G.salvaguarda(G.U[2],'des',30)")
confere('salvaguarda: atributo e proficiência', logtem('Ilyra salvaguarda de Destreza: d20 9 + 2 Destreza = 11'), True)

# 3) card da magia: passar o mouse mostra o card com a descrição do catálogo
ev('__G.semConfirma(false)'); vez('Ilyra'); espera(1800)
ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){return /Mãos Flamejantes/.test(b.textContent)})[0];b.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}))})()")
c=card() or ''
confere('o card mostra nome, círculo e descrição', ('Mãos Flamejantes' in c, '1º círculo' in c.replace('1º CÍRCULO','1º círculo') or '1º CÍRCULO' in c, 'Cone de 4,5 m' in c, 'No combate' in c), (True, True, True, True))
tela('aj_card')
ev("(function(){var b=[].filter.call(document.querySelectorAll('#cmd .ci'),function(b){return /Mãos Flamejantes/.test(b.textContent)})[0];b.dispatchEvent(new PointerEvent('pointerleave',{pointerType:'mouse'}))})()")
confere('ao sair, o card some', card(), None)

# 4) magia sem alvo pede confirmação
escolhe('Vitalidade Falsa')
if ev('__G.menu()')[:1]==['1º círculo']: escolhe('1º círculo')
confere('pede confirmação (nada gasto ainda)', (ev("__G.estado().modo"), G("return G.U[2].pvt||0")), ('confirma', 0))
confere('o card fica à mostra enquanto confirma', 'Vitalidade Falsa' in (card() or ''), True)
tela('aj_confirma')
raiz(); confere('Cancelar não conjura', (ev("__G.estado().modo"), G("return G.U[2].pvt||0"), U('Ilyra')['acao']), (None, 0, True))
escolhe('Vitalidade Falsa')
if ev('__G.menu()')[:1]==['1º círculo']: escolhe('1º círculo')
confirma(); pronto()
confere('Confirmar conjura', G("return G.U[2].pvt||0")>0, True)
ev('__G.semConfirma(true)')

# 5) descrição dos efeitos: na etiqueta (title) e na ficha completa
G("G.poeEf(G.U[0],'escudoFe',{fonte:G.U[4]},true);G.painel(G.U[0])")
confere('descrição do Escudo da Fé', G("return G.descEf(G.U[0],'escudoFe')"), '+2 de CA enquanto quem conjurou mantiver a concentração (até 10 minutos).')
confere('descrição de condição vem das condições', G("return G.descEf(G.U[0],'caido').length>10"), True)
G("G.abreFicha(G.U[0])"); espera(400)
confere('a ficha completa tem o bloco Efeitos agora', ev("(function(){var t=document.body.innerText;return t.indexOf('Efeitos agora')>=0||t.indexOf('EFEITOS AGORA')>=0})()"), True)
tela('aj_ficha')
# 6) Golpe Certeiro só vale para quem conjurou (o registro e a descrição dizem isso); goblin: a cimitarra usa Destreza
vez('Ilyra'); poe('Ilyra',4,7); poe('Goblin B',5,7); pv('Goblin B',60); conj('Ilyra','golpe-certeiro','Goblin B')
confere('o registro diz que é só da Ilyra', logtem('o primeiro ataque dela contra ele tem vantagem (só Ilyra'), True)
confere('o aliado não ganha vantagem', G("return G.vantagemDe(G.U[0],G.U[6],G.U[0].fi.armas[0],false).mo.indexOf('Golpe Certeiro')"), -1)
d20(17); Ga("var g=G.U[6];await G.atacar(g,G.U[0],g.fi.armas[0])")
confere('goblin: Destreza + proficiência', logtem('d20 17 + 2 Destreza + 2 proficiência = 21'), True)
print('fim')
