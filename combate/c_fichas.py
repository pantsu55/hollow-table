# As 109 subclasses no 5º nível e as 13 classes nos níveis 1 e 3: cada uma entra na batalha, abre o menu e a ficha, e ataca
exec(open('/tmp/vila/c_base.py').read())
vez('Zarek')
combos=ev("""(function(){var L=[],R=CRIADOR5.D.races,n=0;CRIADOR5.D.classes.forEach(function(c){function p(l,s){var r=R[n++%R.length];L.push({nome:'Zarek',cls:c.k,sub:s,race:r.k,sr:(r.subs[n%Math.max(1,r.subs.length)]||{}).k,lvl:l})}
 p(1,c.subs[0].k);p(3,c.subs[0].k);c.subs.forEach(function(s){p(5,s.k)})});return L})()""")
ruins=0
for i,c in enumerate(combos):
    r=ev("""__G.forca(function(G){try{var u=G.U[0],cfg=%s;var ok=G.trocaUnidade(u,cfg);G.abreFicha(u);var t=document.querySelector('#fichaC').textContent;document.querySelector('#fxF').click();
      return {ok:ok,menu:__G.menu(),cls:u.cls,ruim:/undefined|NaN|\\[object|null/.test(t)||/undefined|NaN/.test(document.querySelector('#upanel').textContent),mag:(u.fi.magias||[]).length,arma:u.fi.armas[0].nome}}catch(e){return {erro:e.message}}})"""%json.dumps(c))
    if r.get('erro') or not r['ok'] or r['ruim'] or not r['menu'] or not any(x.startswith(r['arma']) for x in r['menu']):
        ruins+=1; print('ERR ficha', c, r)
    # nos níveis 1 e 3, ataca de verdade o zumbi ao lado
    elif c['lvl']<5:
        ev("__G.forca(function(G){var u=G.U[0],o=G.U[8];u.x=u.px=8;u.z=u.pz=7;u.py=G.H(8,7);o.x=o.px=9;o.z=o.pz=7;o.py=G.H(9,7);o.hp=o.hpMax;o.morto=false;u.acao=true;G.menu()})")
        antes=ev("document.querySelectorAll('#reg li').length"); 
        if escolhe(r['arma']): tocaU('Zumbi'); pronto()
        else: ruins+=1; print('ERR não ataca', c, r)
print(len(combos),'fichas na batalha,',ruins,'com problema')
ev("try{localStorage.removeItem('vila.grupo')}catch(x){}")
