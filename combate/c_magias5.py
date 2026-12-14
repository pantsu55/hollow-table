# Etapa 7 (4ª parte): as magias de reação de 1º círculo: Repreensão Infernal, Absorver Elementos e Queda Suave
exec(open('/tmp/vila/c_acao_base.py').read())
def fi(quem,js): G("var u=G.U[%d];u.fi=JSON.parse(JSON.stringify(u.fi));%s"%(N[quem],js))
def hp(n): return U(n)['hp']
def logtem(txt): return any(txt in l for l in ev('window.__LOG'))
def slots(n): return U(n)['slots']
def setslots(n,d): G("var u=G.U[%d];u.slots=%s"%(N[n],json.dumps(d)))
def atk(quem,alvo,i=0): Ga("var u=G.U[%d];await G.atacar(u,G.U[%d],u.fi.armas[%d])"%(N[quem],N[alvo],i))
def danoEm(n,q,tipo,fonte): Ga("await G.dano(G.U[%d],%d,%s,G.U[%d])"%(N[n],q,json.dumps(tipo),N[fonte]))
so('Ilyra','Vesh','Zarek','Goblin','Goblin B')
fi('Vesh',"u.fi.conjurador={atr:'car',cd:13,ataque:5};u.fi.pacto=3;u.fi.espacos={3:2};u.slots={3:2};u.slotsMax={3:2};u.fi.magias=['rajada-mistica','repreensao-infernal'];u.fi.esquivaSobrenatural=0")
fi('Ilyra',"u.fi.magias=u.fi.magias.concat(['absorver-elementos','queda-suave'])")
for n in ('Goblin','Goblin B','Vesh','Ilyra','Zarek'): pv(n,60)

# ---- Repreensão Infernal: o goblin acerta a Bruxa; no espaço do pacto (3º), 4d10 de fogo, Destreza para metade ----
vez('Goblin'); poe('Vesh',5,7); poe('Goblin',6,7); poe('Ilyra',2,9); poe('Zarek',1,3); poe('Goblin B',11,9)
confere('a Bruxa tem a reação', G("return G.reacoesDe(G.U[1]).indexOf('repreensao')>=0"), True)
h=hp('Goblin'); d20(18,1); atk('Goblin','Vesh')
confere('Repreensão no 3º: 4d10, o goblin falha e queima', (logtem('Repreensão Infernal (Hellish Rebuke) como reação (3º círculo)'), logtem('Repreensão Infernal → Goblin') or logtem('Goblin sofre: 4d10'), hp('Goblin')<h, slots('Vesh')['3']), (True, True, True, 1))
confere('a reação foi gasta', G("return G.U[1].reacao"), False)
# sem reação, não repete; de longe (mais de 18 m) também não
h=hp('Goblin'); d20(18); atk('Goblin','Vesh'); confere('sem reação, nada', hp('Goblin'), h)
confere('mais de 18 m: não pode', G("var r=G.U[1];r.reacao=true;r.x=0;r.z=0;return G.REACOES.repreensao.pode(r,{alvo:r,fonte:G.U[6],qtd:5})"), False)
poe('Vesh',5,7)
# passando na Destreza: metade
G("G.U[1].reacao=true;G.U[1].slots={3:2}"); h=hp('Goblin'); d20(18,20); atk('Goblin','Vesh')
confere('passou: metade', (logtem('passa na salvaguarda e sofre metade'), hp('Goblin')<h), (True, True))

