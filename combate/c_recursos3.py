exec(open('/tmp/vila/c_base.py').read())
print('\n### Raio de Gelo no Rask até acertar')
setu('Ilyra','u.x=u.px=9;u.z=u.pz=3;u.py=G.H(9,3)')
for k in range(5):
    vez('Ilyra')
    if escolhe('Ação','Magia','Truques','Raio de Gelo'): tocaU('Capitão Rask'); pronto()
    novos(); ef=U('Capitão Rask')['ef']
    if 'lento' in ef: break
    fim()
print('   Rask ef', ef)
escolhe('Ação bônus','Recuo Acelerado'); pronto(); print('   Ilyra mov', U('Ilyra')['mov'], 'ef', U('Ilyra')['ef']); novos(); fim()
vez('Capitão Rask'); print('   Rask mov (lento, 30-10 pés = 4 casas):', U('Capitão Rask')['mov']); fim()
vez('Ilyra'); escolhe('Ação bônus'); print('   bônus de Ilyra no turno seguinte:', ev('__G.menu()'))
if escolhe('Disparada'): print('   mov', U('Ilyra')['mov'])
novos(); fim()
print('\n### Monstros sozinhos')
ev("document.querySelector('#bAuto').click()"); z0=U('Zumbi'); vez('Zumbi'); espera(1500); pronto(); novos(); print('   zumbi', (z0['x'],z0['z']), '->', (U('Zumbi')['x'],U('Zumbi')['z'])); print('   agora:', ev('__G.estado()'))
ev("document.querySelector('#bAuto').click()")
print('\n### linha de ajuda num item apagado (clique de verdade)')
e=pronto(); print('   vez de', e['ativo'])
escolhe('Ação','Atacar'); m=ev('__G.menu()'); print('  ', m)
off=[x[:-4] for x in m if x.endswith(' (x)')]
if off:
    pg.locator('#cmd .ci', has_text=off[0]).click(force=True); espera(150); print('   ajuda:', ajuda())
pg.locator('#cmd').screenshot(path='/tmp/vila/menu_ajuda.png')
