# Etapa 17b: o mapa de teste do glifo, plantas e pedra abre, prepara e começa
exec(open('/tmp/vila/c_acao_base.py').read())
pg.screenshot(path='/tmp/vila/ui/m_%d.png'%ev("window.innerWidth"))
confere('o mapa abre sem erros', errs, [])