# ---- Absorver Elementos: antes do dano, resistência ao tipo; no próximo turno, +1d6 no 1º acerto corpo a corpo ----
setslots('Ilyra',{'1':1}); G("G.U[2].reacao=true")
h=hp('Ilyra'); danoEm('Ilyra',20,'fogo','Goblin')
confere('resistência já contra este dano', (hp('Ilyra'), 'absorver' in ef('Ilyra'), 'absorverGolpe' in ef('Ilyra'), slots('Ilyra')['1']), (h-10, True, True, 0))
G("G.U[2].reacao=true"); h=hp('Ilyra'); danoEm('Ilyra',8,'fogo','Goblin'); confere('a resistência continua até o turno dela', hp('Ilyra'), h-4)
G("G.U[2].reacao=true;G.U[2].slots={1:1}"); h=hp('Ilyra'); danoEm('Ilyra',8,'cortante','Goblin'); confere('dano cortante não chama a reação', (hp('Ilyra'), slots('Ilyra')['1']), (h-8, 1))
vez('Ilyra'); confere('no turno dela, a resistência acabou e o golpe continua', ('absorver' in ef('Ilyra'), 'absorverGolpe' in ef('Ilyra')), (False, True))
poe('Goblin',3,9); arma=G("var a=G.U[2].fi.armas;for(var i=0;i<a.length;i++)if(!a[i].distancia&&!a[i].magia)return i;return 0")
d20(18); atk('Ilyra','Goblin',arma)
confere('o 1º acerto corpo a corpo soma 1d6 de fogo', (logtem('Absorver Elementos 1d6'), 'absorverGolpe' in ef('Ilyra')), (True, False))
# sem acertar no turno, o golpe some no fim do turno
G("var u=G.U[2];u.reacao=true;u.slots={1:1}"); vez('Goblin'); danoEm('Ilyra',6,'frio','Goblin'); vez('Ilyra'); fim();
confere('o golpe elemental acaba no fim do próximo turno', 'absorverGolpe' in ef('Ilyra'), False)

# ---- Queda Suave: a Maga salva o Paladino de uma queda de 4,5 m (a até 18 m e à vista) ----
G("var u=G.U[2];u.reacao=true;u.slots={1:1}"); poe('Ilyra',4,7); poe('Zarek',5,8); h=hp('Zarek')
r=Ga("r=await G.caiDeAltura(G.U[0],6,1)")
confere('sem dano e de pé', (r, hp('Zarek'), 'caido' in ef('Zarek'), slots('Ilyra')['1'], logtem('Queda Suave (Feather Fall)')), (False, h, False, 0, True))
G("var u=G.U[2];u.reacao=true;u.slots={1:1}"); poe('Ilyra',0,0); poe('Zarek',13,13); h=hp('Zarek'); Ga("r=await G.caiDeAltura(G.U[0],6,1)")
confere('longe (mais de 18 m): cai e se machuca', (hp('Zarek')<h, slots('Ilyra')['1']), (True, 1))
confere('queda curta, sem dano: não vale a magia', G("return G.REACOES.quedaSuave.vale(G.U[2],{quem:G.U[0],dh:2,q:0})"), False)
poe('Ilyra',4,7); poe('Zarek',5,8); G("G.tiraEf(G.U[0],'caido')")

# ---- a pergunta mostra um botão por círculo; Usar no 2º gasta o 2º e o golpe vira 2d6 ----
ev('__G.reacoes(null)'); G("var u=G.U[2];u.reacao=true;u.slots={1:1,2:1};G.tiraEf(u,'absorver');delete u.ef.absorverGolpe")
ev("(async function(){var G=__G.forca(function(g){return g});await G.dano(G.U[2],12,'trovejante',G.U[5])})();null")
for _ in range(60):
    if ev('__G.pergunta()'): break
    espera(100)
bts=ev("[].map.call(document.querySelectorAll('#reage .bt button'),function(b){return b.textContent})")
confere('botões por círculo', bts, ['Usar no 1º','Usar no 2º','Não usar'])
confere('o título do 2º mostra o ganho', ev("document.querySelector('#reage [data-c=\"2\"]').title"), 'golpe +2d6')
tela('reacao_circulo')
ev("document.querySelector('#reage [data-c=\"2\"]').click()"); espera(800)
confere('gastou o 2º, golpe +2d6', (slots('Ilyra'), G("return G.U[2].ef.absorverGolpe&&G.U[2].ef.absorverGolpe.dano")), ({'1':1,'2':0}, '2d6'))
ev('__G.reacoes("sempre")')
