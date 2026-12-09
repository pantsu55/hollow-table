exec(open('/tmp/vila/c_base.py').read())
ev("__G.forca(function(G){G.acende(3,4)})")   # caixote ao lado do barril (3,5)
for i in range(4):
    ev("__G.forca(function(G){G.rodadaFogo()})"); novos()
    print('   em chamas:', ev("__G.forca(function(G){return Object.keys(G.FOGO)})"), 'carbonizados:', ev("__G.forca(function(G){return Object.keys(G.QUEIMADO)})"))
