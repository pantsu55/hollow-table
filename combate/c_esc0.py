exec(open('/tmp/vila/c_base.py').read())
# mapa ASCII: para cada casa andável, quantos heróis veem claramente um goblin agachado ali
txt=ev("""__G.forca(function(G){var g=G.U.filter(function(o){return o.name==='Goblin'})[0],L=[];
 for(var z=0;z<14;z++){var row='';for(var x=0;x<14;x++){var t=G.M[x][z],o=G.occ(x,z);
  if(o){row+=o.team==='a'?'H':'m';continue}
  if(t.tree){row+='T';continue}if(t.barrel){row+='B';continue}if(!t.walk){row+=t.water?'~':'#';continue}
  var v=G.vistoPor(g,{x:x,z:z}).length;row+=v?String(v):'.'}L.push(row)}return L.join('\\n')})""")
print(txt)
print('goblin visto por:', ev("__G.forca(function(G){var g=G.U.filter(function(o){return o.name==='Goblin'})[0];return G.vistoPor(g).map(function(o){return o.name})})"))
# linha de visão das armas: Senna -> cada monstro
print('Senna ve:', ev("__G.forca(function(G){var s=G.U.filter(function(o){return o.name==='Senna'})[0];return G.U.filter(function(o){return o.team==='b'}).map(function(o){return o.name+':'+G.visaoP(s.x,s.z,s.alt,o.x,o.z,o.alt,false).toFixed(2)})})"))
print('alturas:', ev("__G.U.map(function(u){return u.name+' '+u.alt.toFixed(2)})"))
t0=pg.evaluate("performance.now()")
ev("__G.forca(function(G){var g=G.U.filter(function(o){return o.name==='Goblin'})[0];for(var i=0;i<3;i++)for(var z=0;z<14;z++)for(var x=0;x<14;x++)G.vistoPor(g,{x:x,z:z})})")
print('tempo (3 mapas, com cache):', round(pg.evaluate("performance.now()")-t0),'ms')
