exec(open('/tmp/vila/c_base.py').read())
def dados(v): ev("window.__rnd=window.__rnd||Math.random;Math.random=function(){return %f}"%((v-0.5)/20))
def solta(): ev("if(window.__rnd){Math.random=window.__rnd}")
def pos(n,x,z): setu(n,'u.x=%d;u.z=%d;u.px=%d;u.pz=%d;u.py=G.H(%d,%d)'%(x,z,x,z,x,z))
def mU(n): return ev("__G.forca(function(G){return G.mostraU(G.U.filter(function(o){return o.name===%s})[0])})"%json.dumps(n))
def mapa(nome):
    return ev("""__G.forca(function(G){var g=G.U.filter(function(o){return o.name===%s})[0],L=[];
 for(var z=0;z<14;z++){var row='';for(var x=0;x<14;x++){var t=G.M[x][z],o=G.occ(x,z);
  if(o){row+=o===g?'@':o.team==='a'?'H':'m';continue}
  if(t.tree){row+='T';continue}if(t.barrel){row+='B';continue}if(!t.walk){row+=t.water?'~':'#';continue}
  var v=G.vistoPor(g,{x:x,z:z}).length;row+=v?String(v):'.'}L.push(row)}return L.join('\\n')})"""%json.dumps(nome))
vez('Vesh'); espera(500)
print(mapa('Vesh'))
