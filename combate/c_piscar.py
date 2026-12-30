# Piscar perto de uma casa (revisão de 30/12/2026): "within 10 feet of the space you vanished from" conta a altura, como todo alcance do jogo
exec(open('/tmp/vila/c_etapa9_base.py').read())
IL=u_('Ilyra')
# uma casa no chão com um telhado à vista a 2 casas dela (3 m no plano) e 4 níveis ou mais acima (3 m ou mais)
q=G("var b=null;for(var x=0;x<20&&!b;x++)for(var z=0;z<20&&!b;z++){var a=null;try{a=G.info(x,z)}catch(e){}if(!a||!a.andar||a.obstaculo||a.agua||G.occ(x,z))continue;for(var i=-2;i<=2&&!b;i++)for(var j=-2;j<=2&&!b;j++){var c=null;try{c=G.info(x+i,z+j)}catch(e){}if(c&&c.andar&&!c.obstaculo&&!G.occ(x+i,z+j)&&R5.dist(x,z,x+i,z+j)===2&&c.h-a.h>=4){var u=%s,g=[u.x,u.z];u.x=x;u.z=z;var ve=G.veLugar(u,x+i,z+j);u.x=g[0];u.z=g[1];if(ve)b=[x,z,x+i,z+j,c.h-a.h]}}}return b"%IL)
print('chão e telhado:', q)
x,z,tx,tz,dh=q
poe('Ilyra',x,z); G("%s.ef.etereo={x:%d,z:%d}"%(IL,x,z))
confere('no plano são 3 m', G("return R5.dist(%d,%d,%d,%d)*5"%(x,z,tx,tz)), 10)
confere('com a altura, mais de 3 m', G("return R5.distPes3({x:%d,z:%d},{x:%d,z:%d},0,%s)>10"%(x,z,tx,tz,dh)), True)
cs=G("return G.casasPiscar(%s)"%IL)
confere('o telhado, mesmo à vista, fica de fora; a casa de onde sumiu, não', ('%d,%d'%(tx,tz) in cs,'%d,%d'%(x,z) in cs), (False,True))
confere('todas as casas oferecidas estão a até 3 m, contando a altura', G("return G.casasPiscar(%s).every(function(k){var p=k.split(',').map(Number);return R5.distPes3({x:%d,z:%d},{x:p[0],z:p[1]},G.H(%d,%d),G.H(p[0],p[1]))<=10})"%(IL,x,z,x,z)), True)
print('erros:', errs)
