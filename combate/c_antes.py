exec(open('/tmp/vila/c_base.py').read())
espera(2500); pronto()
# mostra o menu de turno de quem estiver agindo, e passa o mouse num inimigo
e = ev('__G.estado()'); print('ativo', e)
