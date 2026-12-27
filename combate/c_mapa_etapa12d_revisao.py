# Revisão do Adepto Elemental (26/12/2026), Livro do Jogador, p. 166: "Spells you cast ignore resistance to damage of the chosen type. In addition, when you roll damage for a spell you cast that deals damage of that type,
# you can treat any 1 on a damage die as a 2." Vale para todo o dano da magia, na hora e nos turnos seguintes; não para arma nem para o que não é magia
exec(open('/tmp/vila/c_etapa9_base.py').read())
P=u_('Piromante'); A_=u_('Goblin A'); B_=u_('Goblin B')
def zera(res='fogo'):
    volta({'Piromante':(2,3),'Terra':(1,9),'Céu':(1,10),'Mar':(2,10),'Caçador':(3,10),'Goblin A':(6,3),'Goblin B':(6,4),'Goblin C':(12,1),'Goblin D':(12,10)})
    G("G.U.forEach(function(u){if(u.companheiroDe){u.x=u.px=0;u.z=u.pz=10}})"); G("%s.fi.resist=%s;%s.fi.adepto='fogo';%s.fi.talentos=['adepto-elemental']"%(B_,json.dumps([res]),P,P)); vez('Piromante')
def aprende(*ids): G("%s.fi.magias=%s.fi.magias.concat(%s)"%(P,P,json.dumps(list(ids))))
def uns(): ev("window.__mr=window.__mr||Math.random;Math.random=function(){return 0}")   # todo dado de dano sai 1
def solta(): ev("Math.random=window.__mr")
def com_uns(f): uns(); f(); solta(); d20()
aprende('esfera-flamejante','criar-fogueira','orbe-cromatico','raio-caos','lamina-fogo','repreensao-infernal','flecha-acida','bola-fogo','sopro-dragao','faca-gelo')

# na hora: 2d10 com 1 e 1 = 4, sem a metade da resistência; outro tipo não ganha nada
zera(); h=hp('Goblin B'); d20(15); com_uns(lambda: conj('Piromante','raio-fogo','Goblin B')); confere('Raio de Fogo: 2 + 2', [h-hp('Goblin B'),logtem('Adepto Elemental')], [4,True])
zera(); r=[]
for t in ('fogo','frio'): h=hp('Goblin A'); opcao(t); d20(15); com_uns(lambda: conj('Piromante','orbe-cromatico','Goblin A',circ=1)); r.append(h-hp('Goblin A')); G("%s.acao=true"%P)
confere('Orbe Cromático: só com o tipo escolhido', r, [6,3])
# depois da conjuração
zera(); d20(1,1,1,1); com_uns(lambda: conj('Piromante','esfera-flamejante',ponto=[5,5])); vez('Goblin B'); h=hp('Goblin B'); d20(1,1,1); com_uns(lambda: fim('Goblin B')); confere('Esfera Flamejante no fim do turno do goblin: 2d6 = 4, sem metade', [h-hp('Goblin B'),logtem('Adepto Elemental')], [4,True])
zera(); conj('Piromante','criar-fogueira',ponto=[5,4]); h=hp('Goblin B'); vez('Goblin B'); d20(1,1); uns(); Ga("await G.andar(%s,G.caminhosDe(%s)['5,4'])"%(B_,B_)); pronto(); solta(); d20(); confere('entrar na fogueira: 2d8 = 4', h-hp('Goblin B'), 4)
zera(); G("%s.reacao=true;%s.slots={1:2,2:2}"%(P,P)); poe('Goblin B',3,3); ev("__G.reacoes('sempre')"); h=hp('Goblin B'); d20(1,1); uns(); Ga("await G.dano(%s,2,'cortante',%s)"%(P,B_)); pronto(); solta(); d20(); ev("__G.reacoes('nunca')"); confere('Repreensão Infernal, na reação: 2d10 = 4', h-hp('Goblin B'), 4)
# o tipo que não é o dele, e a arma
zera('ácido'); h=hp('Goblin B'); d20(15); com_uns(lambda: conj('Piromante','flecha-acida','Goblin B')); confere('Flecha Ácida: ácido não é o tipo dele (4 pela metade)', h-hp('Goblin B'), 2)
zera(); poe('Goblin B',3,3); poe('Goblin A',4,3); hb,ha=hp('Goblin B'),hp('Goblin A'); d20(15,15); a0=G("var a=%s.fi.armas.filter(function(a){return !a.distancia})[0];return [R5.expr(a.dano).termos[0].n,R5.expr(a.dano).mod]"%P); com_uns(lambda: conj('Piromante','lamina-fogo','Goblin B')); m=G("return R5.mod(%s.fi.atr.int)"%P)
confere('Lâmina de Fogo Esverdeado: o dado da arma vale 1; o do fogo, 2 (e sem metade); o salto, 2 + Inteligência', [hb-hp('Goblin B'),ha-hp('Goblin A')], [a0[0]+a0[1]+2,2+m])
zera(); poe('Goblin A',3,3); h=hp('Goblin A'); d20(15); uns(); Ga("await G.atacar(%s,%s,Object.assign({},%s.fi.armas[0],{base:null,versatil:0,dano:'1d8+3',tipo:'fogo'}))"%(P,A_,P)); pronto(); solta(); d20(); confere('fogo que não vem de magia: 1 é 1, e a resistência vale (4 pela metade)', h-hp('Goblin A'), 2)
# Raio do Caos: o tipo sai do d8; escolhido o fogo, o 1 dos dados vira 2
zera(); h=hp('Goblin A'); faces(3,4,1); opcao('fogo'); d20(15); conj('Piromante','raio-caos','Goblin A'); semfaces(); d20(); confere('Raio do Caos: 3 + 4 + (1 → 2)', h-hp('Goblin A'), 9)
# o Sopro do Dragão de outra pessoa é magia de quem conjurou: vale o talento dele
zera(); poe('Caçador',2,4); opcao('fogo'); conj('Piromante','sopro-dragao','Caçador'); poe('Goblin B',4,4); vez('Caçador'); h=hp('Goblin B'); d20(1,1,1); com_uns(lambda: conj('Caçador','sopro-exala',ponto=[4,4])); confere('Sopro do Dragão exalado pelo aliado: 3d6 = 6, sem metade', h-hp('Goblin B'), 6)
# Chamas de Flégetos: o 1 rola de novo em todo dano de fogo da magia, e quem conjura fogo fica em chamas
def seq(*v): ev("(function(){var r0=R5.rolar;window.__r0=r0;R5.rolar=function(e,c){var m=Math.random,v=%s;Math.random=function(){return v.length?v.shift():m()};try{return r0(e,c)}finally{Math.random=m}}})()"%json.dumps(list(v)))
zera(''); G("%s.fi.adepto=null;%s.fi.talentos=['chamas-flegetos']"%(P,P)); h=hp('Goblin A'); d20(15); seq(0,.55,0,.95); conj('Piromante','raio-fogo','Goblin A'); ev("R5.rolar=window.__r0;0"); d20(); confere('1 → 6 e 1 → 10', [h-hp('Goblin A'),ef1('Piromante','chamasFle')], [16,True])
zera(''); G("%s.fi.adepto=null;%s.fi.talentos=['chamas-flegetos']"%(P,P)); r=[]
for t in ('frio','fogo'): opcao(t); d20(15); conj('Piromante','orbe-cromatico','Goblin A',circ=1); d20(); r.append(ef1('Piromante','chamasFle')); G("%s.acao=true"%P)
confere('Orbe Cromático: as chamas só com o fogo', r, [False,True])
