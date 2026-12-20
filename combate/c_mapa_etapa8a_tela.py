# Etapa 8 (1ª parte): telas conferidas em 1200x900, 1180x820 e 390x844 (foto.py): efeitos das magias de dano e o card da magia
exec(open('/tmp/vila/c_acao_base.py').read())
N={'Maga':0,'Clérigo':1,'Goblin A':2,'Goblin B':3,'Goblin C':4,'Goblin de pedra':5,'Zumbi':6,'Goblin arqueiro':7}
TAM=ev("window.innerWidth")
def conj(quem,id,alvo=None,ponto=None,alvos=None):
    op='{alvos:[%s]}'%','.join('G.U[%d]'%N[a] for a in alvos) if alvos else 'null'
    Ga("await G.conjurar(G.U[%d],%s,%s,%s,%s)"%(N[quem],json.dumps(id),'G.U[%d]'%N[alvo] if alvo else 'null',json.dumps(ponto) if ponto else 'null',op))
def foto(nome): pg.screenshot(path='/tmp/vila/ui/%s_%d.png'%(nome,TAM))
ev("__G.rapido()")
for n in ('Goblin A','Goblin B','Goblin C','Goblin de pedra','Zumbi','Goblin arqueiro'): pv(n,80)
G("G.U[0].slots={1:4,2:9,3:3}")
vez('Maga')
# Chamuscador: linha de fogo (o fogo da magia do livro não acende os caixotes)
d20(1,1); conj('Maga','chamuscador',ponto=[8,5]); espera(500); foto('e8a_chamuscador')
pronto()
# Flecha Ácida: ácido verde e o efeito no alvo
vez('Maga'); d20(15); conj('Maga','flecha-acida',alvo='Goblin B'); espera(300); foto('e8a_flecha')
pronto()
# Despedaçar e Bolas de Neve
vez('Maga'); d20(1,1,1); conj('Maga','despedacar',ponto=[8,5]); espera(450); foto('e8a_despedacar')
pronto()
vez('Maga'); d20(1,1,1); conj('Maga','bolas-neve',ponto=[7,5]); espera(400); foto('e8a_neve')
pronto()
# Imobilizar e Cegueira: aura e condição na ficha
vez('Maga'); d20(1); conj('Maga','imobilizar',alvo='Goblin A'); espera(300)
ev("window.__opcaoR=['cego']"); d20(1); conj('Maga','cegueira-surdez',alvo='Goblin C'); espera(300); foto('e8a_condicoes')
pronto()
# card da magia no menu (passar o mouse)
vez('Maga'); G("G.cardMagia(G.U[0],'flecha-acida','',true)"); espera(200); foto('e8a_card')
G("G.cardMagia(G.U[0],'cegueira-surdez','',true)"); espera(200); foto('e8a_card2')
print('fotos feitas', TAM)
