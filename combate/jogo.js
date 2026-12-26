(function(){
'use strict';
var V=window.__V;if(!V)return;
var T=THREE,$=function(s){return document.querySelector(s)},stage=V.stage,M=V.M,C=V.C,cam=V.cam,scene=V.scene,renderer=V.renderer,LV=V.LV,PPU=V.PPU;
function H(x,z){return V.centerH(M[x][z])}
function tex(cvs){var t=new T.CanvasTexture(cvs);t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.encoding=T.sRGBEncoding;return t}
function espera(ms){return new Promise(function(r){setTimeout(r,ms)})}
carregarFolhas(function(){MINI5.carrega(iniciar)});   /* folhas prontas e as peças do editor de miniatura (etapa 5b) */
function iniciar(){
fxCarrega(function(){});   /* efeitos do PixelLab: carregam em paralelo; até lá não aparecem */
var F5=R5.FICHAS,MG=R5.MAGIAS;
var MAPA=V.mapa||{id:'vila'};   /* mapas de teste (mapas.js): elenco, luz, tempo e o que já começa no mapa */
function ajustaFicha(fi,d){if(!d.fi)return fi;var c=JSON.parse(JSON.stringify(fi));for(var k in d.fi)c[k]=d.fi[k];return c}

/* ======================================================= unidades */
var DEF=MAPA.def||[
 {id:'zarek',x:6,z:7,f:[1,0]},{id:'vesh',x:5,z:8,f:[1,0]},{id:'ilyra',x:4,z:7,f:[1,0]},{id:'senna',x:5,z:6,f:[1,0]},{id:'pip',x:3,z:7,f:[1,0]},
 {id:'goblin',n:'Goblin',x:10,z:7,f:[0,1]},{id:'goblin',n:'Goblin B',x:2,z:2,f:[0,1]},{id:'rask',x:13,z:2,f:[0,1]},
 {id:'zumbi',n:'Zumbi',x:12,z:7,f:[0,1]},{id:'zumbi',n:'Zumbi B',x:13,z:5,f:[0,1]}];
var SW=64/PPU,SH=64/PPU,PES=15/64;
var shadowTex=(function(){var c=document.createElement('canvas');c.width=16;c.height=16;var g=c.getContext('2d');g.fillStyle='rgba(10,6,20,.42)';for(var y=0;y<16;y++)for(var x=0;x<16;x++){var dx=(x-7.5)/7.5,dy=(y-7.5)/7.5;if(dx*dx+dy*dy<=1)g.fillRect(x,y,1,1)}return tex(c)})();
/* o grupo trocado em "Trocar personagem" fica guardado neste navegador (chave = herói de exemplo) */
var GRUPO={};try{GRUPO=JSON.parse(localStorage.getItem('vila.grupo')||'{}')||{}}catch(x){}
function guardaGrupo(){try{localStorage.setItem('vila.grupo',JSON.stringify(GRUPO))}catch(x){}}
/* a folha de um herói: o de exemplo usa a dele; o trocado é montado com as peças do editor (MINI5), com a arma da ficha */
function folhaDe(slot,cfg,fi){if(cfg)return MINI5.folha(MINI5.padrao(cfg,fi),(fi.magias||[]).length>0);return FOLHAS[slot]||FOLHAS[fi.vis]}
function fichaDoGrupo(k){if(!GRUPO[k])return null;try{return FICHA5.cria(GRUPO[k])}catch(x){delete GRUPO[k];return null}}
/* veste a unidade com a miniatura: as texturas de cada quadro */
function vesteSprite(u){if(u.tx)for(var a in u.tx)for(var b in u.tx[a])u.tx[a][b].forEach(function(x){x.dispose()});
 u.tx={};ANIMS.forEach(function(an){if(!u.F.q[an])return;u.tx[an]={};['DL','DR','UL','UR'].forEach(function(dd){u.tx[an][dd]=u.F.q[an][dd].map(tex)})})}
var U=DEF.map(function(d,i){
 /* mapa de teste: d.cfg monta a ficha de verdade pelo criador (classe, subclasse, nível), com o boneco montado com as peças do app */
 var troca=MAPA.def?(d.cfg?FICHA5.cria(d.cfg):null):fichaDoGrupo(d.id),cfgU=MAPA.def?d.cfg:GRUPO[d.id],fi=ajustaFicha(troca||F5[d.id],d),u={id:d.id,fi:fi,slot:d.id,F:troca?folhaDe(d.id,cfgU,fi):FOLHAS[d.id]||FOLHAS[fi.vis],name:d.n||fi.nome,cls:fi.classe,team:fi.time,x:d.x,z:d.z,f:d.f,i:i,cfg:MAPA.def&&d.cfg||null,
  hp:d.pv||fi.pv,hpMax:fi.pv,ef:{},rec:JSON.parse(JSON.stringify(fi.recursos||{})),slots:JSON.parse(JSON.stringify(fi.espacos||{})),slotsMax:fi.espacos||{},
  mortes:{s:0,f:0},pvt:0,dv:fi.nivel||0,turnoNum:0,reacao:true,anim:'idle',t0:0,cur:{an:'idle',d:'DL',k:0},phase:i*137};
 vesteSprite(u);
 u.mat=new T.SpriteMaterial({map:u.tx.idle.DL[0],alphaTest:.5});u.spr=new T.Sprite(u.mat);u.spr.center.set(.5,PES);u.spr.scale.set(SW,SH,1);u.spr.userData.u=u;u.spr.renderOrder=2;scene.add(u.spr);
 var sz=d.id==='zumbi'?.7:.62;u.sh=new T.Mesh(new T.PlaneGeometry(sz,sz),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));u.sh.rotation.x=-Math.PI/2;scene.add(u.sh);
 u.px=u.x;u.pz=u.z;u.py=H(u.x,u.z);defAlt(u,medeAlt(u.F));u.op=1;u.nivel={value:1};pontilha(u.mat,u.nivel,u.aura=novaAura());iniciaQtd(u);return u});
/* nível < 1: o pixel some quando o limiar de Bayer (4x4, no pixel da imagem) passa do nível */
/* aura (pedido do Gabriel, 15/12/2026): contorno de 1 pixel em volta do boneco, na cor do efeito (uAura.a = 0: sem contorno) */
function novaAura(){return {c:{value:new T.Vector4(0,0,0,0)},t:{value:new T.Vector2(.02,.02)}}}
function pontilha(mat,nivel,aura){aura=aura||novaAura();mat.__pont=1;mat.onBeforeCompile=function(sh){sh.uniforms.uNivel=nivel;sh.uniforms.uAura=aura.c;sh.uniforms.uTexel=aura.t;
 sh.fragmentShader='uniform float uNivel;uniform vec4 uAura;uniform vec2 uTexel;\nfloat bayer2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}\n'+sh.fragmentShader.replace('#include <alphatest_fragment>',
  '#ifdef USE_MAP\n if(uAura.a>0.&&diffuseColor.a<.5){float an=texture2D(map,vUv+vec2(uTexel.x,0.)).a+texture2D(map,vUv-vec2(uTexel.x,0.)).a+texture2D(map,vUv+vec2(0.,uTexel.y)).a+texture2D(map,vUv-vec2(0.,uTexel.y)).a;if(an>.5)diffuseColor=vec4(uAura.rgb,1.);}\n#endif\n#include <alphatest_fragment>\n if(uNivel<.999&&bayer2(.5*gl_FragCoord.xy)*.25+bayer2(gl_FragCoord.xy)>=uNivel)discard;')}}
function vivo(u){return !u.morto}
function consciente(u){return !u.morto&&u.hp>0&&!B5.tem(u.ef,'apaga')}
function podeAgir(u){return consciente(u)&&!u.ef.banido&&!B5.tem(u.ef,'incap')}
/* u enxerga o? (cego não vê ninguém; invisível não é visto) */
function rastreadoPor(o,u){return !!(o.ef.rastreado&&o.ef.rastreado.fonte===u&&!u.morto&&u.hp>0)}   /* Agulha Mental: u sabe onde o está; o não se esconde de u nem aproveita ser invisível contra u */
/* o está invisível aos olhos de u? Um lugar só, para atacar, se esconder, mirar e desenhar: Fogo das Fadas e Destruição Marcante anulam a invisibilidade
   para todos; Ver o Invisível e a Agulha Mental, só para quem as conjurou (u pode faltar: invisível para quem não tem nada disso) */
function invisivelPara(o,u){return !!o.ef.invisivel&&!o.ef.fadas&&!o.ef.brilha&&!(u&&(u.ef.verInv||rastreadoPor(o,u)))}
function ve(u,o){return !u.ef.cego&&!invisivelPara(o,u)&&enxergaLuz(u,o)}   /* etapa 5c: no escuro, sem visão no escuro nem percepção às cegas, não vê */
/* amedrontado: vê agora a fonte do medo? (sem fonte definida pelo mestre: sempre) */
function vendoMedo(u){var e=u.ef.amedrontado;if(!e)return false;return !e.fonte||(!e.fonte.morto&&ve(u,e.fonte)&&linhaDeVisao(u,e.fonte))}
/* enfeitiçado não mira mal em quem o enfeitiçou */
function enfeiticadoPor(u,o){return (!!u.ef.enfeiticado&&(u.ef.enfeiticado.fonte===o||(u.ef.enfeiticado.amigos&&u.ef.enfeiticado.fonte.team===o.team)))||indiferente(u,o)||(!!u.ef.sugerido&&u.ef.sugerido.ordem==='poupa'&&u.ef.sugerido.fonte.team===o.team)}
function inimigos(u){return U.filter(function(o){return o.team!==u.team&&vivo(o)})}
function aliados(u){return U.filter(function(o){return o.team===u.team&&vivo(o)})}
function fem(u){return !!u.fi.fem}
function oa(u){return fem(u)?'a':'o'}
function nomes(L){var n=L.map(function(o){return o.name});return n.length>1?n.slice(0,-1).join(', ')+' e '+n[n.length-1]:(n[0]||'')}

/* ======================================================= escondido
   Esconder: só fora da vista clara de todos os inimigos (atrás de casa, caixote, barril, copa de
   árvore). Escondido, os inimigos não sabem onde ele está: não miram nele, não fazem ataque de
   oportunidade, e o caminho deles passa pela casa dele (e esbarra). Deixa de estar escondido ao
   atacar, conjurar, sofrer dano, ficar à vista clara de um inimigo ou ser achado (Procurar). */
var verOcultos=false;try{verOcultos=localStorage.getItem('vila.ocultos')==='1'}catch(x){}
var verInvis=false;try{verInvis=localStorage.getItem('vila.invis')==='1'}catch(x){}   /* Opções → Invisíveis: desligado (padrão), o mestre não vê a criatura invisível do outro lado; quem tem a vez e os aliados dela a veem pontilhada */
function escondido(u){return !!u.ef.escondido}
function ocultoDe(o,time){return dentro(o)||(!!o.ef.escondido&&o.team!==time&&!(o.ef.rastreado&&o.ef.rastreado.fonte.team===time&&rastreadoPor(o,o.ef.rastreado.fonte)))}
/* engolido (ou dentro do corpo de quem o engoliu): fora do mapa, com cobertura total contra tudo o que vem de fora */
function dentro(o){return !!(o&&(o.engolidoPor||o.dentroDe||o.subterraneo||(o.ef&&o.ef.banido)))}
/* escavar: casa de terra ou grama (dá para cavar) */
function terraCava(x,z){var t=M[x][z];return /^(grass|flowers|dirtTop)$/.test(t.top)&&!t.tree&&!t.barrel&&!t.water}
/* na tela: 0 some, 1 meio transparente, 2 normal. Herói escondido os jogadores sempre veem;
   monstro escondido só aparece para o mestre (no turno dele, ou com a opção ligada) */
function sabemOnde(u){return inimigos(u).some(function(o){return consciente(o)&&(rastreadoPor(u,o)||(!u.subterraneo&&!!u.ef.invisivel&&!invisivelPara(u,o)))})}   /* alguém do outro lado enxerga o invisível (Ver o Invisível) ou sabe onde ele está (Agulha Mental) */
function mostraU(u){if(u.fora)return 0;if(u.subterraneo&&!u.morto)return u.team==='a'||verOcultos||(u===ativo&&!auto)||sabemOnde(u)?1:0;if(dentro(u))return 0;if(invisivelPara(u)&&!u.ef.escondido&&!u.morto)return verInvis||(u===ativo&&!auto)||(ativo&&!ativo.morto&&ativo.team===u.team)||sabemOnde(u)?1:0;if(!u.ef.escondido||u.morto)return 2;if(u.team==='a'||verOcultos||(u===ativo&&!auto))return 1;return 0}
function occVisto(x,z,time){var o=occ(x,z);return o&&!ocultoDe(o,time)?o:null}
function occTela(x,z){var o=occ(x,z);return o&&mostraU(o)>0?o:null}

/* ======================================================= linha de visão e cobertura
   Raios de 3 pontos do olho de quem olha até 9 pontos do corpo do alvo (3 alturas x 3 posições
   de lado). O terreno (casas, telhados, caixotes, poço, torre) e os objetos (tronco e copa das
   árvores, barris) cortam o raio. A altura do corpo é a do desenho.
   Mirar (ataque à distância, magia num inimigo): basta 1 raio livre (sem cobertura total).
   Ver claramente (para se esconder): mais de 1/4 do corpo agachado à vista. */
var visV=0,visC={},visN=0,OBST=null,obstV=-1,ALT_K=[.18,.5,.82],LADO=[-.22,0,.22];
function medeAlt(F){var row=F.q.idle._rowDL,top=49;for(var y=0;y<49&&top===49;y++)for(var x=0;x<64;x++)if(F.alfa[(row*64+y)*F.W+x]>100){top=y;break}return (49-top)/PPU}
function soloEm(x,z,a,b){var c=V.corners(M[x][z]);a=a<0?0:a>1?1:a;b=b<0?0:b>1?1:b;return (c[0]*(1-a)*(1-b)+c[1]*a*(1-b)+c[2]*a*b+c[3]*(1-a)*b)*LV}
function obstaculos(){if(OBST&&obstV===visV)return OBST;OBST=[];
 for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){var t=M[x][z],g=H(x,z)*LV;
  if(t.tree){var q=QUEIMADO[chave(x,z)];OBST.push({x:x+.5,z:z+.5,r:.13,y0:g,y1:g+(q?1.1:.62)});if(!q)OBST.push({x:x+.5,z:z+.5,r:.6,y0:g+.55,y1:g+2.4})}
  if(t.barrel)OBST.push({x:x+.5,z:z+.5,r:.36,y0:g,y1:g+1.05})}
 obstV=visV;return OBST}
/* trecho [t0, t1] do segmento (ax,az)+t(dx,dz), t de 0 a 1, dentro da casa (cx,cz); null se não cruza */
function segCaixa(ax,az,dx,dz,cx,cz){var t0=0,t1=1,P=[[ax,dx,cx],[az,dz,cz]];
 for(var i=0;i<2;i++){var o=P[i][0],d=P[i][1],c=P[i][2];if(Math.abs(d)<1e-9){if(o<c||o>c+1)return null;continue}
  var ta=(c-o)/d,tb=(c+1-o)/d;if(ta>tb){var tt=ta;ta=tb;tb=tt}t0=Math.max(t0,ta);t1=Math.min(t1,tb);if(t0>=t1)return null}
 return [t0,t1]}
function raioLivre(ax,ay,az,bx,by,bz,ign,ilus){   /* ign: não conta o obstáculo em que o raio começa (a luz de uma árvore em chamas) */
 var dx=bx-ax,dy=by-ay,dz=bz-az,x=Math.floor(ax),z=Math.floor(az),sx=dx>0?1:dx<0?-1:0,sz=dz>0?1:dz<0?-1:0;
 var tdx=sx?Math.abs(1/dx):1e9,tdz=sz?Math.abs(1/dz):1e9,tmx=sx>0?(x+1-ax)/dx:sx<0?(x-ax)/dx:1e9,tmz=sz>0?(z+1-az)/dz:sz<0?(z-az)/dz:1e9,t0=0;
 for(var g=0;g<64;g++){var t1=Math.min(tmx,tmz,1);
  for(var k=0;k<3;k++){var t=k===0?t0:k===1?(t0+t1)/2:t1;if(ay+dy*t<soloEm(x,z,ax+dx*t-x,az+dz*t-z)-.02)return false}
  if(t1>=1)break;
  if(tmx<tmz){x+=sx;t0=tmx;tmx+=tdx}else{z+=sz;t0=tmz;tmz+=tdz}
  if(x<0||z<0||x>=V.COLS||z>=V.ROWS)break}
 var ob=obstaculos(),L2=dx*dx+dz*dz;if(L2<1e-9)return true;
 for(var i=0;i<ob.length;i++){var o=ob[i],fx=ax-o.x,fz=az-o.z,b=2*(fx*dx+fz*dz),c=fx*fx+fz*fz-o.r*o.r,ds=b*b-4*L2*c;if(ds<=0||(ign&&c<0))continue;
  var sq=Math.sqrt(ds),te=Math.max(0,(-b-sq)/(2*L2)),tx=Math.min(1,(-b+sq)/(2*L2));if(te>=tx)continue;
  var ya=ay+dy*te,yb=ay+dy*tx;if(Math.max(ya,yb)>o.y0&&Math.min(ya,yb)<o.y1)return false}
 if(ilus)for(var j=0;j<ilus.length;j++){var q=ilus[j];
  if(q.cel){for(var m=0;m<q.cel.length;m++){var cx=q.cel[m][0],cz=q.cel[m][1];if(ax>=cx&&ax<=cx+1&&az>=cz&&az<=cz+1)continue;var sg=segCaixa(ax,az,dx,dz,cx,cz);if(!sg)continue;
   var yc=H(cx,cz)*LV,ys=ay+dy*sg[0],ye=ay+dy*sg[1];if(Math.max(ys,ye)>yc&&Math.min(ys,ye)<yc+q.alts[m])return false}continue}
  var qx=ax-(q.x+.5),qz=az-(q.z+.5),qb=2*(qx*dx+qz*dz),qc=qx*qx+qz*qz-.42*.42,qd=qb*qb-4*L2*qc;if(qd<=0||qc<0)continue;
  var qs=Math.sqrt(qd),q0=Math.max(0,(-qb-qs)/(2*L2)),q1=Math.min(1,(-qb+qs)/(2*L2));if(q0>=q1)continue;var y0=H(q.x,q.z)*LV,ya2=ay+dy*q0,yb2=ay+dy*q1;if(Math.max(ya2,yb2)>y0&&Math.min(ya2,yb2)<y0+q.alt)return false}
 return true}
/* fração do corpo do alvo que quem está em (ox,oz) enxerga (0 a 1); agach: alvo agachado */
function visaoP(ox,oz,oalt,tx,tz,talt,agach){if(ox===tx&&oz===tz)return 1;
 var bl=ilusoesQueTapam(ILV),k=ox+','+oz+','+oalt.toFixed(2)+'>'+tx+','+tz+','+talt.toFixed(2)+(agach?'a':'')+'#'+visV+(bl?'|'+bl.map(function(a){return a.id}).join(','):'');if(visC[k]!=null)return visC[k];
 if(++visN>8000){visC={};visN=0}
 var ax=ox+.5,az=oz+.5,bx=tx+.5,bz=tz+.5,dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),px=-dz/L,pz=dx/L;
 var ey=H(ox,oz)*LV+oalt*.9,gy=H(tx,tz)*LV,h=talt*(agach?.6:1),melhor=0;
 for(var e=0;e<3&&melhor<9;e++){var ex=ax+px*LADO[e],ez=az+pz*LADO[e],n=0;
  for(var a=0;a<3;a++)for(var l=0;l<3;l++)if(raioLivre(ex,ey,ez,bx+px*LADO[l],gy+h*ALT_K[a],bz+pz*LADO[l],false,bl))n++;
  if(n>melhor)melhor=n}
 return visC[k]=melhor/9}
function linhaDeVisao(a,b){return visaoDe(a,a.x,a.z,a.alt,b.x,b.z,b.alt,false)>0}
/* visaoP do ponto de vista de v: a Ilusão Menor tapa a visão de quem não sabe que ela é falsa */
var ILV=null;
function visaoDe(v,ox,oz,oalt,tx,tz,talt,ag){var a=ILV;ILV=v;try{return visaoP(ox,oz,oalt,tx,tz,talt,ag)}finally{ILV=a}}
/* Máscara da Natureza (elfa da floresta): ao lado de uma árvore viva, a folhagem basta */
function folhagem(u,p){if(!u.fi.mascara)return false;if(tempo!=='limpo')return true;   /* chuva forte, neve e névoa também valem para a Máscara da Natureza (etapa 5c) */
 for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){var x=p.x+dx,z=p.z+dz;if(x>=0&&z>=0&&x<V.COLS&&z<V.ROWS&&M[x][z].tree&&!QUEIMADO[chave(x,z)])return true}return false}
/* inimigos conscientes que veem u claramente (agachado); p: outra casa, para prever */
function vistoPor(u,p){p=p||u;var fol=folhagem(u,p);return inimigos(u).filter(function(o){if(rastreadoPor(u,o)&&consciente(o))return true;return !fol&&!(rt(u,'Furtividade Natural')&&atrasDeMaior(o,u,p))&&!invisivelPara(u,o)&&consciente(o)&&!o.ef.cego&&!(o.x===p.x&&o.z===p.z&&o!==u)&&enxergaLuz(o,p)&&visaoDe(o,o.x,o.z,o.alt,p.x,p.z,u.alt,true)>.25})}
function revela(h,msg,por){if(!h.ef.escondido)return false;delete h.ef.escondido;if(msg)log(msg);if(por&&mostraU(por)>0)flutua(por,'!','#ffd84a');orderBar();if(h===ativo&&auto&&h.team==='b')focoTurno(h);return true}
/* depois de cada passo (de qualquer um) e no começo do turno: quem ficou à vista clara é avistado */
function checaVisao(){if(typeof U!=='undefined'&&U&&U.length){sincSilencio();confereTeias();confereGarras();ventosApagam();confereOlhares()}confereVinculos();U.forEach(function(h){if(!h.ef.escondido||h.morto)return;if(h.hp<=0){delete h.ef.escondido;return}var v=vistoPor(h);
 if(v.length)revela(h,'<b>'+v[0].name+'</b> avista <b>'+h.name+'</b>'+(v.length>1?' (e '+nomes(v.slice(1))+' também)':'')+': '+(fem(h)?'ela':'ele')+' não está mais escondid'+oa(h)+'.',v[0])})}

/* ======================================================= seta, cursor, efeitos */
function arrowCv(col){var c=document.createElement('canvas');c.width=11;c.height=12;var g=c.getContext('2d');var rows=[[0,11],[1,9],[2,7],[3,5],[4,3],[5,1]];g.fillStyle=col;rows.forEach(function(r,i){g.fillRect(r[0],i+3,r[1],1)});g.fillRect(3,0,5,3);g.fillStyle='rgba(255,255,255,.9)';g.fillRect(4,0,1,3);g.fillRect(1,3,2,1);return c}
function outlined(c){var g=c.getContext('2d'),W=c.width,Hh=c.height,big=document.createElement('canvas');big.width=W+2;big.height=Hh+2;var gb=big.getContext('2d');gb.drawImage(c,1,1);
 var dd=gb.getImageData(0,0,W+2,Hh+2),a=dd.data,mm=new Uint8Array((W+2)*(Hh+2)),i,x,y,WW=W+2;for(i=0;i<mm.length;i++)mm[i]=a[i*4+3]>100?1:0;for(y=0;y<Hh+2;y++)for(x=0;x<WW;x++){i=y*WW+x;if(mm[i])continue;if((x>0&&mm[i-1])||(x<WW-1&&mm[i+1])||(y>0&&mm[i-WW])||(y<Hh+1&&mm[i+WW])){a[i*4]=26;a[i*4+1]=16;a[i*4+2]=32;a[i*4+3]=255}}gb.putImageData(dd,0,0);return big}
var turnArrow=new T.Sprite(new T.SpriteMaterial({map:tex(outlined(arrowCv('#ffd84a'))),alphaTest:.5,depthTest:false}));turnArrow.center.set(.5,0);turnArrow.scale.set(13/PPU,14/PPU,1);turnArrow.renderOrder=9;scene.add(turnArrow);
var curArrow=new T.Sprite(new T.SpriteMaterial({map:tex(outlined(arrowCv('#7fe0ff'))),alphaTest:.5,depthTest:false}));curArrow.center.set(.5,0);curArrow.scale.set(13/PPU,14/PPU,1);curArrow.renderOrder=9;curArrow.visible=false;scene.add(curArrow);
function bola(c1,c2,n){var c=document.createElement('canvas');c.width=c.height=n;var g=c.getContext('2d'),r=n/2;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var d=Math.hypot(x+.5-r,y+.5-r)/r;if(d<=1){g.fillStyle=d<.45?'#ffffff':d<.75?c2:c1;g.fillRect(x,y,1,1)}}return tex(c)}
function pedrinha(){var c=document.createElement('canvas');c.width=9;c.height=6;var g=c.getContext('2d'),P=['..aaaa...','.addbba..','adbbbbca.','abbbbccca','.accccca.','..aaaaa..'],C={a:'#2a2428',b:'#9c8e80',c:'#6a5e55',d:'#cfc3b2'};
 P.forEach(function(r,y){for(var x=0;x<9;x++)if(C[r[x]]){g.fillStyle=C[r[x]];g.fillRect(x,y,1,1)}});return c}
var TIRO={flecha:tex((function(){var c=document.createElement('canvas');c.width=9;c.height=3;var g=c.getContext('2d');g.fillStyle='#e8dcc0';g.fillRect(1,1,6,1);g.fillStyle='#d8d8e0';g.fillRect(7,0,1,3);g.fillRect(8,1,1,1);g.fillStyle='#c84a3a';g.fillRect(0,0,1,1);g.fillRect(0,2,1,1);return c})()),
 pedra:tex(pedrinha()),magia:bola('#5a3ad0','#a98bff',7),teia:bola('#8c8a9c','#f4f2fa',7),fogo:bola('#c8401a','#ffa030',7),gelo:bola('#3a8ad0','#bfe8ff',7),luz:bola('#d8b020','#fff3a0',7),acido:bola('#4a8a1a','#c8f060',7)};
var BRILHO={cura:bola('#2f9a4a','#9ff0a8',9),buff:bola('#c9a020','#fff0a0',9),sono:bola('#6a6aa8','#d0d0ff',9),nevoa:bola('#9aa0b8','#eef0ff',11)};
var EXPL=bola('#c03010','#ffb040',32);

/* ======================================================= casas destacadas */
function tileGeo(x,z,lift){var c=V.corners(M[x][z]),X0=V.WX(x),Z0=V.WZ(z),g=new T.BufferGeometry(),i=.04;
 g.setAttribute('position',new T.Float32BufferAttribute([X0+i,c[0]*LV+lift,Z0+i,X0+1-i,c[1]*LV+lift,Z0+i,X0+1-i,c[2]*LV+lift,Z0+1-i,X0+i,c[3]*LV+lift,Z0+1-i],3));g.setIndex([0,3,2,0,2,1]);return g}
function edgeGeo(x,z,lift){var c=V.corners(M[x][z]),X0=V.WX(x),Z0=V.WZ(z),g=new T.BufferGeometry(),i=.03;g.setAttribute('position',new T.Float32BufferAttribute([X0+i,c[0]*LV+lift,Z0+i,X0+1-i,c[1]*LV+lift,Z0+i,X0+1-i,c[2]*LV+lift,Z0+1-i,X0+i,c[3]*LV+lift,Z0+1-i],3));return g}
function cor(c,op){return [new T.MeshBasicMaterial({color:new T.Color(c).convertSRGBToLinear(),transparent:true,opacity:op,depthWrite:false,side:T.DoubleSide}),new T.LineBasicMaterial({color:new T.Color(c).convertSRGBToLinear(),transparent:true,opacity:.95})]}
var MAT={livre:cor('#5aa2ff',.16),livreT:cor('#ffa23a',.2),livreE:cor('#a07cff',.34),longe:cor('#ff4a3a',.2),mover:cor('#3b8cff',.42),teste:cor('#ffa23a',.48),alvo:cor('#ff4a3a',.5),aliado:cor('#4ad07a',.48),area:cor('#ff7a2a',.42),casa:cor('#b48cff',.45)};
var marcas=new T.Group();scene.add(marcas);
function limpaMarcas(){while(marcas.children.length)marcas.remove(marcas.children[0])}
function marca(x,z,tipo){var mm=MAT[tipo],a=new T.Mesh(tileGeo(x,z,.02),mm[0]);a.renderOrder=3;marcas.add(a);var l=new T.LineLoop(edgeGeo(x,z,.025),mm[1]);l.renderOrder=3;marcas.add(l)}
var hoverM=new T.LineBasicMaterial({color:new T.Color('#ffe066').convertSRGBToLinear()}),hoverL=null;

/* ======================================================= mapa para as regras */
function info(x,z){var t=M[x][z],fg=!!FOGO[x+','+z],gl=t.water&&magicoEm('gelo',x,z);return {terra:terraCava(x,z),h:H(x,z),andar:!!t.walk||!!gl,agua:!!t.water&&!gl,soTerra:!!magicoEm('terra',x,z)&&!/crate|roof/i.test(t.top)&&!gl&&!magicoEm('vinhas',x,z)&&!magicoEm('teia',x,z)&&!magicoEm('graxa',x,z)&&!magicoEm('granizo',x,z)&&!magicoEm('espinhos',x,z),dificil:/crate|roof/i.test(t.top)||!!gl||!!magicoEm('terra',x,z)||!!magicoEm('vinhas',x,z)||!!magicoEm('teia',x,z)||!!magicoEm('graxa',x,z)||!!magicoEm('granizo',x,z)||!!magicoEm('espinhos',x,z),obstaculo:!!(t.tree||t.barrel||(!t.walk&&!t.water)),fogo:fg||!!fogueiraEm(x,z)}}
function occ(x,z){for(var i=0;i<U.length;i++){var o=U[i];if(o.x===x&&o.z===z&&!o.morto&&!o.fora&&!dentro(o))return o}return null}
/* Altitude: u.ev = altura visual (mundo, suave). Voadores ficam a ELEV_VOO; quem levita sobe de verdade (ef.levita.alt, em níveis) */
var ELEV_VOO=1.15,ALT_LEVITA=8,ALT_MAX_LEVITA=24;
/* u.alt = altura dos olhos/do corpo para a visão; quem levita soma a altitude */
function defAlt(u,a){u.alt0=a;Object.defineProperty(u,'alt',{get:function(){return this.alt0+elevNiveis(this)*LV},set:function(v){this.alt0=v},configurable:true,enumerable:true})}
function noAr(u){return !!(u.ef.voo||(u.ef.levita&&u.ef.levita.alt>=1))}
function elevNiveis(u){return u.ef&&u.ef.levita?u.ef.levita.alt:0}
/* quem levita fica acima de uma área com esta altura em pés (teia, nuvem de adagas e espírito: 5), então ela não o alcança */
function acimaDe(u,pes){return elevNiveis(u)*R5.PE_NIVEL>=pes}
/* área com altura própria (`alt`, em pés): a onda do Maremoto tem 3 m e passa por baixo de quem levita mais alto */
function passaPorBaixo(mg,o){return !!(mg.area&&mg.area.alt&&acimaDe(o,mg.area.alt))}
function elevAlvo(u){return u.ef.levita?u.ef.levita.alt*LV:u.ef.voo?ELEV_VOO:0}
function altura(u){return H(u.x,u.z)+elevNiveis(u)}

/* ======================================================= deslocamento */
/* deslocamento em pés. Quem nada tem dois: a pé (modo 'terra') e nadando ('agua'); sem modo, o maior dos dois. O Totem do Alce soma só no de andar.
   Trocar de um para o outro desconta o que já andou (Livro do Jogador 2014): limites no caminho (caminhosDe). */
function deslocPes(u,modo){if(u.ef.carapaca||(u.ef.amedrontado&&u.ef.amedrontado.parado))return 0;if((u.ef.incapacitado&&u.ef.incapacitado.pedra)||u.ef.banido||u.ef.fingeMorte||u.ef.letargico||u.hp<=0||u.morto||(u.ef.incapacitado&&(u.ef.incapacitado.padrao||u.ef.incapacitado.olhar)))return 0;var pe=u.fi.desloc+(u.ef.cancao?10:0)+(u.ef.elixirRap?10:0)+(totemDe(u,'alce')?15:0)-(u.ef.retalhado?10:0)+(u.fi.emboscador&&u===ativo&&u.turnoNum===1?10:0),b0=modo==='cava'?(u.fi.escava||0):modo==='agua'?(u.fi.nado||0):modo==='terra'||!u.fi.nado?pe:Math.max(pe,u.fi.nado);if(!b0&&!u.ef.voo)return 0;var p=b0+(u.ef.passos?10:0)-(u.ef.lento?10:0)-(u.ef.agarradora?10:0);if(u.ef.voo)p=u.ef.voo.so?u.ef.voo.pes:Math.max(p,u.ef.voo.pes||60);if(u.ef.velocidade)p*=2;if(u.ef.lentidao)p=Math.floor(p/2);if(u.ef.abjurado)p=Math.floor(p/2);if(arrastaLento(u))p=Math.floor(p/2);return B5.desloc(u.ef,Math.max(0,p))}
function casas(u,modo){return Math.floor(deslocPes(u,modo)/R5.PE_CASA)}
/* quanto ainda dá para andar a pé e nadando: o que sobrou menos a diferença para o maior deslocamento (vezes as Disparadas) */
function limitesNado(u){if(u.subterraneo){var k0=1+(u.disparadas||0);return {terra:u.mov-(casas(u)-casas(u,'cava'))*k0,agua:-1}}if(!u.fi.nado||u.ef.voo||casas(u,'terra')===casas(u,'agua'))return null;var k=1+(u.disparadas||0),M=casas(u);return {terra:u.mov-(M-casas(u,'terra'))*k,agua:u.mov-(M-casas(u,'agua'))*k}}
/* o que a tela mostra para quem nada: o deslocamento e as casas de onde ele está agora (a pé na terra, nadando na água) */
function modoAqui(u){return u.fi.nado&&!u.ef.voo&&!u.subterraneo?(M[u.x][u.z].water?'agua':'terra'):undefined}
function movAqui(u){var ln=modoAqui(u)&&limitesNado(u);return Math.max(0,ln?ln[modoAqui(u)]:u.mov)}
/* traços das criaturas (etapa 5): Táticas de Matilha, sentidos aguçados, Pés Firmes, Voo Rasante, Frenesi de Sangue... */
function rt(u,n){return !!(u.fi.tracosR&&u.fi.tracosR.indexOf(n)>=0)}
/* etapa 17: vantagens de raça nas salvaguardas, pelo que a salvaguarda é contra */
function vantRaca(u,atr,titulo){var p=[],m=CONJ&&CONJ.m,cond=m&&m.condAlvo&&m.condAlvo.k||'',t=(titulo||'')+' '+cond;
 var medo=/amedront|medo|aterror|presença/i.test(t),enf=/enfeiti|encant|hipn/i.test(t),ven=/venen/i.test(t)||m&&m.tipo==='veneno',menteA=atr==='int'||atr==='sab'||atr==='car';
 if(medo&&rt(u,'Bravura'))p.push('Bravura');if((ven||/paralis/i.test(t))&&rt(u,'Resistência de Leviatã'))p.push('Resistência de Leviatã');if(enf&&rt(u,'Ancestral Feérico'))p.push('Ancestral Feérico');
 if(ven&&(rt(u,'Resiliência Anã')||rt(u,'Resiliência Duergar')||rt(u,'Resiliência dos Robustos')))p.push('resistência a veneno');
 if((medo||enf)&&(rt(u,'Prontidão Marcial')||rt(u,'Disciplina Mental')))p.push('disciplina');
 if(m&&menteA&&rt(u,'Esperteza Gnômica'))p.push('Esperteza Gnômica');if(m&&rt(u,'Resistência à Magia'))p.push('Resistência à Magia');return p}
/* Sortudo (halfling): um 1 no d20 é rolado de novo */
function sortudo(u,r){if(r.v!==1||!rt(u,'Sortudo'))return r;var v=R5.d(20);log(u.name+' é sortud'+oa(u)+': rola o 1 de novo ('+v+').');return {v:v,dados:[1,v]}}
function tal(u,k){return !!(u&&u.fi&&u.fi.talentos&&u.fi.talentos.indexOf(k)>=0)}
function temTraco(u,k){return !!(u.fi.tracos&&u.fi.tracos.indexOf(k)>=0)}
/* Percepção passiva contra quem se esconde (h): pelo livro, vantagem no teste vale +5 e desvantagem, -5 (uma anula a outra). A favor: sentidos aguçados e a
   Sabedoria da Coruja (Aprimorar Habilidade); contra: penumbra (Percepção pela visão) e o que atrapalha testes de Sabedoria (veneno, medo, exaustão, Bruxaria) */
function motivosPercep(o,h){var pen=h?obscuroPara(o,h):'';return {pos:temTraco(o,'agucado')?['sentidos aguçados']:[],neg:pen?[pen]:[]}}
function ppDe(o,h){return o.fi.pp+5*motivosTeste(o,'sab',motivosPercep(o,h),true).v}
/* Armadura Arcana (sem armadura): a CA base vira 13 + Destreza (o escudo continua somando); fica a maior */
function caArcana(u){return Math.max(u.fi.ca,13+R5.mod(u.fi.atr.des)+(u.fi.escudo?2:0))}
function ca(u){var c=(u.ef.armaduraArcana&&!u.fi.armadura?caArcana(u):u.fi.ca)+(u.ef.velocidade?2:0)+(u.ef.escudoArcano?5:0)+(u.ef.escudoFe?2:0)-(u.ef.lentidao?2:0)+(u.ef.vinculo&&vinculoOk(u)?1:0)+(auraSelvagem(u)?1:0)+(u.ef.cancao?u.fi.arc.int:0)+(u.ef.elixirRes?1:0)+(u.ef.trocaCA?u.ef.trocaCA.n:0)+(u.ef.evasivo?u.ef.evasivo.n:0)+(u.ef.aparaKensei?2:0)+(u.ef.carapaca?4:0);return u.ef.peleArvore?Math.max(16,c):c}
/* salto em distância, em pés: com corrida (3 m andados antes) e parado. A magia Salto triplica; o Totem do Tigre soma 3 m */
function saltoPes(u){var x=(u.ef.salto?3:1)*(u.ef.passoVento?2:1),t=(totemDe(u,'tigre')?10:0)+(u.ef.atleta?10:0),b=(u.fi.saltoCorrida||u.fi.saltoFixo||(u.fi.atr&&u.fi.atr.for)||0)*x;return {corrida:b+t+(u.fi.saltoLadrao||0),parado:(u.fi.saltoFixo!=null?u.fi.saltoFixo*x:Math.floor(b/2))+t}}
/* o mapa como u o conhece: espinhos que ele sabe que existem pesam no caminho como fogo */
function infoDe(u){if(noAr(u)||!MAGICO.some(function(a){return a.tipo==='espinhos'&&sabeEsp(u,a)}))return info;
 return function(x,z){var t=info(x,z),a=espinhosEm(x,z);if(a&&sabeEsp(u,a))t.fogo=true;return t}}
function caminhosDe(u,op){if(u.gruda||(u.ef.levita&&u.ef.levita.alt>0))return {};var ln=limitesNado(u),sp=saltoPes(u);return R5.caminhos({pedra:rt(u,'Caminhar na Terra'),vento:custoVento(u),dificil:dificilArea(u),meio:meioNaAura(u),soSalto:!!(op&&op.soSalto),x:u.x,z:u.z,time:u.team,mov:u.mov,lim:ln,cava:!!u.subterraneo,voa:!!u.ef.voo,aranha:!!(u.ef.aranha||u.fi.escalada||temTraco(u,'escala')),nada:!!u.fi.nado,saltoParado:sp.parado,ladra:!!u.fi.escaladaLadra,rasteja:!!u.ef.caido,medo:vendoMedo(u)&&u.ef.amedrontado.fonte||null,salto:sp.corrida,semSalto:arrastando(u).length>0},infoDe(u),function(x,z){var o=occ(x,z);if(!o||o===u||!(o.hp>0||o.team==='a')||ocultoDe(o,u.team))return null;return passaPor(u,o)?{time:u.team}:o},V.COLS,V.ROWS)}
/* Agilidade Halfling: passa (sem parar) pelo espaço de quem é maior, mesmo inimigo */
function passaPor(u,o){return o.team!==u.team&&rt(u,'Agilidade Halfling')&&tamN(o)>tamN(u)}
/* Furtividade Natural (halfling pés-leves): uma criatura maior ao lado, na linha até quem olha, esconde */
function atrasDeMaior(o,u,p){var dx=o.x-p.x,dz=o.z-p.z,l=dx*dx+dz*dz;return !!l&&U.some(function(c){if(c===o||c===u||c.morto||c.fora||dentro(c)||tamN(c)<=tamN(u))return false;var cx=c.x-p.x,cz=c.z-p.z;if(Math.max(Math.abs(cx),Math.abs(cz))!==1)return false;var t=(cx*dx+cz*dz)/l;return t>0&&t<1&&Math.abs(cx*dz-cz*dx)/Math.sqrt(l)<=.5})}

/* ======================================================= dados na tela e registro */
var rapido=false,reg=$('#reg'),gaveta=$('#gaveta'),bLog=$('#bLog');
function log(html,cls){var li=document.createElement('li');li.innerHTML=html;if(cls)li.className=cls;reg.appendChild(li);while(reg.children.length>150)reg.removeChild(reg.firstChild);
 if(gaveta.classList.contains('aberta'))reg.scrollTop=reg.scrollHeight}
var dado=$('#dado'),dadoT=null;
/* cada dado com a sua forma: d4 triângulo, d6 quadrado, d8 losango, d10 pipa, d12 pentágono, d20 hexágono */
var FORMA={4:'<polygon points="16,2.5 30.5,28.5 1.5,28.5"/>',6:'<rect x="3" y="3" width="26" height="26" rx="5"/>',8:'<polygon points="16,1.5 30.5,16 16,30.5 1.5,16"/>',10:'<polygon points="16,1.5 30.5,12.5 16,30.5 1.5,12.5"/>',12:'<polygon points="16,1.5 30.6,12.1 25,29.4 7,29.4 1.4,12.1"/>',20:'<polygon points="8.5,2 23.5,2 30.5,16 23.5,30 8.5,30 1.5,16"/>'};
function chip(v,f,cls){return '<span class="dd d'+f+(cls?' '+cls:'')+'" data-f="'+f+'" data-v="'+v+'"><svg viewBox="0 0 32 32" aria-hidden="true">'+(FORMA[f]||FORMA[6])+'</svg><b>'+v+'</b></span>'}
/* mostra uma rolagem: {titulo, linhas:[{rot, chips:[{v,f,cls}], resto, fim, cls}]}
   o d20 rola grande no meio da tela (como no BG3); depois a janela encolhe para o canto de cima e fica lá até a próxima */
var cartaoD=$('#ultimo'),ultR=null;
function d20g(v,cls){return '<span class="d20g'+(cls?' '+cls:'')+'" data-f="20" data-v="'+v+'"><svg viewBox="0 0 66 66" aria-hidden="true"><polygon class="f" points="33,2 60,17.5 60,48.5 33,64 6,48.5 6,17.5"/><polygon class="c" points="33,16 51,46 15,46"/><path class="l" d="M33 16L6 17.5M33 16L33 2M33 16L60 17.5M51 46L60 17.5M51 46L60 48.5M51 46L33 64M15 46L33 64M15 46L6 48.5M15 46L6 17.5"/></svg><b>'+v+'</b></span>'}
function linhaHTML(l,grande){var dd=l.chips.map(function(c){return grande&&c.f===20?d20g(c.v,c.cls):chip(c.v,c.f,c.cls)}).join('');
 if(grande)return '<div class="l1"><div class="dados">'+dd+'</div><span class="dr">'+l.rot+'</span><span class="dm">'+(l.resto||'')+'</span><b class="dv '+(l.cls||'')+'">'+(l.fim||'')+'</b></div>';
 return '<div class="dl"><span class="dr">'+l.rot+'</span>'+dd+'<span class="dm">'+(l.resto||'')+'</span><b class="dv '+(l.cls||'')+'">'+(l.fim||'')+'</b></div>'}
function mostra(r){
 clearTimeout(dadoT);try{dado.getAnimations().forEach(function(a){a.cancel()})}catch(x){}dado.style.cssText='';dado.hidden=false;
 var l0=r.linhas[0],grande=r.linhas.length<=3&&!!l0&&l0.chips.some(function(c){return c.f===20});
 dado.innerHTML='<div class="dt">'+r.titulo+'</div>'+r.linhas.map(function(l,i){return linhaHTML(l,grande&&i===0)}).join('');
 var els=[].slice.call(dado.querySelectorAll('.dd,.d20g')),vs=dado.querySelectorAll('.dv'),t0=performance.now(),dur=rapido?300:(grande?860:560);
 els.forEach(function(e){e.classList.add('rola')});[].forEach.call(vs,function(e){e.style.visibility='hidden'});
 (function gira(){var q=performance.now()-t0;els.forEach(function(e){e.lastChild.textContent=q<dur*.92?1+Math.floor(Math.random()*(+e.dataset.f)):e.dataset.v});
  if(q<dur)requestAnimationFrame(gira);else{[].forEach.call(vs,function(e){e.style.visibility=''});
   var big=grande&&dado.querySelector('.d20g:not(.off)');if(big){var c=/CR[IÍ]TICO/i.test(l0.fim)?'crit':l0.cls==='ok'?'ok':l0.cls==='no'?'no':'';if(c)big.classList.add(c)}}})();
 ultR=r;
 return espera(rapido?600:(grande?1550:1250)).then(function(){dadoT=setTimeout(encolhe,rapido?100:380)});
}
function limpaTxt(s){return String(s==null?'':s).replace(/<[^>]+>/g,'')}
function cartaoHTML(r){var L=r.linhas.length>4?r.linhas.slice(0,3):r.linhas;return '<div class="ut"><span>'+limpaTxt(r.titulo)+'</span>'+ic('registro')+'</div>'+L.map(function(l){return '<div class="ul">'+l.chips.slice(0,4).map(function(c){return chip(c.v,c.f,c.cls)}).join('')+'<span class="rr">'+l.rot+'</span><span class="rs">'+limpaTxt(l.resto)+'</span><b class="r '+(l.cls||'')+'">'+limpaTxt(l.fim)+'</b></div>'}).join('')+(r.linhas.length>4?'<div class="ul mais">e mais '+(r.linhas.length-3)+' (toque para ver o registro)</div>':'')}
function encolhe(){if(!ultR||dado.hidden)return;var r=ultR;cartaoD.innerHTML=cartaoHTML(r);cartaoD.hidden=false;cartaoD.style.visibility='hidden';
 var st=stage.getBoundingClientRect(),a=dado.getBoundingClientRect(),b=cartaoD.getBoundingClientRect();
 if(!dado.animate||!a.width){dado.hidden=true;cartaoD.style.visibility='';arranjo();return}
 dado.style.left=(a.left-st.left)+'px';dado.style.top=(a.top-st.top)+'px';dado.style.transform='none';dado.style.transformOrigin='0 0';
 var an=dado.animate([{transform:'translate(0,0) scale(1,1)',opacity:1},{transform:'translate('+(b.left-a.left)+'px,'+(b.top-a.top)+'px) scale('+(b.width/a.width)+','+(b.height/a.height)+')',opacity:.1}],{duration:rapido?200:360,easing:'cubic-bezier(.45,0,.2,1)'});
 an.onfinish=function(){dado.hidden=true;dado.style.cssText='';cartaoD.style.visibility='';cartaoD.classList.remove('chega');void cartaoD.offsetWidth;cartaoD.classList.add('chega');arranjo()}}
cartaoD.onclick=function(){abreGaveta(true)};
cartaoD.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();abreGaveta(true)}};
/* ======================================================= números de dano: fonte em pixel desenhada para a prévia,
   contorno escuro e o quique dos RPGs táticos (sobe, cai e quica duas vezes); palavras sobem devagar */
var DIG={"0":[".#####.","##...##","##...##","##...##","##...##","##...##","##...##","##...##","##...##",".#####."],"1":["...##..","..###..",".####..","...##..","...##..","...##..","...##..","...##..","...##..",".######"],"2":[".#####.","##...##",".....##",".....##","....##.","...##..","..##...",".##....","##.....","#######"],"3":[".#####.","##...##",".....##",".....##","..####.",".....##",".....##",".....##","##...##",".#####."],"4":["....##.","...###.","..####.",".##.##.","##..##.","##..##.","#######","....##.","....##.","....##."],"5":["#######","##.....","##.....","######.",".....##",".....##",".....##",".....##","##...##",".#####."],"6":["..####.",".##....","##.....","##.....","######.","##...##","##...##","##...##","##...##",".#####."],"7":["#######",".....##",".....##","....##.","....##.","...##..","...##..","..##...","..##...","..##..."],"8":[".#####.","##...##","##...##","##...##",".#####.","##...##","##...##","##...##","##...##",".#####."],"9":[".#####.","##...##","##...##","##...##","##...##",".######",".....##",".....##","....##.",".####.."]},LET={"A":[".###.","#...#","#...#","#####","#...#","#...#","#...#"],"B":["####.","#...#","#...#","####.","#...#","#...#","####."],"C":[".###.","#...#","#....","#....","#....","#...#",".###."],"D":["####.","#...#","#...#","#...#","#...#","#...#","####."],"E":["#####","#....","#....","####.","#....","#....","#####"],"F":["#####","#....","#....","####.","#....","#....","#...."],"G":[".###.","#...#","#....","#.###","#...#","#...#",".###."],"H":["#...#","#...#","#...#","#####","#...#","#...#","#...#"],"I":["###",".#.",".#.",".#.",".#.",".#.","###"],"J":["..###","...#.","...#.","...#.","...#.","#..#.",".##.."],"K":["#...#","#..#.","#.#..","##...","#.#..","#..#.","#...#"],"L":["#....","#....","#....","#....","#....","#....","#####"],"M":["#...#","##.##","#.#.#","#.#.#","#...#","#...#","#...#"],"N":["#...#","##..#","##..#","#.#.#","#..##","#..##","#...#"],"O":[".###.","#...#","#...#","#...#","#...#","#...#",".###."],"P":["####.","#...#","#...#","####.","#....","#....","#...."],"Q":[".###.","#...#","#...#","#...#","#.#.#","#..#.",".##.#"],"R":["####.","#...#","#...#","####.","#.#..","#..#.","#...#"],"S":[".####","#....","#....",".###.","....#","....#","####."],"T":["#####","..#..","..#..","..#..","..#..","..#..","..#.."],"U":["#...#","#...#","#...#","#...#","#...#","#...#",".###."],"V":["#...#","#...#","#...#","#...#",".#.#.",".#.#.","..#.."],"W":["#...#","#...#","#...#","#.#.#","#.#.#","##.##","#...#"],"X":["#...#","#...#",".#.#.","..#..",".#.#.","#...#","#...#"],"Y":["#...#","#...#",".#.#.","..#..","..#..","..#..","..#.."],"Z":["#####","....#","...#.","..#..",".#...","#....","#####"],"!":["#","#","#","#","#",".","#"],"?":[".###.","#...#","....#","...#.","..#..",".....","..#.."],".":[".",".",".",".",".",".","#"],",":[".",".",".",".",".","#","#"],":":[".",".","#",".",".","#","."],"-":["....","....","....","####","....","....","...."],"+":[".....","..#..","..#..","#####","..#..","..#..","....."],"'":["#","#",".",".",".",".","."]," ":["..","..","..","..","..","..",".."]},ACENTO={"´":["..#","#.."],"`":["#..","..#"],"^":[".#.","#.#"],"~":["##.#","#.##"]},COMP={"Á":["A","´"],"À":["A","`"],"Â":["A","^"],"Ã":["A","~"],"É":["E","´"],"Ê":["E","^"],"Í":["I","´"],"Ó":["O","´"],"Ô":["O","^"],"Õ":["O","~"],"Ú":["U","´"],"Ü":["U","^"]};
var numsEl=$('#nums'),POPS=[];
function linhas(H,W){var m=[];for(var y=0;y<H;y++)m.push(new Uint8Array(W));return m}
function mascaraNum(s){var m=linhas(10,Math.max(1,s.length*8-1));for(var i=0;i<s.length;i++){var g=DIG[s.charAt(i)];if(!g)continue;for(var y=0;y<10;y++)for(var x=0;x<7;x++)if(g[y].charAt(x)==='#')m[y][i*8+x]=1}return m}
function mascaraTxt(s){var bl=[];
 for(var i=0;i<s.length;i++){var ch=s.charAt(i),base=ch,ac=null,ced=false;if(COMP[ch]){base=COMP[ch][0];ac=COMP[ch][1]}if(ch==='Ç'){base='C';ced=true}
  var g=LET[base]||LET['?'],w=g[0].length,b=linhas(12,w),y,x;
  for(y=0;y<7;y++)for(x=0;x<w;x++)if(g[y].charAt(x)==='#')b[y+3][x]=1;
  if(ac){var a=ACENTO[ac],aw=a[0].length,ox=Math.floor((w-aw)/2)+(ac==='´'&&w>=5?1:0);for(y=0;y<2;y++)for(x=0;x<aw;x++)if(a[y].charAt(x)==='#'&&ox+x>=0&&ox+x<w)b[y][ox+x]=1}
  if(ced){b[10][2]=1;b[11][1]=1;b[11][2]=1}
  bl.push(b)}
 var W=-1;bl.forEach(function(b){W+=b[0].length+1});var m=linhas(12,Math.max(1,W)),x0=0;
 bl.forEach(function(b){var w=b[0].length;for(var y=0;y<12;y++)for(var x=0;x<w;x++)if(b[y][x])m[y][x0+x]=1;x0+=w+1});return m}
function rgb(c){c=c.replace('#','');if(c.length===3)c=c.replace(/./g,'$&$&');var n=parseInt(c,16);return [n>>16&255,n>>8&255,n&255]}
var PAL={branco:[[255,255,255],[238,242,255],[205,214,240],[170,182,222]],cura:[[232,255,214],[176,244,150],[118,220,104],[70,178,88]],vermelho:[[255,226,216],[255,160,142],[236,104,88],[196,64,56]]};
function rampa(c){var b=rgb(c);function mix(k){return b.map(function(v){return Math.round(v+(255-v)*k)})}return [mix(.6),mix(.28),b,b.map(function(v){return Math.round(v*.74)})]}
function pintaMascara(m,pal,palavra){var H=m.length,W=m[0].length,cv=document.createElement('canvas');cv.width=W+2;cv.height=H+2;
 var g=cv.getContext('2d'),im=g.createImageData(W+2,H+2),d=im.data,borda=[22,15,30],x,y,dx,dy;
 function put(px,py,c){var i=(py*(W+2)+px)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
 for(y=0;y<H;y++)for(x=0;x<W;x++)if(m[y][x])for(dy=-1;dy<=1;dy++)for(dx=-1;dx<=1;dx++)put(x+1+dx,y+1+dy,borda);
 for(y=0;y<H;y++){var t=palavra?Math.max(0,Math.min(1,(y-3)/6)):y/(H-1),k=t<.3?0:t<.6?1:t<.8?2:3;for(x=0;x<W;x++)if(m[y][x])put(x+1,y+1,pal[k])}
 g.putImageData(im,0,0);return cv}
function flutua(u,txt,c){if(u&&u.fi&&mostraU(u)===0)return;var s=String(txt),num=/^[-+]?\d+$/.test(s),cv;
 if(num){var cura=s.charAt(0)==='+';cv=pintaMascara(mascaraNum(s.replace(/^[-+]/,'')),cura?PAL.cura:(c?PAL.vermelho:PAL.branco),false)}
 else cv=pintaMascara(mascaraTxt(s.toUpperCase()),rampa(c||'#ffffff'),true);
 cv.setAttribute('aria-hidden','true');numsEl.appendChild(cv);POPS.push({u:u,el:cv,w:cv.width,h:cv.height,num:num,t0:performance.now(),px:0})}
function quique(t){var v=118,g=640;for(var i=0;i<3;i++){var T=2*v/g;if(t<T)return v*t-g*t*t/2;t-=T;v*=.42}return 0}
function animaPops(){if(!POPS.length)return;var W=stage.clientWidth,Hh=stage.clientHeight,PX=C.PX,agora=performance.now(),porU=[];
 POPS=POPS.filter(function(o){if(agora-o.t0>=1450){o.el.remove();return false}return true});
 POPS.forEach(function(o){var L=null;for(var i=0;i<porU.length;i++)if(porU[i].u===o.u)L=porU[i].L;if(!L){L=[];porU.push({u:o.u,L:L})}L.push(o)});
 porU.forEach(function(g){var u=g.u,L=g.L;L.sort(function(a,b){return a.num===b.num?a.t0-b.t0:(a.num?-1:1)});
  vtmp.set(u.spr.position.x,u.spr.position.y+(49-u.F.top+3)/PPU,u.spr.position.z).project(cam);
  var sx=(vtmp.x+1)/2*W,sy=(1-vtmp.y)/2*Hh,base=0;
  L.forEach(function(o){var q=(agora-o.t0)/1000,dy=Math.round(o.num?quique(q):Math.min(4,q*30));
   if(o.px!==PX){o.el.style.width=o.w*PX+'px';o.el.style.height=o.h*PX+'px';o.px=PX}
   var x=Math.round((sx-o.w*PX/2)/PX)*PX,y=Math.round(sy/PX-o.h-base-dy)*PX;
   o.el.style.transform='translate('+x+'px,'+y+'px)';o.el.style.opacity=q<1.2?1:Math.max(0,(1.45-q)/.25);base+=o.h-2})})}
function brilho(u,tipo){var s=new T.Sprite(new T.SpriteMaterial({map:BRILHO[tipo],alphaTest:.5,depthTest:false}));s.renderOrder=8;scene.add(s);var t0=performance.now();
 (function f(n){var q=(n-t0)/650;if(q>=1){scene.remove(s);return}var k=(1+q*1.6)*9/PPU;s.scale.set(k,k,1);s.position.set(u.spr.position.x,u.spr.position.y+(30+q*14)/PPU,u.spr.position.z);requestAnimationFrame(f)})(t0)}
function explosao(x,z,raio){var s=new T.Sprite(new T.SpriteMaterial({map:EXPL,transparent:true,depthTest:false}));s.renderOrder=8;scene.add(s);var t0=performance.now(),p=new T.Vector3(V.WX(x)+.5,H(x,z)*LV+.4,V.WZ(z)+.5);
 return new Promise(function(res){(function f(n){var q=(n-t0)/560;if(q>=1){scene.remove(s);res();return}var k=(.4+q)*raio*2;s.scale.set(k,k*.8,1);s.position.copy(p);s.material.opacity=q<.6?1:(1-q)/.4;requestAnimationFrame(f)})(t0)})}

/* ======================================================= efeitos do PixelLab
   Folhas animadas feitas no VFX do PixelLab (bola de fogo, projéteis, impactos, cura, reforço, condições).
   Cada uma: quadros w x h em colunas, fps, ponto de âncora (ax, ay) e se repete (loop). Os quadros vazios
   no fim de um efeito de uma vez são cortados. Desenhados por cima de tudo, 1 pixel do efeito = 1 pixel do boneco. */
var FXT={},fxVivos=[];
function fxCarrega(pronto){var nomes=Object.keys(window.FX||{}),falta=nomes.length;if(!falta){pronto();return}
 nomes.forEach(function(k){var m=FX[k],img=new Image();img.onload=img.onerror=function(){var L=[];
  if(img.width){for(var i=0;i<m.n;i++){var c=document.createElement('canvas');c.width=m.w;c.height=m.h;var g=c.getContext('2d');g.drawImage(img,(i%m.cols)*m.w,Math.floor(i/m.cols)*m.h,m.w,m.h,0,0,m.w,m.h);
   if(!m.loop&&i>0){var d=g.getImageData(0,0,m.w,m.h).data,vazio=true;for(var j=3;j<d.length;j+=4)if(d[j]){vazio=false;break}if(vazio)break}
   L.push(tex(c))}}
  if(L.length)FXT[k]=L;if(--falta===0)pronto()};img.src=m.src})}
/* toca um efeito com a âncora em pos; o.loop, o.tinta (cor que multiplica), o.rot (radianos na tela), o.segue (função da posição) */
function fx(nome,pos,o){o=o||{};var m=window.FX&&FX[nome],L=FXT[nome];if(!m||!L)return {fim:Promise.resolve(),para:function(){},s:null};
 var mat=new T.SpriteMaterial({map:L[0],transparent:true,depthTest:false,depthWrite:false});if(o.tinta)mat.color.set(o.tinta);if(o.rot)mat.rotation=o.rot;
 var sp=new T.Sprite(mat);sp.center.set(m.ax/m.w,1-m.ay/m.h);sp.scale.set(m.w/PPU,m.h/PPU,1);sp.renderOrder=o.ordem||9;sp.position.copy(pos);scene.add(sp);
 var h={s:sp,m:m,L:L,t0:performance.now(),loop:o.loop!=null?o.loop:m.loop,segue:o.segue,feito:false};
 h.fim=new Promise(function(r){h.res=r});
 h.para=function(){if(h.feito)return;h.feito=true;scene.remove(sp);var i=fxVivos.indexOf(h);if(i>=0)fxVivos.splice(i,1);h.res()};
 fxVivos.push(h);return h}
function animaFX(n){fxVivos.slice().forEach(function(h){var k=Math.max(0,Math.floor((n-h.t0)/1000*h.m.fps));   /* o quadro do rAF pode começar antes do efeito nascer */
 if(!h.loop&&k>=h.L.length){h.para();return}
 h.s.material.map=h.L[k%h.L.length];if(h.segue)h.s.position.copy(h.segue())})}
/* projétil: anda de a até b virado para onde vai (o desenho voa para a direita) */
function voo(nome,a,b){var h=fx(nome,a,{loop:true});if(!h.s)return Promise.resolve();
 var A=a.clone().project(cam),B=b.clone().project(cam),r=stage.getBoundingClientRect();h.s.material.rotation=Math.atan2((B.y-A.y)*r.height,(B.x-A.x)*r.width);
 var t0=performance.now(),dur=Math.max(200,a.distanceTo(b)*85);
 return new Promise(function(fim){(function f(n){var q=Math.max(0,Math.min(1,(n-t0)/dur));h.s.position.lerpVectors(a,b,q);if(q<1)requestAnimationFrame(f);else{h.para();fim()}})(t0)})}
var PROJ={fogo:'fogo_proj',gelo:'gelo_proj',luz:'luz_proj',magia:'missil'},IMPACTO={fogo:'fogo_hit',gelo:'gelo_hit',luz:'luz_hit',magia:'arcano_hit'};
var TINTA={crepusculo:'#b090e0',alterar:'#9ce0b0',fantasma:'#c08aff',calmo:'#ffc0d8',laminaSombria:'#9a6ad8',ventoProt:'#e8f4ff',levita:'#bfe4ff',terrenado:'#ffe060',aprimorado:'#ffd08a',passosSP:'#9fb8a8',rastreado:'#ffb0e8',vinculo:'#ffe08a',sopro:'#ffb070',espelho:'#d8c8ff',laminaFogo:'#ff9a4a',aumentado:'#ffd08a',protVeneno:'#9ce07a',chicote:'#c9b0f0',nublar:'#b8c0d8',visaoEscuro:'#d0b0ff',brilha:'#ffe08a',enfraquecido:'#a88860',peleArvore:'#c8a070',verInv:'#c8e0ff',zefiro:'#c8f0ff',perdicao:'#9a6ad8',escudoFe:'#fff3a0',favorDivino:'#ffe08a',armaduraArcana:'#b9d4ff',escudo:'#b9d4ff',bencao:'#ffe08a',velocidade:'#ffe24a',voo:'#a8dcff',passos:'#8af08a',aranha:'#c8a0ff',recuo:'#80f0e0',salto:'#a0f0a0',protecaoBM:'#fff3c0',santuario:'#fff6d8',molhado:'#6fb4ff',eloBestial:'#c8f0a0'};
function pes(u){return u.spr.position.clone()}
function cintura(u){return new T.Vector3(u.spr.position.x,u.spr.position.y+(49-u.F.top)*.32/PPU,u.spr.position.z)}
function noChao(x,z){return new T.Vector3(V.WX(x)+.5,H(x,z)*LV+.02,V.WZ(z)+.5)}
/* condições que ficam no boneco enquanto duram: dormindo (Zzz), paralisado (runas), marcado (alvo no chão) */
var STATUS=[['dormindo','zzz',peito],['inconsciente','zzz',peito],['paralisado','runas',cintura],['marca','marca',pes]];
function fxStatus(){U.forEach(function(u){u.fxs=u.fxs||{};STATUS.forEach(function(st){if(!FXT[st[1]])return;var tem=(!!u.ef[st[0]]&&!u.morto&&u.hp>0||(st[0]==='marca'&&!!u.ef.marca&&!u.morto))&&mostraU(u)>0,h=u.fxs[st[0]];
 if(tem&&!h)u.fxs[st[0]]=fx(st[1],st[2](u),{loop:true,ordem:7,segue:function(){return st[2](u)}});
 else if(!tem&&h){h.para();delete u.fxs[st[0]]}})})}


/* ======================================================= fogo no mapa
   Bola de Fogo queima o chão da área e acende o que é inflamável (caixote, barril, árvore);
   Raio de Fogo acende o objeto inflamável que acertar (CA 15, madeira). O fogo dura 3 rodadas:
   ninguém entra na casa em chamas, e quem começa o turno em cima dela (caixote) sofre 1d10 de fogo.
   Depois o objeto fica carbonizado e não pega fogo de novo. */
var MAGICO=[];   /* magias que ficam no mapa (etapa 6): {tipo: fogueira|globos|mao, x, z, dono, ...} */
var FOGO={},QUEIMADO={},CHAO_Q={},chao=new T.Group();scene.add(chao);var fumos=[],fumoT=0;
function chave(x,z){return x+','+z}
function inflamavel(x,z){var t=M[x][z];return !!(t.tree||t.barrel||/crate/i.test(t.top||''))}
function obj(x,z){var t=M[x][z];return t.tree?{n:'árvore',o:'a',em:'na',de:'da'}:t.barrel?{n:'barril',o:'o',em:'no',de:'do'}:{n:'caixote',o:'o',em:'no',de:'do'}}
function propEm(x,z){var wx=V.WX(x)+.5,wz=V.WZ(z)+.5;return V.props.filter(function(p){return Math.abs(p.position.x-wx)<.01&&Math.abs(p.position.z-wz)<.01})[0]||null}
function pontoObjeto(x,z){var p=propEm(x,z),y=H(x,z)*LV;return new T.Vector3(V.WX(x)+.5,y+(p?p.scale.y*(M[x][z].tree?.55:.6):.12),V.WZ(z)+.5)}
var CHAMA=(function(){var L=[];for(var f=0;f<4;f++){var W=12,Hh=16,c=document.createElement('canvas');c.width=W;c.height=Hh;var g=c.getContext('2d');
 [['#b8301a',1],['#f0661c',.74],['#ffb83a',.5],['#fff0a8',.26]].forEach(function(l,li){g.fillStyle=l[0];
  for(var x=0;x<W;x++){var d=Math.abs(x+.5-W/2)/(W/2);if(d>l[1])continue;
   var h=(1-Math.pow(d/l[1],1.7))*(Hh-1)*(.35+.65*l[1])+Math.sin(x*1.9+f*1.7+li*.8)*1.4+Math.sin(x*.7-f*2.1);
   h=Math.max(1,Math.min(Hh,Math.round(h)));g.fillRect(x,Hh-h,1,h)}});
 L.push(tex(outlined(c)))}return L})();
var FUMO=(function(){var c=document.createElement('canvas');c.width=c.height=6;var g=c.getContext('2d');g.fillStyle='#4e4858';g.fillRect(1,0,4,6);g.fillRect(0,1,6,4);g.fillStyle='#6a6474';g.fillRect(1,1,3,2);return tex(c)})();
var CINZA=[0,1,2,3].map(function(){var c=document.createElement('canvas');c.width=c.height=16;var g=c.getContext('2d');
 for(var y=0;y<16;y++)for(var x=0;x<16;x++){var dx=(x-7.5)/8,dy=(y-7.5)/8,r=Math.sqrt(dx*dx+dy*dy)+(Math.random()-.5)*.5;
  if(r<1.05){var k=Math.random();g.fillStyle=k<.05?'rgba(170,60,24,.85)':k<.55?'rgba(22,15,12,.74)':'rgba(48,36,28,.6)';g.fillRect(x,y,1,1)}}
 return tex(c)});
/* árvore carbonizada: tronco e galhos pretos no mesmo tamanho da árvore (40x56), com brasas */
function contornoNoLugar(c){var g=c.getContext('2d'),W=c.width,Hh=c.height,d=g.getImageData(0,0,W,Hh),a=d.data,m=new Uint8Array(W*Hh),i,x,y;for(i=0;i<W*Hh;i++)m[i]=a[i*4+3]>100?1:0;
 for(y=0;y<Hh;y++)for(x=0;x<W;x++){i=y*W+x;if(m[i])continue;var nb=[];if(x>0&&m[i-1])nb.push(i-1);if(x<W-1&&m[i+1])nb.push(i+1);if(y>0&&m[i-W])nb.push(i-W);if(y<Hh-1&&m[i+W])nb.push(i+W);if(!nb.length)continue;
  var r=0,gg=0,bb=0;nb.forEach(function(q){r+=a[q*4];gg+=a[q*4+1];bb+=a[q*4+2]});r/=nb.length;gg/=nb.length;bb/=nb.length;a[i*4]=r*.28+10;a[i*4+1]=gg*.24+6;a[i*4+2]=bb*.3+14;a[i*4+3]=255}g.putImageData(d,0,0);return c}
var TRONCO=(function(){var c=document.createElement('canvas');c.width=40;c.height=56;var g=c.getContext('2d');
 function p(x,y,cor){g.fillStyle=cor;g.fillRect(x,y,1,1)}
 function linha(x0,y0,x1,y1,e,cor){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(var i=0;i<=n;i++){var x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);g.fillStyle=cor;g.fillRect(x,y,e,e)}}
 g.fillStyle='#2c2426';g.fillRect(18,38,5,16);g.fillStyle='#3e3436';g.fillRect(18,38,2,16);g.fillStyle='#221c1e';g.fillRect(16,52,9,2);
 linha(20,38,20,15,2,'#2c2426');linha(20,31,11,22,2,'#2c2426');linha(21,27,29,18,2,'#2c2426');linha(20,21,14,12,1,'#2c2426');linha(21,22,27,11,1,'#2c2426');
 linha(11,22,8,15,1,'#2c2426');linha(29,18,33,13,1,'#2c2426');linha(14,12,12,8,1,'#2c2426');linha(16,27,12,30,1,'#2c2426');linha(25,24,30,26,1,'#2c2426');
 linha(19,37,19,16,1,'#3e3436');linha(12,23,19,30,1,'#3a3034');
 [[20,24,'#c8501c'],[13,24,'#ff8a2a'],[27,19,'#c8501c'],[20,33,'#ff8a2a'],[9,17,'#c8501c'],[25,14,'#c8501c'],[19,44,'#a8401a']].forEach(function(q){p(q[0],q[1],q[2])});
 return tex(contornoNoLugar(c))})();
/* chão chamuscado (decalque na casa, segue a inclinação do telhado) */
function queima(x,z){var k=chave(x,z);if(M[x][z].water||CHAO_Q[k])return;CHAO_Q[k]=1;var c=V.corners(M[x][z]),X0=V.WX(x),Z0=V.WZ(z),l=.012,g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([X0,c[0]*LV+l,Z0,X0+1,c[1]*LV+l,Z0,X0+1,c[2]*LV+l,Z0+1,X0,c[3]*LV+l,Z0+1],3));
 g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);
 var me=new T.Mesh(g,new T.MeshBasicMaterial({map:CINZA[(x*7+z*3)%4],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));me.renderOrder=1;me.userData.cinza=k;chao.add(me)}
function acende(x,z){var k=chave(x,z);if(tempo==='chuva')return false;if(FOGO[k]||QUEIMADO[k]||!inflamavel(x,z))return false;
 var t=M[x][z],pr=propEm(x,z),pts;guardaProp(pr);
 if(t.tree&&pr){pr.material.color.setRGB(.78,.62,.5)}
 if(t.tree&&pr)pts=[[-.22,.42,1.25],[.2,.5,1.2],[0,.66,1.3],[-.1,.28,1],[.26,.3,1]].map(function(p){return [p[0],pr.scale.y*p[1],p[2]]});
 else if(t.barrel&&pr)pts=[[-.07,pr.scale.y*.8,.9],[.1,pr.scale.y*.76,.75]];
 else{pts=[[-.18,0,1],[.16,0,.9],[0,0,1.15]];queima(x,z)}
 var CH=FXT.chama,mc=window.FX&&FX.chama;
 var L=pts.map(function(p,i){var sp=new T.Sprite(new T.SpriteMaterial({map:CH?CH[0]:CHAMA[0],alphaTest:.5}));if(CH){sp.center.set(mc.ax/mc.w,1-mc.ay/mc.h);sp.scale.set(mc.w/PPU*p[2],mc.h/PPU*p[2],1)}else{sp.center.set(.5,0);sp.scale.set(12/PPU*p[2],16/PPU*p[2],1)}sp.renderOrder=6;scene.add(sp);return {s:sp,dx:p[0],dy:p[1],fase:i*1.3+Math.random()*2}});
 FOGO[k]={x:x,z:z,r:3,L:L,base:new T.Vector3(V.WX(x)+.5,H(x,z)*LV,V.WZ(z)+.5),topo:Math.max.apply(null,pts.map(function(p){return p[1]}))+16/PPU};
 var oo=occTela(x,z);if(oo)painel(oo);teiaPega(x,z,'o fogo do mapa');return true}
function guardaProp(pr){if(pr&&!pr.userData.map0)pr.userData.map0={map:pr.material.map,c:pr.material.color.clone()}}
function apaga(k){var f=FOGO[k];if(!f)return;f.L.forEach(function(o){scene.remove(o.s)});delete FOGO[k];QUEIMADO[k]=1;visV++;var pr=propEm(f.x,f.z);guardaProp(pr);
 if(pr&&M[f.x][f.z].tree){pr.material.map=TRONCO;pr.material.color.setRGB(1,1,1);pr.material.needsUpdate=true}else if(pr)pr.material.color.setRGB(.34,.28,.27)}
/* uma rodada a menos para cada fogo; quando acaba, o objeto fica carbonizado */
/* a cada rodada: o fogo pode pular para cada objeto inflamável vizinho (5 ou 6 no d6), e cada fogo perde uma rodada */
function rodadaFogo(){teiaRodada(true);var novos=[],dados=[];
 Object.keys(FOGO).forEach(function(k){var f=FOGO[k];
  for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;var x=f.x+dx,z=f.z+dz,kk=chave(x,z);
   if(x<0||z<0||x>=V.COLS||z>=V.ROWS||!inflamavel(x,z)||FOGO[kk]||QUEIMADO[kk]||novos.some(function(q){return q[0]===x&&q[1]===z}))continue;
   var r=R5.d(6);dados.push(r);if(r>=5)novos.push([x,z])}});
 var fim=[];Object.keys(FOGO).forEach(function(k){var f=FOGO[k];if(--f.r<=0){fim.push([f.x,f.z]);apaga(k)}});
 if(fim.length)log('O fogo se apaga: '+listaObjetos(fim)+(fim.length>1?' ficam carbonizados.':' fica carbonizad'+obj(fim[0][0],fim[0][1]).o+'.'));
 novos.forEach(function(q){acende(q[0],q[1])});
 if(dados.length)log('O fogo tenta se espalhar (pega com 5 ou 6 no d6): '+dados.join(', ')+(novos.length?'. '+listaObjetos(novos).replace(/^./,function(c){return c.toUpperCase()})+(novos.length>1?' pegam':' pega')+' fogo.':'. Não pegou em nada.'),novos.length?'ko':'')}
function listaObjetos(qs){var c={};qs.forEach(function(q){var n=obj(q[0],q[1]).n;c[n]=(c[n]||0)+1});var pl={'caixote':'caixotes','barril':'barris','árvore':'árvores'};
 var p=Object.keys(c).map(function(n){return c[n]>1?c[n]+' '+pl[n]:(n==='árvore'?'uma ':'um ')+n});return p.length>1?p.slice(0,-1).join(', ')+' e '+p[p.length-1]:p[0]}
/* objetos que o Raio de Fogo pode acender (sem ninguém em cima) */
function objetosAlcance(u,mg){var L=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){var k=chave(x,z);if(!inflamavel(x,z)||FOGO[k]||QUEIMADO[k]||occVisto(x,z,u.team))continue;if(R5.distPes3(u,{x:x,z:z},altura(u),H(x,z))<=mg.alcance)L.push(k)}return L}
async function conjurarObjeto(u,id,q){fimInvis(u,'conjura uma magia');var mg=mgDe(u,id),cj=cjDe(u,id),x=q[0],z=q[1],o=obj(x,z);gastaEspaco(u,mg);olhar(u,{x:x,z:z});if(escondido(u))revela(u,'<b>'+u.name+'</b> conjura e se revela.');
 log('<b>'+u.name+'</b> conjura <b>'+mg.nome+' ('+mg.en+')</b> (truque) '+o.em+' '+o.n+'.');
 await gesto(u);await tiro(mg.tiro||'fogo',peito(u),pontoObjeto(x,z));
 var r=R5.d20(0),bn=bencaoD4(u),tot=r.v+cj.ataque+(bn?bn.total:0),ok=r.v===20||(r.v!==1&&tot>=15),chips=[{v:r.v,f:20}];if(bn)d4Chips(bn,chips);
 await mostra({titulo:u.name+' · '+mg.nome+' → '+o.n,linhas:[{rot:'Ataque',chips:chips,resto:R5.sinal(cj.ataque)+(bn?d4Rot(bn):'')+' = '+tot+' contra CA 15 (madeira)',fim:ok?'acertou':'errou',cls:ok?'ok':'no'}]});
 if(!ok){log('<b>'+u.name+'</b> erra '+o.o+' '+o.n+': '+r.v+R5.sinal(cj.ataque)+(bn?d4Log(bn):'')+' = '+tot+' contra CA 15.');return}
 acende(x,z);log((o.o==='a'?'A ':'O ')+o.n+' pega fogo (queima por 3 rodadas).','ko')}
/* fogo em quem entra numa casa em chamas ou começa o turno nela: 1d10 */
async function queimaNoFogo(u,como){var o=obj(u.x,u.z),r=R5.rolar('1d10');fx('fogo_hit',peito(u));
 await mostra({titulo:u.name+' '+como+' '+o.de+' '+o.n+' em chamas',linhas:[{rot:'Fogo',chips:r.faces.map(function(fc){return {v:fc.v,f:10}}),resto:' = '+r.total+' de fogo',fim:r.total,cls:'dn'}]});
 log('<b>'+u.name+'</b> '+como+' '+o.de+' '+o.n+' em chamas: 1d10 = '+r.total+' de fogo.');await dano(u,r.total,'fogo',null)}
function queimaNoTurno(u){return queimaNoFogo(u,'começa o turno em cima')}
/* chamas e fumaça a cada quadro */
function animaFogo(n){var ks=Object.keys(FOGO);
 var CH=FXT.chama||CHAMA,fps=FXT.chama?FX.chama.fps:9.5;
 ks.forEach(function(k){var f=FOGO[k];f.L.forEach(function(o){o.s.material.map=CH[Math.floor(n/1000*fps+o.fase*3)%CH.length];o.s.position.set(f.base.x+camR.x*o.dx+camF.x*.36,f.base.y+o.dy,f.base.z+camR.z*o.dx+camF.z*.36)})});
 if(ks.length&&n-fumoT>260&&fumos.length<48){fumoT=n;var f=FOGO[ks[Math.floor(Math.random()*ks.length)]],sp=new T.Sprite(new T.SpriteMaterial({map:FUMO,transparent:true,depthWrite:false,opacity:.8}));
  sp.renderOrder=7;sp.scale.set(6/PPU,6/PPU,1);scene.add(sp);fumos.push({s:sp,t0:n,p:new T.Vector3(f.base.x+(Math.random()-.5)*.3+camF.x*.36,f.base.y+f.topo,f.base.z+(Math.random()-.5)*.3+camF.z*.36),v:(Math.random()-.5)*.2})}
 fumos=fumos.filter(function(o){var q=(n-o.t0)/1600;if(q>=1){scene.remove(o.s);return false}var k=1+q*1.4;o.s.scale.set(6/PPU*k,6/PPU*k,1);o.s.position.set(o.p.x+o.v*q,o.p.y+q*.9,o.p.z);o.s.material.opacity=.75*(1-q);return true})}

/* ======================================================= animação */
function tocar(u,an){u.anim=an;u.t0=performance.now()}
function durTot(u,an){var s=0;u.F.dur[an].forEach(function(x){s+=x});return s}
function olhar(u,t){var dx=t.x-u.x,dz=t.z-u.z;if(!dx&&!dz)return;u.f=Math.abs(dx)>=Math.abs(dz)?[Math.sign(dx),0]:[0,Math.sign(dz)]}
function peito(u){return new T.Vector3(u.spr.position.x,u.spr.position.y+(49-u.F.top)*.55/PPU,u.spr.position.z)}
function tiro(tipo,a,b){if(PROJ[tipo]&&FXT[PROJ[tipo]])return voo(PROJ[tipo],a,b);return new Promise(function(fim){
 var s=new T.Sprite(new T.SpriteMaterial({map:TIRO[tipo]||TIRO.magia,alphaTest:.5,depthTest:false}));s.renderOrder=8;
 var w=tipo==='flecha'?9:7,h=tipo==='flecha'?3:7;s.scale.set(w/PPU,h/PPU,1);scene.add(s);
 var A=a.clone().project(cam),B=b.clone().project(cam),r=stage.getBoundingClientRect();s.material.rotation=Math.atan2((B.y-A.y)*r.height,(B.x-A.x)*r.width);
 var t0=performance.now(),dur=Math.max(160,a.distanceTo(b)*70);
 (function f(n){var q=Math.min(1,(n-t0)/dur);s.position.lerpVectors(a,b,q);if(tipo!=='flecha')s.position.y+=Math.sin(q*Math.PI)*.15;if(q<1)requestAnimationFrame(f);else{scene.remove(s);fim()}})(t0)})}
/* espera o quadro do golpe da animação de ataque */
/* conjurar: Levantar (clérigo) ou Conjurar (maga, patrulheira); quem não tem essa animação usa o golpe da arma */
function gesto(u){if(!u.F.n.cast)return golpe(u);var du=u.F.dur.cast,n=du.length,k=Math.min(n-1,Math.max(1,Math.round(n*.6))),s=0;for(var i=0;i<k;i++)s+=du[i];
 tocar(u,'cast');setTimeout(function(){if(u.anim==='cast'&&podeAgir(u))tocar(u,'idle')},durTot(u,'cast')+260);return espera(s)}
function golpe(u){var n=u.F.n.atk,k=n>=8?4:(n===7?4:3),s=0;for(var i=0;i<k;i++)s+=u.F.dur.atk[i];tocar(u,'atk');setTimeout(function(){if(u.anim==='atk'&&podeAgir(u))tocar(u,'idle')},durTot(u,'atk'));return espera(s)}

/* ======================================================= dano, cura, condições */
/* ======================================================= registro das rolagens: cada dado e cada bônus (pedido do Gabriel)
   d20 com vantagem mostra os dois dados e qual ficou; os bônus vêm separados (atributo, proficiência, Bênção, Orientação...) */
function txtD20(r,v,motivos){var d=r.d20!=null?r.d20:r.v,pn=motivos&&motivos.pos?motivos:null,mo=pn?'':(motivos||[]).join(', ');
 /* vantagem e desvantagem juntas: diz o que deu cada uma (pela regra, qualquer quantidade de uma anula qualquer quantidade da outra) */
 if(pn&&pn.pos.length&&pn.neg.length&&!(r.dados&&r.dados.length>1))return 'd20 '+d+' (vantagem: '+pn.pos.join(', ')+'; desvantagem: '+pn.neg.join(', ')+'; uma anula a outra)';
 if(pn)mo=pn.pos.concat(pn.neg).join(', ');
 if(r.dados&&r.dados.length>1)return 'd20 '+r.dados.join(' e ')+' → '+d+' ('+(v>0?'vantagem':'desvantagem')+(mo?': '+mo:'')+')';
 return 'd20 '+d+(mo?' (vantagem e desvantagem se anulam: '+mo+')':'')}
function txtPartes(ps){return ps.filter(function(p){return p.v}).map(function(p){return (p.v<0?' − ':' + ')+Math.abs(p.v)+' '+p.n}).join('')}
/* atributo + proficiência (ou o dobro, ou o que sobrar) que formam um bônus total */
function decompoe(f,total,atr){var m=R5.mod(f.atr[atr]),r=total-m,ps=[{n:R5.NOME_ATR[atr],v:m}];
 if(r===f.prof)ps.push({n:'proficiência',v:r});else if(r===2*f.prof&&r)ps.push({n:'especialização (2× proficiência)',v:r});else if(r>f.prof&&f.prof)ps.push({n:'proficiência',v:f.prof},{n:'outros bônus',v:r-f.prof});else if(r)ps.push({n:'outros bônus',v:r});return ps}
var ATR_TESTE={atletismo:'for',acrobacia:'des',furtividade:'des',prestidigitacao:'des',percepcao:'sab',medicina:'sab',intuicao:'sab',sobrevivencia:'sab',adestrar:'sab',investigacao:'int',arcanismo:'int',historia:'int',natureza:'int',religiao:'int',enganacao:'car',intimidacao:'car',atuacao:'car',persuasao:'car'};
function partesTeste(u,k,b){var ps0=k==='furtividade'?passosBonus(u):0;if(ps0)return partesTeste0(u,k,b-ps0).concat([{n:'Passos sem Pegadas',v:ps0}]);return partesTeste0(u,k,b)}
function partesTeste0(u,k,b){var atr=ATR_TESTE[k]||k;if(!u.fi.atr||!u.fi.atr[atr])return [{n:'bônus',v:b}];var ps=R5.NOME_ATR[k]?[{n:R5.NOME_ATR[k],v:R5.mod(u.fi.atr[k])}].concat(b-R5.mod(u.fi.atr[k])?[{n:'outros bônus',v:b-R5.mod(u.fi.atr[k])}]:[]):decompoe(u.fi,b,atr);return ps}
function partesSalva(u,atr,b){var m=R5.mod(u.fi.atr[atr]),ps=[{n:R5.NOME_ATR[atr],v:m}],r=b-m;if(r)ps.push({n:(u.fi.salv||[]).indexOf(atr)>=0&&r===u.fi.prof?'proficiência':'outros bônus',v:r});return ps}
function partesAtaque(u,arma,bonus,sem){var b0=arma.base||arma,am=sem?0:maisArmaMagica(u,arma),sg=sem?0:maisSagrada(u,arma);if(am||sg)return partesAtaque(u,arma,bonus-am-sg,1).concat(am?[{n:'Arma Mágica',v:am}]:[],sg?[{n:'Arma Sagrada',v:sg}]:[]);
 if(b0.atkP&&b0.atkP.reduce(function(s,p){return s+p.v},0)===bonus)return b0.atkP;
 if(arma.magia){var cj=arma.atk!=null?{atr:(u.fi.conjurador||{}).atr}:u.fi.conjurador;if(cj&&cj.atr)return decompoe(u.fi,bonus,cj.atr)}
 if(!u.fi.atr)return [{n:'bônus',v:bonus}];
 var atr=arma.distancia&&!b0.arremesso?'des':(b0.sutil&&R5.mod(u.fi.atr.des)>R5.mod(u.fi.atr.for)?'des':'for');
 /* ficha sem a propriedade da arma (monstros): o atributo que, com a proficiência, fecha o bônus (a cimitarra do goblin usa Destreza) */
 ['for','des'].forEach(function(a){if(bonus-R5.mod(u.fi.atr[a])===u.fi.prof&&bonus-R5.mod(u.fi.atr[atr])!==u.fi.prof)atr=a});
 return decompoe(u.fi,bonus,atr)}
function txtD4(bn){if(!bn)return '';return (bn.benc||(!bn.perd&&bn.total)?' + '+(bn.perd?bn.benc:bn.total)+' (1d4 '+(bn.nome||'Bênção')+')':'')+(bn.perd?' − '+bn.perd+' (1d4 Perdição)':'')}
/* teste de perícia ou atributo já rolado por rolaTeste: "d20 14 + 2 Sabedoria + 3 proficiência + 4 (1d4 Orientação) = 23" */
function txtTeste(u,r,k,b){return txtD20(r,r.vant,r.mo)+txtPartes(partesTeste(u,k,b))+(r.gelo?' + '+r.gelo+' ('+r.geloTxt+')':'')+(r.ori?' + '+r.ori+' (1d4 Orientação)':'')+' = '+(r.v+b)}
/* Elo Encorajador (Domínio da Paz): 1d4 numa jogada de ataque, teste de perícia ou salvaguarda, uma vez por turno, com outro ligado a até 9 m. O jogo só rola quando o d4 pode virar o resultado */
function eloD4(u,em){if(!u.ef.elo||!ativo||u.eloEm===turnoId()||!U.some(function(o){return o!==u&&!o.morto&&o.ef.elo&&o.ef.elo.fonte===u.ef.elo.fonte&&R5.distPes3(u,o,altura(u),altura(o))<=30}))return 0;
 u.eloEm=turnoId();var d=R5.d(4);log('<b>'+u.name+'</b> soma o Elo Encorajador '+em+': +'+d+'.');flutua(u,'+'+d+' elo','#a0e0ff');return d}
/* d4 de Bênção, Perdição, Resistência...: não é dano, então Fúria Destrutiva, Adepto Elemental e Magia Potencializada não mexem nele */
function d4Solto(){var g=[R5.maxDados,R5.rerola,R5.min2];R5.maxDados=false;R5.rerola=0;R5.min2=false;try{return R5.rolar('1d4')}finally{R5.maxDados=g[0];R5.rerola=g[1];R5.min2=g[2]}}
function bencaoD4(u){var b=null,qs=(u.ef.bencao?['Bênção']:[]).concat(u.ef.ousadia?['Ousadia']:[]),p=u.ef.perdicao?d4Solto():null;qs.forEach(function(){var d=d4Solto();b=b?{total:b.total+d.total,faces:b.faces.concat(d.faces)}:d});if(b)b.nome=qs.join(' e ');if(!p)return b;
 var t=(b?b.total:0)-p.total,f=(b?b.faces:[]).concat(p.faces.map(function(fc){return {v:fc.v,f:4,neg:1}}));return {total:t,faces:f,perd:p.total,benc:b?b.total:0,nome:b?b.nome:''}}
/* texto do d4 da Bênção e da Perdição na rolagem */
function d4Txt(bn){var nB=' ('+(bn.nome||'Bênção')+')';return bn.perd?(bn.benc?' +'+bn.benc+nB:'')+' −'+bn.perd+' (Perdição)':' +'+bn.total+nB}
function d4Rot(bn){return bn.perd?(bn.benc?' +d4':'')+' −d4':' +d4'}
function d4Log(bn){return bn.perd?(bn.benc?' +'+bn.benc:'')+' −'+bn.perd:' +'+bn.total}
function d4Chips(bn,chips){bn.faces.forEach(function(fc){chips.push({v:fc.v,f:4,cls:fc.neg?'pd':'bn'})})}
async function salvaguarda(u,atr,cd,titulo,extra){
 var bs=B5.salva(u.ef,atr,u.hp<=0),pos=extra&&extra.pos?extra.pos.slice():[];
 if(u.ef.carapaca&&(atr==='for'||atr==='con'))pos.push('carapaça');
 var cj0=extra&&extra.fora?null:CONJ;   /* fora: não é contra a magia que está sendo conjurada (concentração, Força da Sepultura) */
 if(cj0&&u!==cj0.u&&u.team===cj0.u.team&&await poupadoPor(cj0,u))return true;
 if(cj0&&u.team!==cj0.u.team&&tal(u,'matador-magos')&&R5.adjacente(u,cj0.u,altura(u),altura(cj0.u)))pos.push('Matador de Magos');
 if(!(extra&&extra.fora)&&await elevadaEm(cj0,u,titulo))bs.neg.push(NOME_META.elevada);
 if(u.ef.mares){pos.push('Marés do Caos');tiraEf(u,'mares')}
 if(u.ef.presagio!=null&&!(extra&&extra.semPres)){extra=Object.assign({},extra||{});extra.dado=u.ef.presagio;delete u.ef.presagio}if(atr==='des'){if(u.ef.velocidade)pos.push('Velocidade');if(u.ef.esquiva&&podeAgir(u)&&deslocPes(u)>0)pos.push('esquivando')}
 if(atr==='for'&&u.ef.aumentado){if(u.ef.aumentado.k==='aum')pos.push('Aumentar');else bs.neg.push('Reduzir')}
 if(u.ef.maldicao&&u.ef.maldicao.k==='atr'&&u.ef.maldicao.atr===atr)bs.neg.push('Rogar Maldição')
 if(atr==='des'&&u.ef.lentidao){extra=Object.assign({},extra||{});extra.mod=(extra.mod||0)-2;extra.txt=(extra.txt?extra.txt+', ':'')+'Lentidão −2'}
 if(atr==='for'&&u.ef.gigante)pos.push('Poder do Gigante');if(atr==='for'&&naAuraTotem(u,'urso'))pos.push('Espírito do Urso');
 if(atr==='des'&&tal(u,'mestre-escudo')&&u.fi.escudo){extra=Object.assign({},extra||{});extra.mod=(extra.mod||0)+2;extra.txt=(extra.txt?extra.txt+', ':'')+'escudo +2'}
 if(atr==='for'&&maisBracos(u)){extra=Object.assign({},extra||{});extra.mod=(extra.mod||0)+maisBracos(u);extra.txt=(extra.txt?extra.txt+', ':'')+'Sabedoria (braços astrais) +'+maisBracos(u)}
 if((atr==='for'||atr==='con')&&u.ef.runaGelo){extra=Object.assign({},extra||{});extra.mod=(extra.mod||0)+2;extra.txt=(extra.txt?extra.txt+', ':'')+'Runa do Gelo +2'}
 if(atr==='for'&&u.ef.furiaB&&u.ef.furiaB.forca)pos.push('Fúria');if(atr==='des'&&u.fi.perigo&&!u.ef.cego&&!u.ef.surdo&&!B5.tem(u.ef,'incap'))pos.push('Sentido de Perigo');if(atr==='sab'&&u.ef.esperanca)pos.push('Sinal de Esperança');if((atr==='int'||atr==='sab'||atr==='car')&&u.ef.fortaleza)pos.push('Fortaleza do Intelecto');if((atr==='int'||atr==='sab'||atr==='car')&&u.ef.vigilia)pos.push('Vontade do Vigilante')
 if(u.ef.perturbado){var pt=u.ef.perturbado.n;delete u.ef.perturbado;extra=Object.assign({},extra||{});extra.mod=(extra.mod||0)-pt;extra.txt=(extra.txt?extra.txt+', ':'')+'Palavras Perturbadoras −'+pt}
 pos=pos.concat(vantRaca(u,atr,titulo));
 var vj=B5.junta(pos,bs.neg.concat(extra&&extra.neg?extra.neg:[])),vant=vj.v,auto=bs.falha;
 if(vant&&!auto){var cR={quem:u,v:vant,txt:'uma salvaguarda de '+R5.NOME_ATR[atr],plano:false};await reage('rola',cR);if(cR.plano){vant=0;vj={v:0,pos:[],neg:[]}}}
 if(u.ef.resistencia){var rz=d4Solto(),fz=u.ef.resistencia.fonte;tiraEf(u,'resistencia');if(fz&&fz.conc&&fz.conc.efeito==='resistencia')fz.conc=null;extra=Object.assign({},extra||{});extra.mod=(extra.mod||0)+rz.total;extra.txt=(extra.txt?extra.txt+', ':'')+'Resistência +'+rz.total}
 if(u.ef.vinculo&&vinculoOk(u)){extra=Object.assign({},extra||{});extra.mod=(extra.mod||0)+1;extra.txt=(extra.txt?extra.txt+', ':'')+'Vínculo de Proteção +1'}
 var ls=u.ef.lasca?d4Solto():null;if(ls){tiraEf(u,'lasca');extra=Object.assign({},extra||{});extra.mod=(extra.mod||0)-ls.total;extra.txt=(extra.txt?extra.txt+', ':'')+'Lasca Mental −'+ls.total}
 var r=sortudo(u,R5.d20(vant));if(extra&&extra.dado){r={v:extra.dado,dados:[extra.dado]};log(u.name+' usa o número do Prodígio: '+extra.dado+'.')}if(extra&&extra.conc&&dragaoEstelar(u)&&r.v<10){log('Forma Estrelada (Dragão): o '+r.v+' de '+u.name+' vira 10.');r={v:10,dados:r.dados}}var b=u.fi.salvBonus[atr],bn=bencaoD4(u),xm=extra&&extra.mod||0,tot=r.v+b+(bn?bn.total:0)+xm,ok=!auto&&tot>=cd;
 if(!ok&&!auto&&u.ef.inspirado&&tot+u.ef.inspirado.d>=cd){tot+=await usaInspiracao(u,'a salvaguarda',{salva:1});ok=tot>=cd}
 if(!ok&&!auto&&tot+4>=cd){var eS=eloD4(u,'à salvaguarda');if(eS){tot+=eS;ok=tot>=cd}}
 if(!ok&&!auto&&u.rec.sorte>0&&await usaSorte(u,'a salvaguarda')){var s2=R5.d(20);tot=Math.max(tot,s2+b+(bn?bn.total:0)+xm);ok=tot>=cd}
 if(!ok&&!auto&&u.rec.favor>0&&tot+8>=cd){tot+=await usaFavor(u,'a salvaguarda');ok=tot>=cd}
 if(!ok&&!auto){var rs=await socorroRaca(u,atr,tot,cd);if(rs){tot+=rs;ok=tot>=cd}}
 if(!ok&&!auto){var cF={quem:u,atr:atr,cd:cd,tot:tot,mais:0,conc:!!(extra&&extra.conc)};await reage('falhou',cF);if(cF.mais){tot+=cF.mais;xm+=cF.mais;extra=Object.assign({},extra||{});extra.txt=(extra.txt?extra.txt+', ':'')+cF.txt;ok=tot>=cd}}
 var chips=r.dados.map(function(v,i){return {v:v,f:20,cls:r.dados.length>1&&v!==r.v?'off':''}});if(bn)d4Chips(bn,chips);
 await mostra({titulo:titulo||(u.name+': salvaguarda de '+R5.NOME_ATR[atr]),linhas:[{rot:R5.NOME_ATR[atr].slice(0,3).toUpperCase(),chips:chips,resto:R5.sinal(b)+(bn?d4Rot(bn):'')+(xm?' '+R5.sinal(xm)+' ('+extra.txt+')':'')+' = '+tot+' contra CD '+cd+(vj.pos.length+vj.neg.length?' ('+(vant>0?'vantagem':vant<0?'desvantagem':'anula')+': '+vj.pos.concat(vj.neg).join(', ')+')':''),fim:auto?'falha':ok?'passou':'falhou',cls:ok?'ok':'no'}]});
 log('<b>'+u.name+'</b> salvaguarda de '+R5.NOME_ATR[atr]+': '+(auto?'falha automática':txtD20(r,vant,{pos:vj.pos,neg:vj.neg})+txtPartes(partesSalva(u,atr,b))+txtD4(bn)+(xm?(xm<0?' − ':' + ')+Math.abs(xm)+' ('+extra.txt+')':'')+' = '+tot+' contra CD '+cd+' → '+(ok?'passou':'falhou')));
 if(CONJ&&CONJ.u!==u)fimSeducao(u,CONJ.u,'pediu uma salvaguarda');
 return ok;
}
/* salvaguarda para manter a concentração: Conjurador de Guerra, Matador de Magos e a Canção da Lâmina ("a bonus to any Constitution saving throws you make to maintain concentration [...] equals your Intelligence modifier") */
function salvaConc(u,cd,titulo,fonte){var ex={fora:1,conc:1,pos:(tal(u,'conjurador-guerra')?['Conjurador de Guerra']:[]).concat(temInv(u,'mente-mistica')?['Mente Mística']:[]),neg:fonte&&tal(fonte,'matador-magos')?['Matador de Magos']:[]};if(u.ef.cancao){ex.mod=u.fi.arc.int;ex.txt='Canção da Lâmina +'+u.fi.arc.int}return salvaguarda(u,'con',cd,titulo,ex)}
/* o óleo (frasco) pega fogo com o primeiro dano de fogo que o alvo sofrer: mais 5 de fogo */
var FISICO={contundente:1,cortante:1,perfurante:1};
/* dano de uma magia de u em o: com a Maldição de +1d8, "seus ataques e magias causam 1d8 necrótico a mais" (os ataques somam em atacar) */
function aoMatar(fonte,alvo){if(!fonte||!fonte.fi||fonte===alvo)return;
 /* Toque da Morte: "When you reduce a creature within 5 feet of you to 0 hit points", com qualquer dano dele */
 if(fonte.fi.longaMorte&&!fonte.morto&&fonte.hp>0&&R5.adjacente(fonte,alvo,altura(fonte),altura(alvo)))poePVT(fonte,Math.max(1,fonte.fi.monge.sab+fonte.fi.monge.nivel),null,'Toque da Morte');
 /* Colheita Sinistra: "Once per turn when you kill one or more creatures with a spell of 1st level or higher, you regain hit points equal to twice the spell's level, or three times its level if the spell belongs to
    the School of Necromancy. You don't gain this benefit for killing constructs or undead" */
 if(fonte.fi.arc&&fonte.fi.arc.k==='necromancia'&&CONJ&&CONJ.u===fonte&&CONJ.circ>0&&alvo.morto&&!tipoEh(alvo,'morto')&&!alvo.fi.constructo&&fonte.colheuEm!==turnoId()&&fonte.hp>0){fonte.colheuEm=turnoId();log('Colheita Sinistra de <b>'+fonte.name+'</b>.');cura(fonte,CONJ.circ*(CONJ.escola==='nec'?3:2),fonte)}
 if(!fonte.fi.brux||alvo.team===fonte.team)return;var b=fonte.fi.brux;
 if(b.k==='corruptor'){poePVT(fonte,b.car+b.nv);log('Bênção do Obscuro: '+fonte.name+' ganha '+(b.car+b.nv)+' PV temporários.')}
}
async function danoMagia(o,q,tipo,u,opt,metade){if(q>0)q+=bonusAreaArtif(u,tipo);var hx=q>0?maisHex(o,u):0;if(hx){q+=hx;log('Maldição do Hexblade: +'+hx+' no dano da magia.')}if(metade)q=Math.floor(q/2);await dano(o,q,tipo,u,opt);var e=o.ef.maldicao;if(!(q>0)||!e||e.k!=='dano'||e.fonte!==u||o.morto||o.hp<=0)return;
 var r=R5.rolar('1d8');log('Rogar Maldição: <b>'+o.name+'</b> sofre mais '+r.total+' de dano necrótico da magia de '+u.name+'.');await dano(o,r.total,'necrótico',u)}
async function dano(alvo,qtd,tipo,fonte,opt){
 if(qtd>0&&alvo.ef.corvo&&!(alvo.fi.resist&&alvo.fi.resist.indexOf(tipo)>=0)){qtd=Math.floor(qtd/2);log('Bênção da Rainha Corvo: metade do dano.');if(!qtd)return}
 if(qtd>0&&opt&&opt.ataque&&tal(alvo,'mestre-pesada')&&(tipo==='cortante'||tipo==='perfurante'||tipo==='contundente')){var rd=Math.min(3,qtd);qtd-=rd;if(opt.partes&&opt.partes[0])opt.partes[0].q=Math.max(0,opt.partes[0].q-rd);log('Mestre de Armadura Pesada: −'+rd+'.');if(!qtd)return}
 var antesHp=!alvo.morto&&alvo.hp>0;
 if(CONJ&&CONJ.u===fonte&&CONJ.poupa[alvo.i])return;
 if(qtd>0&&alvo.ef.barreira&&alvo.ef.barreira.n>0){var ab=Math.min(qtd,alvo.ef.barreira.n);alvo.ef.barreira.n-=ab;alvo.rec.barreira=alvo.ef.barreira.n;qtd-=ab;if(opt&&opt.partes){var r0=ab;opt.partes.forEach(function(p){var t=Math.min(p.q,r0);p.q-=t;r0-=t})}log('A Proteção Arcana de '+alvo.name+' absorve '+ab+(alvo.ef.barreira.n?' (restam '+alvo.ef.barreira.n+')':' e se esgota: volta a absorver depois da próxima abjuração')+'.');painel(alvo);if(!qtd)return}
 /* Caminho para a Sepultura: "The next time you or an ally of yours hits the cursed creature with an attack, the creature has vulnerability to all of that attack's damage, and then the curse ends" */
 var sepu=qtd>0&&opt&&opt.ataque&&alvo.ef.sepultura;if(sepu&&fonte&&fonte.team===sepu.fonte.team){tiraEf(alvo,'sepultura','<b>Caminho para a Sepultura</b>: '+alvo.name+' é vulnerável a todo o dano deste golpe.');opt=Object.assign({},opt,{sepultura:1})}
 var pts=(opt&&opt.partes)||[{q:qtd,tipo:tipo}],queima=!alvo.morto&&!!alvo.ef.oleo&&pts.some(function(p){return p.tipo==='fogo'&&p.q>0&&B5.dano(p.q,'fogo',alvo.fi,alvo.ef).q>0});
 await danoBase(alvo,qtd,tipo,fonte,opt);
 if(antesHp&&(alvo.morto||alvo.hp<=0))aoMatar(fonte,alvo);
 if(qtd>0)quebraCalma(alvo);
 if(queima&&alvo.ef.oleo&&!alvo.morto){tiraEf(alvo,'oleo');log('O óleo em '+alvo.name+' pega fogo: mais 5 de fogo.','ko');fx('fogo_hit',peito(alvo));await danoBase(alvo,5,'fogo',fonte)}}
/* Vínculo de Proteção: o dano que o protegido sofre (já com a resistência) também vai para quem conjurou. opt.vinc recolhe os trechos de cada tipo.
   confereVinculos antes de tudo: o vínculo que já acabou (quem conjurou caiu ou ficou a mais de 18 m) não deixa a resistência sobrando.
   O dano repassado vem da magia, sem fonte: não acaba o Santuário do protegido nem abre Repreensão Infernal contra ele */
async function danoBase(alvo,qtd,tipo,fonte,opt){
 confereVinculos();
 var fv=alvo.ef&&alvo.ef.vinculo&&!(opt&&opt.vinculo)&&vinculoOk(alvo)?alvo.ef.vinculo.fonte:null;
 if(!fv)return danoBase0(alvo,qtd,tipo,fonte,opt);
 opt=Object.assign({},opt);opt.vinc=[];await danoBase0(alvo,qtd,tipo,fonte,opt);
 var ps=opt.vinc.filter(function(p){return p.q>0}),tot=ps.reduce(function(s,p){return s+p.q},0);
 if(tot>0&&!fv.morto&&fv.hp>0){fx('reforco',pes(fv),{tinta:'#ffe08a'});log('O Vínculo de Proteção passa o mesmo dano para <b>'+fv.name+'</b>: '+tot+'.');await dano(fv,tot,'',null,{vinculo:1})}}   /* sem tipo (decisão do Gabriel): resistências e vulnerabilidades de quem conjurou não mudam o número */
/* resistências que só valem para este dano: os Protetores Ancestrais (opt.ancestrais: tudo) e a Proteção contra Lâminas (o dano físico de ataques com arma).
   Vão com os efeitos do alvo para B5.dano, que conta a resistência uma vez só, venha de quantas fontes vier (Fúria, Vínculo, ancestrais...) */
function resistDeste(alvo,opt){var L={},n=0;if(opt.sepultura){L.sepulturaV={vuln:'tudo'};n++}if(opt.ancestrais){L.ancestraisR={resist:'tudo'};n++}if(opt.comArma&&alvo.ef.protecaoLaminas){L.laminasR={resist:Object.keys(FISICO)};n++}return n?Object.assign({},alvo.ef,L):alvo.ef}
async function danoBase0(alvo,qtd,tipo,fonte,opt){
 opt=opt||{};if(alvo.morto)return;var qtd0=qtd;
 /* cada tipo passa pela imunidade, resistência e vulnerabilidade do alvo; opt.partes = [{q, tipo}] quando são vários */
 var pts=opt.partes||[{q:qtd,tipo:tipo}],soma=0,todas=true;
 if(!acimaDe(alvo,5)&&pts.some(function(p){return p.q>0&&p.tipo==='fogo'}))teiaPega(alvo.x,alvo.z,'o fogo atinge '+alvo.name);
 /* metade do dano (Esquiva Sobrenatural) vem antes da resistência; a metade é do total, repartida entre os tipos */
 if(opt.metade){var tq=pts.reduce(function(s2,p){return s2+Math.max(0,p.q)},0),fica=Math.floor(tq/2);pts=pts.map(function(p){return {q:Math.floor(Math.max(0,p.q)/2),tipo:p.tipo,impar:Math.max(0,p.q)%2}});
  var falta=fica-pts.reduce(function(s2,p){return s2+p.q},0);pts.forEach(function(p){if(falta>0&&p.impar){p.q++;falta--}});log(alvo.name+': o dano de '+tq+' cai pela metade ('+fica+').')}
 /* antes do dano: Absorver Elementos (a resistência já vale contra ele) e Campo Protetor (corta antes da resistência) */
 if(pts.some(function(p){return p.q>0})){await reage('sofre',{alvo:alvo,fonte:fonte||null,partes:pts});if(!pts.some(function(p){return p.q>0}))return}
 if(alvo.morto)return;
 var efR=resistDeste(alvo,opt);
 pts.forEach(function(p){if(p.q<=0)return;var sil=p.tipo==='trovejante'&&silencioEm(alvo.x,alvo.z),ade=!!(CONJ&&fonte&&CONJ.u===fonte&&fonte.fi.adepto===p.tipo),a=sil?{q:0,r:'imune'}:opt.vinculo?{q:p.q,r:''}:B5.dano(p.q,p.tipo,alvo.fi,efR,ade);
  if(ade&&!sil&&/resiste/.test(B5.dano(p.q,p.tipo,alvo.fi,efR).r))log('Adepto Elemental: a magia de '+fonte.name+' ignora a resistência de '+alvo.name+' a '+p.tipo+'.');soma+=a.q;if(a.r!=='imune')todas=false;if(opt.vinc)opt.vinc.push({q:a.q,tipo:p.tipo});if(opt.causado)opt.causado.push({q:a.q,tipo:p.tipo});
  if(a.r==='imune')log(alvo.name+' é imune a '+p.tipo+(sil?' (dentro do Silêncio)':'')+'.');if(/resiste/.test(a.r))log(alvo.name+' resiste a '+p.tipo+': metade.');if(/vulneravel/.test(a.r))log(alvo.name+' é vulnerável a '+p.tipo+': dobro.')});
 if(qtd>0&&todas){flutua(alvo,'imune','#c9c6e8');return}
 qtd=soma;
 if(qtd<=0)return;
 alvo.sofreuDesde=true;
 marcaCavFeriu(fonte,alvo);
 if(fonte&&fonte!==alvo&&fonte.ef&&fonte.ef.santuario)fimSantuario(fonte,'causa dano');
 var dlD=alvo.ef.duelo;if(dlD&&fonte&&fonte!==dlD.fonte&&fonte.team===dlD.fonte.team&&dlD.fonte.conc&&dlD.fonte.conc.efeito==='duelo')fimConc(dlD.fonte,fonte.name+' fere '+alvo.name);
 if(alvo.ef.escondido)revela(alvo,'<b>'+alvo.name+'</b> sofre dano e se revela.');
 ['expulso','amedrontado','abjurado','enfeiticado'].forEach(function(k){if(alvo.ef[k]&&alvo.ef[k].fimDano)tiraEf(alvo,k,'<b>'+alvo.name+'</b> sofre dano: não está mais '+nomeEf(alvo,k)+'.')});
 if(alvo.ef.dormindo){delete alvo.ef.dormindo;flutua(alvo,'acordou','#d0d0ff');log(alvo.name+' acorda.')}
 if(alvo.hp<=0&&alvo.team==='a'){alvo.mortes.f+=opt.crit?2:1;flutua(alvo,'-'+qtd,'#ff7a6a');log(alvo.name+' leva dano caído: '+(opt.crit?'2 falhas':'1 falha')+' contra a morte.');if(alvo.mortes.f>=3)morre(alvo);return}
 /* PV temporários gastam primeiro; a concentração é testada pelo dano inteiro */
 var sofrido=qtd;if(alvo.pvt>0){var abs=Math.min(alvo.pvt,qtd);alvo.pvt-=abs;qtd-=abs;log(alvo.name+' perde '+abs+' PV temporários'+(alvo.pvt?' (restam '+alvo.pvt+')':'')+'.');if(!alvo.pvt&&alvo.ef.agathys)delete alvo.ef.agathys;if(!alvo.pvt&&alvo.ef.simbiose)tiraEf(alvo,'simbiose','Os PV temporários acabam: o Corpo Simbiótico de <b>'+alvo.name+'</b> se recolhe.')}
 var antes=alvo.hp;alvo.hp=Math.max(0,alvo.hp-qtd);flutua(alvo,'-'+sofrido);
 /* Forma Selvagem: "if you revert as a result of dropping to 0 hit points, any excess damage carries over to your normal form". O resto do golpe segue (concentração, reações, morte na hora) com os PV da forma normal */
 if(alvo.hp<=0&&alvo.forma){var ex=qtd-antes;voltaForma(alvo);qtd=ex;antes=alvo.hp;alvo.hp=Math.max(0,alvo.hp-ex);log('<b>'+alvo.name+'</b> volta à forma normal'+(ex>0?' e leva os '+ex+' de dano que sobraram':'')+'.')}
 /* Força da Sepultura: "You can't use this feature if you are reduced to 0 hit points by radiant damage or by a critical hit. After the saving throw succeeds, you can't use this feature again until you finish a long rest" */
 if(alvo.hp<=0&&alvo.rec.sepultura>0&&tipo!=='radiante'&&!(opt.partes||[]).some(function(p){return p.tipo==='radiante'&&p.q>0})&&!opt.crit){if(await salvaguarda(alvo,'car',5+sofrido,alvo.name+': Força da Sepultura',{fora:1})){alvo.rec.sepultura=0;alvo.hp=1;flutua(alvo,'não cai','#c0a0ff');log('<b>'+alvo.name+'</b> se agarra à vida (Força da Sepultura).')}}
 if(alvo.hp<=0&&alvo.fi.implacavel&&sofrido<=alvo.fi.implacavel&&!alvo.implacavelUsado){alvo.implacavelUsado=true;alvo.hp=1;flutua(alvo,'implacável','#ffb070');log('<b>'+alvo.name+'</b> é implacável: fica com 1 PV.','ko')}
 if(alvo.hp<=0&&rt(alvo,'Resistência Implacável')&&!alvo.implacavelUsado&&!alvo.morto){alvo.implacavelUsado=true;alvo.hp=1;flutua(alvo,'implacável','#ffb070');log('<b>'+alvo.name+'</b> usa Resistência Implacável: fica com 1 PV.');if(tal(alvo,'furia-orc')&&reacaoLivre(alvo)){var iv=inimigos(alvo).filter(function(o){return o.hp>0&&ameaca(alvo,o,altura(o),o.alt)})[0];if(iv){alvo.reacao=false;log('<b>'+alvo.name+'</b> revida (Fúria Orc).');await atacar(alvo,iv,ameaca(alvo,iv,altura(iv),iv.alt),{titulo:alvo.name+' · Fúria Orc',semManobra:1})}}}
 if(alvo.hp<=0&&alvo.fi.fortitude&&tipo!=='radiante'&&!opt.crit){
  var ok=await salvaguarda(alvo,'con',5+qtd,alvo.name+': Fortitude dos Mortos-Vivos');
  if(ok){alvo.hp=1;flutua(alvo,'resiste!','#c9e07a')}
 }
 if(alvo.hp>0){tocar(alvo,'hurt');setTimeout(function(){if(alvo.anim==='hurt'&&podeAgir(alvo))tocar(alvo,'idle')},durTot(alvo,'hurt'))}
 else if(alvo.team==='a'&&!alvo.criatura&&qtd-antes<alvo.hpMax){caiu(alvo)}else morre(alvo);
 if(alvo.conc&&!alvo.morto){if(alvo.hp<=0)fimConc(alvo,'caiu');else{var ok2=await salvaConc(alvo,Math.max(10,Math.floor(sofrido/2)),alvo.name+': manter a concentração',fonte);if(!ok2)fimConc(alvo,'perdeu a concentração')}}
 orderBar();painel(alvo);
 /* reação ao sofrer dano (Repreensão Infernal, Absorver Elementos) */
 if(alvo.ef.enfeiticado&&alvo.ef.enfeiticado.olhar&&!alvo.morto)fimOlhar(alvo,'<b>'+alvo.name+'</b> sofre dano: o Olhar Hipnótico acaba.');
 if(alvo.ef.incapacitado&&alvo.ef.incapacitado.padrao&&!alvo.morto)fimPadrao(alvo,alvo.name+' sofre dano e acorda do Padrão Hipnótico.');
 var enf=alvo.ef.enfeiticado;if(enf&&enf.quebraDano&&fonte&&enf.fonte&&(enf.soFonte?fonte===enf.fonte:fonte.team===enf.fonte.team)&&!alvo.morto)tiraEf(alvo,'enfeiticado',alvo.name+' sofre dano do lado de '+enf.fonte.name+': não está mais enfeitiçad'+oa(alvo)+'.');
 var sg=alvo.ef.sugerido;if(sg&&fonte&&sg.fonte&&fonte.team===sg.fonte.team&&!alvo.morto&&sg.fonte.conc&&sg.fonte.conc.efeito==='sugerido')fimConc(sg.fonte,(fonte===sg.fonte?'machuca ':'um aliado machuca ')+alvo.name);
 var ri=alvo.ef.incapacitado&&alvo.ef.incapacitado.riso;if(ri&&!alvo.morto&&alvo.hp>0){var okR=await salvaguarda(alvo,'sab',ri.cd,alvo.name+': salvaguarda contra o riso (com vantagem, pelo dano)',{pos:['sofreu dano']});if(okR){var fR=alvo.ef.incapacitado.fonte;tiraEf(alvo,'incapacitado',alvo.name+' para de rir.');if(fR&&fR.conc&&fR.conc.efeito==='incapacitado'){fR.conc.alvos=fR.conc.alvos.filter(function(a){return a!==alvo});if(!fR.conc.alvos.length)fR.conc=null}}}
 var qEl=opt.eletrica?0:(opt.partes||[{q:qtd0,tipo:tipo}]).reduce(function(s2,p){return s2+(p.tipo==='elétrico'?Math.max(0,p.q):0)},0);
 if(qEl>0&&!noAr(alvo)&&!dentro(alvo)&&aguaEm(alvo.x,alvo.z))await eletrifica(alvo,qEl,fonte);
 if(!alvo.morto&&alvo.hp>0)await reage('dano',{alvo:alvo,fonte:fonte||null,qtd:sofrido,tipo:tipo,ataque:!!opt.ataque});
}
function caiu(u){largaTudo(u);delete u.ef.bracos;delete u.ef.armaSagrada;delete u.ef.crepusculo;delete u.ef.cancao;u.hp=0;u.mortes={s:0,f:0};u.estavel=false;delete u.ef.escondido;u.ef.caido={};tocar(u,'hurt');setTimeout(function(){tocar(u,'ko')},durTot(u,'hurt'));log('<b>'+u.name+'</b> cai, inconsciente: vai rolar salvaguardas contra a morte.','ko');acabaFuria(u,'ficou inconsciente');limpaEfeitosDe(u)}
function morre(u){curaHex(u);if(u.invocado){var di=u.invocado;u.hp=0;u.morto=true;limpaEfeitosDe(u);u.morto=false;tiraInvocado(u,'volta ao mundo dos espíritos');if(di.conc&&di.conc.invocado===u){di.conc.invocado=null;fimConc(di,'viu a fera cair')}return}u.hp=0;u.morto=true;delete u.ef.furiaB;if(u.F.n.ko>1)tocar(u,'ko');else{tocar(u,'hurt');setTimeout(function(){tocar(u,'ko')},durTot(u,'hurt'))}log('<b>'+u.name+'</b> '+(u.familiar?'desaparece: volta ao plano de onde veio. Chamá-lo de novo é um ritual de 1 hora.':u.team==='a'?'morre.':'cai e não se levanta.'),'ko');limpaEfeitosDe(u);if(u.familiar){var dnF=u.familiar;if(dnF.familiarU===u)dnF.familiarU=null;setTimeout(function(){if(u.morto){u.fora=true;checaVisao();orderBar()}},durTot(u,'ko')+500)}var fp=companheiroDe(u);if(fp){log('<b>'+fp.name+'</b> se desfaz com a morte '+(fem(u)?'dela':'dele')+'.');morre(fp)}orderBar()}
/* Voto de Inimizade: "for 1 minute or until it drops to 0 hit points or falls unconscious" */
function acabaVoto(t){U.forEach(function(p){if(p.ef.voto&&p.ef.voto.alvo===t)tiraEf(p,'voto','O Voto de Inimizade de <b>'+p.name+'</b> acaba: '+t.name+' caiu.')})}
function limpaEfeitosDe(u){fimHex(u);delete u.ef.estrelas;if(espTotemDe(u))tiraMagico(u,'espTotem');if(u.conc)fimConc(u,null);soltaEngolido(u);checaAgarres();U.forEach(function(o){if(o.ef.marca&&o.ef.marca.fonte===u)delete o.ef.marca});acabaVoto(u);soltaAncestrais(u);confereVinculos()}
/* Discípulo da Vida: "Whenever you use a spell of 1st level or higher to restore hit points to a creature, the creature regains additional hit points equal to 2 + the spell's level" */
function maisVida(u,circ){return u.fi.discipuloVida&&circ>0?2+circ:0}
/* cura no máximo: Sinal de Esperança, ou Círculo da Mortalidade (mago: quem conjura; "restore hit points with a spell to a creature at 0 hit points") */
function curaMax(alvo,r,qtd,mago){var mort=!!(mago&&mago.fi.dom&&mago.fi.dom.k==='tumulo'&&alvo.hp<=0);if(!(alvo.ef.esperanca||mort)||!r||!r.faces)return qtd;var s=0,v=0;r.faces.forEach(function(f){s+=f.f;v+=f.v});var m=s+(qtd-v);if(m>qtd){log((mort?'Círculo da Mortalidade':'Sinal de Esperança')+': a cura de '+alvo.name+' sai no máximo ('+m+').')}return Math.max(qtd,m)}
function cura(alvo,qtd,fonte,naoMagica){if(alvo.morto)return;if(qtd>0&&CONJ&&CONJ.u===fonte)CONJ.curou=1;if(alvo.ef.semCura){flutua(alvo,'não cura','#a0f0c0');log(alvo.name+' não recupera PV ('+(alvo.ef.semCura.nome||'Toque Arrepiante')+').');painel(alvo);return}if(naoMagica&&alvo.ef.doente){flutua(alvo,'doente','#ffb0a0');log(alvo.name+' está doente: só recupera PV por magia.');painel(alvo);return}var era=alvo.hp;alvo.hp=Math.min(alvo.hpMax,alvo.hp+qtd);flutua(alvo,'+'+(alvo.hp-era),'#8af0a0');fx('cura',peito(alvo));
 if(era<=0&&alvo.hp>0){alvo.mortes={s:0,f:0};tocar(alvo,'idle');log('<b>'+alvo.name+'</b> volta a si com '+alvo.hp+' PV.','ok')}orderBar();painel(alvo)}
function fimConc(u,motivo){var c=u.conc;if(!c)return;u.conc=null;if(c.invocado)tiraInvocado(c.invocado);if(c.efeito==='fogueira'||c.efeito==='globos'||c.efeito==='duplicata')tiraMagico(u,c.efeito);if(c.efeito==='imagem'){var imC=imagemDe(u);if(imC){tiraUm(imC);visV++;checaVisao()}}if(c.zona)tiraMagico(u,c.zona);if(c.zona==='redemoinho'&&tiraPoeira(u))checaVisao();
 if(c.treva){NUVENS=NUVENS.filter(function(n){return !(n.treva&&n.dono===u)});visV++;checaVisao()}
 if(c.nevoa){NUVENS=NUVENS.filter(function(n){return !(n.nevoa&&n.dono===u)});visV++;checaVisao()}
 if(c.efeito==='preparada'){delete u.ef.preparado;log(motivo?'<b>'+u.name+'</b> '+motivo+': a magia preparada ('+MG[c.magia].nome+') se perde.':'A magia que '+u.name+' preparou ('+MG[c.magia].nome+') se perde.')}
 else if(motivo)log('<b>'+u.name+'</b> '+motivo+': '+MG[c.magia].nome+' termina.');
 c.alvos.forEach(function(a){soltaDaConc(u,c,a)});
 painel(sel);if(ativo&&!busy&&!modo)menu()}
/* o fim da magia de concentração c (de u) no alvo a */
function soltaDaConc(u,c,a){var antes=casas(a),e0=a.ef[c.efeito];if(e0&&e0.conc&&e0.fonte&&e0.fonte!==u)return;   /* outra pessoa conjurou por cima: agora o efeito é dela */
  delete a.ef[c.efeito];saiEfeito(a,c.efeito,e0);
  /* fim de Velocidade: letargia, não age até depois do próximo turno */
  if(c.efeito==='velocidade'&&!a.morto&&a.hp>0){a.ef.letargico={};flutua(a,'letárgico','#c9c6e8');log(a.name+' fica letárgico com o fim de Velocidade: não age até depois do próximo turno.');if(a===ativo){a.mov=0;a.acao=false;a.bonus=false;a.acaoExtra=false;a.ataquesRest=0}}
  else if(a===ativo){var dep=casas(a);a.mov=dep<antes?Math.max(0,a.mov-(antes-dep)):a.mov+dep-antes}}   /* solto (ou voando de novo) no próprio turno: ainda anda o que o deslocamento permitir */
/* o que fica para trás quando um efeito acaba (por tiraEf ou pelo fim da concentração): os PV temporários do Urso (Aprimorar Habilidade) e o voo de quem estava preso à terra */
function saiEfeito(u,k,e){if(!e)return;
 if(k==='incapacitado'&&e.padrao&&u.ef.enfeiticado&&u.ef.enfeiticado.padrao)delete u.ef.enfeiticado;
 if(k==='incapacitado'&&e.olhar&&u.ef.enfeiticado&&u.ef.enfeiticado.olhar)delete u.ef.enfeiticado;
 if(k==='enfeiticado'&&e.olhar&&u.ef.incapacitado&&u.ef.incapacitado.olhar)delete u.ef.incapacitado;
 if(k==='incapacitado'&&e.pedra&&u.ef.enfeiticado&&u.ef.enfeiticado.pedra)delete u.ef.enfeiticado;
 if(k==='enfeiticado'&&e.pedra&&u.ef.incapacitado&&u.ef.incapacitado.pedra)delete u.ef.incapacitado;
 if(k==='laminaSombria')tiraLamina(u);
 if(k==='elixirVoo'&&u.ef.voo&&u.ef.voo.so)alternaVoo(u);
 if(k==='furiaB'){soltaAncestrais(u);furiaAcaba(u,e)}
 if(k==='banido'){if(e.deVez){log('<b>'+u.name+'</b> ficou no plano de onde veio e não volta.');u.hp=0;morre(u);u.fora=true;if(u.spr)u.spr.visible=false;if(u.sh)u.sh.visible=false}else voltaDoBanimento(u)}
 if(k==='fingeMorte'){['cego','incapacitado'].forEach(function(q){if(u.ef[q]&&u.ef[q].fm)delete u.ef[q]});if(e.veneno&&!u.ef.envenenado){u.ef.envenenado=e.veneno;log('O veneno volta a fazer efeito em <b>'+u.name+'</b>.')}}
 if(k==='metalQuente'){CHAO.forEach(function(c){if(c.dono===u)delete c.quente});if(u.ef.queimado&&u.ef.queimado.fonte===e.fonte)delete u.ef.queimado}   /* acabou a magia: o metal largado no chão esfria e a desvantagem também passa */
 if(k==='alterar')alteraFicha(u,'');
 if(k==='calmo'&&e.guardado)Object.keys(e.guardado).forEach(function(kk){var g=e.guardado[kk],gc=g.conc&&g.fonte&&g.fonte.conc;if(g.conc&&!(gc&&gc.alvos.indexOf(u)>=0))return;if(g.dur&&(g.dur.n-=Math.max(0,rodada-e.desde))<=0)return;if(!u.ef[kk]){u.ef[kk]=e.guardado[kk];log('<b>'+u.name+'</b> volta a ficar '+nomeEf(u,kk)+': a calma acabou.')}});
 if(k==='ventoProt')checaVisao();
 if(k==='levita'&&e.alt>0&&!u.morto&&u.hp>0)log('<b>'+u.name+'</b> desce flutuando suavemente até o chão (a Levitação acabou): sem dano.');
 if(k==='aprimorado'&&e.pvtDe&&u.pvtDe===e.pvtDe&&u.pvt>0){u.pvt=0;u.pvtDe=null;log('Os PV temporários de Aprimorar Habilidade de <b>'+u.name+'</b> acabam.')}
 if(k==='terrenado'&&e.voo&&!u.morto&&u.hp>0&&!u.ef.voo&&(e.voo.nat||(e.voo.fonte&&e.voo.fonte.conc&&e.voo.fonte.conc.efeito==='voo'&&e.voo.fonte.conc.alvos.indexOf(u)>=0))){u.ef.voo=e.voo;log('<b>'+u.name+'</b> volta a voar.')}}
function iniciaConc(u,magia,efeito,alvos){var cj=CONJ&&CONJ.u===u&&CONJ.id===magia?CONJ:null;
 if(cj&&cj.segundo&&u.conc&&u.conc!==cj.conc0&&u.conc.magia===magia&&u.conc.efeito===efeito){alvos.forEach(function(o){if(u.conc.alvos.indexOf(o)<0)u.conc.alvos.push(o)});return}   /* Magia Gêmea: uma concentração só, com os dois alvos */
 if(u.conc)fimConc(u,'troca de concentração');u.conc={magia:magia,efeito:efeito,alvos:alvos,rodadas:mgDe(u,magia).rod||0,circ:cj&&cj.circ||mgDe(u,magia).gasta||MG[magia].circ}}   /* circ: o círculo do espaço gasto (Dissipar Magia) */

/* ======================================================= condições e efeitos com duração
   u.ef[chave] = { fonte, conc, dur: {n, u, quando}, salva: {atr, cd, quando, nome}, gat: {quando, dano, tipo, cura, salv, cd, metade, nome}, resist, imune, vuln }
   dur: acaba depois de n começos ('inicio') ou fins ('fim') de turno de dur.u. salva: nova salvaguarda a
   cada começo/fim de turno de quem tem o efeito. gat: dano ou cura a cada começo/fim de turno. */
function nomeEf(u,k){if(k==='meta'&&NOME_META[u.ef.meta])return NOME_META[u.ef.meta]+' armada';var g={distraido:'distraíd',ajudado:'ajudad',preparado:'preparad',oleo:'cobert'}[k];if(g)return g+oa(u)+(k==='oleo'?' de óleo':'');var c=B5.COND[k];if(k==='exaustao')return 'exaustão '+B5.exaustao(u.ef);if(k==='furiaB'&&u.ef.furiaB&&u.ef.furiaB.frenesi)return 'Fúria Frenética';if(k==='escondido')return 'escondid'+oa(u);return c?(fem(u)?c.f:c.n):(NOMES_EF[k]||k)}
function efMal(k){return !!(EF_MAL[k]||(B5.COND[k]&&B5.COND[k].mal))}
function rodEf(u,k){var e=u.ef[k],n=e&&e.dur&&e.dur.n;if(!n)return '';if(n>=600)return ' · '+String(Math.round(n/60)/10).replace('.',',')+' h';if(n>=100)return ' · '+Math.round(n/10)+' min';return ' · '+n+(n>1?' rodadas':' rodada')}   /* 1 rodada = 6 s: 100 rodadas = 10 min, 600 = 1 h */
/* o que cada efeito faz (pedido do Gabriel): aparece ao passar o mouse na etiqueta e na ficha completa (bloco Efeitos agora) */
var TIT_EF={manoplado:function(u){return 'Levou um golpe da Manopla Trovejante: desvantagem para atacar quem não for '+u.ef.manoplado.fonte.name+', até o próximo turno '+(fem(u.ef.manoplado.fonte)?'dela':'dele')+'.'},ousadia:'Soma 1d4 em cada ataque e salvaguarda (1 minuto).',elixirVoo:'Pode levantar voo e pousar sem gastar nada; voando, anda 3 m por turno (10 minutos).',elixirRap:'+3 m de deslocamento (1 hora).',elixirRes:'+1 na CA (10 minutos).',simbiose:'Enquanto durarem os PV temporários do Corpo Simbiótico: +1d6 necrótico nos golpes corpo a corpo e o Halo de Esporos rola dois dados.',estrelas:function(u){return {arqueiro:'Arqueiro: com a ação bônus, uma flecha de 1d8+'+u.fi.druida.sab+' radiante a até 18 m.',calice:'Cálice: cada magia com espaço que cura dá mais 1d8+'+u.fi.druida.sab+' PV a alguém a até 9 m.',dragao:'Dragão: 9 ou menos no d20 vira 10 na concentração e nos testes de Inteligência e Sabedoria.'}[u.ef.estrelas.f]+' Ilumina 3 m (10 minutos).'},meta:function(u){return NOME_META[u.ef.meta]+(u.ef.meta==='transmutada'?' ('+u.metaTipo+')':'')+': entra na próxima magia em que servir.'},metaP:function(u){return 'Rola de novo até '+carMeta(u)+' dados de dano que saírem baixos na próxima magia (1 ponto).'},mares:'Vantagem no próximo ataque, teste ou salvaguarda.',soTruques:'Usou a Deflexão Arcana: até o fim do próximo turno, só truques.',cancao:function(u){return 'Soma '+u.fi.arc.int+' (Inteligência) à CA e às salvaguardas de concentração, anda 3 m a mais e tem vantagem em Acrobacia (1 minuto; acaba se atacar com as duas mãos).'},barreira:function(u){return 'A barreira sofre o dano no lugar de '+u.name+': '+u.ef.barreira.n+' de '+u.fi.recursos.barreira+' PV. Cada abjuração de 1º círculo ou maior devolve o dobro do círculo.'},crepusculo:'Cada aliado que termina o turno a até 9 m ganha PV temporários ou se livra do medo ou do encanto. Dá penumbra no escuro.',balsamoPaz:function(u){return 'Anda sem provocar ataques e cura cada aliado ferido por quem passar ('+R5.m(u.ef.balsamoPaz.resta*5)+' restantes).'},olhosNoite:'Visão no escuro de 90 m.',olhosSep:'Sente mortos-vivos a até 18 m, mesmo escondidos, até o fim do próximo turno.',eras:function(u){return 'Proficiência em '+PER_ERAS[u.ef.eras.per]+'.'},elo:function(u){return 'Ligado por '+u.ef.elo.fonte.name+': com outro do elo a até 9 m, uma vez por turno, soma 1d4 num ataque, teste ou salvaguarda que ia falhar.'},trapaceiro:'Vantagem em testes de Furtividade.',sepultura:'O próximo ataque de quem marcou, ou de um aliado dele, que acertar causa o dobro.',destrutiva:'O próximo dano elétrico ou trovejante sai no máximo e gasta o Canalizar Divindade.',duplicata:'Uma cópia ilusória: vantagem contra quem está ao lado dos dois, e magias miradas podem sair dela (concentração).',abjurado:'Abjurar Inimigo: anda pela metade por 1 minuto, ou até sofrer dano.',presa:function(u){var e=u.ef.presa;return e.k==='planar'?'O próximo acerto com arma em '+e.alvo.name+', neste turno, causa só energia e '+u.fi.presa.d+' a mais.':'O primeiro acerto com arma em '+e.alvo.name+', em cada turno, causa '+u.fi.presa.d+' a mais.'},sentidoDiv:'Sente celestiais, corruptores e mortos-vivos a até 18 m, mesmo escondidos, até o fim do próximo turno.',predileto:'Marcado como Inimigo Predileto: o primeiro acerto do patrulheiro em cada turno dele causa dano a mais.',armaSagrada:function(u){var e=u.ef.armaSagrada;return (e.nome||'A arma')+': +'+e.n+' nas jogadas de ataque; brilha (luz plena até 6 m, penumbra até 12 m).'},voto:function(u){return 'Vantagem nos ataques contra '+u.ef.voto.alvo.name+'.'},vigilia:'Vantagem nas salvaguardas de Int, Sab e Car.',atleta:'Vantagem em Atletismo e Acrobacia.',desafiado:'Não se afasta mais de 9 m de quem desafiou.',perspicaz:'Ataque Furtivo contra o alvo lido, sem vantagem.',presas:'Golpes desarmados alcançam 4,5 m e causam fogo.',bracos:'Golpes desarmados com alcance de 3 m e dano de energia; Sabedoria no lugar da Força em testes e salvaguardas.',aparaKensei:'+2 de CA.',passoVento:'Salto dobrado neste turno.',atordoante:'No próximo acerto corpo a corpo.',maoDanosa:'No próximo golpe desarmado.',tiroKensei:'+1d4 nos acertos à distância neste turno.',finta:'Vantagem no próximo ataque contra o alvo da finta.',trocaCA:'Soma o dado da Troca Tática à CA.',golpePsi:'Golpe Psíquico armado.',runaFogo:'Runa do Fogo armada.',gigante:'Poder do Gigante: vantagem em Força e +1d6 num golpe por turno.',runaGelo:'Runa do Gelo: +2 em testes e salvaguardas de Força e Constituição.',banido:'Banido: fora do mapa até o fim do próximo turno; não age e nada o alcança.',marcaCav:function(u){var f=u.ef.marcaCav.fonte;return 'Marcad'+oa(u)+' por '+f.name+': ao lado de '+f.name+', desvantagem para atacar outros; ferindo outro, pode ser punid'+oa(u)+'.'},tiroArcano:function(u){return 'Tiro Arcano armado: '+TIROS[u.ef.tiroArcano.k].nome+'.'},debilitado:'Flecha Debilitante: o dano das armas cai pela metade.',sombraSeta:'Flecha Sombria: não enxerga além de 1,5 m.',agarradora:'Flecha Agarradora: deslocamento −3 m e 2d6 cortante ao andar, uma vez por turno. Uma ação (Atletismo) arranca.',espirito:'Espírito Combativo: vantagem nos ataques com arma até o fim do turno.',ancestrais:'Protetores Ancestrais: desvantagem para atacar quem não seja o bárbaro, e os outros resistem ao dano dos seus ataques.',magiaLenta:function(u){var e=u.ef.magiaLenta;return 'Lentidão: '+MG[e.id].nome+' atrasou. '+(e.turno===u.turnoNum?'No próximo turno':'Neste turno')+', a ação a completa; sem isso, a magia se perde.'},manobra:function(u){return 'Manobra armada: '+MANOBRAS[u.ef.manobra.k].nome+'.'},provocado:'Desvantagem para atacar quem não seja quem o provocou.',furiaB:function(u){var e=u.ef.furiaB,tt=txtTotem(u);return (e.frenesi?'Frenesi (ataque corpo a corpo como ação bônus; ao acabar, 1 nível de exaustão). ':'')+'Fúria: '+(e.forca?'+'+e.dano+' no dano corpo a corpo com Força, resistência a dano físico, vantagem em Força':'de armadura pesada, sem os benefícios')+(tt?'. '+tt:'')+'. Acaba se não atacar nem sofrer dano, ou em 1 minuto.'},descuidado:function(){return 'Ataque Descuidado: vantagem nos ataques corpo a corpo com Força; os ataques contra quem ataca assim têm vantagem até o próximo turno.'},fingeMorte:function(){return 'Fingir Morte: parece morto; cego, incapacitado, deslocamento 0, resistência a todo dano, menos psíquico (1 hora).'},fortaleza:function(){return 'Fortaleza do Intelecto: resistência a dano psíquico e vantagem em salvaguardas de Inteligência, Sabedoria e Carisma (concentração, 1 hora).'},flechaRel:function(u){return 'Flecha Relâmpago: o próximo ataque à distância com arma vira um raio de '+u.ef.flechaRel.dano+' elétrico (concentração, 1 minuto).'},esperanca:function(){return 'Sinal de Esperança: vantagem em Sabedoria e nas salvaguardas contra a morte; toda cura sai no máximo (concentração, 1 minuto).'},alterar:function(u){var f=FORMAS_ALT[u.ef.alterar.modo];return 'Alterar-se: '+(f?f.txt:'transformando')+' (concentração, 1 hora).'},fantasma:function(u){return 'Força Fantasmagórica: acredita numa ilusão'+(u.ef.fantasma.ameaca?' que fere (1d6 psíquico por rodada)':'')+'. A ação em Investigação (CD '+u.ef.fantasma.cd+') desfaz (concentração, 1 minuto).'},calmo:function(u){return u.ef.calmo.ind?'Acalmar Emoções: indiferente; não ataca o lado de quem conjurou até ser ferido ou ver um amigo ferido (concentração, 1 minuto).':'Acalmar Emoções: medo e encanto suspensos (concentração, 1 minuto).'},laminaSombria:function(u){return 'Lâmina Sombria: espada de sombra na mão, com vantagem contra alvo na penumbra ou no escuro (concentração, 1 minuto).'},ventoProt:function(u){return 'Vento Protetor: 3 m em volta; ensurdece, é terreno difícil para os outros e atrapalha tiros que entram ou saem (concentração, 10 minutos).'},levita:function(u){var e=u.ef.levita;return 'Levitação: a '+R5.m(e.alt*R5.PE_NIVEL)+' do chão. Não anda sem algo fixo para se empurrar; quem conjurou muda a altitude (concentração, 10 minutos).'},terrenado:function(u){return 'Prender à Terra: o deslocamento de voo é 0 e quem estava no ar desceu (concentração, 1 minuto).'},aprimorado:function(u){var e=u.ef.aprimorado;return 'Aprimorar Habilidade ('+APRIM[e.atr].n+'): vantagem nos testes de '+R5.NOME_ATR[e.atr]+APRIM[e.atr].extra+' (concentração, 1 hora).'},passosSP:function(u){return 'Passos sem Pegadas: +10 em Furtividade para quem conjurou e os aliados a até 9 m, que não deixam rastros (concentração, 1 hora).'},rastreado:function(u){var f=u.ef.rastreado.fonte;return 'Agulha Mental: '+f.name+' sempre sabe onde '+(fem(u)?'ela':'ele')+' está, '+(fem(u)?'ela':'ele')+' não consegue se esconder de '+f.name+' e a invisibilidade não vale contra '+f.name+' (concentração, 1 hora).'},vinculo:function(u){var f=u.ef.vinculo.fonte;return 'Vínculo de Proteção com '+f.name+': +1 na CA e nas salvaguardas, resistência a todo dano e '+f.name+' sofre o mesmo dano (vale a até 18 m e enquanto '+f.name+' estiver de pé).'},sopro:function(u){var s=u.ef.sopro;return 'Sopro do Dragão: com a ação, exala '+s.tipo+' num cone de 4,5 m ('+s.dano+', Destreza CD '+s.cd+' para metade).'},espelho:function(u){var n=u.ef.espelho.n;return 'Imagem Espelhada: '+n+' imagem'+(n>1?'ns':'')+'; um ataque pode ir numa delas em vez de acertar.'},laminaFogo:function(u){return 'Lâmina Flamejante: com a ação, ataque mágico corpo a corpo ('+u.ef.laminaFogo.dano+' de fogo); ilumina em volta (concentração).'},aumentado:function(u){var e=u.ef.aumentado;return e.k==='aum'?'Aumentado: vantagem em testes e salvaguardas de Força e +1d4 de dano com armas (concentração de '+e.fonte.name+', 1 minuto). O tamanho no mapa não muda.':'Reduzido: desvantagem em testes e salvaguardas de Força e −1d4 de dano com armas, mínimo 1 (concentração de '+e.fonte.name+', 1 minuto). O tamanho no mapa não muda.'},
 guardioes:function(u){var e=u.ef.guardioes;return 'Espíritos Guardiões: aura de 4,5 m; quem não é do time faz Sabedoria ou sofre '+e.dado+' de '+e.tipo+' quando a aura o alcança, ao entrar ou ao começar o turno nela, e anda pela metade (concentração, 10 minutos).'},meteoros:function(u){return 'Meteoros Diminutos de Melf: '+u.ef.meteoros.n+' meteoros restantes; a ação bônus manda 1 ou 2 a um ponto (concentração, 10 minutos).'},maldicao:function(u){var e=u.ef.maldicao;return 'Rogar Maldição de '+e.fonte.name+': '+(e.k==='atr'?'desvantagem em testes e salvaguardas de '+R5.NOME_ATR[e.atr]:e.k==='atq'?'desvantagem nos ataques contra '+e.fonte.name:e.k==='agir'?'Sabedoria no começo de cada turno ou perde a ação':'sofre +1d8 necrótico dos golpes de '+e.fonte.name)+' (concentração, 1 minuto).'},flechas:function(u){return 'Flechas Flamejantes: '+u.ef.flechas.n+' flecha'+(u.ef.flechas.n>1?'s ou virotes':' ou virote')+' na aljava; cada um que acertar causa +1d6 de fogo, e se gasta acertando ou errando (concentração, 1 hora).'},manto:function(u){return 'Manto do Cruzado: aura de 9 m; os acertos de arma de quem não é hostil nela causam +1d4 radiante (concentração, 1 minuto).'},mortalha:function(u){var e=u.ef.mortalha;return 'Mortalha Espiritual: ataques contra alvos a até 3 m causam +'+e.dado+' de '+e.tipo+', e o alvo não cura até o próximo turno; inimigo à vista que começa o turno a até 3 m anda 3 m a menos (concentração, 1 minuto).'},auraVit:function(u){return 'Aura de Vitalidade: aura de 9 m; a ação bônus cura 2d6 em uma criatura dentro dela a cada turno (concentração, 1 minuto).'},lentidao:function(u){return 'Lentidão: deslocamento pela metade, −2 na CA e nas salvaguardas de Destreza, sem reações, e só uma ação ou ação bônus por turno. Repete a salvaguarda de Sabedoria no fim de cada turno.'},protEnergia:function(u){return 'Resistência a dano '+u.ef.protEnergia.tipo+' (Proteção contra Energia, concentração, 1 hora).'},protVeneno:function(u){return 'Resistência a dano de veneno e vantagem nas salvaguardas contra ficar envenenado (1 hora).'},chicote:function(u){return 'Chicote Mental: sem reações até o fim do próximo turno; neste turno escolhe só mover, ação ou ação bônus.'},
 auxilio:function(u){return 'Auxílio: +'+u.ef.auxilio.pv+' PV máximos e atuais (8 horas).'},
 armaMagica:function(u){var e=u.ef.armaMagica;return e.nome+' é mágica: +'+e.mais+' no ataque e '+(e.elem?'+'+e.mais+'d4 de '+e.elem+' no dano':'no dano')+' (concentração de '+e.fonte.name+', 1 hora).'},
 peleArvore:'A CA não pode ser menor que 16 (concentração de quem conjurou, 1 hora).',
 verInv:'Enxerga criaturas e objetos invisíveis como se fossem visíveis (1 hora).',
 nublar:'Seu contorno é um borrão: quem depende da visão ataca com desvantagem (concentração, 1 minuto).',visaoEscuro:'Enxerga no escuro (penumbra) a 18 m (8 horas).',brilha:'Marcado pela Destruição Marcante: não se beneficia de invisibilidade e emite penumbra a 1,5 m (concentração).',enfraquecido:'Ataques com arma que usam Força causam metade do dano (repete Constituição no fim de cada turno dele).',
 flechaAcida:function(u){return 'Coberto de ácido (Flecha Ácida de Melf): '+u.ef.flechaAcida.gat.dano+' de ácido no fim do próximo turno.'},fadas:function(u){return 'Contornado de luz (Fogo das Fadas): quem o vê tem vantagem nos ataques contra ele; não aproveita ser invisível; penumbra de 3 m em volta (concentração de '+u.ef.fadas.fonte.name+').'},
 caustico:function(u){return 'Coberto de ácido: '+u.ef.caustico.gat.dano+' de ácido no começo de cada turno. Uma ação (dele ou de quem está a 1,5 m) raspa (concentração de '+u.ef.caustico.fonte.name+').'},
 raioBruxa:function(u){var f=u.ef.raioBruxa.fonte;return 'Ligado a '+f.name+' por um arco de energia: a ação de '+f.name+' causa 1d12 elétrico automático. Acaba se '+f.name+' usar a ação em outra coisa, ou se o alvo ficar a mais de 9 m ou fora da vista (concentração).'},
 absorver:function(u){return 'Resistência a '+u.ef.absorver.tipo+' até o começo do próximo turno (Absorver Elementos).'},
 absorverGolpe:function(u){var e=u.ef.absorverGolpe;return 'No próximo turno, o primeiro acerto corpo a corpo causa +'+e.dano+' de '+e.tipo+' (Absorver Elementos).'},
 doente:'Só recupera PV por magia; o máximo de PV cai a cada 24 horas até a doença ser curada.',
 heroismo:function(u){return 'Imune a amedrontado e ganha '+u.ef.heroismo.pvt+' PV temporários no começo de cada turno (concentração de quem conjurou, até 1 minuto).'},
 proxGolpe:function(u){var p=u.ef.proxGolpe;return p.nome+': o próximo acerto com arma '+(p.arma==='corpo'?'corpo a corpo ':p.arma==='dist'?'à distância ':'')+PROX_TXT[p.efeito](p)+' (concentração).'},
 queimando:function(u){var e=u.ef.queimando;return 'No começo de cada turno, '+e.gat.dano+' de fogo e salvaguarda de Constituição para apagar. Uma ação (dele ou de quem está a 1,5 m) apaga.'},
 bruxaria:function(u){var e=u.ef.bruxaria;return 'Cada acerto de '+e.fonte.name+' causa 1d6 necrótico a mais; desvantagem nos testes de '+R5.NOME_ATR[e.atr]+' (concentração).'},
 zefiro:function(u){return 'Andar não provoca ataques de oportunidade'+(u.ef.zefiro.usado?'':'; uma vez, no turno: vantagem num ataque com arma, +1d8 de energia se acertar e +9 m de deslocamento')+' (concentração).'},
 escudoArcano:'+5 de CA até o começo do próximo turno; os Mísseis Mágicos não o atingem.',
 escudoFe:'+2 de CA enquanto quem conjurou mantiver a concentração (até 10 minutos).',
 favorDivino:'Os ataques com arma causam 1d4 de dano radiante a mais (concentração, até 1 minuto).',
 armaduraArcana:'Sem armadura, a CA base vira 13 + Destreza (8 horas).',
 agathys:function(u){return 'Enquanto durarem os PV temporários da magia, quem acertar '+u.name+' corpo a corpo sofre '+u.ef.agathys.frio+' de frio.'},
 perdicao:'Tira 1d4 das jogadas de ataque e das salvaguardas, enquanto quem conjurou mantiver a concentração (até 1 minuto).',
 bencao:'Soma 1d4 às jogadas de ataque e às salvaguardas, enquanto quem conjurou mantiver a concentração (até 1 minuto).',
 golpeCerteiro:function(u){var a=u.ef.golpeCerteiro.alvo;return 'No próximo turno de '+u.name+', o primeiro ataque d'+(fem(u)?'ela':'ele')+' contra '+(a?a.name:'o alvo')+' tem vantagem (concentração). Só vale para '+u.name+'.'},
 protecaoLaminas:'Metade do dano contundente, cortante e perfurante de ataques com arma, até o fim do próximo turno.',
 shillelagh:'O bordão ou a clava usa d8 e o atributo de conjuração no ataque e no dano (1 minuto).',
 orientacao:'Soma 1d4 ao próximo teste de atributo (concentração, até 1 minuto).',
 resistencia:'Soma 1d4 à próxima salvaguarda (concentração, até 1 minuto).',
 trovejante:'Se andar por vontade própria antes do próximo turno de quem conjurou, sofre o trovão (Lâmina Trovejante).',
 zombado:'Desvantagem na próxima jogada de ataque, antes do fim do próximo turno (Zombaria Viciosa).',
 enregelado:'Desvantagem no próximo ataque com arma, antes do fim do próximo turno de quem conjurou (Enregelar).',
 lasca:'Tira 1d4 da próxima salvaguarda (Lasca Mental).',
 semCura:'Não recupera PV até o começo do próximo turno de quem conjurou (Toque Arrepiante).',
 arrepiado:'Desvantagem nos ataques contra quem conjurou o Toque Arrepiante.',
 distraido:'O primeiro ataque de um aliado de quem ajudou contra ele tem vantagem (Ajudar).',
 ajudado:'Vantagem no próximo teste de atributo (Ajudar).',
 preparado:'Reage quando um inimigo chegar ao alcance, até o próximo turno (Preparar).',
 oleo:'O próximo dano de fogo soma 5 (óleo).',
 letargico:'Não age até depois do próximo turno (fim de Velocidade).',
 passos:'+3 m de deslocamento (Passos Longos, 1 hora).',
 recuo:'Pode usar Disparada como ação bônus (Recuo Acelerado, concentração).',
 aranha:'Escala paredes e tetos sem teste (Patas de Aranha, concentração).',
 voo:'Deslocamento de voo de 18 m (Voo, concentração).',
 velocidade:'Deslocamento dobrado, +2 de CA, vantagem nas salvaguardas de Destreza e uma ação extra (Velocidade, concentração).',
 lento:'−3 m de deslocamento até o começo do próximo turno de quem conjurou (Raio de Gelo).',
 semReacao:'Não pode usar reações até o começo do próximo turno.',
 marca:'Quem marcou causa 1d6 a mais nos acertos com arma contra ele (Marca do Caçador).',
 guia:'O próximo ataque contra ele tem vantagem (Raio Guia).',
 dormindo:'Inconsciente até sofrer dano ou alguém usar a ação para acordá-lo (Sono, 1 minuto).',
 expulso:'Foge de quem o expulsou e não reage (1 minuto, ou até sofrer dano).',
 esquiva:'Ataques contra ele têm desvantagem e as salvaguardas de Destreza têm vantagem, até o próximo turno.',
 desengajou:'Andar não provoca ataques de oportunidade neste turno.',
 escondido:'Os inimigos não sabem onde está: não miram nele, e o próximo ataque dele tem vantagem.',
 santuario:function(u){return 'Quem quiser atacá-lo, ou mirá-lo com uma magia que faz mal, passa antes em Sabedoria (CD '+u.ef.santuario.cd+') ou escolhe outro alvo; áreas não contam. Acaba se ele atacar, causar dano ou conjurar magia que afete um inimigo (Santuário, 1 minuto).'},
 salto:'A distância do salto triplica (Salto, 1 minuto).',
 protecaoBM:'Aberrações, celestiais, elementais, fadas, corruptores e mortos-vivos atacam com desvantagem e não conseguem enfeitiçá-lo nem amedrontá-lo; se já estiver, a nova salvaguarda tem vantagem (concentração, até 10 minutos).',
 molhado:'Vulnerável a elétrico e frio, resistente a fogo; as chamas nele apagam. Seca depois de 10 turnos fora da chuva, da poça e da água (regra da casa, como no BG3). Dano elétrico em quem está na água eletrifica a água toda: todos nela sofrem o mesmo dano.',
 detectaMagia:'Sente a magia a até 9 m: vê a aura das ilusões (enxerga através delas) e de quem está sob efeito de magia (concentração, até 10 minutos).',
 detectaBM:'Sente aberrações, celestiais, elementais, fadas, corruptores e mortos-vivos a até 9 m: quem estiver escondido deixa de estar (concentração, até 10 minutos).',
 metalQuente:function(u){var e=u.ef.metalQuente;return 'O metal que carrega ('+e.objNome+') está em brasa por causa de '+e.fonte.name+': a cada ação bônus '+(fem(e.fonte)?'dela':'dele')+', '+e.dano+' de fogo e salvaguarda de Constituição (concentração).'},
 queimado:function(u){return 'Queimado pelo metal em brasa: desvantagem em jogadas de ataque e testes de habilidade até o começo do próximo turno de quem conjurou.'},
 sugerido:function(u){var e=u.ef.sugerido;return 'Sob a Sugestão de '+e.fonte.name+': '+ORDEM_S[e.ordem].d+' (todo turno, até a concentração acabar ou '+(fem(u)?'ela':'ele')+' ser machucad'+oa(u)+' por '+e.fonte.name+' ou aliados).'},
 duelo:function(u){var e=u.ef.duelo;return 'Desafiado por '+e.fonte.name+' (Duelo Compelido): desvantagem nos ataques contra qualquer outro; para se afastar mais de 9 m de '+e.fonte.name+', Sabedoria (CD '+e.cd+') a cada tentativa (concentração).'},
 eloBestial:function(u){return 'Ligado a '+u.ef.eloBestial.fonte.name+' por telepatia: vantagem nos ataques contra quem está a 1,5 m de '+u.ef.eloBestial.fonte.name+' e à vista dele (concentração).'},
 comandado:function(u){var e=u.ef.comandado;return 'No próximo turno, obedece ao Comando de '+e.fonte.name+': '+ORDEM_C[e.ordem].d+'.'}};
function descEf(u,k){var c=B5.cond(k),t=c?c.t:TIT_EF[k];return typeof t==='function'?t(u):t||''}
function tagsEf(u){return Object.keys(u.ef).filter(function(k){return !(k==='caido'&&u.hp<=0)}).map(function(k){var t=descEf(u,k);return '<span class="'+(efMal(k)?'mal':'bom')+'"'+(t?' title="'+t+'"':'')+'>'+nomeEf(u,k)+(k==='impedido'&&naTeia(u)?' (teia · '+u.ef.impedido.teia.pv+' PV)':'')+rodEf(u,k)+'</span>'})
  .concat(u.subterraneo?['<span class="bom" title="Ninguém o vê nem o alcança; anda só cavando.">debaixo da terra</span>']:[])
  .concat(u.engolidoPor?['<span class="mal" title="Cego e impedido, com cobertura total; só alcança quem o engoliu.">engolid'+oa(u)+' por '+u.engolidoPor.name+'</span>']:[],u.dentroDe?['<span class="mal" title="Sai gastando 1,5 m e fica caído.">dentro de '+u.dentroDe.name+'</span>']:[],u.engolido?['<span class="bom">com '+u.engolido.name+' na barriga</span>']:[])
 .concat(u.gruda?['<span class="mal" title="Não ataca; no começo do turno, o alvo perde PV.">grudad'+oa(u)+' em '+u.gruda.alvo.name+'</span>']:[],grudadosEm(u).map(function(o){return '<span class="mal" title="Perde PV no começo do turno dela; arranque com uma ação.">com '+o.name+' grudad'+oa(o)+'</span>'}))}
function imuneCond(u,k){return (u.fi.imuneCond||[]).indexOf(k)>=0||(k==='amedrontado'&&!!u.ef.heroismo)}
function mudaMov(u,antes){if(u!==ativo)return;var dep=casas(u);u.mov+=dep-antes;if(!podeAgir(u)){u.acao=u.bonus=u.acaoExtra=false;u.ataquesRest=0;u.mov=0}cacheCam={k:'',c:null}}
/* ganhar voo: quem está preso à terra (deslocamento de voo 0) guarda o voo e só volta a voar quando a magia acabar; o voo natural vem antes do da magia Voo */
function ganhaVoo(u,e){var t=u.ef.terrenado;if(!t){u.ef.voo=e;return true}
 if(!(t.voo&&t.voo.nat))t.voo=e;log(u.name+' está pres'+oa(u)+' à terra: só vai voar quando Prender à Terra acabar.');return false}
function poeEf(u,k,e,mudo){
 if(u.morto)return false;if(imuneCond(u,k)){flutua(u,'imune','#c9c6e8');log(u.name+' é imune: não fica '+nomeEf(u,k)+'.');return false}
 if(k==='voo'&&u.ef.terrenado)return ganhaVoo(u,e);
 var fe=e&&e.fonte;if((k==='enfeiticado'||k==='amedrontado')&&u.ef.protecaoBM&&fe&&tipoProtBM(fe)){flutua(u,'protegid'+oa(u),'#fff3c0');log(u.name+' está sob Proteção contra o Bem e o Mal: '+fe.name+' não consegue deixá-l'+oa(u)+' '+nomeEf(u,k)+'.');return false}
 if(fe&&fe!==u&&fe.team!==u.team&&fe.ef&&fe.ef.santuario&&k!=='santuario')fimSantuario(fe,'afeta um inimigo');
 var antes=casas(u),c=B5.cond(k);e=Object.assign({},e||{});var fa=k==='agarrado'&&e.fonte,antesF=fa?casas(fa):0;if(e.dur){e.dur=Object.assign({quando:'inicio',n:1},e.dur);if(e.dur.u===ativo)e.dur.pula=e.dur.quando}
 if(k==='terrenado'){var t0=u.ef.terrenado;e.voo=u.ef.voo||(t0&&t0.voo)||null;delete u.ef.voo}   /* depois de medir o deslocamento (antes): no turno dele, o que sobrava do voo também sai */
 u.ef[k]=e;if(fa)mudaMov(fa,antesF);if(c===B5.COND.inconsciente){if(u.forma){voltaForma(u);log('<b>'+u.name+'</b> volta à forma normal.')}acabaFuria(u,k==='dormindo'?'adormeceu':'ficou inconsciente');acabaVoto(u);if(u.ef.armaSagrada)tiraEf(u,'armaSagrada','A Arma Sagrada de <b>'+u.name+'</b> se apaga.')}
 if(k!=='calmo'&&u.ef.calmo&&u.ef.calmo.ind&&fe&&fe!==u&&fe.team!==u.team&&(EF_MAL[k]||(c&&c.mal)))tiraEf(u,'calmo','<b>'+u.name+'</b> é afetad'+oa(u)+' por uma magia: a calma acaba.');
 if(c&&c.cai&&!u.ef.caido)u.ef.caido={};
 if((c&&c.incap||k==='banido')&&u.ef.bracos)tiraEf(u,'bracos','Os braços astrais de <b>'+u.name+'</b> somem.');
 if(c&&c.incap||k==='banido'){fimHex(u);if(u.ef.estrelas)tiraEf(u,'estrelas','As estrelas de <b>'+u.name+'</b> se apagam.');if(espTotemDe(u)){tiraMagico(u,'espTotem');log('O espírito totêmico de '+u.name+' some.')}}
 if((c&&c.incap||k==='banido')&&u.ef.cancao)tiraEf(u,'cancao','A Canção da Lâmina de <b>'+u.name+'</b> acaba.');
 if((c&&c.incap||k==='banido')&&u.ef.crepusculo)tiraEf(u,'crepusculo','O Santuário do Crepúsculo de <b>'+u.name+'</b> se apaga.');
 if((c&&c.incap||k==='banido')&&u.conc)fimConc(u,'perde a concentração');   /* banido (Flecha Banidora) também fica incapacitado */
 if(k==='exaustao')recalcPV(u);
 if(!mudo&&c){flutua(u,nomeEf(u,k),efMal(k)?'#ffb0a0':'#9fe0ff');log('<b>'+u.name+'</b> fica '+(k==='exaustao'?'com ':'')+nomeEf(u,k)+'.')}
 mudaMov(u,antes);soltaAgarrados();orderBar();painel(u);return true}
function tiraEf(u,k,msg){var e=u.ef[k];if(!e)return false;var antes=casas(u),fa=k==='agarrado'&&e.fonte,antesF=fa?casas(fa):0;delete u.ef[k];if(k==='impedido'&&e.armadilha)soltaArmadilha(u);if(fa)mudaMov(fa,antesF);if(k==='agarrado'&&u.ef.impedido&&u.ef.impedido.agarrao){if(u.ef.impedido.teia)delete u.ef.impedido.agarrao;else tiraEf(u,'impedido',u.name+' não está mais impedid'+oa(u)+'.')}
 if(k==='preparado'&&e.tipo==='magia'&&u.conc&&u.conc.efeito==='preparada'){u.conc=null;msg='A magia que '+u.name+' preparou ('+MG[e.id].nome+') se perde.'}
 if(e.conc&&e.fonte&&e.fonte.conc){var cc=e.fonte.conc;cc.alvos=cc.alvos.filter(function(a){return a!==u});if(!cc.alvos.length&&!cc.zona&&!cc.nevoa&&!cc.treva)e.fonte.conc=null}   /* magia de zona (Enredar, Teia) continua sem ninguém preso */
 if(k==='enfeiticado'&&e.trocaLado&&e.timeOrig){u.team=e.timeOrig;log('<b>'+u.name+'</b> volta para o lado de antes.');checaVisao()}
 if(k==='exaustao'||k==='auxilio')recalcPV(u);
 saiEfeito(u,k,e);
 if(msg)log(msg);mudaMov(u,antes);if(k==='furiaB'&&e.frenesi)cobraFrenesi(u);orderBar();painel(u);return true}   /* a exaustão do Frenesi vem depois do mudaMov: ela também muda o deslocamento, e contaria duas vezes */
/* agarrão acaba se quem agarra fica incapacitado ou se o agarrado sai do alcance dele (empurrão, teleporte, subida) */
/* Desafio do Campeão: "ends on the creature if you are incapacitated or die or if the creature is moved more than 30 feet away from you" (levada: empurrão, teleporte) */
function checaDesafios(levado){(U||[]).forEach(function(o){var e=o.ef.desafiado,f=e&&e.fonte;if(f&&(f.morto||!podeAgir(f)||(o===levado&&R5.distPes3(o,f,altura(o),altura(f))>30)))tiraEf(o,'desafiado','O Desafio do Campeão não prende mais <b>'+o.name+'</b>.')})}
function checaAgarres(levado){checaGrudes();checaDesafios(levado);U.forEach(function(o){var e=o.ef.agarrado,f=e&&e.fonte;if(!f)return;
 if(f.morto||!podeAgir(f))tiraEf(o,'agarrado',o.name+' se solta: '+f.name+' não consegue mais segurar.');
 else if(o.morto||o.ef.banido||!R5.adjacente(f,o,altura(f),altura(o)))tiraEf(o,'agarrado',o.name+' sai do alcance de '+f.name+' e se solta.')})}
function soltaAgarrados(){checaAgarres()}
function recalcPV(u){var x=B5.exaustao(u.ef),pm=u.fi.pv+(u.ef.auxilio?u.ef.auxilio.pv:0);u.hpMax=x>=4?Math.max(1,Math.floor(pm/2)):pm;if(u.hp>u.hpMax)u.hp=u.hpMax;if(x>=6&&!u.morto){log('<b>'+u.name+'</b> não resiste à exaustão.','ko');morre(u)}}
/* PV temporários não somam: ficam os maiores. de: marca de quem os deu (u.pvtDe), para quem acaba junto com a magia (Resistência do Urso); txt: a rolagem, no registro */
var PVT_N=0;
function poePVT(u,n,de,txt){if(n>(u.pvt||0)){u.pvt=n;u.pvtDe=de||null;if(u.ef.agathys)delete u.ef.agathys;if(u.ef.simbiose)delete u.ef.simbiose;flutua(u,'+'+n,'#9fe0ff');log('<b>'+u.name+'</b> ganha '+n+' PV temporários'+(txt?' ('+txt+')':'')+'.')}else log(u.name+' já tem '+u.pvt+' PV temporários: ficam os maiores'+(txt?' ('+txt+')':'')+'.');painel(u)}
/* o que acontece no começo e no fim do turno de u (dano ou cura de `gat` no fim do turno não conta o fim do turno em curso quando o efeito nasce
   no próprio turno do alvo, `dur.pula`: Flecha Ácida de Melf em ação preparada é "no fim do próximo turno") */
async function gatilhos(u,quando){
 var ks=Object.keys(u.ef);
 for(var i=0;i<ks.length;i++){var k=ks[i],e=u.ef[k];if(!e||u.morto)continue;
  var g=e.gat;if(g&&g.quando===quando&&u.hp>0&&!(quando==='fim'&&e.dur&&e.dur.pula==='fim')){var r=R5.rolar(g.dano||g.cura),nm=g.nome||nomeEf(u,k),ok=g.salv?await salvaguarda(u,g.salv,g.cd,u.name+': '+nm):false;
   if(g.cura){log('<b>'+u.name+'</b>: '+nm+' cura '+r.total+' PV.');cura(u,r.total,e.fonte)}
   else{var q=ok?(g.metade?Math.floor(r.total/2):0):r.total;await mostra({titulo:u.name+': '+nm,linhas:[{rot:'Dano',chips:r.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:(ok?' (passou)':'')+' = '+q+' '+g.tipo,fim:q,cls:'dn'}]});log('<b>'+u.name+'</b>: '+nm+', '+q+' de dano '+g.tipo+'.');if(q>0)await dano(u,q,g.tipo,e.fonte||null)}}
  var s=u.ef[k]===e&&e.salva;if(s&&s.quando===quando&&u.hp>0&&!(s.semVer&&vendoMedo(u))&&!(s.longe&&e.fonte&&!e.fonte.morto&&R5.distPes3(u,e.fonte,altura(u),altura(e.fonte))<=s.longe)){   /* semVer (Medo): só no turno que termina sem linha de visão até quem conjurou; longe (Aspecto Terrível): só a mais de tantos pés dele */
   var ok2=await salvaguarda(u,s.atr,s.cd,u.name+': salvaguarda contra '+(s.nome||nomeEf(u,k)),(k==='enfeiticado'||k==='amedrontado')&&u.ef.protecaoBM&&e.fonte&&tipoProtBM(e.fonte)?{pos:['Proteção contra o Bem e o Mal']}:null);if(ok2){flutua(u,'livre!','#c9e07a');tiraEf(u,k,u.name+' se livra: não está mais '+nomeEf(u,k)+'.')}}}
}
/* conta as durações marcadas pelo turno de u (vale também para quem caiu ou morreu) */
function contaDur(u,quando){
 U.forEach(function(o){Object.keys(o.ef).forEach(function(k){var e=o.ef[k],d=e&&e.dur;if(!d||d.u!==u||d.quando!==quando)return;if(d.pula===quando&&quando==='fim'){delete d.pula;return}
  if(--d.n<=0)tiraEf(o,k,'Em '+o.name+', acabou: '+nomeEf(o,k)+'.')})});
}
function levanta(u){var c=tal(u,'atleta')?1:Math.floor(casas(u)/2);u.mov-=c;tiraEf(u,'caido','<b>'+u.name+'</b> se levanta.')}
function podeLevantar(u){return !!u.ef.caido&&u.hp>0&&casas(u)>0&&u.mov>=Math.floor(casas(u)/2)}
/* teste de atributo: condições que atrapalham */
function negTeste(u,atr){return B5.testes(u.ef,vendoMedo(u)).concat(atr&&u.ef.bruxaria&&u.ef.bruxaria.atr===atr?['Bruxaria']:[],u.ef.queimado?['Metal em brasa']:[],atr&&u.ef.maldicao&&u.ef.maldicao.k==='atr'&&u.ef.maldicao.atr===atr?['Rogar Maldição']:[])}
/* motivos a favor e contra num teste do atributo atr (Aprimorar Habilidade, Aumentar/Reduzir, condições, Bruxaria), num lugar só: a rolagem, a chance
   mostrada, Procurar e a Percepção passiva usam isto. ex: motivos só deste teste ({pos, neg}) e a perícia usada (per); passivo: a ajuda de Ajudar não conta (é só para o próximo teste rolado) */
function motivosTeste(u,atr,ex,passivo){var ag=atr==='for'&&u.ef.aumentado,ap=u.ef.aprimorado;
 return B5.junta((u.ef.ajudado&&!passivo?['ajuda']:[]).concat(u.ef.mares&&!passivo?['Marés do Caos']:[],u.ef.cancao&&ex&&ex.per==='acrobacia'?['Canção da Lâmina']:[],atr==='for'&&u.ef.furiaB&&u.ef.furiaB.forca?['Fúria']:[],atr==='for'&&u.ef.gigante?['Poder do Gigante']:[],atr==='for'&&naAuraTotem(u,'urso')?['Espírito do Urso']:[],u.ef.atleta&&ex&&(ex.per==='atletismo'||ex.per==='acrobacia')?['Atleta Inigualável']:[],atr&&ap&&ap.atr===atr?['Aprimorar Habilidade']:[],ag&&ag.k==='aum'?['Aumentar']:[],ex&&ex.pos||[]),negTeste(u,atr).concat(ag&&ag.k==='red'?['Reduzir']:[],ex&&ex.neg||[]))}
function vantTeste(u,atr,ex){return motivosTeste(u,atr,ex).v}
/* o que soma em testes de atributo sem ser vantagem, na rolagem e nas chances mostradas: Runa do Gelo (+2 em Força e Constituição) e Braços do Eu Astral (Sabedoria no lugar da Força) */
function maisBracos(u){return u.ef.bracos&&u.fi.monge?Math.max(0,u.fi.monge.sab-R5.mod(u.fi.atr.for)):0}
function maisRuna(u,atr){return (u.ef.runaGelo&&(atr==='for'||atr==='con')?2:0)+(atr==='for'?maisBracos(u):0)}
function txtMais(u,atr){return [u.ef.runaGelo&&(atr==='for'||atr==='con')?'Runa do Gelo':'',atr==='for'&&maisBracos(u)?'Sabedoria, braços astrais':''].filter(Boolean).join(' e ')}
function rolaTeste(u,atr,ex){var j=motivosTeste(u,atr,ex),v=j.v;if(u.ef.ajudado)tiraEf(u,'ajudado');if(u.ef.mares)tiraEf(u,'mares');var r=Object.assign({},R5.d20(v),{vant:v,mo:{pos:j.pos,neg:j.neg}});if(u.ef.presagio!=null){r.v=u.ef.presagio;r.dados=[r.v];delete u.ef.presagio;log(u.name+' usa o número do Prodígio: '+r.v+'.')}if((atr==='int'||atr==='sab')&&dragaoEstelar(u)&&r.v<10){log('Forma Estrelada (Dragão): o '+r.v+' de '+u.name+' vira 10.');r.v=10}var gl=maisRuna(u,atr);if(gl)r=Object.assign({},r,{d20:r.v,v:r.v+gl,gelo:gl,geloTxt:txtMais(u,atr)});if(u.ef.orientacao){var d=R5.rolar('1d4'),f=u.ef.orientacao.fonte;tiraEf(u,'orientacao');if(f&&f.conc&&f.conc.efeito==='orientacao')f.conc=null;r=Object.assign({},r,{d20:r.d20!=null?r.d20:r.v,v:r.v+d.total,ori:d.total})}return r}
function chipsD20(r){var q=r.d20!=null?r.d20:r.v;return r.dados.map(function(v){return {v:v,f:20,cls:r.dados.length>1&&v!==q?'off':''}})}   /* d20: o dado que valeu, sem o 1d4 da Orientação */

/* ======================================================= ataque */
function vantagemDe(u,alvo,arma,ehDist,extra,po){
 var dp=duplicataDe(u),dupl=!!dp&&!alvo.ef.cego&&R5.dist(dp.x,dp.z,alvo.x,alvo.z)<=1&&R5.adjacente(u,alvo,altura(u),altura(alvo));   /* "when both you and your illusion are within 5 feet of a creature that can see the illusion" */
 var semInv=function(x,y){if(!x.ef.invisivel||invisivelPara(x,y))return x.ef;var c=Object.assign({},x.ef);delete c.invisivel;return c};   /* x não está invisível aos olhos de y: a condição não dá nem tira nada entre os dois */
 var P0=po||u,perto=R5.adjacente(P0,alvo,altura(P0),altura(alvo)),b=B5.ataque(semInv(u,alvo),semInv(alvo,u),{perto:perto,caiu:alvo.hp<=0,medo:vendoMedo(u)}),pos=b.pos,neg=b.neg;
 if(alvo.ef.fadas&&!u.ef.cego&&enxergaLuz(u,alvo))pos.push('Fogo das Fadas');
 if(alvo.ef.guia)pos.push('Raio Guia');
 if(rt(u,'Tática de Matilha')&&aliados(u).some(function(o){return o!==u&&!o.morto&&o.hp>0&&podeAgir(o)&&R5.adjacente(o,alvo,altura(o),altura(alvo))}))pos.push('Tática de Matilha');
 if(rt(u,'Sensibilidade à Luz Solar')&&luzBat==='dia')neg.push('luz do sol');
 if(dupl)pos.push('Duplicata');
 if(u.ef.manoplado&&alvo!==u.ef.manoplado.fonte)neg.push('Manopla Trovejante');
 if(u.ef.mares)pos.push('Marés do Caos');
 if(u.ef.provocado&&alvo!==u.ef.provocado.fonte)neg.push('Ataque Provocante');
 if(u.ef.espirito&&arma&&!arma.magia)pos.push('Espírito Combativo');
 var mcv=marcaCavDe(u);if(mcv&&alvo!==mcv&&R5.adjacente(mcv,u,altura(mcv),altura(u)))neg.push('Marca Inabalável');
 if(!ehDist){var lb=U.filter(function(o){return o!==u&&o.team===u.team&&totemDe(o,'lobo')&&consciente(o)&&alvo.team!==o.team&&R5.adjacente(o,alvo,altura(o),altura(alvo))})[0];if(lb)pos.push('Totem do Lobo de '+lb.name)}
 var anc=ancestraisDe(u);if(anc&&alvo!==anc)neg.push('Protetores Ancestrais');
 if(u.ef.descuidado&&u===ativo&&arma&&!ehDist&&usaForca(u,arma,ehDist))pos.push('Ataque Descuidado');if(alvo.ef.descuidado)pos.push('contra Ataque Descuidado');
 if(arma&&(arma.base||arma).sombria&&(nivelLuz(alvo.x,alvo.z)<2||trevaEm(alvo.x,alvo.z)))pos.push('Lâmina Sombria (penumbra ou escuro)');
 if(ehDist&&arma&&!arma.magia&&ventoCruza(P0,alvo))neg.push('Vento Protetor');
 if(alvo.ef.nublar&&!u.ef.cego&&!percebe(u,alvo))neg.push('Nublar');
 if(alvo.ef.protecaoBM&&tipoProtBM(u))neg.push('Proteção contra o Bem e o Mal');
 if(u.ef.duelo&&alvo!==u.ef.duelo.fonte)neg.push('Duelo Compelido');
 if(u.ef.queimado)neg.push('Metal em brasa');
 if(u.ef.maldicao&&u.ef.maldicao.k==='atq'&&u.ef.maldicao.fonte===alvo)neg.push('Rogar Maldição');
 if(u.ef.eloBestial){var fE=u.ef.eloBestial.fonte;if(fE&&!fE.morto&&fE.hp>0&&alvo.team!==fE.team&&R5.adjacente(fE,alvo,altura(fE),altura(alvo))&&ve(fE,alvo))pos.push('Elo Bestial')}
 if(finta(u,alvo))pos.push('Finta');
 if(u.ef.voto&&u.ef.voto.alvo===alvo)pos.push('Voto de Inimizade');
 if(u.fi.assassino&&!alvo.turnoNum&&alvo.team!==u.team)pos.push('Assassinar');
 var gc=u.ef.golpeCerteiro;if(gc&&gc.alvo===alvo&&u.turnoNum>gc.turno)pos.push('Golpe Certeiro');
 if(u.ef.zefiro&&!u.ef.zefiro.usado&&!arma.magia&&u===ativo)pos.push('Golpe do Zéfiro');
 if(u.ef.zombado)neg.push('Zombaria Viciosa');if(u.ef.enregelado&&!arma.magia)neg.push('Enregelar');if(u.ef.arrepiado&&u.ef.arrepiado.fonte===alvo)neg.push('Toque Arrepiante');
 if(u.ef.escondido)pos.push('escondido');
 /* regra da casa (Gabriel, 14/12/2026): dentro da névoa ou da tinta, ou através delas, quem não vê o alvo ataca com desvantagem,
    e não ser visto por causa da nuvem não dá vantagem (pelo livro, as duas se anulariam), a não ser para quem enxerga o alvo mesmo assim
    (percepção às cegas): esse ataca com vantagem. No escuro comum, segue o livro. */
 var nuvem=cruzaNuvem(u,alvo),porq=u.ef.sombraSeta?'Flecha Sombria':nuvem?(NUVENS.some(function(n){return n.treva})?'escuridão mágica':NUVENS.some(function(n){return n.nevoa&&!n.fumaca&&!n.poeira&&!n.granizo})?'névoa':NUVENS.some(function(n){return n.granizo})?'granizo':NUVENS.some(function(n){return n.fumaca})?'fumaça':NUVENS.some(function(n){return n.poeira})?'poeira':'tinta'):'escuro';
 if(!u.ef.cego&&!invisivelPara(alvo,u)&&!enxergaLuz(u,alvo))neg.push('não vê o alvo ('+porq+')');
 if((!nuvem||enxergaLuz(u,alvo))&&!alvo.ef.cego&&!invisivelPara(u,alvo)&&!u.ef.escondido&&!enxergaLuz(alvo,u))pos.push('o alvo não o vê ('+porq+')');   /* na nuvem, só quem enxerga o alvo (percepção às cegas) ganha a vantagem */
 if(alvo.ef.esmagado)pos.push('Esmagador');if(arma&&(arma.base||arma).id==='mordidaVamp'&&u.hp<u.hpMax)pos.push('Mordida Vampírica: ferida');var rj=alvo.ef.rastejado;if(rj&&rj.fonte!==u&&rj.fonte.team===u.team)pos.push('Rastejar Implorando');if(u.ef.talhado)neg.push('Retalhador');
 var aj=alvo.ef.distraido,ajv=!!(aj&&aj.fonte!==u&&aj.fonte.team===u.team);if(ajv)pos.push('ajuda de '+aj.fonte.name);
 if(alvo.ef.esquiva&&podeAgir(alvo)&&deslocPes(alvo)>0&&ve(alvo,u))neg.push('alvo esquivando');
 if(ehDist){if(inimigos(u).some(function(o){return podeAgir(o)&&ve(o,u)&&R5.adjacente(u,o,altura(u),altura(o))})&&!tal(u,'besteiro'))neg.push('inimigo ao lado');
  if(!tal(u,'atirador')&&arma.distancia&&R5.distPes3(u,alvo,altura(u),altura(alvo))>arma.distancia[0])neg.push('longe')}
 if(arma.pesada&&u.fi.pequeno)neg.push('arma pesada');
 if(temTraco(u,'matilha')&&aliados(u).some(function(o){return o!==u&&!o.morto&&o.hp>0&&podeAgir(o)&&R5.adjacente(o,alvo,altura(o),altura(alvo))}))pos.push('Táticas de Matilha');
 if(temTraco(u,'frenesi')&&!ehDist&&alvo.hp<alvo.hpMax)pos.push('Frenesi de Sangue');
 if(extra){pos=pos.concat(extra.pos||[]);neg=neg.concat(extra.neg||[])}
 return {v:B5.junta(pos,neg).v,mo:pos.concat(neg),pos:pos,neg:neg,ajuda:ajv};
}
function alcanca(u,alvo,arma){
 if(arma&&arma.id==='desarmado'&&u.fi.monge)arma=desarmadoDe(u);
 if(!alvo||alvo===u||alvo.morto||ocultoDe(alvo,u.team)||enfeiticadoPor(u,alvo)||!temArma(u,arma))return false;var ha=altura(u),hb=altura(alvo);
 if(dentro(u))return alvo===u.engolidoPor&&!(arma.base||arma).distancia&&!arma.arremessada;
 if(arma.soCaido&&!alvo.ef.caido)return false;
 if((arma.base||arma).teia&&naTeia(alvo))return false;
 var b0=arma.base||arma;if(b0.agarra&&b0.agarra.umSo){var pr=U.filter(function(o){return o.ef.agarrado&&o.ef.agarrado.fonte===u&&o.ef.agarrado.arma===b0.id})[0];if(pr&&pr!==alvo)return false}
 if(arma.distancia)return R5.distPes3(u,alvo,ha,hb)<=arma.distancia[1]&&linhaDeVisao(u,alvo);
 var al=(arma.alcance||5)+(u===ativo&&rt(u,'Membros Longos')?5:0)+(u===ativo&&u.ef.manobra&&u.ef.manobra.k==='golpe-estendido'&&u.rec.superioridade>0?5:0);
 return R5.adjacente(u,alvo,ha,hb)||(al>5&&R5.distPes3(u,alvo,ha,hb)<=al&&linhaDeVisao(u,alvo));
}
/* arma corpo a corpo de o que alcança a casa p (altura h); armas de haste alcançam 3 m */
function ameaca(o,p,h,alt){if(o.familiar)return null;var a=o.fi.armas.filter(function(a){return !a.distancia&&!a.psiLamina&&temArma(o,a)&&(R5.adjacente(o,p,altura(o),h)||(a.alcance>5&&R5.distPes3(o,p,altura(o),h)<=a.alcance&&visaoP(o.x,o.z,o.alt,p.x,p.z,alt,false)>0))})[0];
 /* sem arma corpo a corpo, o ataque de oportunidade é desarmado */
 return a||(R5.adjacente(o,p,altura(o),h)?desarmadoDe(o):null)}
/* Arma Mágica (etapa 8): a arma escolhida ganha o bônus no ataque e no dano enquanto durar a concentração */
function maisArmaMagica(u,arma){var e=u.ef.armaMagica;if(!e||!arma||arma.magia)return 0;return (arma.base||arma).id===e.arma?e.mais:0}
/* Arma Sagrada: "one weapon that you are holding"; acaba quando ela sai da mão (arremesso, largar, desarmar) */
function maisSagrada(u,arma){var e=u.ef.armaSagrada;return e&&arma&&!arma.magia&&(arma.base||arma).id===e.arma?e.n:0}
function perdeSagrada(u,a){var e=u.ef.armaSagrada;if(e&&a&&(a.base||a).id===e.arma)tiraEf(u,'armaSagrada','A Arma Sagrada de <b>'+u.name+'</b> se apaga: a arma saiu da mão.')}
function bonusAtaque(u,arma){return maisSagrada(u,arma)+(arma.magia?(arma.atk!=null?arma.atk:u.fi.conjurador.ataque):arma.ataque)+maisArmaMagica(u,arma)}
/* metade do dano de um golpe com vários tipos: a metade é do total, repartida entre os tipos (o ponto que sobra vai para os ímpares) */
function metadeDas(ps){var t=ps.reduce(function(s,p){return s+Math.max(0,p.q)},0),f=Math.floor(t/2);ps.forEach(function(p){p._i=Math.max(0,p.q)%2;p.q=Math.floor(Math.max(0,p.q)/2);f-=p.q});ps.forEach(function(p){if(f>0&&p._i){p.q++;f--}delete p._i});return Math.floor(t/2)}
/* tira v do dano já rolado, parte por parte (Campo Protetor); devolve quanto tirou */
function tiraDas(ps,v){var t=0;ps.forEach(function(p){var q=Math.min(Math.max(0,p.q),v-t);if(q>0){p.q-=q;t+=q}});return t}
function somaTipos(ps){var o={},L=[];ps.forEach(function(p){if(!o[p.tipo]){o[p.tipo]={tipo:p.tipo,q:0};L.push(o[p.tipo])}o[p.tipo].q+=p.q});return L}
/* flechas e virotes da aljava (arcos e bestas): arma arremessada, funda e zarabatana não contam */
function daAljava(arma){var b=arma&&(arma.base||arma);return !!b&&!arma.magia&&!arma.arremessada&&!!b.distancia&&/^(arco|besta)/i.test(b.nome)}
/* Flechas Flamejantes: a magia sai da flecha quando ela acerta ou erra, e acaba na última da conta */
function gastaFlecha(u){var e=u.ef.flechas;if(--e.n<=0){log('A última flecha flamejante de '+u.name+' se vai: a magia acaba.');if(e.fonte&&e.fonte.conc&&e.fonte.conc.efeito==='flechas')fimConc(e.fonte,null);delete u.ef.flechas}return true}
/* a arma está sendo usada com as duas mãos? */
function comDuasMaos(arma){var b=arma.base||arma;return !!(b.duasMaos||(b.versatil&&arma.dano===b.danoDuas))}
async function atacar(u,alvo,arma,opt){
 opt=opt||{};var po=opt.de||u;
 if(arma&&arma.id==='desarmado'&&u.fi.monge)arma=desarmadoDe(u);
 if(alvo!==u&&alvo.ef.calmo&&alvo.ef.calmo.ind&&alvo.team!==u.team)tiraEf(alvo,'calmo','<b>'+alvo.name+'</b> é atacad'+oa(alvo)+': a calma acaba.');
 /* Santuário: atacar acaba o de quem ataca; atacar um protegido pede Sabedoria antes (falhando, outro alvo ou perde o ataque) */
 livraMorto(u,alvo);
 if(barraMira(u,alvo)&&alvo!==u){var nvS=await santuarioAtaque(u,alvo,arma);if(!nvS)return {acerto:false,perdido:true};alvo=nvS}
 if(alvo!==u)fimSantuario(u,'ataca');
 if(!arma.magia&&armaFabricada(arma.base||arma))u.ultArma=arma.base||arma;
 /* Duelo Compelido: quem conjurou atacar outra criatura acaba a magia */
 if(u.conc&&u.conc.efeito==='duelo'&&u.conc.alvos[0]&&alvo!==u.conc.alvos[0]&&alvo!==u)fimConc(u,'ataca outra criatura');
 if(arma.tipos)arma=Object.assign({},arma,{tipo:arma.tipos.slice().sort(function(a,b){return B5.dano(20,b,alvo.fi,alvo.ef).q-B5.dano(20,a,alvo.fi,alvo.ef).q})[0]});   /* "your choice": o tipo que fere mais este alvo */
 if(!arma.magia&&!opt.outraMao)arma=porMaos(u,arma);arma=comShillelagh(u,arma);if(u.ef.cancao&&!arma.magia&&comDuasMaos(arma))tiraEf(u,'cancao','<b>'+u.name+'</b> ataca com as duas mãos: a Canção da Lâmina acaba.');if((arma.base||arma).volta&&u.carga)u.carga[(arma.base||arma).id]=false;olhar(po,alvo);olhar(alvo,po);var ehDist=!!(arma.distancia||arma.magiaDist);
 var zefA=!!(u.ef.zefiro&&!u.ef.zefiro.usado&&!arma.magia&&u===ativo),va=vantagemDe(u,alvo,arma,ehDist,null,po),bonus=bonusAtaque(u,arma),cob=coberturaAtaque(opt.origem?Object.assign(Object.create(u),{x:opt.origem.x,z:opt.origem.z}):po,alvo,arma),caTot=ca(alvo)+cob.b,cobTxt=cob.b?', com cobertura '+cob.n:'',aparou=false,oculto=escondido(u);
 if(oculto)revela(u,'<b>'+u.name+'</b> sai do esconderijo para atacar (com vantagem).');
 /* reação antes da jogada: pode dar vantagem ou desvantagem (Labareda Protetora, Proteção) */
 var cA={atacante:u,alvo:alvo,arma:arma,dist:ehDist,oculto:oculto,pos:opt.pos?opt.pos.slice():[],neg:opt.oportunidade?contraOport(alvo):[]};await reage('antes',cA);if(cA.pos.length||cA.neg.length)va=vantagemDe(u,alvo,arma,ehDist,cA,po);if(cA.plano)va={v:0,pos:[],neg:[],mo:[]};
 fimInvis(u,'ataca');contaAtaque(u,alvo);fimSeducao(alvo,u,'o atacou');
 if(u.fi.horda&&u===ativo&&!u.hordaUsada&&!arma.magia)u.hordaDe={alvo:alvo,arma:arma.base||arma};   /* Destruidor de Hordas: "when you make a weapon attack", acerte ou erre */
 var emb=!!(opt.daAcao&&u.emboscaExtra&&!(u.ataquesRest>0)&&!arma.magia);if(emb)u.emboscaExtra=0;   /* Emboscador Terrível: o ataque a mais é o último da ação */
 if((u.fi.espadachim||tal(u,'movel'))&&!ehDist&&u===ativo){alvo.semOAde=u;alvo.semOAturno=u.turnoNum}   /* Trabalho de Pés e Móvel: basta atacar corpo a corpo, acerte ou erre */
 if((arma.base||arma).fera==='garras'&&opt.daAcao)golpeFera(u,'garras');
 /* Ataque com Investida: "When you make a melee weapon attack on your turn, you can expend one superiority die to increase your reach": o dado sai ao atacar, acerte ou erre */
 var lung=null;if(u.ef.manobra&&u.ef.manobra.k==='golpe-estendido'&&u===ativo&&!opt.semManobra&&!finta(u,alvo)&&!ehDist&&!arma.magia&&u.rec.superioridade>0){lung='1d'+dadoDe(u);u.rec.superioridade--;delete u.ef.manobra;painel(u)}
 await (opt.de?golpe(po):arma.magia?gesto(u):golpe(u));
 if(arma.tiro)await tiro(arma.tiro,peito(u),peito(alvo));
 soltaArremesso(u,alvo,arma);var flF=daAljava(arma)&&u.ef.flechas?gastaFlecha(u):false;
 if(u.ef.mares)tiraEf(u,'mares');
 var r=R5.d20(va.v);if(u.ef.presagio!=null){r={v:u.ef.presagio,dados:[u.ef.presagio]};delete u.ef.presagio;log(u.name+' usa o número do Prodígio: '+r.v+'.')}else r=sortudo(u,r);if(va.v>0&&tal(u,'precisao-elfica')&&r.dados&&r.dados.length>1&&(ehDist||arma.magia||arma.sutil)){var pe=R5.d(20),mn=Math.min.apply(null,r.dados);if(pe>mn){r={v:Math.max(r.v,pe),dados:r.dados.concat([pe])};log('<b>'+u.name+'</b> rola de novo um dado (Precisão Élfica): '+pe+'.')}}
 if(r.v===1){var sa=sorteAbundante(u);if(sa){sa.reacao=false;var n1=R5.d(20);r={v:n1,dados:[1,n1]};log('<b>'+sa.name+'</b> usa Sorte Abundante: '+u.name+' rola de novo o 1 → '+n1+'.')}}
 var bn=bencaoD4(u),tot=r.v+bonus+(bn?bn.total:0),crit=r.v===20;
 /* reação depois da jogada, antes do resultado: muda o total (Palavras Cortantes) */
 if(pesado(u,arma,ehDist)){tot-=5}
 if(u.rec.sorte>0&&tot<ca(alvo)+cob.b&&r.v!==20&&await usaSorte(u,'o ataque')){var s3=R5.d(20);if(s3>r.v){tot+=s3-r.v;r={v:s3,dados:[r.v,s3]}}}
 if(u.ef.inspirado&&tot<ca(alvo)+cob.b&&tot+u.ef.inspirado.d>=ca(alvo)+cob.b){tot+=await usaInspiracao(u,'o ataque',{alvo:alvo})}
 if(u.rec.favor>0&&r.v!==1&&r.v!==20&&tot<caTot&&tot+8>=caTot)tot+=await usaFavor(u,'o ataque');
 if(r.v===1||(r.v!==20&&tot<caTot)){var nB=await usaBuscadora(u,arma);if(nB){tot+=nB-r.v;r={v:nB,dados:[r.v,nB]}}}
 crit=r.v===20;
 var cJ={atacante:u,alvo:alvo,arma:arma,dist:ehDist,oculto:oculto,d20:r.v,tot:tot,caTot:caTot,crit:crit,mod:0,mods:[]};
 if(!crit&&r.v!==1&&tot<caTot&&tot+4>=caTot){var eA=eloD4(u,'ao ataque');if(eA){tot+=eA;cJ.tot=tot;cJ.mods.push('Elo Encorajador +'+eA)}}
 await reage('jogada',cJ);tot+=cJ.mod;
 /* Imagem Espelhada: antes do acerto, um d20 decide se o ataque vai numa das imagens (quem não enxerga não é enganado) */
 var esp=alvo!==u&&alvo.ef.espelho;if(esp&&!u.ef.cego&&!percebe(u,alvo)){var dE=R5.d(20),lim=[0,11,8,6][esp.n];if(dE>=lim){var caD=10+R5.mod(alvo.fi.atr.des),pega=crit||(r.v!==1&&tot>=caD);
  await mostra({titulo:(opt.titulo||(u.name+' · '+arma.nome))+' → imagem de '+alvo.name,linhas:[{rot:'Imagem',chips:[{v:dE,f:20}],resto:' (vai na imagem com '+lim+' ou mais)',fim:'imagem',cls:'ok'},{rot:'Ataque',chips:[{v:r.v,f:20}],resto:' = '+tot+' contra CA '+caD+' da imagem',fim:pega?'destruiu':'errou',cls:pega?'ok':'no'}]});
  log('O ataque de <b>'+u.name+'</b> vai numa imagem de '+alvo.name+' ('+dE+' no d20): '+tot+' contra CA '+caD+(pega?', a imagem se desfaz.':', erra.'));flutua(alvo,pega?'imagem desfeita':'errou a imagem','#d8c8ff');
  if(pega&&--esp.n<=0)tiraEf(alvo,'espelho','As imagens de '+alvo.name+' acabaram.');painel(alvo);return {acerto:false,imagem:true}}}
 if(zefA){u.ef.zefiro.usado=true;u.mov+=6;log('<b>'+u.name+'</b> usa o Golpe do Zéfiro: vantagem neste ataque e +9 m de deslocamento neste turno.')}
 if(u.ef.manobra&&!lung&&!opt.semManobra&&u.ef.manobra.k==='ataque-preciso'&&!arma.magia&&!crit&&r.v!==1&&tot<caTot&&caTot-tot<=dadoDe(u)&&u.rec.superioridade>0){var dP=R5.d(dadoDe(u));u.rec.superioridade--;delete u.ef.manobra;tot+=dP;cJ.mods.push('Ataque Preciso +'+dP);log('<b>'+u.name+'</b> usa Ataque Preciso: +'+dP+' na jogada de ataque.');painel(u)}
 var acerto=crit||(r.v!==1&&tot>=caTot),rolA=txtD20(r,va.v,va)+txtPartes(partesAtaque(u,arma,bonus))+txtD4(bn)+(cJ.mods.length?' ('+cJ.mods.join(', ')+')':'');
 /* reação ao ser atingido: sobe a CA (Escudo Arcano, Aparar) ou corta o dano (Esquiva Sobrenatural) */
 var cH={atacante:u,alvo:alvo,arma:arma,dist:ehDist,oculto:oculto,d20:r.v,tot:tot,caTot:caTot,crit:crit,acerto:acerto,metade:false,caMais:[]};
 if(acerto){await reage('atingido',cH);if(cH.redir){alvo=cH.redir;cH.reduz=0;cH.metade=false;var cobR=coberturaAtaque(po,alvo,arma);cob=cobR;cobTxt=cob.b?', com cobertura '+cob.n:'';caTot=ca(alvo)+cob.b;cH.caTot=caTot;acerto=crit||(r.v!==1&&tot>=caTot);cH.acerto=acerto}if(cH.caTot!==caTot){caTot=cH.caTot;acerto=crit||(r.v!==1&&tot>=caTot);aparou=!acerto}}
 if(acerto&&(B5.tem(alvo.ef,'critico')||alvo.hp<=0)&&R5.adjacente(u,alvo,altura(u),altura(alvo)))crit=true;
 if(acerto&&u.fi.critico&&!arma.magia&&r.v>=u.fi.critico&&!crit){crit=true;log('<b>'+u.name+'</b>: '+r.v+' no d20 é crítico (Crítico Aprimorado).')}
 if(acerto&&alvo.ef.hexblade&&alvo.ef.hexblade.fonte===u&&r.v>=19&&!crit){crit=true;log('Maldição do Hexblade: '+r.v+' é crítico.')}
 var fn=finta(u,alvo);if(fn)delete u.ef.finta;
 if(alvo.ef.guia)delete alvo.ef.guia;
 if(va.ajuda)tiraEf(alvo,'distraido');
 if(u.ef.golpeCerteiro&&u.ef.golpeCerteiro.alvo===alvo&&u.turnoNum>u.ef.golpeCerteiro.turno){tiraEf(u,'golpeCerteiro');if(u.conc&&u.conc.efeito==='golpeCerteiro')u.conc=null}
 if(u.ef.zombado)tiraEf(u,'zombado');if(u.ef.enregelado&&!arma.magia)tiraEf(u,'enregelado');
 var chips=r.dados.map(function(v){return {v:v,f:20,cls:r.dados.length>1&&v!==r.v?'off':''}});if(bn)d4Chips(bn,chips);
 var titulo=(opt.titulo||(u.name+' · '+arma.nome+(opt.outraMao?' (outra mão)':'')))+' → '+alvo.name;
 var linhas=[{rot:'Ataque',chips:chips,resto:R5.sinal(bonus)+(bn?d4Rot(bn):'')+' = '+tot+' contra CA '+caTot+(cob.b?' (cobertura '+cob.n+' +'+cob.b+')':'')+(va.mo.length?' ('+(va.v>0?'vantagem':va.v<0?'desvantagem':'anula')+': '+va.mo.join(', ')+')':''),fim:crit?'CRÍTICO':acerto?'acertou':aparou?(cH.fimTxt||'errou'):'errou',cls:acerto?'ok':'no'}];
 if(cJ.mods.length)linhas[0].resto+=' ('+cJ.mods.join(', ')+')';if(cH.caMais.length)linhas[0].resto+=' ('+cH.caMais.join(', ')+')';
 if(!acerto&&u.ef.flechaRel&&ehDist&&arma.distancia){var frM=await flechaRelTiro(u,alvo,arma,false,linhas,titulo);if(frM)return {acerto:false,dano:frM.q}}
 if(!acerto){zefA=false;await mostra({titulo:titulo,linhas:linhas});flutua(alvo,'errou','#d8d4ee');log('<b>'+u.name+'</b> ('+arma.nome+(opt.outraMao?', outra mão':'')+') erra '+alvo.name+': '+rolA+' = '+tot+' contra CA '+caTot+cobTxt+'.');
  /* reação quando um inimigo erra (Contra-ataque) */
  if(!alvo.morto)await reage('erra',{atacante:u,alvo:alvo,arma:arma,dist:ehDist,oculto:oculto});return {acerto:false}}
 if(arma.semDano){await mostra({titulo:titulo,linhas:linhas});log('<b>'+u.name+'</b> ('+arma.nome+(opt.outraMao?', outra mão':'')+') acerta '+alvo.name+' ('+rolA+' = '+tot+' contra CA '+caTot+cobTxt+').');if(opt.aoAcertar)opt.aoAcertar();await efeitosDoGolpe(u,alvo,arma.base||arma);return {acerto:true}}
 /* dano: arma + extras */
 if(arma.semDano){await mostra({titulo:titulo,linhas:linhas});log('<b>'+u.name+'</b> ('+arma.nome+') acerta '+alvo.name+' ('+rolA+' = '+tot+' contra CA '+caTot+cobTxt+').');fx(arma.impacto||IMPACTO[arma.tiro]||'arcano_hit',peito(alvo),arma.impTinta?{tinta:arma.impTinta}:null);return {acerto:true,dano:0,crit:crit}}
 await reage('acertou',cH);
 var partes=[{nome:arma.nome,e:opt.outraMao?(arma.danoOff||arma.dano):arma.dano,tipo:arma.tipo}];if(arma.dano2)partes.push({nome:arma.tipo2,e:arma.dano2,tipo:arma.tipo2});
 var bArm=arma.base||arma,inv=u.fi.investida,bot=u.fi.bote,carga=null;
 if(inv&&bArm.id===inv.arma&&investiu(u,alvo,inv.pes)){u.reta.usada=true;carga={cd:inv.cd,nome:'Investida'};partes.push({nome:'Investida',e:inv.dano,tipo:inv.tipo});log('<b>'+u.name+'</b> faz uma Investida: '+R5.m(R5.dist(u.reta.ini.x,u.reta.ini.z,u.x,u.z)*5)+' em linha reta até '+alvo.name+'.')}
 else if(bot&&bArm.id===bot.arma&&investiu(u,alvo,bot.pes)){u.reta.usada=true;carga={cd:bot.cd,nome:bot.nome,bonus:bot.bonus};log('<b>'+u.name+'</b> usa '+bot.nome+': '+R5.m(R5.dist(u.reta.ini.x,u.reta.ini.z,u.x,u.z)*5)+' em linha reta até '+alvo.name+'.')}
 if(!arma.magia&&alvo.ef.marca&&alvo.ef.marca.fonte===u)partes.push({nome:'Marca do Caçador',e:'1d6',tipo:arma.tipo});
 if(!arma.magia&&u.ef.favorDivino)partes.push({nome:'Favor Divino',e:'1d4',tipo:'radiante'});
 if(u.ef.furiaB&&u.ef.furiaB.dano&&!ehDist&&!arma.magia&&usaForca(u,arma,ehDist))partes.push({nome:'Fúria',e:String(u.ef.furiaB.dano),tipo:arma.tipo});
 if(u.ef.furiaB&&u.fi.furiaDivina&&!u.furiaDivinaUsada&&u===ativo&&!arma.magia){u.furiaDivinaUsada=true;partes.push({nome:'Fúria Divina',e:u.fi.furiaDivina.dano,tipo:u.fi.furiaDivina.tipo})}
 var amD=maisArmaMagica(u,arma),amE=amD&&u.ef.armaMagica.elem;if(amD)partes.push(amE?{nome:'Arma Elemental',e:amD+'d4',tipo:amE}:{nome:'Arma Mágica',e:String(amD),tipo:arma.tipo});   /* Arma Elemental: +1 só no ataque e 1d4 do elemento no dano (2d4 e 3d4 nos círculos maiores) */
 if(flF)partes.push({nome:'Flechas Flamejantes',e:'1d6',tipo:'fogo'});
 if(!arma.magia){var mtC=U.filter(function(o){return o.ef.manto&&o.team===u.team&&consciente(o)&&R5.distPes3(o,u,altura(o),altura(u))<=30})[0];if(mtC)partes.push({nome:'Manto do Cruzado',e:'1d4',tipo:'radiante'})}
 var msh=u.ef.mortalha;if(msh&&consciente(u)&&R5.distPes3(u,alvo,altura(u),altura(alvo))<=10){partes.push({nome:'Mortalha Espiritual',e:msh.dado,tipo:msh.tipo});poeEf(alvo,'semCura',{fonte:u,nome:'Mortalha Espiritual',dur:{u:u}},true);flutua(alvo,'mortalha','#d8c8ff')}
 if(!arma.magia&&u.ef.aumentado&&u.ef.aumentado.k==='aum')partes.push({nome:'Aumentar',e:'1d4',tipo:arma.tipo});
 if(alvo.ef.bruxaria&&alvo.ef.bruxaria.fonte===u)partes.push({nome:'Bruxaria',e:'1d6',tipo:'necrótico'});
 if(alvo.ef.maldicao&&alvo.ef.maldicao.k==='dano'&&alvo.ef.maldicao.fonte===u)partes.push({nome:'Rogar Maldição',e:'1d8',tipo:'necrótico'});
 var pgA=proxGolpeVale(u,arma,ehDist);if(pgA&&pgA.dano)partes.push({nome:pgA.nome,e:pgA.dano,tipo:pgA.tipo});
 if(zefA)partes.push({nome:'Golpe do Zéfiro',e:'1d8',tipo:'energia'});
 var abG=u.ef.absorverGolpe;if(abG&&ativo===u&&u.turnoNum===abG.turno&&!ehDist){delete u.ef.absorverGolpe;partes.push({nome:'Absorver Elementos',e:abG.dano,tipo:abG.tipo})}
 if(u.fi.colosso&&u.colossoUsado!==turnoId()&&!arma.magia&&alvo.hp<alvo.hpMax){u.colossoUsado=turnoId();partes.push({nome:'Matador de Colossos',e:u.fi.colosso,tipo:arma.tipo})}
 /* Ataque Furtivo: "Once per turn" (num ataque de oportunidade no turno de outro, vale de novo); sem vantagem, "another enemy of the target is within 5 feet of it, that enemy isn't incapacitated" */
 var furtivoAgora=0;
 if(u.fi.furtivo&&u.furtivoUsado!==turnoId()&&!arma.magia&&(arma.sutil||arma.distancia)&&va.v>=0&&(va.v>0||aliados(u).some(function(o){return o!==u&&podeAgir(o)&&!dentro(o)&&R5.adjacente(o,alvo,altura(o),altura(alvo))})||(u.ef.perspicaz&&u.ef.perspicaz.alvo===alvo)||duelo1a1(u,alvo))){u.furtivoUsado=turnoId();furtivoAgora=1;partes.push({nome:'Ataque Furtivo',e:u.fi.furtivo,tipo:arma.tipo})}
 var frA=null;if(u.ef.flechaRel&&ehDist&&arma.distancia){frA=u.ef.flechaRel;partes.splice(0,arma.dano2?2:1,{nome:'Flecha Relâmpago',e:frA.dano,tipo:'elétrico'})}   /* no lugar do dano da arma; o que vem de outra fonte (Marca do Caçador, Ataque Furtivo) continua */
 if(fn)partes.push({nome:'Finta',e:'1d'+fn.dado,tipo:arma.tipo});
 var sm=await destruicaoDivina(u,alvo,arma,ehDist,crit);if(sm)partes.push(sm);
 var enx=await golpePatrulheiro(u,alvo,arma,partes,emb);
 var flo=await golpeBruxoBardo(u,alvo,arma,partes,opt);
 if(pesado(u,arma,ehDist))partes.push({nome:'Golpe pesado',e:'+10',tipo:arma.tipo});
 golpeRaca(u,alvo,arma,partes,ehDist);
 if(u.ef.simbiose&&!arma.magia&&!arma.distancia)partes.push({nome:'Corpo Simbiótico',e:'1d6',tipo:'necrótico'});
 var bAr=arma.magia?bonusArtif(u,arma.tipo):0;if(bAr)partes.push({nome:u.fi.artif.k==='artilheiro'?'Arma Arcana de Fogo':'Erudito Alquímico',e:'+'+bAr,tipo:arma.tipo});
 /* Lançador de Raios: "Once on each of your turns when you hit a creature with it, you can deal an extra 1d6 lightning damage to that target" */
 if((arma.base||arma).id==='lancaRaios'&&u===ativo&&u.raiosEm!==u.turnoNum){u.raiosEm=u.turnoNum;partes.push({nome:'Descarga',e:'1d6',tipo:'elétrico'})}
 if(lung)partes.push({nome:MANOBRAS['golpe-estendido'].nome,e:lung,tipo:arma.tipo});
 var man=null,manV=null;if(!fn&&!lung&&u.ef.manobra&&!opt.semManobra&&MANOBRAS[u.ef.manobra.k]&&MANOBRAS[u.ef.manobra.k].golpe&&!arma.magia&&u.rec.superioridade>0){manV=u.ef.manobra.k==='ataque-varredura'?varreduraPega(u,alvo,arma,ehDist,tot):null;
  if(manV&&!manV.length)log('Ataque de Varredura: '+(ehDist?'só vale em golpe corpo a corpo':'o golpe não pega mais ninguém ao lado')+'; o dado não se gasta.');
  else{man=u.ef.manobra.k;delete u.ef.manobra;u.rec.superioridade--;if(!manV)partes.push({nome:MANOBRAS[man].nome,e:'1d'+dadoDe(u),tipo:arma.tipo})}}
 var tA=null;if(u.ef.tiroArcano&&!u.tiroUsado&&u===ativo&&ehDist&&ehArco(arma)&&u.rec.tiro>0){   /* "as part of the Attack action": não na reação */
 tA=u.ef.tiroArcano.k;delete u.ef.tiroArcano;u.tiroUsado=true;u.rec.tiro--;var TA=TIROS[tA];if(TA.extra)partes.push({nome:TA.nome,e:TA.extra,tipo:TA.tipo});log('<b>'+u.name+'</b> solta a '+TA.nome+'. Tiros Arcanos restantes: '+u.rec.tiro+'.')}
 /* Golpe Psíquico e Poder do Gigante: "once on each of your turns", nunca na reação; o Golpe Psíquico, só em quem está a até 9 m */
 if(u.ef.golpePsi&&!u.psiUsado&&u===ativo&&!arma.magia&&u.rec.psi>0&&R5.distPes3(u,alvo,altura(u),altura(alvo))<=30){delete u.ef.golpePsi;u.psiUsado=true;u.rec.psi--;partes.push({nome:'Golpe Psíquico',e:dadoPsi(u),tipo:'energia'})}
 if(u.ef.gigante&&!u.giganteUsado&&u===ativo&&!arma.magia){u.giganteUsado=true;partes.push({nome:'Poder do Gigante',e:'1d6',tipo:arma.tipo})}
 var runaF=false;if(u.ef.runaFogo&&!arma.magia&&u.rec.runa_fogo>0){runaF=true;delete u.ef.runaFogo;u.rec.runa_fogo--;partes.push({nome:'Runa do Fogo',e:'2d6',tipo:'fogo'})}
 if(u.ef.maoDanosa&&u.maoUsada!==turnoId()&&bArm.id==='desarmado'&&u.rec.ki>0){u.maoUsada=turnoId();delete u.ef.maoDanosa;gastaKi(u);partes.push({nome:'Mão Danosa',e:dadoMonge(u),tipo:'necrótico'})}
 if(u.ef.presas&&u.ef.presas.extra&&bArm.id==='desarmado'&&u.rec.ki>0){gastaKi(u);   /* "if you spend 1 ki point when the attack hits": só com o fogo a mais ligado no menu */
  partes.push({nome:'Presas de Fogo',e:'1d10',tipo:'fogo'})}
 if(tal(u,'furia-orc')&&!u.furiaOrcUsada&&!arma.magia&&partes.length){u.furiaOrcUsada=true;var dd=/d\d+/.exec(partes[0].e);if(dd)partes.push({nome:'Fúria Orc',e:'1'+dd[0],tipo:arma.tipo})}
 if(crit&&!ehDist&&!arma.magia&&rt(u,'Ataques Selvagens')&&partes.length){var ds=/d\d+/.exec(partes[0].e);if(ds)partes.push({nome:'Ataques Selvagens',e:'1'+ds[0],tipo:arma.tipo,semDobro:1})}
 if(u.ef.tiroKensei&&ehDist&&bArm.kensei)partes.push({nome:'Tiro do Kensei',e:'1d4',tipo:arma.tipo});
 if(u.fi.arremesso&&ehDist&&!arma.magia&&bArm.consome)partes.push({nome:'Armas de Arremesso',e:'2',tipo:arma.tipo});
 if(opt.extras)opt.extras.forEach(function(p){partes.push(p)});
 if(cH.mais)cH.mais.forEach(function(p){partes.push(p)});
 if(partes.planar)partes.forEach(function(p){p.tipo='energia'});   /* Guerreiro Planar: "all damage dealt by the attack becomes force damage" */
 var tot2=0,chips2=[],txt=[];
 partes.forEach(function(p,ip){var rr=R5.rolar(p.e,crit&&!p.semDobro);if(!ip&&u.fi.armasGrandes&&!ehDist&&!arma.magia&&comDuasMaos(arma))rr=rolaDeNovo(u,rr);if(!ip&&!ehDist&&!arma.magia&&tal(u,'atacante-selvagem')&&u.selvagemEm!==u.turnoNum){u.selvagemEm=u.turnoNum;var r2=R5.rolar(p.e,crit);if(r2.total>rr.total){txt.push('Atacante Selvagem: '+rr.total+' → '+r2.total);rr=r2}}if(p.tipo==='fogo'&&tal(u,'chamas-flegetos'))rr.faces.forEach(function(f){if(f.v===1){var n=R5.d(f.f);rr.total+=n-1;f.v=n}});if(!ip&&!arma.magia&&arma.tipo==='perfurante'&&tal(u,'perfurador')){rr=perfura(u,rr,crit,txt)}p.q=rr.total;p.faces=rr.faces;p.rtxt=rr.texto;tot2+=rr.total;rr.faces.forEach(function(fc){chips2.push({v:fc.v,f:fc.f})});txt.push(p.nome+' '+rr.texto+(crit?' (dados dobrados)':'')+' = '+rr.total)});
 if(!arma.magia&&u.ef.aumentado&&u.ef.aumentado.k==='red'){var rdz=R5.d(4),antR=tot2;tot2=Math.max(1,tot2-rdz);partes[0].q-=antR-tot2;txt.push('Reduzir: −'+(antR-tot2)+' = '+tot2)}
 if(u.ef.enfraquecido&&usaForca(u,arma,ehDist)){tot2=metadeDas(partes);txt.push('Raio do Enfraquecimento: metade do dano = '+tot2)}
 if(u.ef.debilitado&&!arma.magia){tot2=metadeDas(partes);txt.push('Flecha Debilitante: metade do dano = '+tot2)}
 if(cH.reduz){var falta=Math.min(cH.reduz,tot2),ftot=falta;for(var ir=0;ir<partes.length&&falta>0;ir++){var tira=Math.min(partes[ir].q,falta);partes[ir].q-=tira;falta-=tira}tot2-=ftot;txt.push('redução: −'+ftot+' = '+tot2)}
 if(opt.aposRolar)await opt.aposRolar(partes,crit);
 var devolve=cH.desvia&&tot2===0&&cH.desvia.rec.ki>0&&maosLivres(cH.desvia)>=1?cH.desvia:null;   /* "you have at least one hand free" */
 var modT=partes.reduce(function(s,p){return s+R5.expr(p.e).mod},0);
 linhas.push({rot:'Dano',chips:chips2,resto:(modT?R5.sinal(modT):'')+' = '+tot2+' '+partes.map(function(p){return p.tipo}).filter(function(x,i,a){return a.indexOf(x)===i}).join(' e '),fim:tot2,cls:'dn'});
 await mostra({titulo:titulo,linhas:linhas});
 log('<b>'+u.name+'</b> ('+arma.nome+(opt.outraMao?', outra mão':'')+') '+(crit?'<b>crítico</b> em ':'acerta ')+alvo.name+' ('+rolA+' = '+tot+' contra CA '+caTot+cobTxt+'): '+txt.join(' + ')+(partes.length>1?'; total = '+tot2:'')+'.');
 if(crit)flutua(alvo,'crítico!','#ffd84a');
 fx(arma.magia?(arma.impacto||IMPACTO[arma.tiro]||'arcano_hit'):(crit?'critico':'golpe'),peito(alvo),arma.magia&&arma.impTinta?{tinta:arma.impTinta}:null);if(arma.magia&&crit)fx('critico',peito(alvo));
 var mordeu=(arma.base||arma).fera==='mordida'&&u.hp*2<u.hpMax,revida=!!(alvo.ef.furiaB&&alvo.ef.furiaB.surto===5);   /* "less than half your hit points when you hit"; "whenever a creature hits you ... before your rage ends" */
 var causou=[],eraPV=alvo.hp,agt=!ehDist&&alvo.ef.agathys&&alvo.pvt>0?alvo.ef.agathys:null;var ancR=ancestraisDe(u);await dano(alvo,tot2,arma.tipo,u,{partes:somaTipos(partes),ataque:true,comArma:!arma.magia,crit:crit,oculto:oculto,metade:cH.metade,causado:causou,ancestrais:!!ancR&&ancR!==alvo});
 if((arma.base||arma).id==='mordidaVamp'&&u.hp<u.hpMax&&(u.vampUsos||0)<u.fi.prof){var vc=causou.reduce(function(s,p){return s+(p.q||0)},0)||Math.min(tot2,eraPV);if(vc>0){u.vampUsos=(u.vampUsos||0)+1;cura(u,vc,u);log('<b>'+u.name+'</b> bebe o sangue e recupera '+vc+' PV (Mordida Vampírica).')}}
 /* Protetores Ancestrais: o primeiro acerto do turno, em fúria */
 if(u.ef.furiaB&&u.fi.ancestrais&&!u.ancestraisUsado&&u===ativo&&alvo.team!==u.team){u.ancestraisUsado=true;if(!alvo.morto&&alvo.hp>0)poeEf(alvo,'ancestrais',{fonte:u,ate:{u:u,quando:'inicio'}},true),flutua(alvo,'ancestrais','#bfe4ff'),fx('reforco',pes(alvo),{tinta:'#bfe4ff'}),log('Os Protetores Ancestrais de <b>'+u.name+'</b> cercam '+alvo.name+': desvantagem para atacar os outros, e quem não é '+u.name+' resiste ao dano dos ataques dele.')}
 if(!ehDist&&alvo.ef.chamasFle&&!u.morto){var cf=R5.rolar('1d4');fx('fogo_hit',peito(u));log('As Chamas de Flégetos de '+alvo.name+' queimam '+u.name+': '+cf.total+' de fogo.');await dano(u,cf.total,'fogo',alvo)}
 /* Armadura de Agathys: acertou corpo a corpo enquanto ela tinha os PV temporários da magia */
 if(agt){if(!(alvo.pvt>0))delete alvo.ef.agathys;if(!u.morto){fx('gelo_hit',peito(u));log('A Armadura de Agathys de '+alvo.name+' devolve o golpe: '+u.name+' sofre '+agt.frio+' de frio.');await dano(u,agt.frio,'frio',alvo)}}
 /* Fúria Sanguinária: deixou uma criatura com 0 PV com ataque corpo a corpo no próprio turno */
 if(u.fi.furia&&u===ativo&&!ehDist&&eraPV>0&&alvo.hp<=0&&u.bonus&&!u.furiaPode&&!u.furiaAtk&&podeAgir(u)){u.furiaPode=true;log('<b>'+u.name+'</b> deixou '+alvo.name+' com 0 PV: pode usar a Fúria Sanguinária (ação bônus).');menu()}
 if(pgA)await proxGolpeEfeito(u,alvo,pgA);
 if(man)await manobraEfeito(u,alvo,man,arma,manV);
 if(u===ativo&&!ehDist&&!arma.magia&&u.fi.manobras&&u.fi.manobras.indexOf('agarrar-golpe')>=0&&!alvo.morto){u.agarraGolpe={alvo:alvo,turno:u.turnoNum};menu()}
 if(tA)await tiroEfeito(u,alvo,tA,arma);
 if(u.fi.monge){if(opt.rajada&&u.fi.maoAberta)await maoAberta(u,alvo);if(!ehDist&&!arma.magia)await atordoa(u,alvo)}
 if(devolve&&!u.morto&&!devolve.morto&&devolve.hp>0){var sim=await escolheOpcaoR('Desviar Projéteis',devolve.name+' pegou o projétil. Gastar 1 ki para devolver?',[{v:'sim',rot:'Devolver'},{v:'nao',rot:'Não'}]);if(sim==='sim'){gastaKi(devolve);var mg=devolve.fi.monge;await atacar(devolve,u,{id:'devolvido',nome:'Projétil devolvido',distancia:[20,60],ataque:mg.prof+mg.des,dano:mg.dado+(mg.des?R5.sinal(mg.des):''),tipo:arma.tipo,tiro:arma.tiro,anim:'tiro',monge:1},{titulo:devolve.name+' · devolve o projétil',semManobra:1})}}
 if(flo)await flo();
 if(enx)await enxameLeva(u,enx==='leva'?u:alvo,enx==='leva'?1:3);
 if(furtivoAgora&&u===ativo&&u.fi.fantasma&&u.rec.lamento>0)await lamentos(u,alvo);   /* "on your turn" */
 if(!arma.magia){await golpeTipo(u,alvo,arma.tipo,crit);if((arma.base||arma).id==='desarmado')u.brigouEm=u.turnoNum}
 if(u===ativo&&!ehDist&&!arma.magia&&tal(u,'grandes-armas')&&(crit||alvo.hp<=0||alvo.morto))u.brechaEm=u.turnoNum;
 if(opt.oportunidade&&tal(u,'sentinela')&&!alvo.morto){alvo.mov=0;alvo.parado=true;log(alvo.name+' não anda mais (Sentinela).')}
 if(mordeu&&causou.some(function(c){return c.q>0}))golpeFera(u,'mordida');
 if(revida&&!u.morto){var rv=R5.rolar('1d6');log('A magia selvagem de <b>'+alvo.name+'</b> revida: '+u.name+' sofre '+rv.total+' de energia.');fx('arcano_hit',peito(u));await dano(u,rv.total,'energia',alvo)}
 if(runaF&&!alvo.morto&&alvo.hp>0&&!await salvaguarda(alvo,'for',u.fi.cdRuna,alvo.name+': salvaguarda contra a Runa do Fogo')){poeEf(alvo,'impedido',{fonte:u,cd:u.fi.cdRuna,nome:'Runa do Fogo',gat:{quando:'inicio',dano:'2d6',tipo:'fogo',nome:'Runa do Fogo'},salva:{quando:'fim',atr:'for',cd:u.fi.cdRuna,nome:'a Runa do Fogo'},dur:{n:10,u:u,quando:'inicio'}});fx('imobilizar',noChao(alvo.x,alvo.z),{tinta:'#ff9a50'});log('Correntes de fogo prendem <b>'+alvo.name+'</b>.')}
 /* Marca Inabalável (Cavaleiro): acertar com arma corpo a corpo marca até o fim do próximo turno dele */
 if(u.fi.marcaCav&&!ehDist&&!arma.magia&&alvo.team!==u.team&&!alvo.morto&&alvo.hp>0&&podeAgir(u))poeEf(alvo,'marcaCav',{fonte:u,ate:{u:u,quando:'fim',turno:u.turnoNum}},true);
 await efeitosDoGolpe(u,alvo,arma.base||arma);
 if(carga)await fimDaCarga(u,alvo,carga);
 if(frA)await flechaRelFim(u,alvo,frA);
 return {acerto:true,dano:tot2,crit:crit,causado:causou};   /* causado: o que o alvo sofreu de cada tipo, depois da resistência */
}

/* Investida, Bote e Investida Atropelante (etapa 5): andar pelo menos 6 m em linha reta na direção do alvo e, no mesmo
   turno, acertar com a arma da regra. u.reta guarda o trecho reto mais recente do movimento deste turno. */
function perfura(u,rr,crit,txt){var F=rr.faces;if(!F.length)return rr;var tot=rr.total;if(u.perfEm!==u.turnoNum){var i=0;F.forEach(function(f,j){if(f.v/f.f<F[i].v/F[i].f)i=j});if(F[i].v<=F[i].f/2){u.perfEm=u.turnoNum;var n=R5.d(F[i].f);txt.push('Perfurador: rola de novo o '+F[i].v+' → '+n);tot+=n-F[i].v;F[i].v=n}}
 if(crit){var x=R5.d(F[0].f);F.push({v:x,f:F[0].f});tot+=x;txt.push('Perfurador: dado extra no crítico +'+x)}rr.total=tot;return rr}
/* Esmagador e Retalhador (TCoE): uma vez por turno o empurrão ou a lentidão; no crítico, o efeito extra até o próximo turno */
async function golpeTipo(u,alvo,tipo,crit){if(alvo.morto||alvo.hp<=0)return;var ate={u:u,quando:'inicio'};
 if(tipo==='contundente'&&tal(u,'esmagador')){if(crit){poeEf(alvo,'esmagado',{fonte:u,ate:ate},true);log('Esmagador: ataques contra <b>'+alvo.name+'</b> têm vantagem até o próximo turno de '+u.name+'.')}
  if(u.esmagaEm!==u.turnoNum){var dE=destinoEmpurrao(u,alvo);if(!dE.erro&&!occ(dE.x,dE.z)&&(reaTeste||await escolheOpcaoR('Esmagador','Empurrar '+alvo.name+' 1,5 m?',[{v:'sim',rot:'Empurrar'},{v:'nao',rot:'Não'}])==='sim')){u.esmagaEm=u.turnoNum;await moveForcado(alvo,dE.x,dE.z,'<b>'+u.name+'</b> empurra <b>'+alvo.name+'</b> 1,5 m (Esmagador).')}}}
 if(tipo==='cortante'&&tal(u,'retalhador')){if(crit){poeEf(alvo,'talhado',{fonte:u,ate:ate},true);log('Retalhador: <b>'+alvo.name+'</b> ataca com desvantagem até o próximo turno de '+u.name+'.')}
  if(u.retalhaEm!==u.turnoNum){u.retalhaEm=u.turnoNum;poeEf(alvo,'retalhado',{fonte:u,ate:ate},true);log('Retalhador: <b>'+alvo.name+'</b> anda 3 m a menos até o próximo turno de '+u.name+'.')}}}
function sorteAbundante(u){return U.filter(function(o){return o!==u&&o.team===u.team&&tal(o,'sorte-abundante')&&reacaoLivre(o)&&ve(o,u)&&R5.distPes3(o,u,altura(o),altura(u))<=30})[0]}
/* Salvar as Aparências (hobgoblin) e Pés com Sorte (lebrígido): só quando o bônus pode virar o resultado */
async function socorroRaca(u,atr,tot,cd){var falta=cd-tot;
 if(rt(u,'Salvar as Aparências')&&!u.aparenciasUsado){var n=Math.min(5,aliados(u).filter(function(o){return o!==u&&!o.morto&&o.hp>0&&ve(u,o)&&R5.distPes3(u,o,altura(u),altura(o))<=30}).length);if(n>=falta){u.aparenciasUsado=true;log('<b>'+u.name+'</b> usa Salvar as Aparências: +'+n+'.');return n}}
 if(atr==='des'&&rt(u,'Pés com Sorte')&&reacaoLivre(u)&&falta<=4){u.reacao=false;var d=R5.d(4);log('<b>'+u.name+'</b> usa Pés com Sorte: +'+d+'.');return d}
 return 0}
function marcaReta(u,de,p){var d=[Math.sign(p.x-de.x),Math.sign(p.z-de.z)],r=u.reta;
 if(r&&!r.usada&&r.d[0]===d[0]&&r.d[1]===d[1]&&r.fim.x===de.x&&r.fim.z===de.z)r.fim={x:p.x,z:p.z};else u.reta={d:d,ini:{x:de.x,z:de.z},fim:{x:p.x,z:p.z}}}
function investiu(u,alvo,pes){var r=u.reta;if(!r||r.usada||(u!==ativo&&!u.agindo)||r.fim.x!==u.x||r.fim.z!==u.z)return false;
 return R5.dist(r.ini.x,r.ini.z,r.fim.x,r.fim.z)*5>=pes&&(R5.dist(r.ini.x,r.ini.z,alvo.x,alvo.z)-R5.dist(r.fim.x,r.fim.z,alvo.x,alvo.z))*5>=pes}
/* depois do golpe da carga: salvaguarda de Força ou cai; no Bote, caído, ganha o ataque bônus */
async function fimDaCarga(u,t,c){if(t.morto||t.hp<=0)return;
 if(!t.ef.caido){var ok=await salvaguarda(t,'for',c.cd,t.name+': salvaguarda de Força contra '+(c.nome==='Investida'?'a ':'o ')+c.nome,temTraco(t,'firme')?{pos:['Pés Firmes']}:null);if(!ok)poeEf(t,'caido',{})}
 if(c.bonus&&t.ef.caido&&u.bonus){var a=u.fi.armas.filter(function(w){return w.id===c.bonus})[0];if(a){u.boteBonus={alvo:t,arma:a,nome:c.nome};log(t.name+' está caíd'+oa(t)+': '+u.name+' pode atacar com '+a.nome.toLowerCase()+' como ação bônus ('+c.nome+').');menu()}}}
function boteDisponivel(u){var b=u.boteBonus;return !!(b&&u.bonus&&podeAgir(u)&&!b.alvo.morto&&b.alvo.hp>0&&b.alvo.ef.caido&&alcanca(u,b.alvo,b.arma))}
async function usaBote(u){var b=u.boteBonus;u.bonus=false;u.boteBonus=null;await atacar(u,b.alvo,b.arma,{titulo:u.name+' · '+b.arma.nome+' ('+b.nome+')'})}
/* efeitos do golpe das criaturas (etapa 5), na ordem do bloco de estatísticas: veneno (Constituição, metade ou nada),
   derrubar (Força; Pés Firmes dá vantagem) e agarrar (com CD de fuga; às vezes também impedido enquanto durar) */
async function efeitosDoGolpe(u,t,a){if(!a||t.morto)return;
 /* Manoplas Trovejantes: "A creature hit by the gauntlet has disadvantage on attack rolls against targets other than you until the start of your next turn" */
 if(a.id==='manoplaTrovao'&&t.hp>0){poeEf(t,'manoplado',{fonte:u,ate:{u:u,quando:'inicio'}},true);log(t.name+' ataca com desvantagem quem não for '+u.name+' até o próximo turno dele.')}
 if(a.veneno){var v=a.veneno,ok=await salvaguarda(t,'con',v.cd,t.name+': salvaguarda de Constituição contra o veneno'),rr=R5.rolar(v.dano),q=ok?(v.metade?Math.floor(rr.total/2):0):rr.total;
  if(q>0){await mostra({titulo:a.nome+': veneno → '+t.name,linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+(ok?' (passou: metade)':'')+' '+v.tipo,fim:q,cls:'dn'}]});log(t.name+' sofre '+q+' de '+v.tipo+' do veneno'+(ok?' (metade)':'')+'.');
   var era=t.hp;await dano(t,q,v.tipo,u);
   /* veneno que derruba: fica estável, mas envenenado e paralisado por 1 hora (600 rodadas), mesmo recuperando PV */
   if(v.paralisa&&era>0&&t.hp<=0&&!t.morto&&t.team==='a'&&!t.criatura){t.estavel=true;poeEf(t,'envenenado',{fonte:u,dur:{n:600,u:t}},true);poeEf(t,'paralisado',{fonte:u,dur:{n:600,u:t}},true);log('<b>'+t.name+'</b> fica estável, mas envenenad'+oa(t)+' e paralisad'+oa(t)+' pelo veneno por 1 hora.','ko')}}
  else if(ok)log(t.name+' resiste ao veneno.')}
 if(a.derruba&&!t.morto&&t.hp>0&&!t.ef.caido){var okd=await salvaguarda(t,'for',a.derruba.cd,t.name+': salvaguarda de Força para não cair',temTraco(t,'firme')?{pos:['Pés Firmes']}:null);if(!okd)poeEf(t,'caido',{})}
 if(a.doenca&&!t.morto&&!t.ef.doente){var okz=await salvaguarda(t,'con',a.doenca.cd,t.name+': salvaguarda de Constituição contra a doença');
  if(!okz){t.ef.doente={fonte:u,max:a.doenca.max};flutua(t,'doente','#ffb0a0');log('<b>'+t.name+'</b> fica doente: até ser curad'+oa(t)+', só recupera PV por magia (e perde '+a.doenca.max+' do máximo de PV a cada 24 horas).');painel(t);orderBar()}else log(t.name+' resiste à doença.')}
 if(a.teia&&!t.morto&&t.hp>0&&!naTeia(t)){var tw={cd:a.teia.cd,ca:a.teia.ca,pv:a.teia.pv,pvMax:a.teia.pv,vuln:a.teia.vuln,imune:a.teia.imune,de:u.name};
  if(t.ef.impedido){t.ef.impedido.teia=tw;flutua(t,'na teia','#e8e6f4');log('<b>'+t.name+'</b> fica preso também pela teia.');painel(t)}
  else if(poeEf(t,'impedido',{fonte:u,teia:tw},true)){flutua(t,'na teia','#e8e6f4');log('<b>'+t.name+'</b> fica impedid'+oa(t)+' pela teia (romper: Força CD '+tw.cd+'; a teia tem CA '+tw.ca+' e '+tw.pv+' PV).')}}
 if(a.gruda&&!t.morto&&t.hp>0&&!u.gruda&&!u.morto&&u.hp>0){u.gruda={alvo:t,perde:a.gruda.perde,max:a.gruda.max,drenou:0};flutua(u,'grudou','#ffb0a0');log('<b>'+u.name+'</b> gruda em <b>'+t.name+'</b>: no começo de cada turno '+(fem(u)?'dela':'dele')+', '+t.name+' perde '+a.gruda.perde+' PV (até '+a.gruda.max+'). Qualquer um ao lado pode arrancá-l'+oa(u)+' com uma ação.');painel(t);orderBar()}
 if(a.agarra&&!t.morto&&t.hp>0&&!t.ef.agarrado){if(poeEf(t,'agarrado',{fonte:u,cd:a.agarra.cd,arma:a.id})){log('<b>'+t.name+'</b> fica agarrad'+oa(t)+' por '+u.name+' (fuga: CD '+a.agarra.cd+').');if(a.agarra.contido)poeEf(t,'impedido',{fonte:u,agarrao:1})}}}
/* Teia (aranha gigante): impedido pela teia. Como ação, o preso rompe com um teste de Força (CD da teia); qualquer um
   pode atacar a teia (CA e PV próprios, vulnerável a fogo, imune a contundente, veneno e psíquico). */
function naTeia(t){return !!(t&&t.ef.impedido&&t.ef.impedido.teia)}
function chanceTeste(bonus,cd,v){var p=distD20(v),s2=0;for(var k=1;k<=20;k++)if(k+bonus>=cd)s2+=p[k];return Math.round(s2*100)}
async function rompeTeia(u){var tw=u.ef.impedido.teia,b=R5.mod(u.fi.atr.for),r=rolaTeste(u,'for'),tot=r.v+b,ok=tot>=tw.cd;
 await mostra({titulo:u.name+' tenta romper a teia',linhas:[{rot:'Força',chips:chipsD20(r),resto:R5.sinal(b)+' = '+tot+' contra CD '+tw.cd,fim:ok?'rompeu':'preso',cls:ok?'ok':'no'}]});
 log('<b>'+u.name+'</b> tenta romper a teia: Força '+txtTeste(u,r,'for',b)+' contra CD '+tw.cd+' → '+(ok?'rompe':'continua pres'+oa(u))+'.');if(ok){flutua(u,'livre!','#c9e07a');soltaTeia(u,'<b>'+u.name+'</b> rompe a teia.')}}
function soltaTeia(t,msg){var e=t.ef.impedido;if(!e||!e.teia)return;if(e.agarrao){delete e.teia;log(msg+' (continua impedid'+oa(t)+' pelo agarrão).');painel(t);orderBar();return}tiraEf(t,'impedido',msg)}
/* atacar a teia: a arma que alcança o preso (não serve a própria Teia); a que não é barrada pela imunidade vem primeiro */
function armasTeia(u,t){var tw=t.ef.impedido.teia,A=u.fi.armas.concat([desarmadoDe(u)]).filter(function(a,i,l){return l.indexOf(a)===i&&!a.semDano&&!a.magia&&temArma(u,a)});
 var ok=A.map(function(a){if(t===u)return a.distancia?null:a;if(a.distancia)return R5.distPes3(u,t,altura(u),altura(t))<=a.distancia[1]&&linhaDeVisao(u,t)?a:null;if(R5.adjacente(u,t,altura(u),altura(t))||(a.alcance>5&&R5.distPes3(u,t,altura(u),altura(t))<=a.alcance&&linhaDeVisao(u,t)))return a;return null}).filter(Boolean);
 return ok.sort(function(x,y){return (tw.imune.indexOf(x.tipo)>=0)-(tw.imune.indexOf(y.tipo)>=0)||(tw.vuln.indexOf(y.tipo)>=0)-(tw.vuln.indexOf(x.tipo)>=0)})}
function alvosTeia(u){return U.filter(function(o){return !o.morto&&naTeia(o)&&!ocultoDe(o,u.team)&&armasTeia(u,o).length})}
function vantTeia(u,t,a){var b=B5.ataque(u.ef,{},{perto:true,medo:vendoMedo(u)}),neg=b.neg.slice();
 if(a.distancia){if(inimigos(u).some(function(o){return podeAgir(o)&&ve(o,u)&&R5.adjacente(u,o,altura(u),altura(o))}))neg.push('inimigo ao lado');if(R5.distPes3(u,t,altura(u),altura(t))>a.distancia[0])neg.push('longe')}
 var j=B5.junta(b.pos,neg);return {v:j.v,mo:b.pos.concat(neg)}}
function prevTeia(u,t){var a=armasTeia(u,t)[0],tw=t.ef.impedido.teia,va=vantTeia(u,t,a),p=R5.chance(a.ataque,tw.ca,va.v,true);
 return a.nome+': '+Math.round(p*100)+'% contra CA '+tw.ca+' · '+a.dano+' '+a.tipo+(tw.imune.indexOf(a.tipo)>=0?' (a teia é imune)':tw.vuln.indexOf(a.tipo)>=0?' (vulnerável: dobro)':'')+' · teia com '+tw.pv+' PV'}
async function atacaTeia(u,t){var a=armasTeia(u,t)[0],tw=t.ef.impedido.teia;if(!a)return;consomeAtaque(u,a);fimInvis(u,'ataca a teia');if(escondido(u))revela(u,'<b>'+u.name+'</b> sai do esconderijo para atacar a teia.');if(t!==u)olhar(u,t);await golpe(u);
 if(a.tiro)await tiro(a.tiro,peito(u),peito(t));soltaArremesso(u,t,a);
 var va=vantTeia(u,t,a),r=R5.d20(va.v),tot=r.v+a.ataque,acerto=r.v===20||(r.v!==1&&tot>=tw.ca),crit=r.v===20;
 var linhas=[{rot:'Ataque',chips:chipsD20(r),resto:R5.sinal(a.ataque)+' = '+tot+' contra CA '+tw.ca+(va.mo.length?' ('+(va.v>0?'vantagem':va.v<0?'desvantagem':'anula')+': '+va.mo.join(', ')+')':''),fim:crit?'CRÍTICO':acerto?'acertou':'errou',cls:acerto?'ok':'no'}],tit=u.name+' · '+a.nome+' → teia em '+t.name;
 if(!acerto){await mostra({titulo:tit,linhas:linhas});log('<b>'+u.name+'</b> ('+a.nome+') erra a teia que prende '+t.name+': '+tot+' contra CA '+tw.ca+'.');return}
 var rr=R5.rolar(a.dano,crit),d=B5.dano(rr.total,a.tipo,{vuln:tw.vuln,imune:tw.imune},{});
 linhas.push({rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' '+a.tipo+(d.r==='imune'?' (imune)':/vulneravel/.test(d.r)?' (vulnerável: '+d.q+')':''),fim:d.q,cls:'dn'});
 await mostra({titulo:tit,linhas:linhas});fx(crit?'critico':'golpe',peito(t));tw.pv=Math.max(0,tw.pv-d.q);
 log('<b>'+u.name+'</b> ('+a.nome+') acerta a teia que prende '+t.name+': '+(d.r==='imune'?'a teia é imune a '+a.tipo+'.':d.q+' de dano'+(/vulneravel/.test(d.r)?' (vulnerável a '+a.tipo+')':'')+(tw.pv?'; sobram '+tw.pv+' PV.':'.')));
 if(!tw.pv){flutua(t,'livre!','#c9e07a');soltaTeia(t,'A teia que prendia <b>'+t.name+'</b> se desfaz.')}else painel(t)}
/* Drenar Sangue (estirge): grudada, não ataca; no começo do turno dela o alvo perde PV (perda de PV, não dano: sem
   resistência nem teste de concentração). Solta sozinha (1,5 m de movimento) depois de drenar o máximo ou se o alvo
   morrer; quem estiver ao lado dela, inclusive o alvo, arranca com uma ação. Andando, o alvo a leva junto. */
function grudadosEm(t){return U.filter(function(o){return !o.morto&&o.gruda&&o.gruda.alvo===t})}
function perdePV(t,q,fonte,motivo){if(t.morto||t.hp<=0||q<=0)return 0;t.sofreuDesde=true;var era=t.hp;t.hp=Math.max(0,t.hp-q);flutua(t,'-'+(era-t.hp));
 if(t.hp>0){tocar(t,'hurt');setTimeout(function(){if(t.anim==='hurt'&&podeAgir(t))tocar(t,'idle')},durTot(t,'hurt'))}
 else if(t.team==='a'&&!t.criatura)caiu(t);else morre(t);orderBar();painel(t);return era-t.hp}
async function drena(u){var g=u.gruda;if(!g)return;var t=g.alvo;if(t.morto){soltaEstirge(u,t.name+' morreu: <b>'+u.name+'</b> se solta.');return}
 if(t.hp<=0)return;var rr=R5.rolar(g.perde);
 await mostra({titulo:u.name+' drena o sangue de '+t.name,linhas:[{rot:'Perde',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:R5.sinal(R5.expr(g.perde).mod)+' = '+rr.total+' PV',fim:rr.total,cls:'dn'}]});
 var q=perdePV(t,rr.total,u);g.drenou+=q;log('<b>'+u.name+'</b> drena o sangue de <b>'+t.name+'</b>: '+t.name+' perde '+q+' PV ('+g.drenou+' de '+g.max+').');
 if(t.morto||g.drenou>=g.max){u.mov=Math.max(0,u.mov-1);soltaEstirge(u,'<b>'+u.name+'</b> '+(t.morto?'se solta: '+t.name+' morreu.':'já drenou '+g.drenou+' PV e se solta de '+t.name+' (gasta 1,5 m).'))}}
function soltaEstirge(u,msg){if(!u.gruda)return;var t=u.gruda.alvo;u.gruda=null;cacheCam={k:'',c:null};if(msg)log(msg);painel(t);painel(u);orderBar()}
function arrancaveis(u){return U.filter(function(o){return !o.morto&&o.gruda&&(o.gruda.alvo===u||(o.team!==u.team&&R5.adjacente(u,o,altura(u),altura(o))))&&!ocultoDe(o,u.team)})}
function arranca(u,o){gastaAcao(u);olhar(u,o);var t=o.gruda.alvo;soltaEstirge(o,'<b>'+u.name+'</b> arranca '+o.name+(t===u?' de si.':' de '+t.name+'.'));flutua(o,'arrancad'+oa(o),'#c9e07a');menu()}
/* estirge que ficou longe do alvo (empurrão, teleporte, queda) solta */
function checaGrudes(){(U||[]).forEach(function(o){var g=o.gruda;if(!g)return;var t=g.alvo;
 if(o.morto)o.gruda=null;else if(dentro(t)||dentro(o))soltaEstirge(o,'<b>'+o.name+'</b> perde '+t.name+' de vista e se solta.');else if(t.morto)soltaEstirge(o,t.name+' morreu: <b>'+o.name+'</b> se solta.');else if(!R5.adjacente(o,t,altura(o),altura(t)))soltaEstirge(o,'<b>'+o.name+'</b> fica longe de '+t.name+' e se solta.')})}
/* Engolir (sapos gigantes): ação. Mordida em quem ela agarra (até o tamanho da regra); acertando, engole e o agarrão
   acaba. Engolido: cego e impedido, fora do mapa (anda junto), cobertura total contra tudo de fora; ataca só quem o
   engoliu. Ácido no começo de cada turno de quem engoliu; uma criatura por vez. Morrendo quem engoliu, o engolido não
   está mais impedido e sai do corpo gastando 1,5 m, caído. */
function engolivel(u){var e=u.fi.engolir;if(!e||u.engolido)return [];return U.filter(function(o){var g=o.ef.agarrado;return !o.morto&&g&&g.fonte===u&&g.arma===e.arma&&tamN(o)<=B5.TAM[e.tam]})}
function armaEngolir(u){return u.fi.armas.filter(function(w){return w.id===u.fi.engolir.arma})[0]}
async function engolir(u,t){var a=armaEngolir(u);u.acao=false;u.ataquesRest=0;var r=await atacar(u,t,a,{titulo:u.name+' · Engolir ('+a.nome.toLowerCase()+')'});
 if(!r||!r.acerto||t.morto||u.morto||u.hp<=0)return;
 tiraEf(t,'agarrado');u.engolido=t;t.engolidoPor=u;delete t.ef.escondido;t.x=t.px=u.x;t.z=t.pz=u.z;t.py=H(u.x,u.z);
 poeEf(t,'cego',{fonte:u,engolido:1},true);poeEf(t,'impedido',{fonte:u,engolido:1},true);flutua(u,'engoliu!','#ffb0a0');
 log('<b>'+u.name+'</b> engole <b>'+t.name+'</b>: cego, impedido e fora do alcance de tudo o que vem de fora; sofre '+u.fi.engolir.dano+' de '+u.fi.engolir.tipo+' no começo de cada turno de '+u.name+'.','ko');checaVisao();orderBar();painel(t);painel(u)}
async function digere(u){var t=u.engolido;if(!t||t.morto){u.engolido=null;return}var e=u.fi.engolir,rr=R5.rolar(e.dano);
 await mostra({titulo:t.name+' dentro de '+u.name,linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' '+e.tipo,fim:rr.total,cls:'dn'}]});
 log('<b>'+t.name+'</b>, engolid'+oa(t)+', sofre '+rr.total+' de '+e.tipo+' dentro de '+u.name+'.');await dano(t,rr.total,e.tipo,u)}
function soltaEngolido(u){var t=u.engolido;if(t){u.engolido=null;t.engolidoPor=null;
  if(t.morto){t.dentroDe=null}
  else{t.dentroDe=u;if(t.ef.impedido&&t.ef.impedido.engolido)tiraEf(t,'impedido');log('<b>'+u.name+'</b> morreu: <b>'+t.name+'</b> não está mais impedid'+oa(t)+' e pode sair do corpo gastando 1,5 m (sai caíd'+oa(t)+').');painel(t)}}
 if(u.engolidoPor){u.engolidoPor.engolido=null;u.engolidoPor=null}
 if(u.dentroDe&&u.morto)u.dentroDe=null}
/* sair do corpo: a casa livre mais perto em volta de quem engoliu; gasta 1,5 m e sai caído */
function casaSaida(u){var c=u.dentroDe,best=null;for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){var x=c.x+dx,z=c.z+dz;if(x<0||z<0||x>=V.COLS||z>=V.ROWS)continue;var t=M[x][z];
 if(t.tree||t.barrel||!(t.walk||t.water)||occ(x,z)||FOGO[chave(x,z)])continue;var sc=Math.abs(H(x,z)-H(c.x,c.z))*10+(t.water?5:0)+(dx&&dz?1:0)+(dx||dz?0:-1);if(!best||sc<best[2])best=[x,z,sc]}return best}
function saiDoCorpo(u){var c=u.dentroDe,p=casaSaida(u);if(!p)return false;u.mov=Math.max(0,u.mov-1);u.dentroDe=null;u.x=u.px=p[0];u.z=u.pz=p[1];u.py=H(p[0],p[1]);
 if(u.ef.cego&&u.ef.cego.engolido)tiraEf(u,'cego');poeEf(u,'caido',{},true);flutua(u,'saiu!','#c9e07a');log('<b>'+u.name+'</b> sai de dentro de '+c.name+' (gasta 1,5 m) e fica caíd'+oa(u)+'.');checaVisao();cacheCam={k:'',c:null};orderBar();painel(u);return true}
/* Escavar (texugos): Cavar gasta 1,5 m do deslocamento de escavação e entra na terra na própria casa (terra ou grama);
   debaixo da terra anda só com a escavação, some do mapa, não é alvo e não faz nem sofre ataque de oportunidade
   (dentro). Sair gasta 1,5 m e precisa da casa de cima livre. */
function podeCavar(u){if(!u.fi.escava||u.subterraneo||!terraCava(u.x,u.z)||u.mov<1||!podeAgir(u)||arrastando(u).length||u.ef.agarrado)return false;var k=1+(u.disparadas||0);return casas(u)-u.mov+1<=casas(u,'cava')*k}
function cava(u){u.mov-=1;u.subterraneo=true;delete u.ef.escondido;checaAgarres();flutua(u,'cavou','#c8b48a');log('<b>'+u.name+'</b> cava e some debaixo da terra.');checaVisao();cacheCam={k:'',c:null};orderBar();painel(u)}
/* sai na casa de cima, ou, se tiver alguém em cima, numa casa livre ao lado (terra ou grama, sem fogo) */
function casaSaiTerra(u){if(!occ(u.x,u.z))return [u.x,u.z];var b=null;for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){var x=u.x+dx,z=u.z+dz;if((!dx&&!dz)||x<0||z<0||x>=V.COLS||z>=V.ROWS)continue;if(!terraCava(x,z)||occ(x,z)||FOGO[chave(x,z)])continue;var sc=(dx&&dz?1:0);if(!b||sc<b[2])b=[x,z,sc]}return b}
function podeSairTerra(u){return !!u.subterraneo&&u.mov>=1&&!!casaSaiTerra(u)&&podeAgir(u)}
function saiTerra(u){var p=casaSaiTerra(u);if(!p)return;u.mov-=1;u.subterraneo=false;if(p[0]!==u.x||p[1]!==u.z){u.x=u.px=p[0];u.z=u.pz=p[1];u.py=H(p[0],p[1])}flutua(u,'saiu!','#c8b48a');log('<b>'+u.name+'</b> sai de debaixo da terra.');checaVisao();cacheCam={k:'',c:null};orderBar();painel(u)}
/* Fúria Sanguinária (hiena gigante): ação bônus que dá metade do deslocamento a mais e uma mordida; o que sobrar
   do movimento extra se perde com a mordida */
function furia(u){u.bonus=false;u.furiaPode=false;var meia=Math.floor(casas(u)/2),a=u.fi.armas.filter(function(w){return w.id===u.fi.furia.arma})[0];u.furiaAtk={arma:a,base:u.mov};u.mov+=meia;flutua(u,'fúria!','#ffb070');
 log('<b>'+u.name+'</b> usa a Fúria Sanguinária: anda até '+R5.m(meia*5)+' e ataca com '+a.nome.toLowerCase()+'.');menu()}
function alvosFuria(u){var f=u.furiaAtk;return f?inimigos(u).filter(function(o){return o.hp>0&&alcanca(u,o,f.arma)}):[]}
async function usaFuria(u,t){var f=u.furiaAtk;u.furiaAtk=null;u.mov=Math.min(u.mov,f.base);await atacar(u,t,f.arma,{titulo:u.name+' · '+f.arma.nome+' (Fúria Sanguinária)'})}
/* ======================================================= ações que faltavam (etapa 3)
   Armas arremessadas, duas armas, ataque desarmado, cobertura, disputas (agarrar, empurrar, derrubar,
   escapar), ajudar, preparar e usar um objeto. Tudo passa por atacar, salvaguarda, dano e poeEf. */
var CHAO=[],ARR=new Map();   /* CHAO: armas arremessadas no chão {x, z, arma, dono} */
var SOLTOS=[];   /* objetos soltos no chão que o mestre põe (Opções → Pôr objeto): {x, z, tipo: 'pedra', nome} — a Catapulta e as Mãos Mágicas usam */
function iniciaQtd(u){u.qtd={};u.carga={};u.fi.armas.forEach(function(a){if(a.consome)u.qtd[a.id]=a.qtd||1;if(a.volta)u.carga[a.id]=true})}
/* recarga (etapa 5): a ação com "Recarga 5–6" volta se o d6 do começo do turno der 5 ou 6 */
async function recarrega(u){var L=u.fi.armas.filter(function(a){return a.volta&&u.carga&&!u.carga[a.id]});
 for(var i=0;i<L.length;i++){var a=L[i],r=R5.d(6),ok=r>=a.volta;if(ok){u.carga[a.id]=true;flutua(u,a.nome.toLowerCase()+'!','#fff0a0')}
  log(u.name+': recarga de '+a.nome+' (d6 = '+r+', precisa de '+a.volta+' ou mais) → '+(ok?'volta.':'ainda não.'))}}
/* mãos (regra de 2014): o escudo e cada criatura agarrada ocupam uma mão. Arma de duas mãos só ataca com as duas
   livres; a versátil usa o dado de uma mão quando a outra está ocupada; arma de uma mão precisa de uma livre; ataque
   desarmado não precisa de mão. As criaturas (feras) atacam com o corpo e não entram nessa conta. */
function agarradosPor(u){return U.filter(function(o){return !o.morto&&o.ef.agarrado&&o.ef.agarrado.fonte===u})}
function maosLivres(u){return u.criatura?2:2-(u.fi.escudo?1:0)-agarradosPor(u).length-luzNaMao(u).length}   /* tocha, lanterna e vela ocupam uma mão (etapa 5c) */
function maosPede(a){var b=a.base||a;return b.id==='desarmado'||b.desarmado||b.fera==='mordida'||b.fera==='cauda'||b.id==='espinhosArm'||b.id==='raio-solar'?0:b.duasMaos?2:1}   /* as garras da Fera pedem uma mão vazia; mordida, cauda e espinhos da armadura, não */
function maosOk(u,a){return u.criatura||maosLivres(u)>=maosPede(a)}
function ocupaMao(u){var L=[];if(u.fi.escudo)L.push('o escudo');agarradosPor(u).forEach(function(o){L.push(o.name)});return L}
function motivoMaos(u,a){var L=ocupaMao(u);return 'Precisa '+(maosPede(a)>1?'das duas mãos livres':'de uma mão livre')+': '+(L.length?'segurando '+L.join(' e '):'mãos ocupadas')+'.'}
/* versátil com a outra mão ocupada: o mesmo ataque, com o dado de uma mão */
function porMaos(u,a){var b=a.base||a;if(!b.versatil||u.criatura||maosLivres(u)>=2||a.dano===b.danoUma)return a;if(!a._uma)a._uma=Object.assign({},a,{dano:b.danoUma,umaMao:1});return a._uma}
function temArma(u,a){var b=a.base||a;if(u.largadas&&u.largadas[b.id])return false;if(!maosOk(u,a))return false;if(u.gruda)return false;if(b.volta&&!(u.carga||{})[b.id])return false;if(u.ataquesRest>0&&u.multiRest&&u.multiRest.indexOf(b.id)<0)return false;if(soGarras(u)&&b.fera!=='garras')return false;return !b.consome||((u.qtd||{})[b.id]||0)>0}
/* a arma corpo a corpo arremessada vira ataque à distância, com o mesmo modificador */
function arremessada(a){if(!a||!a.arremesso)return null;var v=ARR.get(a);if(!v){v=Object.assign({},a,{distancia:a.arremesso,arremessada:1,tiro:'flecha',base:a});ARR.set(a,v)}return v}
/* como u acerta o daqui, sem andar: corpo a corpo, à distância ou arremessando (null se não dá) */
function ataqueAgora(u,o,a){a=a.base||a;if(alcanca(u,o,a))return a;var ar=!a.distancia&&arremessada(a);return ar&&alcanca(u,o,ar)?ar:null}
function soltaArremesso(u,alvo,arma){if(!(arma.arremessada||(arma.distancia&&arma.consome)))return;var b=arma.base||arma;perdeSagrada(u,b);if(b.sombria){(u.largadas=u.largadas||{})[b.id]=1;if(u.ef.laminaSombria)u.ef.laminaSombria.turno=u.turnoNum;log('A lâmina sombria deixa a mão de '+u.name+' e se desfaz no fim do turno. Uma ação bônus, depois, a faz voltar.');return}if(b.surto){(u.largadas=u.largadas||{})[b.id]=1;log('A arma deixa a mão de '+u.name+' e reaparece nela no fim do turno (Surto Selvagem).');return}u.qtd[b.id]=Math.max(0,(u.qtd[b.id]||0)-1);CHAO.push({x:alvo.x,z:alvo.z,arma:b,dono:u})}
function chaoPerto(u){return CHAO.filter(function(c){return !c.servo&&c.dono===u&&Math.max(Math.abs(c.x-u.x),Math.abs(c.z-u.z))<=1&&Math.abs(H(c.x,c.z)-altura(u))*R5.PE_NIVEL<=5})}
function chaoTxt(x,z){var L=CHAO.filter(function(c){return c.x===x&&c.z===z});return L.length?' · no chão: '+L.map(function(c){return c.arma.nome.toLowerCase()+' de '+c.dono.name}).join(', '):''}
function pega(u,c){CHAO.splice(CHAO.indexOf(c),1);if(c.largada&&u.largadas)delete u.largadas[c.arma.id];else u.qtd[c.arma.id]=(u.qtd[c.arma.id]||0)+1;log('<b>'+u.name+'</b> pega '+c.arma.nome.toLowerCase()+' do chão.')}
/* ataque desarmado: 1 + Força de dano contundente, com proficiência (o do monge vem da ficha) */
function desarmadoDe(u){if(u.ef&&(u.ef.presas||u.ef.bracos)&&u.fi.monge){var b0=desarmadoBase(u),m=u.fi.monge,a=Object.assign({},b0,{alcance:u.ef.presas?15:10,tipo:u.ef.presas?'fogo':'energia'});   /* Presas: "Your reach with your unarmed strikes increases by 10 feet" (4,5 m ao todo); braços astrais: "5 feet greater than normal" (3 m) */
 if(u.ef.bracos&&m.sab>m.des){a.ataque=m.prof+m.sab;a.dano=m.dado+(m.sab?R5.sinal(m.sab):'');a.nome='Braços Astrais'}return a}return desarmadoBase(u)}
function desarmadoBase(u){if(u.fi.desarmado)return u.fi.desarmado;var m=R5.mod(u.fi.atr.for);return u._desarm||(u._desarm={id:'desarmado',nome:'Ataque desarmado',alcance:5,ataque:u.fi.prof+m,dano:tal(u,'brigao')?'1d4'+(m?R5.sinal(m):''):String(Math.max(0,1+m)),tipo:'contundente',anim:'corpo'})}
/* duas armas: depois de atacar com arma leve corpo a corpo na ação de Atacar, a ação bônus ataca com outra arma leve */
function outraMao(u){var a0=u.atacouLeve;if(!a0||!u.bonus||maosLivres(u)<2||!podeAgir(u))return [];
 return u.fi.armas.filter(function(a){return a.leve&&temArma(u,a)&&(a!==a0||(a.qtd||1)>=2)})}
/* cobertura: meia (+2 na CA e na salvaguarda de Destreza) se tapa metade do corpo, três quartos (+5); criatura no caminho dá meia */
function entre(ax,az,ay,o,t,ty){var bx=t.x+.5,bz=t.z+.5,cx=o.x+.5,cz=o.z+.5,dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz;if(L2<1e-6)return false;var q=((cx-ax)*dx+(cz-az)*dz)/L2;if(q<=.08||q>=.92)return false;
 if(Math.hypot(cx-(ax+dx*q),cz-(az+dz*q))>.42)return false;var y=ay+(ty-ay)*q,y0=H(o.x,o.z)*LV,y1=y0+o.alt*(o.ef.caido||o.hp<=0?.35:1);return y>y0&&y<y1}
function cobertura(ox,oz,oalt,alvo,excl,time){var f=visaoP(ox,oz,oalt,alvo.x,alvo.z,alvo.alt,false),c=B5.cobertura(f,false);if(c.b)return c;
 var ay=H(ox,oz)*LV+oalt*.9,ty=H(alvo.x,alvo.z)*LV+alvo.alt*.5,quem=U.filter(function(o){return o!==alvo&&excl.indexOf(o)<0&&!o.morto&&!(time&&ocultoDe(o,time))&&entre(ox+.5,oz+.5,ay,o,alvo,ty)})[0];
 return quem?Object.assign(B5.cobertura(f,true),{por:quem}):c}
function coberturaAtaque(u,alvo,arma){if((arma&&arma.semCob)||u.fi.ignoraCob)return {b:0,n:''};var c=cobertura(u.x,u.z,u.alt,alvo,[u],u.team);if(c.b===2&&u.fi.focoArcano&&arma&&arma.magia)return {b:0,n:''};return c.b===99?{b:5,n:'três quartos'}:c}
/* testes de perícia e disputas (quem age precisa passar do outro; o outro escolhe a melhor perícia) */
var ATR_PER={atletismo:'for',acrobacia:'des',medicina:'sab',percepcao:'sab',furtividade:'des',arcanismo:'int',investigacao:'int'},PER_N={atletismo:'Atletismo',acrobacia:'Acrobacia',medicina:'Medicina',percepcao:'Percepção',furtividade:'Furtividade',arcanismo:'Arcanismo',investigacao:'Investigação'};
function perDe(u,k){var er=u.ef.eras;return bonusPer(u.fi,k,ATR_PER[k])+(er&&er.per===k&&(u.fi.pericias||[]).indexOf(k)<0?u.fi.prof:0)+(k==='furtividade'?passosBonus(u):0)}
/* Passos sem Pegadas: +10 em Furtividade para quem conjurou e os aliados a até 9 m dele (a aura anda com ele); duas auras não somam */
function passosBonus(o){return U.some(function(c){return !c.morto&&c.hp>0&&c.ef.passosSP&&c.team===o.team&&(c===o||R5.distPes3(c,o,altura(c),altura(o))<=30)})?10:0}
function distD20(v){var p=[];for(var k=1;k<=20;k++)p[k]=v>0?(2*k-1)/400:v<0?(41-2*k)/400:1/20;return p}
function chanceDisputa(a,va,b,vb){var pa=distD20(va),pb=distD20(vb),s=0;for(var i=1;i<=20;i++)for(var j=1;j<=20;j++)if(i+a>j+b)s+=pa[i]*pb[j];return s}
/* a melhor perícia para o teste: o bônus, e a vantagem ou desvantagem no atributo dela (que no d20 valem perto de 3,3) */
function melhorPer(u,L){function q(k){return perDe(u,k)+maisRuna(u,ATR_TESTE[k])+3.3*vantTeste(u,ATR_TESTE[k],{per:k})}return L.slice().sort(function(x,y){return q(y)-q(x)})[0]}
function prevDisputa(u,t,pa,pbs){var pb=melhorPer(t,pbs),bu=perDe(u,pa)+maisRuna(u,ATR_TESTE[pa]),bt=perDe(t,pb)+maisRuna(t,ATR_TESTE[pb]);return Math.round(chanceDisputa(bu,vantTeste(u,ATR_TESTE[pa],{per:pa}),bt,vantTeste(t,ATR_TESTE[pb],{per:pb}))*100)+'% de vencer ('+PER_N[pa]+' '+R5.sinal(bu)+' contra '+PER_N[pb]+' '+R5.sinal(bt)+')'}
async function disputa(a,pa,b,pbs,titulo,mais){
 var pb=melhorPer(b,pbs),ra=rolaTeste(a,ATR_TESTE[pa],{per:pa}),rb=rolaTeste(b,ATR_TESTE[pb],{per:pb}),ba=perDe(a,pa)+(mais||0),bb=perDe(b,pb),ta=ra.v+ba,tb=rb.v+bb,ok=B5.disputa(ta,tb),rpD;
 if(!ok&&(rpD=await reforcoTeste(a,pa,tb-ta+1))){ta+=rpD;ok=true}else if(ok&&(rpD=await reforcoTeste(b,pb,ta-tb))){tb+=rpD;ok=B5.disputa(ta,tb)}
 await mostra({titulo:titulo,linhas:[{rot:a.name,chips:chipsD20(ra),resto:PER_N[pa]+' '+R5.sinal(ba)+' = '+ta,fim:ok?'venceu':'perdeu',cls:ok?'ok':'no'},{rot:b.name,chips:chipsD20(rb),resto:PER_N[pb]+' '+R5.sinal(bb)+' = '+tb,fim:ok?'perdeu':'venceu',cls:ok?'no':'ok'}]});
 log(titulo+': '+a.name+', '+PER_N[pa]+' '+txtTeste(a,ra,pa,ba)+'; '+b.name+', '+PER_N[pb]+' '+txtTeste(b,rb,pb,bb)+' → '+(ok?a.name+' vence':ta===tb?'empate, fica como estava':b.name+' vence')+'.');return ok}
/* agarrar e empurrar: ataques especiais que substituem um ataque; alvo a 1,5 m e até um tamanho maior */
/* tamanho de agora (0 Miúdo a 5 Imenso): Aumentar e Reduzir mudam um degrau; o Poder do Gigante deixa Grande quem é menor */
function tamN(u){var n=B5.tamN(u.fi);if(u.ef.aumentado)n+=u.ef.aumentado.k==='aum'?1:-1;if(u.ef.gigante)n=Math.max(n,B5.TAM.G);return Math.max(0,Math.min(5,n))}
function arrastando(u){return (U||[]).filter(function(o){return !o.morto&&o.ef.agarrado&&o.ef.agarrado.fonte===u})}
function arrastaLento(u){return arrastando(u).some(function(o){return tamN(o)>tamN(u)-2})}
function podeManobra(u,t){return !!t&&t!==u&&t.team!==u.team&&!t.morto&&!ocultoDe(t,u.team)&&!enfeiticadoPor(u,t)&&R5.adjacente(u,t,altura(u),altura(t))&&tamN(t)<=tamN(u)+1}
async function agarrar(u,t,mais){contaAtaque(u,t);fimInvis(u,'agarra alguém (um ataque corpo a corpo especial)');if(escondido(u))revela(u,'<b>'+u.name+'</b> sai do esconderijo para agarrar.');olhar(u,t);olhar(t,u);await golpe(u);
 if(await disputa(u,'atletismo',t,['atletismo','acrobacia'],u.name+' tenta agarrar '+t.name,mais)){poeEf(t,'agarrado',{fonte:u},true);log('<b>'+u.name+'</b> agarra <b>'+t.name+'</b>'+(arrastaLento(u)?': para arrastar, o deslocamento cai pela metade.':'.'));if(u.fi.espinhosB&&!mais){   /* "when you use the Attack action to grapple a creature, the target takes 3 piercing damage": sem precisar de Fúria */
  log('Os espinhos da armadura ferem '+t.name+': 3 de perfuração.');fx('golpe',peito(t));await dano(t,3,'perfurante',u)}}
 else flutua(t,'escapou','#d8d4ee')}
async function escapar(u){var f=u.ef.agarrado&&u.ef.agarrado.fonte;if(!f)return;
 /* agarrão de criatura com CD de fuga: Atletismo ou Acrobacia (o melhor) contra a CD */
 var cdF=u.ef.agarrado.cd;if(cdF){var pk=melhorPer(u,['atletismo','acrobacia']),bF=perDe(u,pk),rF=rolaTeste(u,ATR_TESTE[pk],{per:pk}),tF=rF.v+bF,rpF=await reforcoTeste(u,pk,cdF-tF);tF+=rpF;var okF=tF>=cdF;
  await mostra({titulo:u.name+' tenta escapar de '+f.name,linhas:[{rot:pk==='acrobacia'?'Acrobacia':'Atletismo',chips:chipsD20(rF),resto:R5.sinal(bF)+' = '+tF+' contra CD '+cdF,fim:okF?'escapou':'preso',cls:okF?'ok':'no'}]});
  log('<b>'+u.name+'</b> tenta escapar de '+f.name+': '+PER_N[pk]+' '+txtTeste(u,rF,pk,bF)+' contra CD '+cdF+' → '+(okF?'escapa':'continua preso')+'.');if(okF){flutua(u,'livre!','#c9e07a');tiraEf(u,'agarrado','<b>'+u.name+'</b> escapa de '+f.name+'.')}return}
 if(await disputa(u,melhorPer(u,['atletismo','acrobacia']),f,['atletismo'],u.name+' tenta escapar de '+f.name)){flutua(u,'livre!','#c9e07a');tiraEf(u,'agarrado','<b>'+u.name+'</b> escapa de '+f.name+'.')}}
/* chance de escapar, a mesma conta de escapar(): contra a CD de fuga da criatura, ou na disputa com o Atletismo de quem agarrou */
function prevEscapar(u){var e=u.ef.agarrado,pk=melhorPer(u,['atletismo','acrobacia']);if(!e.cd)return prevDisputa(u,e.fonte,pk,['atletismo']);
 var be=perDe(u,pk)+maisRuna(u,ATR_TESTE[pk]);return chanceTeste(be,e.cd,vantTeste(u,ATR_TESTE[pk],{per:pk}))+'% de escapar ('+PER_N[pk]+' '+R5.sinal(be)+' contra CD '+e.cd+')'}
function soltaAgarrado(u,o){tiraEf(o,'agarrado','<b>'+u.name+'</b> solta '+o.name+'.')}
/* para onde o empurrão leva: a casa atrás do alvo, na direção de quem empurra; parede, quina, alguém atrás ou a beira do mapa impedem */
function destinoEmpurrao(u,t){var dx=Math.sign(t.x-u.x),dz=Math.sign(t.z-u.z),x=t.x+dx,z=t.z+dz,ht=altura(t);
 if(x<0||z<0||x>=V.COLS||z>=V.ROWS)return {erro:'é a beira do mapa'};
 var q=info(x,z);if(q.obstaculo)return {erro:'tem um obstáculo atrás'};
 if(dx&&dz){var s1=info(t.x+dx,t.z),s2=info(t.x,t.z+dz),top=Math.max(ht,q.h)+1;if(s1.obstaculo||s2.obstaculo||s1.h>top||s2.h>top)return {erro:'tem uma quina no caminho'}}
 if(q.h>ht+1+1e-6)return {erro:'tem uma parede atrás'};
 var o=occVisto(x,z,u.team);if(o&&o!==t)return {erro:o.name+' está atrás'};
 var dh=ht-q.h;return {x:x,z:z,altura:dh,leve:quedaLeve(t,dh),queda:!noAr(t)&&dh>3+1e-6?Math.floor(dh*R5.PE_NIVEL/10+1e-6):0,agua:!!q.agua,fogo:!!FOGO[chave(x,z)]}}
function textoDestino(d){if(d.erro)return 'não sai do lugar: '+d.erro;
 return d.queda?'cai '+R5.m(d.altura*R5.PE_NIVEL)+(d.leve?' (sem dano: Graça do Gato)':' ('+d.queda+'d6 e fica caído)'):d.agua?'vai para a água':d.fogo?'vai para o fogo (1d10)':d.altura>3+1e-6?'cai '+R5.m(d.altura*R5.PE_NIVEL)+' (menos de 3 m: sem dano)':'vai 1,5 m para trás'}
async function empurrar(u,t,derruba){contaAtaque(u,t);fimInvis(u,(derruba?'derruba':'empurra')+' alguém (um ataque corpo a corpo especial)');if(escondido(u))revela(u,'<b>'+u.name+'</b> sai do esconderijo para empurrar.');olhar(u,t);olhar(t,u);await golpe(u);
 if(!await disputa(u,'atletismo',t,['atletismo','acrobacia'],u.name+(derruba?' tenta derrubar ':' tenta empurrar ')+t.name)){flutua(t,'resistiu','#d8d4ee');return}
 if(derruba){poeEf(t,'caido',{});return}
 var d=destinoEmpurrao(u,t);if(d.erro){log(t.name+' não sai do lugar: '+d.erro+'.');return}
 var oc=occ(d.x,d.z);if(oc&&oc!==t){revela(oc,'<b>'+t.name+'</b> é empurrad'+oa(t)+' contra <b>'+oc.name+'</b>, que estava escondid'+oa(oc)+' ali, e não sai do lugar.',u);return}
 await moveForcado(t,d.x,d.z,'<b>'+u.name+'</b> empurra <b>'+t.name+'</b> 1,5 m'+(d.agua?', para dentro da água':d.fogo?', para dentro do fogo':d.altura>3+1e-6?', para fora da beirada':'')+'.')}
/* movimento forçado (empurrão): não provoca ataque de oportunidade; fogo, queda e ação preparada valem */
async function moveForcado(t,x,z,msg){if(t.ef.agarradora){await agarradoraFere(t);if(t.morto||t.hp<=0)return}var aurF=auraAntes(t),h0=altura(t),pre=preparadosAntes(t),d0=R5.dist(t.x,t.z,x,z),deF={x:t.x,z:t.z};
 await passo(t,x,z,null,true);t.walking=false;if(msg)log(msg);
 var dh=h0-altura(t),q=!noAr(t)&&dh>3+1e-6?Math.floor(dh*R5.PE_NIVEL/10+1e-6):0;
 if(FOGO[chave(x,z)]&&!noAr(t))await queimaNoFogo(t,'é empurrad'+oa(t)+' para cima');
 var fqF=fogueiraEm(x,z);if(fqF)await queimaFogueira(t,fqF,'é empurrad'+oa(t)+' para dentro da');
 if(!t.morto&&zonaDanoEm(x,z).length)await tocaZona(t,'é empurrad'+oa(t)+' para dentro da');
 var esF=espinhosEm(x,z);if(esF&&!t.morto&&!noAr(t))await danoEspinhos(t,esF,Math.max(1,d0),'é empurrad'+oa(t)+' sobre');
 if(!t.morto)await espiritoCura(t,'entra');
 await entraNasAreas(t,'é empurrad'+oa(t)+' para',deF);await guardioesVarre(t,aurF);
 var arF=armadilhaEm(x,z);if(arF&&!t.morto)await disparaArmadilha(t,arF,'é empurrad'+oa(t)+' para a');
 if(q&&!t.morto)await caiDeAltura(t,dh,q);
 checaVisao();checaAgarres(t);cacheCam={k:'',c:null};
 if(!t.morto&&t.hp>0)await disparaPreparados(t,pre);
 painel(t);orderBar()}
/* queda: 1d6 a cada 3 m; quem se machuca na queda fica caído (devolve true se caiu) */
function quedaLeve(u,dh){var a=u.ef.aprimorado;return !!a&&a.atr==='des'&&podeAgir(u)&&dh*R5.PE_NIVEL<=20+1e-6}   /* Graça do Gato (Aprimorar Habilidade): sem dano, e por isso de pé, em quedas de até 6 m de quem não está incapacitado */
async function caiDeAltura(u,dh,q){
 if(quedaLeve(u,dh)){flutua(u,'pousa leve','#ffd08a');log('<b>'+u.name+'</b> cai de '+R5.m(dh*R5.PE_NIVEL)+' e pousa sem dano, de pé (Graça do Gato).');return false}   /* antes da reação: não há dano para a Queda Suave evitar */
 var cQ={quem:u,dh:dh,q:q,anula:false};await reage('cai',cQ);if(cQ.anula||u.morto)return false;
 var rq=R5.rolar(q+'d6'),antes=u.hp+(u.pvt||0);
 await mostra({titulo:u.name+' cai de '+R5.m(dh*R5.PE_NIVEL),linhas:[{rot:'Queda',chips:rq.faces.map(function(fc){return {v:fc.v,f:6}}),resto:' = '+rq.total+' contundente',fim:rq.total,cls:'dn'}]});
 log('<b>'+u.name+'</b> cai de '+R5.m(dh*R5.PE_NIVEL)+': '+rq.texto+' = '+rq.total+' de dano.');
 var qd=Math.max(0,rq.total-(cQ.reduz||0));if(qd)await dano(u,qd,'contundente',null);else log('<b>'+u.name+'</b> não sofre dano.');
 if(!u.morto&&u.hp>0&&u.hp+(u.pvt||0)<antes&&!u.ef.caido){poeEf(u,'caido',{});return true}return !!u.ef.caido&&u.hp+(u.pvt||0)<antes}
/* Ajudar (ação): distrai um inimigo a 1,5 m (o 1º ataque de um aliado contra ele tem vantagem) ou ajuda um aliado a 1,5 m (vantagem no próximo teste) */
function alvosAjuda(u){return U.filter(function(o){return o!==u&&!o.morto&&o.hp>0&&!ocultoDe(o,u.team)&&R5.adjacente(u,o,altura(u),altura(o))&&(o.team!==u.team?!o.ef.distraido:!o.ef.ajudado)})}
function ajudar(u,t,bonus){if(!bonus)u.acao=false;olhar(u,t);
 if(t.team!==u.team){if(escondido(u))revela(u,'<b>'+u.name+'</b> sai do esconderijo para distrair '+t.name+'.');poeEf(t,'distraido',{fonte:u,dur:{n:1,u:u}},true);flutua(t,'distraíd'+oa(t),'#ffd08a');log('<b>'+u.name+'</b> distrai <b>'+t.name+'</b>: o primeiro ataque de um aliado contra '+(fem(t)?'ela':'ele')+', até o próximo turno de '+u.name+', tem vantagem.')}
 else{poeEf(t,'ajudado',{fonte:u,dur:{n:1,u:u}},true);flutua(t,'ajudad'+oa(t),'#9fe0ff');log('<b>'+u.name+'</b> ajuda <b>'+t.name+'</b>: o próximo teste de atributo, até o próximo turno de '+u.name+', tem vantagem.')}
 painel(t);menu()}
/* Preparar (ação): um ataque (um só, mesmo com Ataque Extra) ou uma magia de 1 ação guardados para a reação;
   dispara quando um inimigo chega ao alcance (ou aparece no alcance da arma ou da magia). A magia é conjurada
   agora: gasta o espaço e segura a concentração até soltar. Acaba no começo do próximo turno. */
function preparadoValido(r,o){var e=r.ef.preparado;if(!e||r===o||r.morto||!podeAgir(r)||!r.reacao||r.ef.semReacao||r.ef.chicote||o.team===r.team||o.morto||o.hp<=0||ocultoDe(o,r.team)||!ve(r,o)||enfeiticadoPor(r,o))return false;
 if(e.tipo==='arma')return !!ataqueAgora(r,o,e.arma);
 var mg=mgDe(r,e.id);return R5.distPes3(r,o,altura(r),altura(o))<=(mg.alvo==='direcao'?mg.area.tam:Math.max(5,mg.alcance))&&linhaDeVisao(r,o)&&(!mg.soHumanoide||o.fi.humanoide)}
function preparadosAntes(o){return U.filter(function(r){return r.ef.preparado&&preparadoValido(r,o)})}
async function disparaPreparados(o,antes,de){if(o.morto||o.hp<=0)return;await reage('move',{quem:o,fase:'chega',antes:antes||[],de:de})}
function paginaPreparar(u){var L=[];
 [].concat(u.fi.armas,u.fi.armas.indexOf(desarmadoDe(u))<0?[desarmadoDe(u)]:[]).forEach(function(a){var ok=temArma(u,a);L.push(item(a.nome,R5.sinal(a.ataque)+' · '+a.dano,ok,function(){prepara(u,{tipo:'arma',arma:a})},ok?'Na reação, um ataque com '+a.nome+' (só um, mesmo com Ataque Extra) quando um inimigo chegar ao alcance'+(a.distancia||a.arremesso?' ou aparecer no alcance da arma':'')+'.':'Não tem mais: pegue de volta do chão.',{sec:'Atacar quando um inimigo chegar ao alcance',custo:'r',arma:a}))});
 (u.fi.magias||[]).forEach(function(id){var mg=mgDe(u,id);if(mg.tempo!=='acao'||!(mg.alvo==='inimigo'||areaPreparada(mg)))return;var me=motivoConjura(u,mg)||(mg.circ>0&&!circulosPossiveis(u,id).length?'Sem espaços de '+mg.circ+'º círculo'+(u.fi.pacto?'':' ou maior')+'.':'');
  L.push(item(mg.nome,mg.alcance>5?R5.m(mg.alcance):'toque',!me,function(){if(perguntaCirculo(u,id,function(){prepara(u,{tipo:'magia',id:id})}))return;prepara(u,{tipo:'magia',id:id})},me||'Conjura agora e segura a magia (concentração'+(mg.circ?'; o espaço já é gasto':'')+'), e solta na reação quando um inimigo chegar ao alcance'+(areaPreparada(mg)?', escolhendo no mapa onde fica a área':'')+'. Se não soltar até o próximo turno, a magia se perde.',{sec:'Conjurar quando um inimigo chegar ao alcance',custo:'r',magia:id}))});
 L.push(item('◂ Voltar','',true,function(){volta()},'',{pe:true,ic:'voltar'}));
 return {titulo:'Preparar',L:L,ajuda:''}}
function prepara(u,e){u.acao=false;if(e.tipo==='magia'){var mg=mgDe(u,e.id);e.circ=espacoDe(u,e.id);gastaEspaco(u,mg);iniciaConc(u,e.id,'preparada',[u]);if(u.circEsc&&u.circEsc.id===e.id)u.circEsc=null}
 poeEf(u,'preparado',Object.assign({},e,{dur:{n:1,u:u}}),true);flutua(u,'preparad'+oa(u),'#9fe0ff');
 log('<b>'+u.name+'</b> prepara '+(e.tipo==='arma'?'um ataque com '+e.arma.nome:MG[e.id].nome)+': reage quando um inimigo chegar ao alcance.');menu()}
/* Usar um Objeto: poção (beber ou dar a um aliado a 1,5 m), kit de curandeiro, frasco de óleo; e primeiros socorros (Medicina CD 10) */
function adjAliados(u,f){return U.filter(function(o){return o.team===u.team&&!o.morto&&(o===u||R5.adjacente(u,o,altura(u),altura(o)))&&f(o)})}
function alvosPocao(u){return adjAliados(u,function(o){return o.hp<o.hpMax})}
function caidosPerto(u){return adjAliados(u,function(o){return o!==u&&o.hp<=0&&!o.estavel})}
function usaPocao(u,bonus){var L=alvosPocao(u),gasta=function(){if(bonus)u.bonus=false;else gastaAcao(u)};
 if(L.length===1&&L[0]===u){gasta();acao(function(){return pocao(u,u)});return}
 entraModo({tipo:'alvo',nome:bonus?'Poção (Mãos Rápidas)':'Poção de Cura',alvos:L,msg:'Beba ou dê a um aliado a 1,5 m.',prevDe:function(t){return t===u?'bebe: cura 2d4+2':'dá a poção a '+t.name+': cura 2d4+2'+(t.hp<=0?' e '+(fem(t)?'ela':'ele')+' volta a si':'')},faz:function(t){gasta();acao(function(){return pocao(u,t)})}})}
function estabiliza(o,msg){o.estavel=true;fx('cura',peito(o));flutua(o,'estável','#8af0a0');log(msg);painel(o);orderBar()}
function usaKit(u,t){u.rec.kit--;estabiliza(t,'<b>'+u.name+'</b> usa o kit de curandeiro: <b>'+t.name+'</b> fica estável.')}
async function socorros(u,t){var r=rolaTeste(u,'sab'),b=perDe(u,'medicina'),tot=r.v+b,ok=tot>=10;olhar(u,t);await gesto(u);
 await mostra({titulo:u.name+' socorre '+t.name,linhas:[{rot:'Medicina',chips:chipsD20(r),resto:R5.sinal(b)+' = '+tot+' contra CD 10',fim:ok?'estável':'não deu',cls:ok?'ok':'no'}]});
 if(ok)estabiliza(t,'<b>'+u.name+'</b> estabiliza <b>'+t.name+'</b> (Medicina '+txtTeste(u,r,'medicina',b)+' contra CD 10).');else log('<b>'+u.name+'</b> tenta estabilizar '+t.name+', sem conseguir (Medicina '+txtTeste(u,r,'medicina',b)+' contra CD 10).')}
function oleoArma(u){return {id:'oleo',nome:'Frasco de óleo',distancia:[20,20],ataque:R5.mod(u.fi.atr.des),dano:'0',tipo:'fogo',semDano:1,tiro:'flecha'}}
function alvosOleo(u){var a=oleoArma(u);return U.filter(function(o){return o.team!==u.team&&!o.morto&&!o.ef.oleo&&alcanca(u,o,a)})}
async function jogaOleo(u,t){u.rec.oleo--;await atacar(u,t,oleoArma(u),{titulo:u.name+' · frasco de óleo',aoAcertar:function(){poeEf(t,'oleo',{dur:{n:10,u:t}},true);flutua(t,'óleo','#e8d890');log(t.name+' fica cobert'+oa(t)+' de óleo: o próximo dano de fogo, em até 1 minuto, soma mais 5.')}})}

/* ======================================================= estado do turno */
var ORDEM=[],turnoI=-1,rodada=0,ativo=null,prep=null,sel=null,busy=false,modo=null,caminho=null,agendados=0;
/* ======================================================= reações (etapa 4)
   Oito momentos do motor chamam reage(momento, contexto). Cada reação de REACOES diz em que momento age (mom),
   quem a tem (tem), quando pode (pode), quando muda alguma coisa (vale), o que dizer na pergunta (diz, prev) e o que
   faz (usa, que altera o contexto: CA, metade do dano, desvantagem, magia anulada...). Cada personagem tem um ajuste
   por reação: Perguntar (padrão dos heróis), Sempre (padrão dos monstros) ou Nunca. Perguntar só pergunta quando a
   reação muda o resultado (o Escudo Arcano só aparece se o ataque passaria a errar). */
var MOMENTOS={comeca:'Quando alguém começa o turno',rola:'Antes de uma salvaguarda',falhou:'Ao falhar numa salvaguarda',acertou:'Quando um aliado acerta',antes:'Antes da jogada de ataque',jogada:'Depois da jogada, antes do resultado',atingido:'Ao ser atingido',dano:'Ao sofrer dano',erra:'Quando um inimigo erra',conjura:'Quando alguém conjura',move:'Quando alguém se move',cai:'Ao cair',sofre:'Antes de sofrer o dano',fimTurno:'Quando alguém termina o turno'};
var AJUSTES=['perguntar','sempre','nunca'],NOME_AJ={perguntar:'Perguntar',sempre:'Sempre',nunca:'Nunca'};
var AJ_REA={};try{AJ_REA=JSON.parse(localStorage.getItem('vila.reacoes')||'{}')||{}}catch(x){}
function ajusteDe(u,k){var a=AJ_REA[u.name]&&AJ_REA[u.name][k];return AJUSTES.indexOf(a)>=0?a:(u.team==='a'?'perguntar':'sempre')}
function mudaAjuste(u,k,a){if(AJUSTES.indexOf(a)<0)return;(AJ_REA[u.name]=AJ_REA[u.name]||{})[k]=a;try{localStorage.setItem('vila.reacoes',JSON.stringify(AJ_REA))}catch(x){}}
var reaTeste=null;   /* testes: 'sempre' responde Usar a toda pergunta (__G.rapido liga); null deixa a pergunta na tela */
function reacaoLivre(r){return !r.morto&&r.hp>0&&r.reacao&&!r.ef.semReacao&&!(r.ef.expulso&&!r.ef.expulso.reage)&&!r.ef.chicote&&!r.ef.lentidao&&podeAgir(r)&&!dentro(r)}
function temMagia(u,id){return (u.fi.magias||[]).indexOf(id)>=0}
function espacoDe(u,id){var mg=mgDe(u,id);if(!mg.circ)return 0;if(mg.gasta)return mg.gasta;if(u.circEsc&&u.circEsc.id===id)return u.circEsc.c;var cs=circulosPossiveis(u,id);return cs.length?cs[0]:mg.circ}
function temEspaco(u,id){var c=espacoDe(u,id);return ehDaRaca(u,id)&&u.rec['raca_'+id]>0||!!gratisDe(u,id)||!c||u.slots[c]>0}
function noGolpe(R){return R.mom==='golpe'||!!R.livre}
function momsDe(R){return [].concat(R.mom)}   /* Deflexão Arcana e Restaurar o Equilíbrio valem em ataques e em salvaguardas */
function reacoesDe(u){return Object.keys(REACOES).filter(function(k){return REACOES[k].tem(u)&&!(REACOES[k].magia&&motivoConjura(u,MG[REACOES[k].magia]))})}
function textoReacao(u,k){var R=REACOES[k];return typeof R.txt==='function'?R.txt(u):R.txt}
var REACOES={
 /* não são reações: ajustes Perguntar / Sempre / Nunca do que se decide no acerto (aparecem na ficha) */
 destruicao:{nome:'Destruição Divina',mom:'golpe',tem:function(u){return !!u.fi.smite},txt:'Gastar um espaço de magia num acerto corpo a corpo: +2d8 radiante (+1d8 por círculo acima do 1º). Sempre usa o menor círculo.'},
 repulsiva:{nome:'Explosão Repulsiva',mom:'golpe',tem:function(u){return temInv(u,'explosao-repulsiva')},txt:'A Rajada Mística que acerta empurra o alvo até 3 m.'},
 garraHadar:{nome:'Garra de Hadar',mom:'golpe',tem:function(u){return temInv(u,'garra-hadar')},txt:'Uma vez por turno seu, a Rajada Mística que acerta puxa o alvo 3 m.'},
 predileto:{nome:'Inimigo Predileto',mom:'golpe',tem:function(u){return !!u.fi.predileto},txt:function(u){return 'Ao acertar, marcar o alvo: +'+u.fi.predileto+' no primeiro acerto de cada turno seu (concentração).'}},
 oportunidade:{nome:'Ataque de oportunidade',mom:'move',tem:function(u){return true},
  txt:'Um ataque corpo a corpo quando um inimigo que você vê sai do seu alcance.',
  arma:function(r,c){return ameaca(r,c.quem,altura(c.quem),c.quem.alt)},
  pode:function(r,c){var o=c.quem;return c.fase==='sai'&&!(r.semOAde===o&&r.semOAturno===o.turnoNum&&o===ativo)&&!(o.ef.manobrado&&o.ef.manobrado.alvo===r)&&o.team!==r.team&&!o.morto&&o.hp>0&&!o.ef.desengajou&&!o.ef.balsamoPaz&&!o.ef.zefiro&&!o.ef.voo_teleporte&&!(temTraco(o,'rasante')&&o.ef.voo)&&!ocultoDe(o,r.team)&&ve(r,o)&&!enfeiticadoPor(r,o)&&!!this.arma(r,c)&&!ameaca(r,c.para,H(c.para.x,c.para.z),o.alt)},
  diz:function(r,c){return '<b>'+c.quem.name+'</b> vai sair do alcance de '+r.name+'.'},
  prev:function(r,c){var a=this.arma(r,c);return 'Ataque com '+a.nome+': '+chanceTxt(r,c.quem,a,{neg:contraOport(c.quem)})+'.'},
  usa:async function(r,c){var o=c.quem,a=this.arma(r,c);log('<b>'+r.name+'</b> faz um ataque de oportunidade em '+o.name+'.');await atacar(r,o,a,{titulo:r.name+' · ataque de oportunidade',oportunidade:1})}},
 preparado:{nome:'Ação preparada',mom:'move',tem:function(u){return !!u.ef.preparado},
  txt:'Solta o ataque ou a magia que preparou quando um inimigo chega ao alcance. Se não soltar, continua preparada até o próximo turno.',
  pode:function(r,c){return c.fase==='chega'&&c.antes.indexOf(r)<0&&preparadoValido(r,c.quem)},
  diz:function(r,c){return '<b>'+c.quem.name+'</b> chega ao alcance de '+r.name+'.'},
  prev:function(r,c){var e=r.ef.preparado;if(e.tipo==='arma'){var a=ataqueAgora(r,c.quem,e.arma);return 'Ataque preparado com '+a.nome+': '+chanceTxt(r,c.quem,a)+'.'}
   var mg=mgDe(r,e.id);return areaPreparada(mg)?'Solta '+mg.nome+': depois de Usar, escolha no mapa onde fica a área.':'Solta '+mg.nome+' em '+c.quem.name+'.'},
  usa:async function(r,c){var o=c.quem,e=r.ef.preparado,mg=e.tipo==='magia'?mgDe(r,e.id):null,pt=null;
   /* magia de área: quem preparou escolhe o ponto (ou a direção) agora; se desistir, a reação e a magia continuam guardadas */
   if(mg&&areaPreparada(mg)){pt=reaTeste==='sempre'?[o.x,o.z]:await escolhePontoReacao(r,mg,o);if(!pt){r.reacao=true;orderBar();log('<b>'+r.name+'</b> não solta '+mg.nome+' agora.');return}}
   delete r.ef.preparado;orderBar();flutua(r,'!','#ffd84a');
   log('<b>'+r.name+'</b> reage como tinha preparado: '+(e.tipo==='arma'?'ataca':'solta '+mg.nome)+' quando <b>'+o.name+'</b> chega.');
   if(e.tipo==='arma')await atacar(r,o,ataqueAgora(r,o,e.arma),{titulo:r.name+' · ação preparada'});else if(pt)await conjurar(r,e.id,null,pt,{preparada:true,circ:e.circ});else await conjurar(r,e.id,o,null,{preparada:true,circ:e.circ});painel(r)}},
 aparar:{nome:'Aparar',mom:'atingido',tem:function(u){return !!u.fi.aparar},
  txt:'+2 de CA contra um ataque corpo a corpo que acertaria, se vê o atacante.',
  pode:function(r,c){return c.alvo===r&&!c.misseis&&!c.dist&&!c.oculto&&ve(r,c.atacante)},
  vale:function(r,c){return c.acerto&&!c.crit&&c.tot<c.caTot+2},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+r.name+': '+c.tot+' contra CA '+c.caTot+'.'},
  prev:function(r,c){return 'Com Aparar, a CA vira '+(c.caTot+2)+' e o ataque erra.'},
  usa:function(r,c){c.caTot+=2;c.caMais.push('Aparar +2');c.fimTxt='aparado';flutua(r,'aparou','#9fe0ff');log('<b>'+r.name+'</b> apara o golpe (Aparar: +2 de CA).')}},
 desviar:{nome:'Desviar Projéteis',mom:'atingido',tem:function(u){return !!(u.fi.monge&&u.fi.monge.nivel>=3)},
  txt:'Reduz o dano de um ataque de arma à distância em 1d10 + Destreza + nível; se zerar, pode gastar 1 ki para devolver.',
  pode:function(r,c){return c.alvo===r&&c.dist&&!c.misseis&&!c.arma.magia&&!c.arma.semDano},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta um projétil em '+r.name+'.'},
  prev:function(r,c){return 'Tira 1d10 + '+(r.fi.monge.des+r.fi.monge.nivel)+' do dano.'},
  usa:function(r,c){var v=Math.max(0,R5.d(10)+r.fi.monge.des+r.fi.monge.nivel);c.reduz=(c.reduz||0)+v;c.desvia=r;flutua(r,'desviou','#9fe0ff');log('<b>'+r.name+'</b> desvia o projétil: −'+v+' de dano.')}},
 quedaLenta:{nome:'Queda Lenta',mom:'cai',tem:function(u){return !!(u.fi.monge&&u.fi.monge.nivel>=4)},
  txt:'Reduz o dano de uma queda em 5 × o nível de monge.',
  pode:function(r,c){return c.quem===r},
  diz:function(r,c){return '<b>'+r.name+'</b> cai.'},
  prev:function(r,c){return 'Reduz o dano da queda em '+5*r.fi.monge.nivel+'.'},
  usa:function(r,c){c.reduz=5*r.fi.monge.nivel;flutua(r,'queda lenta','#9fe0ff');log('<b>'+r.name+'</b> usa a Queda Lenta: −'+c.reduz+' no dano da queda.')}},
 esquiva:{nome:'Esquiva Sobrenatural',mom:'atingido',tem:function(u){return !!u.fi.esquivaSobrenatural},
  txt:'Corta pela metade o dano de um ataque que acertou, se vê o atacante.',
  pode:function(r,c){return c.alvo===r&&!c.misseis&&!c.oculto&&!c.arma.semDano&&ve(r,c.atacante)},
  vale:function(r,c){return c.acerto&&!c.metade},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+r.name+(c.crit?' com um crítico':'')+': '+c.tot+' contra CA '+c.caTot+'.'},
  prev:function(r,c){return 'O dano deste ataque cai pela metade.'},
  usa:function(r,c){c.metade=true;flutua(r,'esquiva','#9fe0ff');log('<b>'+r.name+'</b> usa Esquiva Sobrenatural: o dano cai pela metade.')}},
 escudo:{nome:'Escudo Arcano',magia:'escudo',mom:'atingido',tem:function(u){return temMagia(u,'escudo')},
  txt:'Magia de 1º círculo: +5 de CA até o começo do próximo turno, contando o ataque que acertaria; os Mísseis Mágicos não fazem nada.',
  pode:function(r,c){return c.alvo===r&&temEspaco(r,'escudo')&&!r.ef.escudoArcano},
  vale:function(r,c){return c.misseis||(c.acerto&&!c.crit&&c.tot<c.caTot+5)},
  diz:function(r,c){return c.misseis?'<b>'+c.atacante.name+'</b> lança Mísseis Mágicos em '+r.name+'.':'<b>'+c.atacante.name+'</b> acerta '+r.name+': '+c.tot+' contra CA '+c.caTot+'.'},
  prev:function(r,c){var e=espacoDe(r,'escudo'),s=r.slots[e]-1;return (c.misseis?'Os mísseis não causam dano':'A CA vira '+(c.caTot+5)+' e o ataque erra')+'; fica com +5 de CA até o próximo turno. Gasta um espaço de '+e+'º círculo ('+(s?'sobra'+(s>1?'m ':' ')+s:'não sobra nenhum')+').'},
  usa:function(r,c){var e=espacoDe(r,'escudo');r.slots[e]--;if(escondido(r))revela(r,'<b>'+r.name+'</b> conjura e se revela.');
   poeEf(r,'escudoArcano',{fonte:r,dur:{n:1,u:r,quando:'inicio'}},true);if(!c.misseis){c.caTot+=5;c.caMais.push('Escudo Arcano +5');c.fimTxt='bloqueado'}
   fx('reforco',pes(r),{tinta:TINTA.escudo});fx('arcano_hit',peito(r));flutua(r,'Escudo Arcano','#b9d4ff');
   log('<b>'+r.name+'</b> conjura <b>Escudo Arcano (Shield)</b> como reação ('+e+'º círculo): +5 de CA até o próximo turno.')}}
,
 /* etapa 9: Contramágica (3º círculo; reação a magia de inimigo que se vê a até 18 m) */
 contramagica:{nome:'Contramágica',magia:'contramagica',mom:'conjura',tem:function(u){return temMagia(u,'contramagica')},
  txt:'Magia de 3º círculo (reação, 18 m): interrompe a magia que um inimigo que você vê está conjurando. Se o círculo dela for igual ou menor ao do espaço gasto, falha sozinha; se for maior, teste do atributo de conjuração contra CD 10 + círculo da magia.',
  pode:function(r,c){var o=c.quem;return !!o&&!o.sutilAgora&&o!==r&&o.team!==r.team&&!o.morto&&o.hp>0&&ve(r,o)&&R5.distPes3(r,o,altura(r),altura(o))<=MG.contramagica.alcance&&temEspaco(r,'contramagica')},
  diz:function(r,c){return '<b>'+c.quem.name+'</b> conjura <b>'+c.mg.nome+'</b>'+(c.nivel?' ('+c.nivel+'º círculo)':' (truque)')+'.'},
  prev:function(r,c){var e=espacoDe(r,'contramagica'),s=r.slots[e]-1;return (c.nivel<=e?'A magia falha sozinha (círculo '+c.nivel+' ≤ '+e+')':'Teste de '+R5.NOME_ATR[cjDe(r,'contramagica').atr]+' contra CD '+(10+c.nivel))+'. Gasta um espaço de '+e+'º círculo ('+(s?'sobra'+(s>1?'m ':' ')+s:'não sobra nenhum')+').'},
  usa:async function(r,c){var e=espacoDe(r,'contramagica'),niv=c.nivel||0,cj=cjDe(r,'contramagica');r.slots[e]--;if(escondido(r))revela(r,'<b>'+r.name+'</b> conjura e se revela.');
   olhar(r,c.quem);fx('runas',peito(c.quem),{tinta:'#b9d4ff',loop:false});flutua(r,'Contramágica','#b9d4ff');
   log('<b>'+r.name+'</b> conjura <b>Contramágica (Counterspell)</b> como reação ('+e+'º círculo) contra '+c.mg.nome+' de '+c.quem.name+'.');
   if(niv<=e){c.anula=true;log('A magia é de círculo '+niv+', igual ou menor ao do espaço gasto: falha sozinha.');return}
   var d=rolaTeste(r,cj.atr),mod=R5.mod(r.fi.atr[cj.atr]),tot=d.v+mod,cd=10+niv,ok=tot>=cd;
   await mostra({titulo:r.name+' · Contramágica contra '+c.mg.nome,linhas:[{rot:R5.NOME_ATR[cj.atr],chips:chipsD20(d),resto:R5.sinal(mod)+' = '+tot+' contra CD '+cd,fim:ok?'anulada':'falhou',cls:ok?'ok':'no'}]});
   log(r.name+': teste de '+R5.NOME_ATR[cj.atr]+' '+tot+' contra CD '+cd+(ok?': a magia é anulada.':': não consegue anular.'));if(ok)c.anula=true}},
 /* etapa 7: as magias de reação de 1º círculo */
 absorver:{nome:'Absorver Elementos',magia:'absorver-elementos',mom:'sofre',tem:function(u){return temMagia(u,'absorver-elementos')},
  txt:'Magia de 1º círculo, ao sofrer dano de ácido, frio, fogo, elétrico ou trovejante: resistência a esse tipo até o próximo turno (já contra este dano) e, no próximo turno, o primeiro acerto corpo a corpo causa +1d6 dele.',
  pode:function(r,c){return c.alvo===r&&temEspaco(r,'absorver-elementos')&&!!absorvivel(c)},
  diz:function(r,c){var p=absorvivel(c);return (c.fonte?'<b>'+c.fonte.name+'</b> causa ':'')+p.q+' de '+p.tipo+' em '+r.name+'.'},
  prev:function(r,c){var p=absorvivel(c),mg=mgDe(r,'absorver-elementos');return 'Resistência a '+p.tipo+': este dano cai para '+Math.floor(p.q/2)+'; no próximo turno, o primeiro acerto corpo a corpo causa +'+mg.golpe+' de '+p.tipo+'. '+txtEspaco(r,'absorver-elementos')},
  usa:function(r,c){var p=absorvivel(c),mg=mgDe(r,'absorver-elementos'),e=espacoDe(r,'absorver-elementos');r.slots[e]--;if(escondido(r))revela(r,'<b>'+r.name+'</b> conjura e se revela.');
   poeEf(r,'absorver',{fonte:r,tipo:p.tipo,resist:[p.tipo],dur:{n:1,u:r,quando:'inicio'}},true);
   r.ef.absorverGolpe={tipo:p.tipo,dano:mg.golpe,turno:r.turnoNum+1,ate:{u:r,quando:'fim',turno:r.turnoNum}};
   fx('reforco',pes(r),{tinta:TINTA_EL[p.tipo]||'#b9d4ff'});flutua(r,'absorve '+p.tipo,TINTA_EL[p.tipo]||'#b9d4ff');
   log('<b>'+r.name+'</b> conjura <b>Absorver Elementos (Absorb Elements)</b> como reação ('+e+'º círculo): resistência a '+p.tipo+' até o próximo turno, e o primeiro acerto corpo a corpo dele'+(fem(r)?'a':'')+' no próximo turno causa +'+mg.golpe+' de '+p.tipo+'.')}},
 quedaSuave:{nome:'Queda Suave',magia:'queda-suave',mom:'cai',tem:function(u){return temMagia(u,'queda-suave')},
  txt:'Magia de 1º círculo, quando um aliado a até 18 m (ou quem conjura) cai: a queda fica lenta, sem dano e sem cair no chão.',
  pode:function(r,c){var o=c.quem;return o.team===r.team&&!o.morto&&temEspaco(r,'queda-suave')&&(o===r||ve(r,o)&&R5.distPes3(r,o,altura(r),altura(o))<=60)},
  vale:function(r,c){return c.q>0},
  diz:function(r,c){return '<b>'+c.quem.name+'</b> vai cair de '+R5.m(c.dh*R5.PE_NIVEL)+' ('+c.q+'d6 de dano e fica caíd'+oa(c.quem)+').'},
  prev:function(r,c){return c.quem.name+' desce devagar, sem dano e de pé. '+txtEspaco(r,'queda-suave')},
  usa:function(r,c){var e=espacoDe(r,'queda-suave');r.slots[e]--;if(escondido(r))revela(r,'<b>'+r.name+'</b> conjura e se revela.');c.anula=true;
   fx('reforco',pes(c.quem),{tinta:'#e8f4ff'});flutua(c.quem,'Queda Suave','#e8f4ff');
   log('<b>'+r.name+'</b> conjura <b>Queda Suave (Feather Fall)</b> como reação ('+e+'º círculo): '+c.quem.name+' desce '+R5.m(c.dh*R5.PE_NIVEL)+' devagar, sem dano e de pé.')}},
 repreensao:{nome:'Repreensão Infernal',magia:'repreensao-infernal',mom:'dano',tem:function(u){return temMagia(u,'repreensao-infernal')},
  txt:'Magia de 1º círculo, ao sofrer dano de alguém que vê a até 18 m: chamas envolvem quem causou o dano (2d10 de fogo; Destreza para metade).',
  pode:function(r,c){var o=c.fonte;return c.alvo===r&&!!o&&o!==r&&!o.morto&&o.hp>0&&!dentro(o)&&temEspaco(r,'repreensao-infernal')&&ve(r,o)&&R5.distPes3(r,o,altura(r),altura(o))<=60},
  diz:function(r,c){return '<b>'+c.fonte.name+'</b> causa '+c.qtd+' de dano em '+r.name+'.'},
  prev:function(r,c){var mg=mgDe(r,'repreensao-infernal');return c.fonte.name+' faz salvaguarda de Destreza (CD '+cjDe(r,'repreensao-infernal').cd+'): '+mg.dano+' de fogo, metade se passar. '+txtEspaco(r,'repreensao-infernal')},
  usa:async function(r,c){var o=c.fonte,mg=mgDe(r,'repreensao-infernal'),e=espacoDe(r,'repreensao-infernal');if(ehDaRaca(r,'repreensao-infernal')&&r.rec['raca_repreensao-infernal']>0)r.rec['raca_repreensao-infernal']--;else r.slots[e]--;if(escondido(r))revela(r,'<b>'+r.name+'</b> conjura e se revela.');
   olhar(r,o);log('<b>'+r.name+'</b> conjura <b>Repreensão Infernal (Hellish Rebuke)</b> como reação ('+e+'º círculo) em '+o.name+'.');
   await gesto(r);fx('chama',pes(o));fx('fogo_hit',peito(o));await espera(380);
   var ok=await salvaguarda(o,'des',cjDe(r,'repreensao-infernal').cd,o.name+': Repreensão Infernal'),rr=R5.rolar(mg.dano),q=ok?Math.floor(rr.total/2):rr.total;
   await mostra({titulo:'Repreensão Infernal → '+o.name,linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' fogo'+(ok?' (passou: metade, '+q+')':''),fim:q,cls:'dn'}]});
   log(o.name+(ok?' passa na salvaguarda e sofre metade':' sofre')+': '+rr.texto+' = '+rr.total+(ok?' → '+q:'')+' de fogo.');
   if(q>0)await dano(o,q,'fogo',r)}},
 /* etapa 10: estilos de luta e manobras com reação */
 /* Defensor de Aço, Deflect Attack: "imposes disadvantage on the attack roll of one creature it can see that is within 5 feet of it, provided the attack roll is against a creature other than the defender" */
 desviaAco:{nome:'Desviar Ataque',mom:'antes',tem:function(u){return !!u.fi.aco},
  txt:'Reação do Defensor: desvantagem no ataque de uma criatura a 1,5 m dele contra outro alvo.',
  pode:function(r,c){return c.alvo!==r&&c.alvo.team===r.team&&c.atacante.team!==r.team&&!dentro(c.atacante)&&R5.adjacente(r,c.atacante,altura(r),altura(c.atacante))&&ve(r,c.atacante)&&vantagemDe(c.atacante,c.alvo,c.arma,c.dist,c).v>-1},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> vai atacar '+c.alvo.name+'.'},
  prev:function(r,c){return 'O ataque contra '+c.alvo.name+' sai com desvantagem.'},
  usa:function(r,c){c.neg.push('Desviar Ataque de '+r.name);flutua(r,'desvia','#9fe0ff');log('<b>'+r.name+'</b> atrapalha o ataque contra '+c.alvo.name+'.')}},
 /* Afiador de Mente: "When the wearer fails a Constitution saving throw to maintain concentration on a spell, the wearer can use its reaction to expend 1 of the item's charges to succeed instead" (4 cargas) */
 afiador:{nome:'Afiador de Mente',mom:'falhou',tem:function(u){return !!(u.fi.artif&&u.fi.artif.inf.indexOf('afiador-mente')>=0)},
  txt:'Reação: gasta uma das 4 cargas para passar na salvaguarda de concentração em que falhou.',
  pode:function(r,c){return c.quem===r&&!!c.conc&&(r.afiou||0)<4},
  diz:function(r,c){return '<b>'+r.name+'</b> vai perder a concentração ('+c.tot+' contra CD '+c.cd+').'},
  prev:function(r){return 'Mantém a concentração. Restam '+(4-(r.afiou||0))+' cargas.'},
  usa:function(r,c){r.afiou=(r.afiou||0)+1;c.mais=Math.max(0,c.cd-c.tot);c.txt='Afiador de Mente';log('<b>'+r.name+'</b> gasta uma carga do Afiador de Mente e mantém a concentração.')}},
 protecao:{nome:'Proteção',mom:'antes',tem:function(u){return !!u.fi.protecao},
  txt:'Estilo de luta (com escudo): desvantagem num ataque contra um aliado a 1,5 m, se vê o atacante.',
  pode:function(r,c){return c.alvo!==r&&c.alvo.team===r.team&&c.atacante.team!==r.team&&temEscudo(r)&&R5.adjacente(r,c.alvo,altura(r),altura(c.alvo))&&ve(r,c.atacante)},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> vai atacar '+c.alvo.name+'.'},
  prev:function(r,c){return 'O ataque contra '+c.alvo.name+' sai com desvantagem.'},
  usa:function(r,c){c.neg.push('Proteção de '+r.name);flutua(r,'protege','#9fe0ff');log('<b>'+r.name+'</b> protege '+c.alvo.name+' com o escudo: desvantagem no ataque.')}},
 interceptacao:{nome:'Interceptação',mom:'atingido',tem:function(u){return !!u.fi.interceptacao},
  txt:'Estilo de luta (com escudo ou arma na mão): reduz em 1d10 + proficiência o dano de um ataque que acerta um aliado a 1,5 m, se vê o atacante.',
  pode:function(r,c){return (temEscudo(r)||r.fi.armas.some(function(a){return armaFabricada(a)&&temArma(r,a)}))&&c.alvo!==r&&c.alvo.team===r.team&&c.atacante.team!==r.team&&!c.misseis&&!c.arma.semDano&&R5.adjacente(r,c.alvo,altura(r),altura(c.alvo))&&ve(r,c.atacante)},
  vale:function(r,c){return c.acerto},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+c.alvo.name+'.'},
  prev:function(r,c){return 'Tira 1d10+'+r.fi.prof+' do dano.'},
  usa:function(r,c){var v=R5.d(10)+r.fi.prof;c.reduz=(c.reduz||0)+v;flutua(r,'intercepta','#9fe0ff');log('<b>'+r.name+'</b> intercepta o golpe em '+c.alvo.name+': −'+v+' de dano.')}},
 apararManobra:{nome:'Aparar (manobra)',mom:'atingido',tem:function(u){return !!(u.fi.manobras&&u.fi.manobras.indexOf('aparar')>=0)},
  txt:'Manobra: reduz o dano de um ataque corpo a corpo pelo dado de superioridade + Destreza.',
  pode:function(r,c){return c.alvo===r&&!c.misseis&&!c.dist&&!c.arma.semDano&&r.rec.superioridade>0},
  vale:function(r,c){return c.acerto},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+r.name+'.'},
  prev:function(r,c){return 'Tira 1d'+dadoDe(r)+' + Destreza do dano. Gasta um dado de superioridade (restam '+r.rec.superioridade+').'},
  usa:function(r,c){r.rec.superioridade--;var v=Math.max(0,R5.d(dadoDe(r))+R5.mod(r.fi.atr.des));c.reduz=(c.reduz||0)+v;flutua(r,'aparou','#9fe0ff');log('<b>'+r.name+'</b> apara o golpe: −'+v+' de dano.')}},
 campoPsi:{nome:'Campo Protetor',mom:'sofre',tem:function(u){return !!u.fi.psi},
  txt:'Psiônico: quando você ou um aliado a até 9 m que você vê sofre dano, de qualquer fonte, tira dele um dado psiônico + Inteligência (no mínimo 1).',
  pode:function(r,c){return c.alvo.team===r.team&&r.rec.psi>0&&c.partes.some(function(p){return p.q>0})&&R5.distPes3(r,c.alvo,altura(r),altura(c.alvo))<=30&&(c.alvo===r||ve(r,c.alvo))},
  diz:function(r,c){return (c.fonte&&c.fonte!==c.alvo?'<b>'+c.fonte.name+'</b> causa ':'')+c.partes.reduce(function(s,p){return s+Math.max(0,p.q)},0)+' de dano em '+c.alvo.name+'.'},
  prev:function(r,c){return 'Tira '+dadoPsi(r)+' do dano. Gasta um dado psiônico (restam '+r.rec.psi+').'},
  usa:function(r,c){r.rec.psi--;var v=Math.max(1,R5.d(r.fi.psi.dado)+r.fi.psi.mod);tiraDas(c.partes,v);fx('reforco',pes(c.alvo),{tinta:'#b9a0ff'});flutua(r,'campo protetor','#b9a0ff');log('<b>'+r.name+'</b> ergue o Campo Protetor em '+c.alvo.name+': −'+v+' de dano.')}},
 runaNuvem:{nome:'Runa da Nuvem',mom:'atingido',tem:function(u){return !!(u.fi.runas&&u.fi.runas.indexOf('nuvem')>=0)},
  txt:'Quando você ou um aliado a até 9 m é acertado, passa o golpe, com a mesma jogada, para outra criatura (uma vez por descanso curto).',
  pode:function(r,c){return c.alvo.team===r.team&&r.rec.runa_nuvem>0&&!c.misseis&&!c.redir&&R5.distPes3(r,c.alvo,altura(r),altura(c.alvo))<=30&&!!nuvemNovo(r,c).length},
  vale:function(r,c){return c.acerto},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+c.alvo.name+'.'},
  prev:function(r,c){var L=nuvemNovo(r,c);return 'O golpe passa para '+(L.length>1?'outra criatura a até 9 m, à sua escolha':L[0].name)+', se a mesma jogada a acertar.'},
  usa:async function(r,c){r.rec.runa_nuvem--;var L=nuvemNovo(r,c),n=L.length>1&&!reaTeste?await escolheAlvoR(L,'Runa da Nuvem','Para quem vai o golpe?','alvo'):L[0];c.redir=n;fx('nevoa',noChao(n.x,n.z),{tinta:'#d8ecff'});flutua(r,'runa da nuvem','#d8ecff');log('<b>'+r.name+'</b> invoca a Runa da Nuvem: o golpe vai para '+n.name+'.')}},
 escaramuca:{nome:'Escaramuçador',mom:'fimTurno',tem:function(u){return !!u.fi.batedor},
  txt:'Quando um inimigo termina o turno a 1,5 m, anda metade do deslocamento sem provocar ataques.',
  pode:function(r,c){var o=c.quem;return o.team!==r.team&&!o.morto&&o.hp>0&&R5.adjacente(r,o,altura(r),altura(o))&&!r.ef.agarrado},
  diz:function(r,c){return '<b>'+c.quem.name+'</b> termina o turno ao lado de '+r.name+'.'},
  prev:function(){return 'Anda até metade do deslocamento sem provocar ataques.'},
  usa:function(r){return escaramuca(r)}},
 repreenderViolentos:{nome:'Repreender os Violentos',mom:'dano',tem:function(u){return !!(u.fi.jura&&u.fi.jura.k==='redencao')},
  txt:'Canalizar Divindade: quem fere outra criatura a até 9 m de você com um ataque sofre o mesmo dano radiante (Sabedoria para metade).',
  pode:function(r,c){var o=c.fonte;return !!c.ataque&&r.rec.canalizar>0&&c.alvo!==r&&c.alvo.team===r.team&&!!o&&o.team!==r.team&&!o.morto&&o.hp>0&&!dentro(o)&&c.qtd>0&&R5.distPes3(r,o,altura(r),altura(o))<=30},
  diz:function(r,c){return '<b>'+c.fonte.name+'</b> causa '+c.qtd+' de dano em '+c.alvo.name+'.'},
  prev:function(r,c){return c.fonte.name+' faz salvaguarda de Sabedoria (CD '+r.fi.jura.cd+'): '+c.qtd+' de dano radiante, metade se passar. Gasta Canalizar Divindade.'},
  usa:async function(r,c){var o=c.fonte,q=c.qtd;r.rec.canalizar--;olhar(r,o);log('<b>'+r.name+'</b> usa Repreender os Violentos em '+o.name+'.');fx('luz_hit',peito(o),{tinta:'#fff0a0'});
   var ok=await salvaguarda(o,'sab',r.fi.jura.cd,o.name+': Repreender os Violentos');await dano(o,ok?Math.floor(q/2):q,'radiante',r)}},
 deflexao:{nome:'Deflexão Arcana',mom:['atingido','falhou'],tem:function(u){return !!(u.fi.arc&&u.fi.arc.k==='guerra')},
  /* "When you are hit by an attack or you fail a saving throw, you can use your reaction to gain a +2 bonus to your AC against that attack or a +4 bonus to that saving throw. When you use this feature, you can't cast
     spells other than cantrips until the end of your next turn" */
  txt:'Reação: +2 na CA contra o ataque que acertaria você, ou +4 na salvaguarda em que você falhou. Depois, só truques até o fim do seu próximo turno.',
  pode:function(r,c){return c.quem?c.quem===r:c.alvo===r&&!c.misseis},vale:function(r,c){return c.quem?c.tot+4>=c.cd:c.acerto&&!c.crit&&c.tot<c.caTot+2},
  diz:function(r,c){return c.quem?'<b>'+r.name+'</b> falha na salvaguarda de '+R5.NOME_ATR[c.atr]+' ('+c.tot+' contra CD '+c.cd+').':'<b>'+c.atacante.name+'</b> vai acertar '+r.name+'.'},
  prev:function(r,c){return (c.quem?'Com +4, passa.':'Com +2 na CA, o golpe erra.')+' Até o fim do seu próximo turno, só truques.'},
  usa:function(r,c){poeEf(r,'soTruques',{fonte:r,ate:{u:r,quando:'fim',turno:r.turnoNum||0}},true);if(c.quem){c.mais=4;c.txt='Deflexão Arcana +4';fx('reforco',pes(r),{tinta:'#a0c8ff'});log('<b>'+r.name+'</b> usa a Deflexão Arcana (+4 na salvaguarda).');return}c.caTot+=2;c.caMais.push('Deflexão +2');c.fimTxt='desviado';fx('reforco',pes(r),{tinta:'#a0c8ff'});log('<b>'+r.name+'</b> usa a Deflexão Arcana (+2 na CA).')}},
 equilibrio:{nome:'Restaurar o Equilíbrio',mom:['antes','rola'],tem:function(u){return !!(u.fi.feit&&u.fi.feit.k==='mecanica')},
  txt:'Reação: tira a vantagem ou a desvantagem do ataque ou da salvaguarda de uma criatura que você vê a até 18 m.',
  pode:function(r,c){var o=c.quem||c.atacante;if(!(r.rec.equilibrio>0)||c.plano||(o!==r&&!ve(r,o))||R5.distPes3(r,o,altura(r),altura(o))>60)return false;var v=c.quem?c.v:vantagemDe(o,c.alvo,c.arma,c.dist,c).v;return o.team===r.team?v<0:v>0},
  diz:function(r,c){return c.quem?'<b>'+c.quem.name+'</b> vai rolar '+c.txt+' com '+(c.v>0?'vantagem':'desvantagem')+'.':'<b>'+c.atacante.name+'</b> ataca '+c.alvo.name+'.'},
  prev:function(r){return 'A jogada sai sem vantagem nem desvantagem. Restam '+r.rec.equilibrio+'.'},
  usa:async function(r,c){r.rec.equilibrio--;c.plano=true;log('<b>'+r.name+'</b> restaura o equilíbrio.')}},
 cortantes:{nome:'Palavras Cortantes',mom:['atingido','sofre'],tem:function(u){return !!(u.fi.bard&&u.fi.bard.k==='conhecimento')},
  /* "When a creature that you can see within 60 feet of you makes an attack roll, an ability check, or a damage roll [...] subtracting the number rolled from the creature's roll [...] The creature is immune if it can't hear you or if
     it's immune to being charmed" */
  txt:'Reação: gasta uma Inspiração para tirar o dado do ataque ou do dano de um inimigo que você vê a até 18 m.',
  pode:function(r,c){var o=c.partes?c.fonte:c.atacante;return !!o&&!!o.fi&&o.team!==r.team&&!o.morto&&c.alvo.team===r.team&&!c.misseis&&r.rec.inspiracao>0&&!o.ef.surdo&&!imuneCond(o,'enfeiticado')&&ve(r,o)&&R5.distPes3(r,o,altura(r),altura(o))<=60},vale:function(r,c){return c.partes?c.partes.some(function(p){return p.q>0}):c.acerto&&!c.crit&&c.tot-c.caTot<r.fi.bard.die},
  diz:function(r,c){return c.partes?'<b>'+c.fonte.name+'</b> causa '+c.partes.reduce(function(s,p){return s+p.q},0)+' de dano em '+c.alvo.name+'.':'<b>'+c.atacante.name+'</b> acerta '+c.alvo.name+'.'},
  prev:function(r,c){return (c.partes?'Tira 1d'+r.fi.bard.die+' do dano.':'Tira 1d'+r.fi.bard.die+' da jogada ('+c.tot+' contra CA '+c.caTot+').')+' Restam '+r.rec.inspiracao+'.'},
  usa:function(r,c){r.rec.inspiracao--;var d=R5.d(r.fi.bard.die);if(c.partes){var rs=d;c.partes.forEach(function(p){var t=Math.min(p.q,rs);p.q-=t;rs-=t});log('<b>'+r.name+'</b> usa Palavras Cortantes (−'+d+' no dano).');return}c.caTot+=d;c.caMais.push('Palavras Cortantes −'+d);log('<b>'+r.name+'</b> usa Palavras Cortantes (−'+d+').')}},
 inspiracaoCA:{nome:'Inspiração em Combate',mom:'atingido',tem:function(u){return U.some(function(v){return v.team===u.team&&!!v.fi.bard&&v.fi.bard.k==='bravura'})},
  txt:'Quem recebeu a Inspiração de um bardo da Bravura pode somar o dado à CA.',
  pode:function(r,c){return c.alvo===r&&!c.misseis&&!!r.ef.inspirado&&r.ef.inspirado.k==='bravura'},vale:function(r,c){return c.acerto&&!c.crit&&c.tot<c.caTot+r.ef.inspirado.d},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+r.name+'.'},
  prev:function(r,c){return 'Soma 1d'+r.ef.inspirado.d+' à CA.'},
  usa:function(r,c){var d=R5.d(r.ef.inspirado.d);delete r.ef.inspirado;c.caTot+=d;c.caMais.push('Inspiração +'+d);log('<b>'+r.name+'</b> soma a Inspiração à CA (+'+d+').')}},
 halo:{nome:'Halo de Esporos',mom:['move','comeca'],tem:function(u){return !!(u.fi.druida&&u.fi.druida.k==='esporos')},
  /* "When a creature you can see moves into a space within 10 feet of you or starts its turn there [...]"; com o Corpo Simbiótico, "roll the damage die a second time and add it to the total" */
  txt:'Reação: quem chega a 3 m de você, ou começa o turno ali, faz Constituição ou sofre 1d4 necrótico (2d4 com o Corpo Simbiótico).',
  pode:function(r,c){var o=c.quem;return (c.comeca||(c.fase==='chega'&&!!c.de))&&o.team!==r.team&&!o.morto&&o.hp>0&&!dentro(o)&&ve(r,o)&&R5.distPes3(r,o,altura(r),altura(o))<=10},
  diz:function(r,c){return '<b>'+c.quem.name+'</b> '+(c.comeca?'começa o turno':'chega')+' perto de '+r.name+'.'},
  prev:function(r,c){return 'Constituição (CD '+r.fi.conjurador.cd+') ou '+(r.ef.simbiose?2:1)+'d4 necrótico.'},
  usa:async function(r,c){var o=c.quem,q=R5.rolar((r.ef.simbiose?2:1)+'d4').total;fx('nevoa',pes(o));log('<b>'+r.name+'</b> solta os esporos em '+o.name+'.');if(!await salvaguarda(o,'con',r.fi.conjurador.cd,o.name+': Halo de Esporos'))await dano(o,q,'necrótico',r)}},
 /* Espírito do Falcão (Pastor): "When a creature makes an attack roll against a target in the spirit's aura, you can use your reaction to grant advantage to that attack roll" */
 falcaoTotem:{nome:'Espírito do Falcão',mom:'antes',tem:function(u){var a=espTotemDe(u);return !!a&&a.k==='falcao'},
  txt:'Reação: dá vantagem a um ataque contra um alvo na aura do falcão.',
  pode:function(r,c){var a=espTotemDe(r);return !!a&&a.k==='falcao'&&c.atacante.team===r.team&&c.alvo.team!==r.team&&R5.distPes3({x:a.x,z:a.z},c.alvo,H(a.x,a.z),altura(c.alvo))<=30&&vantagemDe(c.atacante,c.alvo,c.arma,c.dist,c).v<1},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> vai atacar '+c.alvo.name+', na aura do falcão.'},
  prev:function(){return 'O ataque sai com vantagem.'},
  usa:function(r,c){c.pos.push('Espírito do Falcão');log('O falcão de <b>'+r.name+'</b> guia o ataque de '+c.atacante.name+'.')}},
 pedra_golias:{nome:'Resistência da Pedra',mom:'atingido',tem:function(u){return rt(u,'Resistência da Pedra')},
  txt:'Reação: tira 1d12 + Constituição do dano (uma vez por descanso).',
  pode:function(r,c){return c.alvo===r&&!r.pedraUsada&&!c.misseis},vale:function(r,c){return c.acerto},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+r.name+'.'},
  prev:function(r){return 'Tira 1d12 + '+R5.mod(r.fi.atr.con)+' do dano.'},
  usa:function(r,c){r.pedraUsada=true;var v=Math.max(0,R5.d(12)+R5.mod(r.fi.atr.con));c.reduz=(c.reduz||0)+v;flutua(r,'pedra','#c0b0a0');log('<b>'+r.name+'</b> usa a Resistência da Pedra: −'+v+' de dano.')}},
 sentinela:{nome:'Sentinela',mom:'dano',tem:function(u){return tal(u,'sentinela')},
  txt:'Reação: quem está a 1,5 m e ataca um aliado seu leva um ataque.',
  pode:function(r,c){var o=c.fonte;return !!c.ataque&&c.alvo!==r&&c.alvo.team===r.team&&!!o&&o.team!==r.team&&!o.morto&&o.hp>0&&!!ameaca(r,o,altura(o),o.alt)},
  diz:function(r,c){return '<b>'+c.fonte.name+'</b> ataca '+c.alvo.name+'.'},
  prev:function(r,c){var a=ameaca(r,c.fonte,altura(c.fonte),c.fonte.alt);return 'Ataque com '+a.nome+': '+chanceTxt(r,c.fonte,a)+'.'},
  usa:async function(r,c){var o=c.fonte;await atacar(r,o,ameaca(r,o,altura(o),o.alt),{titulo:r.name+' · Sentinela',semManobra:1})}},
 segundaChance:{nome:'Segunda Chance',mom:'atingido',tem:function(u){return tal(u,'segunda-chance')},
  txt:'Reação, uma vez por combate: quem acertou você rola o d20 de novo e fica o resultado menor.',
  pode:function(r,c){return c.alvo===r&&!c.misseis&&!r.segundaUsada},vale:function(r,c){return c.acerto},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+r.name+' (d20 '+c.d20+').'},
  prev:function(){return 'O atacante rola o d20 de novo; vale o menor.'},
  usa:function(r,c){r.segundaUsada=true;var n=R5.d(20),novo=c.tot-c.d20+Math.min(n,c.d20);log('<b>'+r.name+'</b> usa Segunda Chance: o novo d20 é '+n+(n<c.d20?', vale o novo.':', fica o primeiro.'));if(n<c.d20&&(n===1||novo<c.caTot)){c.crit=false;c.caTot=c.tot+1;c.caMais.push('Segunda Chance')}}},
 sumir:{nome:'Sumir',mom:'dano',tem:function(u){return tal(u,'sumir')},
  txt:'Reação depois de sofrer dano: fica invisível até o fim do próximo turno (uma vez por descanso).',
  pode:function(r,c){return c.alvo===r&&r.hp>0&&!r.sumirUsado},diz:function(r,c){return r.name+' sofreu dano.'},
  prev:function(){return 'Invisível até o fim do seu próximo turno, ou até atacar.'},
  usa:function(r){r.sumirUsado=true;poeEf(r,'invisivel',{fonte:r,ate:{u:r,quando:'fim',turno:r.turnoNum}},true);flutua(r,'invisível','#c0c8ff');log('<b>'+r.name+'</b> some (Sumir).')}},
 matadorMagos:{nome:'Matador de Magos',mom:'conjura',tem:function(u){return tal(u,'matador-magos')},
  txt:'Reação: quem está a 1,5 m e conjura uma magia leva um ataque corpo a corpo.',
  pode:function(r,c){var o=c.quem;return !!o&&o!==r&&o.team!==r.team&&!o.morto&&o.hp>0&&!!ameaca(r,o,altura(o),o.alt)},
  diz:function(r,c){return '<b>'+c.quem.name+'</b> conjura <b>'+c.mg.nome+'</b>.'},
  prev:function(r,c){var a=ameaca(r,c.quem,altura(c.quem),c.quem.alt);return 'Ataque com '+a.nome+': '+chanceTxt(r,c.quem,a)+'.'},
  usa:async function(r,c){var o=c.quem;await atacar(r,o,ameaca(r,o,altura(o),o.alt),{titulo:r.name+' · Matador de Magos',semManobra:1});if(o.morto||o.hp<=0)c.anula=true}},
 duelista:{nome:'Duelista Defensivo',mom:'atingido',tem:function(u){return tal(u,'duelista-defensivo')},
  txt:'Reação: soma a proficiência à CA contra um ataque corpo a corpo, com uma arma de acuidade na mão.',
  pode:function(r,c){return c.alvo===r&&!c.dist&&!c.misseis&&r.fi.armas.some(function(a){return a.sutil})},vale:function(r,c){return c.acerto&&!c.crit&&c.tot<c.caTot+r.fi.prof},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+r.name+'.'},
  prev:function(r){return 'CA +'+r.fi.prof+'.'},
  usa:function(r,c){c.caTot+=r.fi.prof;c.caMais.push('Duelista +'+r.fi.prof);log('<b>'+r.name+'</b> se defende (Duelista Defensivo).')}},
 labareda:{nome:'Labareda Protetora',mom:'antes',tem:function(u){return !!(u.fi.dom&&u.fi.dom.k==='luz')},
  txt:'Reação: quando um inimigo que você vê a até 9 m ataca você, o ataque tem desvantagem.',
  pode:function(r,c){var o=c.atacante;return c.alvo===r&&o.team!==r.team&&r.rec.labareda>0&&ve(r,o)&&!imuneCond(o,'cego')&&R5.distPes3(r,o,altura(r),altura(o))<=30&&!c.neg.length},   /* "When you are attacked by a creature within 30 feet"; proteger os outros é só no 6º nível. "An attacker that can't be blinded is immune" */
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> ataca '+c.alvo.name+'.'},
  prev:function(r,c){return 'O ataque fica com desvantagem. Restam '+r.rec.labareda+'.'},
  usa:async function(r,c){r.rec.labareda--;c.neg.push('Labareda Protetora');fx('luz_hit',peito(c.atacante),{tinta:'#fff0a0'});log('<b>'+r.name+'</b> lança a Labareda Protetora em '+c.atacante.name+'.')}},
 ira:{nome:'Ira da Tempestade',mom:'dano',tem:function(u){return !!(u.fi.dom&&u.fi.dom.k==='tempestade')},
  txt:'Reação: quem acerta você a 1,5 m sofre 2d8 elétrico ou trovejante, o que ferir mais (Destreza para metade).',
  pode:function(r,c){var o=c.fonte;return !!c.ataque&&c.alvo===r&&r.hp>0&&!!o&&o.team!==r.team&&!o.morto&&o.hp>0&&r.rec.ira>0&&ve(r,o)&&R5.adjacente(r,o,altura(r),altura(o))},
  diz:function(r,c){return '<b>'+c.fonte.name+'</b> acerta '+r.name+'.'},
  prev:function(r,c){return c.fonte.name+' faz salvaguarda de Destreza (CD '+r.fi.conjurador.cd+'): 2d8 '+tipoTrovao(c.fonte)+(r.ef.destrutiva?' no máximo (Fúria Destrutiva)':'')+', metade se passar. Restam '+r.rec.ira+'.'},
  usa:async function(r,c){var o=c.fonte,tp=tipoTrovao(o);r.rec.ira--;log('<b>'+r.name+'</b> solta a Ira da Tempestade em '+o.name+'.');var ok=await salvaguarda(o,'des',r.fi.conjurador.cd,o.name+': Ira da Tempestade');
    var mx=armaDestrutiva(r,tp),rr=R5.rolar('2d8');fimDestrutiva(r,mx);fx('choque',peito(o),tp==='trovejante'?{tinta:'#d8e4ff'}:null);log('Ira da Tempestade: '+rr.texto+' = '+rr.total+' '+tp+(ok?' → metade':'')+'.');await dano(o,ok?Math.floor(rr.total/2):rr.total,tp,r)}},
 /* Matador de Gigantes: "When a Large or larger creature within 5 feet of you hits or misses you with an attack, you can use your reaction to attack that creature immediately after its attack, provided that you can see" */
 gigantes:{nome:'Matador de Gigantes',mom:'erra',tem:function(u){return !!u.fi.gigantesMata},
  txt:'Quando uma criatura Grande ou maior a 1,5 m erra um ataque contra você, ataca-a como reação.',
  pode:function(r,c){return c.alvo===r&&podeGigante(r,c.atacante)},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> erra '+r.name+'.'},prev:function(r,c){return prevGigante(r,c.atacante)},usa:function(r,c){return revidaGigante(r,c.atacante)}},
 gigantesDano:{nome:'Matador de Gigantes',mom:'dano',tem:function(u){return !!u.fi.gigantesMata},
  txt:'Quando uma criatura Grande ou maior a 1,5 m acerta você, ataca-a como reação.',
  pode:function(r,c){return !!c.ataque&&c.alvo===r&&r.hp>0&&!!c.fonte&&podeGigante(r,c.fonte)},
  diz:function(r,c){return '<b>'+c.fonte.name+'</b> acerta '+r.name+'.'},prev:function(r,c){return prevGigante(r,c.fonte)},usa:function(r,c){return revidaGigante(r,c.fonte)}},
 infundido:{nome:'Golpes Infundidos',mom:'acertou',tem:function(u){return !!u.fi.essencia},
  txt:'Drake: quando outra criatura a até 9 m que ele vê acerta um ataque com arma, o golpe causa mais 1d6 do elemento dele.',
  pode:function(r,c){var o=c.atacante;return o!==r&&o.team===r.team&&c.alvo.team!==r.team&&!c.arma.magia&&!c.arma.semDano&&R5.distPes3(r,o,altura(r),altura(o))<=30&&ve(r,o)},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+c.alvo.name+'.'},
  prev:function(r,c){return '+1d6 de '+r.fi.essencia+' no golpe.'},
  usa:function(r,c){(c.mais=c.mais||[]).push({nome:'Golpe Infundido',e:'1d6',tipo:r.fi.essencia});flutua(r,'infunde','#ffb070');log('<b>'+r.name+'</b> infunde o golpe de '+c.atacante.name+' com '+r.fi.essencia+'.')}},
 golpeGuiado:{nome:'Golpe Guiado',mom:'jogada',livre:1,tem:function(u){return !!(u.fi.jura&&u.fi.jura.k==='conquista')},
  txt:'Canalizar Divindade: +10 numa jogada de ataque sua que erraria. Não gasta a reação.',
  pode:function(r,c){return c.atacante===r&&!c.crit&&c.d20!==1&&r.rec.canalizar>0&&c.tot<c.caTot&&c.tot+10>=c.caTot},
  diz:function(r,c){return '<b>'+r.name+'</b> vai errar '+c.alvo.name+'.'},
  prev:function(r,c){return '+10 na jogada: '+c.tot+' vira '+(c.tot+10)+'.'},
  usa:function(r,c){r.rec.canalizar--;c.mod+=10;c.mods.push(this.nome+' +10');log('<b>'+r.name+'</b> usa o '+this.nome+'.')}},
 runaPedra:{nome:'Runa da Pedra',mom:'fimTurno',tem:function(u){return !!(u.fi.runas&&u.fi.runas.indexOf('pedra')>=0)},
  txt:'Um inimigo que termina o turno a até 9 m faz Sabedoria ou fica enfeitiçado, parado e incapacitado (uma vez por descanso curto).',
  pode:function(r,c){var o=c.quem;return o.team!==r.team&&!o.morto&&o.hp>0&&!dentro(o)&&r.rec.runa_pedra>0&&!imuneCond(o,'enfeiticado')&&R5.distPes3(r,o,altura(r),altura(o))<=30&&ve(r,o)&&!ocultoDe(o,r.team)},
  diz:function(r,c){return '<b>'+c.quem.name+'</b> termina o turno perto de '+r.name+'.'},
  prev:function(r,c){return 'Sabedoria CD '+r.fi.cdRuna+' ou fica parado e incapacitado.'},
  usa:async function(r,c){var o=c.quem;r.rec.runa_pedra--;fx('runas',noChao(o.x,o.z),{tinta:'#c8b48a',loop:false});if(!await salvaguarda(o,'sab',r.fi.cdRuna,o.name+': salvaguarda contra a Runa da Pedra (enfeitiçar)')&&poeEf(o,'enfeiticado',{fonte:r,pedra:1},true))poeEf(o,'incapacitado',{fonte:r,pedra:1,salva:{quando:'fim',atr:'sab',cd:r.fi.cdRuna,nome:'a Runa da Pedra (enfeitiçar)'},dur:{n:10,u:r,quando:'inicio'}})}},
 cauda:{nome:'Golpe de cauda',mom:'atingido',tem:function(u){return !!(u.ef.furiaB&&u.ef.furiaB.fera==='cauda')},
  txt:'Fera (cauda): +1d8 na CA contra um ataque que acerta, de quem está a até 3 m e você vê.',
  pode:function(r,c){return c.alvo===r&&!c.misseis&&R5.distPes3(r,c.atacante,altura(r),altura(c.atacante))<=10&&ve(r,c.atacante)},
  vale:function(r,c){return c.acerto&&!c.crit&&c.tot<c.caTot+8},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> acerta '+r.name+': '+c.tot+' contra CA '+c.caTot+'.'},
  prev:function(r,c){return 'Soma 1d8 à CA contra este golpe.'},
  usa:function(r,c){var v=R5.d(8);c.caTot+=v;c.caMais.push('cauda +'+v);c.fimTxt='bloqueado';flutua(r,'cauda +'+v,'#ffcf8a');log('<b>'+r.name+'</b> bate a cauda: +'+v+' na CA contra o golpe.')}},
 firmar:{nome:'Firmar Posição',mom:'move',tem:function(u){return !!(u.fi.manobras&&u.fi.manobras.indexOf('grito-guerra')>=0)},
  txt:'Manobra: quando um inimigo entra no seu alcance, ataca e soma o dado de superioridade ao dano.',
  arma:function(r,c){var a=ameaca(r,c.quem,altura(c.quem),c.quem.alt);return a&&a.id!=='desarmado'?a:null},   /* "the melee weapon you're wielding" */
  pode:function(r,c){var o=c.quem;return c.fase==='chega'&&!!c.de&&o.team!==r.team&&!o.morto&&o.hp>0&&r.rec.superioridade>0&&!ocultoDe(o,r.team)&&ve(r,o)&&!enfeiticadoPor(r,o)&&!ameaca(r,c.de,H(c.de.x,c.de.z),o.alt)&&!!this.arma(r,c)},
  diz:function(r,c){return '<b>'+c.quem.name+'</b> entra no alcance de '+r.name+'.'},
  prev:function(r,c){var a=this.arma(r,c);return 'Ataque com '+a.nome+', +1d'+dadoDe(r)+' no dano: '+chanceTxt(r,c.quem,a)+'. Gasta um dado de superioridade (restam '+r.rec.superioridade+').'},
  usa:async function(r,c){var a=this.arma(r,c),d=dadoDe(r);r.rec.superioridade--;log('<b>'+r.name+'</b> firma a posição contra '+c.quem.name+'.');await atacar(r,c.quem,a,{titulo:r.name+' · Firmar Posição',semManobra:1,extras:[{nome:'Firmar Posição',e:'1d'+d,tipo:a.tipo}]})}},
 contraAtaque:{nome:'Contra-ataque',mom:'erra',tem:function(u){return !!(u.fi.manobras&&u.fi.manobras.indexOf('contra-ataque')>=0)},
  txt:'Manobra: quando um inimigo erra um ataque corpo a corpo contra você, ataca-o e soma o dado ao dano.',
  arma:function(r,c){return ameaca(r,c.atacante,altura(c.atacante),c.atacante.alt)},
  pode:function(r,c){return c.alvo===r&&!c.dist&&c.atacante.team!==r.team&&!c.atacante.morto&&c.atacante.hp>0&&r.rec.superioridade>0&&ve(r,c.atacante)&&!!this.arma(r,c)},
  diz:function(r,c){return '<b>'+c.atacante.name+'</b> erra '+r.name+'.'},
  prev:function(r,c){var a=this.arma(r,c);return 'Ataque com '+a.nome+', +1d'+dadoDe(r)+' no dano: '+chanceTxt(r,c.atacante,a)+'. Gasta um dado de superioridade (restam '+r.rec.superioridade+').'},
  usa:async function(r,c){var a=this.arma(r,c);r.rec.superioridade--;log('<b>'+r.name+'</b> contra-ataca '+c.atacante.name+'.');await atacar(r,c.atacante,a,{titulo:r.name+' · contra-ataque',semManobra:1,extras:[{nome:'Contra-ataque',e:'1d'+dadoDe(r),tipo:a.tipo}]})}}
};
function temEscudo(u){return !!u.fi.escudo}
/* etapa 10, 3ª parte: subclasses de Bárbaro e de Guerreiro */
/* Espírito Totêmico (Totêmico): o benefício k vale agora? Só em Fúria; a Águia e o Alce, também só sem armadura pesada (o Urso, o Lobo e o Tigre não pedem isso) */
function totemDe(u,k){return !!(u.ef.furiaB&&u.fi.totem===k&&!((k==='aguia'||k==='alce')&&armaduraPesada(u)))}
var TXT_TOTEM={urso:'Totem do Urso: resiste a todo dano menos psíquico',lobo:'Totem do Lobo: os aliados têm vantagem corpo a corpo contra inimigos a 1,5 m',tigre:'Totem do Tigre: salta 3 m mais longe',aguia:'Totem da Águia: ataques de oportunidade contra quem usa têm desvantagem, e a Disparada sai como ação bônus',alce:'Totem do Alce: +4,5 m de deslocamento a pé'};
function txtTotem(u){return totemDe(u,u.fi.totem)?TXT_TOTEM[u.fi.totem]:''}
/* Totem da Águia: "other creatures have disadvantage on opportunity attack rolls against you" (vale na jogada e na chance da pergunta) */
function contraOport(o){return totemDe(o,'aguia')?['Totem da Águia']:[]}
/* quem cercou u com os Protetores Ancestrais (null se a fúria dele já acabou); o efeito some quando a Fúria acaba ou quando o bárbaro cai */
function ancestraisDe(u){var e=u.ef.ancestrais,f=e&&e.fonte;return f&&!f.morto&&f.ef.furiaB?f:null}
function soltaAncestrais(u){U.forEach(function(o){if(o.ef.ancestrais&&o.ef.ancestrais.fonte===u){delete o.ef.ancestrais;painel(o)}})}
var TIPOS_URSO=['ácido','contundente','cortante','perfurante','fogo','frio','elétrico','trovejante','energia','necrótico','radiante','veneno'];
/* Frenesi (Berserker): "a single melee weapon attack as a bonus action on each of your turns after this one"; sem arma na mão, o ataque desarmado (que também é corpo a corpo com arma) */
function armasFrenesi(u){var fr=u.ef.furiaB;if(!fr||!fr.frenesi||!(u.turnoNum>fr.turno)||u!==ativo||soUmAtaque(u))return [];
 var L=u.fi.armas.filter(function(a){return !a.distancia&&!a.magia&&temArma(u,a)});return L.length?L:[desarmadoDe(u)].filter(function(a){return temArma(u,a)})}
function alvosFrenesi(u,a){return inimigos(u).filter(function(o){return o.hp>0&&alcanca(u,o,a)})}
function ataqueFrenesi(u,t,a,ia){u.bonus=false;var f=function(){return atacar(u,t,a,{titulo:u.name+' · '+a.nome+' (Frenesi)'})};return ia?f():acao(f)}
/* "When your rage ends, you suffer one level of exhaustion" */
function cobraFrenesi(u){if(u.morto||imuneCond(u,'exaustao'))return;var n=B5.exaustao(u.ef)+1;log('O Frenesi cobra o preço: <b>'+u.name+'</b> fica com exaustão '+n+'.');flutua(u,'exaust'+oa(u),'#ffb0a0');poeEf(u,'exaustao',{nv:n},true)}
/* Grito de Guerra (Dragão Púrpura): com o Retomar o Fôlego, até 3 aliados a 18 m que o vejam ou ouçam recuperam PV = nível. Os mais feridos primeiro; com mais de 3, o jogador escolhe quais */
function alvosGrito(u){if(!u.fi.gritoGuerra)return [];return aliados(u).filter(function(o){return o!==u&&consciente(o)&&o.hp<o.hpMax&&!o.ef.semCura&&!o.ef.doente&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=60&&((ve(o,u)&&linhaDeVisao(o,u))||(!o.ef.surdo&&!silencioEm(o.x,o.z)&&!silencioEm(u.x,u.z)))}).sort(function(a,b){return (b.hpMax-b.hp)-(a.hpMax-a.hp)})}
async function gritoDeGuerra(u){var L=alvosGrito(u),al=L.slice(0,3),q=u.fi.gritoGuerra;if(!L.length)return;
 if(L.length>3&&!reaTeste){al=[];while(al.length<3){var t=await escolheAlvoR(L.filter(function(o){return al.indexOf(o)<0}),'Grito de Guerra · '+(al.length+1)+' de 3','Quem recupera '+q+' PV?'+(al.length?' Já escolhidos: '+nomes(al)+'.':''),'aliado');al.push(t)}}
 log('<b>'+u.name+'</b> solta o Grito de Guerra: '+nomes(al)+' recupera'+(al.length>1?'m ':' ')+q+' PV.');al.forEach(function(o){fx('reforco',pes(o),{tinta:'#c08aff'});cura(o,q,u,true)})}
/* etapa 10, 4ª parte: Cavaleiro (Marca Inabalável), Arqueiro Arcano (Tiros Arcanos) e Cavaleiro Arcano (Vínculo com Arma) */
/* quem marcou u, se a marca ainda vale (acaba se o cavaleiro morrer ou ficar incapacitado) */
function marcaCavDe(u){var e=u.ef.marcaCav,f=e&&e.fonte;return f&&!f.morto&&podeAgir(f)?f:null}
/* "if a creature marked by you deals damage to anyone other than you, you can make a special melee weapon attack against it as a bonus action on your next turn" */
function marcaCavFeriu(m,ferido){if(!m||!m.ef||m===ferido)return;var c=marcaCavDe(m);if(!c||ferido===c)return;var p=c.punir;if(!p||p.turno!==c.turnoNum)p=c.punir={turno:c.turnoNum,alvos:[]};if(p.alvos.indexOf(m)<0){p.alvos.push(m);flutua(c,'punição!','#ffd84a');log('<b>'+m.name+'</b>, marcad'+oa(m)+' por '+c.name+', feriu outra criatura: no próximo turno, '+c.name+' pode puni-l'+oa(m)+' (ação bônus).')}}
function punicaoArma(u){return u.fi.armas.filter(function(a){return !a.distancia&&!a.magia&&temArma(u,a)})[0]||(temArma(u,desarmadoDe(u))?desarmadoDe(u):null)}
function punicaoAlvos(u){var p=u.punir,a=punicaoArma(u);if(!u.fi.marcaCav||!p||u!==ativo||u.turnoNum!==p.turno+1||!a)return [];return p.alvos.filter(function(o){return !o.morto&&o.hp>0&&!ocultoDe(o,u.team)&&alcanca(u,o,a)})}
function golpePunicao(u,t){var a=punicaoArma(u);u.bonus=false;u.rec.punicao--;u.punir.alvos.splice(u.punir.alvos.indexOf(t),1);
 return acao(function(){return atacar(u,t,a,{titulo:u.name+' · golpe de punição',pos:['Marca Inabalável'],extras:[{nome:'Marca Inabalável',e:String(u.fi.marcaCav),tipo:a.tipo}]})})}
/* armas ligadas pelo Vínculo com Arma: as duas primeiras da ficha; fora da mão (arremessada ou largada), voltam com uma ação bônus */
function vinculoForaDaMao(u){if(!u.fi.vinculoArma)return [];var ids=u.fi.armas.slice(0,2).map(function(a){return a.id});return CHAO.filter(function(c){return !c.servo&&c.dono===u&&ids.indexOf(c.arma.id)>=0})}
function chamaArma(u,c){u.bonus=false;fx('arcano_hit',noChao(c.x,c.z),{tinta:'#9fc4ff'});pega(u,c);fx('arcano_hit',peito(u),{tinta:'#9fc4ff'});log('A arma ligada volta para a mão de <b>'+u.name+'</b>.');menu()}
/* um dado psiônico + Inteligência, como se escreve na rolagem */
function dadoPsi(u){return '1d'+u.fi.psi.dado+(u.fi.psi.mod?R5.sinal(u.fi.psi.mod):'')}
/* Tiros Arcanos (XGtE), até o 5º nível. extra: dano somado ao acertar; atq: false = não há jogada de ataque */
var TIROS={
 banimento:{nome:'Flecha Banidora',txt:'Carisma ou o alvo some do campo até o fim do próximo turno dele'},
 encantadora:{nome:'Flecha Sedutora',extra:'2d6',tipo:'psíquico',txt:'+2d6 psíquico; Sabedoria ou fica enfeitiçado por um aliado seu a até 9 m dele'},
 explosao:{nome:'Flecha Explosiva',txt:'2d6 de energia no alvo e em quem estiver a 3 m dele'},
 debilitante:{nome:'Flecha Debilitante',extra:'2d6',tipo:'necrótico',txt:'+2d6 necrótico; Constituição ou o dano das armas dele cai pela metade'},
 agarradora:{nome:'Flecha Agarradora',extra:'2d6',tipo:'veneno',txt:'+2d6 veneno; deslocamento −3 m e 2d6 cortante quando anda (1 minuto)'},
 sombria:{nome:'Flecha Sombria',extra:'2d6',tipo:'psíquico',txt:'+2d6 psíquico; Sabedoria ou não enxerga além de 1,5 m'},
 busca:{nome:'Flecha Buscadora',semAtaque:1,txt:'sem jogada de ataque: contorna cantos e cobertura; Destreza: dano da flecha +1d6 de energia, metade se passar'},
 perfurante:{nome:'Flecha Perfurante',semAtaque:1,txt:'sem jogada de ataque: linha de 9 m que atravessa tudo; Destreza: dano da flecha +1d6 perfurante, metade se passar'}};
function ehArco(a){var b=a&&(a.base||a);return daAljava(a)&&/^arco/i.test(b.nome)}
function arcoDe(u){return u.fi.armas.filter(function(a){return ehArco(a)&&temArma(u,a)})[0]||null}
async function tiroEfeito(u,t,k,arma){var cd=u.fi.cdTiro,nome=TIROS[k].nome;painel(u);
 if(k==='explosao'){var al=U.filter(function(o){return !o.morto&&!dentro(o)&&(o===t||R5.distPes3(o,t,altura(o),altura(t))<=10)}),r=R5.rolar('2d6');fx('estrondo',noChao(t.x,t.z),{tinta:'#d8c8ff'});al.forEach(function(o){fx('arcano_hit',peito(o))});
  log('A '+nome+' explode: '+r.total+' de energia em '+nomes(al)+'.');for(var i=0;i<al.length;i++)await dano(al[i],r.total,'energia',u,{magia:true});return}
 if(t.morto||t.hp<=0)return;
 if(k==='banimento'){if(!await salvaguarda(t,'car',cd,t.name+': salvaguarda contra a '+nome)){fx('runas',noChao(t.x,t.z),{tinta:'#c9a0ff',loop:false});poeEf(t,'banido',{fonte:u,dur:{n:1,u:t,quando:'fim'}});checaVisao()}return}
 if(k==='debilitante'){if(!await salvaguarda(t,'con',cd,t.name+': salvaguarda contra a '+nome))poeEf(t,'debilitado',{fonte:u,dur:{n:1,u:u,quando:'inicio'}});return}
 if(k==='sombria'){if(!await salvaguarda(t,'sab',cd,t.name+': salvaguarda contra a '+nome)){poeEf(t,'sombraSeta',{fonte:u,dur:{n:1,u:u,quando:'inicio'}});checaVisao()}return}
 if(k==='agarradora'){U.forEach(function(o){if(o.ef.agarradora&&o.ef.agarradora.fonte===u)tiraEf(o,'agarradora',o.name+' se livra dos espinhos: a flecha foi usada de novo.')});var ant=casas(t);poeEf(t,'agarradora',{fonte:u,cd:cd,dur:{n:10,u:u,quando:'inicio'}});mudaMov(t,ant);fx('imobilizar',noChao(t.x,t.z),{tinta:'#9ad06a'});return}
 if(k==='encantadora'){var cand=aliados(u).filter(function(o){return o!==u&&consciente(o)&&!dentro(o)&&R5.distPes3(o,t,altura(o),altura(t))<=30});if(!cand.length){log('Nenhum aliado a 9 m de '+t.name+': a flecha só fere.');return}
  var q=cand[0];if(cand.length>1&&!reaTeste)q=await escolheAlvoR(cand,nome,'Quem encanta '+t.name+'?','aliado');
  if(!await salvaguarda(t,'sab',cd,t.name+': salvaguarda contra a '+nome+' (enfeitiçar)'))poeEf(t,'enfeiticado',{fonte:q,soFonte:1,quebraDano:1,dur:{n:1,u:u,quando:'inicio'}})}}
/* Flecha Sedutora: "ends early if the chosen ally attacks the charmed target, deals damage to it, or forces it to make a saving throw" (o dano está em danoBase) */
function fimSeducao(t,quem,porque){var e=t.ef.enfeiticado;if(e&&e.soFonte&&e.fonte===quem&&!t.morto)tiraEf(t,'enfeiticado',t.name+' não está mais enfeitiçad'+oa(t)+': '+quem.name+' '+porque+'.')}
/* Buscadora e Perfurante: não há jogada de ataque; o alvo faz Destreza e sofre o dano da flecha e 1d6 (metade se passar). Usam um ataque da ação */
function alvosTiroDireto(u,k){var a=arcoDe(u);if(!a)return [];return inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&!enfeiticadoPor(u,o)&&R5.distPes3(u,o,altura(u),altura(o))<=(k==='busca'?a.distancia[1]:30)})}
/* Flecha Buscadora: "one creature you have seen in the past minute". Quem se escondeu há menos de 1 minuto também vale; escolhe-se pelo nome, no menu, para o mapa não mostrar onde está */
function buscaEscondidos(u){var a=arcoDe(u);return a?inimigos(u).filter(function(o){var e=o.ef.escondido;return e&&e.r!=null&&rodada-e.r<=10&&o.hp>0&&!dentro(o)&&!enfeiticadoPor(u,o)&&R5.distPes3(u,o,altura(u),altura(o))<=a.distancia[1]}):[]}
async function tiroDireto(u,t,k){var a=arcoDe(u),T=TIROS[k],cd=u.fi.cdTiro,pegos=[t];
 consomeAtaque(u,a);u.tiroUsado=true;u.rec.tiro--;contaAtaque(u,t);fimInvis(u,'ataca');fimSantuario(u,'ataca');delete u.ef.tiroArcano;olhar(u,t);await golpe(u);
 if(k==='perfurante'){var cel=B5.area({forma:'linha',tam:30,larg:5,de:'si'},{x:u.x,z:u.z},{x:t.x,z:t.z},V.COLS,V.ROWS);pegos=U.filter(function(o){return o!==u&&!o.morto&&!dentro(o)&&(o===t||cel.some(function(c){return c[0]===o.x&&c[1]===o.z}))})}
 await tiro('flecha',peito(u),peito(t));
 var r=R5.rolar(a.dano),x=R5.rolar('1d6'),tipoX=k==='busca'?'energia':'perfurante';
 log('<b>'+u.name+'</b> solta a '+T.nome+' em '+nomes(pegos)+': '+r.texto+' = '+r.total+' '+a.tipo+' + '+x.total+' '+tipoX+'. Tiros Arcanos restantes: '+u.rec.tiro+'.');
 for(var i=0;i<pegos.length;i++){var o=pegos[i],ok=await salvaguarda(o,'des',cd,o.name+': salvaguarda contra a '+T.nome),q1=ok?Math.floor(r.total/2):r.total,q2=ok?Math.floor(x.total/2):x.total;fx('golpe',peito(o));
  await dano(o,q1+q2,a.tipo,u,{partes:somaTipos([{tipo:a.tipo,q:q1},{tipo:tipoX,q:q2}]),comArma:true});if(k==='busca'&&!ok&&o.ef.escondido)revela(o,'A Flecha Buscadora mostra onde '+o.name+' está.')}
 painel(u)}
/* Flecha Agarradora: "the first time on each turn it moves 1 foot or more without teleporting" */
async function agarradoraFere(u){var e=u.ef.agarradora;if(!e)return;var marca=rodada+':'+U.indexOf(ativo);if(e.andou===marca)return;e.andou=marca;var r=R5.rolar('2d6');fx('golpe',peito(u));log('Os espinhos da Flecha Agarradora cortam <b>'+u.name+'</b>: '+r.total+' de dano cortante.');await dano(u,r.total,'cortante',e.fonte)}
/* "The target or any creature that can reach it can use its action to remove the brambles": o próprio ou quem está ao lado */
async function arrancaEspinhos(u,o){o=o||u;var e=o.ef.agarradora;u.acao=false;var rt=rolaTeste(u,'for',{per:'atletismo'}),b=perDe(u,'atletismo'),tot=rt.v+b;await mostra({titulo:u.name+' arranca os espinhos'+(o===u?'':' de '+o.name)+' (Atletismo)',linhas:[{rot:'Teste',chips:chipsD20(rt),resto:R5.sinal(b)+' = '+tot+' contra CD '+e.cd,fim:tot>=e.cd?'livre':'falhou',cls:tot>=e.cd?'ok':'no'}]});log('<b>'+u.name+'</b> puxa os espinhos'+(o===u?'':' de '+o.name)+': Atletismo '+txtTeste(u,rt,'atletismo',b)+' contra CD '+e.cd+' → '+(tot>=e.cd?'arranca':'não consegue')+'.');if(tot>=e.cd)tiraEf(o,'agarradora','<b>'+o.name+'</b> está livre dos espinhos.')}
/* Flecha Banidora: volta para a mesma casa, ou a livre mais perto */
function voltaDoBanimento(u){if(u.morto)return;if(U.some(function(o){return o!==u&&o.x===u.x&&o.z===u.z&&!o.morto&&!dentro(o)})||!casaLivre(u.x,u.z)){var best=null,bd=1e9;for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(casaLivre(x,z)&&!U.some(function(o){return o!==u&&o.x===x&&o.z===z&&!o.morto&&!dentro(o)})){var d=Math.hypot(x-u.x,z-u.z);if(d<bd){bd=d;best=[x,z]}}if(best){u.x=u.px=best[0];u.z=u.pz=best[1];u.py=H(u.x,u.z);cacheCam={k:'',c:null}}}
 log('<b>'+u.name+'</b> volta do banimento.');fx('runas',noChao(u.x,u.z),{tinta:'#c9a0ff',loop:false});checaVisao()}
/* etapa 10, 4ª parte: Psiônico (TCoE) e Cavaleiro Rúnico (TCoE) */
function nuvemNovo(r,c){return U.filter(function(o){return o!==c.atacante&&o!==c.alvo&&o!==r&&o.team!==r.team&&!o.morto&&o.hp>0&&!dentro(o)&&R5.distPes3(r,o,altura(r),altura(o))<=30&&ve(r,o)}).sort(function(a,b){return R5.distPes3(c.atacante,a,altura(c.atacante),altura(a))-R5.distPes3(c.atacante,b,altura(c.atacante),altura(b))})}
function teleAlvos(u){return aliados(u).filter(function(o){return o!==u&&!o.morto&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=30&&ve(u,o)&&teleCasas(u,o).length})}
function teleCasas(u,o){var L=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(casaLivre(x,z)&&!occVisto(x,z,u.team)&&R5.dist(o.x,o.z,x,z)*R5.PE_CASA<=30&&veLugar(u,x,z))L.push(chave(x,z));return L}   /* "an unoccupied space you can see": quem vê é o psiônico */
/* Movimento Telecinético: a ação move um aliado que quer até 9 m; uma vez por descanso curto de graça, depois gasta um dado psiônico */
async function telecinese(u,o){var k=await escolheCasaR(teleCasas(u,o),'Movimento Telecinético','Para onde vai '+o.name+'?');var p=k.split(',').map(Number);u.acao=false;if(u.rec.psiTele>0)u.rec.psiTele--;else u.rec.psi--;
 log('<b>'+u.name+'</b> move '+o.name+' com a mente.');await surgeEm(o,p[0],p[1],'reforco','#b9a0ff');painel(u);painel(o)}
/* põe o noutra casa de uma vez (Movimento Telecinético, teleportes): as áreas do lugar valem para quem chega; se havia alguém escondido lá, surge na casa livre ao lado e o revela */
async function surgeEm(o,x,z,fxn,tinta){var de={x:o.x,z:o.z},aur=auraAntes(o),pre=preparadosAntes(o),oc=occ(x,z);if(oc&&oc!==o){revela(oc,'<b>'+o.name+'</b> aparece onde <b>'+oc.name+'</b> se escondia.',o);var b=null,bd=1e9;for(var i=0;i<V.COLS;i++)for(var j=0;j<V.ROWS;j++)if(casaLivre(i,j)&&!occ(i,j)){var d=Math.hypot(i-x,j-z);if(d<bd){bd=d;b=[i,j]}}if(!b)return;x=b[0];z=b[1]}
 fx(fxn,fxn==='reforco'?pes(o):peito(o),{tinta:tinta});o.x=o.px=x;o.z=o.pz=z;o.py=H(x,z);await espera(60);fx(fxn,fxn==='reforco'?pes(o):peito(o),{tinta:tinta});cacheCam={k:'',c:null};visV++;checaVisao();checaAgarres(o);await chegaDeLonge(o,de,aur);await disparaPreparados(o,pre)}
/* etapa 10, 6ª parte: Arauto da Tempestade, Fera, Magia Selvagem e Furioso de Batalha */
var ARMAS_FERA={mordida:{nome:'Mordida',dado:'1d8',tipo:'perfurante',alcance:5},garras:{nome:'Garras',dado:'1d6',tipo:'cortante',alcance:5},cauda:{nome:'Cauda',dado:'1d8',tipo:'perfurante',alcance:10}};
var AMBIENTES={deserto:'Deserto (fogo em todos ao redor)',mar:'Mar (raio num alvo)',tundra:'Tundra (PV temporários)'};
async function furiaComeca(u){
 if(u.fi.fera){var k=await escolheOpcaoR('Forma da Fera','Que arma natural '+u.name+' ganha nesta Fúria?',[{v:'mordida',rot:'Mordida'},{v:'garras',rot:'Garras'},{v:'cauda',rot:'Cauda'}]),A=ARMAS_FERA[k],m=R5.mod(u.fi.atr.for);u.ef.furiaB.fera=k;
  u.fi.armas=[{id:'fera',nome:A.nome,fera:k,alcance:A.alcance,ataque:u.fi.prof+m,dano:A.dado+(m?R5.sinal(m):''),tipo:A.tipo,anim:'corpo',atkP:[{n:'Força',v:m},{n:'proficiência',v:u.fi.prof}]}].concat(u.fi.armas.filter(function(a){return !a.fera}));log('<b>'+u.name+'</b> ganha '+(k==='garras'?'garras':k==='cauda'?'uma cauda':'presas')+' de fera.')}
 if(u.fi.tempestade)await auraTempestade(u)
 if(u.fi.selvagemF)await surtoSelvagem(u)}
function furiaAcaba(u,e){tiraArmaSurto(u,e);if(u.fi.fera)u.fi.armas=u.fi.armas.filter(function(a){return !a.fera})}
/* garras: "Once on each of your turns when you attack with a claw using the Attack action, you can make one additional claw attack as part of the same action": o ataque a mais é só
   das garras (u.garraRest; temArma nega as outras armas quando só sobra ele). mordida: "when you damage a creature with this bite, you regain ... hit points equal to your
   proficiency bonus, provided you have less than half your hit points when you hit" */
function golpeFera(u,k){if(k==='mordida'&&!u.mordidaUsada&&u===ativo){u.mordidaUsada=true;log('A mordida devolve '+u.fi.fera.forma+' PV a <b>'+u.name+'</b>.');cura(u,u.fi.fera.forma,u,true)}
 if(k==='garras'&&!u.garraExtra&&u===ativo){u.garraExtra=true;u.garraRest=true;u.ataquesRest=(u.ataquesRest||0)+1;log('<b>'+u.name+'</b> ganha mais um ataque com as garras.')}}
function soGarras(u){return !!u.garraRest&&u.ataquesRest===1&&!u.acao&&!u.acaoExtra}   /* o único ataque que sobra é o das garras */
function naAuraT(u,r){return U.filter(function(o){return o!==u&&!o.morto&&!dentro(o)&&(o.hp>0||o.team==='a')&&R5.distPes3(u,o,altura(u),altura(o))<=(r||10)&&visaoP(u.x,u.z,u.alt,o.x,o.z,o.alt,false)>0})}   /* "but not through total cover" */
/* Aura da Tempestade: ao entrar em Fúria e, depois, como ação bônus em cada turno */
async function auraTempestade(u){var T=u.fi.tempestade,amb=T.amb,L=naAuraT(u),nv=T.nv;
 areaDe(u.x,u.z,10).forEach(function(c,i){if(i%3===0)setTimeout(function(){fx('nevoa',noChao(c[0],c[1]),{tinta:amb==='deserto'?'#ffb070':amb==='mar'?'#90c8ff':'#d8f0ff'})},i*25)});
 if(amb==='deserto'){var q=nv>=20?6:nv>=15?5:nv>=10?4:nv>=5?3:2;log('A aura do deserto de <b>'+u.name+'</b> queima: '+q+' de fogo em '+(nomes(L)||'ninguém')+'.');for(var i=0;i<L.length;i++){fx('fogo_hit',peito(L[i]));await dano(L[i],q,'fogo',u)}}
 else if(amb==='mar'){var al=L.filter(function(o){return o.team!==u.team&&o.hp>0&&ve(u,o)});if(!al.length){log('A aura do mar de <b>'+u.name+'</b> não tem alvo.');return}
  var t=al[0];if(al.length>1&&!reaTeste)t=await escolheAlvoR(al,'Aura do mar','Em quem cai o raio?','alvo');var r=R5.rolar(nv>=20?'4d6':nv>=15?'3d6':nv>=10?'2d6':'1d6'),ok=await salvaguarda(t,'des',T.cd,t.name+': salvaguarda contra o raio da aura');fx('choque',peito(t));await dano(t,ok?Math.floor(r.total/2):r.total,'elétrico',u)}
 else{var pv=nv>=20?6:nv>=15?5:nv>=10?4:nv>=5?3:2;aliados(u).filter(function(o){return o===u||L.indexOf(o)>=0}).forEach(function(o){fx('gelo_hit',peito(o));poePVT(o,pv,null,'Aura da tundra')})}}
/* Magia Selvagem: d8 ao entrar em Fúria */
var TXT_SURTO=['','sombras devoradoras: inimigos a 9 m fazem Constituição ou sofrem 1d12 necrótico; ganha 1d12 PV temporários','teleporte: até 9 m agora e, a cada turno, com a ação bônus','um espírito surge junto de um inimigo e explode no fim do turno (1d6 de energia em quem estiver a 1,5 m dele, Destreza); a cada turno, outro com a ação bônus','uma arma na mão causa dano de energia, fica leve, pode ser arremessada (6 m, até 18 m) e volta à mão no fim do turno','quem acertar você sofre 1d6 de energia','aura protetora: +1 de CA para você e aliados a 3 m','cipós: o chão a 4,5 m vira terreno difícil para os inimigos','um raio de luz: Constituição ou 1d6 radiante e cego até o próximo turno; agora e, a cada turno, com a ação bônus'];
async function surtoSelvagem(u){var d=R5.d(8),cd=u.fi.selvagemF.cd;u.ef.furiaB.surto=d;flutua(u,'surto '+d,'#e0a0ff');log('Surto Selvagem de <b>'+u.name+'</b> ('+d+' no d8): '+TXT_SURTO[d]+'.');fx('runas',noChao(u.x,u.z),{tinta:'#e0a0ff',loop:false});
 if(d===1){var L=inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=30&&ve(u,o)}),r=R5.rolar('1d12');for(var i=0;i<L.length;i++)if(!await salvaguarda(L[i],'con',cd,L[i].name+': salvaguarda contra o surto'))await dano(L[i],r.total,'necrótico',u);poePVT(u,R5.d(12),null,'Surto Selvagem')}
 if(d===2)await teleSelvagem(u);
 if(d===3)await chamaEspirito(u);
 if(d===4)await armaSurto(u);
 if(d===8){var R8=alvosRaioSelvagem(u);if(!R8.length)log('Ninguém à vista a 9 m: o raio de luz não acha alvo.');else await raioSelvagem(u,R8.length>1&&!reaTeste?await escolheAlvoR(R8,'Raio de luz','Em quem cai o raio?','alvo'):R8[0])}}
function alvosRaioSelvagem(u){return inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&R5.distPes3(u,o,altura(u),altura(o))<=30&&ve(u,o)&&linhaDeVisao(u,o)})}
/* 4: "one weapon of your choice that you are holding ... damage type changes to force, and it gains the light and thrown properties (20/60) ... reappears in your hand at the end of
   the current turn". A arma vira outra na ficha até a Fúria acabar; a original sai da lista (ou uma, quando são várias iguais) */
async function armaSurto(u){var L=u.fi.armas.filter(function(a){return armaFabricada(a)&&!a.surto&&temArma(u,a)});if(!L.length){log('<b>'+u.name+'</b> não tem arma na mão: o surto não pega em nada.');return}
 var id=L.length>1?await escolheOpcaoR('Surto Selvagem','Que arma recebe a magia?',L.map(function(a){return {v:a.id,rot:a.nome,ic:'espada'}})):L[0].id,a=L.filter(function(x){return x.id===id})[0];
 var ar=a.arremesso||[0,0],n=Object.assign({},a,{id:'arma-surto',nome:a.nome+' (energia)',tipo:'energia',surto:a.id,leve:a.duasMaos?a.leve:1,consome:0,qtd:1});if(!a.distancia)n.arremesso=[Math.max(20,ar[0]),Math.max(60,ar[1])];if(!n.danoOff)n.danoOff=a.dano.replace(/[+-]\d+$/,'');if(a.danoUma){n.danoUma=a.danoUma;n.danoDuas=a.danoDuas}delete n._uma;
 if(a.consome)u.qtd[a.id]=Math.max(0,(u.qtd[a.id]||1)-1);u.fi.armas=[n].concat(u.fi.armas.filter(function(x){return x!==a||a.consome}));u.ef.furiaB.arma={a:a,i:a.consome?1:0};log('A magia selvagem entra em '+a.nome.toLowerCase()+' de <b>'+u.name+'</b>.')}
function tiraArmaSurto(u,e){var x=e&&e.arma;if(!x)return;u.fi.armas=(x.i?[]:[x.a]).concat(u.fi.armas.filter(function(a){return a.id!=='arma-surto'}));if(x.i)u.qtd[x.a.id]=(u.qtd[x.a.id]||0)+1;if(u.largadas)delete u.largadas['arma-surto'];voltaArmaSurto(u,1);if(u.ultArma&&u.ultArma.id==='arma-surto')u.ultArma=x.a}
/* fim de um turno: a arma do surto que saiu da mão reaparece nela */
function voltaArmaSurto(u,mudo){for(var i=CHAO.length-1;i>=0;i--)if(CHAO[i].dono===u&&CHAO[i].arma.id==='arma-surto')CHAO.splice(i,1);if(u.largadas&&u.largadas['arma-surto']){delete u.largadas['arma-surto'];if(!mudo)log('A arma de <b>'+u.name+'</b> reaparece na mão '+(fem(u)?'dela':'dele')+' (Surto Selvagem).')}}
/* 3: "an intangible spirit ... appears within 5 feet of one creature of your choice that you can see within 30 feet of you": a casa do espírito é escolhida ao invocar (as melhores
   primeiro: mais inimigos e menos amigos a 1,5 m) */
async function chamaEspirito(u){var al=alvosRaioSelvagem(u);if(!al.length){log('Ninguém à vista a 9 m: o espírito não aparece.');return}var L={};
 al.forEach(function(o){for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++){var x=o.x+i,z=o.z+j;if(x<0||z<0||x>=V.COLS||z>=V.ROWS||Math.abs(H(x,z)-altura(o))*R5.PE_NIVEL>5||L[chave(x,z)]!=null)continue;L[chave(x,z)]=pertoEspirito(x,z).reduce(function(s,q){return s+(q.team===u.team?-2:ocultoDe(q,u.team)?0:1)},0)}});
 var ks=Object.keys(L).sort(function(a,b){return L[b]-L[a]}),k=await escolheCasaR(ks,'Espírito selvagem','Onde ele surge? No fim do turno explode e pega todos a 1,5 m dele, amigos também.',function(x,z){return 'pega '+(nomes(pertoEspirito(x,z).filter(function(q){return !ocultoDe(q,u.team)}))||'ninguém')}),p=k.split(',').map(Number);
 u.ef.furiaB.espirito={x:p[0],z:p[1]};fx('globo',noChao(p[0],p[1]),{tinta:'#e0a0ff',loop:false});log('Um espírito aparece e explode no fim do turno de '+u.name+'.')}
function pertoEspirito(x,z){return U.filter(function(o){return !o.morto&&!dentro(o)&&(o.hp>0||o.team==='a')&&R5.adjacente({x:x,z:z},o,H(x,z),altura(o))||(!o.morto&&!dentro(o)&&o.x===x&&o.z===z)})}
/* casas livres à vista, até alc pés: as dos teleportes de classe e de raça (a regra é a de casaTeleporte) */
function casasTele(u,alc){var L=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(!(x===u.x&&z===u.z)&&casaTeleporte(u,{alcance:alc},x,z))L.push(chave(x,z));return L}
async function teleSelvagem(u){var L=casasTele(u,30);if(!L.length)return;
 var k=await escolheCasaR(L,'Teleporte selvagem','Para onde?'),p=k.split(',').map(Number);log('<b>'+u.name+'</b> se teleporta.');await surgeEm(u,p[0],p[1],'arcano_hit','#e0a0ff');painel(u)}
/* "At the end of the current turn, the spirit explodes, and each creature within 5 feet of it must succeed on a Dexterity saving throw or take 1d6 force damage": o bárbaro também */
async function espiritoSelvagem(u,e){var r=R5.rolar('1d6'),L=pertoEspirito(e.x,e.z);fx('estrondo',noChao(e.x,e.z),{tinta:'#e0a0ff'});log('O espírito de <b>'+u.name+'</b> explode: '+r.total+' de energia em quem falhar na Destreza ('+(nomes(L)||'ninguém por perto')+').');
 for(var i=0;i<L.length;i++)if(!await salvaguarda(L[i],'des',u.fi.selvagemF.cd,L[i].name+': salvaguarda contra o espírito'))await dano(L[i],r.total,'energia',u)}
async function raioSelvagem(u,t){var cd=u.fi.selvagemF.cd;await tiro('luz',peito(u),peito(t));fx('luz_hit',peito(t));if(!await salvaguarda(t,'con',cd,t.name+': salvaguarda contra o raio de luz')){await dano(t,R5.rolar('1d6').total,'radiante',u);if(!t.morto&&t.hp>0){poeEf(t,'cego',{fonte:u,dur:{n:1,u:u,quando:'inicio'}});checaVisao()}}}
function auraSelvagem(u){return U.some(function(o){return o.team===u.team&&o.ef.furiaB&&o.ef.furiaB.surto===6&&consciente(o)&&(o===u||R5.distPes3(o,u,altura(o),altura(u))<=10)})}
/* Furioso de Batalha: espinhos da armadura como ataque bônus em Fúria (1d4 + Força) */
function armaEspinhos(u){var m=R5.mod(u.fi.atr.for);return {id:'espinhosArm',nome:'Espinhos da armadura',alcance:5,ataque:u.fi.prof+m,dano:'1d4'+(m?R5.sinal(m):''),tipo:'perfurante',anim:'corpo'}}
/* tipo que Absorver Elementos pega: o maior dano de ácido, frio, fogo, elétrico ou trovejante */
var ELEM={'ácido':1,frio:1,fogo:1,'elétrico':1,trovejante:1},TINTA_EL={'ácido':'#b6f07a',frio:'#a8dcff',fogo:'#ffb070','elétrico':'#fff08a',trovejante:'#c8c0ff'};
function absorvivel(c){var m=null;(c.partes||[]).forEach(function(p){if(p.q>0&&ELEM[p.tipo]&&(!m||p.q>m.q))m=p});return m}
function txtEspaco(r,id){var e=espacoDe(r,id),s=r.slots[e]-1;return 'Gasta um espaço de '+e+'º círculo ('+(s?'sobra'+(s>1?'m ':' ')+s:'não sobra nenhum')+').'}
/* chama as reações de um momento, na ordem da iniciativa; devolve as que foram usadas */
REACOES.golpeDirigido=Object.assign({},REACOES.golpeGuiado,{nome:'Golpe Dirigido',tem:function(u){return !!(u.fi.dom&&u.fi.dom.k==='guerra'&&u.rec.canalizar!=null)}});
async function reage(mom,c){var usou=[],L=[],ord=ORDEM.length?ORDEM:U;
 ord.forEach(function(r){reacoesDe(r).forEach(function(k){if(momsDe(REACOES[k]).indexOf(mom)>=0)L.push([r,k])})});
 for(var i=0;i<L.length;i++){var r=L[i][0],k=L[i][1],R=REACOES[k];
  var livreR=function(){return R.livre?podeAgir(r)&&!dentro(r):reacaoLivre(r)};   /* livre: decisão sem custo de reação (Golpe Guiado) */
  if(!livreR()||!R.pode(r,c)||(R.vale&&!R.vale(r,c)))continue;
  var aj=ajusteDe(r,k);if(aj==='nunca')continue;
  var sim=aj==='sempre'||reaTeste==='sempre'||(reaTeste!=='nunca'&&await perguntaReacao(r,k,c,mom));
  var ceA=r.circEsc;if(R.magia&&typeof sim==='number')r.circEsc={id:R.magia,c:sim};
  if(!sim||!livreR()||!R.pode(r,c)){r.circEsc=ceA;continue}
  if(!R.livre)r.reacao=false;orderBar();if(r===sel||r===ativo)painel(r);var cPa=R.magia?espacoDe(r,R.magia):0;try{await R.usa(r,c)}finally{r.circEsc=ceA}usou.push(k);if(cPa)protecaoArcana(r,(catMagia(MG[R.magia])||[])[3],cPa);   /* Escudo Arcano, Absorver Elementos e Contramágica também são abjurações */
 }
 return usou}
/* magia de reação que melhora em círculo maior (Repreensão Infernal, Absorver Elementos): um botão por círculo; o primeiro (o menor) é o Usar */
function botoesUsar(r,R){var cs=R.magia&&MAIS_CIRCULO[R.magia]?circulosPossiveis(r,R.magia):[];
 if(cs.length<2)return '<button class="ci ok" data-r="sim">'+ic('ok')+'Usar</button>';
 return cs.map(function(c,i){var g=ganhoCirculo(r,R.magia,c);return '<button class="ci'+(i?'':' ok')+'" '+(i?'data-c="'+c+'"':'data-r="sim"')+' title="'+(g||'o círculo da magia').replace(/"/g,'&quot;')+'">'+(i?'':ic('ok'))+'Usar no '+c+'º</button>'}).join('')}
/* a pergunta, como no Baldur's Gate 3: o que aconteceu, o que a reação faria, Usar ou Não usar */
var reageEl=$('#reage'),reageFim=null;
function perguntaReacao(r,k,c,mom){var R=REACOES[k];return new Promise(function(res){
 var pedeEra=!$('#pede').hidden;$('#pede').hidden=true;dica.hidden=true;
 reageEl.innerHTML='<div class="tx"><div class="tt">'+(R.livre?'':'<i class="cu r"></i>Reação de ')+r.name+' · '+MOMENTOS[mom||momsDe(R)[0]]+'</div><div class="ms">'+R.diz(r,c)+'</div><div class="pv"><b>'+R.nome+':</b> '+R.prev(r,c)+'</div></div>'+
  '<div class="bt">'+botoesUsar(r,R)+'<button class="ci" data-r="nao">'+ic('x')+'Não usar</button></div>';
 reageEl.classList.toggle('muitos',!!reageEl.querySelector('[data-c]'));reageEl.hidden=false;arranjo();
 function fim(sim){if(!reageFim)return;reageFim=null;reageEl.hidden=true;reageEl.innerHTML='';if(pedeEra&&modo)$('#pede').hidden=false;arranjo();
  if(!sim)log('<b>'+r.name+'</b> não usa '+R.nome+'.');res(sim)}
 reageFim=fim;
 reageEl.querySelector('[data-r=sim]').onclick=function(){fim(true)};
 reageEl.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){fim(+b.dataset.c)}});
 reageEl.querySelector('[data-r=nao]').onclick=function(){fim(false)};
 try{reageEl.querySelector('[data-r=sim]').focus({preventScroll:true})}catch(x){}
})}
/* ponto de uma magia de área solta na reação: toque no mapa escolhe (começa no inimigo que chegou), Soltar aqui confirma */
var pontoR=null,areaR=null;
function areaPreparada(mg){return mg.alvo==='ponto'||mg.alvo==='direcao'}
function pontoValidoR(r,mg,p){if(mg.alvo==='direcao')return !(p[0]===r.x&&p[1]===r.z);return R5.distPes3(r,{x:p[0],z:p[1]},altura(r),H(p[0],p[1]))<=mg.alcance}
function desenhaAreaR(r,mg,p){if(areaR){marcas.remove(areaR);areaR=null}if(!p)return [];areaR=new T.Group();var cel=celulas(r,mg,p);
 cel.forEach(function(q){var a=new T.Mesh(tileGeo(q[0],q[1],.03),MAT.area[0]);a.renderOrder=3;areaR.add(a)});marcas.add(areaR);
 return U.filter(function(o){return !o.morto&&!ocultoDe(o,r.team)&&!(mg.alvo==='direcao'&&o===r)&&cel.some(function(q){return q[0]===o.x&&q[1]===o.z})})}
function escolhePontoReacao(r,mg,o){return new Promise(function(res){
 var p=pontoValidoR(r,mg,[o.x,o.z])?[o.x,o.z]:null,pedeEra=!$('#pede').hidden;$('#pede').hidden=true;dica.hidden=true;focus(o);
 function desenha(){var n=desenhaAreaR(r,mg,p),fe=n.filter(function(x){return x.team===r.team});
  reageEl.innerHTML='<div class="tx"><div class="tt"><i class="cu r"></i>Reação de '+r.name+' · '+mg.nome+'</div><div class="ms">Toque no mapa '+(mg.alvo==='direcao'?'na direção':'onde fica o centro')+' da área ('+(mg.area?B5.nomeArea(mg.area):'raio de '+R5.m(mg.raio))+(mg.alvo==='ponto'?', até '+R5.m(mg.alcance):'')+').</div>'+
   '<div class="pv'+(fe.length?' no':'')+'">'+(p?n.length+' na área: '+(n.map(function(x){return x.name}).join(', ')||'ninguém')+(fe.length?' (inclui aliados)':''):'Escolha um ponto ao alcance.')+'</div></div>'+
   '<div class="bt"><button class="ci ok" data-r="sim"'+(p?'':' disabled')+'>'+ic('ok')+'Soltar aqui</button><button class="ci" data-r="nao">'+ic('x')+'Não soltar</button></div>';
  reageEl.querySelector('[data-r=sim]').onclick=function(){if(p)fim(p)};reageEl.querySelector('[data-r=nao]').onclick=function(){fim(null)};reageEl.hidden=false;arranjo()}
 function fim(v){if(!pontoR)return;pontoR=null;reageFim=null;desenhaAreaR(null);reageEl.hidden=true;reageEl.innerHTML='';if(pedeEra&&modo)$('#pede').hidden=false;arranjo();res(v)}
 pontoR={toca:function(k){var t=k.u?[k.u.x,k.u.z]:k.t;if(t&&pontoValidoR(r,mg,t)){p=t;desenha()}}};
 reageFim=function(x){if(x===false)fim(null);else if(p)fim(p)};desenha()})}
document.addEventListener('keydown',function(e){if(!reageFim)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();reageFim(false)}else if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();reageFim(true)}},true);
/* ======================================================= criaturas (etapa 5)
   Fichas do SRD 5.1 em criaturas.js (geradas por gera_criaturas.py). Só entram no combate as que têm todas as
   regras feitas (sem `faltam`). O desenho é um marcador provisório (disco em pixel art com as iniciais), até os
   sprites do PixelLab passarem pelo Gabriel. Criatura chega a 0 PV e morre (não faz salvaguarda contra a morte). */
var LETRA3={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111101101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111'};
var RAIO_TAM={MI:6,P:8,M:10,G:14,E:18},SOMBRA_TAM={MI:.36,P:.5,M:.62,G:.86,E:1.05};
function iniciais(nome){var w=nome.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/\(.*\)/,'').split(/[\s-]+/).filter(Boolean);return (w.length>1?w[0][0]+w[1][0]:w[0].slice(0,2)).replace(/[^A-Z]/g,'')}
function folhaMarcador(fi){var r=RAIO_TAM[fi.tam]||10,mv=fi.mortoVivo,cor=mv?['#3a3630','#b9b3a0','#e2dccb']:['#2a1c12','#7d5f3d','#a8845a'],txt=iniciais(fi.nome);
 var c=document.createElement('canvas');c.width=6*64;c.height=10*64;var g=c.getContext('2d');
 function token(col,row,dx,dy,o){var cx=col*64+32+dx,cy=row*64+49-r+dy,sy=o&&o.achata?.45:1;
  for(var y=-r-1;y<=r+1;y++)for(var x=-r-1;x<=r+1;x++){var d=x*x+(y/sy)*(y/sy);if(d>(r+1)*(r+1))continue;var ext=d>r*r-r;
   g.fillStyle=o&&o.flash?(ext?'#5a1010':'#ffd0c8'):ext?cor[0]:(y<-r*.3&&x<r*.3?cor[2]:cor[1]);g.fillRect(cx+x,cy+(o&&o.achata?Math.round(y*.45)+Math.round(r*.55):y),1,1)}
  if(o&&o.achata)return;var w=txt.length*4-1,x0=cx-Math.floor(w/2),y0=cy-2;
  for(var i=0;i<txt.length;i++){var gl=LETRA3[txt[i]]||'';for(var p=0;p<15;p++)if(gl[p]==='1'){var px=x0+i*4+p%3,py=y0+Math.floor(p/3);g.fillStyle=cor[0];g.fillRect(px+1,py+1,1,1);g.fillStyle='#fff3da';g.fillRect(px,py,1,1)}}}
 [0,1].forEach(function(d){token(0,0+d,0,0);token(1,0+d,0,-1);
  [0,-2,-3,-1].forEach(function(dy,k){token(k,2+d,0,dy)});
  [0,2,4,1].forEach(function(dx,k){token(k,4+d,dx,0)});
  token(0,6+d,0,0,{flash:1});token(1,6+d,-1,0,{flash:1});token(2,6+d,0,0);
  token(0,8+d,0,0,{achata:1})});
 var f={n:{idle:2,walk:4,atk:4,hurt:3,ko:1},dur:{idle:[420,420],walk:[110,110,110,110],atk:[100,100,110,170],hurt:[90,110,120],ko:[150]},top:49-2*r-1,por:[21,49-r-11],marcador:1};
 fatiaFolha(f,c);return f}
var NUM_CR={};
function casaLivreCriatura(fi,x,z){if(x<0||z<0||x>=V.COLS||z>=V.ROWS)return false;var t=M[x][z];return !t.tree&&!t.barrel&&((t.walk&&(fi.desloc>0||fi.voo))||(t.water&&(fi.nado||fi.voo)))&&!occ(x,z)}
function poeCriatura(k,x,z,time,opt){zeraJogadas();var base=opt&&opt.ficha||R5.CRIATURAS[k];if(!base||base.faltam||!casaLivreCriatura(base,x,z))return null;
 var fi=JSON.parse(JSON.stringify(base));fi.time=time;fi.id=k;if(opt&&opt.familiar){fi.armas=[];fi.multi=[];fi.extra=1}var n=opt&&opt.familiar?1:(NUM_CR[k]=(NUM_CR[k]||0)+1),nome=opt&&opt.nome||fi.nome+(n>1?' '+String.fromCharCode(64+n):'');
 if(!FOLHAS[k])FOLHAS[k]=folhaMarcador(fi);
 var u={id:k,fi:fi,slot:null,F:FOLHAS[k],name:nome,cls:fi.classe,team:time,x:x,z:z,f:time==='a'?[1,0]:[0,1],i:U.length,hp:fi.pv,hpMax:fi.pv,ef:{},rec:{},slots:{},slotsMax:{},
  mortes:{s:0,f:0},pvt:0,dv:0,turnoNum:0,reacao:true,anim:'idle',t0:0,cur:{an:'idle',d:'DL',k:0},phase:U.length*137,criatura:1};if(opt&&opt.familiar){u.familiar=opt.familiar;u.cls='Familiar de '+opt.familiar.name}
 vesteSprite(u);u.mat=new T.SpriteMaterial({map:u.tx.idle.DL[0],alphaTest:.5});u.spr=new T.Sprite(u.mat);u.spr.center.set(.5,PES);u.spr.scale.set(SW,SH,1);u.spr.userData.u=u;u.spr.renderOrder=2;scene.add(u.spr);
 var sz=SOMBRA_TAM[fi.tam]||.62;u.sh=new T.Mesh(new T.PlaneGeometry(sz,sz),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));u.sh.rotation.x=-Math.PI/2;scene.add(u.sh);
 u.px=u.x;u.pz=u.z;u.py=H(u.x,u.z);defAlt(u,medeAlt(u.F));u.op=1;u.nivel={value:1};pontilha(u.mat,u.nivel,u.aura=novaAura());iniciaQtd(u);
 if(fi.voo)u.ef.voo={pes:fi.voo,nat:1};
 if(fi.tinta)u.rec.tinta=1;
 u.busto=retrato(u,24,2);u.rosto=retrato(u,18,1);u.por=u.busto;poeLuzMat(u.mat,true);U.push(u);
 /* entra na iniciativa (d20 + Destreza) sem tirar a vez de quem está agindo */
 if(prep||(opt&&opt.semIni)){checaVisao();cacheCam={k:'',c:null};log(opt&&opt.familiar?'<b>'+nome+'</b> está ao lado de '+opt.familiar.name+'.':'<b>'+nome+'</b> entra na batalha '+(time==='a'?'do lado dos heróis':'contra os heróis')+' (a iniciativa sai quando a batalha começar).');return u}   /* na preparação, a iniciativa é rolada com a de todos */
 if(opt&&opt.depoisDe){var dn=opt.depoisDe,atD=ORDEM[turnoI];u.invocado=dn;u.ini=dn.ini;u.iniD=dn.iniD;ORDEM.splice(ORDEM.indexOf(dn)+1,0,u);if(atD)turnoI=ORDEM.indexOf(atD);checaVisao();cacheCam={k:'',c:null};orderBar();log('<b>'+nome+'</b> aparece e age logo depois de '+dn.name+'.');return u}
 var r=R5.d(20);u.ini=r+fi.ini;u.iniD=r;var at=ORDEM[turnoI],j=0;while(j<ORDEM.length&&(ORDEM[j].ini>u.ini||(ORDEM[j].ini===u.ini&&ORDEM[j].fi.atr.des>=fi.atr.des)))j++;ORDEM.splice(j,0,u);if(at)turnoI=ORDEM.indexOf(at);
 checaVisao();cacheCam={k:'',c:null};orderBar();log('<b>'+nome+'</b> entra na batalha '+(time==='a'?'do lado dos heróis':'contra os heróis')+' (iniciativa '+r+R5.sinal(fi.ini)+' = '+u.ini+').');return u}
/* ======================================================= Encontrar Familiar (etapa 7, 63ª magia)
   Ritual de 1 hora: a forma é escolhida na tela de preparação e o familiar entra do lado dos heróis, com a vez dele na
   iniciativa. Não ataca, mas anda, Ajuda, Esquiva, Desengaja, Corre e se Esconde. Entrega magias de toque do mago (a até 30 m
   dele, gastando a reação do familiar): a jogada de ataque é do mago, a casa de onde sai o toque é a do familiar.
   Chegando a 0 PV, some (volta ao outro plano); chamar de novo é outro ritual. Os heróis só caem quando ninguém além dele está de pé. */
var FAMILIARES=['cr_cat','cr_owl','cr_bat','cr_frog','cr_rat','cr_raven','cr_spider','cr_lizard','cr_octopus','cr_sea_horse'];
function familiarDe(u){var f=u.familiarU;return f&&!f.morto&&f.hp>0&&!f.fora?f:null}
function ehToque(mg){return (mg.alcance||5)<=5&&(mg.alvo==='inimigo'||mg.alvo==='aliado'||mg.alvo==='aliados')&&!mg.area&&!mg.raio}
/* o familiar que pode entregar esta magia agora: reação livre, consciente, a até 30 m de quem conjura */
function familiarPara(u,mg){if(!ehToque(mg))return null;var f=familiarDe(u);if(!f||!f.reacao||f.ef.semReacao||!podeAgir(f)||dentro(f))return null;
 return R5.distPes3(u,f,altura(u),altura(f))<=100?f:null}
function casaParaFamiliar(dono,k,naPrep){var b=R5.CRIATURAS[k],agua=!!b.nado&&!b.desloc&&!b.voo,best=null;
 for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){if(!casaLivreCriatura(b,x,z))continue;if(naPrep&&!agua&&!prepZona(x,z))continue;
  var d=R5.dist(dono.x,dono.z,x,z);if(agua&&d>6)continue;if(!best||d<best[2]||(d===best[2]&&x+z<best[0]+best[1]))best=[x,z,d]}
 return best?[best[0],best[1]]:null}
function tiraFamiliar(dono){var f=dono.familiarU;dono.familiarU=null;dono.famForma=null;if(!f)return;
 var i=U.indexOf(f);if(i<0)return;var j=ORDEM.indexOf(f);if(j>=0){if(j<turnoI)turnoI--;ORDEM.splice(j,1)}
 scene.remove(f.spr);scene.remove(f.sh);U.splice(i,1);U.forEach(function(o,n){o.i=n});checaVisao();orderBar()}
function poeFamiliar(dono,k,cel){tiraFamiliar(dono);var c=cel||casaParaFamiliar(dono,k,!!prep);if(!c)return null;
 var b=R5.CRIATURAS[k],f=poeCriatura(k,c[0],c[1],'a',{familiar:dono,nome:b.nome+' de '+dono.name,semIni:true});if(!f)return null;
 olhar(f,dono);dono.familiarU=f;dono.famForma=k;return f}
/* Opções → Pôr criatura: lista das fichas do SRD (as que faltam regra aparecem apagadas, com o que falta) e a casa no mapa */
var ladoCr='b';
function listaCriaturas(){var C=R5.CRIATURAS,ks=Object.keys(C).sort(function(a,b){return (C[a].mortoVivo?1:0)-(C[b].mortoVivo?1:0)||C[a].nd-C[b].nd||C[a].nome.localeCompare(C[b].nome)}),grupos={},ordem=[];
 ks.forEach(function(k){var g=C[k].mortoVivo?'Mortos-vivos':'Feras · ND '+({0.125:'1/8',0.25:'1/4',0.5:'1/2'}[C[k].nd]||C[k].nd);if(!grupos[g]){grupos[g]=[];ordem.push(g)}grupos[g].push(k)});
 var pr=ks.filter(function(k){return !C[k].faltam}).length;
 var h='<button class="ic fx" id="fxF" aria-label="Fechar" title="Fechar (Esc)">'+ic('x')+'</button><div class="cab2"><div class="cn"><h2>Pôr criatura</h2><p class="cl2">Fichas do SRD 5.1 · '+pr+' de '+ks.length+' prontas para o combate</p></div></div>';
 h+='<p class="tx">O desenho é um marcador provisório até os sprites ficarem prontos. As apagadas ainda dependem de uma regra que não entrou.</p><div class="cx lado" role="group" aria-label="Lado"><button type="button" data-lado="b" aria-pressed="'+(ladoCr==='b')+'">Contra os heróis</button><button type="button" data-lado="a" aria-pressed="'+(ladoCr==='a')+'">Do lado dos heróis</button></div>';
 h+='<div class="grade cri">'+ordem.map(function(g){return '<div class="bloco"><h3>'+g+'</h3><ul class="lis mg">'+grupos[g].map(function(k){var f=C[k],dl=[R5.m(f.desloc)].concat(f.voo?['voo '+R5.m(f.voo)]:[],f.nado?['natação '+R5.m(f.nado)]:[],f.escalada?['escalada '+R5.m(f.escalada)]:[]).join(', ');
  return '<li><button type="button" class="pcr" data-k="'+k+'"'+(f.faltam?' disabled':'')+'><b class="nm">'+f.nome+'</b><span class="mt">PV '+f.pv+' · CA '+f.ca+' · '+dl+'</span>'+(f.faltam?'<span class="mt">Falta: '+f.faltam.join('; ')+'</span>':'')+'</button></li>'}).join('')+'</ul></div>'}).join('')+'</div>';
 return h}
function abreCriaturas(){if(busy){log('Espere a jogada terminar para pôr uma criatura.');return}fichaDe=null;fichaC.className='fc placa';fichaC.innerHTML=listaCriaturas();fundoF.hidden=false;$('#fxF').onclick=fechaFicha;
 [].forEach.call(fichaC.querySelectorAll('[data-lado]'),function(b){b.onclick=function(){ladoCr=b.dataset.lado;[].forEach.call(b.parentNode.children,function(o){o.setAttribute('aria-pressed',String(o===b))})}});
 [].forEach.call(fichaC.querySelectorAll('.pcr'),function(b){b.onclick=function(){fechaFicha();fechaPop&&fechaPop();escolheCasaCriatura(b.dataset.k,ladoCr)}});fichaC.scrollTop=0}
function escolheCasaCriatura(k,time){var fi=R5.CRIATURAS[k],p=null,pedeEra=!$('#pede').hidden;$('#pede').hidden=true;dica.hidden=true;
 function desenha(){limpaMarcas();if(p)marca(p[0],p[1],time==='a'?'aliado':'alvo');
  reageEl.innerHTML='<div class="tx"><div class="tt">Pôr criatura · '+fi.nome+'</div><div class="ms">Toque numa casa livre do mapa ('+(time==='a'?'do lado dos heróis':'contra os heróis')+').</div><div class="pv">'+(p?'Na casa escolhida; confirme.':'Nenhuma casa escolhida.')+'</div></div>'+
   '<div class="bt"><button class="ci ok" data-r="sim"'+(p?'':' disabled')+'>'+ic('ok')+'Pôr aqui</button><button class="ci" data-r="nao">'+ic('x')+'Cancelar</button></div>';
  reageEl.querySelector('[data-r=sim]').onclick=function(){if(p)fim(p)};reageEl.querySelector('[data-r=nao]').onclick=function(){fim(null)};reageEl.hidden=false;arranjo()}
 function fim(v){if(!pontoR)return;pontoR=null;reageFim=null;limpaMarcas();reageEl.hidden=true;reageEl.innerHTML='';arranjo();
  if(v){var u=poeCriatura(k,v[0],v[1],time);if(u){painel(u);focus(u)}}if(prep){prepPinta();return}if(ativo&&!busy){if(pedeEra&&modo)$('#pede').hidden=false;if(modo)entraModo(modo);else desenhaMenu()}}
 pontoR={toca:function(kk){var t=kk.u?null:kk.t;if(t&&casaLivreCriatura(fi,t[0],t[1])){p=t;desenha()}}};reageFim=function(x){if(x===false)fim(null);else if(p)fim(p)};desenha()}
/* Opções → Pôr objeto (mestre): uma pedra solta numa casa do mapa (a Catapulta arremessa; as Mãos Mágicas levam) */
function casaObjetoOk(x,z){var t=M[x][z];return !!(t.walk&&!t.water&&!t.tree&&!t.barrel)}
function poeObjeto(x,z){var c={x:x,z:z,tipo:'pedra',nome:'uma pedra'};SOLTOS.push(c);log('O mestre põe uma pedra no chão.');return c}
function escolheCasaObjeto(){var p=null,pedeEra=!$('#pede').hidden;$('#pede').hidden=true;dica.hidden=true;
 function desenha(){limpaMarcas();if(p)marca(p[0],p[1],'casa');
  reageEl.innerHTML='<div class="tx"><div class="tt">Pôr objeto · pedra</div><div class="ms">Toque numa casa do chão: a pedra fica solta ali (a Catapulta arremessa, as Mãos Mágicas levam).</div><div class="pv">'+(p?'Na casa escolhida; confirme.':'Nenhuma casa escolhida.')+'</div></div>'+
   '<div class="bt"><button class="ci ok" data-r="sim"'+(p?'':' disabled')+'>'+ic('ok')+'Pôr aqui</button><button class="ci" data-r="nao">'+ic('x')+'Cancelar</button></div>';
  reageEl.querySelector('[data-r=sim]').onclick=function(){if(p)fim(p)};reageEl.querySelector('[data-r=nao]').onclick=function(){fim(null)};reageEl.hidden=false;arranjo()}
 function fim(v){if(!pontoR)return;pontoR=null;reageFim=null;limpaMarcas();reageEl.hidden=true;reageEl.innerHTML='';arranjo();
  if(v)poeObjeto(v[0],v[1]);if(prep){prepPinta();return}if(ativo&&!busy){if(pedeEra&&modo)$('#pede').hidden=false;if(modo)entraModo(modo);else menu()}}
 pontoR={toca:function(kk){var t=kk.t||(kk.u?[kk.u.x,kk.u.z]:null);if(t&&casaObjetoOk(t[0],t[1])){p=t;desenha()}}};reageFim=function(x){if(x===false)fim(null);else if(p)fim(p)};desenha()}
function agenda(fn,ms){busy=true;agendados++;desenhaMenu();setTimeout(function(){agendados--;Promise.resolve().then(fn).catch(function(e){console.error(e);log('Erro: '+e.message)})},ms||0)}
/* etapa 12: companheiro do patrulheiro (Mestre das Feras: Companheiro Primal do Tasha; Guardião Dracônico: drake de fogo). Age logo depois do dono e só ataca por comando */
var PRIMAL={terra:{nome:'Fera da Terra',k:'primal_terra',ini:'Fera Terra'},mar:{nome:'Fera do Mar',k:'primal_mar',ini:'Fera Mar'},ceu:{nome:'Fera do Céu',k:'cr_owl'}};   /* terra e mar: marcador provisório até a arte das feras (passa pelo Gabriel) */
function fichaPrimal(c){var pb=c.pb,t=PRIMAL[c.tipo]?c.tipo:'terra',ceu=t==='ceu',at=ceu?{for:6,des:16,con:13,int:8,sab:14,car:11}:{for:14,des:14,con:15,int:8,sab:14,car:11},sb={},md={},k;
 for(k in at){md[k]=R5.mod(at[k]);sb[k]=md[k]+pb}   /* Vínculo Primal: a proficiência entra em todo teste de atributo e salvaguarda */
 var f={nome:PRIMAL[t].nome,classe:'Fera primal '+(ceu?'pequena':'média'),tam:ceu?'P':'M',pv:ceu?4+4*c.nv:5+5*c.nv,dv:'',ca:13+pb,atr:at,prof:pb,salv:['for','des','con','int','sab','car'],salvBonus:sb,ini:md.des+pb,pp:12+pb,escuro:60,per:{percepcao:md.sab+pb,furtividade:md.des+pb,atletismo:md.for+pb,acrobacia:md.des+pb},bonus:[],multi:[],time:'a',nd:0,extra:1,primal:t,mandado:1};
 function arma(id,nome,d,tipo,extra){return Object.assign({id:id,nome:nome,alcance:5,ataque:c.atk,dano:d,tipo:tipo,anim:'corpo'},extra||{})}
 if(t==='terra'){f.desloc=40;f.escalada=true;f.armas=[arma('pancadaPrimal','Pancada','1d8+'+(2+pb),'cortante')];f.investida={arma:'pancadaPrimal',pes:20,dano:'1d6',tipo:'cortante',cd:c.cd}}
 else if(t==='mar'){f.desloc=5;f.nado=60;f.armas=[arma('constritor','Golpe Constritor','1d6+'+(2+pb),'perfurante',{agarra:{cd:c.cd},tipos:['perfurante','contundente']})]}
 else{f.desloc=10;f.voo=60;f.tracos=['rasante'];f.armas=[arma('retalhar','Retalhar','1d4+'+(3+pb),'cortante')]}
 return f}
/* companheiros mandados (fera primal, drake, espírito do fogo, defensor de aço): "It can move and use its reaction on its own, but the only action it takes is the Dodge action, unless you take a bonus action on your turn to command it to take
   another action ... If you are incapacitated, the beast can take any action of its choice". mandanteDe devolve o dono; feraPresa, o dono que ainda manda nela */
function mandanteDe(c){var d=c&&c.companheiroDe;return d&&c.fi.mandado?d:null}
function feraPresa(c){var d=mandanteDe(c);return d&&!d.morto&&d.hp>0&&podeAgir(d)?d:null}
function soComando(c){return !!feraPresa(c)}
/* começo do turno do dono: o companheiro fica esquivando, a não ser que receba uma ordem */
function ordemDaFera(u){var c=companheiroDe(u);if(c&&c.fi.mandado){c.cmd=null;c.reta=null;c.disparadas=0;c.mov=casas(c);if(podeAgir(c))c.ef.esquiva={}}
 /* Reviver a fera: volta 1 minuto depois, com todos os PV */
 var m=u.compU;if(m&&(m.fi.primal||m.fi.aco)&&m.morto&&m.volta&&rodada>=m.volta){var ac=!!m.fi.aco;tiraCompanheiro(u);var n=poeCompanheiro(u,true);if(n){fx('cura',pes(n));log((ac?'O Defensor de Aço':'A fera primal')+' de <b>'+u.name+'</b> volta à '+(ac?'luta':'vida')+'.','ok')}}}
function mandaFera(u,c,a,o){o=o||{};if(o.bonus)u.bonus=false;else consomeAtaque(u,null);c.cmd={t:u.turnoNum,a:'atacar'};delete c.ef.esquiva;
 acao(async function(){var t=o.alvo;log('<b>'+u.name+'</b> manda '+c.name+' atacar.');c.agindo=true;
  if(!alcanca(c,t,a)){var cam=aproxima(c,t,a);if(cam)await andar(c,cam)}
  if(c.hp>0&&!c.morto&&!t.morto&&alcanca(c,t,a)){olhar(c,t);await atacar(c,t,a,{titulo:c.name+' · comando de '+u.name})}c.agindo=false})}
function companheiroMenu(u,c,L,item,sec){var a=c.fi.armas[0],pri=!!c.fi.primal,ap=pri?'Fera':c.fi.nome.split(' ')[0],ja=c.cmd&&c.cmd.t===u.turnoNum,pode=podeAgir(u)&&podeAgir(c)&&!ja,semC=ja?c.name+' já recebeu uma ordem neste turno.':c.name+' não pode agir.';
 var preso=U.filter(function(o){return !o.morto&&o.ef.agarrado&&o.ef.agarrado.fonte===c})[0];   /* Golpe Constritor: com alguém agarrado, só ataca ele */
 var al=inimigos(c).filter(function(o){return o.hp>0&&!dentro(o)&&!ocultoDe(o,c.team)&&(!preso||o===preso)&&(alcanca(c,o,a)||!!aproxima(c,o,a))});
 function atk(nome,det,ok,porBonus,custo){L.push(item(nome,det,pode&&ok&&al.length>0,function(){entraModo({tipo:'alvo',nome:'Comandar ataque',alvos:al,msg:'Quem '+c.name+' ataca?',prevDe:function(t){return chanceTxt(c,t,a)},faz:function(t){mandaFera(u,c,a,{alvo:t,bonus:porBonus})}})},!pode?semC:!ok?(porBonus?'A ação bônus já foi usada neste turno.':'Sem ataques sobrando.'):al.length?c.name+' vai até o alvo e ataca.':'Nenhum inimigo ao alcance de '+c.name+'.',{sec:sec,custo:custo,ic:'espada'}))}
 if(pri)atk('Comandar: '+a.nome,'gasta um ataque',u.ataquesRest>0||u.acao||!!u.acaoExtra,false,'a');   /* só a fera primal: "sacrifice one of your attacks when you take the Attack action" */
 atk('Comandar: '+a.nome+(pri?' (bônus)':''),'ação bônus',u.bonus,true,'b');
 function ordem(nome,dica,faz,ok,ic){L.push(item(nome,'ação bônus',pode&&u.bonus&&ok!==false,faz,!pode?semC:!u.bonus?'A ação bônus já foi usada neste turno.':dica,{sec:sec,custo:'b',ic:ic}))}
 function marca(k){u.bonus=false;c.cmd={t:u.turnoNum,a:k};delete c.ef.esquiva}
 ordem(ap+': Disparada','Ação bônus: '+c.name+' dobra o deslocamento no turno dele.',function(){marca('disparada');c.mov+=casas(c);c.disparadas=1;log('<b>'+u.name+'</b> manda '+c.name+' disparar.');painel(u);menu()},true,'disparada');
 ordem(ap+': Desengajar','Ação bônus: '+c.name+' anda sem provocar ataques de oportunidade.',function(){marca('desengajar');c.ef.desengajou={};log('<b>'+u.name+'</b> manda '+c.name+' desengajar.');painel(u);menu()},true,'recua');
 if(c.fi.teleChama)ordem('Espírito: Teleporte Flamejante','Ação bônus: o espírito e quem você escolher a 1,5 m dele teleportam até 4,5 m; quem ficou a 1,5 m de onde ele estava faz Destreza (CD '+c.fi.teleChama.cd+') ou sofre 1d6+'+c.fi.teleChama.pb+' de fogo.',function(){marca('teleporte');acao(async function(){await teleporteFlamejante(u,c);painel(u);menu()})},true,'fogo');
 if(c.fi.aco){var cR=c.reparos==null?3:c.reparos,fR=U.filter(function(o){return o.team===c.team&&!o.morto&&o.hp<o.hpMax&&(o===c||(o.fi.constructo&&R5.adjacente(c,o,altura(c),altura(o))))});
  ordem('Defensor: Reparar',cR<1?'Já usou os 3 reparos do dia.':fR.length?'Ação bônus ('+cR+' de 3 por dia): ele mesmo, ou um constructo a 1,5 m dele, recupera 2d8+'+c.fi.aco.pb+' PV.':'Nem ele nem um constructo ao lado está ferido.',function(){marca('reparar');acao(async function(){var t=await pegaAlvoR(fR,'Reparar','Quem o Defensor conserta?');if(!t)return;c.reparos=cR-1;var q=R5.rolar('2d8').total+c.fi.aco.pb;log('<b>'+c.name+'</b> repara '+t.name+': '+q+' PV.');cura(t,q,c);painel(u);menu()})},cR>0&&fR.length>0,'coracao')}
 var aj=alvosAjuda(c);
 ordem(ap+': Ajudar',aj.length?'Ação bônus: '+c.name+' distrai um inimigo ou ajuda um aliado a 1,5 m.':'Ninguém a 1,5 m de '+c.name+'.',function(){entraModo({tipo:'alvo',nome:'Ajudar',alvos:aj,msg:'Quem '+c.name+' ajuda ou distrai?',prevDe:function(t){return t.name},faz:function(t){marca('ajudar');ajudar(c,t);var e=t.team!==c.team?t.ef.distraido:t.ef.ajudado;if(e&&e.dur)e.dur.u=u}})},aj.length>0,'ajuda')}
/* Reviver a fera (ação, toque e um espaço de magia) */
function reviveMenu(u,L,item,sec){var m=u.compU,qa=m&&m.fi.aco?'o Defensor':'a fera';if(!(m&&(m.fi.primal||m.fi.aco)&&m.morto))return;var cs=0;for(var i=1;i<=5&&!cs;i++)if(u.slots[i]>0)cs=i;var perto=R5.adjacente(u,m,altura(u),altura(m));
 L.push(item('Reviver '+qa,m.volta?'volta na rodada '+m.volta:'gasta um espaço de magia',!m.volta&&u.acao&&podeAgir(u)&&!!cs&&perto,function(){gastaAcao(u);u.slots[cs]--;m.volta=rodada+10;log('<b>'+u.name+'</b> toca '+m.name+' e gasta um espaço de '+cs+'º círculo: '+qa+' volta em 1 minuto.');painel(u);menu()},m.volta?cap(qa)+' volta em 1 minuto, com todos os PV.':!cs?'Sem espaços de magia.':!perto?'Precisa estar a 1,5 m d'+qa+'.':'Ação: '+qa+' volta depois de 1 minuto, com todos os PV.',{sec:sec,custo:'a',ic:'coracao'}))}
function fichaCompanheiro(c){var pb=c.pb;
 if(c.k==='primal')return fichaPrimal(c);
 /* os blocos do Caldeirão de Tasha (p. 40 e p. 19): Wildfire Spirit e Steel Defender */
 if(c.k==='fogo')return {nome:'Espírito do Fogo',classe:'Elemental pequeno',tam:'P',pv:5+5*c.nv,dv:'',ca:13,desloc:30,voo:30,escuro:60,atr:{for:10,des:14,con:14,int:13,sab:15,car:11},prof:pb,salv:[],salvBonus:{for:0,des:2,con:2,int:1,sab:2,car:0},ini:2,pp:12,per:{},mandado:1,teleChama:{cd:8+pb+c.sab,pb:pb},imune:['fogo'],imuneCond:['enfeiticado','amedrontado','agarrado','caido','impedido'],bonus:[],multi:[],
  armas:[{id:'chamaEspirito',nome:'Semente de Fogo',distancia:[60,60],ataque:pb+c.sab,dano:'1d6+'+pb,tipo:'fogo',anim:'corpo',tiro:'fogo',semMao:1}],time:'a',nd:0,extra:1};
 if(c.k==='aco')return {nome:'Defensor de Aço',classe:'Constructo médio',tam:'M',pv:2+c.int+5*c.nv,dv:'',ca:15,desloc:40,escuro:60,atr:{for:14,des:12,con:14,int:4,sab:10,car:6},prof:pb,salv:['des','con'],salvBonus:{for:2,des:1+pb,con:2+pb,int:-3,sab:0,car:-2},ini:1,pp:10+2*pb,per:{atletismo:2+pb,percepcao:2*pb},constructo:1,mandado:1,aco:{pb:pb},imune:['veneno'],imuneCond:['enfeiticado','exaustao','envenenado'],bonus:[],multi:[],
  armas:[{id:'pancadaAco',nome:'Pancada de Força',alcance:5,ataque:pb+c.int,dano:'1d8+'+pb,tipo:'energia',anim:'corpo'}],time:'a',nd:0,extra:1};
 var at={for:16,des:12,con:15,int:8,sab:14,car:8};
 var es=c.tipo||'fogo';   /* Essência Dracônica: a imunidade e o tipo dos Golpes Infundidos */
 return {nome:'Drake',classe:'Dragão pequeno · companheiro',tam:'P',pv:5+5*c.nv,dv:'',ca:14+pb,desloc:40,escuro:60,atr:at,prof:pb,salv:['des','sab'],salvBonus:{for:3,des:1+pb,con:2,int:-1,sab:2+pb,car:-1},ini:1,pp:12,per:{percepcao:2},imune:[es],essencia:es,mandado:1,bonus:[],multi:[],
  armas:[{id:'mordidaDrake',nome:'Mordida',alcance:5,ataque:3+pb,dano:'1d6+'+pb,tipo:'perfurante',anim:'corpo'}],time:'a',nd:0,extra:1}}
/* a fera primal e o defensor de aço já estão ao lado do dono quando a batalha começa; o drake e o espírito do fogo são invocados com a ação */
function comecaCom(u){var c=u.fi.companheiro;return !!c&&(c.k==='primal'||c.k==='aco')}
function companheiroDe(u){var c=u.compU;return c&&!c.morto&&c.hp>0&&U.indexOf(c)>=0?c:null}
function poeCompanheiro(u,depois,op){op=op||{};var fi=fichaCompanheiro(op.tipo?Object.assign({},u.fi.companheiro,{tipo:op.tipo}):u.fi.companheiro),k=fi.primal?PRIMAL[fi.primal].k:{drake:'drake',fogo:'espirito_fogo',aco:'defensor_aco'}[u.fi.companheiro.k];
 var best=op.x!=null&&casaLivreCriatura(fi,op.x,op.z)?[op.x,op.z,0]:null;if(!best)for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){if(!casaLivreCriatura(fi,x,z))continue;var d=R5.dist(u.x,u.z,x,z);if(!best||d<best[2])best=[x,z,d]}
 var P=fi.primal&&PRIMAL[fi.primal];if(P&&P.ini&&!FOLHAS[k])FOLHAS[k]=folhaMarcador({tam:fi.tam,nome:P.ini});
 if(!best)return null;var c=poeCriatura(k,best[0],best[1],u.team,{ficha:fi,nome:fi.nome+' de '+u.name,semIni:!depois,depoisDe:depois?u:null});if(!c)return null;
 c.companheiroDe=u;c.cls='Companheiro de '+u.name;u.compU=c;olhar(c,u);return c}
function tiraCompanheiro(dono){var f=dono.compU;dono.compU=null;if(!f)return;var i=U.indexOf(f);if(i<0)return;var j=ORDEM.indexOf(f);if(j>=0){if(j<turnoI)turnoI--;ORDEM.splice(j,1)}
 scene.remove(f.spr);scene.remove(f.sh);U.splice(i,1);U.forEach(function(o,n){o.i=n});checaVisao();orderBar()}
function companheirosNaOrdem(){ORDEM.filter(function(c){return c.companheiroDe}).forEach(function(c){var d=c.companheiroDe;if(ORDEM.indexOf(d)<0)return;ORDEM.splice(ORDEM.indexOf(c),1);c.ini=d.ini;c.iniD=d.iniD;ORDEM.splice(ORDEM.indexOf(d)+1,0,c)})}
function rolaIniciativa(){
 U.forEach(preparaRaca);U.forEach(preparaTalentos);
 U.forEach(function(u){if(!u.elixires)rolaElixir(u)});
 U.forEach(function(u){if(temInv(u,'armadura-sombras')&&!u.fi.armadura&&!u.ef.armaduraArcana)u.ef.armaduraArcana={fonte:u};if(temInv(u,'vigor-infernal')&&!u.pvt)poePVT(u,8);
  if(temInv(u,'visao-diabo'))u.ef.visaoDiabo=true;if(temInv(u,'lamina-sedenta')&&u.fi.brux.pacto==='lamina'&&u.fi.brux.nv>=5)u.fi.extra=2});
 U.forEach(rolaProdigio);
 U.slice().forEach(function(u){if(comecaCom(u)&&!companheiroDe(u))poeCompanheiro(u)});
 U.forEach(function(u){var r=R5.d(20);if(u.fi.dom&&u.fi.dom.k==='crepusculo')r=Math.max(r,R5.d(20));u.ini=r+u.fi.ini+(u.fi.arc&&u.fi.arc.k==='guerra'?u.fi.arc.int:0);u.iniD=r;if(rt(u,'Gatilho de Lebre'))u.ini+=u.fi.prof});
 ORDEM=U.slice().sort(function(a,b){return b.ini-a.ini||b.fi.atr.des-a.fi.atr.des});
 companheirosNaOrdem();
 log('<b>Iniciativa</b> (d20 + Destreza): '+ORDEM.map(function(u){return u.name+' '+u.ini}).join(' · '));
}
async function proximoTurno(esperado){
 if(esperado&&ativo!==esperado)return;
 if(ativo)await fimDeTurno(ativo);
 for(var tries=0;tries<ORDEM.length*2;tries++){
  turnoI=(turnoI+1)%ORDEM.length;if(turnoI===0){rodada++;log('Rodada '+rodada,'sep');rodadaFogo()}
  var u=ORDEM[turnoI];if(u.morto){u.turnoNum++;contaDur(u,'inicio');contaDur(u,'fim');continue}
  if(fimDeJogo())return;
  await inicioDeTurno(u);return;
 }
}
function fimDeJogo(){var a=U.filter(function(u){return u.team==='a'&&!u.morto&&u.hp>0&&!u.familiar&&!u.invocado}).length,b=U.filter(function(u){return u.team==='b'&&!u.morto&&!u.invocado}).length;
 if(!a||!b){ativo=null;modo=null;busy=false;limpaMarcas();menu();banner(b?'Os heróis caíram':'Vitória dos heróis',b?'foe':'ally');log('<b>'+(b?'Os inimigos venceram.':'Os heróis venceram!')+'</b>','sep');return true}return false}
async function inicioDeTurno(u){
 var donoF=mandanteDe(u),comOrdem=donoF&&u.cmd&&u.cmd.t===donoF.turnoNum?u.cmd.a:null,sobraF=u.mov;
 ativo=u;sel=u;u.turnoNum++;modo=null;caminho=null;busy=true;areasPagas(u);
 /* efeitos que acabam no começo do turno de quem os causou */
 U.forEach(function(o){for(var k in o.ef){var e=o.ef[k];if(e&&e.ate&&e.ate.u===u&&e.ate.quando==='inicio')delete o.ef[k]}});
 if(u.conc&&u.conc.rodadas&&--u.conc.rodadas<=0)fimConc(u,'chega ao fim da concentração');soltaAgarrados();contaDur(u,'inicio');venceMagico(u);
 delete u.ef.esquiva;if(u.ef.semReacao&&!u.ef.semReacao.dur)delete u.ef.semReacao;delete u.ef.desengajou;u.circEsc=null;if(u.ef.heroismo&&u.ef.heroismo.pvt&&u.hp>0)poePVT(u,u.ef.heroismo.pvt);
 if(!u.reta)u.felinaUsada=false;u.tintaDash=false;u.atqTurno=0;u.hordaDe=null;u.hordaUsada=false;u.emboscaExtra=0;u.enxameUsado=false;u.mov=casas(u);u.acao=true;u.bonus=true;u.reacao=true;u.ataquesRest=0;u.reta=null;u.boteBonus=null;u.disparadas=0;u.furiaPode=false;u.furiaAtk=null;u.furiaDivinaUsada=false;u.ancestraisUsado=false;u.tiroUsado=false;u.usouAcao=null;u.rajada=0;u.rajadaCura=false;delete u.ef.aparaKensei;delete u.ef.passoVento;delete u.ef.atordoante;delete u.ef.tiroKensei;delete u.ef.presas;u.raios=0;u.agarraGolpe=null;delete u.ef.finta;delete u.ef.evasivo;u.psiUsado=false;u.giganteUsado=false;u.mordidaUsada=false;u.garraExtra=false;u.garraRest=false;u.magiaBonus=false;u.magiaAcao=false;u.acaoExtra=!!u.ef.velocidade;u.atacouLeve=null;u.interacao=true;
 checaVisao();if(mostraU(u)>0)focoTurno(u);alvoFixo=null;mostraAlvo(null);orderBar();painel(u);banner('Vez de '+u.name,u.team==='a'?'ally':'foe');menuApos=performance.now()+650;
 desenhaMenu();
 if(u.ef.banido&&!u.morto&&u.hp>0){await gatilhos(u,'inicio');log('<b>'+u.name+'</b> está banid'+oa(u)+', fora do campo: não age.');agenda(function(){return proximoTurno(u)},900);return}   /* o que está no lugar dele não o alcança */
 if(u.hp<=0&&!u.morto)await espiritoCura(u,'começa');   /* caído na casa do Espírito Curativo: a cura do começo do turno o levanta antes da salvaguarda contra a morte */
 if(u.hp<=0&&u.team==='a'&&!u.morto){await espera(700);await salvaContraMorte(u);if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}}
 if(FOGO[chave(u.x,u.z)]&&!u.morto){await espera(400);await queimaNoTurno(u);if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}}
await gatilhos(u,'inicio');if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}
 if(!u.morto){await reage('comeca',{quem:u,comeca:1});if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}}
 if(!u.morto){var teI=teiaDe(u);if(teI&&teI.queima){await queimaTeia(u);if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}}teiaRodada();teI=teiaDe(u);if(teI)await teiaSalva(u,teI,'começa o turno na')}
 if(!u.morto){await tocaZona(u,'começa o turno na');if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}}
 if(!u.morto){await guardioesToca(u,'começa o turno na');if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}}
 if(!u.morto)mortalhaFreia(u);
 if(!u.morto&&u.hp>0&&u.fi.estiloDesarmado&&podeAgir(u)){await apertaAgarrado(u);if(fimDeJogo())return}
 if(!u.morto){await granizoToca(u,'começa o turno na');if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}await ventoToca(u,'começa o turno na');if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}}
 if(!u.morto)await espiritoCura(u,'começa');
 if(!u.morto&&u.hp>0){await fantasmaFere(u);if(fimDeJogo())return;if(u.hp<=0||u.morto){agenda(function(){return proximoTurno(u)},700);return}}
 u.mov=casas(u);
 await recarrega(u);if(u.gruda){await drena(u);if(fimDeJogo())return}if(u.engolido){await digere(u);if(fimDeJogo())return}
 if(u.ef.dormindo){log(u.name+' está dormindo.');agenda(function(){return proximoTurno(u)},1000);return}
 if(u.ef.letargico){delete u.ef.letargico;log(u.name+' está letárgico (fim de Velocidade) e perde a vez.');agenda(function(){return proximoTurno(u)},1000);return}
 if(!podeAgir(u)){log(u.name+' não pode agir: '+Object.keys(u.ef).filter(function(k){var c=B5.cond(k);return c&&c.incap}).map(function(k){return nomeEf(u,k)}).join(', ')+'.');agenda(function(){return proximoTurno(u)},900);return}
 ordemDaFera(u);
 if(feraPresa(u)){u.acao=false;u.bonus=false;
  if(comOrdem){u.mov=Math.min(sobraF,casas(u)*(comOrdem==='disparada'?2:1));if(comOrdem==='disparada')u.disparadas=1;if(comOrdem==='desengajar')u.ef.desengajou={}}
  else{u.ef.esquiva={};log('<b>'+u.name+'</b> se esquiva; atacar, só por ordem de '+donoF.name+'.')}painel(u)}
 if(u.ef.expulso){await espera(500);await fugir(u);agenda(function(){return proximoTurno(u)},500);return}
 if(u.ef.chicote)await escolheChicote(u);
 if(u.ef.detectaMagia)sentirMagia(u,false);if(u.ef.detectaBM)sentirBM(u,false);if(u.ef.sentidoDiv)senteDivino(u,false);if(u.ef.olhosSep)senteMortos(u,false);if(naChuva(u.x,u.z))molha(u,'a chuva');
 if(u.ef.maldicao&&u.ef.maldicao.k==='agir'&&u.hp>0){var okMa=await salvaguarda(u,'sab',u.ef.maldicao.cd,u.name+': salvaguarda de Sabedoria contra a Maldição');if(!okMa){u.acao=false;flutua(u,'amaldiçoad'+oa(u),'#c08aff');log('<b>'+u.name+'</b> falha contra a maldição e perde a ação neste turno.')}}
 if(u.ef.sugerido){var fimS=await cumpreComando(u,u.ef.sugerido);if(fimS||u.morto||u.hp<=0){agenda(function(){return proximoTurno(u)},700);return}}
 if(u.ef.amedrontado&&u.ef.amedrontado.foge){await fogeDoMedo(u);if(u.morto||u.hp<=0){agenda(function(){return proximoTurno(u)},700);return}}
 if(u.ef.comandado){var fimC=await cumpreComando(u);if(fimC||u.morto||u.hp<=0){agenda(function(){return proximoTurno(u)},700);return}}
 await coroaAtaca(u);if(fimDeJogo())return;if(u.morto||u.hp<=0){agenda(function(){return proximoTurno(u)},700);return}
 busy=false;menu();
 if(auto&&u.team==='b')agenda(function(){return ia(u)},600);
}
async function fimDeTurno(u){
 if(u.ef.furiaB&&u.ef.furiaB.espirito){var eS=u.ef.furiaB.espirito;delete u.ef.furiaB.espirito;await espiritoSelvagem(u,eS)}
 U.forEach(function(o){if(o.ef.furiaB&&o.ef.furiaB.arma)voltaArmaSurto(o)});
 if(!u.atacouDesde&&!u.sofreuDesde)acabaFuria(u,'não atacou nem sofreu dano desde o turno anterior');u.atacouDesde=u.sofreuDesde=false;
 /* vira para o inimigo visível mais perto, a não ser que o jogador tenha escolhido para onde virar (Virar) neste turno (pedido do Gabriel, 15/12/2026) */
 if(!u.morto&&u.hp>0&&podeAgir(u)&&u.virou!==u.turnoNum){var vi=inimigos(u).filter(function(o){return !o.morto&&o.hp>0&&!ocultoDe(o,u.team)&&!dentro(o)}).sort(function(a,b){return R5.dist(u.x,u.z,a.x,a.z)-R5.dist(u.x,u.z,b.x,b.z)})[0];if(vi)olhar(u,vi)}
 var foraB=!!u.ef.banido;   /* banido: não está no mapa, nada do lugar o alcança */
 if(!u.morto&&u.hp>0&&!foraB&&zonaDanoEm(u.x,u.z).some(function(a){return a.hadar}))await tocaZona(u,'termina o turno na');
 if(!u.morto&&u.hp>0&&!foraB){var fqT=fogueiraEm(u.x,u.z);if(fqT)await queimaFogueira(u,fqT,'termina o turno na')}
 if(!u.morto&&u.hp>0&&!foraB){var grT=graxaEm(u.x,u.z);if(grT)await escorrega(u,grT,'termina o turno na')}
 var esf=foraB?[]:MAGICO.filter(function(a){return a.tipo==='esfera'&&R5.dist(a.x,a.z,u.x,u.z)*R5.PE_CASA<=5&&Math.abs(H(a.x,a.z)-altura(u))<=1.5});
 for(var ie=0;ie<esf.length;ie++)if(!u.morto&&u.hp>0)await esferaQueima(u,esf[ie],'termina o turno junto da');
 var rdm=foraB?[]:juntoRedemoinho(u);for(var ir=0;ir<rdm.length;ir++)if(!u.morto&&u.hp>0)await redemoinhoGira(u,rdm[ir]);
 venceMagico(u);confereRaioBruxa(u);coroaMantem(u);
 if(u.conc&&u.conc.efeito==='duelo'){var dA=u.conc.alvos[0];if(!dA||dA.morto||R5.distPes3(u,dA,altura(u),altura(dA))>30)fimConc(u,'termina o turno a mais de 9 m de '+(dA?dA.name:'o alvo'))}
 if(!u.morto&&u.hp>0&&!foraB)molhaAqui(u);
 if(!u.morto)await gatilhos(u,'fim');if(!foraB)crepusculoToca(u);contaDur(u,'fim');if(u.ef.balsamoPaz)delete u.ef.balsamoPaz;
 await reage('fimTurno',{quem:u});   /* depois dos gatilhos: quem acaba de ser pego só repete a salvaguarda no fim do turno seguinte */
 U.forEach(function(o){for(var k in o.ef){var e=o.ef[k];if(e&&e.ate&&e.ate.u===u&&e.ate.quando==='fim'&&e.ate.turno<u.turnoNum)delete o.ef[k]}});
}
async function salvaContraMorte(u){
 if(u.estavel){log(u.name+' está estável, inconsciente.');return}
 var r=R5.d(20),txt;if(u.ef.esperanca){var r2=R5.d(20);log('Sinal de Esperança: '+u.name+' rola com vantagem ('+r+' e '+r2+').');r=Math.max(r,r2)}
 if(r===20){u.hp=1;u.mortes={s:0,f:0};tocar(u,'idle');txt='20 natural: volta com 1 PV!'}
 else if(r===1){u.mortes.f+=2;txt='1 natural: duas falhas'}
 else if(r>=10){u.mortes.s++;txt='sucesso'}else{u.mortes.f++;txt='falha'}
 await mostra({titulo:u.name+': salvaguarda contra a morte',linhas:[{rot:'Morte',chips:[{v:r,f:20}],resto:'sucessos '+u.mortes.s+' · falhas '+u.mortes.f,fim:txt,cls:r>=10?'ok':'no'}]});
 log('<b>'+u.name+'</b> salvaguarda contra a morte: '+r+' ('+txt+'). Sucessos '+u.mortes.s+', falhas '+u.mortes.f+'.');
 if(u.mortes.f>=3)morre(u);else if(u.mortes.s>=3){u.estavel=true;log(u.name+' fica estável.')}
 painel(u);orderBar();
}

/* ======================================================= mover */
function mostraMover(u,soSalto){limpaMarcas();caminho=caminhosDe(u,{soSalto:soSalto});for(var k in caminho){var p=k.split(','),c=caminho[k];marca(+p[0],+p[1],c.testes||c.fogo?'teste':'mover')}}
async function andar(u,no){
 var passos=R5.rota(no);limpaMarcas();if(u.ef.trovejante&&passos.length){await trovaoAoAndar(u);if(u.morto||u.hp<=0)return}if(u.ef.agarradora&&passos.length){await agarradoraFere(u);if(u.morto||u.hp<=0)return}
 if(passos.length&&u===ativo&&u.ef.manobra&&u.ef.manobra.k==='mobilidade'&&u.rec.superioridade>0){var pe=R5.d(dadoDe(u));u.rec.superioridade--;delete u.ef.manobra;u.ef.evasivo={n:pe};flutua(u,'+'+pe+' CA','#9fe0ff');log('<b>'+u.name+'</b> usa o Passo Evasivo: +'+pe+' de CA até parar.');painel(u)}
 for(var i=0;i<passos.length;i++){
  var p=passos[i],de={x:u.x,z:u.z},pre=preparadosAntes(u);
  var esV=espinhosEm(p.x,p.z);if(esV&&!noAr(u)&&!u.subterraneo&&await notaEspinhos(u,esV))break;
  /* esbarrão: tinha alguém escondido nessa casa (o caminho não sabia) */
  var oc=occ(p.x,p.z);if(oc&&oc!==u&&oc.team!==u.team&&!(passaPor(u,oc)&&!ocultoDe(oc,u.team))){olhar(u,oc);revela(oc,'<b>'+u.name+'</b> esbarra em <b>'+oc.name+'</b> no esconderijo e para.',u);break}
  /* Duelo Compelido: ir para uma casa a mais de 9 m de quem conjurou pede Sabedoria; passando, não prende mais neste turno */
  var dfA=u.ef.desafiado;if(dfA&&!dfA.fonte.morto&&podeAgir(dfA.fonte)&&R5.distPes3({x:p.x,z:p.z},dfA.fonte,H(p.x,p.z),altura(dfA.fonte))>30&&R5.dist(p.x,p.z,dfA.fonte.x,dfA.fonte.z)>R5.dist(u.x,u.z,dfA.fonte.x,dfA.fonte.z)){flutua(u,'desafiado','#ffd08a');log('<b>'+u.name+'</b> não consegue se afastar de '+dfA.fonte.name+' (Desafio do Campeão).');break}
  var dlA=u.ef.duelo;if(dlA&&dlA.livre!==u.turnoNum&&!dlA.fonte.morto&&R5.distPes3({x:p.x,z:p.z},dlA.fonte,H(p.x,p.z),altura(dlA.fonte))>30){
   var okD=await salvaguarda(u,'sab',dlA.cd,u.name+': salvaguarda de Sabedoria para se afastar de '+dlA.fonte.name+' (Duelo Compelido)');
   if(okD)dlA.livre=u.turnoNum;else{flutua(u,'preso no duelo','#ffd08a');log('<b>'+u.name+'</b> não consegue se afastar mais de 9 m de '+dlA.fonte.name+' (Duelo Compelido) e para.');break}}
  /* ataque de oportunidade: sair do alcance de um inimigo (que saiba onde ele está) */
  await reage('move',{quem:u,fase:'sai',de:de,para:{x:p.x,z:p.z}});
  if(u.hp<=0||u.morto||!podeAgir(u)||u.parado){u.parado=false;break}
  var ts=p.passo.teste;
  if(ts&&!ts.pouso){
   var bonus=perDe(u,'atletismo'),r=rolaTeste(u,'for',{per:'atletismo'}),tot=r.v+bonus;tot+=await reforcoTeste(u,'atletismo',ts.cd-tot);var ok=tot>=ts.cd;
   await mostra({titulo:u.name+' tenta escalar ('+R5.m(ts.niv*R5.PE_NIVEL)+')',linhas:[{rot:'Atletismo',chips:chipsD20(r),resto:R5.sinal(bonus)+' = '+tot+' contra CD '+ts.cd,fim:ok?'subiu':'escorregou',cls:ok?'ok':'no'}]});
   log('<b>'+u.name+'</b> escala '+R5.m(ts.niv*R5.PE_NIVEL)+': Atletismo '+txtTeste(u,r,'atletismo',bonus)+' contra CD '+ts.cd+' → '+(ok?'consegue':'não consegue')+'.');
   if(!ok){u.mov=Math.max(0,u.mov-p.passo.custo);flutua(u,'escorregou','#ffb070');break}
  }
  /* quem está agarrado vem junto, para a casa que ficou para trás (movimento forçado: sem ataque de oportunidade) */
  var arr=arrastando(u).concat(grudadosEm(u)).filter(function(o,i,l){return l.indexOf(o)===i&&!R5.adjacente({x:p.x,z:p.z},o,H(p.x,p.z),altura(o))}),preA=arr.map(preparadosAntes),deA=arr.map(function(o){return {x:o.x,z:o.z}}),aurArr=arr.map(auraAntes),sl=p.passo.salto,aurA=auraAntes(u);
  if(sl)log('<b>'+u.name+'</b> salta '+R5.m(sl.pes)+(sl.corrida?' (com corrida).':' (sem corrida).'));
  await Promise.all([passo(u,p.x,p.z,sl)].concat(arr.map(function(o){return passo(o,de.x,de.z,null,true)})));
  u.mov=Math.max(0,u.mov-p.passo.custo);marcaReta(u,de,p);if(u.ef.balsamoPaz)await balsamoToca(u,p.passo.custo);
  if(aurA){await guardioesVarre(u,aurA);if(u.hp<=0||u.morto)break}
  if(FOGO[chave(p.x,p.z)]&&!noAr(u)&&!u.subterraneo){await queimaNoFogo(u,'passa por cima');if(u.hp<=0||u.morto)break}
  var fqA=fogueiraEm(p.x,p.z);if(fqA){await queimaFogueira(u,fqA,'entra na');if(u.hp<=0||u.morto)break}
  if(zonaDanoEm(p.x,p.z).length){await tocaZona(u,'entra na');if(u.hp<=0||u.morto)break}
  if(emGuardioes(u).length){await guardioesToca(u,'entra na',de);if(u.hp<=0||u.morto)break}
  var esA=espinhosEm(p.x,p.z);if(esA&&!noAr(u)){marcaEsp(u,esA,1);await danoEspinhos(u,esA,p.passo.d5,'anda sobre');if(u.hp<=0||u.morto)break}
  var grA=graxaEm(p.x,p.z);if(grA&&await escorrega(u,grA,'entra na'))break;
  if(granizoEm(p.x,p.z)){var jaC=!!u.ef.caido;await granizoToca(u,'entra na',de);if(u.ef.caido&&!jaC)break}
  var teA=teiaDe(u);if(teA&&entraNaTeia(u,teA,de)&&await teiaSalva(u,teA,'entra na'))break;
  await espiritoCura(u,'entra');
  var arA=armadilhaEm(p.x,p.z);if(arA&&await disparaArmadilha(u,arA,'pisa na')){checaVisao();break}
  if(!noAr(u))molhaAqui(u);
  var ilA=ilusaoEm(p.x,p.z);if(ilA&&!sabeIlusao(ilA,u)){ilA.sabem.add(u);visV++;log('<b>'+u.name+'</b> passa através '+NOME_IL[ilA.forma].de+': é uma ilusão.');flutua(u,'ilusão!','#c9b8ff')}
  for(var j=0;j<arr.length;j++){var ao=arr[j];if(FOGO[chave(ao.x,ao.z)]&&!noAr(ao)&&!ao.morto)await queimaNoFogo(ao,'é arrastad'+oa(ao)+' por cima');var esO=espinhosEm(ao.x,ao.z);if(esO&&!ao.morto&&!noAr(ao))await danoEspinhos(ao,esO,1,'é arrastad'+oa(ao)+' sobre');await espiritoCura(ao,'entra');await entraNasAreas(ao,'é arrastad'+oa(ao)+' para',deA[j]);await guardioesVarre(ao,aurArr[j])}
  checaVisao();checaAgarres();
  /* queda: 1d6 a cada 3 m, e quem se machuca fica caído */
  if(p.passo.queda){var caiuQ=await caiDeAltura(u,H(de.x,de.z)-altura(u),p.passo.queda);if(caiuQ||u.hp<=0||u.morto)break}
  /* salto que cai em terreno difícil: Acrobacia CD 10 ou fica caído */
  if(ts&&ts.pouso){var rp=rolaTeste(u,'des',{per:'acrobacia'}),bp=perDe(u,'acrobacia'),tp=rp.v+bp,okp=tp>=ts.cd;
   await mostra({titulo:u.name+' pousa em terreno difícil',linhas:[{rot:'Acrobacia',chips:chipsD20(rp),resto:R5.sinal(bp)+' = '+tp+' contra CD '+ts.cd,fim:okp?'de pé':'caiu',cls:okp?'ok':'no'}]});
   log('<b>'+u.name+'</b> pousa em terreno difícil: Acrobacia '+txtTeste(u,rp,'acrobacia',bp)+' contra CD '+ts.cd+' → '+(okp?'fica de pé':'cai')+'.');
   if(!okp){poeEf(u,'caido',{});break}}
  for(j=0;j<arr.length;j++)if(!arr[j].morto&&arr[j].hp>0)await disparaPreparados(arr[j],preA[j]);
  await disparaPreparados(u,pre,de);if(u.hp<=0||u.morto||!podeAgir(u))break;
 }
 if(u.ef.evasivo){delete u.ef.evasivo;painel(u)}
 u.walking=false;
}
function passo(u,x,z,salto,forcado){return new Promise(function(res){
 var a=[u.px,u.pz],b=[x,z],ha=u.py,hb=H(x,z),dh=hb-ha,t0=performance.now(),L=Math.max(Math.abs(x-u.x),Math.abs(z-u.z)),dur=salto?240+L*140:(dh?300:220)*(Math.abs(x-u.x)&&Math.abs(z-u.z)?1.25:1);
 if(!forcado){u.f=[Math.sign(x-u.x),Math.sign(z-u.z)];if(u.f[0]&&u.f[1])u.f=Math.abs(x-u.x)>=Math.abs(z-u.z)?[u.f[0],0]:[0,u.f[1]];u.walking=true}
 u.x=x;u.z=z;U.forEach(function(o){if(o.engolidoPor===u){o.x=o.px=x;o.z=o.pz=z;o.py=H(x,z)}});
 (function f(n){var q=Math.min(1,(n-t0)/dur);u.px=a[0]+(b[0]-a[0])*q;u.pz=a[1]+(b[1]-a[1])*q;
  var arc=u.ef.voo?.25:salto?.55+L*.22:(dh?(.5+Math.abs(dh)*.35):0);u.py=ha+dh*(salto?q:dh>0?Math.min(1,q*1.4):Math.max(0,(q-.3)/.7))+arc*4*q*(1-q);u.jump=(!!salto||!!dh)&&q<1;
  if(q<1)requestAnimationFrame(f);else{u.py=hb;u.px=b[0];u.pz=b[1];u.jump=false;res()}})(t0)})}

/* ======================================================= magias */
/* atributo, CD e ataque com que u conjura esta magia (o truque da raça pode usar outro atributo) */
function cjDe(u,id){return (u.fi.conjDe&&u.fi.conjDe[id])||u.fi.conjurador}
/* a magia como ESTE personagem conjura: truque com um dado a menos antes do 5º nível; na Magia de
   Pacto (bruxo) todo espaço é do círculo mais alto, e a magia sai mais forte (gasta = círculo do espaço) */
var MAIS_CIRCULO={'flecha-relampago':function(x,k){x.dano=(4+k)+'d8';x.dano2=(2+k)+'d8'},'terra-eruptiva':function(x,k){x.dano=(3+k)+'d12'},'espiritos-guardioes':function(x,k){x.dado=(3+k)+'d8'},'convocar-relampago':function(x,k){x.dano=(3+k)+'d10'},'meteoros-melf':function(x,k){x.muni=6+2*k},'passo-trovejante':function(x,k){x.dano=(3+k)+'d10'},'toque-vampirico':function(x,k){x.dano=(3+k)+'d6'},'transferencia-vida':function(x,k){x.dano=(4+k)+'d8'},'dissipar-magia':function(x,k){},'rogar-maldicao':function(x,k){if(k>=2){x.conc=0;x.condAlvo=Object.assign({},x.condAlvo,{horas:8})}else x.rod=100},'arma-elemental':function(x,k){x.mais=1+(k>=4?2:k>=2?1:0);x.maisElem=x.mais},'flechas-flamejantes':function(x,k){x.muni=12+2*k},'mortalha-espiritual':function(x,k){x.dado=(1+Math.floor(k/2))+'d8'},'lamina-sombria':function(x,k){x.dano=(2+Math.min(3,Math.floor((k+1)/2)))+'d8'},'espirito-curativo':function(x,k){x.dadoCura=(1+k)+'d6'},'redemoinho-poeira':function(x,k){x.dano=(1+k)+'d8'},'sopro-dragao':function(x,k){x.dano=(3+k)+'d6'},'arma-espiritual':function(x,k){x.dano=(1+Math.floor(k/2))+'d8'},'lamina-flamejante':function(x,k){x.dano=(3+Math.floor(k/2))+'d6'},'esfera-flamejante':function(x,k){x.dano=(2+k)+'d6'},misseis:function(x,k){x.misseis+=k},sono:function(x,k){x.sono=(5+2*k)+'d8'},'raio-ardente':function(x,k){x.raios+=k},'bola-fogo':function(x,k){x.dano=(8+k)+'d6'},
 curar:function(x,k){x.cura=(1+k)+'d8'},palavra:function(x,k){x.cura=(1+k)+'d4'},'palavra-massa':function(x,k){x.cura=(1+k)+'d4'},'raio-guia':function(x,k){x.dano=(4+k)+'d6'},bencao:function(x,k){x.max+=k},
 'maos-flamejantes':function(x,k){x.dano=(3+k)+'d6'},'onda-trovejante':function(x,k){x.dano=(2+k)+'d8'},'bracos-hadar':function(x,k){x.dano=(2+k)+'d6'},infligir:function(x,k){x.dano=(3+k)+'d10'},
 'raio-nauseante':function(x,k){x.dano=(2+k)+'d8'},'orbe-cromatico':function(x,k){x.dano=(3+k)+'d8'},'vitalidade-falsa':function(x,k){x.pvt='1d4+'+(4+5*k)},agathys:function(x,k){x.pvt=String(5+5*k);x.frio=5+5*k},
 perdicao:function(x,k){x.alvos+=k},'causar-medo':function(x,k){x.alvos+=k},enfeiticar:function(x,k){x.alvos+=k},heroismo:function(x,k){x.max+=k},
 'nuvem-adagas':function(x,k){x.dano=(4+2*k)+'d4'},'raio-lua':function(x,k){x.dano=(2+k)+'d10'},'esquentar-metal':function(x,k){x.dano=(2+k)+'d8'},'relampago':function(x,k){x.dano=(8+k)+'d6'},'destruicao-cegante':function(x,k){x.proxGolpe=Object.assign({},x.proxGolpe,{dano:(3+k)+'d8'})},contramagica:function(x,k){},'chicote-mental':function(x,k){x.alvos+=k},
 'golpe-marcador':function(x,k){x.proxGolpe=Object.assign({},x.proxGolpe,{dano:(2+k)+'d6'})},'cravo-mental':function(x,k){x.dano=(3+k)+'d8'},
 'destruicao-lancinante':function(x,k){x.proxGolpe=Object.assign({},x.proxGolpe,{dano:(1+k)+'d6',dur:(1+k)+'d6'})},'golpe-enredante':function(x,k){x.proxGolpe=Object.assign({},x.proxGolpe,{dur:(1+k)+'d6'})},
 'saraivada-espinhos':function(x,k){x.proxGolpe=Object.assign({},x.proxGolpe,{area:Math.min(6,1+k)+'d10'})},
 sussurros:function(x,k){x.dano=(3+k)+'d6'},'tremor-terra':function(x,k){x.dano=(1+k)+'d6'},'acido-tasha':function(x,k){x.acido=(2+2*k)+'d4'},'raio-caos':function(x,k){x.caos=(1+k)+'d6'},'raio-bruxa':function(x,k){x.dano=(1+k)+'d12'},
 'nevoa-obscurecente':function(x,k){x.raio=20+20*k;x.raioTxt='raio de '+R5.m(20+20*k)},catapulta:function(x,k){x.dano=(3+k)+'d8'},'absorver-elementos':function(x,k){x.golpe=(1+k)+'d6'},'repreensao-infernal':function(x,k){x.dano=(2+k)+'d10'},
 'faca-gelo':function(x,k){x.explode=Object.assign({},x.explode,{dano:(2+k)+'d6'});x.danoExp=x.explode.dano},
 'flecha-acida':function(x,k){x.dano=(4+k)+'d4';x.tardio=(2+k)+'d4'},despedacar:function(x,k){x.dano=(3+k)+'d8'},chamuscador:function(x,k){x.dano=(3+k)+'d8'},'bolas-neve':function(x,k){x.dano=(3+k)+'d6'},'cegueira-surdez':function(x,k){x.alvos+=k},imobilizar:function(x,k){x.alvos+=k},
 'passos-longos':function(x,k){x.max+=k},auxilio:function(x,k){x.pv=5+5*k},'arma-magica':function(x,k){x.mais=1+(k>=4?2:k>=2?1:0)},invisibilidade:function(x,k){x.max+=k},'aprimorar-habilidade':function(x,k){x.max+=k},comando:function(x,k){x.alvos+=k},'amizade-animal':function(x,k){x.alvos+=k},'spray-cores':function(x,k){x.spray=(6+2*k)+'d10'},'criar-destruir-agua':function(x,k){x.area=Object.assign({},x.area,{tam:30+5*k});x.raioTxt='cubo de '+R5.m(30+5*k)}};
/* círculos em que u pode conjurar a magia agora (espaços que sobram, do círculo dela para cima); na Magia de Pacto, só o do pacto */
/* magia sem espaço, um número de vezes por descanso (Mapa Estelar: Raio Guia): fi.gratis = {magia: recurso} */
function gratisDe(u,id){var k=u.fi.gratis&&u.fi.gratis[id];return k&&u.rec[k]>0?k:null}
function circulosPossiveis(u,id){var m=MG[id];if(!m||!m.circ)return [];if(ehDaRaca(u,id)&&u.rec['raca_'+id]>0)return [id==='repreensao-infernal'?2:m.circ];var kc=kiDaMagia(u,id);if(kc){var rk=[],mxk=kiMaxMagia(u,id,kc);for(var qk=kc;qk<=mxk&&qk<=(u.rec.ki||0);qk++)rk.push(m.circ+qk-kc);return rk}if(u.fi.pacto)return u.fi.pacto>=m.circ&&u.slots[u.fi.pacto]>0?[u.fi.pacto]:[];var r=[];for(var c=m.circ;c<=9;c++)if(u.slots[c]>0)r.push(c);if(!r.length&&id==='escuridao'&&podeTreva(u))r.push(m.circ);if(r[0]!==m.circ&&gratisDe(u,id))r.unshift(m.circ);return r}
/* área em faixa (Maremoto): quem conjura a deixa deitada ou em pé (u.giroArea, o botão Girar da barra de escolha) */
function mgDe(u,id){var x=mgNivel(u,id),mt=metaDe(u,id);
 /* Grimório Desperto: "a type that appears in another spell in your spellbook [...] of the same level as the spell slot you expend" */
 var tr=u.fi.arc&&u.fi.arc.k==='escribas'&&u.ef.tipoTroca;if(tr&&x.circ&&x.dano&&x.tipo&&x.tipo!==tr.t&&tiposDoCirculo(u,x.gasta||x.circ).indexOf(tr.t)>=0){x=Object.create(x);x.tipo=tr.t}
 if(id==='poupar'&&u.fi.dom&&u.fi.dom.k==='tumulo'){x=Object.create(x);x.alcance=30;x.tempo='bonus'}   /* Círculo da Mortalidade: "For you, it has a range of 30 feet, and you can cast it as a bonus action" */
 if(id==='rajada-mistica'&&temInv(u,'lanca-mistica')){x=Object.create(x);x.alcance=300}
 if(mt==='acelerada'&&x.tempo==='acao'){x=Object.create(x);x.tempo='bonus'}
 else if(mt==='distante'&&metaServe(u,mt,id)){x=Object.create(x);x.alcance=x.alcance<=5?30:x.alcance*2}
 else if(mt==='estendida'&&metaServe(u,mt,id))x=dobraDuracao(x)
 else if(mt==='transmutada'&&metaServe(u,mt,id))x=transmuta(x,u.metaTipo);
 if(x.area&&x.area.forma==='faixa'&&u.giroArea){x=Object.create(x);x.area=Object.assign({},x.area,{giro:1})}return x}
function mgNivel(u,id){var m=MG[id],x;
 if(!m.circ){var baixo=u.fi.nivel&&u.fi.nivel<5;if(baixo&&(m.dano||m.danoFerido)){x=Object.create(m);if(m.dano)x.dano=m.dano.replace(/^2d/,'1d');if(m.danoFerido)x.danoFerido=m.danoFerido.replace(/^2d/,'1d')}
  if(m.raiosNivel){x=x||Object.create(m);x.raios=baixo?1:2}
  if(m.lamina&&baixo){x=x||Object.create(m);x.danoAcerto=null;x.danoSalto=null;if(m.danoMove)x.danoMove='1d8'}return x||m}
 /* espaço maior: o do pacto, ou o círculo escolhido no menu (u.circEsc, só para esta magia) */
 var ce=u.fi.pacto>m.circ?u.fi.pacto:(u.circEsc&&u.circEsc.id===id&&u.circEsc.c>m.circ?u.circEsc.c:0);
 if(ce){x=Object.create(m);x.gasta=ce;if(MAIS_CIRCULO[id])MAIS_CIRCULO[id](x,ce-m.circ);return x}
 return m}
function alvosValidos(u,acao){
 var lista=[];
 if(acao.tipo==='arma')U.forEach(function(o){if(o.team!==u.team&&!o.morto&&ataqueAgora(u,o,acao.arma))lista.push(o)});
 else if(acao.tipo==='magia'){var mg=mgDe(u,acao.id),alc=mg.alcance||5;
  var fam0=familiarPara(u,mg);
  U.forEach(function(o){if(o.morto)return;var dd=o===u?0:R5.distPes3(u,o,altura(u),altura(o)),ori=u,od=o===u?null:origemMagia(u,mg,o,altura(o),mg.alvo==='inimigo'?o:null);if(od&&od!==u)ori=od;else if(dd>Math.max(5,alc)){if(!(fam0&&o!==fam0&&R5.distPes3(fam0,o,altura(fam0),altura(o))<=5))return;ori=fam0}
   if(mg.alvo==='inimigo'&&o.team!==u.team&&!ocultoDe(o,u.team)&&linhaDeVisao(ori,o)&&!enfeiticadoPor(u,o)&&(mg.ataque||ve(ori,o))&&(!mg.soHumanoide||o.fi.humanoide)&&(!mg.soFera||o.fi.fera)&&(!o.ef.paralisado||!(mg.condAlvo&&mg.condAlvo.k==='paralisado'))&&!((mg.efeito==='marca'||mg.efeito==='bruxaria')&&o.ef[mg.efeito]&&o.ef[mg.efeito].fonte===u)&&!((mg.efeito==='marca'||mg.efeito==='bruxaria')&&o.hp<=0)&&(!mg.metal||carregaMat(o,'metal').length))lista.push(o);
   if((mg.alvo==='aliado'||mg.alvo==='aliados')&&o.team===u.team&&(mg.soCaido?(o.hp<=0&&!o.estavel):(mg.cura?o.hp<o.hpMax:!(mg.efeito&&o.ef[mg.efeito]))))lista.push(o);
   if(mg.ambos&&o.team!==u.team&&!ocultoDe(o,u.team)&&linhaDeVisao(ori,o)&&ve(ori,o)&&!(mg.efeito&&o.ef[mg.efeito]))lista.push(o);
   if(mg.alvo==='si'&&o===u&&!(mg.efeito&&o.ef[mg.efeito]))lista.push(o);
   if(mg.alvo==='aliado'&&mg.soFera&&o.team!==u.team&&o.ef.enfeiticado&&o.ef.enfeiticado.fonte===u&&!(mg.efeito&&o.ef[mg.efeito]))lista.push(o);   /* Elo Bestial: fera amiga ou enfeitiçada por quem conjura */
   if(mg.ouSi&&o===u)lista.push(o)});
  if(mg.restaura)lista=lista.filter(function(o){return restauraveis(o,mg).length});
  if(mg.apoio==='armaMagica'){var mm=mgDe(u,mg.id).mais;lista=lista.filter(function(o){return armasMagicaveis(o).length&&!(o.ef.armaMagica&&o.ef.armaMagica.mais>=mm)})}
  if(mg.apoio==='vinculo'||mg.apoio==='transfere')lista=lista.filter(function(o){return o!==u});
  if(mg.apoio==='auxilio'){var pm=mgDe(u,mg.id).pv;lista=lista.filter(function(o){return !(o.ef.auxilio&&o.ef.auxilio.pv>=pm)})}
  if(mg.soFera)lista=lista.filter(function(o){return o.fi.fera&&(!mg.intMax||!o.fi.atr||o.fi.atr.int<=mg.intMax)});
  if(mg.maxTam)lista=lista.filter(function(o){return B5.tamN(o.fi)<=B5.TAM[mg.maxTam]});
  if(mg.semArmadura)lista=lista.filter(function(o){return !o.fi.armadura&&!o.fi.armaduraArcanaJa});
  if(mg.lamina)lista=lista.filter(function(o){return o===u||!!armaLamina(u,o)});}
 else if(acao.tipo==='expulsar')lista=alvos9(u,function(o){return tipoEh(o,'morto')});
 /* engolido: só alcança quem o engoliu (e a si mesmo); de fora, ninguém alcança quem está dentro */
 return lista.filter(function(o){return dentro(u)?(o===u||o===u.engolidoPor):(o===u||!dentro(o))});
}
/* casas atingidas por uma magia de área apontada para p; parede e árvore protegem quem está atrás
   (a Bola de Fogo contorna cantos: pega tudo no raio) */
function celulas(u,mg,p){if(!mg.area)return areaDe(p[0],p[1],mg.raio);var si=mg.area.de==='si',ox=si?u.x:p[0],oz=si?u.z:p[1],oa2=si?u.alt:.9;
 return B5.area(mg.area,u,{x:p[0],z:p[1]},V.COLS,V.ROWS).filter(function(q){return (q[0]===ox&&q[1]===oz)||visaoP(ox,oz,oa2,q[0],q[1],.9,false)>0})}
function areaDe(cx,cz,raio){var r=raio/R5.PE_CASA,out=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(R5.dist(cx,cz,x,z)<=r)out.push([x,z]);return out}
function ehDaRaca(u,id){return !!(u.fi.racaMagias&&u.fi.racaMagias.indexOf(id)>=0)}
function kiDaMagia(u,id){return (u.fi.kiMagias&&u.fi.kiMagias[id])||0}
/* "Once you reach 5th level in this class, you can spend additional ki points to increase the level of an elemental discipline spell that you cast, provided that the spell has an enhanced
   effect at a higher level": até 3 ki do 5º ao 8º nível, 4 do 9º, 5 do 13º e 6 do 17º. As Artes das Sombras custam sempre 2 */
function kiMaxMagia(u,id,kc){var n=u.fi.monge?u.fi.monge.nivel:0;return u.fi.disc&&n>=5&&MAIS_CIRCULO[id]?Math.max(kc,n>=17?6:n>=13?5:n>=9?4:3):kc}
function gastaEspaco(u,mg){var kc=kiDaMagia(u,mg.id);if(u.trevaPts&&mg.id==='escuridao'){u.rec.feiticaria-=2;log('<b>'+u.name+'</b> gasta 2 pontos de feitiçaria (Olhos do Escuro): enxerga através desta Escuridão.')}else if(mg.circ>0&&ehDaRaca(u,mg.id)&&u.rec['raca_'+mg.id]>0){u.rec['raca_'+mg.id]--;log('<b>'+u.name+'</b> usa a magia da raça (uma vez por descanso).')}else if(kc){var ck=kc+espacoDe(u,mg.id)-MG[mg.id].circ;u.rec.ki-=ck;log('<b>'+u.name+'</b> gasta '+ck+' ki.')}else if(mg.circ>0&&gratisDe(u,mg.id)&&espacoDe(u,mg.id)===MG[mg.id].circ){u.rec[gratisDe(u,mg.id)]--;log('<b>'+u.name+'</b> conjura sem gastar espaço ('+(NOME_REC[u.fi.gratis[mg.id]]||'')+': '+(u.rec[u.fi.gratis[mg.id]])+' restantes).')}else if(mg.circ>0){u.slots[espacoDe(u,mg.id)]--}if(mg.tempo==='bonus')u.magiaBonus=true;else if(mg.circ>0)u.magiaAcao=true}
async function conjurar(u,id,alvo,ponto,opt){
 var m0=MG[id];if(m0.sopro)return exalaSopro(u,id,ponto);if(m0.sopraRaca)return exalaRaca(u,id,ponto);if(m0.poder)return PODERES[m0.poder](u,id,ponto);if(u.ef.furiaB){log('<b>'+u.name+'</b> está em Fúria e não consegue conjurar.');return}
 var solta=!!(opt&&opt.preparada);
 /* o círculo fica fixo do começo ao fim: gastar o último espaço de um círculo não pode fazer a magia "subir" no meio */
 if(solta){if(opt.circ)u.circEsc={id:id,c:opt.circ}}else if(m0.circ&&!u.fi.pacto&&!(u.circEsc&&u.circEsc.id===id))u.circEsc={id:id,c:espacoDe(u,id)};
 var circ0=m0.circ?espacoDe(u,id):0,antes=CONJ,c1=u.conc,dd=[R5.rerola,R5.rerolou,R5.min2],mt=u.ef.meta||null,gem=null,cst=0;
 /* metamagia armada: só entra, e só gasta pontos, na magia em que ela serve; senão continua armada */
 if(mt){cst=custoMeta(mt,{circ:circ0});var serve=u.rec.feiticaria>=cst&&metaServe(u,mt,id,solta);if(serve&&mt==='gemea'){gem=await segundoAlvo(u,id,alvo||(Array.isArray(ponto)&&ponto[0]&&ponto[0].fi?ponto[0]:null));serve=!!gem}
  if(!serve){log(NOME_META[mt]+' não serve para '+m0.nome+' agora: nenhum ponto gasto, e ela continua armada.');mt=null}}
 /* 'perdida' = anulada, ou barrada pelo Santuário: não chegou a sair */
 CONJ={u:u,id:id,m:m0,meta:mt,circ:circ0,conc0:c1,escola:(catMagia(m0)||[])[3],elev:mt==='elevada'?true:null,pegos:opt&&opt.alvos&&opt.alvos.length>1?opt.alvos.filter(function(o,i,a){return a.indexOf(o)===i}):null,poupa:{}};
 var m1=mgDe(u,id),pot=!!(u.ef.metaP&&u.rec.feiticaria>cst&&temDano(m1));
 R5.min2=!!(u.fi.adepto&&m1.tipo===u.fi.adepto);   /* Adepto Elemental: 1 no dado de dano conta como 2 */if(tal(u,'chamas-flegetos')&&m1.tipo==='fogo'){poeEf(u,'chamasFle',{fonte:u,ate:{u:u,quando:'fim',turno:u.turnoNum+1}},true);flutua(u,'chamas','#ff9a50')}
 if(mt){delete u.ef.meta;u.rec.feiticaria-=cst;log('<b>'+u.name+'</b> usa '+NOME_META[mt]+' ('+cst+' ponto'+(cst>1?'s':'')+').');if(mt==='sutil')u.sutilAgora=true}
 R5.rerola=pot?carMeta(u):0;R5.rerolou=0;
 if(id==='escuridao'&&!solta&&podeTreva(u))u.trevaPts=!(u.slots[circ0]>0)||await escolheOpcaoR('Olhos do Escuro','Pagar a Escuridão com 2 pontos de feitiçaria (aí você enxerga através dela) ou com um espaço?',[{v:'pontos',rot:'2 pontos'},{v:'espaco',rot:'Espaço de '+circ0+'º'}])==='pontos';
 var mxD=armaDestrutiva(u,m1.tipo);
 try{var saiu=await conjurar0(u,id,alvo,ponto,opt)!=='perdida';if(saiu&&u.fi.dom&&u.fi.dom.k==='ordem'&&m0.circ>0)await vozDaAutoridade(u,[alvo].concat(Array.isArray(ponto)&&ponto[0]&&ponto[0].fi?ponto:[]));
  /* livro: conjurar outra magia de concentração acaba com a de antes, mesmo que ninguém seja afetado (todos resistem ao Fogo das Fadas, o Raio de Bruxa erra) */
  if(saiu&&m0.conc&&c1&&u.conc===c1&&c1.efeito!=='preparada')fimConc(u,'troca de concentração');
  if(saiu&&gem&&!gem.morto){CONJ.segundo=1;CONJ.pegos=null;log(NOME_META.gemea+': '+m0.nome+' também vai em '+gem.name+'.');await conjurar0(u,id,m0.alvo==='aliados'?null:gem,m0.alvo==='aliados'?[gem]:null,{preparada:true,circ:circ0})}
  if(saiu&&circ0>0){u.magiaNoTurno=turnoId();u.movMagia=u.mov}   /* conjurou uma magia de 1º círculo ou maior neste turno (Magia Tempestuosa, Marés do Caos) */
  if(saiu)protecaoArcana(u,CONJ.escola,circ0);
  if(saiu&&circ0>0&&CONJ.curou)await depoisDeCurar(u);
  if(saiu&&circ0>0&&u.fi.feit&&u.fi.feit.k==='selvagem')surtoFeiticeiro(u);
  if(CONJ.elev&&u.conc&&u.conc.magia===id)u.conc.elev=1;   /* a área ainda não pediu salvaguarda (Teia, Névoa Fétida): a primeira de um inimigo é a que sai com desvantagem */
 }finally{CONJ=antes;if(pot&&R5.rerolou){u.rec.feiticaria--;delete u.ef.metaP;log('<b>'+u.name+'</b> usa '+NOME_META.potencializada+' (1 ponto): rola de novo '+R5.rerolou+' dado'+(R5.rerolou>1?'s':'')+' de dano.')}
  R5.rerola=dd[0]||0;R5.rerolou=dd[1]||0;R5.min2=!!dd[2];u.sutilAgora=false;u.trevaPts=false;fimDestrutiva(u,mxD);if(u.circEsc&&u.circEsc.id===id)u.circEsc=null}}
/* área com salvaguarda e dano (o caminho das áreas, etapa 2): prévia, aliados na área e cobertura a partir da origem.
   Usado pelas magias de área e pelo Sopro do Dragão (exalar não é conjurar, mas a área se resolve igual) */
async function efeitoArea(u,mg,cj,ponto,id){if(mg.tipoArma){var wq=u.ultArma||(u.fi.armas&&u.fi.armas[0]);mg=Object.assign({},mg,{tipo:(wq&&wq.tipo)||'perfurante'})}await gesto(u);var si=mg.alvo==='direcao'||mg.alvo==='aoRedor',cx=ponto[0],cz=ponto[1],cel=celulas(u,mg,ponto);if(mg.dano)servoAtingido(cel);
  if(mg.incendeia==='area'){await tiro('fogo',peito(u),new T.Vector3(V.WX(cx)+.5,H(cx,cz)*LV+.4,V.WZ(cz)+.5));fx('bola_fogo',noChao(cx,cz))}
  else if(mg.fx){cel.forEach(function(q,i){setTimeout(function(){fx(mg.fx,noChao(q[0],q[1]),mg.fxTinta?{tinta:mg.fxTinta}:null)},R5.dist(u.x,u.z,q[0],q[1])*70)});await espera(450)}
  if(mg.fxChao){fx(mg.fxChao,noChao(u.x,u.z));await espera(350)}
  var cobertos=[];
  if(mg.tipo==='fogo'||mg.incendeia||mg.acendeArea)cel.forEach(function(q){teiaPega(q[0],q[1],mg.nome)});
  var rr3=mg.dano?R5.rolar(mg.dano):null,pegos=U.filter(function(o){return !o.morto&&!dentro(o)&&!(si&&o===u)&&!passaPorBaixo(mg,o)&&cel.some(function(q){return q[0]===o.x&&q[1]===o.z})});
  if(CONJ&&CONJ.u===u&&CONJ.id===id)CONJ.pegos=pegos;
  if(mg.fxAlvo&&pegos.length){pegos.forEach(function(o,i){setTimeout(function(){fx(mg.fxAlvo,noChao(o.x,o.z))},i*140)});await espera(520)}
  if(rr3)await mostra({titulo:mg.nome+': '+pegos.length+' na área',linhas:[{rot:'Dano',chips:rr3.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr3.total+' '+mg.tipo+(mg.salv?mg.metade?' (metade se passar)':' (nada se passar)':''),fim:rr3.total,cls:'dn'}]});
  log(mg.nome+(rr3?': '+rr3.texto+' = '+rr3.total+' de '+mg.tipo:'')+'. Atingidos: '+(pegos.map(function(o){return o.name}).join(', ')||'ninguém')+'.');
  if(mg.incendeia==='area'){var rq=mg.raio/R5.PE_CASA,acesos=[];cel.forEach(function(q){var dq=R5.dist(cx,cz,q[0],q[1]);if(dq<=rq*.5||Math.random()<.8-.45*dq/rq)queima(q[0],q[1]);if(acende(q[0],q[1]))acesos.push(q)});
   if(acesos.length)log('Pegam fogo: '+listaObjetos(acesos)+' (queimam por 3 rodadas).','ko')}
  var empurrar=[],medosos=[];for(var q=0;q<pegos.length;q++){var o=pegos[q];if(mg.padrao&&o.ef.cego){flutua(o,'não vê','#d8d4ee');log(o.name+' não enxerga o Padrão Hipnótico: não é afetad'+oa(o)+'.');continue}   /* "cada criatura na área que vê o padrão" */
   var cbA=mg.salv==='des'&&!mg.ignoraCob?cobertura(si?u.x:cx,si?u.z:cz,si?u.alt:.9,o,si?[u]:[],u.team):{b:0},ok3=mg.salv?await salvaguarda(o,mg.salv,cj.cd,null,(cbA.b&&cbA.b<99)||(mg.inorganico&&o.fi.inorganico)?Object.assign(cbA.b&&cbA.b<99?{mod:cbA.b,txt:'cobertura'}:{},mg.inorganico&&o.fi.inorganico?{neg:['material inorgânico']}:{}):null):false;
   if(rr3&&(!ok3||mg.metade))await danoMagia(o,rr3.total,mg.tipo,u,null,ok3);
   if(mg.cond&&!ok3&&!o.morto&&o.hp>0)poeEf(o,mg.cond.k,{fonte:u,dur:mg.cond.n?{n:mg.cond.n,u:u,quando:mg.cond.quando||'inicio'}:null,salva:mg.cond.salva?{atr:mg.salv,cd:cj.cd,quando:'fim',nome:mg.nome}:null});
   if(mg.medo&&!ok3&&!o.morto&&o.hp>0){var qL=largaNaMao(o);if(qL.length)log(o.name+' larga '+qL.join(' e ')+' no chão de susto.');if(poeEf(o,'amedrontado',{fonte:u,conc:true,foge:1,salva:{atr:'sab',cd:cj.cd,quando:'fim',nome:mg.nome,semVer:1}},true)){medosos.push(o);flutua(o,'apavorad'+oa(o),'#c9a0ff')}}
   if(mg.padrao&&!ok3&&!o.morto&&o.hp>0&&poeEf(o,'enfeiticado',{fonte:u,conc:true,padrao:1},true)){poeEf(o,'incapacitado',{fonte:u,conc:true,padrao:1},true);medosos.push(o);flutua(o,'hipnotizad'+oa(o),'#ffd0f0')}
   if(mg.semReacaoFalha&&!ok3&&!o.morto&&o.hp>0){o.ef.semReacao={ate:{u:o,quando:'inicio'}};flutua(o,'sem reação','#c9b0f0');log(o.name+' não pode reagir até o próximo turno dele.')}
   if(mg.empurraArea&&!ok3&&!o.morto)empurrar.push(o);
   if(mg.acido&&!ok3&&!o.morto&&o.hp>0)cobertos.push(o);else if(mg.acido&&ok3)flutua(o,'escapou','#d8d4ee')}
  if(mg.medo||mg.padrao){if(medosos.length){iniciaConc(u,id,mg.medo?'amedrontado':'incapacitado',medosos);log(mg.medo?'Apavorad'+(medosos.length>1?'os':oa(medosos[0]))+': '+nomes(medosos)+' (largam o que seguram e fogem de '+u.name+' a cada turno; concentração, 1 minuto).':'Hipnotizad'+(medosos.length>1?'os':oa(medosos[0]))+': '+nomes(medosos)+' (enfeitiçad'+(medosos.length>1?'os':oa(medosos[0]))+', incapacitad'+(medosos.length>1?'os':oa(medosos[0]))+' e sem andar; acaba com dano ou se alguém sacudir; concentração, 1 minuto).')}else log('Ninguém cai no feitiço: a magia termina.')}
  /* Infusão Cáustica de Tasha: quem falhou fica coberto de ácido (dano no começo de cada turno; uma ação raspa) */
  if(mg.acido){if(cobertos.length){iniciaConc(u,id,'caustico',cobertos);cobertos.forEach(function(o){poeEf(o,'caustico',{fonte:u,conc:true,gat:{quando:'inicio',dano:mg.acido,tipo:mg.tipo||'ácido',nome:mg.nome}},true);flutua(o,'ácido','#b8f060')});
    log('Cobert'+(cobertos.length>1?'os':oa(cobertos[0]))+' de ácido: '+nomes(cobertos)+' ('+mg.acido+' de ácido no começo de cada turno, até alguém usar a ação para raspar; concentração).')}
   else log('Ninguém fica coberto de ácido: a magia termina.')}
  /* Tremor de Terra: a terra solta e a pedra em volta viram terreno difícil */
  if(mg.tremor){var tq=cel.filter(function(q){var t=M[q[0]][q[1]];return !(mg.alvo!=='ponto'&&q[0]===u.x&&q[1]===u.z)&&t.walk&&!t.water&&!t.tree&&!t.barrel&&/^(grass|flowers|cobble|stoneTop|dirtTop)$/.test(t.top)&&!magicoEm('terra',q[0],q[1])});
   tq.forEach(function(q){var a={tipo:'terra',x:q[0],z:q[1],dono:u,tremor:1};MAGICO.push(a);decalMagico(a)});if(tq.length)log('O chão '+(mg.alvo==='ponto'?'da área':'em volta de '+u.name)+' racha: '+tq.length+' casa'+(tq.length>1?'s viram':' vira')+' terreno difícil.')}
  /* Onda Trovejante: quem falhou é empurrado para longe de quem conjurou (os mais longe primeiro, para não se atrapalharem) */
  if(mg.empurraArea){empurrar.sort(function(a,b){return R5.dist(u.x,u.z,b.x,b.z)-R5.dist(u.x,u.z,a.x,a.z)});for(var e2=0;e2<empurrar.length;e2++)await empurraCasas(u,empurrar[e2],mg.empurraArea/R5.PE_CASA,mg.nome)}
  /* Maremoto: a água se espalha e apaga as chamas expostas na área e a até 9 m dela */
  if(mg.apagaFogo){var af=[];for(var ax=0;ax<V.COLS;ax++)for(var az=0;az<V.ROWS;az++)if(cel.some(function(c){return R5.dist(c[0],c[1],ax,az)*R5.PE_CASA<=mg.apagaFogo}))af.push([ax,az]);
   var nAp=apagaChamas(af);if(nAp){visV++;checaVisao();log('A água se espalha e apaga '+nAp+' chama'+(nAp>1?'s':'')+' exposta'+(nAp>1?'s':'')+'.')}}
  /* Mãos Flamejantes e Relâmpago: objetos inflamáveis na área pegam fogo */
  if(mg.acendeArea){var ox2=si?u.x:cx,oz2=si?u.z:cz,naCel=function(x,z){return (x===ox2&&z===oz2)||cel.some(function(c){return c[0]===x&&c[1]===z})};
   /* o objeto pega fogo se o fogo chega na casa da frente dele (a casa do objeto em si não é "vista": ele tapa a visão) */
   var ac2=B5.area(mg.area,u,{x:cx,z:cz},V.COLS,V.ROWS).filter(function(q){return inflamavel(q[0],q[1])&&(naCel(q[0],q[1])||naCel(q[0]+Math.sign(ox2-q[0]),q[1]+Math.sign(oz2-q[1])))&&acende(q[0],q[1])});if(ac2.length)log('Pegam fogo: '+listaObjetos(ac2)+' (queimam por 3 rodadas).','ko')}
}
async function conjurar0(u,id,alvo,ponto,opt){
 fimInvis(u,'conjura uma magia');
 var mg=mgDe(u,id),cUso=espacoDe(u,id),via=null;if(!(opt&&opt.preparada))gastaEspaco(u,mg);else if(u.conc&&u.conc.efeito==='preparada')u.conc=null;var nome=mg.nome+' ('+mg.en+')';
 if(escondido(u)&&!mg.ataque&&!u.sutilAgora)revela(u,'<b>'+u.name+'</b> fala as palavras da magia e se revela.');
 log('<b>'+u.name+'</b> conjura <b>'+nome+'</b>'+(mg.circ?' ('+(opt&&opt.preparada?(mg.gasta||mg.circ):cUso)+'º círculo)':' (truque)')+(alvo?' em '+alvo.name:'')+'.');
 if(alvo)olhar(u,alvo);else if(ponto)olhar(u,{x:ponto[0],z:ponto[1]});
 /* magia de aliados (Aprimorar Habilidade, Invisibilidade): a lista vem em ponto; quem está fora do toque de quem conjura é tocado pelo familiar */
 var tocaL=(alvo?[alvo]:mg.alvo==='aliados'?listaApoio(u,ponto):[]).filter(function(o){return o!==u&&!origemMagia(u,mg,o,altura(o),null)});
 if(tocaL.length&&!(opt&&opt.preparada)&&ehToque(mg)){var fv=familiarPara(u,mg);
  if(fv&&tocaL.every(function(o){return R5.distPes3(fv,o,altura(fv),altura(o))<=5})){via=fv;via.reacao=false;olhar(via,tocaL[0]);flutua(via,'entrega','#ffd08a');log('<b>'+via.name+'</b> entrega o toque de '+mg.nome+' a '+nomes(tocaL)+' (gasta a reação '+(fem(via)?'dela':'dele')+').');if(!mg.ataque)await golpe(via)}}
 if(!(opt&&opt.preparada)){var cC={quem:u,id:id,mg:mg,alvo:alvo,ponto:ponto,anula:false,nivel:mg.circ?(opt&&opt.preparada?(mg.gasta||mg.circ):cUso):0};await reage('conjura',cC);if(cC.anula){flutua(u,'anulada','#d8d4ee');log('A magia de '+u.name+' ('+mg.nome+') se perde'+(mg.circ?'; o espaço foi gasto':'')+'.');return 'perdida'}}
 if(u.ef.lentidao&&u===ativo&&mg.tempo==='acao'&&!(opt&&opt.preparada)&&await atrasaMagia(u,mg,cUso,{id:id,alvo:alvo||null,ponto:ponto||null,alvos:opt&&opt.alvos||null}))return 'perdida';
 var cj=cjDe(u,id);
 /* Santuário: conjurar magia que afeta um inimigo acaba o Santuário de quem conjura; mirar um protegido com magia que faz mal pede
    Sabedoria antes (as magias com jogada de ataque, e as lâminas, conferem em atacar) */
 if(mg.alvo==='inimigo'&&mg.efeito!=='golpeCerteiro'){var L0=((opt&&opt.alvos)||(alvo?[alvo]:[])).filter(function(o,i,a){return o&&o!==u&&a.indexOf(o)===i});
  L0.forEach(function(o){livraMorto(u,o)});
  if(L0.some(function(o){return o.team!==u.team}))fimSantuario(u,'conjura uma magia num inimigo');
  /* Duelo Compelido: quem conjurou mirar outro inimigo, ou um aliado dele mirar o duelista, acaba a magia */
  if(u.conc&&u.conc.efeito==='duelo'&&id!=='duelo-compelido'&&L0.some(function(o){return o.team!==u.team&&o!==u.conc.alvos[0]}))fimConc(u,'mira outra criatura');
  L0.forEach(function(o){var dl=o.ef.duelo;if(dl&&dl.fonte!==u&&dl.fonte.team===u.team&&dl.fonte.conc&&dl.fonte.conc.efeito==='duelo')fimConc(dl.fonte,u.name+' conjura uma magia em '+o.name)});
  if(!mg.ataque&&!mg.lamina&&L0.some(function(o){return barraMira(u,o)})){var L1=await santuarioMagia(u,mg,id,L0);
   if(!L1.length){flutua(u,'perdeu a magia','#d8d4ee');log('<b>'+u.name+'</b> não consegue mirar ninguém: '+mg.nome+' se perde (Santuário)'+(mg.circ?'; o espaço foi gasto':'')+'.');return 'perdida'}
   if(opt&&opt.alvos)opt=Object.assign({},opt,{alvos:L1});alvo=L1[0]}}
 if(mg.ataque){
  var tipoA=mg.tipo,tiroA=mg.tiro,impA=mg.impacto;
  if(mg.tipos){tipoA=await escolheOpcaoR(mg.nome,'Que tipo de dano?',mg.tipos.map(function(t){return {v:t,rot:cap(t),ic:ORBE_IC[t]||'magia'}}));tiroA=ORBE_TIRO[tipoA]||mg.tiro;impA=ORBE_IMP[tipoA]||mg.impacto;log(mg.nome+': '+tipoA+'.')}
  var arma={nome:mg.nome,dano:mg.dano,semDano:mg.semDano,tipo:tipoA,magia:1,atk:cj.ataque,magiaDist:mg.ataque==='dist',tiro:tiroA,impacto:impA,impTinta:mg.impTinta,distancia:mg.ataque==='dist'?[mg.alcance,mg.alcance]:null,alcance:mg.ataque==='corpo'?mg.alcance:undefined};
  if(mg.caos){await raioCaos(u,mg,arma,alvo);return}
  if(mg.enfraquece)iniciaConc(u,id,'enfraquecido',[]);
  if(mg.vampirico){iniciaConc(u,id,'vampirico',[]);u.conc.dano=mg.dano}
  if(id==='rajada-mistica'&&temInv(u,'explosao-agonizante'))arma.dano=arma.dano+'+'+u.fi.brux.car;
  var n=mg.raios||1,lista=opt&&opt.alvos;
  for(var i=0;i<n;i++){if(lista)alvo=lista[Math.min(i,lista.length-1)];if(alvo.morto)continue;var res=await atacar(u,alvo,arma,{titulo:u.name+' · '+mg.nome+(n>1?' ('+(i+1)+'/'+n+')':''),de:via,origem:via?null:saiDaDuplicata(u,mg,alvo)});
   if(res.acerto&&mg.vampirico)curaVampirica(u,res.causado);
   if(res.acerto&&!alvo.morto&&id==='rajada-mistica')await rajadaInvocada(u,alvo);
   if(res.acerto&&!alvo.morto)await efeitosTruque(u,mg,alvo,cj);
   if(mg.erraMetade||mg.tardio)await flechaAcida(u,mg,alvo,res);
   if(res.acerto&&mg.lento&&!alvo.morto){alvo.ef.lento={ate:{u:u,quando:'inicio'}};flutua(alvo,'lento','#bfe8ff');log(alvo.name+' fica mais lento (−3 m) até o próximo turno de '+u.name+'.')}
   if(res.acerto&&mg.semReacao&&!alvo.morto){alvo.ef.semReacao={ate:{u:alvo,quando:'inicio'}};log(alvo.name+' não pode reagir até o próximo turno dele.')}
   if(res.acerto&&mg.nausea&&!alvo.morto&&alvo.hp>0){var okN=await salvaguarda(alvo,mg.nausea,cj.cd,alvo.name+': salvaguarda de Constituição contra '+mg.nome,alvo.ef.protVeneno?{pos:['Proteção contra Veneno']}:null);if(!okN)poeEf(alvo,'envenenado',{fonte:u,dur:{n:1,u:u,quando:'fim'}});else flutua(alvo,'resistiu','#d8d4ee')}
   if(mg.explode)await explodeFaca(u,mg,alvo,cj);
   if(res.acerto&&mg.enfraquece&&!alvo.morto&&alvo.hp>0){poeEf(alvo,'enfraquecido',{fonte:u,conc:true,salva:{atr:mg.enfraquece,cd:cj.cd,quando:'fim',nome:mg.nome}});if(u.conc&&u.conc.magia===id)u.conc.alvos=u.conc.alvos.concat([alvo]);flutua(alvo,'enfraquecid'+oa(alvo),'#a88860');log(alvo.name+' perde a força: ataques com arma que usam Força causam metade do dano. No fim de cada turno '+(fem(alvo)?'dela':'dele')+', Constituição (CD '+cj.cd+') para acabar.')}
   if(res.acerto&&mg.raioBruxa&&!alvo.morto&&alvo.hp>0){iniciaConc(u,id,'raioBruxa',[alvo]);alvo.ef.raioBruxa={fonte:u,conc:true,turno:u.turnoNum};flutua(alvo,'Raio de Bruxa','#fff08a');log('Um arco de energia liga '+u.name+' a '+alvo.name+': nos próximos turnos, a ação de '+u.name+' causa '+mg.raioBruxa+' elétrico automático (concentração).')}
   if(res.acerto&&mg.guia&&!alvo.morto){alvo.ef.guia={ate:{u:u,quando:'fim',turno:u.turnoNum}};flutua(alvo,'brilha','#fff3a0');log('O próximo ataque contra '+alvo.name+' tem vantagem.')}}
  return;
 }
 if(mg.misseis){var cM={atacante:u,alvo:alvo,misseis:true,acerto:true,caTot:ca(alvo),caMais:[]};if(!alvo.ef.escudoArcano)await reage('atingido',cM);
  if(alvo.ef.escudoArcano){await gesto(u);await tiro('magia',peito(u),peito(alvo));flutua(alvo,'bloqueou','#9fe0ff');log('O Escudo Arcano de '+alvo.name+' bloqueia os Mísseis Mágicos.');return}
  await gesto(u);var chips=[],tot=0;var voos=[];for(var k=0;k<mg.misseis;k++){voos.push(tiro('magia',peito(u),peito(alvo)).then(function(){fx('arcano_hit',peito(alvo))}));await espera(120)}await Promise.all(voos);
  for(k=0;k<mg.misseis;k++){var rr=R5.rolar(mg.dano);tot+=rr.total;chips.push({v:rr.faces[0].v,f:4})}
  await mostra({titulo:u.name+' · '+mg.nome+' → '+alvo.name,linhas:[{rot:'Dano',chips:chips,resto:'+1 cada = '+tot+' de energia',fim:tot,cls:'dn'}]});
  log('Mísseis Mágicos acertam sempre: '+tot+' de dano de energia.');await danoMagia(alvo,tot+maisHex(alvo,u)*(mg.misseis-1),'energia',u);return}
 if(mg.apoio){await APOIO[mg.apoio](u,mg,cj,alvo,ponto,id);return}
 if(mg.lugar){await LUGAR[mg.lugar](u,mg,cj,ponto,id);return}
 if(mg.lamina||mg.efeito&&TRUQUE_EF[mg.efeito]){await (mg.lamina?laminaConj:TRUQUE_EF[mg.efeito])(u,mg,alvo,cj,id);return}
 if((mg.dano||mg.empurra)&&mg.salv&&mg.alvo==='inimigo'&&(mg.fxS||(opt&&opt.alvos))){await truqueSalva(u,mg,cj,(opt&&opt.alvos)||[alvo]);return}
 if(mg.dano&&mg.salv&&mg.alvo==='aoRedor'&&!mg.area){await truqueAoRedor(u,mg,cj);return}
 if(mg.area&&mg.alvo==='aoRedor')ponto=[u.x,u.z];
 if(mg.comando){await comandoConj(u,mg,cj,(opt&&opt.alvos)||[alvo]);return}
 if(mg.sugestao){await sugestaoConj(u,mg,cj,alvo,id);return}
 if(mg.metal){await esquentaMetal(u,mg,cj,alvo,id);return}
 if(mg.condAlvo&&mg.salv&&mg.alvo==='inimigo'){await condPorSalva(u,mg,cj,(opt&&opt.alvos)||[alvo],id);return}
 if(mg.efeito==='santuario'){await gesto(u);fx('runas',pes(alvo),{tinta:TINTA.santuario,loop:false});poeEf(alvo,'santuario',{fonte:u,cd:cj.cd,dur:{n:10,u:u}},true);flutua(alvo,'santuário','#fff6d8');
  log('<b>'+alvo.name+'</b> fica sob o Santuário (CD '+cj.cd+', 1 minuto): quem quiser atacá-l'+oa(alvo)+', ou mirá-l'+oa(alvo)+' com uma magia que faz mal, passa antes em Sabedoria ou escolhe outro alvo. Acaba se '+alvo.name+' atacar, causar dano ou conjurar magia que afete um inimigo.');return}
 if(mg.spray){await sprayCores(u,mg,ponto);return}
 if(mg.efeito==='detectaMagia'||mg.efeito==='detectaBM'){await gesto(u);iniciaConc(u,id,mg.efeito,[u]);u.ef[mg.efeito]={fonte:u};fx('runas',pes(u),{tinta:mg.efeito==='detectaMagia'?'#b9d4ff':'#fff3c0',loop:false});flutua(u,mg.nome.toLowerCase(),'#fff0a0');painel(u);
  log('<b>'+u.name+'</b> conjura '+mg.nome+' (concentração, até 10 minutos): '+(mg.efeito==='detectaMagia'?'sente a magia a até 9 m e vê a aura das ilusões.':'sente aberrações, celestiais, elementais, fadas, corruptores e mortos-vivos a até 9 m, mesmo escondidos.'));
  if(mg.efeito==='detectaMagia')sentirMagia(u,true);else sentirBM(u,true);return}
 if(mg.agua){await aguaConj(u,mg,cj,ponto);return}
 if(mg.efeito==='duelo'){await gesto(u);fx('marca',peito(alvo),{tinta:'#ffd08a'});await espera(250);var okDu=await salvaguarda(alvo,'sab',cj.cd,alvo.name+': salvaguarda de Sabedoria contra '+mg.nome);
  if(okDu){flutua(alvo,'resistiu','#d8d4ee');log(alvo.name+' resiste ao '+mg.nome+'.');return}
  iniciaConc(u,id,'duelo',[alvo]);alvo.ef.duelo={fonte:u,cd:cj.cd,conc:true};flutua(alvo,'duelo!','#ffd08a');painel(alvo);orderBar();
  log('<b>'+alvo.name+'</b> é desafiad'+oa(alvo)+' por '+u.name+' (Duelo Compelido): desvantagem nos ataques contra qualquer outro, e Sabedoria para se afastar mais de 9 m de '+u.name+'.');return}
 if(mg.frutas){await gesto(u);fx('cura',peito(u),{tinta:'#a0f0a0'});(u.frutasL=u.frutasL||[]).push({n:mg.frutas,ate:rodada+14400});syncFrutas(u);flutua(u,'+'+mg.frutas+' frutinhas','#a0f0a0');painel(u);
  log('<b>'+u.name+'</b> conjura Bom Fruto: '+mg.frutas+' frutinhas na mão ('+u.frutas+' ao todo). Comer uma, ou dar a um aliado a 1,5 m, gasta a ação e cura 1 PV; elas perdem a força em 24 horas.');return}
 if(mg.efeito==='heroismo'){await gesto(u);var hm=R5.mod(u.fi.atr[cj.atr]),hs=ponto||[alvo];iniciaConc(u,id,'heroismo',hs);
  hs.forEach(function(o){o.ef.heroismo={fonte:u,pvt:Math.max(0,hm)};if(o.ef.amedrontado)tiraEf(o,'amedrontado',o.name+' não está mais amedrontad'+oa(o)+' (Heroísmo).');fx('reforco',pes(o),{tinta:'#ffd08a'});flutua(o,'heroísmo','#ffd08a')});
  log('Heroísmo em '+nomes(hs)+': imune a amedrontado e '+Math.max(0,hm)+' PV temporários no começo de cada turno (concentração).');return}
 if(mg.dano&&mg.salv&&mg.alvo==='inimigo'){await gesto(u);fx(mg.fxP||'chama_sagrada',pes(alvo),mg.fxTinta?{tinta:mg.fxTinta}:undefined);await espera(380);var cbS=mg.salv==='des'&&!mg.ignoraCob?coberturaAtaque(u,alvo,{}):{b:0},surdo=mg.foge&&alvo.ef.surdo,ok=surdo?true:await salvaguarda(alvo,mg.salv,cj.cd,null,cbS.b?{mod:cbS.b,txt:'cobertura'}:null);if(surdo)log(alvo.name+' está surd'+oa(alvo)+': não ouve os sussurros (passa sozinh'+oa(alvo)+').');
  if(!ok||mg.metade){var rr2=R5.rolar(mg.dano),q2=ok?Math.floor(rr2.total/2):rr2.total;await mostra({titulo:mg.nome+' → '+alvo.name,linhas:[{rot:'Dano',chips:rr2.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr2.total+' '+mg.tipo+(ok?' (passou: metade, '+q2+')':''),fim:q2,cls:'dn'}]});log(alvo.name+(ok?' passa na salvaguarda e sofre metade: ':' sofre ')+rr2.texto+' = '+rr2.total+(ok?' → '+q2:'')+' de dano '+mg.tipo+'.');await danoMagia(alvo,q2,mg.tipo,u)}
  else{flutua(alvo,'resistiu','#d8d4ee');log(alvo.name+' escapa de '+mg.nome+'.')}
  if(mg.foge&&!ok&&!alvo.morto&&alvo.hp>0)await fogeSussurros(u,alvo);
  if(mg.rastreia)rastreiaCravo(u,mg,id,alvo,ok);return}
 if(mg.zona){await ZONA[mg.zona](u,mg,cj,ponto,id);return}
 if(mg.area||(mg.raio&&mg.dano)){await efeitoArea(u,mg,cj,ponto,id);return}
 if(mg.sono){await gesto(u);var cx2=ponto[0],cz2=ponto[1];fx('sono',noChao(cx2,cz2));await espera(350);var rs=R5.rolar(mg.sono),pool=rs.total;
  var cand=U.filter(function(o){return !o.morto&&o.hp>0&&consciente(o)&&!o.fi.mortoVivo&&R5.dist(cx2,cz2,o.x,o.z)<=mg.raio/R5.PE_CASA}).sort(function(a,b){return a.hp-b.hp});
  await mostra({titulo:'Sono: '+rs.total+' PV de criaturas',linhas:[{rot:mg.sono,chips:rs.faces.map(function(fc){return {v:fc.v,f:8}}),resto:' = '+rs.total,fim:rs.total,cls:'dn'}]});
  var dorm=[];cand.forEach(function(o){if(o.hp<=pool){pool-=o.hp;poeEf(o,'dormindo',{dur:{n:10,u:u}},true);dorm.push(o.name);tocar(o,'ko');flutua(o,'dormiu','#d0d0ff')}});
  log('Sono: '+(dorm.length?dorm.join(', ')+' adormece'+(dorm.length>1?'m':''):'ninguém dorme')+'. (Mortos-vivos não dormem.)');return}
 if(mg.cura){await gesto(u);var alvos=mg.alvo==='aliados'?ponto:[alvo],bonusC=cj?R5.mod(u.fi.atr[cj.atr]):0,disc=maisVida(u,mg.gasta||mg.circ);
  for(var a=0;a<alvos.length;a++){var al=alvos[a],rc=R5.rolar(mg.cura),erC=bonusArtif(u,'cura'),totc=rc.total+bonusC+disc+erC;
   await mostra({titulo:mg.nome+' → '+al.name,linhas:[{rot:'Cura',chips:rc.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:R5.sinal(bonusC)+(disc?' +'+disc+' (Discípulo da Vida)':'')+(erC?' +'+erC+' (Erudito Alquímico)':'')+' = '+totc,fim:'+'+totc,cls:'ok'}]});
   totc=curaMax(al,rc,totc,u);log(al.name+' recupera '+totc+' PV.');cura(al,totc,u)}return}
 if(mg.pvt){await gesto(u);var rv=R5.rolar(mg.pvt);fx(mg.efeito==='agathys'?'gelo_hit':'reforco',mg.efeito==='agathys'?peito(u):pes(u),mg.efeito==='agathys'?null:{tinta:'#b0b8c8'});
  if(rv.faces.length)await mostra({titulo:u.name+' · '+mg.nome,linhas:[{rot:'PV temp.',chips:rv.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:R5.sinal(R5.expr(mg.pvt).mod)+' = '+rv.total,fim:'+'+rv.total,cls:'ok'}]});
  var eraP=u.pvt||0;poePVT(u,rv.total);
  if(mg.efeito==='agathys'&&u.pvt===rv.total&&rv.total>eraP){u.ef.agathys={frio:mg.frio,fonte:u};flutua(u,'gelo','#bfe8ff');log('Enquanto durarem esses PV temporários, quem acertar '+u.name+' corpo a corpo sofre '+mg.frio+' de frio.')}return}
 if(mg.proxGolpe){await gesto(u);iniciaConc(u,id,'proxGolpe',[u]);u.ef.proxGolpe=Object.assign({id:id,nome:mg.nome,cd:cj.cd},mg.proxGolpe);fx('reforco',pes(u),{tinta:PROX_TINTA[mg.proxGolpe.efeito]||'#ffe08a'});flutua(u,mg.nome.toLowerCase(),'#ffe08a');
  log('<b>'+u.name+'</b> conjura '+mg.nome+': o próximo acerto com arma '+(mg.proxGolpe.arma==='corpo'?'corpo a corpo':mg.proxGolpe.arma==='dist'?'à distância':'')+' '+PROX_TXT[mg.proxGolpe.efeito](mg.proxGolpe)+'.');return}
 if(mg.efeito==='bruxaria'){await gesto(u);var atrB=await escolheOpcaoR(mg.nome,'Em que atributo '+alvo.name+' terá desvantagem nos testes?',R5.ATR.map(function(a){return {v:a,rot:R5.NOME_ATR[a],ic:'olho'}}));
  iniciaConc(u,id,'bruxaria',[alvo]);alvo.ef.bruxaria={fonte:u,atr:atrB};fx('nevoa',peito(alvo),{tinta:'#7a4fb0'});flutua(alvo,'bruxaria','#c9a0f0');log(alvo.name+' sofre a Bruxaria: +1d6 necrótico em cada acerto de '+u.name+' e desvantagem nos testes de '+R5.NOME_ATR[atrB]+'.');return}
 if(mg.efeito==='perdicao'){await gesto(u);var lp=((opt&&opt.alvos)||[alvo]).filter(function(o,i,a){return a.indexOf(o)===i}),pg=[];
  for(var ip=0;ip<lp.length;ip++){var op=lp[ip];fx('nevoa',peito(op),{tinta:TINTA.perdicao});await espera(200);var okp2=await salvaguarda(op,'car',cj.cd,op.name+': salvaguarda de Carisma contra '+mg.nome);
   if(!okp2){op.ef.perdicao={fonte:u};pg.push(op);flutua(op,'perdição','#c9a0f0')}else flutua(op,'resistiu','#d8d4ee')}
  iniciaConc(u,id,'perdicao',pg);log(pg.length?'Perdição em '+nomes(pg)+': −1d4 nos ataques e salvaguardas.':'Ninguém fica sob a Perdição.');return}
 if(mg.efeito==='bencao'){await gesto(u);var ab=ponto;iniciaConc(u,id,'bencao',ab);ab.forEach(function(o){o.ef.bencao={};fx('reforco',pes(o),{tinta:TINTA.bencao});flutua(o,'abençoado','#fff0a0')});log('Bênção em '+ab.map(function(o){return o.name}).join(', ')+': +1d4 em ataques e salvaguardas.');return}
 if(mg.efeito==='marca'){await gesto(u);iniciaConc(u,id,'marca',[alvo]);alvo.ef.marca={fonte:u};flutua(alvo,'marcado','#ffd08a');log(alvo.name+' fica marcado: +1d6 nos acertos de '+u.name+'.');return}
 if(mg.efeito==='luz'){await gesto(u);poeMagiaLuz(u,alvo);flutua(alvo,'luz','#fff0b0');log('<b>'+u.name+'</b> conjura Luz '+(alvo===u?'num objeto que carrega':'num objeto de <b>'+alvo.name+'</b>')+': luz plena 6 m e penumbra mais 6 m, por 1 hora.');return}
 if(mg.efeito==='estabilizar'){await gesto(u);alvo.estavel=true;fx('cura',peito(alvo));flutua(alvo,'estável','#8af0a0');log(alvo.name+' fica estável.');return}
 if(mg.efeito==='teleporte'){var junto=mg.trovao?await quemVaiJunto(u,mg):null,dst=ponto,oc=occ(dst[0],dst[1]),dd;
  /* a casa parecia vazia, mas tinha alguém escondido: reaparece na casa livre mais perto e o revela */
  if(oc&&oc!==u){var alt=null;for(var ax=-1;ax<=1;ax++)for(var az=-1;az<=1;az++){var qx=dst[0]+ax,qz=dst[1]+az;if(qx<0||qz<0||qx>=V.COLS||qz>=V.ROWS||!M[qx][qz].walk||M[qx][qz].tree||M[qx][qz].barrel||(occ(qx,qz)&&occ(qx,qz)!==u))continue;var sq=Math.abs(H(qx,qz)-H(dst[0],dst[1]))*10+R5.dist(u.x,u.z,qx,qz);if(!alt||sq<alt[2])alt=[qx,qz,sq]}if(alt)dst=[alt[0],alt[1]];revela(oc,'A névoa leva <b>'+u.name+'</b> para onde <b>'+oc.name+'</b> estava escondid'+oa(oc)+'.',u);if(!alt){log('Não há espaço livre: a magia se perde.');return}}
  var preT=preparadosAntes(u),deT={x:u.x,z:u.z},aurT=auraAntes(u),juT=null;dd=R5.dist(u.x,u.z,dst[0],dst[1])*R5.PE_CASA;fx('nevoa',peito(u));await espera(320);u.x=u.px=dst[0];u.z=u.pz=dst[1];u.py=H(dst[0],dst[1]);fx('nevoa',new T.Vector3(V.WX(dst[0])+.5,H(dst[0],dst[1])*LV+(49-u.F.top)*.55/PPU,V.WZ(dst[1])+.5));log(u.name+(mg.trovao?' some com um trovão':' some numa névoa prateada')+' e reaparece a '+R5.m(dd)+' dali.');if(junto)juT=levaJunto(u,junto);checaVisao();checaAgarres();if(mg.trovao)await trovaoPasso(u,mg,cj,deT,junto);
  await chegaDeLonge(u,deT,aurT);if(juT)await chegaDeLonge(junto,juT.de,juT.aur);
  await disparaPreparados(u,preT);if(juT)await disparaPreparados(junto,juT.pre);return}
 var efeitos={esperanca:'Sinal de Esperança: vantagem em Sabedoria e contra a morte, e toda cura sai no máximo (concentração, 1 minuto)',nublar:'Nublar: quem depende da visão ataca com desvantagem (concentração, 1 minuto)',visaoEscuro:'Visão no Escuro: enxerga no escuro a 18 m (8 horas)',peleArvore:'Pele de Árvore: a CA não pode ser menor que 16 (concentração, 1 hora)',verInv:'Ver o Invisível: enxerga criaturas invisíveis (1 hora)',zefiro:'Golpe do Zéfiro: andar não provoca ataques de oportunidade; uma vez, vantagem num ataque com arma, +1d8 de energia e +9 m de deslocamento',escudoFe:'Escudo da Fé: +2 de CA',favorDivino:'Favor Divino: +1d4 radiante nos acertos com arma',armaduraArcana:'Armadura Arcana: CA '+(alvo?caArcana(alvo):''),passos:'Passos Longos: +3 m de deslocamento',recuo:'Recuo Acelerado: Disparada como ação bônus',aranha:'Patas de Aranha: escala paredes sem teste',voo:'Voo: deslocamento de voo de 18 m',velocidade:'Velocidade: deslocamento dobrado, +2 de CA e uma ação extra',salto:'Salto: a distância do salto triplica (1 minuto)',eloBestial:'Elo Bestial: vantagem nos ataques contra quem está a 1,5 m de quem conjurou e à vista dele',protecaoBM:'Proteção contra o Bem e o Mal: aberrações, celestiais, elementais, fadas, corruptores e mortos-vivos atacam com desvantagem e não conseguem enfeitiçá-lo nem amedrontá-lo'};
 if(efeitos[mg.efeito]){await gesto(u);
  /* um alvo, ou vários (Passos Longos num círculo maior: alvo 'aliados', a lista vem em ponto) */
  var lista=mg.alvo==='aliados'?(ponto&&ponto.length?ponto:[alvo||u]):[alvo||u];if(mg.conc)iniciaConc(u,id,mg.efeito,lista.slice());
  lista.forEach(function(alv){var antes=casas(alv),efG=mg.rod&&!mg.conc?{fonte:u,dur:{n:mg.rod,u:u,quando:'inicio'}}:{fonte:u};if(mg.efeito==='voo')ganhaVoo(alv,efG);else alv.ef[mg.efeito]=efG;var depois=casas(alv);fx('reforco',pes(alv),{tinta:TINTA[mg.efeito]});flutua(alv,mg.nome.toLowerCase(),'#fff0a0');log(alv.name+' — '+efeitos[mg.efeito]+'.');
   if(alv===ativo&&depois!==antes){alv.mov=Math.max(0,alv.mov+depois-antes);log('Deslocamento de '+alv.name+' agora: '+R5.m(deslocPes(alv))+' ('+alv.mov+' casas sobrando neste turno).')}
   if(mg.efeito==='recuo'&&alv===u){u.mov+=casas(u);u.disparadas=(u.disparadas||0)+1;log(u.name+' dispara (Recuo Acelerado).')}
   if(mg.efeito==='velocidade'&&alv===ativo)alv.acaoExtra=true;painel(alv)});return}
}
/* Lentidão: ao conjurar uma magia de 1 ação, 11 ou mais no d20 e ela só sai no próximo turno, gastando a ação dele; sem essa ação, a magia se perde (o espaço já foi).
   O que foi escolhido fica em ef.magiaLenta; o item "Completar a magia" a solta pelo mesmo caminho da magia preparada */
async function atrasaMagia(u,mg,circ,q){var d=R5.d20(0).v,tarda=d>=11;
 await mostra({titulo:u.name+' · '+mg.nome+' sob a Lentidão',linhas:[{rot:'d20',chips:[{v:d,f:20}],resto:' (11 ou mais: só no próximo turno)',fim:tarda?'atrasa':'sai agora',cls:tarda?'no':'ok'}]});
 if(!tarda){log(u.name+' está lent'+oa(u)+', mas a magia sai a tempo ('+d+' no d20).');return false}
 poeEf(u,'magiaLenta',{fonte:u,id:q.id,alvo:q.alvo,ponto:q.ponto,alvos:q.alvos,circ:circ||mg.circ,turno:u.turnoNum,dur:{n:1,u:u,quando:'fim'}},true);flutua(u,'magia atrasada','#c9c6e8');
 log(mg.nome+' atrasa ('+d+' no d20): '+u.name+' precisa usar a ação do próximo turno para completar a magia, ou ela se perde.');return true}
function itemMagiaLenta(u,L,acaoOk,semA){var e=u.ef.magiaLenta;if(!e||e.turno===u.turnoNum)return;var mg=MG[e.id],me=motivoConjura(u,mg),foi=e.alvo&&e.alvo.morto;
 L.push(item('Completar a magia',mg.nome,acaoOk&&!me&&!foi,function(){gastaAcao(u);acao(function(){delete u.ef.magiaLenta;return conjurar(u,e.id,e.alvo,e.ponto,{preparada:true,circ:e.circ,alvos:e.alvos})})},
  foi?'O alvo já morreu: a magia se perde.':me||(acaoOk?'Ação: '+mg.nome+', atrasada pela Lentidão, faz efeito agora. Sem usar a ação nisso, ela se perde no fim do turno.':semA),{sec:'Magia ativa',custo:'a',ic:'magia'}))}
/* condições por salvaguarda (etapa 7): Causar Medo, Riso Histérico de Tasha, Enfeitiçar Pessoa. condAlvo: k (a condição), repete (salvaguarda
   no fim de cada turno do alvo), caido, intMin (Inteligência mínima), imunes (marcas da ficha), vantagemLuta (vantagem se o lado de quem conjura
   luta com ele: no combate, sempre), quebraDano (acaba se quem conjurou ou um aliado dele causar dano), horas (dura fora da concentração) */
/* Flecha Ácida de Melf (etapa 8): errando, o alvo ainda sofre metade do dano inicial (sem crítico); acertando, sofre mais dano de ácido no
   fim do próximo turno dele (gatilho `fim` com duração de um fim de turno). Ataque perdido pelo Santuário não faz nada. */
async function flechaAcida(u,mg,alvo,res){
 if(alvo.morto||res.perdido)return;
 if(!res.acerto&&mg.erraMetade){var rr=R5.rolar(mg.dano),q=Math.floor(rr.total/2);
  await mostra({titulo:mg.nome+' → '+alvo.name+' (errou)',linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' '+mg.tipo+' (errou: metade, '+q+')',fim:q,cls:'dn'}]});
  log('A flecha erra, mas o ácido respinga: '+alvo.name+' sofre '+rr.texto+' = '+rr.total+', metade = '+q+' de dano '+mg.tipo+'.');
  fx('fogo_hit',peito(alvo),{tinta:mg.impTinta});await dano(alvo,q,mg.tipo,u);return}
 if(res.acerto&&mg.tardio&&alvo.hp>0){poeEf(alvo,'flechaAcida',{fonte:u,dur:{n:1,u:alvo,quando:'fim'},gat:{quando:'fim',dano:mg.tardio,tipo:mg.tipo,nome:mg.nome}},true);flutua(alvo,'ácido','#b8f060');
  log(alvo.name+' fica coberto de ácido: mais '+mg.tardio+' de '+mg.tipo+' no fim do próximo turno '+(fem(alvo)?'dela':'dele')+'.')}}
async function condPorSalva(u,mg,cj,alvos,id){var c0=mg.condAlvo,c=c0,pegos=[];await gesto(u);alvos=alvos.filter(function(o,i){return alvos.indexOf(o)===i});
 for(var i=0;i<alvos.length;i++){var o=alvos[i];c=c0;if(o.morto)continue;if(c.fx)fx(c.fx,c.fx==='imobilizar'?pes(o):peito(o),c.tinta?{tinta:c.tinta}:null);else fx(c.k==='enfeiticado'?'arcano_hit':'nevoa',peito(o),{tinta:c.k==='amedrontado'?'#9a6ad8':c.k==='enfeiticado'?'#ff9ad0':'#ffe08a'});await espera(c.fx==='imobilizar'?500:200);
  if((c.imunes||[]).some(function(f){return o.fi[f]})){flutua(o,'imune','#c9c6e8');log(o.name+' é imune a '+mg.nome+'.');continue}
  if(c.intMax&&o.fi.atr&&o.fi.atr.int>c.intMax){flutua(o,'não faz efeito','#c9c6e8');log(o.name+' é esperto demais (Inteligência '+o.fi.atr.int+'): '+mg.nome+' não faz efeito.');continue}
  if(c.intMin&&o.fi.atr&&o.fi.atr.int<c.intMin){flutua(o,'não entende','#c9c6e8');log(o.name+' não tem inteligência para achar graça: '+mg.nome+' não faz efeito.');continue}
  var ok=await salvaguarda(o,mg.salv,cj.cd,o.name+': salvaguarda de '+R5.NOME_ATR[mg.salv]+' contra '+mg.nome,c.vantagemLuta?{pos:['quem conjura luta contra '+(fem(o)?'ela':'ele')]}:null);
  if(ok){flutua(o,'resistiu','#d8d4ee');continue}
  /* Cegueira/Surdez: "cego ou surdo (à sua escolha)" vale para cada alvo que falha, depois da salvaguarda */
  if(c0.opcoes){var ko=await escolheOpcaoR(mg.nome,'Cegueira ou surdez em '+o.name+'?',c0.opcoes.map(function(k){return {v:k,rot:B5.COND[k].n.replace(/^./,function(l){return l.toUpperCase()}),ic:k==='cego'?'olho':'bonus'}}));c=Object.assign({},c0,{k:ko});log(mg.nome+': '+o.name+' fica '+B5.COND[ko].n+'.')}
  if(c.maldicao){var mo=await escolheOpcaoR(mg.nome,'Que maldição cai sobre '+o.name+'?',[{v:'atr',rot:'Desvantagem num atributo',ic:'olho'},{v:'atq',rot:'Desvantagem nos ataques contra você',ic:'espada'},{v:'agir',rot:'Pode perder a ação (Sabedoria)',ic:'bonus'},{v:'dano',rot:'+1d8 necrótico dos seus golpes',ic:'espada'}]),atM=null;
   if(mo==='atr')atM=await escolheOpcaoR(mg.nome,'Em qual atributo?',['for','des','con','int','sab','car'].map(function(x){return {v:x,rot:R5.NOME_ATR[x],ic:'olho'}}));
   c=Object.assign({},c0,{mal:mo,atrM:atM})}
  var e={fonte:u,salva:c.repete?{atr:mg.salv,cd:cj.cd,quando:'fim',nome:mg.nome}:null};if(mg.conc)e.conc=true;if(c.horas)e.dur={n:600*c.horas,u:u};if(c.rod)e.dur={n:c.rod,u:u};if(c.riso)e.riso={cd:cj.cd};if(c.quebraDano)e.quebraDano=1;if(c.mal){e.k=c.mal;e.atr=c.atrM;e.cd=cj.cd}if(c.coroa)e.coroa=1;if(c.fantasma){e.cd=cj.cd;e.ameaca=(await escolheOpcaoR(mg.nome,'O que '+o.name+' vê?',[{v:1,rot:'Uma ameaça (1d6 por rodada)',ic:'espada'},{v:0,rot:'Só uma ilusão',ic:'olho'}]))}if(c.trocaLado&&o.team!==u.team){e.trocaLado=1;e.timeOrig=o.team}
  if(poeEf(o,c.k,e)){pegos.push(o);if(e.trocaLado){o.team=u.team;olhar(o,u);log('<b>'+o.name+'</b> passa para o lado de '+u.name+' enquanto durar o feitiço.');checaVisao();orderBar();painel(o)}if(c.caido&&!o.ef.caido)poeEf(o,'caido',{});if(c.riso){flutua(o,'HAHAHA','#ffe08a');log('<b>'+o.name+'</b> cai no chão de tanto rir: incapacitad'+oa(o)+' e caíd'+oa(o)+'.')}}}
 if(mg.conc){iniciaConc(u,id,c0.k,pegos);if(c0.coroa&&u.conc)u.conc.mantida=u.turnoNum}}
/* Santuário (etapa 7, 7ª parte) */
/* Invisibilidade (etapa 8): a magia acaba para quem ataca ou conjura uma magia (a jogada de ataque ainda conta com a invisibilidade) */
function fimInvis(u,motivo){if(!u||!u.ef||!u.ef.invisivel||!u.ef.invisivel.mag)return;tiraEf(u,'invisivel','A invisibilidade de <b>'+u.name+'</b> acaba: '+(fem(u)?'ela':'ele')+' '+motivo+'.');checaVisao()}
/* Restauração Menor: o que dá para desfazer em o (o cego de quem foi engolido não conta: acaba ao sair do corpo) */
var REST_NOME={cego:'a cegueira',surdo:'a surdez',paralisado:'a paralisia',envenenado:'o veneno',doente:'a doença'};
function restauraveis(o,mg){return (mg.restaura||[]).filter(function(k){return o.ef[k]&&!(k==='cego'&&o.ef.cego.engolido)})}
/* Arma Mágica: armas comuns (sem bônus mágico) de quem recebe */
function armasMagicaveis(o){return o.fi.armas.filter(function(a){return armaFabricada(a)&&!a.mag})}
function listaApoio(alvo,ponto){return ponto&&ponto.length&&ponto[0]&&ponto[0].fi?ponto.slice():[alvo]}
/* Dissipar Magia (etapa 9): as magias que agem numa criatura. De concentração: a de quem ainda a mantém (com o círculo gasto; se só ela é alvo, a concentração acaba);
   sem concentração (EF_MAGIA): a magia da lista que dá esse efeito. Criatura invocada: a magia que a trouxe */
function magiasNaCriatura(t){var L=[],vistas=[];
 U.forEach(function(d){var c=d.conc;if(!c||c.efeito==='preparada'||c.efeito==='predileto')return;var inv=c.invocado===t,ks=Object.keys(t.ef).filter(function(k){var e=t.ef[k];return e&&e.fonte===d&&(e.conc||k===c.efeito)}),alvo=c.alvos&&c.alvos.indexOf(t)>=0;
  if(!inv&&!ks.length&&!(alvo&&t.ef[c.efeito]))return;ks.forEach(function(k){vistas.push(k)});vistas.push(c.efeito);
  L.push({nome:MG[c.magia].nome,circ:c.circ||MG[c.magia].circ,tira:function(){if(inv||(!c.zona&&c.alvos.filter(function(a){return a!==t}).length===0)){fimConc(d,'tem a magia dissipada');return}
   ks.forEach(function(k){if(k!==c.efeito&&t.ef[k])tiraEf(t,k)});c.alvos=c.alvos.filter(function(a){return a!==t});soltaDaConc(d,c,t);painel(t)}})});
 Object.keys(t.ef).forEach(function(k){if(vistas.indexOf(k)>=0||EF_MAGIA.indexOf(k)<0||k==='comandado'||!t.ef[k])return;var e=t.ef[k];if(e.conc)return;
  var ids=Object.keys(MG).filter(function(i){var m=MG[i];return m.circ&&(m.efeito===k||m.apoio===k||(m.condAlvo&&m.condAlvo.k===k))}).sort(function(a,b){return MG[a].circ-MG[b].circ}),m=MG[ids[0]];
  L.push({nome:m?m.nome:nomeEf(t,k),circ:e.circ||(m?m.circ:1),tira:function(){tiraEf(t,k)}})});
 return L}
/* as magias no mapa numa casa: as zonas e nuvens de quem se concentra, e as que duram sem concentração */
var MAGICO_SEM_CONC={armaesp:'arma-espiritual',servo:'servo-invisivel',graxa:'area-escorregadia',diurna:'luz-dia',armadilha:'armadilha'};
function magiasNaCasa(x,z){var L=[],feitas=[];
 function poe(d){if(!d||!d.conc||feitas.indexOf(d)>=0)return;feitas.push(d);L.push({nome:MG[d.conc.magia].nome,circ:d.conc.circ||MG[d.conc.magia].circ,tira:function(){fimConc(d,'tem a magia dissipada')}})}
 MAGICO.forEach(function(a){var aqui=a.tipo==='ilusao'?celIl(a).some(function(q){return q[0]===x&&q[1]===z}):a.tipo==='vento'?ventoCels(a).some(function(q){return q[0]===x&&q[1]===z}):a.x===x&&a.z===z,d=a.dono,c=d&&d.conc;if(!aqui)return;
  if(c&&(c.zona===a.tipo||c.efeito===a.tipo||(a.grande&&c.efeito==='imagem')))return poe(d);
  var id=MAGICO_SEM_CONC[a.tipo];if(id&&!L.some(function(q){return q.a===a.tipo&&q.d===d}))L.push({nome:MG[id].nome,circ:MG[id].circ,a:a.tipo,d:d,tira:function(){if(a.tipo==='servo')tiraServo(a,'O servo invisível de '+d.name+' se desfaz.');else if(a.tipo==='armadilha'){if(a.preso)soltaArmadilha(a.preso);else tiraUm(a)}else if(a.tipo==='diurna'){tiraUm(a);visV++}else tiraMagico(d,a.tipo)}})});
 NUVENS.forEach(function(n){if((n.nevoa||n.treva)&&n.dono&&n.dono.conc&&(n.dono.conc.nevoa||n.dono.conc.treva)&&n.fim>rodada&&R5.dist(n.x,n.z,x,z)*R5.PE_CASA<=n.raio&&!(n.fora&&n.fora[x+','+z]))poe(n.dono)});
 return L}
function casasMagicas(u,mg){var L=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(distCasa(u,x,z)<=mg.alcance&&magiasNaCasa(x,z).length)L.push(chave(x,z));return L}
var APOIO={
 alterar:async function(u,mg,cj,alvo,ponto,id){await gesto(u);iniciaConc(u,id,'alterar',[u]);u.ef.alterar={fonte:u,conc:true,modo:''};await escolheForma(u)},
 guardioes:async function(u,mg,cj,alvo,ponto,id){var tp=await escolheOpcaoR(mg.nome,'Espíritos de que tipo?',[{v:'radiante',rot:'Anjos (radiante)',ic:'luz'},{v:'necrótico',rot:'Demônios (necrótico)',ic:'fogo'}]);await gesto(u);
  iniciaConc(u,id,'guardioes',[u]);u.ef.guardioes={fonte:u,conc:true,tipo:tp,dado:mg.dado||'3d8',cd:cj.cd,pegou:new Map()};fx('runas',pes(u),{tinta:tp==='radiante'?'#fff0b0':'#b090d0',loop:false});flutua(u,'espíritos guardiões','#fff0b0');painel(u);
  log('<b>'+u.name+'</b> é cercad'+oa(u)+' por espíritos (aura de 4,5 m, concentração, 10 minutos): quem não é do time '+(fem(u)?'dela':'dele')+' faz Sabedoria ou sofre '+(mg.dado||'3d8')+' de '+tp+' (metade se passar) quando a aura o alcança, ao entrar nela ou ao começar o turno nela, e anda pela metade dentro dela.');await guardioesVarre(u,[])},
 meteoros:async function(u,mg,cj,alvo,ponto,id){await gesto(u);iniciaConc(u,id,'meteoros',[u]);u.ef.meteoros={fonte:u,conc:true,n:mg.muni||6,cd:cj.cd,turno:u.turnoNum};fx('arcano_hit',peito(u),{tinta:'#ffb060'});flutua(u,'meteoros','#ffb060');painel(u);
  log('<b>'+u.name+'</b> faz '+(mg.muni||6)+' meteoros diminutos girarem à sua volta (concentração, 10 minutos): com a ação bônus (item "Lançar meteoros"), envia 1 ou 2 deles a um ponto a até 36 m; cada um explode (2d6 de fogo, Destreza, metade se passar, 1,5 m de raio).');
  /* "ao conjurar, e com a ação bônus em cada turno seguinte": já dá para mandar 1 ou 2 agora, sem gastar a ação bônus */
  var qm=await escolheOpcaoR(mg.nome,'Mandar meteoros agora? (faz parte da conjuração)',opsMeteoros(mg.muni||6,true));if(qm)await lancaMeteoros(u,qm)},
 chamaContinua:async function(u,mg,cj,alvo){var t=alvo||u;await gesto(u);(t.luzes=t.luzes||[]).push({tipo:'continua'});visV++;fx('fogo_hit',peito(t),{tinta:'#ffd890'});flutua(t,'chama contínua','#ffd890');checaVisao();painel(t);
  log('<b>'+u.name+'</b> acende uma Chama Contínua num objeto '+(t===u?'que carrega':'de <b>'+t.name+'</b>')+': luz de tocha, sem calor, que não apaga e não ocupa a mão.')},
 sombria:async function(u,mg,cj,alvo,ponto,id){await gesto(u);iniciaConc(u,id,'laminaSombria',[u]);u.ef.laminaSombria={fonte:u,conc:true,dano:mg.dano,turno:''};poeLamina(u,mg.dano);fx('runas',pes(u),{tinta:TINTA.laminaSombria,loop:false});flutua(u,'lâmina sombria','#b99cf0');painel(u);
  log('<b>'+u.name+'</b> tece uma espada de sombra na mão (concentração, 1 minuto): arma simples com acuidade, leve e de arremesso (6/18 m), '+mg.dano+' psíquico, com vantagem contra alvo na penumbra ou no escuro.')},
 ventoProt:async function(u,mg,cj,alvo,ponto,id){await gesto(u);iniciaConc(u,id,'ventoProt',[u]);u.ef.ventoProt={fonte:u,conc:true};fx('expulsar',pes(u),{tinta:'#e8f4ff'});flutua(u,'vento protetor','#e8f4ff');painel(u);
  log('<b>'+u.name+'</b> ergue um vento forte à sua volta (3 m, concentração, 10 minutos): ele anda junto, ensurdece quem está dentro, apaga chamas pequenas, segura a névoa, é terreno difícil para os outros e atrapalha tiros que entram ou saem.');checaVisao()},
 lamina:async function(u,mg,cj,alvo,ponto,id){await gesto(u);iniciaConc(u,id,'laminaFogo',[u]);u.ef.laminaFogo={fonte:u,conc:true,dano:mg.dano};fx('fogo_hit',peito(u));flutua(u,'lâmina de fogo','#ffb060');checaVisao();painel(u);
  log('<b>'+u.name+'</b> empunha uma lâmina de fogo (concentração, 10 minutos): com a ação, ataca com ela ('+mg.dano+' de fogo).')},
 espelho:async function(u,mg){await gesto(u);poeEf(u,'espelho',{fonte:u,n:3,dur:{n:10,u:u}},true);fx('runas',pes(u),{tinta:TINTA.espelho,loop:false});flutua(u,'três imagens','#d8c8ff');painel(u);
  log('<b>'+u.name+'</b> fica com três imagens ilusórias (1 minuto): um ataque contra '+(fem(u)?'ela':'ele')+' pode acertar uma delas.')},
 /* Auxílio: +5 PV máximos e atuais (8 horas); círculo maior, +5 por círculo. O mais forte vale; caído com 0 PV volta a si */
 auxilio:async function(u,mg,cj,alvo,ponto){await gesto(u);var L=listaApoio(alvo||u,ponto);
  L.forEach(function(o){if(o.ef.auxilio)tiraEf(o,'auxilio');var era=o.hp;poeEf(o,'auxilio',{fonte:u,pv:mg.pv,dur:{n:mg.rod,u:u,quando:'inicio'}},true);recalcPV(o);o.hp=era+mg.pv;
   fx('reforco',pes(o),{tinta:'#ffd08a'});flutua(o,'auxílio','#8af0a0');
   if(era<=0&&o.hp>0){o.mortes={s:0,f:0};o.estavel=false;tocar(o,'idle');log('<b>'+o.name+'</b> volta a si com '+o.hp+' PV.','ok')}
   orderBar();painel(o)});
  log('Auxílio em '+nomes(L)+': +'+mg.pv+' PV máximos e atuais por 8 horas.')},
 /* Restauração Menor: desfaz uma doença ou uma condição (cego, surdo, paralisado ou envenenado) */
 restaura:async function(u,mg,cj,alvo){var t=alvo||u,L=restauraveis(t,mg);if(!L.length)return;await gesto(u);
  var k=L.length>1?await escolheOpcaoR(mg.nome,'O que desfazer em '+t.name+'?',L.map(function(x){return {v:x,rot:REST_NOME[x].replace(/^./,function(l){return l.toUpperCase()}),ic:x==='cego'?'olho':x==='doente'?'coracao':'reforco'}})):L[0];
  fx('cura',peito(t));fx('reforco',pes(t),{tinta:'#b0f0c8'});flutua(t,'restaurad'+oa(t),'#8af0a0');
  tiraEf(t,k,'<b>'+u.name+'</b> toca <b>'+t.name+'</b>: '+REST_NOME[k]+' acaba (Restauração Menor).');checaVisao()},
 /* Arma Mágica: ação bônus; uma arma comum de quem é tocado ganha +1 no ataque e no dano (+2 no 4º círculo, +3 no 6º), com concentração, 1 hora */
 armaMagica:async function(u,mg,cj,alvo,ponto,id){var t=alvo||u,L=armasMagicaveis(t);if(!L.length)return;await gesto(u);
  var aid=L.length>1?await escolheOpcaoR(mg.nome,'Qual arma de '+t.name+' fica mágica?',L.map(function(a){return {v:a.id,rot:a.nome,ic:'espada'}})):L[0].id,a=L.filter(function(w){return w.id===aid})[0]||L[0];
  if(t.ef.armaMagica)tiraEf(t,'armaMagica');iniciaConc(u,id,'armaMagica',[t]);t.ef.armaMagica={fonte:u,conc:true,arma:a.id,nome:a.nome,mais:mg.mais};
  if(mg.elem){var tpE=await escolheOpcaoR(mg.nome,'Que elemento na arma?',['ácido','frio','fogo','elétrico','trovejante'].map(function(x){return {v:x,rot:cap(x),ic:ORBE_IC[x]||'escudo'}}));t.ef.armaMagica.elem=tpE}
  fx('reforco',pes(t),{tinta:'#d8e8ff'});flutua(t,mg.elem?'arma elemental':'arma mágica','#d8e8ff');
  log('<b>'+u.name+'</b> toca '+(t===u?'a própria arma':'a arma de <b>'+t.name+'</b>')+': '+a.nome+' fica mágica, +'+mg.mais+' no ataque e '+(mg.elem?'+'+mg.mais+'d4 de '+t.ef.armaMagica.elem+' no dano':'no dano')+' (concentração, 1 hora).');painel(t)},
 /* Flechas Flamejantes: toque na aljava; 12 flechas ou virotes (+2 por círculo acima do 3º), +1d6 de fogo ao acertar */
 /* Dissipar Magia: uma criatura, ou um efeito mágico no mapa. Cada magia de círculo igual ou menor ao do espaço gasto acaba sozinha; maior, teste do atributo de conjuração contra CD 10 + círculo */
 dissipar:async function(u,mg,cj,alvo,ponto,id){var slot=mg.gasta||mg.circ,L=alvo?magiasNaCriatura(alvo):ponto?magiasNaCasa(ponto[0],ponto[1]):[],onde=alvo?'<b>'+alvo.name+'</b>':'o lugar',p0=alvo?peito(alvo):noChao(ponto[0],ponto[1]);
  await gesto(u);fx('runas',p0,{tinta:'#d8e8ff',loop:false});
  if(!L.length){log('<b>'+u.name+'</b> lança Dissipar Magia em '+onde+', mas não há magia para acabar.');if(alvo)flutua(alvo,'nada a dissipar','#d8d4ee');return}
  var n=0;for(var i=0;i<L.length;i++){var m=L[i],ok=m.circ<=slot;
   if(!ok){var d=rolaTeste(u,cj.atr),mod=R5.mod(u.fi.atr[cj.atr]),tot=d.v+mod,cd=10+m.circ;ok=tot>=cd;await mostra({titulo:u.name+' · Dissipar Magia contra '+m.nome,linhas:[{rot:R5.NOME_ATR[cj.atr],chips:chipsD20(d),resto:R5.sinal(mod)+' = '+tot+' contra CD '+cd,fim:ok?'dissipada':'resiste',cls:ok?'ok':'no'}]})}
   if(!ok){log(m.nome+' ('+m.circ+'º círculo) resiste a Dissipar Magia.');continue}
   log('<b>'+u.name+'</b> dissipa <b>'+m.nome+'</b>'+(alvo?' em '+onde:'')+'.');m.tira();n++}
  if(alvo){flutua(alvo,n?'dissipada':'resistiu','#d8e8ff');painel(alvo)}checaVisao();orderBar()},
 transfere:async function(u,mg,cj,alvo,ponto,id){var t=alvo;if(!t||t===u)return;await gesto(u);var rr=R5.rolar(mg.dano);
  await mostra({titulo:'Transferência de Vida',linhas:[{rot:'Dano a si',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' necrótico (sem reduzir)',fim:rr.total,cls:'dn'}]});
  perdePV(u,rr.total,u);fx('cura',peito(t));log('<b>'+u.name+'</b> sofre '+rr.total+' de dano necrótico, que nada reduz, e <b>'+t.name+'</b> recupera '+rr.total*2+' PV.');cura(t,rr.total*2,u);painel(u);
  if(u.conc&&u.hp>0&&!u.morto&&!await salvaConc(u,Math.max(10,Math.floor(rr.total/2)),u.name+': manter a concentração'))fimConc(u,'perdeu a concentração')},
 removerMaldicao:async function(u,mg,cj,alvo){var t=alvo||u;await gesto(u);var L=['maldicao','bruxaria'].filter(function(k){return t.ef[k]});
  if(!L.length){log('<b>'+u.name+'</b> toca <b>'+t.name+'</b>: nenhuma maldição para desfazer.');return}
  L.forEach(function(k){var e=t.ef[k],fc=e.fonte;tiraEf(t,k,'<b>'+u.name+'</b> toca <b>'+t.name+'</b>: a maldição acaba (Remover Maldição).');if(fc&&fc.conc&&fc.conc.efeito===k&&fc.conc.alvos.indexOf(t)>=0){fc.conc.alvos=fc.conc.alvos.filter(function(a){return a!==t});if(!fc.conc.alvos.length)fimConc(fc,'perde a concentração: a maldição foi removida')}});fx('cura',peito(t));flutua(t,'livre da maldição','#8af0a0');painel(t)},
 flechas:async function(u,mg,cj,alvo,ponto,id){var t=alvo||u;await gesto(u);if(t.ef.flechas)delete t.ef.flechas;iniciaConc(u,id,'flechas',[t]);t.ef.flechas={fonte:u,conc:true,n:mg.muni||12};fx('fogo_hit',peito(t),{tinta:'#ffb060'});flutua(t,'flechas em chamas','#ffb060');painel(t);
  log('<b>'+u.name+'</b> toca a aljava de <b>'+t.name+'</b>: as próximas '+(mg.muni||12)+' flechas ou virotes causam +1d6 de fogo ao acertar (cada um se gasta, acerte ou erre; concentração, 1 hora).')},
 /* Manto do Cruzado: aura de 9 m (ela anda junto): os acertos de arma de quem não é hostil dentro dela causam +1d4 radiante */
 fortaleza:async function(u,mg,cj,alvo,ponto,id){var t=alvo||u;await gesto(u);iniciaConc(u,id,'fortaleza',[t]);poeEf(t,'fortaleza',{fonte:u,conc:true,resist:['psíquico']},true);fx('reforco',pes(t),{tinta:'#d0b8ff'});flutua(t,'mente protegida','#d0b8ff');painel(t);
  log('<b>'+t.name+'</b> ganha resistência a dano psíquico e vantagem em salvaguardas de Inteligência, Sabedoria e Carisma (concentração, 1 hora; '+mg.nome+').')},
 flechaRel:async function(u,mg,cj,alvo,ponto,id){await gesto(u);iniciaConc(u,id,'flechaRel',[u]);u.ef.flechaRel={fonte:u,conc:true,dano:mg.dano,dano2:mg.dano2||'2d8',cd:cj.cd};fx('reforco',pes(u),{tinta:'#bfe0ff'});flutua(u,'flecha relâmpago','#bfe0ff');painel(u);
  log('<b>'+u.name+'</b> carrega a próxima flecha com um raio: o próximo ataque à distância com arma causa '+mg.dano+' elétrico (metade se errar) e fere quem estiver a 3 m do alvo (concentração, 1 minuto).')},
 fingeMorte:async function(u,mg,cj,alvo,ponto,id){var t=alvo||u;await gesto(u);poeEf(t,'cego',{fonte:u,fm:1},true);poeEf(t,'incapacitado',{fonte:u,fm:1},true);
  poeEf(t,'fingeMorte',{fonte:u,resist:['ácido','contundente','cortante','elétrico','energia','frio','fogo','necrótico','perfurante','radiante','trovejante','veneno'],dur:{n:mg.rod,u:u,quando:'inicio'}},true);
  if(t.ef.envenenado){t.ef.fingeMorte.veneno=t.ef.envenenado;delete t.ef.envenenado;log('O veneno em '+t.name+' não faz efeito enquanto a magia durar.')}
  fx('nevoa',peito(t),{tinta:'#9a9ab8'});flutua(t,'parece morto','#b8b8d8');painel(t);
  log('<b>'+t.name+'</b> cai num estado cataléptico, igual à morte (1 hora): cego, incapacitado, deslocamento 0 e resistência a todo dano, menos psíquico. '+u.name+' pode acordá-lo com uma ação ao lado dele (item "Acordar").')},
 manto:async function(u,mg,cj,alvo,ponto,id){await gesto(u);iniciaConc(u,id,'manto',[u]);u.ef.manto={fonte:u,conc:true};fx('reforco',pes(u),{tinta:'#fff0a0'});flutua(u,'manto do cruzado','#fff0a0');painel(u);
  log('<b>'+u.name+'</b> se cerca de uma aura de luz (9 m, concentração, 1 minuto): cada acerto de arma de quem está do lado dele na aura causa +1d4 radiante.')},
 /* Mortalha Espiritual (ação bônus): ataques de quem conjurou contra alvos a até 3 m causam +1d8 do tipo escolhido, e o alvo não cura até o começo do próximo turno de quem conjurou; o inimigo que começa o turno a até 3 m anda 3 m a menos (mortalhaFreia) */
 mortalha:async function(u,mg,cj,alvo,ponto,id){var tp=await escolheOpcaoR(mg.nome,'Que tipo de dano?',['radiante','necrótico','frio'].map(function(x){return {v:x,rot:cap(x),ic:ORBE_IC[x]||'escudo'}}));await gesto(u);
  iniciaConc(u,id,'mortalha',[u]);u.ef.mortalha={fonte:u,conc:true,tipo:tp,dado:mg.dado||'1d8'};fx('reforco',pes(u),{tinta:'#c8b0ff'});flutua(u,'mortalha espiritual','#c8b0ff');painel(u);
  log('<b>'+u.name+'</b> é envolvid'+oa(u)+' por espíritos (concentração, 1 minuto): os ataques '+(fem(u)?'dela':'dele')+' contra quem estiver a até 3 m causam +'+(mg.dado||'1d8')+' de '+tp+', e o alvo não recupera PV até o próximo turno de '+u.name+'. Inimigo à vista que começar o turno a até 3 m anda 3 m a menos.')},
 /* Aura de Vitalidade: aura de 9 m; a cada turno, a ação bônus de quem conjurou cura 2d6 em uma criatura dentro dela */
 auraVit:async function(u,mg,cj,alvo,ponto,id){await gesto(u);iniciaConc(u,id,'auraVit',[u]);u.ef.auraVit={fonte:u,conc:true};fx('cura',peito(u));flutua(u,'aura de vitalidade','#8af0a0');painel(u);
  log('<b>'+u.name+'</b> irradia uma aura de vida (9 m, concentração, 1 minuto): a cada turno, a ação bônus cura 2d6 em uma criatura dentro dela (item "Aura de Vitalidade").')},
 /* Vínculo de Proteção: ver vinculoOk. Mais de um vínculo pode existir; conjurar de novo em quem já está ligado (ou em quem conjurou outro) acaba o anterior */
 vinculo:async function(u,mg,cj,alvo){var t=alvo;await gesto(u);
  U.filter(function(o){return o.ef.vinculo&&(o===t||o.ef.vinculo.fonte===t)}).forEach(function(o){tiraEf(o,'vinculo','O Vínculo de Proteção de '+o.name+' acaba: a magia foi conjurada de novo em um dos dois.')});
  poeEf(t,'vinculo',{fonte:u,resist:'tudo',dur:{n:mg.rod,u:u,quando:'inicio'}},true);fx('reforco',pes(t),{tinta:'#ffe08a'});fx('reforco',pes(u),{tinta:'#ffe08a'});flutua(t,'vinculad'+oa(t),'#ffe08a');
  log('<b>'+u.name+'</b> toca <b>'+t.name+'</b> e cria o Vínculo de Proteção (1 hora): enquanto estiverem a até 18 m, '+t.name+' tem +1 na CA e nas salvaguardas e resistência a todo dano, e '+u.name+' sofre o mesmo dano que '+t.name+' sofrer.');painel(t);painel(u)},
 /* Sopro do Dragão: toque em criatura voluntária (ação bônus, concentração, 1 minuto); ela exala um cone com a ação */
 sopro:async function(u,mg,cj,alvo,ponto,id){var t=alvo||u,tipo=await escolheOpcaoR(mg.nome,'Que energia '+t.name+' vai exalar?',['ácido','frio','fogo','elétrico','veneno'].map(function(k){return {v:k,rot:cap(k),ic:ORBE_IC[k]}}));await gesto(u);
  iniciaConc(u,id,'sopro',[t]);t.ef.sopro={fonte:u,conc:true,tipo:tipo,dano:mg.dano,cd:cj.cd};fx('reforco',pes(t),{tinta:(SOPRO_FX[tipo]||[])[1]||TINTA_EL[tipo]||'#ffb070'});flutua(t,'sopro: '+tipo,'#ffb070');
  log('<b>'+u.name+'</b> toca <b>'+t.name+'</b>: com a ação, '+(t===u?'':'ele ')+'pode exalar '+tipo+' num cone de 4,5 m ('+mg.dano+', Destreza CD '+cj.cd+' para metade). Concentração, 1 minuto.');painel(t)},
 /* Invisibilidade: toque (1 criatura, +1 por círculo acima do 2º), concentração, 1 hora; acaba para quem ataca ou conjura */
 /* Aumentar/Reduzir: uma criatura à vista (a que não quer faz Constituição); vantagem (ou desvantagem) em testes e salvaguardas de Força e 1d4 a mais (ou a menos) no dano das armas. O tamanho no mapa não muda */
 aumenta:async function(u,mg,cj,alvo,ponto,id){var t=alvo||u,k=await escolheOpcaoR(mg.nome,'Aumentar ou Reduzir '+t.name+'?',[{v:'aum',rot:'Aumentar',ic:'bonus'},{v:'red',rot:'Reduzir',ic:'gelo'}]);await gesto(u);iniciaConc(u,id,'aumentado',[]);
  if(t.team!==u.team){var okA=await salvaguarda(t,'con',cj.cd,t.name+': salvaguarda de Constituição contra '+mg.nome);if(okA){flutua(t,'resistiu','#d8d4ee');log(t.name+' resiste a '+mg.nome+'.');return}}
  poeEf(t,'aumentado',{fonte:u,conc:true,k:k});if(u.conc&&u.conc.magia===id)u.conc.alvos=[t];fx('reforco',pes(t),{tinta:TINTA.aumentado});flutua(t,k==='aum'?'aumentou':'reduziu','#ffe08a');
  log('<b>'+u.name+'</b> '+(k==='aum'?'aumenta':'reduz')+' <b>'+t.name+'</b> (concentração, 1 minuto): '+(k==='aum'?'vantagem em testes e salvaguardas de Força e +1d4 de dano com armas':'desvantagem em testes e salvaguardas de Força e −1d4 de dano com armas (mínimo 1)')+'.');painel(t)},
 /* Proteção contra Veneno: desfaz o veneno e dá resistência a dano de veneno por 1 hora */
 protVeneno:async function(u,mg,cj,alvo){var t=alvo||u;await gesto(u);if(t.ef.envenenado)tiraEf(t,'envenenado',t.name+' não está mais envenenad'+oa(t)+' ('+mg.nome+').');
  poeEf(t,'protVeneno',{fonte:u,resist:['veneno'],dur:{n:mg.rod,u:u,quando:'inicio'}},true);fx('reforco',pes(t),{tinta:'#9ce07a'});flutua(t,'protegid'+oa(t),'#9ce07a');
  log('<b>'+u.name+'</b> toca <b>'+t.name+'</b>: resistência a dano de veneno por 1 hora ('+mg.nome+').');painel(t)},
 invisivel:async function(u,mg,cj,alvo,ponto,id){await gesto(u);var L=listaApoio(alvo||u,ponto);iniciaConc(u,id,'invisivel',L.slice());
  L.forEach(function(o){fx('reforco',pes(o),{tinta:'#c8e0ff'});poeEf(o,'invisivel',{fonte:u,conc:true,mag:1})});checaVisao();
  log('Invisibilidade em '+nomes(L)+' (concentração, 1 hora): some se atacar ou conjurar uma magia.')},
 /* Passos sem Pegadas: a aura de 9 m anda com quem conjurou (passosBonus); nada de rastros */
 protEnergia:async function(u,mg,cj,alvo,ponto,id){var t=alvo||u,tp=await escolheOpcaoR(mg.nome,'Resistência a que tipo de dano?',['ácido','frio','fogo','elétrico','trovejante'].map(function(x){return {v:x,rot:cap(x),ic:ORBE_IC[x]||'escudo'}}));
  await gesto(u);iniciaConc(u,id,'protEnergia',[t]);poeEf(t,'protEnergia',{fonte:u,conc:true,resist:[tp],tipo:tp},true);fx('reforco',pes(t),{tinta:'#9fd0ff'});flutua(t,'resiste a '+tp,'#9fd0ff');painel(t);
  log('<b>'+t.name+'</b> ganha resistência a dano '+tp+' (concentração, 1 hora; '+mg.nome+').')},
 passosSP:async function(u,mg,cj,alvo,ponto,id){await gesto(u);iniciaConc(u,id,'passosSP',[u]);poeEf(u,'passosSP',{fonte:u,conc:true},true);fx('nevoa',pes(u),{tinta:'#7f9a8c'});flutua(u,'sem pegadas','#b8d0c0');painel(u);orderBar();
  log('<b>'+u.name+'</b> envolve o grupo num véu de sombra e silêncio (concentração, 1 hora): +10 em Furtividade para '+u.name+' e os aliados a até 9 m, e ninguém deixa rastros.')},
 /* Aprimorar Habilidade: vantagem nos testes de um atributo e um benefício extra; o mesmo benefício para todos os alvos (+1 por círculo acima do 2º) */
 aprimora:async function(u,mg,cj,alvo,ponto,id){var L=listaApoio(alvo||u,ponto);
  var k=await escolheOpcaoR(mg.nome,'Qual benefício para '+nomes(L)+'? Vantagem nos testes de um atributo: '+Object.keys(APRIM).map(function(a){return APRIM[a].b+', '+R5.NOME_ATR[a]+(APRIM[a].m||'')}).join('; ')+'.',Object.keys(APRIM).map(function(a){return {v:a,rot:APRIM[a].n,ic:APRIM[a].ic}}));await gesto(u);
  iniciaConc(u,id,'aprimorado',L.slice());
  L.forEach(function(o){fx('reforco',pes(o),{tinta:'#ffd08a'});var e={fonte:u,conc:true,atr:k};if(k==='con'){var rp=R5.rolar('2d6');e.pvtDe='urso'+(++PVT_N);poeEf(o,'aprimorado',e,true);poePVT(o,rp.total,e.pvtDe,rp.texto+' = '+rp.total+', Resistência do Urso')}else poeEf(o,'aprimorado',e,true);flutua(o,APRIM[k].n.toLowerCase(),'#ffd08a');painel(o)});
  log('Aprimorar Habilidade em '+nomes(L)+': '+APRIM[k].n+' — vantagem nos testes de '+R5.NOME_ATR[k]+APRIM[k].extra+' (concentração, 1 hora).')},

 /* Levitação: a criatura sobe 6 m (8 níveis) e fica parada no ar; o corpo mesmo ganha altura no jogo (altura(u)) */
 levita:async function(u,mg,cj,alvo,ponto,id){var t=alvo||u;
  await gesto(u);fx('reforco',pes(t),{tinta:TINTA.levita});iniciaConc(u,id,'levita',[]);
  if(t.team!==u.team){var okL=await salvaguarda(t,'con',cj.cd,t.name+': salvaguarda de Constituição contra Levitação');if(okL){flutua(t,'resistiu','#d8d4ee');log(t.name+' resiste: a Levitação não o ergue.');return}}
  if(poeEf(t,'levita',{fonte:u,conc:true,alt:ALT_LEVITA},true)){u.conc.alvos=[t];flutua(t,'levita','#bfe4ff');checaVisao();painel(t);
   log('<b>'+u.name+'</b> faz <b>'+t.name+'</b> subir 6 m e ficar suspens'+oa(t)+' no ar (concentração, 10 minutos). '+(t===u?'Pode subir ou descer gastando movimento, mas só anda se empurrando em algo fixo.':'Só '+u.name+' muda a altitude (com a ação, até 6 m para cima ou para baixo); '+(fem(t)?'ela':'ele')+' não anda sem algo fixo para se empurrar.'))}},
 /* Prender à Terra: Força; quem falha perde o deslocamento de voo e desce (no jogo o voo não tem altitude: some o efeito de voar) */
 terra:async function(u,mg,cj,alvo,ponto,id){await gesto(u);var o=alvo;fx('imobilizar',pes(o),{tinta:'#ffe060'});await espera(400);
  var ok=await salvaguarda(o,'for',cj.cd,o.name+': salvaguarda de Força contra Prender à Terra');iniciaConc(u,id,'terrenado',[]);
  if(ok){flutua(o,'resistiu','#d8d4ee');log(o.name+' resiste: as fitas de energia se desfazem.');return}
  var v=!!o.ef.voo;
  if(poeEf(o,'terrenado',{fonte:u,conc:true},true)){u.conc.alvos.push(o);flutua(o,'pres'+oa(o)+' à terra','#ffe060');
   log(v?'<b>'+o.name+'</b> fica pres'+oa(o)+' à terra: o voo vai a 0 e '+(fem(o)?'ela':'ele')+' desce em segurança até o chão (concentração, 1 minuto).':'Fitas amarelas de energia se enroscam em <b>'+o.name+'</b>, que não voa: nada muda (concentração, 1 minuto).');checaVisao();painel(o)}}
};
function fimSantuario(u,motivo){if(!u||!u.ef||!u.ef.santuario)return;tiraEf(u,'santuario','O Santuário de <b>'+u.name+'</b> acaba: '+(fem(u)?'ela':'ele')+' '+motivo+'.')}
/* o que faz quem mira t passar antes em Sabedoria: o Santuário e Entre os Mortos (O Imortal): "If an undead targets you directly with an attack or a harmful spell, that creature must make a Wisdom saving throw against your spell
   save DC [...] On a failed save, the creature must choose a new target or forfeit [...] On a successful save, the creature is immune to this effect for 24 hours. An undead is also immune to this effect for 24 hours if you
   target it with an attack or a harmful spell" */
function barraMira(at,t){return t.ef.santuario?{cd:t.ef.santuario.cd,nome:'Santuário'}:t!==at&&t.team!==at.team&&t.fi.brux&&t.fi.brux.k==='imortal'&&tipoEh(at,'morto')&&(at.semEntreMortos||[]).indexOf(t.i)<0?{cd:t.fi.conjurador.cd,nome:'Entre os Mortos'}:null}
function livraMorto(u,o){if(u.fi.brux&&u.fi.brux.k==='imortal'&&o!==u&&o.team!==u.team&&tipoEh(o,'morto')&&(o.semEntreMortos||[]).indexOf(u.i)<0)o.semEntreMortos=(o.semEntreMortos||[]).concat([u.i])}
async function santuarioTeste(at,t){var br=barraMira(at,t);if(br.nome!=='Santuário'){var okM=await salvaguarda(at,'sab',br.cd,at.name+': salvaguarda de Sabedoria para mirar '+t.name+' (Entre os Mortos)');if(okM)at.semEntreMortos=(at.semEntreMortos||[]).concat([t.i]);else log(at.name+' hesita diante de <b>'+t.name+'</b> (Entre os Mortos).');return okM}
 fx('runas',pes(t),{tinta:TINTA.santuario,loop:false});var ok=await salvaguarda(at,'sab',t.ef.santuario.cd,at.name+': salvaguarda de Sabedoria para mirar '+t.name+' (Santuário)');
 if(!ok){flutua(at,'não consegue','#fff6d8');log('<b>'+at.name+'</b> não consegue mirar '+t.name+' (Santuário).')}return ok}
/* falhou: escolhe outro alvo (o mestre ou o jogador escolhe; a IA vai no mais fraco) ou perde o ataque/a magia */
async function santuarioEscolhe(at,cand,velho,oque){if(!cand.length)return null;
 if(reaTeste){var q=window.__santR&&window.__santR.length?window.__santR.shift():0;return q==='perde'?null:cand[q]||cand[0]}
 if(at.team==='b'&&auto)return cand.slice().sort(function(a,b){return (a.ef.santuario?1:0)-(b.ef.santuario?1:0)||a.hp-b.hp})[0];
 return await escolheAlvoOuPerde(cand,'Santuário',at.name+' não consegue mirar '+velho.name+': escolha outro alvo ou perca '+oque+'.','Perder '+oque)}
async function santuarioAtaque(u,alvo,arma){var falhou=[],t=alvo;
 while(t&&barraMira(u,t)&&t!==u){var qB=barraMira(u,t).nome;if(await santuarioTeste(u,t))return t;falhou.push(t);
  var cand=u===ativo?U.filter(function(o){return o!==u&&!o.morto&&o.team!==u.team&&falhou.indexOf(o)<0&&alcanca(u,o,arma)}):[];   /* reação (ataque de oportunidade, ação preparada): o gatilho é aquele alvo, então perde */
  t=await santuarioEscolhe(u,cand,t,'o ataque');if(t)log('<b>'+u.name+'</b> muda o alvo para '+t.name+'.')}
 if(!t){flutua(u,'perdeu o ataque','#d8d4ee');log('<b>'+u.name+'</b> perde o ataque ('+(qB||'Santuário')+').')}return t}
async function santuarioMagia(u,mg,id,L){var falhou=[],out=[];
 for(var i=0;i<L.length;i++){var t=L[i];
  while(t&&barraMira(u,t)){if(await santuarioTeste(u,t))break;falhou.push(t);var resto=out.concat(L.slice(i+1));
   var cand=alvosValidos(u,{tipo:'magia',id:id}).filter(function(o){return o!==u&&falhou.indexOf(o)<0&&resto.indexOf(o)<0&&alvosJuntos(mg,resto,o)});
   t=await santuarioEscolhe(u,cand,t,L.length>1?'esse alvo':'a magia');if(t)log('<b>'+u.name+'</b> muda o alvo de '+mg.nome+' para '+t.name+'.')}
  if(t)out.push(t)}
 return out}
/* escolher outro alvo, com um botão para desistir (Santuário) */
function escolheAlvoOuPerde(cand,titulo,msg,rotPerde){return new Promise(function(res){var p=null;limpaMarcas();cand.forEach(function(o){marca(o.x,o.z,'alvo')});
 function fim(v){pontoR=null;reageFim=null;limpaMarcas();reageEl.hidden=true;reageEl.innerHTML='';arranjo();res(v)}
 function desenha(){reageEl.innerHTML='<div class="tx"><div class="tt">'+titulo+'</div><div class="ms">'+msg+'</div><div class="pv">'+(p?p.name+'; confirme.':'Toque num alvo marcado.')+'</div></div><div class="bt"><button class="ci ok" data-r="sim"'+(p?'':' disabled')+'>'+ic('ok')+'Confirmar</button><button class="ci no" data-r="nao">'+ic('x')+rotPerde+'</button></div>';
  reageEl.querySelector('[data-r=sim]').onclick=function(){if(p)fim(p)};reageEl.querySelector('[data-r=nao]').onclick=function(){fim(null)};reageEl.classList.remove('muitos');reageEl.hidden=false;arranjo()}
 pontoR={toca:function(k){var t=k.u;if(t&&cand.indexOf(t)>=0){p=t;desenha()}}};reageFim=function(x){if(x===false)fim(null);else if(p)fim(p)};desenha()})}
/* Spray de Cores: cone de 4,5 m; os PV rolados cegam, do mais fraco para o mais forte (quem está inconsciente ou já não vê fica de fora) */
var SPRAY_CORES=['#ff7a7a','#ffb060','#ffe24a','#8af08a','#8ad8ff','#c9a0f0'];
async function sprayCores(u,mg,ponto){await gesto(u);var cel=celulas(u,mg,ponto);
 cel.forEach(function(q){setTimeout(function(){fx('luz_hit',noChao(q[0],q[1]),{tinta:SPRAY_CORES[(q[0]*7+q[1]*3)%SPRAY_CORES.length]})},R5.dist(u.x,u.z,q[0],q[1])*70)});await espera(450);
 var rs=R5.rolar(mg.spray),pool=rs.total;
 var cand=U.filter(function(o){return o!==u&&!o.morto&&!dentro(o)&&consciente(o)&&!o.ef.cego&&cel.some(function(q){return q[0]===o.x&&q[1]===o.z})}).sort(function(a,b){return a.hp-b.hp});
 await mostra({titulo:'Spray de Cores: '+rs.total+' PV de criaturas',linhas:[{rot:mg.spray,chips:rs.faces.map(function(fc){return {v:fc.v,f:10}}),resto:' = '+rs.total,fim:rs.total,cls:'dn'}]});
 var ceg=[],fora=[];for(var i=0;i<cand.length;i++){var o=cand[i];if(o.hp<=pool){pool-=o.hp;if(poeEf(o,'cego',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true)){ceg.push(o);flutua(o,nomeEf(o,'cego'),'#ffe24a')}}else fora.push(o)}
 log('Spray de Cores: '+rs.texto+' = '+rs.total+' PV. '+(ceg.length?(ceg.length>1?nomes(ceg)+' ficam cegos':ceg[0].name+' fica '+nomeEf(ceg[0],'cego'))+' até o fim do próximo turno de '+u.name+'.':'Ninguém fica cego.')+(fora.length?' Com PV demais: '+nomes(fora)+'.':''))}
/* Comando: uma ordem de uma palavra (as cinco do livro); obedece no próximo turno. Largue (decisão do Gabriel, 15/12/2026): solta a luz
   que segura e a arma de fabricação que usou por último (ou a primeira da ficha); a arma cai na casa e volta com a interação livre */
var ORDEM_C={aproxime:{rot:'Aproxime-se',ic:'mover',d:'anda até quem conjurou pelo caminho mais curto e, chegando a 1,5 m, encerra o turno'},
 fuja:{rot:'Fuja',ic:'disparada',d:'passa o turno fugindo de quem conjurou o mais depressa que puder (Disparada)'},
 rasteje:{rot:'Rasteje',ic:'recua',d:'cai no chão e encerra o turno'},
 pare:{rot:'Pare',ic:'escudo',d:'não se move e não age no turno'},
 largue:{rot:'Largue',ic:'punho',d:'solta a luz e a arma que tem na mão e encerra o turno'}};
async function comandoConj(u,mg,cj,alvos){alvos=alvos.filter(function(o,i){return o&&alvos.indexOf(o)===i});
 var ord=await escolheOpcaoR(mg.nome,'Qual a ordem?',Object.keys(ORDEM_C).map(function(k){return {v:k,rot:ORDEM_C[k].rot,ic:ORDEM_C[k].ic}})),O=ORDEM_C[ord];
 log('<b>'+u.name+'</b> ordena: “'+O.rot+'!”');await gesto(u);
 for(var i=0;i<alvos.length;i++){var o=alvos[i];if(o.morto)continue;fx('arcano_hit',peito(o),{tinta:'#ffe08a'});await espera(200);
  if(o.fi.mortoVivo){flutua(o,'imune','#c9c6e8');log(o.name+' é morto-vivo: Comando não faz efeito.');continue}
  if(!entendeFala(o)){flutua(o,'não entende','#c9c6e8');log(o.name+' não entende o idioma de '+u.name+': Comando não faz efeito.');continue}
  var ok=await salvaguarda(o,'sab',cj.cd,o.name+': salvaguarda de Sabedoria contra Comando ('+O.rot+')');
  if(ok){flutua(o,'resistiu','#d8d4ee');continue}
  if(poeEf(o,'comandado',{fonte:u,ordem:ord,dur:{n:1,u:o,quando:'fim'}},true)){flutua(o,O.rot.toLowerCase()+'!','#ffe08a');log('<b>'+o.name+'</b> vai obedecer no próximo turno: '+O.d+'.')}}}
/* larga a arma da mão: ela cai na casa e volta com a interação livre (Largue do Comando e da Sugestão, Esquentar Metal). Devolve a entrada em CHAO */
function largaArma(u,a){perdeSagrada(u,a);if(a.consome)u.qtd[a.id]=Math.max(0,(u.qtd[a.id]||0)-1);else (u.largadas=u.largadas||{})[a.id]=1;var c={x:u.x,z:u.z,arma:a,dono:u,largada:!a.consome};CHAO.push(c);return c}
/* entende o que quem conjura fala: as feras não (as fichas de humanoides, mortos-vivos e heróis falam ou entendem o Comum) */
function entendeFala(o){return !o.fi.fera}
/* no começo do turno de quem foi comandado: true = o turno acaba aqui */
/* Espíritos Guardiões (etapa 9): aura de 4,5 m que anda com quem conjurou; quem não é do time dela sofre ao começar o turno nela ou ao entrar (1ª vez por turno), e anda pela metade */
function emGuardioes(u,x,z){if(x==null){x=u.x;z=u.z}return U.filter(function(c){return c!==u&&c.ef.guardioes&&consciente(c)&&c.team!==u.team&&!dentro(u)&&R5.distPes3(c,{x:x,z:z},altura(c),H(x,z)+elevNiveis(u))<=15})}
function naAuraDe(f){return U.filter(function(o){return !o.morto&&o.hp>0&&emGuardioes(o).indexOf(f)>=0})}
/* "o deslocamento cai pela metade na área": pela regra do livro de deslocamento que muda no meio do turno (desconta-se o que já andou), o passo dado de dentro da aura só vale
   enquanto o total andado no turno couber na metade. Devolve {em(x,z), lim} para R5.caminhos (u.meio) */
function meioNaAura(u){if(!U.some(function(c){return c!==u&&c.ef.guardioes&&c.team!==u.team}))return null;var total=casas(u)*(1+(u.disparadas||0));
 return {em:function(x,z){return emGuardioes(u,x,z).length>0},lim:Math.floor(total/2)-(total-u.mov)}}
/* de = a casa de onde veio: quem já estava na aura não "entra" nela */
async function guardioesToca(u,como,de,surge){if(!u||u.morto||u.hp<=0||dentro(u))return;var ja=de?emGuardioes(u,de.x,de.z):[],fs=surge?[surge]:emGuardioes(u).filter(function(f){return ja.indexOf(f)<0});   /* surge: quem conjurou, quando é a aura que chega até u */
 for(var i=0;i<fs.length;i++){var f=fs[i],e=f.ef.guardioes;if(u.morto||u.hp<=0)return;if(como==='começa o turno na'){if(!pegaNoComeco(e.pegou,u,'a aura dos Espíritos Guardiões'))continue}else{if(jaPegou(e.pegou,u))continue;marcaPegou(e.pegou,u,!!surge)}
  fx(e.tipo==='radiante'?'luz_hit':'arcano_hit',peito(u),{tinta:e.tipo==='radiante'?'#fff0b0':'#b090d0'});var ok=await salvaguarda(u,'sab',e.cd,u.name+': salvaguarda de Sabedoria contra os Espíritos Guardiões'),r=R5.rolar(e.dado),q=ok?Math.floor(r.total/2):r.total;
  await mostra({titulo:'Espíritos Guardiões → '+u.name,linhas:[{rot:'Dano',chips:r.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+r.total+' '+e.tipo+(ok?' (passou: metade, '+q+')':''),fim:q,cls:'dn'}]});
  log('<b>'+u.name+'</b> '+como+' aura dos Espíritos Guardiões de '+f.name+(ok?', passa e sofre metade: ':': ')+q+' de dano '+e.tipo+'.');await danoMagia(u,q,e.tipo,f)}}
/* entrar sem andar (empurrado, arrastado, teleporte) na aura dos Espíritos Guardiões e na Tempestade de Granizo */
async function entraNasAreas(o,como,de){await guardioesToca(o,como+(como.slice(-1)==='n'?'a':' dentro da'),de);await granizoToca(o,'entra na',de)}
/* Regra da casa (Gabriel, 25/12/2026): a área que surge em cima de alguém, ou é levada até a pessoa, fere na hora. Em troca, o começo do primeiro turno dela depois disso já está
   pago: assim ninguém escapa do dano por ser empurrado para fora antes do próprio turno, nem sofre duas vezes. Quem entra na área sofre como sempre. Vale para a Nuvem de Adagas, o
   Raio Lunar, os Espíritos Guardiões e a Tempestade de Granizo. Pelo livro (Sage Advice), surgir em cima não feriria: para voltar a ele, basta AREA_SURGE_FERE=false.
   `pegou` (criatura → texto) guarda o turno em que a área já a pegou; com '!' na frente, o próximo começo de turno está pago; '=' é o turno pago, que está correndo */
var AREA_SURGE_FERE=true;
function turnoAgora(){return rodada+':'+turnoI}
function jaPegou(m,u){var v=m.get(u);return v===turnoAgora()||v==='!'+turnoAgora()}
function marcaPegou(m,u,surge){var v=m.get(u);m.set(u,(surge||(v&&v.charAt(0)==='!')?'!':'')+turnoAgora())}
/* no começo do turno de u, em toda área: o que estava pago vale só para este turno, esteja u nela ou não */
function areasPagas(u){MAGICO.map(function(a){return a.pegou}).concat(U.map(function(o){return o.ef.guardioes&&o.ef.guardioes.pegou})).forEach(function(m){var v=m instanceof Map&&m.get(u);if(v&&String(v).charAt(0)==='!')m.set(u,'='+turnoAgora())})}
/* a área pega u no começo do turno? Se já estava pago, não */
function pegaNoComeco(m,u,nome){var pago=m.get(u)==='='+turnoAgora();m.set(u,turnoAgora());if(pago)log('<b>'+u.name+'</b> já sofreu com '+nome+' na hora em que a área '+(fem(u)?'a':'o')+' alcançou: nada no começo deste turno.');return !pago}
/* quem já está na aura de o (null se ele não tem uma), antes de ele sair do lugar: andando, empurrado, arrastado ou por teleporte (o dele ou o de quem o leva junto) */
function auraAntes(o){return o.ef.guardioes?naAuraDe(o):null}
/* a aura surge ou anda com quem conjurou: fere na hora quem ela alcança (`antes`: quem já estava nela, de auraAntes) */
async function guardioesVarre(f,antes){if(!antes||!AREA_SURGE_FERE||!f.ef.guardioes||f.morto||f.hp<=0)return;var al=naAuraDe(f).filter(function(o){return antes.indexOf(o)<0});for(var i=0;i<al.length&&f.ef.guardioes;i++)await guardioesToca(al[i],'foi alcançad'+oa(al[i])+' pela',null,f)}
/* Convocar Relâmpago e Meteoros Diminutos de Melf (etapa 9): raios e meteoros que explodem num ponto (Destreza, metade se passar) */
async function explodeArea(u,x,z,nome,dado,tipo,cd,fxn,tinta,raioPes){var cel=areaDe(x,z,raioPes||5),al=U.filter(function(o){return !o.morto&&o.hp>0&&!dentro(o)&&cel.some(function(q){return q[0]===o.x&&q[1]===o.z})});
 fx(fxn,noChao(x,z),tinta?{tinta:tinta}:null);await espera(350);var r=R5.rolar(dado);log(nome+' cai em '+R5.m(5)+' de raio ('+r.total+' de '+tipo+'). Atingidos: '+(nomes(al)||'ninguém')+'.');
 if(al.length)await mostra({titulo:nome+': '+al.length+' na área',linhas:[{rot:'Dano',chips:r.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+r.total+' '+tipo+' (metade se passar)',fim:r.total,cls:'dn'}]});
 for(var i=0;i<al.length;i++){var o=al[i],ok=await salvaguarda(o,'des',cd,o.name+': salvaguarda de Destreza contra '+nome);await danoMagia(o,r.total,tipo,u,null,ok)}}
/* a casa está à vista de u ("um espaço que você possa ver"): linha de visão, luz para enxergar, sem névoa nem escuridão no caminho */
function veLugar(u,x,z){var c={x:x,z:z};return (x===u.x&&z===u.z)||(veCasa(u,x,z)&&(percebe(u,c)||(!u.ef.cego&&!cruzaNuvem(u,c)&&luzPara(u,x,z)>0)))}
/* para onde o teleporte leva (Passo Nebuloso, Passo Trovejante): casa livre, no alcance e à vista */
function casaTeleporte(u,mg,x,z){var t=M[x][z];return !!(t.walk&&!t.tree&&!t.barrel&&!occVisto(x,z,u.team)&&R5.dist(u.x,u.z,x,z)*R5.PE_CASA<=mg.alcance&&veLugar(u,x,z))}
function casasAte(cx,cz,pes,quem){var r=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(R5.dist(cx,cz,x,z)*R5.PE_CASA<=pes&&(M[x][z].walk||M[x][z].water)&&(!quem||veLugar(quem,x,z)))r.push(chave(x,z));return r}
/* quem está à vista a 1,5 m do ponto (prévia: quem se escondeu não aparece) */
function pertoDoPonto(u,x,z){return U.filter(function(o){return !o.morto&&o.hp>0&&!ocultoDe(o,u.team)&&R5.dist(o.x,o.z,x,z)<=1})}
/* Meteoros de Melf: 1 ou 2 de cada vez, cada um para o ponto que quiser, a até 36 m */
async function lancaMeteoros(u,q){var mt=u.ef.meteoros;for(var i=0;i<q&&mt&&mt.n>0&&u.hp>0;i++){var k=await escolheCasaR(casasAte(u.x,u.z,120),'Meteoros de Melf',(q>1?(i+1)+'º meteoro':'O meteoro')+': escolha o ponto (até 36 m). Quem estiver a 1,5 m faz Destreza.',function(x,z){var n=pertoDoPonto(u,x,z);return n.length?'explode em: '+nomes(n):'explode ali'}),p=k.split(',');
  mt.n--;await explodeArea(u,+p[0],+p[1],'Meteoro de Melf','2d6','fogo',mt.cd,'fogo_hit','#ffb060',5)}
 if(mt&&mt.n<=0){delete u.ef.meteoros;if(u.conc&&u.conc.efeito==='meteoros')fimConc(u,'gasta o último meteoro')}painel(u)}
function opsMeteoros(n,zero){return (zero?[{v:0,rot:'Guardar todos',ic:'x'}]:[]).concat([{v:1,rot:'Um meteoro',ic:'fogo'}],n>1?[{v:2,rot:'Dois meteoros',ic:'fogo'}]:[])}
/* Flecha Relâmpago (etapa 9): o próximo ataque à distância com arma vira um raio (4d8 elétrico; metade se errar) e o clarão fere quem está a 3 m do alvo (Destreza, 2d8) */
async function flechaRelFim(u,alvo,fr){delete u.ef.flechaRel;if(u.conc&&u.conc.efeito==='flechaRel')fimConc(u,null);
 var cel=areaDe(alvo.x,alvo.z,10),al=U.filter(function(o){return o!==alvo&&!o.morto&&o.hp>0&&!dentro(o)&&cel.some(function(q){return q[0]===o.x&&q[1]===o.z})});
 fx('choque',noChao(alvo.x,alvo.z),{tinta:'#bfe0ff'});await espera(300);var rr=R5.rolar(fr.dano2);
 log('O raio da flecha estoura em volta de '+alvo.name+' ('+rr.total+' de dano elétrico). Atingidos: '+(nomes(al)||'ninguém')+'.');
 if(al.length)await mostra({titulo:'Flecha Relâmpago: '+al.length+' na área',linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' elétrico (metade se passar)',fim:rr.total,cls:'dn'}]});
 for(var i=0;i<al.length;i++){var o=al[i],ok=await salvaguarda(o,'des',fr.cd,o.name+': salvaguarda de Destreza contra a Flecha Relâmpago');await danoMagia(o,rr.total,'elétrico',u,null,ok)}}
async function flechaRelTiro(u,alvo,arma,acertou,linhas,titulo){var fr=u.ef.flechaRel,rr=R5.rolar(fr.dano),q=Math.floor(rr.total/2);
 linhas.push({rot:'Raio',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' elétrico, metade por errar = '+q,fim:q,cls:'dn'});await mostra({titulo:titulo,linhas:linhas});
 log('<b>'+u.name+'</b> erra '+alvo.name+', mas o raio da flecha ainda o alcança: '+q+' de dano elétrico (metade).');fx('choque',peito(alvo));await dano(alvo,q,'elétrico',u);await flechaRelFim(u,alvo,fr);return {q:q}}
/* Tempestade de Granizo (etapa 9): chão de gelo (terreno difícil); quem entra pela 1ª vez no turno ou começa o turno faz Destreza ou cai; quem começa o turno concentrado faz Constituição ou perde a concentração */
function granizoEm(x,z){return MAGICO.filter(function(a){return a.tipo==='granizo'&&a.x===x&&a.z===z})[0]||null}
async function granizoToca(u,como,de,surge){if(!u||u.morto||u.hp<=0||dentro(u)||acimaDe(u,20))return;var a=granizoEm(u.x,u.z);if(!a||(de&&granizoEm(de.x,de.z)))return;var pega=true;
 if(como==='começa o turno na')pega=pegaNoComeco(a.pegou,u,'a Tempestade de Granizo');else{if(jaPegou(a.pegou,u))return;marcaPegou(a.pegou,u,surge)}
 if(pega&&!u.ef.caido){var ok=await salvaguarda(u,'des',a.cd,u.name+' '+como+' tempestade de granizo: salvaguarda de Destreza');if(!ok){poeEf(u,'caido',{});flutua(u,'escorregou no gelo','#bfe4ff');log(u.name+' escorrega no gelo e cai.')}}
 if(como==='começa o turno na'&&u.conc&&u.hp>0){var okc=await salvaConc(u,a.cd,u.name+': salvaguarda de Constituição para manter a concentração (Tempestade de Granizo)');if(!okc){log(u.name+' perde a concentração no granizo.');fimConc(u,'granizo')}}}
/* Passo Trovejante (etapa 9): logo depois de sumir, o estrondo fere quem estava a 3 m do lugar de onde saiu (Constituição, metade se passar) */
/* pode levar uma criatura que queira ir, do tamanho de quem conjura ou menor, a 1,5 m; ela aparece numa casa livre ao lado do destino, ou fica para trás */
async function quemVaiJunto(u,mg){var L=aliados(u).filter(function(o){return o!==u&&!o.morto&&consciente(o)&&!dentro(o)&&B5.tamN(o.fi)<=B5.tamN(u.fi)&&R5.adjacente(u,o,altura(u),altura(o))});if(!L.length)return null;
 var k=await escolheOpcaoR(mg.nome,'Levar alguém junto?',[{v:-1,rot:'Ninguém',ic:'x'}].concat(L.map(function(o,i){return {v:i,rot:o.name,ic:'recua'}})));return L[k]||null}
/* devolve de onde ele saiu, quem já estava na aura dele e as ações preparadas contra ele (null se ficou para trás) */
function levaJunto(u,o){var mel=null,j={de:{x:o.x,z:o.z},aur:auraAntes(o),pre:preparadosAntes(o)};for(var x=u.x-1;x<=u.x+1;x++)for(var z=u.z-1;z<=u.z+1;z++){if((x===u.x&&z===u.z)||x<0||z<0||x>=V.COLS||z>=V.ROWS||!casaLivreCriatura(o.fi,x,z)||Math.abs(H(x,z)-H(u.x,u.z))>2)continue;var d=R5.dist(o.x,o.z,x,z);if(!mel||d<mel[2])mel=[x,z,d]}
 if(!mel){log('Não há casa livre ao lado do destino: <b>'+o.name+'</b> fica para trás.');return null}
 o.x=o.px=mel[0];o.z=o.pz=mel[1];o.py=H(mel[0],mel[1]);fx('nevoa',peito(o));log('<b>'+o.name+'</b> vai junto.');return j}
/* chegar por teleporte também é entrar nas áreas do lugar (dano, teia, espírito, aura, granizo), e a aura de quem chega alcança quem está lá */
async function chegaDeLonge(o,de,aur){if(zonaDanoEm(o.x,o.z).length)await tocaZona(o,'entra na');var te=teiaDe(o);if(te&&!o.morto&&entraNaTeia(o,te,de))await teiaSalva(o,te,'entra na');await espiritoCura(o,'entra');await entraNasAreas(o,'aparece n',de);await guardioesVarre(o,aur)}
async function trovaoPasso(u,mg,cj,de,junto){var cel=areaDe(de.x,de.z,10),alvos=U.filter(function(o){return o!==u&&o!==junto&&!o.morto&&o.hp>0&&!dentro(o)&&cel.some(function(q){return q[0]===o.x&&q[1]===o.z})});
 fx('estrondo',noChao(de.x,de.z));await espera(300);var rr=R5.rolar(mg.dano);
 log('Um estrondo trovejante marca o lugar de onde <b>'+u.name+'</b> saiu ('+rr.total+' de dano trovejante). Atingidos: '+(nomes(alvos)||'ninguém')+'.');
 for(var i=0;i<alvos.length;i++){var o=alvos[i],ok=await salvaguarda(o,'con',cj.cd,o.name+': salvaguarda de Constituição contra o estrondo');await danoMagia(o,rr.total,'trovejante',u,null,ok)}}
/* Padrão Hipnótico (etapa 9): enfeitiçado, incapacitado e sem andar; acaba com dano ou quando alguém usa a ação para sacudir */
function fimPadrao(o,msg){if(o.ef.enfeiticado&&o.ef.enfeiticado.padrao)tiraEf(o,'enfeiticado',msg);if(o.ef.incapacitado&&o.ef.incapacitado.padrao)tiraEf(o,'incapacitado');if(!o.morto)flutua(o,'acordou','#ffe08a')}
/* larga o que tem na mão, luz e arma (a ordem "Largue" do Comando e da Sugestão, e o Medo); devolve o que largou */
function largaNaMao(u){var ls=luzNaMao(u).slice(),al=armaLargue(u);ls.forEach(function(l){largaLuz(u,l,false)});if(al)largaArma(u,al);return [].concat(ls.map(function(l){return 'a '+FONTE[l.tipo].nome}),al?[al.nome.toLowerCase()]:[])}
/* o caminho que leva u mais longe de f, sem água, fogo nem queda (Comando "Fuja", Medo e Sussurros Dissonantes); null se não há para onde ir */
function caminhoParaLonge(u,f){cacheCam={k:'',c:null};var cs=caminhosDe(u),mel=null,ref=R5.dist(u.x,u.z,f.x,f.z),cm=0;
 for(var k in cs){var c=cs[k];if(!c.custo||c.queda||c.fogo)continue;var p=k.split(','),x=+p[0],z=+p[1];if(info(x,z).agua||FOGO[chave(x,z)])continue;var dd=R5.dist(x,z,f.x,f.z);if(dd>ref||(dd===ref&&mel&&c.custo<cm)){ref=dd;mel=c;cm=c.custo}}return mel}
/* Medo (etapa 9): em cada turno, a Disparada e o caminho mais seguro para longe de quem conjurou, mesmo sem o ver. Sem ter para onde ir, o turno é livre; depois da fuga,
   o turno continua sem a ação (dá para usar a ação bônus) */
async function fogeDoMedo(u){var f=u.ef.amedrontado.fonte;if(!f||f.morto||!u.acao)return;await espera(450);if(u.ef.caido&&podeLevantar(u))levanta(u);
 u.mov+=casas(u);var mel=caminhoParaLonge(u,f);
 if(!mel){u.mov-=casas(u);cacheCam={k:'',c:null};log('<b>'+u.name+'</b> está apavorad'+oa(u)+' com '+f.name+' (Medo), mas não tem para onde fugir.');return}
 gastaAcao(u);u.disparadas=(u.disparadas||0)+1;flutua(u,'apavorad'+oa(u),'#c9a0ff');log('<b>'+u.name+'</b> está apavorad'+oa(u)+' e foge de '+f.name+' (Medo: Disparada para o mais longe que der).');await andar(u,mel);u.mov=0;cacheCam={k:'',c:null}}
async function cumpreComando(u,e0){var e=e0||u.ef.comandado,f=e.fonte,O=ORDEM_S[e.ordem];await espera(450);flutua(u,O.rot.toLowerCase()+'!','#ffe08a');log('<b>'+u.name+'</b> obedece '+(e0?'à Sugestão':'ao Comando')+' de '+f.name+': “'+O.rot+'!”');
 if(e.ordem==='pare'){log(u.name+' não se move e não age neste turno.');return true}
 if(e.ordem==='rasteje'||e.ordem==='durma'){if(!u.ef.caido)poeEf(u,'caido',{});log(u.name+' se joga no chão e encerra o turno.');return true}
 if(e.ordem==='largue'){var oq=largaNaMao(u);log(oq.length?u.name+' larga '+oq.join(' e ')+' no chão e encerra o turno.':u.name+' não tem nada na mão para largar; encerra o turno.');return true}
 if(e.ordem==='poupa'){log(u.name+' não ataca nem mira mal em '+f.name+' nem nos aliados '+(fem(f)?'dela':'dele')+' (Ataque Aliado); o resto do turno é livre.');return false}
 if(e.ordem==='livre'){flutua(u,'ordem do mestre','#ffd08a');log('⚠ <b>'+u.name+'</b> cumpre a sugestão de '+f.name+' (ordem fora da lista): o mestre decide na mesa o que ele faz neste turno.');return false}
 var cs=caminhosDe(u),mel=null,ref=R5.dist(u.x,u.z,f.x,f.z),cm=0;
 if(e.ordem==='fuja'){gastaAcao(u);u.mov+=casas(u);u.disparadas=(u.disparadas||0)+1;mel=caminhoParaLonge(u,f);
  if(mel){log(u.name+' foge de '+f.name+' (Disparada).');await andar(u,mel)}else log(u.name+' não tem para onde fugir.');return true}
 /* Aproxime-se: o caminho mais curto até ficar a 1,5 m (sem fogo, queda nem água); chegando, encerra o turno */
 if(R5.adjacente(u,f,altura(u),altura(f))){log(u.name+' já está ao lado de '+f.name+' e encerra o turno.');return true}
 for(var k2 in cs){var c2=cs[k2];if(!c2.custo||c2.queda||c2.fogo)continue;var p2=k2.split(','),x2=+p2[0],z2=+p2[1];if(info(x2,z2).agua||FOGO[chave(x2,z2)])continue;
  var d2=R5.adjacente({x:x2,z:z2},f,H(x2,z2),altura(f))?0:R5.dist(x2,z2,f.x,f.z);if(d2<ref||(d2===ref&&mel&&c2.custo<cm)){ref=d2;mel=c2;cm=c2.custo}}
 if(mel)await andar(u,mel);else log(u.name+' não consegue chegar mais perto de '+f.name+'.');
 if(!e0)tiraEf(u,'comandado');if(u.morto||u.hp<=0)return true;
 if(R5.adjacente(u,f,altura(u),altura(f))){log(u.name+' chega perto de '+f.name+' e encerra o turno.');return true}return false}
/* Sugestão (etapa 8, 14ª parte; decisão do Gabriel, 24/12/2026): Sabedoria; a ordem é uma do Comando mais Ataque Aliado e Durma, cumprida
   no começo de cada turno do alvo até a concentração acabar ou ele ser machucado por quem conjurou ou seus aliados; outra ordem fica com o mestre */
var ORDEM_S=Object.assign({},ORDEM_C,{poupa:{rot:'Ataque Aliado',ic:'escudo',d:'não ataca nem mira mal em quem conjurou nem nos aliados dele'},
 durma:{rot:'Durma',ic:'recua',d:'cai no chão adormecido e encerra o turno'},
 livre:{rot:'Outra ordem (o mestre decide)',ic:'olho',d:'cumpre uma ordem que o mestre decide na mesa'}});
async function sugestaoConj(u,mg,cj,alvo,id){var o=alvo;
 var ord=await escolheOpcaoR(mg.nome,'Qual a sugestão?',Object.keys(ORDEM_S).map(function(k){return {v:k,rot:ORDEM_S[k].rot,ic:ORDEM_S[k].ic}})),O=ORDEM_S[ord];
 log('<b>'+u.name+'</b> sugere a '+o.name+': “'+O.rot+'”.');await gesto(u);fx('arcano_hit',peito(o),{tinta:'#ffe08a'});await espera(200);
 if(o.ef.surdo){flutua(o,'não ouve','#c9c6e8');log(o.name+' está surd'+oa(o)+': não ouve '+u.name+' e a Sugestão não faz efeito.');return}
 if(!entendeFala(o)){flutua(o,'não entende','#c9c6e8');log(o.name+' não entende o idioma de '+u.name+': Sugestão não faz efeito.');return}
 if(imuneCond(o,'enfeiticado')){flutua(o,'imune','#c9c6e8');log(o.name+' é imune a feitiços: Sugestão não faz efeito.');return}
 var ok=await salvaguarda(o,'sab',cj.cd,o.name+': salvaguarda de Sabedoria contra Sugestão ('+O.rot+')');
 if(ok){flutua(o,'resistiu','#d8d4ee');return}
 iniciaConc(u,id,'sugerido',[o]);o.ef.sugerido={fonte:u,ordem:ord,conc:true};flutua(o,O.rot.toLowerCase(),'#ffe08a');
 log('<b>'+o.name+'</b> vai cumprir a sugestão em todos os turnos dele, até a concentração acabar ou ele ser machucado por '+u.name+' ou aliados: '+O.d+'.');painel(o)}
/* Esquentar Metal (etapa 8, 14ª parte; decisão do Gabriel, 24/12/2026: etiquetas de material em armas e armaduras; o jogo confere o que o alvo carrega).
   Vale arma de metal que o alvo tem na mão e armadura média ou pesada de metal. Arma: a salvaguarda de Constituição falha = larga; passando
   (ou na armadura, que não se larga) = desvantagem em ataques e testes até o começo do próximo turno de quem conjurou.
   O efeito guarda o dano e a CD da conjuração (círculo maior vale para as repetições) e o turno: a ação bônus só vale "em cada um dos seus turnos
   seguintes", e, conjurada a magia, o alcance não conta mais. A arma largada fica marcada como quente no chão: em outra mão ou na mesma, volta a queimar */
function materialDe(a){return a.material||(armaFabricada(a)?R5.materialArma(a.nome):null)}
function carregaMat(u,mat){var L=[],vistos={};(u.fi.armas||[]).forEach(function(a){if(!armaFabricada(a)||materialDe(a)!==mat||vistos[a.id]||!temArma(u,a))return;vistos[a.id]=1;L.push({tipo:'arma',a:a,nome:a.nome.toLowerCase()})});
 var v=u.fi.vestes&&u.fi.vestes.arm;if(v&&v.mat===mat&&(v.ct==='media'||v.ct==='pesada'))L.push({tipo:'armadura',nome:String(v.nome).toLowerCase()});return L}
async function esquentaMetal(u,mg,cj,alvo,id){var L=carregaMat(alvo,'metal');if(!L.length){log(alvo.name+' não carrega nada de metal que dê para esquentar: a magia se perde.');return}
 var ob=L[0];if(L.length>1){var ix=await escolheOpcaoR(mg.nome,'Que objeto de metal de '+alvo.name+'?',L.map(function(o,i){return {v:i,rot:cap(o.nome),ic:o.tipo==='arma'?'espada':'escudo'}}));ob=L[ix]}
 iniciaConc(u,id,'metalQuente',[alvo]);alvo.ef.metalQuente={fonte:u,conc:true,obj:ob.tipo==='arma'?ob.a.id:'armadura',objNome:ob.nome,tipo:ob.tipo,dano:mg.dano,cd:cj.cd,turno:u.turnoNum};
 log('<b>'+u.name+'</b> esquenta '+ob.nome+' de '+alvo.name+' (concentração, 1 minuto; nos próximos turnos, a ação bônus queima de novo).');await queimaMetal(u,alvo,true)}
function metalAtivo(u){var c=u.conc;if(!c||c.efeito!=='metalQuente')return null;var a=c.alvos[0],e=a&&a.ef.metalQuente;return a&&!a.morto&&a.hp>0&&e?{alvo:a,e:e}:null}
function metalNaMao(a,e){if(e.tipo==='armadura')return !!(a.fi.vestes&&a.fi.vestes.arm);return !CHAO.some(function(c){return c.quente&&c.dono===a&&c.arma.id===e.obj})&&a.fi.armas.some(function(w){return w.id===e.obj&&temArma(a,w)})}
async function queimaMetal(u,a,primeira){var e=a.ef.metalQuente,nome=MG['esquentar-metal'].nome;olhar(u,a);await gesto(u);
 if(!metalNaMao(a,e)){log(a.name+' não está com '+e.objNome+' (largou): o metal queima só o chão.');return}
 fx('fogo_hit',peito(a),{tinta:'#ff8a3c'});var rr=R5.rolar(e.dano),antes=a.hp+(a.pvt||0);
 await mostra({titulo:u.name+' · '+nome+' → '+a.name,linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' de fogo (automático)',fim:rr.total,cls:'dn'}]});
 log('<b>'+u.name+'</b> '+(primeira?'esquenta':'esquenta de novo')+' '+e.objNome+' de '+a.name+': '+rr.texto+' = '+rr.total+' de fogo.');await dano(a,rr.total,'fogo',u);
 if(a.morto||a.hp<=0||!a.ef.metalQuente)return;
 if(a.hp+(a.pvt||0)>=antes){log(a.name+' não sofre o dano do metal: não precisa largar e não fica com desvantagem.');return}   /* a salvaguarda é só de quem "sofre o dano" */
 var ok=await salvaguarda(a,'con',e.cd,a.name+': salvaguarda de Constituição contra '+nome+' ('+e.objNome+')');
 if(!ok&&e.tipo==='arma'){var w=a.fi.armas.filter(function(x){return x.id===e.obj})[0];
  if(w){largaArma(a,w).quente=1;flutua(a,'largou!','#ff8a3c');log(a.name+' larga '+e.objNome+' no chão (queima demais).');painel(a);return}}
 poeEf(a,'queimado',{fonte:u,dur:{n:1,u:u,quando:'inicio'}},true);flutua(a,'queimado','#ff8a3c');log(a.name+(ok?' aguenta o calor':' não consegue largar '+e.objNome)+', mas fica com desvantagem em ataques e testes de habilidade até o começo do próximo turno de '+u.name+'.');painel(a)}
/* armas de fabricação (as da lista do criador): as naturais das criaturas e o desarmado não se largam */
var ARMAS_FAB=null;function armaFabricada(a){if(!a||a.magia||a.desarmado||a.semDano)return false;if(!ARMAS_FAB)ARMAS_FAB=((window.CRIADOR5&&CRIADOR5.D&&CRIADOR5.D.weapons)||[]).map(function(w){return String(w[0]).toLowerCase()});
 var n=String(a.nome||'').toLowerCase();return ARMAS_FAB.some(function(w){return n===w||n.indexOf(w+' ')===0||n.indexOf(w+',')===0})}
function armaLargue(u){var ua=u.ultArma;if(ua&&armaFabricada(ua)&&temArma(u,ua))return ua;return u.fi.armas.filter(function(a){return armaFabricada(a)&&temArma(u,a)})[0]||null}
/* o alcance do salto em distância: com 3 m de corrida e parado (Salto triplica) */
function saltoTxt(u,curto){var sp=saltoPes(u),b=sp.corrida,p=sp.parado;return curto?R5.m(b)+' · parado '+R5.m(p):'até '+R5.m(b)+' com corrida, '+R5.m(p)+' parado'+(u.ef.salto?' (Salto)':'')}
/* Bom Fruto: comer uma frutinha (ação) cura 1 PV */
/* as frutinhas são um item com duração (decisão do Gabriel, 15/12/2026): cada conjuração é um lote que perde a força em 24 horas (14.400 rodadas) */
function syncFrutas(u){if(!u.frutasL){u.frutas=u.frutas||0;return u.frutas}u.frutasL=u.frutasL.filter(function(l){return l.n>0&&l.ate>rodada});u.frutas=u.frutasL.reduce(function(s2,l){return s2+l.n},0);return u.frutas}
function tiraFruta(u){syncFrutas(u);var l=(u.frutasL||[]).slice().sort(function(a,b){return a.ate-b.ate})[0];if(l)l.n--;else u.frutas--;syncFrutas(u)}
async function comeFruta(u){tiraFruta(u);await gesto(u);log('<b>'+u.name+'</b> come uma frutinha do Bom Fruto ('+u.frutas+' sobrando).');cura(u,1,u)}
/* Dar uma frutinha (decisão do Gabriel, 15/12/2026): a um aliado a 1,5 m, com a ação de quem dá; quem está caído volta a si com 1 PV */
function alvosFruta(u){return adjAliados(u,function(o){return o!==u&&!o.morto&&o.hp<o.hpMax})}
async function daFruta(u,t){tiraFruta(u);olhar(u,t);await gesto(u);log('<b>'+u.name+'</b> dá uma frutinha do Bom Fruto a '+t.name+' ('+u.frutas+' sobrando).');cura(t,1,u)}
/* Detectar Magia (decisão do Gabriel, 14/12/2026: vê a aura de ilusões e magias): quem conjura passa a saber das ilusões a até 9 m
   (enxerga através, como quem investigou) e o registro lista quem está sob efeito de magia. tudo = ao conjurar (lista tudo); senão, só o novo */
var EF_MAGIA=['fingeMorte','fortaleza','flechaRel','esperanca','guardioes','meteoros','flechas','manto','mortalha','auraVit','lentidao','protEnergia','sugerido','metalQuente','alterar','fantasma','calmo','laminaSombria','ventoProt','levita','terrenado','aprimorado','passosSP','rastreado','vinculo','sopro','espelho','laminaFogo','aumentado','protVeneno','chicote','nublar','visaoEscuro','brilha','enfraquecido','auxilio','armaMagica','peleArvore','verInv','invisivel','flechaAcida','bencao','perdicao','escudoFe','favorDivino','armaduraArcana','heroismo','bruxaria','marca','fadas','santuario','protecaoBM','duelo','eloBestial','salto','passos','voo','velocidade','aranha','recuo','escudoArcano','agathys','raioBruxa','caustico','golpeCerteiro','orientacao','resistencia','shillelagh','enfeiticado','comandado','detectaMagia','detectaBM'];
function sentirMagia(u,tudo){var perto=function(x,z){return R5.dist(u.x,u.z,x,z)*R5.PE_CASA<=30};
 var ils=MAGICO.filter(function(a){return a.tipo==='ilusao'&&!sabeIlusao(a,u)&&celIl(a).some(function(c){return perto(c[0],c[1])})});ils.forEach(function(a){a.sabem.add(u);fx('runas',noChao(a.x,a.z),{tinta:'#b9d4ff',loop:false})});if(ils.length)visV++;
 if(ils.length){flutua(u,'ilusão!','#c9b8ff');log('<b>'+u.name+'</b> vê a aura de ilusão em '+ils.map(function(a){return NOME_IL[a.forma].um+' '+NOME_IL[a.forma].n}).join(' e ')+' (Detectar Magia): passa a enxergar através.');checaVisao()}
 if(!tudo)return;var com=U.filter(function(o){return !o.morto&&o!==u&&!dentro(o)&&!ocultoDe(o,u.team)&&perto(o.x,o.z)&&EF_MAGIA.some(function(k){return o.ef[k]})});
 var zonas=MAGICO.filter(function(a){return a.tipo!=='ilusao'&&perto(a.x,a.z)}).length+NUVENS.filter(function(n){return n.nevoa&&perto(n.x,n.z)}).length;
 log('Detectar Magia: '+(com.length?'aura de magia em '+nomes(com):'nenhuma criatura sob magia a até 9 m')+(zonas?'; e magia no chão em '+zonas+' lugar'+(zonas>1?'es':''):'')+'.')}
/* Detectar o Bem e o Mal: quem está escondido e é de um desses tipos, a até 9 m, deixa de estar escondido */
function sentirBM(u,tudo,op){op=op||{nome:'Detectar o Bem e o Mal',pes:30,f:tipoProtBM};var ach=U.filter(function(o){return !o.morto&&o!==u&&!dentro(o)&&op.f(o)&&R5.distPes3(u,o,altura(u),altura(o))<=op.pes});
 ach.forEach(function(o){if(tudo||o.ef.escondido)fx('marca',peito(o),{tinta:'#ffe08a',loop:false})});ach.filter(function(o){return o.ef.escondido}).forEach(function(o){revela(o,'<b>'+u.name+'</b> sente a presença de <b>'+o.name+'</b> ('+op.nome+'): '+(fem(o)?'ela':'ele')+' não está mais escondid'+oa(o)+'.',u)});
 if(tudo)log(op.nome+': '+(ach.length?nomes(ach):'nada')+' a até '+R5.m(op.pes)+'.')}
/* Criar ou Destruir Água: Criar faz chover num cubo de 9 m e apaga as chamas expostas (fogo no mapa, tochas e velas; a lanterna fica);
   Destruir acaba com a névoa no cubo (as casas da Névoa Obscurecente que estão nele) */
async function aguaConj(u,mg,cj,ponto){var op=await escolheOpcaoR(mg.nome,'Criar ou destruir?',[{v:'criar',rot:'Criar: chuva',ic:'nevoa'},{v:'destruir',rot:'Destruir: névoa',ic:'recua'}]);
 await gesto(u);var cel=celulas(u,mg,ponto),na=function(x,z){return cel.some(function(q){return q[0]===x&&q[1]===z})};
 cel.forEach(function(q){setTimeout(function(){fx(op==='criar'?'gelo_hit':'nevoa',noChao(q[0],q[1]),{tinta:'#a8dcff'})},R5.dist(ponto[0],ponto[1],q[0],q[1])*60)});await espera(420);
 if(op==='criar'){var ks=Object.keys(FOGO).filter(function(k){var f=FOGO[k];return na(f.x,f.z)}),n=apagaExpostas(na);ks.forEach(function(k){apaga(k)});
  /* regra da casa (Gabriel, 15/12/2026, como no BG3): a nuvem chove por 2 rodadas e deixa poças (1 minuto); quem está na chuva fica molhado */
  MAGICO=MAGICO.filter(function(a){return !(a.tipo==='chuva'&&a.dono===u)});MAGICO.push({tipo:'chuva',x:ponto[0],z:ponto[1],cel:cel.map(function(q){return [q[0],q[1]]}),dono:u,fim:rodada+2});
  cel.forEach(function(q){var t=info(q[0],q[1]);if(!t.andar||t.agua||magicoEm('poca',q[0],q[1]))return;var a={tipo:'poca',x:q[0],z:q[1],dono:u,fim:rodada+10};MAGICO.push(a)});refazPocas();
  U.forEach(function(o){if(!o.morto&&!dentro(o)&&na(o.x,o.z))molha(o,'a chuva')});
  log('<b>'+u.name+'</b> faz chover num cubo de '+R5.m(mg.area.tam)+(ks.length||n?': apaga '+[ks.length?'o fogo de '+ks.length+' casa'+(ks.length>1?'s':''):'',n?n+' chama'+(n>1?'s':'')+' de tocha ou vela':''].filter(Boolean).join(' e ')+'.':'. Não havia chama exposta.')+' A nuvem chove por 2 rodadas e deixa poças: quem fica na chuva ou na poça fica molhado.');visV++;checaVisao();return}
 var tirou=dispersaNevoa(cel,true);
 log('<b>'+u.name+'</b> destrói a água do ar num cubo de '+R5.m(mg.area.tam)+(tirou?': a névoa some de '+tirou+' casa'+(tirou>1?'s':'')+'.':'. Não havia névoa ali.'));visV++;checaVisao()}
/* aura dos efeitos (decisão do Gabriel, 15/12/2026): contorno de 1 pixel na cor do efeito mais recente (azul ou dourado: ajuda;
   vermelho ou roxo: atrapalha). Detectar Magia faz pulsar, em azul claro, quem tem magia a até 9 m de quem conjurou; Detectar o Bem e o
   Mal faz pulsar, em dourado, aberrações, mortos-vivos e afins a até 9 m */
var AURA_FORA={escondido:1,caido:1,desengajou:1,preparado:1,distraido:1,ajudado:1,interacao:1,proxGolpe:1,absorverGolpe:1,golpeCerteiro:1,detectaMagia:1,detectaBM:1,dormindo:1},AURA_ROXO={ancestrais:1,perdicao:1,bruxaria:1,amedrontado:1,enfeiticado:1,comandado:1,duelo:1,fadas:1,paralisado:1,incapacitado:1};
function corAura(k){if(efMal(k)||(B5.cond(k)&&B5.cond(k).mal))return AURA_ROXO[k]?'#c08aff':'#ff6a5a';return TINTA[k]||'#8ad0ff'}
function poeAura(u,n){if(!u.aura)return;var c=u.aura.c.value,cor=null,pulsa=false;
 if(!u.morto&&u.hp>0&&mostraU(u)>0){
  var perto=function(o){return R5.dist(o.x,o.z,u.x,u.z)*R5.PE_CASA<=30};
  if(U.some(function(o){return o.ef.detectaMagia&&!o.morto&&perto(o)})&&EF_MAGIA.some(function(k){return u.ef[k]})){cor='#b9d4ff';pulsa=true}
  else if(tipoProtBM(u)&&U.some(function(o){return o.ef.detectaBM&&!o.morto&&perto(o)})){cor='#ffe08a';pulsa=true}
  else{var ks=Object.keys(u.ef).filter(function(k){return u.ef[k]&&!AURA_FORA[k]&&(B5.cond(k)||NOMES_EF[k]||TINTA[k])});if(ks.length)cor=corAura(ks[ks.length-1])}}
 if(!cor){c.w=0;return}
 var t=new T.Color(cor),b=pulsa?.55+.45*(Math.floor(n/180)%4<2?1:.35):1;c.set(t.r*b,t.g*b,t.b*b,1);
 var im=u.mat.map&&u.mat.map.image;if(im&&im.width)u.aura.t.value.set(1/im.width,1/im.height)}
/* molhado (regra da casa, como no BG3): vulnerável a elétrico e frio, resistente a fogo; apaga as chamas em si; seca depois de 10 fins de
   turno fora da água (cada vez que se molha, a conta recomeça) */
function naChuva(x,z){return MAGICO.some(function(a){return a.tipo==='chuva'&&rodada<a.fim&&a.cel.some(function(q){return q[0]===x&&q[1]===z})})}
function aguaEm(x,z){if(x<0||z<0||x>=V.COLS||z>=V.ROWS)return false;return !!magicoEm('poca',x,z)||info(x,z).agua}
function molha(o,deque){if(o.morto||o.ef.voo||o.subterraneo||dentro(o))return;var ja=!!o.ef.molhado;
 poeEf(o,'molhado',{vuln:['elétrico','frio'],resist:['fogo'],dur:{n:10,u:o,quando:'fim'}},true);if(o.ef.queimando)tiraEf(o,'queimando',o.name+' se molha: as chamas apagam.');
 if(naChuva(o.x,o.z)&&o.luzes){var ab=o.luzes.filter(function(l){return ABERTA[l.tipo]});ab.forEach(function(l){apagaLuzDe(o,l)});if(ab.length){log('A chuva apaga a chama que '+o.name+' segura.');checaVisao()}}
 if(!ja){flutua(o,'molhad'+oa(o),'#8ad0ff');log('<b>'+o.name+'</b> fica molhad'+oa(o)+' ('+deque+'): vulnerável a elétrico e frio, resistente a fogo, até secar.')}}
function molhaAqui(o,deque){if(naChuva(o.x,o.z))molha(o,'a chuva');else if(aguaEm(o.x,o.z))molha(o,deque||(magicoEm('poca',o.x,o.z)?'a poça':'a água'))}
/* dano elétrico em quem está na água (poça ou rio) (decisão do Gabriel, 15/12/2026): a água ligada ao alvo conduz até 3 m (2 casas pela água);
   quem está nessas casas faz Destreza (CD da magia de quem causou; sem magia, 10) ou sofre metade do dano elétrico. Estar só molhado pela
   chuva não conduz; quem causou o dano nunca é atingido */
async function eletrifica(alvo,q,fonte){var dist={},fila=[[alvo.x,alvo.z]];dist[alvo.x+','+alvo.z]=0;
 while(fila.length){var c=fila.shift(),d0=dist[c[0]+','+c[1]];if(d0>=2)continue;for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){var x=c[0]+dx,z=c[1]+dz,k=x+','+z;if(dist[k]!=null||!aguaEm(x,z))continue;dist[k]=d0+1;fila.push([x,z])}}
 var pegos=U.filter(function(o){return o!==alvo&&o!==fonte&&!o.morto&&!dentro(o)&&!noAr(o)&&dist[o.x+','+o.z]!=null}),meia=Math.floor(q/2),cd=fonte&&fonte.fi&&fonte.fi.conjurador?fonte.fi.conjurador.cd:10;
 Object.keys(dist).forEach(function(k,i){var p=k.split(',');setTimeout(function(){fx('choque',noChao(+p[0],+p[1]),{tinta:'#fff08a'})},i*30)});
 if(!pegos.length||meia<1){log('A água em volta de '+alvo.name+' faísca, mas não há mais ninguém nela por perto.');return}
 log('A água em volta de '+alvo.name+' fica eletrificada (até 3 m): '+nomes(pegos)+' faz'+(pegos.length>1?'em':'')+' Destreza (CD '+cd+') ou sofre'+(pegos.length>1?'m':'')+' '+meia+' elétrico.');
 for(var i=0;i<pegos.length;i++){var o=pegos[i];var ok=await salvaguarda(o,'des',cd,o.name+': salvaguarda de Destreza contra a água eletrificada');
  if(ok){flutua(o,'escapou','#d8d4ee');continue}fx('choque',peito(o),{tinta:'#fff08a'});await dano(o,meia,'elétrico',fonte,{eletrica:true})}}
/* Proteção contra o Bem e o Mal: os tipos de criatura de que a magia protege */
function tipoProtBM(o){return ['morto','aberracao','celestial','elemental','fada','corruptor'].some(function(k){return tipoEh(o,k)})}
/* tipo da criatura: a marca da ficha ou o começo do texto dela ("Elemental médio · ..."). Proteção contra o Bem e o Mal, Expulsar, Destruição Divina e Sentido Divino usam isto */
var RE_TIPO={morto:/^morto-vivo/i,aberracao:/^aberração/i,celestial:/^celestial/i,elemental:/^elemental/i,fada:/^fada/i,corruptor:/^(corruptor|ínfero|demônio|diabo)/i};
function tipoEh(o,k){var f=o&&o.fi;return !!f&&!!(f[k==='morto'?'mortoVivo':k]||RE_TIPO[k].test(f.classe||''))}
/* Faca de Gelo: acertando ou errando, o gelo explode; quem está a 1,5 m do alvo (e o alvo) faz Destreza ou sofre o frio */
async function explodeFaca(u,mg,alvo,cj){var ex=mg.explode;fx('gelo_hit',noChao(alvo.x,alvo.z));var pegos=U.filter(function(o){return !o.morto&&!dentro(o)&&(o===alvo||R5.dist(o.x,o.z,alvo.x,alvo.z)<=1)});
 if(!pegos.length)return;var rr=R5.rolar(ex.dano);await mostra({titulo:mg.nome+': o gelo explode ('+pegos.length+' perto)',linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' '+ex.tipo+' (nada se passar)',fim:rr.total,cls:'dn'}]});
 log(mg.nome+': o gelo explode, '+rr.texto+' = '+rr.total+' de frio em quem falhar em Destreza ('+nomes(pegos)+').');
 for(var i=0;i<pegos.length;i++){var o=pegos[i];if(o.morto)continue;fx('gelo_hit',peito(o));var ok=await salvaguarda(o,ex.salv,cj.cd,o.name+': salvaguarda de Destreza contra a explosão');if(!ok)await dano(o,rr.total,ex.tipo,u);else flutua(o,'resistiu','#d8d4ee')}}
/* o próximo acerto com arma (etapa 7): Destruição Lancinante, Trovejante e Colérica, Golpe Enredante, Saraivada de Espinhos.
   u.ef.proxGolpe = {id, nome, cd, arma: corpo|dist|qualquer, dano, tipo, efeito, dur, area}; o acerto gasta e aplica o efeito; os que duram
   (queimando, amedrontado, preso nas vinhas) passam a concentração para o alvo, os outros terminam a magia */
var PROX_TINTA={cego:'#fff0b0',marca:'#ffe08a',queimando:'#ffb060',empurra:'#d8e4ff',medo:'#9a6ad8',vinhas:'#8af08a',espinhos:'#b8e070'};
var PROX_TXT={cego:function(p){return 'causa +'+p.dano+' radiante; Constituição ou o alvo fica cego, e repete a salvaguarda no fim de cada turno dele (até o fim da concentração)'},marca:function(p){return 'causa +'+p.dano+' radiante e marca o alvo (visível mesmo invisível, brilha em penumbra de 1,5 m, até o fim da concentração)'},queimando:function(p){return 'causa +'+p.dano+' de fogo e incendeia o alvo ('+p.dur+' de fogo no começo de cada turno dele, até passar em Constituição)'},
 empurra:function(p){return 'causa +'+p.dano+' trovejante; Força ou o alvo é empurrado 3 m e cai'},medo:function(p){return 'causa +'+p.dano+' psíquico; Sabedoria ou o alvo fica amedrontado'},
 vinhas:function(p){return 'prende o alvo em vinhas (Força ou impedido, '+p.dur+' perfurante no começo de cada turno dele)'},espinhos:function(p){return 'explode em espinhos: '+p.area+' perfurante no alvo e a 1,5 m dele (Destreza, metade)'}};
/* Raio do Enfraquecimento: só ataques com arma que usam Força (corpo a corpo, arremesso, ou acuidade com Força maior) */
function usaForca(u,arma,ehDist){if(arma.magia)return false;var b=arma.base||arma;if(b.atkP&&b.atkP.length)return b.atkP[0].n==='Força';if(b.distancia&&!b.arr)return false;var x=b.ataque-(u.fi.prof||0),d=R5.mod(u.fi.atr.des),f=R5.mod(u.fi.atr.for);return !(x===d&&x!==f)}
/* etapa 11: Monge (ki, Artes Marciais) e os caminhos da Mão Aberta, Bêbado, Misericórdia, Longa Morte e Kensei */
/* Aparar do Kensei: "If you make an unarmed strike as part of the Attack action on your turn and are holding a kensei weapon ... if it is a melee weapon" (em qualquer dos ataques da ação) */
function aparaKensei(u){if(u.fi.kensei&&u===ativo&&u.fi.armas.some(function(a){return a.kensei&&!a.distancia&&temArma(u,a)})){u.ef.aparaKensei={};painel(u)}}
/* um dado de Artes Marciais + Sabedoria, como se escreve na rolagem */
function dadoMonge(u){return u.fi.monge.dado+(u.fi.monge.sab?R5.sinal(u.fi.monge.sab):'')}
function atacouDeMonge(u){return atacouNaAcao(u,function(id){return id==='desarmado'||u.fi.armas.some(function(a){return a.id===id&&a.monge})})}
function alvosDesarmado(u){var a=desarmadoDe(u);return inimigos(u).filter(function(o){return o.hp>0&&alcanca(u,o,a)})}
function gastaKi(u,n){u.rec.ki-=n||1;painel(u)}
function curaMonge(u,t){var r=R5.d(+u.fi.monge.dado.split('d')[1]),v=Math.max(1,r+u.fi.monge.sab);fx('cura',pes(t));cura(t,v,u);log('Mão Curativa: <b>'+u.name+'</b> cura '+t.name+' ('+v+' PV).')}
/* Rajada de Golpes: cada golpe é escolhido um a um (pode trocar de alvo) */
function golpeRajada(u,t){u.rajada--;return atacar(u,t,desarmadoDe(u),{titulo:u.name+' · Rajada de Golpes',rajada:1,semManobra:1})}
async function maoAberta(u,t){if(t.morto||t.hp<=0)return;var r=await escolheOpcaoR('Técnica da Mão Aberta','O que o golpe faz com '+t.name+'?',[{v:'derrubar',rot:'Derrubar'},{v:'empurrar',rot:'Empurrar'},{v:'reacao',rot:'Sem reações'},{v:'nada',rot:'Nada'}]),cd=u.fi.monge.cd;
 if(r==='derrubar'){if(!t.ef.caido&&!await salvaguarda(t,'des',cd,t.name+': salvaguarda contra a Mão Aberta'))poeEf(t,'caido',{})}
 else if(r==='empurrar'){if(!await salvaguarda(t,'for',cd,t.name+': salvaguarda contra a Mão Aberta'))await empurraCasas(u,t,3,'Mão Aberta')}
 else if(r==='reacao'){poeEf(t,'semReacao',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true);flutua(t,'sem reações','#ffd08a');log(t.name+' não pode usar reações até o fim do próximo turno de '+u.name+'.')}}
async function atordoa(u,t){if(!u.ef.atordoante||!(u.rec.ki>0)||t.morto||t.hp<=0)return;delete u.ef.atordoante;gastaKi(u);log('<b>'+u.name+'</b> usa o Golpe Atordoante.');if(await salvaguarda(t,'con',u.fi.monge.cd,t.name+': salvaguarda contra o Golpe Atordoante')){flutua(t,'resistiu','#d8d4ee');return}poeEf(t,'atordoado',{fonte:u,dur:{n:1,u:u,quando:'fim'}});flutua(t,'atordoad'+oa(t),'#ffd84a');log('<b>'+t.name+'</b> fica atordoad'+oa(t)+' até o fim do próximo turno de '+u.name+'.')}
function monkMenu(u,L,item,sec){var m=u.fi.monge,ki=u.rec.ki||0,fez=atacouDeMonge(u),al=alvosDesarmado(u),semKi=!(ki>0)?'Sem pontos de ki.':'',semB='A ação bônus já foi usada neste turno.',pode=podeAgir(u);
 function alvo(nome,det,ok,dica,alvos,faz,custo){L.push(item(nome,det,ok,function(){entraModo({tipo:'alvo',nome:nome,alvos:alvos,msg:'Escolha o alvo.',prevDe:function(t){return chanceTxt(u,t,desarmadoDe(u))},faz:faz})},dica,{sec:sec,custo:custo===undefined?'b':custo,ic:'punho'}))}
 if(u.rajada>0)alvo('Golpe da Rajada',u.rajada+' restante'+(u.rajada>1?'s':''),al.length>0&&pode,al.length?'Próximo golpe da Rajada.':'Ninguém ao alcance.',al,function(t){acao(function(){return golpeRajada(u,t)})},'');
 alvo('Golpe desarmado (bônus)',desarmadoDe(u).dano+' · Artes Marciais',fez&&u.bonus&&al.length>0&&pode,!u.bonus?semB:!fez?'Só depois de atacar com a ação (desarmado ou arma de monge).':al.length?'Artes Marciais: um golpe desarmado como ação bônus.':'Ninguém ao alcance.',al,function(t){u.bonus=false;acao(function(){return atacar(u,t,desarmadoDe(u),{titulo:u.name+' · Artes Marciais'})})});
 if(m.nivel<2)return;
 /* "Immediately after you take the Attack action on your turn": depois da ação inteira; o ataque que sobrar da ação se perde */
 var R=atacouNaAcao(u)&&u.bonus&&ki>0&&pode,sobraA=u.ataquesRest>0;
 L.push(item('Rajada de Golpes','1 ki · dois golpes · '+ki+' ki',R,function(){u.bonus=false;gastaKi(u);u.rajada=2;u.rajadaCura=false;if(u.ataquesRest>0){u.ataquesRest=0;log('<b>'+u.name+'</b> encerra a ação de Atacar para a Rajada.')}if(u.fi.bebado){u.ef.desengajou={};u.mov+=2;log('<b>'+u.name+'</b>: Técnica do Bêbado, desengaja e ganha 3 m.')}log('<b>'+u.name+'</b> começa uma Rajada de Golpes.');menu()},!u.bonus?semB:semKi||(!R?'Só depois de atacar com a ação.':'Ação bônus, logo depois da ação de Atacar: dois golpes desarmados.'+(sobraA?' Ainda há ataque da ação: usando a Rajada agora, ele se perde.':'')),{sec:sec,custo:'b',ic:'punho'}));
 L.push(item('Defesa Paciente','1 ki · Esquivar',u.bonus&&ki>0&&pode,function(){u.bonus=false;gastaKi(u);u.ef.esquiva={};flutua(u,'esquiva','#9fe0ff');log('<b>'+u.name+'</b> usa a Defesa Paciente: ataques contra '+(fem(u)?'ela':'ele')+' têm desvantagem.');menu()},!u.bonus?semB:semKi||'Ação bônus: Esquivar.',{sec:sec,custo:'b',ic:'escudo'}));
 L.push(item('Passo do Vento (Disparada)','1 ki · salto dobrado',u.bonus&&ki>0&&pode,function(){gastaKi(u);u.ef.passoVento={};disparaBonus(u,'Passo do Vento')},!u.bonus?semB:semKi||'Ação bônus: Disparada, e o salto dobra neste turno.',{sec:sec,custo:'b',ic:'disparada'}));
 L.push(item('Passo do Vento (Desengajar)','1 ki · salto dobrado',u.bonus&&ki>0&&pode,function(){u.bonus=false;gastaKi(u);u.ef.passoVento={};u.ef.desengajou={};log('<b>'+u.name+'</b> desengaja com o Passo do Vento.');menu()},!u.bonus?semB:semKi||'Ação bônus: Desengajar, e o salto dobra neste turno.',{sec:sec,custo:'b',ic:'recua'}));
 if(m.nivel>=5){var arm=!!u.ef.atordoante;L.push(item('Golpe Atordoante',arm?'armado · toque para guardar':'1 ki no acerto',arm||ki>0,function(){if(arm)delete u.ef.atordoante;else u.ef.atordoante={};painel(u);menu()},'No próximo acerto corpo a corpo, gasta 1 ki: Constituição (CD '+m.cd+') ou fica atordoado.',{sec:sec,custo:'',ic:'punho'}))}
 if(u.fi.misericordia){var dan=!!u.ef.maoDanosa;L.push(item('Mão Danosa',dan?'armada · toque para guardar':'1 ki no acerto',dan||(ki>0&&u.maoUsada!==turnoId()),function(){if(dan)delete u.ef.maoDanosa;else u.ef.maoDanosa={};painel(u);menu()},'No próximo golpe desarmado que acertar, gasta 1 ki: mais '+dadoMonge(u)+' de necrótico (uma vez por turno).',{sec:sec,custo:'',ic:'magia'}));
  var fer=U.filter(function(o){return o.team===u.team&&!o.morto&&o.hp<o.hpMax&&(o===u||R5.adjacente(u,o,altura(u),altura(o)))}),naR=u.rajada>0&&!u.rajadaCura,okC=fer.length>0&&pode&&(naR||(u.acao&&ki>0));   /* "you can replace one of the unarmed strikes": um só; a ação extra da Velocidade não serve */
  L.push(item('Mão Curativa',naR?'no lugar de um golpe':'1 ki · '+dadoMonge(u),okC,function(){entraModo({tipo:'alvo',nome:'Mão Curativa',alvos:fer,msg:'Quem recebe a cura (a 1,5 m)?',prevDe:function(){return 'cura '+dadoMonge(u)},faz:function(t){if(naR){u.rajada--;u.rajadaCura=true}else{u.acao=false;gastaKi(u)}curaMonge(u,t);menu()}})},!fer.length?'Ninguém ferido a 1,5 m.':naR?'Troca um golpe da Rajada (um só) pela cura, sem gastar ki.':semKi||(u.acao?'Ação: cura um aliado a 1,5 m.':'A ação já foi usada neste turno.'),{sec:sec,custo:naR?'':'a',ic:'cura'}))}
 elementosMenu(u,L,item,sec,alvo);
 if(u.fi.kensei){var tk=!!u.ef.tiroKensei;L.push(item('Tiro do Kensei',tk?'ativo':'+1d4 à distância',!tk&&u.bonus&&pode,function(){u.bonus=false;u.ef.tiroKensei={};log('<b>'+u.name+'</b> foca o tiro: +1d4 nos acertos à distância neste turno.');painel(u);menu()},'Ação bônus: os acertos à distância com a arma de kensei ('+(u.fi.armas.filter(function(a){return a.kensei&&(a.distancia||a.arremesso)}).map(function(a){return a.nome.toLowerCase()}).join(', ')||'nenhuma')+') causam +1d4 neste turno.',{sec:sec,custo:'b',ic:'arco'}))}}
/* Quatro Elementos: Punho de Ar e Chicote d’Água (os outros são magias pagas com ki); Presas da Serpente de Fogo; Eu Astral; Alma Solar */
function elementosMenu(u,L,item,sec,alvo){var d=u.fi.disc||[],ki=u.rec.ki||0,acaoOk=u.acao&&podeAgir(u),a9=inimigos(u).filter(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=30&&linhaDeVisao(u,o)});
 [['punho-ar','Punho de Ar Ininterrupto','Ação: Força, 3d10 contundente, empurra 6 m e derruba (metade do dano se passar).'],['chicote-agua','Chicote d’Água','Ação: Destreza, 3d10 contundente e puxa 7,5 m ou derruba (metade do dano se passar).']].forEach(function(p){if(d.indexOf(p[0])<0)return;
  L.push(item(p[1],'2 ki · 3d10 · 9 m',ki>=2&&acaoOk&&a9.length>0,function(){entraModo({tipo:'alvo',nome:p[1],alvos:a9,msg:'Escolha o alvo (até 9 m).',prevDe:function(){return '3d10 contundente'},faz:function(t){u.acao=false;acao(function(){return disciplina(u,t,p[0])})}})},ki<2?'Faltam pontos de ki (2).':!u.acao?'A ação já foi usada neste turno.':!a9.length?'Ninguém a 9 m.':p[2]+' Cada ki a mais, +1d10.',{sec:sec,custo:'a',ic:'magia'}))});
 if(d.indexOf('presas-serpente')>=0){var pr=!!u.ef.presas;L.push(item('Presas da Serpente de Fogo',pr?'ativas neste turno':'1 ki · alcance 4,5 m, fogo',!pr&&ki>0,function(){gastaKi(u);u.ef.presas={};log('<b>'+u.name+'</b>: os punhos viram Presas da Serpente de Fogo.');menu()},'Neste turno, os golpes desarmados alcançam 4,5 m e causam fogo.',{sec:sec,custo:'',ic:'fogo'}));
  if(pr){var ex=!!u.ef.presas.extra;L.push(item('Fogo das Presas',ex?'ligado · toque para desligar':'1 ki por acerto · +1d10',ex||ki>0,function(){u.ef.presas.extra=!ex;menu()},'Ligado, cada golpe desarmado que acertar gasta 1 ki e causa mais 1d10 de fogo.',{sec:sec,custo:'',ic:'fogo'}))}}
 if(u.fi.astral){var br=!!u.ef.bracos;L.push(item('Braços do Eu Astral',br?'presentes':'1 ki · Sabedoria, alcance 3 m',!br&&u.bonus&&ki>0&&podeAgir(u),function(){u.bonus=false;gastaKi(u);acao(function(){return bracosAstrais(u)})},br?'Os braços duram 10 minutos.':!u.bonus?'A ação bônus já foi usada neste turno.':'Ação bônus: criaturas a até 3 m fazem Destreza ou sofrem dano de energia; os golpes desarmados usam Sabedoria, alcançam 3 m e causam energia.',{sec:sec,custo:'b',ic:'magia'}))}
 if(u.fi.almaSolar){var fezR=atacouNaAcao(u,function(id){return id==='raio-solar'}),ok=fezR&&u.bonus&&ki>0&&podeAgir(u),al9=a9;alvo('Dois Raios Solares (1 ki)','ação bônus',ok&&al9.length>0,!u.bonus?'A ação bônus já foi usada neste turno.':!fezR?'Só depois de usar o Raio Solar na ação de Atacar.':ki<1?'Sem pontos de ki.':'Gasta 1 ki para mais dois raios como ação bônus.',al9,function(t){u.bonus=false;gastaKi(u);u.raios=2;acao(function(){return golpeRaio(u,t)})});
  if(u.raios>0)alvo('Raio da sequência',u.raios+' restante',al9.length>0,'Segundo raio.',al9,function(t){acao(function(){return golpeRaio(u,t)})},'')}}
function armaRaio(u){return u.fi.armas.filter(function(a){return a.id==='raio-solar'})[0]}
function golpeRaio(u,t){u.raios--;return atacar(u,t,armaRaio(u),{titulo:u.name+' · Raio Solar',semManobra:1})}
async function disciplina(u,t,k){var cd=u.fi.monge.cd,nome=k==='punho-ar'?'Punho de Ar':'Chicote d’Água',extra=0;gastaKi(u,2);
 /* "plus an extra 1d10 bludgeoning damage for each additional ki point you spend" */
 if(u.rec.ki>0){var ops=[{v:0,rot:'Só 3d10'}];for(var q=1;q<=u.rec.ki;q++)ops.push({v:q,rot:'+'+q+'d10 ('+q+' ki)'});extra=+(await escolheOpcaoR(nome,'Gastar mais ki? Cada um soma 1d10 (restam '+u.rec.ki+').',ops))||0;if(extra)gastaKi(u,extra)}
 var rr=R5.rolar((3+extra)+'d10'),ok=await salvaguarda(t,k==='punho-ar'?'for':'des',cd,t.name+': salvaguarda contra '+nome);log('<b>'+u.name+'</b> usa '+nome+' em '+t.name+': '+rr.texto+' = '+rr.total+' contundente'+(ok?' (metade)':'')+'.');fx('golpe',peito(t));await dano(t,ok?Math.floor(rr.total/2):rr.total,'contundente',u);
 if(ok||t.morto||t.hp<=0)return;
 if(k==='punho-ar'){await empurraCasas(u,t,4,nome);if(!t.morto)poeEf(t,'caido',{})}
 else{var r=await escolheOpcaoR(nome,'Puxar ou derrubar?',[{v:'puxar',rot:'Puxar 7,5 m'},{v:'derrubar',rot:'Derrubar'}]);if(r==='puxar')await puxaPara(t,u,5,nome);else poeEf(t,'caido',{})}}
/* "For 10 minutes ... they vanish early if you are incapacitated or die" (poeEf); a Sabedoria entra nos testes e salvaguardas de Força em maisTeste e salvaguarda */
async function bracosAstrais(u){var m=u.fi.monge;poeEf(u,'bracos',{fonte:u,dur:{n:100,u:u,quando:'inicio'}},true);var rr=R5.rolar('2d'+m.dado.split('d')[1]),al=inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&ve(u,o)&&!ocultoDe(o,u.team)&&R5.distPes3(u,o,altura(u),altura(o))<=10});log('<b>'+u.name+'</b> invoca os Braços do Eu Astral'+(al.length?': '+rr.texto+' = '+rr.total+' de energia (Destreza evita)':'')+'.');fx('reforco',pes(u),{tinta:'#c8b0ff'});
 for(var i=0;i<al.length;i++){var o=al[i];if(o.morto)continue;if(!await salvaguarda(o,'des',m.cd,o.name+': salvaguarda contra os braços astrais'))await dano(o,rr.total,'energia',u)}painel(u);menu()}
/* etapa 11: caminhos de ladino */
function duelo1a1(u,alvo){return !!u.fi.espadachim&&R5.adjacente(u,alvo,altura(u),altura(alvo))&&!U.some(function(o){return o!==u&&o!==alvo&&!o.morto&&!dentro(o)&&R5.adjacente(u,o,altura(u),altura(o))})}   /* "no other creatures are within 5 feet of you": quem está caído também conta */
async function escaramuca(r){var mv=r.mov;r.mov=Math.floor(casas(r)/2);var cam=caminhosDe(r),eu=chave(r.x,r.z),ks=Object.keys(cam).filter(function(k){var q=k.split(',');return k!==eu&&!cam[k].testes&&!cam[k].fogo&&!occ(+q[0],+q[1])});
 var k=ks.length?await escolheCasaR(ks.concat([eu]),'Escaramuçador','Para onde '+r.name+' vai?'):eu;if(k!==eu){r.ef.desengajou={};log('<b>'+r.name+'</b> se afasta (Escaramuçador).');await andar(r,cam[k]);delete r.ef.desengajou}r.mov=mv;painel(r)}
async function lamentos(u,t){var al=inimigos(u).filter(function(o){return o!==t&&o.hp>0&&!dentro(o)&&ve(u,o)&&!ocultoDe(o,u.team)&&R5.distPes3(t,o,altura(t),altura(o))<=30});   /* "a second creature that you can see" */if(!al.length)return;
 var r=await escolheOpcaoR('Lamentos da Sepultura','Uma segunda criatura sofre? ('+u.rec.lamento+' usos)',al.map(function(o,i){return {v:i,rot:o.name}}).concat([{v:'nao',rot:'Guardar'}]));if(r==='nao'||r==null||!al[r])return;var o=al[r];
 u.rec.lamento--;var n=Math.ceil(parseInt(u.fi.furtivo,10)/2),rr=R5.rolar(n+'d6');log('Lamentos da Sepultura: <b>'+o.name+'</b> sofre '+rr.total+' de necrótico.');fx('arcano_hit',peito(o),{tinta:'#9adcb8'});painel(u);await dano(o,rr.total,'necrótico',u)}
async function perspicaz(u,t){var ra=rolaTeste(u,'sab'),rb=rolaTeste(t,'car'),ba=u.fi.per.intuicao!=null?u.fi.per.intuicao:R5.mod(u.fi.atr.sab),bb=t.fi.per.enganacao!=null?t.fi.per.enganacao:R5.mod(t.fi.atr.car),ok=ra.v+ba>rb.v+bb;
 await mostra({titulo:'Luta Perspicaz',linhas:[{rot:u.name,chips:chipsD20(ra),resto:'Intuição '+R5.sinal(ba)+' = '+(ra.v+ba),fim:ok?'venceu':'perdeu',cls:ok?'ok':'no'},{rot:t.name,chips:chipsD20(rb),resto:'Enganação '+R5.sinal(bb)+' = '+(rb.v+bb),fim:ok?'perdeu':'venceu',cls:ok?'no':'ok'}]});
 log('<b>'+u.name+'</b> lê '+t.name+' (Luta Perspicaz): '+(ra.v+ba)+' contra '+(rb.v+bb)+(ok?' — Ataque Furtivo sem precisar de vantagem.':' — não consegue.'));if(ok){poeEf(u,'perspicaz',{alvo:t,fonte:u,dur:{n:10,u:u,quando:'inicio'}},true);flutua(t,'lido','#ffd08a')}painel(u);menu()}
function ladinoMenu(u,L,item,sec,acaoOk,semA){var semB='A ação bônus já foi usada neste turno.',pode=podeAgir(u),vivos=inimigos(u).filter(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&!dentro(o)});
 function alvo(nome,det,alvos,dica,faz,ok,ic){L.push(item(nome,det,ok&&alvos.length>0,function(){entraModo({tipo:'alvo',nome:nome,alvos:alvos,msg:'Escolha o alvo.',prevDe:function(){return det},faz:faz})},!u.bonus?semB:!alvos.length?'Ninguém ao alcance.':dica,{sec:sec,custo:'b',ic:ic}))}
 if(u.fi.inquisitivo)alvo('Luta Perspicaz','Intuição contra Enganação',vivos.filter(function(o){return ve(u,o)&&podeAgir(o)&&!(u.ef.perspicaz&&u.ef.perspicaz.alvo===o)}),'Ação bônus: vencendo, o Ataque Furtivo vale contra o alvo sem vantagem (não com desvantagem), por 1 minuto ou até ler outro.',function(t){u.bonus=false;acao(function(){return perspicaz(u,t)})},u.bonus&&pode,'ver');
 if(u.fi.inquisitivo&&inimigos(u).some(function(o){return ocultoDe(o,u.team)&&!dentro(o)}))L.push(item('Procurar (Olho para Detalhes)','ação bônus',u.bonus&&pode,function(){u.bonus=false;acao(function(){return procurar(u)})},u.bonus?'Procura quem está escondido, com a ação bônus.':semB,{sec:sec,custo:'b',ic:'ver'}));
 /* "you can use the Help action as a bonus action": o inimigo a até 9 m que o vê ou ouve, ou um aliado a 1,5 m no próximo teste */
 if(u.fi.mentor)alvo('Ajudar (Mestre da Tática)','inimigo a até 9 m',vivos.filter(function(o){return !o.ef.distraido&&R5.distPes3(u,o,altura(u),altura(o))<=30&&(ve(o,u)||!o.ef.surdo)}).concat(alvosAjuda(u).filter(function(o){return o.team===u.team})),'Ação bônus: o primeiro ataque de um aliado contra o inimigo tem vantagem; num aliado ao lado, vantagem no próximo teste.',function(t){u.bonus=false;ajudar(u,t,1)},u.bonus&&pode,'reforco');
 if(u.fi.laminaPsi&&atacouNaAcao(u,function(id){return /^lamina-psi/.test(id)})&&maosLivres(u)>=2){   /* "provided your other hand is free to create it" */
  var a0=u.fi.armas.filter(function(a){return a.psiLamina}),al=vivos.filter(function(o){return a0.some(function(a){return alcanca(u,o,a)})});
  alvo('Segunda lâmina (bônus)',u.fi.laminaPsi.dano+' psíquico',al,'Depois de atacar com a Lâmina Psíquica, a segunda ataca como ação bônus.',function(t){u.bonus=false;var a=a0.filter(function(a){return alcanca(u,t,a)})[0];acao(function(){return atacar(u,t,Object.assign({},a,{dano:u.fi.laminaPsi.dano}),{titulo:u.name+' · segunda lâmina'})})},u.bonus&&pode,'espada')}
 if(u.fi.psiL&&u.rec.psi<2*u.fi.prof)L.push(item('Recuperar dado psiônico','1 por descanso curto',u.bonus&&u.rec.psiRec>0,function(){u.bonus=false;u.rec.psiRec--;u.rec.psi++;log('<b>'+u.name+'</b> recupera um dado psiônico.');painel(u);menu()},!u.bonus?semB:u.rec.psiRec>0?'Ação bônus: recupera um dado (Talento Reforçado).':'Só no próximo descanso curto.',{sec:sec,custo:'b',ic:'reforco'}))}
/* Talento Reforçado por Psiônica (Lâmina Psíquica): "if you fail an ability check using a skill ... with which you have proficiency, you can roll one Psionic Energy die and add the number rolled
   to the check, potentially turning failure into success. You expend the die only if the roll succeeds". falta: quanto falta para passar; devolve quanto somar (0: não deu, e o dado fica) */
/* o que ainda pode somar num teste de perícia que ia falhar por `falta`: Elo Encorajador e dados psiônicos. Devolve a soma só se bastar */
/* o que se soma a um teste de atributo que ia falhar: Elo Encorajador, Pacto do Talismã ("When the wearer fails an ability check, they can add a d4 to the roll"), Inspiração de Bardo e o dado psiônico. Devolve 0 se não bastar */
async function reforcoTeste(u,k,falta){if(falta<=0)return 0;var s=falta<=4?eloD4(u,'ao teste'):0;if(s>=falta)return s;
 if(u.rec.talisma>0&&falta-s<=4){u.rec.talisma--;var tl=d4Solto().total;s+=tl;log('O talismã de <b>'+u.name+'</b> ajuda no teste: +'+tl+' (restam '+u.rec.talisma+').');if(s>=falta)return s}
 if(u.ef.inspirado&&falta-s<=u.ef.inspirado.d){s+=await usaInspiracao(u,'o teste',{teste:1});if(s>=falta)return s}
 var p=reforcoPsi(u,k,falta-s);return p?s+p:0}
function reforcoPsi(u,k,falta){if(!u.fi.psiL||!(u.rec.psi>0)||falta<=0||falta>u.fi.psiL.dado||(u.fi.pericias||[]).indexOf(k)<0||!podeAgir(u))return 0;var d=R5.d(u.fi.psiL.dado),ok=d>=falta;
 log('<b>'+u.name+'</b> reforça o teste com um dado psiônico: +'+d+(ok?', e passa (restam '+(u.rec.psi-1)+' dados).':', não basta; o dado não se gasta.'));if(!ok)return 0;u.rec.psi--;painel(u);flutua(u,'+'+d+' psi','#c9a0ff');return d}
/* etapa 12: Paladino (Cura pelas Mãos, Destruição Divina, Canalizar Divindade dos juramentos) */
async function golpePatrulheiro(u,alvo,arma,partes,emb){var enx=null;
 await inimigoPredileto(u,alvo,arma,partes);   /* "When you hit a creature with an attack roll": também ataque de magia */
 if(!arma.magia){
  if(emb)partes.push({nome:'Emboscador Terrível',e:'1d8',tipo:arma.tipo});
  var pr=u.ef.presa;if(pr&&pr.alvo===alvo){
   if(pr.k==='matador'&&pr.turno!==turnoId()){pr.turno=turnoId();partes.push({nome:'Presa do Matador',e:u.fi.presa.d,tipo:arma.tipo})}   /* "The first time each turn": também na reação, no turno de outro */
   if(pr.k==='planar'){delete u.ef.presa;partes.planar=1;partes.push({nome:'Guerreiro Planar',e:u.fi.presa.d,tipo:'energia'})}}
  /* Golpes Terríveis: "extra 1d4 psychic damage to the target, which can take this extra damage only once per turn" */
  if(u.fi.feericoD){var tT=turnoId();if(!u.feericoEm||u.feericoEm.t!==tT)u.feericoEm={t:tT,l:[]};if(u.feericoEm.l.indexOf(alvo)<0){u.feericoEm.l.push(alvo);partes.push({nome:'Golpes Terríveis',e:u.fi.feericoD,tipo:'psíquico'})}}}
 /* Enxame Reunido: "Once on each of your turns ... immediately after you hit a creature with an attack" */
 if(u.fi.enxame&&!u.enxameUsado&&u===ativo){var cL=casasLevar(u,alvo,3),cV=casasLevar(u,u,1),ops=[{v:'dano',rot:'Morder · +1d6'}].concat(cL.length?[{v:'empurra',rot:'Levar o alvo · até 4,5 m'}]:[],cV.length?[{v:'leva',rot:'Levar você · 1,5 m'}]:[],[{v:'nao',rot:'Nada'}]);
  var v=await escolheOpcaoR('Enxame Reunido','O golpe de '+u.name+' acertou '+alvo.name+'. O que o enxame faz? (uma vez por turno; levar o alvo pede Força, CD '+u.fi.enxame.cd+')',ops);
  if(v!=='nao')u.enxameUsado=true;if(v==='dano')partes.push({nome:'Enxame',e:'1d6',tipo:'perfurante'});else if(v!=='nao')enx=v}
 return enx}
/* para onde o enxame leva t: até n casas em linha reta, em qualquer das 8 direções, sem subir nem atravessar nada (cai se passar da beirada) */
function casasLevar(u,t,n){var L=[];[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]].forEach(function(d){linhaLevar(u,t,d,n).forEach(function(q){L.push(chave(q[0],q[1]))})});return L}
function linhaLevar(u,t,d,n){var L=[],x=t.x,z=t.z,h=altura(t);for(var i=0;i<n;i++){var nx=x+d[0],nz=z+d[1];if(nx<0||nz<0||nx>=V.COLS||nz>=V.ROWS)break;var q=info(nx,nz);if(q.obstaculo||q.h>h+1+1e-6||occVisto(nx,nz,u.team))break;
  if(d[0]&&d[1]){var s1=info(nx,z),s2=info(x,nz),top=Math.max(h,q.h)+1;if(s1.obstaculo||s2.obstaculo||s1.h>top||s2.h>top)break}
  L.push([nx,nz]);if(h-q.h>3)break;x=nx;z=nz;h=q.h}return L}
/* "must succeed on a Strength saving throw against your spell save DC or be moved by the swarm up to 15 feet horizontally in a direction of your choice"; ou "You are moved by the swarm 5 feet": sem ataque de oportunidade */
async function enxameLeva(u,t,n){if(t.morto||t.hp<=0)return;if(t!==u&&await salvaguarda(t,'for',u.fi.enxame.cd,t.name+': salvaguarda contra o enxame')){flutua(t,'resistiu','#d8d4ee');return}
 var cs=casasLevar(u,t,n);if(!cs.length)return;var k=cs.length>1?await escolheCasaR(cs,'Enxame Reunido','Para onde o enxame leva '+(t===u?u.name:t.name)+'?'):cs[0],p=k.split(',').map(Number),d=[Math.sign(p[0]-t.x),Math.sign(p[1]-t.z)],m=Math.max(Math.abs(p[0]-t.x),Math.abs(p[1]-t.z));
 log('O enxame leva <b>'+t.name+'</b> '+R5.m(m*R5.PE_CASA)+'.');for(var i=0;i<m&&!t.morto;i++){var x=t.x+d[0],z=t.z+d[1],oc=occ(x,z);if(oc&&oc!==t){revela(oc,'<b>'+t.name+'</b> é levad'+oa(t)+' contra <b>'+oc.name+'</b>, que estava escondid'+oa(oc)+' ali.',u);break}await moveForcado(t,x,z,null)}}
/* Inimigo Predileto (Tasha): ao acertar, marca o alvo (concentração, 1 minuto, usos = proficiência); o primeiro acerto em cada turno seu causa um dado a mais.
   O jogo só oferece marcar quando não há concentração em outra coisa, ou quando o marcado já caiu */
async function inimigoPredileto(u,alvo,arma,partes){if(!u.fi.predileto)return;var ef=alvo.ef.predileto;
 if(!(ef&&ef.fonte===u&&u.conc&&u.conc.efeito==='predileto')){
  if(!(u.rec.predileto>0)||u.ef.furiaB)return;
  if(u.conc){var ant=u.conc.efeito==='predileto'&&u.conc.alvos[0];if(!ant||(!ant.morto&&ant.hp>0))return}
  var aj=ajusteDe(u,'predileto');if(aj==='nunca')return;
  if(aj==='perguntar'&&!(await escolheOpcaoR('Inimigo Predileto','O golpe de '+u.name+' acertou '+alvo.name+'. Marcar como inimigo predileto? (+'+u.fi.predileto+' uma vez por turno, concentração · '+u.rec.predileto+' uso'+(u.rec.predileto>1?'s':'')+')',[{v:0,rot:'Não marcar'},{v:1,rot:'Marcar'}])))return;
  u.rec.predileto--;iniciaConc(u,'inimigo-predileto','predileto',[alvo]);alvo.ef.predileto={fonte:u,conc:1};flutua(alvo,'predileto','#ff9080');log('<b>'+u.name+'</b> marca '+alvo.name+' como Inimigo Predileto (usos: '+u.rec.predileto+').');painel(u);painel(alvo)}
 if(u===ativo&&u.predTurno!==u.turnoNum){u.predTurno=u.turnoNum;partes.push({nome:'Inimigo Predileto',e:u.fi.predileto,tipo:arma.tipo})}}
async function destruicaoDivina(u,alvo,arma,ehDist,crit){if(!u.fi.smite||ehDist||arma.magia||(arma.base||arma).id==='desarmado')return null;
 var cs=[];for(var c=1;c<=5;c++)if(u.slots[c]>0)cs.push(c);if(!cs.length)return null;var mau=MORTO_FIEND(alvo);
 function dados(c){return Math.min(5,1+c)+(mau?1:0)}
 var aj=ajusteDe(u,'destruicao');if(aj==='nunca')return null;
 var v=aj==='sempre'?cs[0]:await escolheOpcaoR('Destruição Divina','O golpe de '+u.name+(crit?' é <b>crítico</b> em ':' acertou ')+alvo.name+(crit?': os dados dobram':'')+'. Gastar um espaço de magia?',[{v:0,rot:'Sem destruir'}].concat(cs.map(function(c){return {v:c,rot:c+'º círculo · '+dados(c)*(crit?2:1)+'d8'}})));
 if(!v)return null;u.slots[v]--;if(u.fi.jura&&u.fi.jura.k==='gloria')u.podeInspirar=u.turnoNum;log('<b>'+u.name+'</b> usa a Destruição Divina ('+v+'º círculo).');fx('luz_hit',peito(alvo),{tinta:'#fff0a0'});painel(u);return {nome:'Destruição Divina',e:dados(v)+'d8',tipo:'radiante'}}
/* Cura pelas Mãos: "touch a creature and draw power from the pool"; "you can expend 5 hit points from your pool of healing to cure the target of one disease or neutralize one poison affecting it";
   "This feature has no effect on undead and constructs" */
var MALES_MAOS={envenenado:'Tirar o veneno',doente:'Curar a doença'};
function malesMaos(u,o){return u.rec.maos>=5?Object.keys(MALES_MAOS).filter(function(k){return !!o.ef[k]}):[]}
function alvosMaos(u){return U.filter(function(o){return o.team===u.team&&!o.morto&&!dentro(o)&&!tipoEh(o,'morto')&&!o.fi.constructo&&(o===u||R5.adjacente(u,o,altura(u),altura(o)))&&(o.hp<o.hpMax||malesMaos(u,o).length)})}
function curaMaos(u,t,n){n=Math.min(n,u.rec.maos,t.hpMax-t.hp);if(n<=0)return;u.rec.maos-=n;cura(t,n,u);fx('cura',pes(t));log('Cura pelas Mãos: <b>'+u.name+'</b> cura '+t.name+' ('+n+' PV; restam '+u.rec.maos+').');painel(u)}
async function usaMaos(u,t){var max=Math.min(u.rec.maos,t.hpMax-t.hp),ops=max>0?[{v:max,rot:max+' PV'}].concat([5,10,15,20].filter(function(n){return n<max}).map(function(n){return {v:n,rot:n+' PV'}})):[];
 malesMaos(u,t).forEach(function(k){ops.push({v:k,rot:MALES_MAOS[k]+' (5 PV)'})});if(!ops.length)return;
 var n=ops.length>1?await escolheOpcaoR('Cura pelas Mãos','O que fazer por '+t.name+'? (reserva: '+u.rec.maos+' PV)',ops):ops[0].v;
 u.acao=false;olhar(u,t);await gesto(u);if(MALES_MAOS[n]){u.rec.maos-=5;fx('cura',pes(t));tiraEf(t,n,'Cura pelas Mãos: <b>'+u.name+'</b> gasta 5 PV da reserva e '+t.name+' não está mais '+nomeEf(t,n)+' (restam '+u.rec.maos+').');painel(u)}else curaMaos(u,t,n)}
/* Sentido Divino: "Until the end of your next turn, you know the location of any celestial, fiend, or undead within 60 feet of you that is not behind total cover"; 1 + Carisma usos por descanso longo */
async function sentidoDivino(u){u.rec.sentido--;u.acao=false;await gesto(u);poeEf(u,'sentidoDiv',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true);fx('runas',pes(u),{tinta:'#fff3c0',loop:false});flutua(u,'sentido divino','#fff0a0');senteDivino(u,true)}
function senteDivino(u,tudo){sentirBM(u,tudo,{nome:'Sentido Divino',pes:60,f:function(o){return (tipoEh(o,'morto')||tipoEh(o,'corruptor')||tipoEh(o,'celestial'))&&linhaDeVisao(u,o)}})}
/* escolher até n criaturas (toque marca e desmarca) */
function escolheVariosR(cand,n,titulo,msg){if(reaTeste){var qv=window.__variosR&&window.__variosR.length?window.__variosR.shift():null;return Promise.resolve(qv?cand.filter(function(o){return qv.indexOf(o.name)>=0}).slice(0,n):cand.slice(0,n))}
 return new Promise(function(res){var sel=[];
 function fim(){pontoR=null;reageFim=null;limpaMarcas();reageEl.hidden=true;reageEl.innerHTML='';arranjo();res(sel)}
 function desenha(){limpaMarcas();cand.forEach(function(o){marca(o.x,o.z,sel.indexOf(o)>=0?'alvo':'aliado')});
  reageEl.innerHTML='<div class="tx"><div class="tt">'+titulo+'</div><div class="ms">'+msg+'</div><div class="pv">'+(sel.length?nomes(sel)+' ('+sel.length+' de até '+n+'); confirme.':'Toque em até '+n+(n>1?' marcados.':' marcado.'))+'</div></div><div class="bt"><button class="ci ok" data-r="sim"'+(sel.length?'':' disabled')+'>'+ic('ok')+'Confirmar</button></div>';
  reageEl.querySelector('[data-r=sim]').onclick=function(){if(sel.length)fim()};reageEl.hidden=false;arranjo()}
 pontoR={toca:function(k){var t=k.u;if(!t||cand.indexOf(t)<0)return;var j=sel.indexOf(t);if(j>=0)sel.splice(j,1);else if(sel.length<n)sel.push(t);desenha()}};reageFim=function(x){if(x!==false&&sel.length)fim()};desenha()})}
/* Destruição Inspiradora: "distribute temporary hit points to creatures of your choice within 30 feet of you, which can include you ... 2d8 + your level in this class, divided among the chosen creatures however you like"
   (aqui, em partes iguais entre os escolhidos) */
async function inspiraDestruicao(u){u.bonus=false;u.rec.canalizar--;u.podeInspirar=null;var cand=U.filter(function(o){return o.team===u.team&&!o.morto&&o.hp>0&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=30}).sort(function(a,b){return a.hp/a.hpMax-b.hp/b.hpMax});
 var rr=R5.rolar('2d8'),tot=rr.total+u.fi.jura.nivel,al=cand.length>1?await escolheVariosR(cand,cand.length,'Destruição Inspiradora',tot+' PV temporários, em partes iguais. Quem recebe?'):cand;
 log('<b>'+u.name+'</b> reparte '+tot+' PV temporários ('+rr.texto+' + '+u.fi.jura.nivel+', Destruição Inspiradora).');al.forEach(function(o,i){poePVT(o,Math.floor(tot/al.length)+(i<tot%al.length?1:0));fx('reforco',pes(o),{tinta:'#ffd08a'})})}
function alvos9(u,f){return inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&R5.distPes3(u,o,altura(u),altura(o))<=30&&(!f||f(o))})}
/* Presença Conquistadora ("each creature of your choice that you can see ... can repeat this saving throw at the end of each of its turns") e Aspecto Terrível ("if it can see the paladin"; a salvaguarda
   só se repete se a criatura "ends its turn more than 30 feet away from the paladin": longe) */
async function medoEmVolta(u,nome,lista,longe){var cd=u.fi.jura.cd;fx('expulsar',pes(u),{tinta:'#ffd08a'});log('<b>'+u.name+'</b> usa '+nome+' (CD '+cd+').');for(var i=0;i<lista.length;i++){var o=lista[i];if(o.morto)continue;if(!await salvaguarda(o,'sab',cd,o.name+': salvaguarda contra '+nome)){poeEf(o,'amedrontado',{fonte:u,salva:{atr:'sab',cd:cd,quando:'fim',nome:nome,longe:longe||0},dur:{n:10,u:u}});flutua(o,'amedrontad'+oa(o),'#ffd08a')}else flutua(o,'resistiu','#d8d4ee')}}
/* Abjurar Inimigo: "Wisdom saving throw, unless it is immune to being frightened. Fiends and undead have disadvantage ... On a failed save, the creature is frightened for 1 minute or until it takes any damage. While frightened,
   the creature's speed is 0 ... On a successful save, the creature's speed is halved for 1 minute or until the creature takes any damage" */
async function abjuraInimigo(u,t){var cd=u.fi.jura.cd;fx('expulsar',pes(u),{tinta:'#ffd08a'});log('<b>'+u.name+'</b> usa Abjurar Inimigo em '+t.name+' (CD '+cd+').');
 if(imuneCond(t,'amedrontado')){flutua(t,'imune','#c9c6e8');log(t.name+' é imune ao medo: Abjurar Inimigo não faz efeito.');return}
 var e={fonte:u,fimDano:1,nome:'Abjurar Inimigo',dur:{n:10,u:u}};
 if(!await salvaguarda(t,'sab',cd,t.name+': salvaguarda contra Abjurar Inimigo',MORTO_FIEND(t)?{neg:['morto-vivo ou corruptor']}:null)){poeEf(t,'amedrontado',Object.assign(e,{parado:1}));log(t.name+' não sai do lugar enquanto estiver com medo.')}
 else{poeEf(t,'abjurado',e,true);flutua(t,'lent'+oa(t),'#ffd08a');log(t.name+' passa, mas anda pela metade por 1 minuto, ou até sofrer dano.')}}
/* Expulsar (Clérigo, Paladino e o Domínio Arcano): quem falha fica expulso "for 1 minute or until it takes damage" (fimDano) e, no turno dele, foge (fugir). "that can see or hear you" nos mortos-vivos e corruptores,
   "that can hear you" nos outros (op.ouve); no Abjurar o Extraplanar as reações continuam (op.reage). Quem está escondido também é atingido. op.destroi: Destruir Mortos-Vivos */
function alvosExpulsar(u,f,ouve){return inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=30&&f(o)&&(!o.ef.surdo||(!ouve&&ve(o,u)))})}
async function expulsaTipos(u,nome,f,op){op=op||{};var cd=u.fi.jura?u.fi.jura.cd:u.fi.conjurador.cd;if(escondido(u))revela(u,'<b>'+u.name+'</b> ergue o símbolo sagrado e se revela.');await gesto(u);fx('expulsar',pes(u));await espera(450);
 var L=alvosExpulsar(u,f,op.ouve);log('<b>'+u.name+'</b> ergue o símbolo sagrado: '+nome+' (CD '+cd+')'+(L.length?'.':': ninguém a 9 m é afetado.'));
 for(var i=0;i<L.length;i++){var o=L[i];if(o.morto)continue;if(await salvaguarda(o,'sab',cd,o.name+': salvaguarda contra '+nome)){flutua(o,'resistiu','#d8d4ee');continue}fx('luz_hit',peito(o));
  if(op.destroi&&(o.fi.nd!=null?o.fi.nd:1)<=op.destroi){log('<b>'+o.name+'</b> é destruído (Destruir Mortos-Vivos, ND 1/2 ou menos).','ko');o.hp=0;morre(o)}
  else poeExpulso(u,o,op.reage)}}
function poeExpulso(u,o,reage){poeEf(o,'expulso',{fonte:u,fimDano:1,reage:reage?1:0,dur:{n:10,u:u}},true);flutua(o,'expulso','#fff3a0');log('<b>'+o.name+'</b> está expuls'+oa(o)+': foge de '+u.name+' por 1 minuto, ou até sofrer dano.')}
var MORTO_FIEND=function(o){return tipoEh(o,'morto')||tipoEh(o,'corruptor')},FADA_FIEND=function(o){return tipoEh(o,'fada')||tipoEh(o,'corruptor')},ESTRANHO=function(o){return ['aberracao','celestial','elemental','fada','corruptor'].some(function(k){return tipoEh(o,k)})};
function gigante(o){return tamN(o)>=B5.TAM.G}
function podeGigante(r,o){return gigante(o)&&o.team!==r.team&&!o.morto&&o.hp>0&&R5.adjacente(r,o,altura(r),altura(o))&&ve(r,o)&&!!ameaca(r,o,altura(o),o.alt)}
function prevGigante(r,o){var a=ameaca(r,o,altura(o),o.alt);return 'Ataque com '+a.nome+': '+chanceTxt(r,o,a)+'.'}
async function revidaGigante(r,o){log('<b>'+r.name+'</b> revida contra o gigante '+o.name+'.');await atacar(r,o,ameaca(r,o,altura(o),o.alt),{titulo:r.name+' · Matador de Gigantes',semManobra:1})}
/* etapa 12: Patrulheiro (presas como ação bônus e Destruidor de Hordas) */
function hordaAlvos(u){var h=u.hordaDe;if(!h)return [];return inimigos(u).filter(function(o){return o!==h.alvo&&R5.adjacente(o,h.alvo,altura(o),altura(h.alvo))&&alcanca(u,o,h.arma)})}
/* etapa 13: Clérigo (domínios e Canalizar Divindade) */
function tipoTrovao(o){return B5.dano(20,'trovejante',o.fi,o.ef).q>B5.dano(20,'elétrico',o.fi,o.ef).q&&!silencioEm(o.x,o.z)?'trovejante':'elétrico'}
function armaDestrutiva(u,tipo){var ok=!!(u.ef.destrutiva&&u.rec.canalizar>0&&(tipo==='elétrico'||tipo==='trovejante'));if(ok){R5.maxDados=true;R5.maxUsou=false}return ok}
function fimDestrutiva(u,ligou){if(!ligou)return;var usou=R5.maxUsou;R5.maxDados=false;R5.maxUsou=false;if(usou){delete u.ef.destrutiva;u.rec.canalizar--;log('<b>Fúria Destrutiva</b> de '+u.name+': dano no máximo.');painel(u)}}
/* escolha de uma criatura; com uma só, ou nos testes, sem perguntar */
function pegaAlvoR(cand,titulo,msg,cor){if(reaTeste){var q=window.__alvoR&&window.__alvoR.length?window.__alvoR.shift():null;return Promise.resolve(cand.filter(function(o){return o.name===q})[0]||cand[0])}return cand.length===1?Promise.resolve(cand[0]):escolheAlvoR(cand,titulo,msg,cor)}
/* Voz da Autoridade: "If you cast a spell with a spell slot of 1st level or higher and target an ally with the spell, that ally can use their reaction immediately after the spell to make one weapon attack
   against a creature of your choice that you can see. If the spell targets more than one ally, you choose the ally" */
function vozAlvos(u,a){return inimigos(a).filter(function(o){return o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&ve(u,o)&&a.fi.armas.some(function(w){return !w.magia&&alcanca(a,o,w)})})}
async function vozDaAutoridade(u,alvos){var L=alvos.filter(function(o,i,A){return o&&o.fi&&A.indexOf(o)===i&&o!==u&&o.team===u.team&&reacaoLivre(o)&&vozAlvos(u,o).length});if(!L.length)return;
 var v=await escolheOpcaoR('Voz da Autoridade',L.length>1?'Quem ataca agora, com a reação?':L[0].name+' pode atacar agora com a reação.',L.map(function(o,i){return {v:i,rot:L.length>1?o.name:'Atacar',ic:'espada'}}).concat([{v:'nao',rot:'Ninguém'}]));if(v==='nao')return;
 var a=L[v],t=await pegaAlvoR(vozAlvos(u,a),'Voz da Autoridade','Quem '+a.name+' ataca?','alvo');if(!t)return;var w=a.fi.armas.filter(function(x){return !x.magia&&alcanca(a,t,x)})[0];
 a.reacao=false;log('<b>'+a.name+'</b> ataca pela Voz da Autoridade.');await atacar(a,t,w,{titulo:a.name+' · Voz da Autoridade',semManobra:1})}
/* escuridão mágica a até tantos pés do ponto: Luz do Dia (até o 3º círculo) e Radiância da Aurora (qualquer uma) */
function dissipaTreva(x,z,pes,maxCirc,motivo){U.filter(function(d){return d.conc&&d.conc.treva&&d.conc.magia!=='fome-hadar'&&(!maxCirc||(d.conc.circ||2)<=maxCirc)&&NUVENS.some(function(n){return n.treva&&n.dono===d&&R5.dist(n.x,n.z,x,z)*R5.PE_CASA<=pes+n.raio})}).forEach(function(d){fimConc(d,motivo)});checaVisao()}
/* Preservar a Vida: "a number of hit points equal to five times your cleric level. Choose any creatures within 30 feet of you, and divide those hit points among them ... no more than half of its hit point maximum. You can't
   use this feature on an undead or a construct": na ordem escolhida, cada um até a metade */
function alvosPreservar(u){return U.filter(function(o){return o.team===u.team&&!o.morto&&!dentro(o)&&!tipoEh(o,'morto')&&!o.fi.constructo&&o.hp<Math.floor(o.hpMax/2)&&R5.distPes3(u,o,altura(u),altura(o))<=30}).sort(function(a,b){return a.hp/a.hpMax-b.hp/b.hpMax})}
async function preservaVida(u){var r=5*u.fi.dom.nv,c=alvosPreservar(u),L=c.length>1?await escolheVariosR(c,c.length,'Preservar a Vida','Quem recebe os '+r+' PV? Na ordem do toque, cada um até a metade dos PV.'):c;
 log('<b>'+u.name+'</b> preserva a vida: '+r+' PV para repartir.');L.forEach(function(o){var q=Math.min(r,Math.floor(o.hpMax/2)-o.hp);if(q>0){r-=q;cura(o,q,u);fx('cura',pes(o))}})}
async function radianciaAurora(u){dissipaTreva(u.x,u.z,30,0,'vê a escuridão mágica ser dissipada pela Radiância da Aurora');fx('luz_hit',peito(u),{tinta:'#fff0a0'});var rr=R5.rolar('2d10+'+u.fi.dom.nv),L=inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=30&&linhaDeVisao(u,o)});   /* "each hostile creature within 30 feet", também quem está escondido; não com cobertura total */
 log('<b>'+u.name+'</b> invoca a Radiância da Aurora: '+rr.texto+' = '+rr.total+' radiante.');for(var i=0;i<L.length;i++){var o=L[i];if(o.morto)continue;fx('luz_hit',peito(o),{tinta:'#fff0a0'});var ok=await salvaguarda(o,'con',u.fi.conjurador.cd,o.name+': Radiância da Aurora');await dano(o,ok?Math.floor(rr.total/2):rr.total,'radiante',u)}}
/* salvaguarda de Sabedoria em volta para enfeitiçar (Enfeitiçar Animais e Plantas, Exigência da Ordem) */
async function encantaVolta(u,nome,L,e,depois){log('<b>'+u.name+'</b> usa '+nome+' (CD '+u.fi.conjurador.cd+').');for(var i=0;i<L.length;i++){var o=L[i];if(await salvaguarda(o,'sab',u.fi.conjurador.cd,o.name+': salvaguarda contra '+nome)){flutua(o,'resistiu','#d8d4ee');continue}if(poeEf(o,'enfeiticado',Object.assign({fonte:u,fimDano:1,nome:nome},e(o))))if(depois)depois(o)}}
/* Invocar Duplicata: "an illusion ... lasts for 1 minute, or until you lose your concentration ... appears in an unoccupied space that you can see within 30 feet of you. As a bonus action on your turn, you can move the
   illusion up to 30 feet to a space you can see, but it must remain within 120 feet of you ... you can cast spells as though you were in the illusion's space ... when both you and your illusion are within 5 feet of a creature
   that can see the illusion, you have advantage on attack rolls". A cópia é o boneco do clérigo, pontilhado como toda ilusão que o time conhece */
function duplicataDe(u){return MAGICO.filter(function(a){return a.tipo==='duplicata'&&a.dono===u})[0]||null}
function criaDuplicata(a){var F=a.dono.F;a.vq=F.q.idle.DL.map(tex);a.vdur=F.dur.idle;a.nivel={value:.5};var mt=new T.SpriteMaterial({map:a.vq[0],alphaTest:.5});pontilha(mt,a.nivel);poeLuzMat(mt,true);mt.customProgramCacheKey=function(){return 'luzsp-ilusao'};
 var o=new T.Sprite(mt);o.center.set(.5,PES);o.scale.set(SW,SH,1);o.renderOrder=2;o.position.set(V.WX(a.x)+.5,H(a.x,a.z)*LV,V.WZ(a.z)+.5);scene.add(o);a.obj=o}
function saiDaDuplicata(u,mg,o){var q=origemMagia(u,mg,o,altura(o),o);return q&&q!==u?{x:q.x,z:q.z}:null}
function alcancaPonto(u,mg,x,z){return !!origemMagia(u,mg,{x:x,z:z},H(x,z),null)}
function casasDuplicata(u,de){var L=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(casaLivre(x,z)&&!occVisto(x,z,u.team)&&!(de&&de!==u&&x===de.x&&z===de.z)&&R5.dist(de.x,de.z,x,z)*R5.PE_CASA<=30&&distCasa(u,x,z)<=120&&veLugar(u,x,z))L.push(chave(x,z));return L}
function poeDuplicata(u,x,z){if(u.conc)fimConc(u,'troca de concentração');u.conc={magia:'invocar-duplicata',efeito:'duplicata',alvos:[u],rodadas:10,circ:0};u.ef.duplicata={fonte:u,conc:true};var a={tipo:'duplicata',x:x,z:z,dono:u};MAGICO.push(a);criaDuplicata(a);fx('arcano_hit',noChao(x,z),{tinta:'#c9b8ff'});checaVisao()}
/* de onde sai uma magia mirada num ponto ou criatura: do clérigo ou, se não alcança, da duplicata dele (null: não alcança de nenhum) */
function origemMagia(u,mg,p,hp,o){var alc=Math.max(5,mg.alcance||5),ok=function(q){return R5.distPes3(q,p,altura(q),hp)<=alc&&(!o||linhaDeVisao(q,o))};if(ok(u))return u;var a=duplicataDe(u);if(!a)return null;var d=Object.assign(Object.create(u),{x:a.x,z:a.z});return ok(d)&&(!o||o===u||ve(u,o))?d:null}
/* Bálsamo da Paz: "you can move up to your speed, without provoking opportunity attacks, and when you move within 5 feet of any other creature during this action, you can restore ... 2d6 + your Wisdom modifier
   (minimum of 1 hit point). A creature can receive this healing only once whenever you take this action" */
async function balsamoToca(u,custo){var e=u.ef.balsamoPaz;if(!e)return;e.resta-=custo;var L=U.filter(function(o){return o!==u&&o.team===u.team&&!o.morto&&!dentro(o)&&o.hp<o.hpMax&&e.foi.indexOf(o)<0&&R5.adjacente(u,o,altura(u),altura(o))});
 L.forEach(function(o){e.foi.push(o);var rr=R5.rolar('2d6'),q=Math.max(1,rr.total+R5.mod(u.fi.atr.sab));log('Bálsamo da Paz: <b>'+u.name+'</b> passa por '+o.name+' e cura '+q+' PV.');cura(o,q,u);fx('cura',pes(o))});
 if(e.resta<=0)tiraEf(u,'balsamoPaz')}
/* Santuário do Crepúsculo: "a sphere of twilight ... 30-foot radius ... moves with you, and it lasts for 1 minute or until you are incapacitated or die. Whenever a creature (including you) ends its turn in the sphere, you can
   grant that creature one of these benefits: temporary hit points equal to 1d6 plus your cleric level; You end one effect on it causing it to be charmed or frightened" */
function crepusculoToca(u){if(u.morto||dentro(u))return;var c=U.filter(function(o){return o.ef.crepusculo&&podeAgir(o)&&o.team===u.team&&R5.distPes3(o,u,altura(o),altura(u))<=30})[0];if(!c)return;
 var m=['amedrontado','enfeiticado'].filter(function(k){return u.ef[k]&&!(u.ef[k].fonte&&u.ef[k].fonte.team===u.team)})[0];
 if(m)tiraEf(u,m,'O Santuário do Crepúsculo de <b>'+c.name+'</b> livra <b>'+u.name+'</b>: não está mais '+nomeEf(u,m)+'.');else if(u.hp>0){var d=R5.d(6);if(d+c.fi.dom.nv>(u.pvt||0)){fx('reforco',pes(u),{tinta:TINTA.crepusculo});poePVT(u,d+c.fi.dom.nv,null,'Santuário do Crepúsculo')}}}
function clericoMenu(u,L,item,sec,acaoOk){var D=u.fi.dom,k=D.k,cn=u.rec.canalizar>0,pode=podeAgir(u),bon=u.bonus&&pode,semC=u.rec.canalizar==null?'Só do 2º nível em diante.':'Canalizar Divindade já foi usado (volta no descanso curto).',semA='A ação já foi usada neste turno.',semB='A ação bônus já foi usada neste turno.',cd=u.fi.conjurador.cd;
 function perto(pes,f){return U.filter(function(o){return !o.morto&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=pes&&(!f||f(o))})}
 function ini(pes,f){return perto(pes,function(o){return o.team!==u.team&&o.hp>0&&!ocultoDe(o,u.team)&&(!f||f(o))})}
 function ali(pes,f){return perto(pes,function(o){return o.team===u.team&&(!f||f(o))})}
 function paga(o){if(o.canal)u.rec.canalizar--;if(o.rec)u.rec[o.rec]--;if(o.b)u.bonus=false;else if(!o.livre)u.acao=false}
 /* o: {canal, rec (recurso), b (ação bônus), dica, ok, sem (por que não), ic} */
 function porque(o){return o.canal&&!cn?semC:o.rec&&!(u.rec[o.rec]>0)?'Sem usos: volta no descanso longo.':o.b?(bon?'':semB):acaoOk?'':semA}
 function si(nome,det,o,faz){var m=porque(o)||(o.ok===false?o.sem:'');L.push(item(nome,det,!m,function(){acao(async function(){paga(o);await gesto(u);await faz();painel(u);menu()})},m||o.dica,{sec:sec,custo:o.b?'b':'a',ic:o.ic||'sol'}))}
 function al(nome,det,o,alvos,faz){var m=porque(o)||(alvos.length?'':o.sem||'Nenhum alvo ao alcance.');L.push(item(nome,det,!m,function(){entraModo({tipo:'alvo',nome:nome,alvos:alvos,msg:o.msg||'Escolha o alvo.',prevDe:o.prev||function(){return det},faz:function(t){acao(async function(){paga(o);if(t!==u)olhar(u,t);if(!o.golpe)await gesto(u);await faz(t);painel(u);menu()})}})},m||o.dica,{sec:sec,custo:o.b?'b':'a',ic:o.ic||'sol'}))}
 if(k==='vida')si('Preservar a Vida','reparte '+5*D.nv+' PV',{canal:1,ic:'cura',ok:alvosPreservar(u).length>0,sem:'Ninguém abaixo da metade dos PV a 9 m.',dica:'Ação: reparte '+5*D.nv+' PV entre criaturas a 9 m, cada uma até a metade dos PV (não vale para mortos-vivos nem constructos).'},function(){return preservaVida(u)});
 if(k==='luz')si('Radiância da Aurora','2d10+'+D.nv+' radiante',{canal:1,dica:'Ação: cada inimigo a 9 m, sem cobertura total, faz Constituição (metade se passar), e a escuridão mágica a 9 m se dissipa.'},function(){return radianciaAurora(u)});
 if(k==='natureza'){var fr=ini(30,function(o){return fera(o)&&ve(o,u)});si('Enfeitiçar Animais e Plantas','feras e plantas a 9 m',{canal:1,ok:fr.length>0,sem:'Nenhuma fera nem planta que veja você a 9 m.',dica:'Ação: feras e plantas que veem você e falham em Sabedoria ficam enfeitiçadas e amigas do seu grupo por 1 minuto, ou até sofrerem dano.'},function(){return encantaVolta(u,'Enfeitiçar Animais e Plantas',fr,function(){return {amigos:1,dur:{n:10,u:u}}})})}
 if(k==='tempestade'){var ds=!!u.ef.destrutiva;L.push(item('Fúria Destrutiva',ds?'armada · toque para guardar':'dano máximo',ds||(cn&&pode),function(){if(ds)delete u.ef.destrutiva;else u.ef.destrutiva={};painel(u);menu()},ds?'O próximo dano elétrico ou trovejante sai no máximo e gasta o Canalizar Divindade.':cn?'Arma: o próximo dano elétrico ou trovejante de magia ou da Ira da Tempestade sai no máximo. Só gasta quando o dano é rolado.':semC,{sec:sec,custo:'',ic:'bonus'}))}
 if(k==='trapaca'){al('Bênção do Trapaceiro','toque · 1 hora',{dica:'Ação: um aliado tocado (não você) tem vantagem em Furtividade por 1 hora, ou até você abençoar outro.',ic:'reforco'},ali(5,function(o){return o!==u&&!o.ef.trapaceiro}),async function(t){U.forEach(function(o){if(o.ef.trapaceiro&&o.ef.trapaceiro.fonte===u)tiraEf(o,'trapaceiro')});poeEf(t,'trapaceiro',{fonte:u,dur:{n:600,u:u}},true);fx('reforco',pes(t),{tinta:'#c0a0ff'});flutua(t,'furtiv'+oa(t),'#c0a0ff');log('<b>'+u.name+'</b> abençoa '+t.name+': vantagem em Furtividade.')});
  var dp=duplicataDe(u),cD=casasDuplicata(u,dp||u);
  if(dp)L.push(item('Mover a Duplicata','até 9 m',bon&&cD.length>0,function(){entraModo({tipo:'casa',nome:'Mover a Duplicata',casas:cD,msg:'Para onde vai a cópia? (até 9 m, a até 36 m de você)',prevCasa:function(){return 'a cópia vai para lá'},faz:function(x,z){u.bonus=false;dp.x=x;dp.z=z;if(dp.obj)dp.obj.position.set(V.WX(x)+.5,H(x,z)*LV,V.WZ(z)+.5);fx('arcano_hit',noChao(x,z),{tinta:'#c9b8ff'});checaVisao();menu()}})},bon?'Ação bônus: atacar quem está ao lado de você e da cópia tem vantagem; magias miradas também saem dela.':semB,{sec:sec,custo:'b',ic:'olho'}));
  else L.push(item('Invocar Duplicata','cópia ilusória · 1 min',cn&&acaoOk&&cD.length>0,function(){entraModo({tipo:'casa',nome:'Invocar Duplicata',casas:cD,msg:'Onde a cópia aparece? (até 9 m)',prevCasa:function(){return 'a cópia surge ali'},faz:function(x,z){paga({canal:1});acao(async function(){await gesto(u);poeDuplicata(u,x,z);log('<b>'+u.name+'</b> cria uma cópia ilusória de si (concentração, 1 minuto).');painel(u);menu()})}})},!cn?semC:!acaoOk?semA:'Ação, com concentração: a cópia aparece numa casa livre a até 9 m. Atacar quem está ao lado de você e dela tem vantagem; magias miradas num alvo ou num ponto também podem sair dela.',{sec:sec,custo:'a',ic:'olho'}))}
 if(k==='guerra'){var wG=u.fi.armas.filter(function(a){return !a.magia&&a.id!=='desarmado'&&temArma(u,a)}),alG=ini(600,function(o){return wG.some(function(w){return ataqueAgora(u,o,w)})}),fez=atacouNaAcao(u);
  al('Sacerdote da Guerra',u.rec.sacerdote+' uso'+(u.rec.sacerdote===1?'':'s')+' · um ataque',{b:1,rec:'sacerdote',golpe:1,ic:'espada',dica:'Ação bônus, no turno em que usou a ação de Atacar: um ataque com arma.',sem:fez?'Nenhum inimigo ao alcance das armas.':'Só no turno em que usa a ação de Atacar.',msg:'Quem recebe o ataque?',prev:function(t){var w=wG.filter(function(x){return ataqueAgora(u,t,x)})[0];return chanceTxt(u,t,ataqueAgora(u,t,w))}},fez?alG:[],async function(t){var ws=wG.filter(function(w){return ataqueAgora(u,t,w)}),w=ws.length>1?await escolheOpcaoR('Sacerdote da Guerra','Com qual arma?',ws.map(function(x){return {v:x.id,rot:x.nome,ic:x.distancia?'arco':'espada'}})):ws[0].id,a=ws.filter(function(x){return x.id===w})[0]||ws[0];await atacar(u,t,ataqueAgora(u,t,a),{titulo:u.name+' · Sacerdote da Guerra'})})}
 if(k==='tumulo'){si('Olhos da Sepultura',u.rec.olhosSep+' uso'+(u.rec.olhosSep===1?'':'s'),{rec:'olhosSep',ic:'olho',dica:'Ação: até o fim do seu próximo turno, sabe onde está cada morto-vivo a até 18 m, mesmo escondido (não atrás de cobertura total).'},async function(){poeEf(u,'olhosSep',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true);fx('runas',pes(u),{tinta:'#b0f0c0',loop:false});senteMortos(u,true)});
  al('Caminho para a Sepultura','vulnerável ao próximo golpe',{canal:1,dica:'Ação: até o fim do seu próximo turno, o próximo ataque seu ou de um aliado que acertar o alvo causa o dobro (vulnerabilidade a todo o dano dele).'},ini(30,function(o){return ve(u,o)&&!o.ef.sepultura}),async function(t){poeEf(t,'sepultura',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true);fx('luz_hit',peito(t),{tinta:'#90ff90'});log('<b>'+u.name+'</b> marca '+t.name+' para a sepultura.')})}
 if(k==='ordem'){var oL=ini(30,function(o){return ve(o,u)||!o.ef.surdo});si('Exigência da Ordem','enfeitiça e desarma',{canal:1,ok:oL.length>0,sem:'Ninguém a 9 m.',dica:'Ação: quem vê ou ouve você a 9 m e falha em Sabedoria fica enfeitiçado até o fim do seu próximo turno, ou até sofrer dano, e larga o que segura.'},function(){return encantaVolta(u,'Exigência da Ordem',oL,function(){return {dur:{n:1,u:u,quando:'fim'}}},function(o){var q=largaNaMao(o);if(q.length)log(o.name+' larga '+q.join(' e ')+' no chão.')})})}
 if(k==='paz'){var pz=ali(30,function(o){return o.hp>0||o===u});si('Elo Encorajador','até '+D.pb+' criaturas · '+u.rec.elo+' uso'+(u.rec.elo===1?'':'s'),{rec:'elo',ok:pz.length>1,sem:'Ninguém a 9 m para ligar.',ic:'reforco',dica:'Ação: liga até '+D.pb+' criaturas a 9 m (você também vale) por 10 minutos. Uma vez por turno, com outra ligada a até 9 m, cada uma soma 1d4 num ataque, teste ou salvaguarda que ia falhar.'},async function(){var L2=pz.length>D.pb?await escolheVariosR(pz,D.pb,'Elo Encorajador','Quem entra no elo?'):pz;U.forEach(function(o){if(o.ef.elo&&o.ef.elo.fonte===u)tiraEf(o,'elo')});L2.forEach(function(o){poeEf(o,'elo',{fonte:u,dur:{n:100,u:u}},true);flutua(o,'elo','#a0e0ff');fx('reforco',pes(o),{tinta:'#a0e0ff'})});log('<b>'+u.name+'</b> liga '+nomes(L2)+' ao Elo Encorajador.')});
  si('Bálsamo da Paz','anda e cura 2d6'+R5.sinal(R5.mod(u.fi.atr.sab)),{canal:1,ic:'cura',dica:'Ação: anda até '+R5.m(casas(u)*5)+' a mais, sem provocar ataques de oportunidade, e cura 2d6'+R5.sinal(R5.mod(u.fi.atr.sab))+' em cada aliado ferido por quem passar a 1,5 m (uma vez cada).'},async function(){u.mov+=casas(u);poeEf(u,'balsamoPaz',{fonte:u,resta:casas(u),foi:[]},true);cacheCam={k:'',c:null};log('<b>'+u.name+'</b> usa o Bálsamo da Paz: '+R5.m(casas(u)*5)+' de deslocamento para passar pelos aliados.')})}
 if(k==='crepusculo'){var vz=ali(10,function(o){return o!==u&&ve(u,o)&&!o.ef.olhosNoite}),cs=0;for(var i=1;i<=5&&!cs;i++)if(u.slots[i]>0)cs=i;var temON=u.rec.olhosNoite>0;
  L.push(item('Olhos da Noite',temON?'reparte a visão · 1 hora':cs?'gasta um espaço de '+cs+'º círculo':'já usado',acaoOk&&vz.length>0&&(temON||!!cs),function(){acao(async function(){var L2=vz.length>D.sab?await escolheVariosR(vz,D.sab,'Olhos da Noite','Quem ganha visão no escuro de 90 m?'):vz;u.acao=false;if(temON)u.rec.olhosNoite--;else u.slots[cs]--;await gesto(u);L2.forEach(function(o){poeEf(o,'olhosNoite',{fonte:u,dur:{n:600,u:u}},true);fx('reforco',pes(o),{tinta:'#b090e0'})});log('<b>'+u.name+'</b> reparte a visão no escuro com '+nomes(L2)+'.');checaVisao();painel(u);menu()})},!acaoOk?semA:!vz.length?'Ninguém à vista a 3 m.':!temON&&!cs?'Já usado: volta no descanso longo, ou gasta um espaço de magia.':'Ação: até '+D.sab+' criaturas à vista a 3 m ganham visão no escuro de 90 m por 1 hora.',{sec:sec,custo:'a',ic:'olho'}));
  si('Santuário do Crepúsculo','9 m em volta · 1 min',{canal:1,ok:!u.ef.crepusculo,sem:'Já está ativo.',dica:'Ação: por 1 minuto, cada aliado que terminar o turno a até 9 m de você ganha 1d6+'+D.nv+' PV temporários ou deixa de estar enfeitiçado ou amedrontado. Acaba se você ficar incapacitado.'},async function(){poeEf(u,'crepusculo',{fonte:u,dur:{n:10,u:u}},true);fx('runas',pes(u),{tinta:TINTA.crepusculo,loop:false});log('<b>'+u.name+'</b> ergue o Santuário do Crepúsculo (9 m de raio, 1 minuto).')})}
 if(k==='arcano')al('Abjuração Arcana','uma criatura de outro plano',{canal:1,sem:'Nenhum celestial, elemental, fada nem corruptor a 9 m.',dica:'Ação: um celestial, elemental, fada ou corruptor a 9 m que falhar em Sabedoria foge por 1 minuto, ou até sofrer dano'+(D.nv>=5?'; de ND 1/2 ou menos, volta para o plano dele':'')+'.'},ini(30,function(o){return ESTRANHO(o)&&!tipoEh(o,'aberracao')&&(ve(o,u)||!o.ef.surdo)}),function(t){return abjuraArcana(u,t)});
 if(k==='conhecimento'){var pr=Object.keys(PER_ERAS).filter(function(q){return (u.fi.pericias||[]).indexOf(q)<0});si('Conhecimento das Eras',u.ef.eras?PER_ERAS[u.ef.eras.per]:'uma perícia · 10 min',{canal:1,ok:pr.length>0,ic:'livro',dica:'Ação: por 10 minutos, você tem proficiência (+'+u.fi.prof+') numa perícia à sua escolha.'},async function(){var q=await escolheOpcaoR('Conhecimento das Eras','Proficiência em qual perícia?',pr.map(function(x){return {v:x,rot:PER_ERAS[x]}}));poeEf(u,'eras',{per:q,fonte:u,dur:{n:100,u:u}},true);log('<b>'+u.name+'</b> busca o conhecimento das eras: proficiência em '+PER_ERAS[q]+'.')})}}
var PER_ERAS={atletismo:'Atletismo',acrobacia:'Acrobacia',furtividade:'Furtividade',percepcao:'Percepção',investigacao:'Investigação',medicina:'Medicina',arcanismo:'Arcanismo',intuicao:'Intuição'};   /* as perícias que o jogo rola */
function senteMortos(u,tudo){sentirBM(u,tudo,{nome:'Olhos da Sepultura',pes:60,f:function(o){return tipoEh(o,'morto')&&linhaDeVisao(u,o)}})}
/* Abjuração Arcana: "one celestial, elemental, fey, or fiend of your choice ... it is turned for 1 minute or until it takes any damage"; do 5º nível em diante, "the creature is banished for 1 minute (as in the banishment
   spell, no concentration required) if it isn't on its plane of origin" com ND 1/2 ou menos: passado o minuto, não volta */
async function abjuraArcana(u,t){var cd=u.fi.conjurador.cd;log('<b>'+u.name+'</b> usa a Abjuração Arcana em '+t.name+' (CD '+cd+').');if(await salvaguarda(t,'sab',cd,t.name+': salvaguarda contra a Abjuração Arcana')){flutua(t,'resistiu','#d8d4ee');return}fx('luz_hit',peito(t));
 if(u.fi.dom.nv>=5&&(t.fi.nd!=null?t.fi.nd:1)<=.5){poeEf(t,'banido',{fonte:u,deVez:1,dur:{n:10,u:u}},true);flutua(t,'banid'+oa(t),'#c9a0ff');log('<b>'+t.name+'</b> é banid'+oa(t)+' para o plano de onde veio.');return}
 poeExpulso(u,t,0)}
function fera(o){return /^(Fera|Planta)/.test(o.fi.classe||'')}
/* etapa 14: Feiticeiro (metamagia e Fonte de Magia) e Mago/Feiticeiro (subclasses) */
var CONJ=null;
var NOME_META={cuidadosa:'Magia Cuidadosa',distante:'Magia Distante',potencializada:'Magia Potencializada',estendida:'Magia Estendida',elevada:'Magia Elevada',acelerada:'Magia Acelerada',sutil:'Magia Sutil',gemea:'Magia Gêmea',buscadora:'Magia Buscadora',transmutada:'Magia Transmutada'};
var DET_META={transmutada:'troca o tipo do dano',cuidadosa:'aliados passam na salvaguarda',distante:'alcance em dobro',potencializada:'rola de novo dados baixos',estendida:'dura o dobro',elevada:'um alvo com desvantagem',acelerada:'conjura com a ação bônus',sutil:'sem palavras nem gestos',gemea:'segundo alvo'};
function custoMeta(mt,mg){return mt==='acelerada'||mt==='buscadora'?2:mt==='elevada'?3:mt==='gemea'?Math.max(1,mg.circ||1):1}
function carMeta(u){return Math.max(1,R5.mod(u.fi.atr.car))}
/* a metamagia desta magia: durante a conjuração, a que entrou nela (CONJ); antes, a que está armada */
function metaDe(u,id){return CONJ&&CONJ.u===u&&CONJ.id===id?CONJ.meta:u.ef.meta}
function temDano(mg){return !!(mg.dano||mg.acido||mg.explode||mg.caos)}
/* em que magia cada opção serve (Livro do Jogador, p. 102, e Caldeirão de Tasha, p. 66) */
var PEDE_SALV={'raio-nauseante':1,'faca-gelo':1,'nevoa-fetida':1,'fome-hadar':1,'espiritos-guardioes':1},   /* pedem salvaguarda sem ter mg.salv */
 ALC_SI={'passo-nebuloso':1,'toque-vampirico':1},   /* alcance pessoal */
 MIRA_OBJ={luz:1,'chama-continua':1,'arma-magica':1,'arma-elemental':1,'flechas-flamejantes':1,'esquentar-metal':1},   /* miram um objeto, não uma criatura */
 TIPOS_TRANSM=['ácido','frio','fogo','elétrico','veneno','trovejante'];
function transmutavel(mg){return !mg.caos&&!mg.tipos&&((!!mg.dano&&TIPOS_TRANSM.indexOf(mg.tipo)>=0)||(!!mg.acido)||!!(mg.explode&&TIPOS_TRANSM.indexOf(mg.explode.tipo)>=0))}
function transmuta(x,t){var y=Object.create(x);if(TIPOS_TRANSM.indexOf(x.tipo)>=0)y.tipo=t;if(x.explode&&TIPOS_TRANSM.indexOf(x.explode.tipo)>=0)y.explode=Object.assign({},x.explode,{tipo:t});return y}
/* "When you cast a spell that has a duration of 1 minute or longer [...] double its duration, to a maximum duration of 24 hours" (14400 rodadas) */
function dura1min(mg){return mg.rod>=10||!!(mg.condAlvo&&mg.condAlvo.rod>=10)||!!(mg.cond&&mg.cond.n>=10)}
function dobraDuracao(x){var y=Object.create(x),d=function(n){return Math.min(14400,n*2)};if(x.rod)y.rod=d(x.rod);if(x.condAlvo&&x.condAlvo.rod)y.condAlvo=Object.assign({},x.condAlvo,{rod:d(x.condAlvo.rod)});if(x.cond&&x.cond.n)y.cond=Object.assign({},x.cond,{n:d(x.cond.n)});return y}
/* Gêmea: "a spell that targets only one creature and doesn't have a range of self [...] incapable of targeting more than one creature at the spell's current level" */
function gemeavel(id,mg){return !mg.area&&!mg.raio&&!(mg.alvos>1)&&!mg.misseis&&!(mg.raios>1)&&!mg.explode&&!mg.caos&&!mg.lamina&&!ALC_SI[id]&&!MIRA_OBJ[id]&&(mg.alvo==='inimigo'||mg.alvo==='aliado'||(mg.alvo==='aliados'&&(mg.max||1)===1))}
function metaServe(u,mt,id,solta){var mg=mgNivel(u,id);
 if(mt==='cuidadosa'||mt==='elevada')return !!(mg.salv||PEDE_SALV[id]);
 if(mt==='distante')return mg.alcance>0&&!/^(si|direcao|aoRedor)$/.test(mg.alvo)&&!mg.lamina&&!ALC_SI[id];
 if(mt==='estendida')return dura1min(mg);
 if(mt==='acelerada')return !solta&&mg.tempo==='acao';
 if(mt==='transmutada')return !!u.metaTipo&&transmutavel(mg);
 if(mt==='gemea')return gemeavel(id,mg);
 return mt==='sutil'}
async function segundoAlvo(u,id,alvo){if(!alvo)return null;var so=alvosValidos(u,{tipo:'magia',id:id}).filter(function(o){return o!==alvo&&!(MG[id].alvo==='inimigo'&&o.hp<=0)});return so.length?await pegaAlvoR(so,NOME_META.gemea,'Quem é o segundo alvo de '+MG[id].nome+'?'):null}
/* Magia Cuidadosa: "choose a number of those creatures up to your Charisma modifier (minimum of one)". Esculpir Magias: "a number of them equal to 1 + the spell's level", que ele vê, e sem dano nenhum.
   As duas protegem outras criaturas, nunca quem conjura. Só pergunta quando a magia pega mais aliados do que dá para proteger */
async function poupadoPor(c,o){var u=c.u,esc=!!(u.fi.arc&&u.fi.arc.k==='evocacao'&&c.escola==='evo'),n=esc?1+c.circ:c.meta==='cuidadosa'?carMeta(u):0;if(!n||(esc&&!ve(u,o)))return false;
 if(!c.prot){var L=(c.pegos||[o]).filter(function(x){return x!==u&&x.team===u.team&&!x.morto&&(!esc||ve(u,x))});c.prot=L.length>n?await escolheVariosR(L,n,esc?'Esculpir Magias':NOME_META.cuidadosa,'Quem passa sozinho na salvaguarda? (até '+n+')'):L}
 if(c.prot.indexOf(o)<0){if(c.pegos||c.prot.length>=n)return false;c.prot.push(o)}
 flutua(o,'poupad'+oa(o),'#a0e0ff');if(esc){c.poupa[o.i]=1;log(o.name+' passa e não sofre dano (Esculpir Magias).')}else log(o.name+' passa automaticamente ('+NOME_META.cuidadosa+').');return true}
/* Magia Elevada: "give one target of the spell disadvantage on its first saving throw made against the spell". Nas áreas que só pedem salvaguarda depois, vale na primeira de um inimigo (u.conc.elev) */
var ZONA_SALV={teia:/ teia: /,'nevoa-fetida':/Névoa Fétida/,'fome-hadar':/Fome de Hadar/,'espiritos-guardioes':/Espíritos Guardiões/,'tempestade-granizo':/granizo: salvaguarda de Destreza/,'esfera-flamejante':/Esfera Flamejante/,'redemoinho-poeira':/Redemoinho de Poeira/,'lufada-vento':/Lufada de Vento/};
async function elevadaEm(c,o,titulo){
 if(c){if(!c.elev||o.team===c.u.team)return false;if(c.elev===true){var L=(c.pegos||[o]).filter(function(x){return x.team!==c.u.team&&!x.morto&&x.hp>0});c.elev=L.length>1?await pegaAlvoR(L,NOME_META.elevada,'Quem rola a salvaguarda com desvantagem?'):o}if(c.elev!==o)return false;c.elev=null;return true}
 var d=titulo&&U.filter(function(x){return x.team!==o.team&&x.conc&&x.conc.elev&&ZONA_SALV[x.conc.magia]&&ZONA_SALV[x.conc.magia].test(titulo)})[0];if(!d)return false;d.conc.elev=0;return true}
/* Olhos do Escuro (Magia das Sombras, 3º nível): Escuridão por 2 pontos */
function podeTreva(u){return !!(u.fi.feit&&u.fi.feit.k==='sombra'&&u.fi.feit.nv>=3&&u.rec.feiticaria>=2)}
/* Surto de Magia Selvagem: depois de uma magia de 1º círculo ou maior, uma vez por turno; o efeito da tabela (50 linhas) é o mestre que aplica */
function rolaSurto(u){log('<b>Surto de Magia Selvagem</b> de '+u.name+': '+R5.d(100)+' no d100. O mestre aplica o efeito da tabela (Livro do Jogador).','ko');flutua(u,'surto!','#e0a0ff')}
function surtoFeiticeiro(u){if(u.surtoEm===turnoId())return;var d=R5.d(20);if(d!==1)return;u.surtoEm=turnoId();rolaSurto(u)}
/* Proteção Arcana: "The ward has a hit point maximum equal to twice your wizard level + your Intelligence modifier [...] Whenever you cast an abjuration spell of 1st level or higher, the ward regains a number
   of hit points equal to twice the level of the spell. Once you create the ward, you can't create it again until you finish a long rest": a zero ela não some, só para de absorver */
function protecaoArcana(u,escola,circ){var a=u.fi.arc;if(!a||a.k!=='abjuracao'||escola!=='abj'||!(circ>0))return;var mx=u.fi.recursos.barreira,e=u.ef.barreira;
 if(!e)poeEf(u,'barreira',{fonte:u,n:mx},true);else if(e.n<mx)e.n=Math.min(mx,e.n+2*circ);else return;
 u.rec.barreira=u.ef.barreira.n;flutua(u,'proteção '+u.ef.barreira.n,'#a0c8ff');log('A Proteção Arcana de <b>'+u.name+'</b> '+(e?'recupera até ':'surge com ')+u.ef.barreira.n+' PV.');painel(u)}
/* Magia Tempestuosa: "use a bonus action on your turn to cause whirling gusts of elemental air to briefly surround you, immediately before or after you cast a spell of 1st level or higher. Doing so allows you to
   fly up to 10 feet without provoking opportunity attacks" */
async function voaVento(u){var cs=casasTele(u,10);if(!cs.length)return;var k=await escolheCasaR(cs,'Magia Tempestuosa','Voar para onde? (até 3 m, sem provocar ataques)'),p=k.split(',').map(Number);u.bonus=false;
 log('<b>'+u.name+'</b> é levad'+oa(u)+' pelo vento: voa até 3 m sem provocar ataques (ação bônus).');await surgeEm(u,p[0],p[1],'nevoa','#cfe8ff');u.movMagia=-1;painel(u)}
/* Favorecido pelos Deuses: "If you fail a saving throw or miss with an attack roll, you can roll 2d4 and add it to the total" (1 vez por descanso curto ou longo) */
async function usaFavor(u,em){if(await escolheOpcaoR('Favorecido pelos Deuses',u.name+' falharia n'+em+'. Somar 2d4? (uma vez por descanso curto)',[{v:'sim',rot:'Somar 2d4'},{v:'nao',rot:'Guardar'}])!=='sim')return 0;
 u.rec.favor--;var d=d4Solto().total+d4Solto().total;log('<b>'+u.name+'</b> é favorecid'+oa(u)+' pelos deuses: +'+d+'.');flutua(u,'+'+d,'#fff3a0');painel(u);return d}
/* Magia Buscadora: "If you make an attack roll for a spell and miss, you can spend 2 sorcery points to reroll the d20, and you must use the new roll", junto com outra metamagia ou não */
async function usaBuscadora(u,arma){if(!arma.magia||(u.fi.meta||[]).indexOf('buscadora')<0||!(u.rec.feiticaria>=2))return 0;
 if(await escolheOpcaoR(NOME_META.buscadora,'O ataque de '+u.name+' ('+arma.nome+') erra. Gastar 2 pontos de feitiçaria e rolar o d20 de novo? ('+u.rec.feiticaria+' pontos)',[{v:'sim',rot:'Rolar de novo'},{v:'nao',rot:'Guardar'}])!=='sim')return 0;
 u.rec.feiticaria-=2;var d=R5.d20(0).v;log('<b>'+u.name+'</b> usa '+NOME_META.buscadora+' (2 pontos): rola de novo, '+d+'.');painel(u);return d}
function tiposDoCirculo(u,c){var T=[],p=function(t){if(t&&T.indexOf(t)<0)T.push(t)};((u.fi.arc&&u.fi.arc.livro)||u.fi.magias).forEach(function(id){var m=MG[id];if(!m||m.circ!==c||!temDano(m))return;p(m.tipo);(m.tipos||[]).forEach(p);if(m.explode)p(m.explode.tipo)});return T}
function arcanoMenu(u,L,item,sec,acaoOk){var pode=podeAgir(u),f=u.fi.feit,a=u.fi.arc;
 if(a&&a.k==='escribas'){var TT=[];[1,2,3].forEach(function(c){var t=tiposDoCirculo(u,c);if(t.length>1)t.forEach(function(x){if(TT.indexOf(x)<0)TT.push(x)})});
  if(TT.length)L.push(item('Grimório Desperto',u.ef.tipoTroca?'dano: '+u.ef.tipoTroca.t:'dano normal',pode,async function(){var v=await escolheOpcaoR('Grimório Desperto','Que tipo de dano usar? Vale para magias de um círculo em que você tenha outra com esse tipo.',[{v:'normal',rot:'Normal'}].concat(TT.map(function(t){return {v:t,rot:t}})));if(v==='normal')delete u.ef.tipoTroca;else u.ef.tipoTroca={t:v};painel(u);menu()},'Troca o tipo de dano das próximas magias (pelas magias do grimório).',{sec:sec,ic:'magia'}))}
 if(u.rec.feiticaria!=null){var pt=u.rec.feiticaria;
  (u.fi.meta||[]).forEach(function(m){if(m==='buscadora'){L.push(item(NOME_META[m],'2 de '+pt+' pts, quando um ataque mágico erra',false,null,'O jogo pergunta na hora em que um ataque mágico errar.',{sec:sec,ic:'bonus'}));return}
   /* a Potencializada soma com outra opção ("even if you have already used a different Metamagic option"); das outras, uma por magia */
   var k=m==='potencializada'?'metaP':'meta',on=k==='metaP'?!!u.ef.metaP:u.ef.meta===m,c=custoMeta(m,{circ:1});
   L.push(item(NOME_META[m],on?'armada'+(m==='transmutada'?' ('+u.metaTipo+')':''):DET_META[m]+(m==='gemea'?' · custa o círculo ('+pt+' pts)':' · '+c+' de '+pt+' pts'),pode&&(on||pt>=c),async function(){if(on)delete u.ef[k];else{if(m==='transmutada')u.metaTipo=await escolheOpcaoR(NOME_META[m],'O dano da próxima magia vira de que tipo?',TIPOS_TRANSM.map(function(t){return {v:t,rot:cap(t),ic:ORBE_IC[t]||'magia'}}));u.ef[k]=k==='metaP'?{fonte:u}:m}painel(u);menu()},on?'Toque para desarmar.':m==='potencializada'?'1 ponto, só se algum dado de dano sair baixo: rola de novo até '+carMeta(u)+'.':'Entra na próxima magia em que servir.',{sec:sec,ic:'bonus'}))});
  /* Fonte de Magia (os 2 pontos do talento Adepto de Metamagia só pagam metamagia) */
  if(f)[1,2,3].forEach(function(c){var custo=[0,2,3,5][c];if(!(u.slotsMax&&u.slotsMax[c]))return;
   L.push(item('Criar espaço de '+c+'º',custo+' pontos · '+pt+' pts',u.bonus&&pode&&pt>=custo,function(){u.bonus=false;u.rec.feiticaria-=custo;u.slots[c]++;log('<b>'+u.name+'</b> cria um espaço de '+c+'º círculo.');painel(u);menu()},'Ação bônus.',{sec:sec,ic:'sol'}));
   if(u.slots[c]>0)L.push(item('Queimar espaço de '+c+'º','+'+c+' pontos',u.bonus&&pode&&pt<f.nv,function(){u.bonus=false;u.slots[c]--;u.rec.feiticaria=Math.min(f.nv,u.rec.feiticaria+c);painel(u);menu()},'Ação bônus.',{sec:sec,ic:'sol'}))})}
 if(f&&f.k==='selvagem'){L.push(item('Marés do Caos',u.ef.mares?'armada':'vantagem na próxima jogada',pode&&u.rec.mares>0&&!u.ef.mares,function(){u.rec.mares=0;poeEf(u,'mares',{fonte:u},true);painel(u);menu()},'Vantagem no próximo ataque, teste ou salvaguarda.',{sec:sec,ic:'bonus'}));
  /* "the DM can have you roll on the Wild Magic Surge table immediately after you cast a sorcerer spell of 1st level or higher. You then regain the use of this feature" */
  if(!(u.rec.mares>0)&&u.magiaNoTurno===turnoId())L.push(item('Surto pedido pelo mestre','rola a tabela · devolve as Marés do Caos',true,function(){u.rec.mares=1;u.magiaNoTurno=null;rolaSurto(u);painel(u);menu()},'O mestre pode pedir um surto depois de uma magia de 1º círculo ou maior; as Marés do Caos voltam.',{sec:sec,ic:'magia'}))}
 if(f&&f.k==='tempestade'){var jaV=u.magiaNoTurno===turnoId()&&u.mov===u.movMagia,antV=acaoOk&&!u.magiaBonus&&(u.fi.magias||[]).some(function(id){return MG[id].circ>0&&MG[id].tempo==='acao'&&circulosPossiveis(u,id).length>0});
  L.push(item('Magia Tempestuosa','voa 3 m sem provocar ataques',u.bonus&&pode&&deslocPes(u)>0&&(jaV||antV)&&casasTele(u,10).length>0,function(){acao(async function(){await voaVento(u);menu()})},jaV?'Ação bônus, logo depois da magia.':antV?'Ação bônus, logo antes de conjurar uma magia de 1º círculo ou maior.':'Ação bônus, logo antes ou logo depois de conjurar uma magia de 1º círculo ou maior.',{sec:sec,custo:'b',ic:'corre'}))}
 if(!a)return;
 if(a.k==='lamina'){var arC=u.fi.vestes&&u.fi.vestes.arm,naoC=arC&&(arC.ct==='media'||arC.ct==='pesada')?'Não dá com armadura média ou pesada.':u.fi.escudo?'Não dá com escudo.':'';
  if(u.ef.cancao)L.push(item('Encerrar a Canção da Lâmina','',true,function(){tiraEf(u,'cancao','<b>'+u.name+'</b> encerra a Canção da Lâmina.');menu()},'Sem gastar nada.',{sec:sec,ic:'x'}));
  else L.push(item('Canção da Lâmina','+'+a.int+' na CA e na concentração, +3 m · '+u.rec.cancao+'×',u.bonus&&pode&&u.rec.cancao>0&&!naoC,function(){u.bonus=false;u.rec.cancao--;log('<b>'+u.name+'</b> começa a Canção da Lâmina.');poeEf(u,'cancao',{fonte:u,dur:{n:10,u:u}},true);menu()},naoC||'Ação bônus, por 1 minuto. Acaba se atacar com as duas mãos ou ficar incapacitado.',{sec:sec,custo:'b',ic:'sol'}))}
 if(a.k==='encantamento'){var preso=olhadoPor(u),al=inimigos(u).filter(function(o){return o.hp>0&&o!==preso&&ve(u,o)&&!(o.ef.cego&&o.ef.surdo)&&(u.olhados||[]).indexOf(o.i)<0&&R5.adjacente(u,o,altura(u),altura(o))});
  if(preso)L.push(item('Manter o Olhar Hipnótico',preso.name,acaoOk,function(){gastaAcao(u);prendeOlhar(u,preso);log('<b>'+u.name+'</b> mantém o Olhar Hipnótico em '+preso.name+'.');painel(u);menu()},'Ação: '+preso.name+' continua presa ao olhar até o fim do seu próximo turno.',{sec:sec,custo:'a',ic:'olho'}));
  L.push(item('Olhar Hipnótico','enfeitiça a 1,5 m',acaoOk&&al.length>0,function(){entraModo({tipo:'alvo',nome:'Olhar Hipnótico',alvos:al,msg:'Quem?',prevDe:function(){return 'Sabedoria, CD '+u.fi.conjurador.cd},faz:function(t){gastaAcao(u);acao(async function(){olhar(u,t);u.olhados=(u.olhados||[]).concat([t.i]);
    if(await salvaguarda(t,'sab',u.fi.conjurador.cd,t.name+': Olhar Hipnótico')){flutua(t,'resistiu','#d8d4ee')}else if(prendeOlhar(u,t)){flutua(t,'hipnotizad'+oa(t),'#ffd0f0');log('<b>'+t.name+'</b> fica preso ao olhar de '+u.name+': enfeitiçad'+oa(t)+', incapacitad'+oa(t)+' e sem andar até o fim do próximo turno de '+u.name+' (acaba com dano, ou se os dois se afastarem).')}painel(u);menu()})}})},'Ação: Sabedoria ou fica enfeitiçada, incapacitada e sem andar. Uma vez por criatura até o descanso longo.',{sec:sec,custo:'a',ic:'olho'}))}
 if(a.k==='adivinhacao'&&u.presagios&&u.presagios.length){var jaP=u.presagioEm===turnoId(),todos=U.filter(function(o){return !o.morto&&o.hp>0&&!ocultoDe(o,u.team)&&(o===u||ve(u,o))&&o.ef.presagio==null});
  u.presagios.forEach(function(n,i){L.push(item('Prodígio: usar '+n,'na próxima jogada de alguém',pode&&!jaP&&todos.length>0,function(){entraModo({tipo:'alvo',nome:'Prodígio '+n,alvos:todos,msg:'De quem é a próxima jogada?',prevDe:function(){return 'troca o d20 por '+n},faz:function(t){u.presagios.splice(i,1);u.rec.prodigio=u.presagios.length;u.presagioEm=turnoId();t.ef.presagio=n;log('<b>'+u.name+'</b> prevê a sorte de '+t.name+': '+n+'.');painel(u);menu()}})},jaP?'Só um por turno.':'O próximo ataque, teste ou salvaguarda dela usa esse número.',{sec:sec,ic:'sol'}))})}}
/* Prodígio: "When you finish a long rest, roll two d20s and record the numbers rolled. [...] When you finish a long rest, you lose any unused foretelling rolls" */
function rolaProdigio(u){if(!u.fi.arc||u.fi.arc.k!=='adivinhacao')return;u.presagios=[R5.d(20),R5.d(20)];u.rec.prodigio=2;log('<b>'+u.name+'</b> tem os números do Prodígio: '+u.presagios.join(' e ')+'.')}
/* Olhar Hipnótico: "charmed by you until the end of your next turn. The charmed creature's speed drops to 0, and the creature is incapacitated and visibly dazed [...] the effect ends if you move more than 5 feet away
   from the creature, if the creature can neither see nor hear you, or if the creature takes damage" */
function olhadoPor(u){return U.filter(function(o){var e=o.ef.enfeiticado;return !o.morto&&e&&e.olhar&&e.fonte===u})[0]||null}
function prendeOlhar(u,t){var e=function(){return {fonte:u,olhar:1,dur:{n:1,u:u,quando:'fim'}}};if(!poeEf(t,'enfeiticado',e(),true))return false;poeEf(t,'incapacitado',e(),true);return true}
function fimOlhar(o,msg){if(o.ef.enfeiticado&&o.ef.enfeiticado.olhar)tiraEf(o,'enfeiticado',msg);if(o.ef.incapacitado&&o.ef.incapacitado.olhar)tiraEf(o,'incapacitado');if(!o.morto)flutua(o,'desperta','#ffe08a')}
function confereOlhares(){U.forEach(function(o){var e=o.ef.enfeiticado,f=e&&e.olhar&&e.fonte;if(f&&(f.morto||(o.ef.cego&&o.ef.surdo)||!R5.adjacente(f,o,altura(f),altura(o))))fimOlhar(o,'<b>'+o.name+'</b> se livra do Olhar Hipnótico de '+f.name+'.')})}
/* etapa 15: Bruxo e Bardo */
function temInv(u,k){return !!(u.fi&&u.fi.brux&&u.fi.brux.inv.indexOf(k)>=0)}
/* Inspiração de Bardo: "Once within the next 10 minutes, the creature can roll the die and add the number rolled to one ability check, attack roll, or saving throw it makes".
   Nota de Potencial (Criação): no teste, rola duas vezes e fica com a melhor; na salvaguarda, PV temporários (o número + Carisma do bardo); no ataque, o alvo e os inimigos a 1,5 m dele fazem Constituição ou sofrem
   o número em dano trovejante. ctx: {alvo} no ataque, {salva}, {teste} */
async function usaInspiracao(u,em,ctx){var i=u.ef.inspirado;if(!i)return 0;ctx=ctx||{};var v=await escolheOpcaoR('Inspiração de Bardo',u.name+' tem 1d'+i.d+' de Inspiração. Somar n'+em+'?',[{v:'sim',rot:'Somar'},{v:'nao',rot:'Guardar'}]);
 if(v!=='sim')return 0;delete u.ef.inspirado;var nota=i.k==='criacao',d=R5.d(i.d);
 if(nota&&ctx.teste){var d2=R5.d(i.d);log('Nota de Potencial: '+d+' e '+d2+'; vale o maior.');d=Math.max(d,d2)}
 log('<b>'+u.name+'</b> soma a Inspiração de Bardo: +'+d+'.');
 if(nota&&ctx.salva)poePVT(u,Math.max(1,d+i.fonte.fi.bard.car),null,'Nota de Potencial');
 if(nota&&ctx.alvo)await notaTroveja(u,ctx.alvo,d,i.fonte);
 return d}
async function notaTroveja(u,alvo,d,bardo){var L=[alvo].concat(U.filter(function(o){return o!==alvo&&o.team!==u.team&&!o.morto&&o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&R5.adjacente(alvo,o,altura(alvo),altura(o))}));fx('estrondo',noChao(alvo.x,alvo.z));log('A Nota de Potencial estoura em volta de '+alvo.name+'.');
 for(var i=0;i<L.length;i++)if(!L[i].morto&&!await salvaguarda(L[i],'con',bardo.fi.conjurador.cd,L[i].name+': Nota de Potencial'))await dano(L[i],d,'trovejante',bardo)}
/* Maldição do Hexblade: "a bonus to damage rolls against the cursed target [...] equals your proficiency bonus" (arma ou magia); 19 ou 20 é crítico; 1 minuto; "ends early if the target dies, you die, or you are
   incapacitated"; "If the cursed target dies, you regain hit points equal to your warlock level + your Charisma modifier" */
function maisHex(o,u){var h=o.ef.hexblade;return h&&h.fonte===u&&u.fi&&u.fi.brux?u.fi.brux.pb:0}
function fimHex(u){U.forEach(function(o){if(o.ef.hexblade&&o.ef.hexblade.fonte===u)tiraEf(o,'hexblade','A Maldição do Hexblade em <b>'+o.name+'</b> acaba.')})}
function curaHex(o){var h=o.ef.hexblade,f=h&&h.fonte;if(o.morto||!f)return;delete o.ef.hexblade;if(!f.morto&&f.hp>0){log('O alvo da maldição de <b>'+f.name+'</b> morre.');cura(f,Math.max(1,f.fi.brux.nv+R5.mod(f.fi.atr.car)),f)}}
/* invocações da Rajada Mística que acerta. Repulsiva: "you can push the creature up to 10 feet away". Garra de Hadar: "Once on each of your turns [...] you can move that creature in a straight line 10 feet closer to you".
   Lança da Letargia: "Once on each of your turns [...] reduce that creature's speed by 10 feet until the end of your next turn" */
async function rajadaInvocada(u,alvo){
 if(temInv(u,'lanca-letargia')&&u===ativo&&u.letargiaEm!==u.turnoNum){u.letargiaEm=u.turnoNum;alvo.ef.lento={fonte:u,ate:{u:u,quando:'fim',turno:u.turnoNum}};flutua(alvo,'lent'+oa(alvo),'#c8b0ff');log('Lança da Letargia: '+alvo.name+' anda 3 m a menos até o fim do próximo turno de '+u.name+'.')}
 var aE=temInv(u,'explosao-repulsiva')?ajusteDe(u,'repulsiva'):'nunca',aP=temInv(u,'garra-hadar')&&u===ativo&&u.garraEm!==u.turnoNum&&!R5.adjacente(u,alvo,altura(u),altura(alvo))?ajusteDe(u,'garraHadar'):'nunca',ops=[];
 if(aE!=='nunca')ops.push({v:'empurra',rot:'Empurrar 3 m'});if(aP!=='nunca')ops.push({v:'puxa',rot:'Puxar 3 m'});if(!ops.length)return;
 var v=ops.length===1&&(aE==='sempre'||aP==='sempre')?ops[0].v:await escolheOpcaoR('Rajada Mística','A rajada acerta '+alvo.name+'. Mover o alvo?',ops.concat([{v:'nao',rot:'Deixar onde está'}]));
 if(v==='empurra')await empurraCasas(u,alvo,2,'A Explosão Repulsiva');
 if(v==='puxa'){u.garraEm=u.turnoNum;await puxaPara(alvo,u,2,'A Garra de Hadar')}}
/* Presença Feérica: "each creature in a 10-foot cube originating from you to make a Wisdom saving throw [...] The creatures that fail their saving throws are all charmed or frightened by you (your choice) until the end of
   your next turn" */
var PODERES={presenca:async function(u,id,ponto){if(!ponto||!(u.rec.presenca>0))return;u.rec.presenca--;olhar(u,{x:ponto[0],z:ponto[1]});await gesto(u);
 var cel=celulas(u,MG[id],ponto),L=U.filter(function(o){return o!==u&&!o.morto&&o.hp>0&&!dentro(o)&&cel.some(function(q){return q[0]===o.x&&q[1]===o.z})}),k=await escolheOpcaoR('Presença Feérica','Quem falhar em Sabedoria fica como, até o fim do seu próximo turno?',[{v:'amedrontado',rot:'Amedrontado'},{v:'enfeiticado',rot:'Enfeitiçado'}]);
 log('<b>'+u.name+'</b> mostra a Presença Feérica: '+(nomes(L)||'ninguém na área')+'.');cel.forEach(function(q){fx('runas',noChao(q[0],q[1]),{tinta:'#d0a0ff',loop:false})});
 for(var i=0;i<L.length;i++){if(await salvaguarda(L[i],'sab',u.fi.conjurador.cd,L[i].name+': Presença Feérica'))flutua(L[i],'resistiu','#d8d4ee');else poeEf(L[i],k,{fonte:u,dur:{n:1,u:u,quando:'fim'}})}
 painel(u);menu()}};
/* Tentáculo das Profundezas: "As a bonus action, you create a 10-foot-long tentacle at a point you can see within 60 feet of you. The tentacle lasts for 1 minute or until you use this feature to create another tentacle.
   When you create the tentacle, you can make a melee spell attack against one creature within 10 feet of it. On a hit, the target takes 1d8 cold damage, and its speed is reduced by 10 feet until the start of your next turn.
   As a bonus action on your turn, you can move the tentacle up to 30 feet and repeat the attack": só criar gasta o uso */
function tentaculoDe(u){return MAGICO.filter(function(a){return a.tipo==='tentaculo'&&a.dono===u})[0]||null}
function pertoTentaculo(u,x,z){return inimigos(u).filter(function(o){return !o.morto&&o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&R5.distPes3({x:x,z:z},o,H(x,z),altura(o))<=10})}
async function golpeTentaculo(u,a){var c=pertoTentaculo(u,a.x,a.z);if(!c.length){log('O tentáculo de '+u.name+' não tem inimigo a até 3 m.');return}var t=await pegaAlvoR(c,'Tentáculo das Profundezas','Quem ele ataca?');if(!t)return;
 var r=await atacar(u,t,{nome:'Tentáculo',dano:u.fi.brux.nv>=10?'2d8':'1d8',tipo:'frio',magia:1,atk:u.fi.conjurador.ataque,impacto:'gelo_hit'},{origem:{x:a.x,z:a.z}});if(r&&r.acerto&&!t.morto){t.ef.lento={fonte:u,ate:{u:u,quando:'inicio'}};flutua(t,'lent'+oa(t),'#bfe8ff');log(t.name+' anda 3 m a menos até o próximo turno de '+u.name+'.')}}
function modoTentaculo(u,novo){var a=tentaculoDe(u),cs=casasAte(novo?u.x:a.x,novo?u.z:a.z,novo?60:30,novo?u:null);
 entraModo({tipo:'casa',nome:'Tentáculo das Profundezas',casas:cs,msg:novo?'Onde o tentáculo surge (até 18 m)? Ele ataca quem estiver a até 3 m dele.':'Para onde ele vai (até 9 m; toque na casa dele para ficar)? Ele ataca quem estiver a até 3 m.',prevCasa:function(x,z){var n=pertoTentaculo(u,x,z);return n.length?'alcança '+nomes(n):'ninguém a 3 m'},
  faz:function(x,z){u.bonus=false;if(novo){u.rec.tentaculo--;tiraMagico(u,'tentaculo');a={tipo:'tentaculo',x:x,z:z,dono:u,fim:rodada+10,ks:[{}]};MAGICO.push(a);log('<b>'+u.name+'</b> chama um tentáculo espectral (1 minuto).')}else{a.x=x;a.z=z}fx('gelo_hit',noChao(x,z));checaVisao();acao(async function(){await golpeTentaculo(u,a);painel(u);menu()})}})}
/* acertos do Bruxo e do Bardo; devolve o que falta fazer depois do dano (o empurrão do Floreio Móvel) */
async function golpeBruxoBardo(u,alvo,arma,partes,opt){var b=u.fi.brux,bd=u.fi.bard,hx=maisHex(alvo,u),ins=u.ef.inspirado;
 if(hx)partes.push({nome:'Maldição do Hexblade',e:'+'+hx,tipo:arma.tipo});
 /* Ira do Gênio: "Once during each of your turns when you hit with an attack roll [...] bludgeoning (dao), thunder (djinni), fire (efreeti), or cold (marid)" */
 if(b&&b.k==='genio'&&u===ativo&&u.genioEm!==u.turnoNum){u.genioEm=u.turnoNum;partes.push({nome:'Ira do Gênio',e:'+'+b.pb,tipo:b.genio})}
 if(arma.magia)return null;
 /* Inspiração em Combate (Bravura): "can roll that die and add the number rolled to a weapon damage roll it just made" */
 if(ins&&ins.k==='bravura'&&await escolheOpcaoR('Inspiração em Combate',u.name+' acertou '+alvo.name+'. Somar 1d'+ins.d+' de Inspiração ao dano?',[{v:'nao',rot:'Guardar'},{v:'sim',rot:'Somar ao dano'}])==='sim'){delete u.ef.inspirado;partes.push({nome:'Inspiração em Combate',e:'+'+R5.d(ins.d),tipo:arma.tipo})}
 /* Golpe Místico: "Once per turn when you hit a creature with your pact weapon, you can expend a warlock spell slot to deal an extra 1d8 force damage to the target, plus another 1d8 per level of the spell slot, and you can
    knock the target prone if it is Huge or smaller" */
 if(b&&temInv(u,'golpe-mistico')&&b.pacto==='lamina'&&u.misticoEm!==turnoId()){var e=0;for(var c=1;c<=5;c++)if(u.slots[c]>0){e=c;break}
  var cai=tamN(alvo)<=B5.TAM.E&&!alvo.ef.caido,vm=e?await escolheOpcaoR('Golpe Místico','Gastar um espaço de '+e+'º para mais '+(1+e)+'d8 de energia'+(cai?', e derrubar se quiser':'')+'?',[{v:'nao',rot:'Guardar'},{v:'sim',rot:'+'+(1+e)+'d8'}].concat(cai?[{v:'derruba',rot:'+'+(1+e)+'d8 e derrubar'}]:[])):'nao';
  if(vm!=='nao'){u.misticoEm=turnoId();u.slots[e]--;partes.push({nome:'Golpe Místico',e:(1+e)+'d8',tipo:'energia'});if(vm==='derruba')poeEf(alvo,'caido',{fonte:u},true)}}
 if(bd&&bd.k==='sussurros'&&u===ativo&&u.rec.inspiracao>0&&u.laminaPs!==u.turnoNum){if(await escolheOpcaoR('Lâminas Psíquicas','Gastar uma Inspiração para mais dano psíquico?',[{v:'sim',rot:'+'+(bd.nv>=5?3:2)+'d6'},{v:'nao',rot:'Guardar'}])==='sim'){u.rec.inspiracao--;u.laminaPs=u.turnoNum;partes.push({nome:'Lâminas Psíquicas',e:(bd.nv>=5?3:2)+'d6',tipo:'psíquico'})}}
 /* Floreio com Lâmina: "if a weapon attack that you make as part of this action hits a creature, you can use one of the following Blade Flourish options [...] only one Blade Flourish option per turn" */
 if(bd&&bd.k==='espadas'&&u===ativo&&opt&&opt.daAcao&&u.rec.inspiracao>0&&u.floreio!==u.turnoNum){
  var jt=inimigos(u).filter(function(o){return o!==alvo&&!o.morto&&o.hp>0&&!dentro(o)&&ve(u,o)&&R5.adjacente(u,o,altura(u),altura(o))}),v=await escolheOpcaoR('Floreio com Lâmina','Gastar uma Inspiração (1d'+bd.die+' a mais no dano) num floreio?',[{v:'def',rot:'Defensivo: o dado na CA'},{v:'corte',rot:'Cortante: fere outro a 1,5 m'},{v:'movel',rot:'Móvel: empurra'},{v:'nao',rot:'Guardar'}]);
  if(v!=='nao'){u.rec.inspiracao--;u.floreio=u.turnoNum;var d=R5.d(bd.die);partes.push({nome:'Floreio',e:'+'+d,tipo:arma.tipo});painel(u);
   if(v==='def'){poeEf(u,'trocaCA',{n:d,fonte:u,ate:{u:u,quando:'inicio'}},true);flutua(u,'+'+d+' CA','#9fe0ff');log('Floreio Defensivo: +'+d+' na CA de '+u.name+' até o próximo turno.')}
   if(v==='corte')return async function(){var o=jt.length?await pegaAlvoR(jt,'Floreio Cortante','Quem mais a lâmina corta?'):null;if(o&&!o.morto){log('Floreio Cortante: '+o.name+' sofre '+d+'.');await dano(o,d,arma.tipo,u)}else log('Floreio Cortante: ninguém mais a 1,5 m.')};
   if(v==='movel')return async function(){if(alvo.morto)return;await empurraCasas(u,alvo,Math.floor((5+d)/R5.PE_CASA),'O Floreio Móvel');if(!alvo.morto&&!u.morto)await passoReacao(u,casas(u),'Floreio Móvel',null,null,function(x,z){return R5.adjacente({x:x,z:z},alvo,H(x,z),altura(alvo))})}}}
 return null}
function bruxoBardoMenu(u,L,item,sec,acaoOk){var b=u.fi.brux,bd=u.fi.bard,pode=podeAgir(u),bon=u.bonus&&pode;
 function ali(pes,f){return U.filter(function(o){return o.team===u.team&&!o.morto&&o.hp>0&&R5.distPes3(u,o,altura(u),altura(o))<=pes&&(!f||f(o))})}
 function ini(pes){return inimigos(u).filter(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&ve(u,o)&&R5.distPes3(u,o,altura(u),altura(o))<=pes})}
 function ali2(pes){return U.filter(function(o){return o.team===u.team&&!o.morto&&!dentro(o)&&o.hp<o.hpMax&&(o===u||ve(u,o))&&R5.distPes3(u,o,altura(u),altura(o))<=pes})}   /* feridos, também os caídos */
 function al(nome,det,ok,alvos,custo,dica,faz){var ca=custo==='b'?bon:acaoOk;L.push(item(nome,det,ok&&ca&&alvos.length>0,function(){entraModo({tipo:'alvo',nome:nome,alvos:alvos,msg:'Escolha o alvo.',prevDe:function(){return det},faz:function(t){if(custo==='b')u.bonus=false;else gastaAcao(u);acao(async function(){olhar(u,t);await faz(t);painel(u);menu()})}})},alvos.length?dica:'Nenhum alvo ao alcance.',{sec:sec,custo:custo,ic:'sol'}))}
 function si(nome,det,ok,custo,dica,faz){var ca=custo==='b'?bon:acaoOk;L.push(item(nome,det,ok&&ca,function(){if(custo==='b')u.bonus=false;else gastaAcao(u);acao(async function(){await gesto(u);await faz();painel(u);menu()})},dica,{sec:sec,custo:custo,ic:'sol'}))}
 if(bd){al('Inspiração de Bardo','1d'+bd.die+' · '+u.rec.inspiracao+'×',u.rec.inspiracao>0,ali(60,function(o){return o!==u&&!o.ef.inspirado&&!o.ef.surdo}),'b','Ação bônus: por 10 minutos, o aliado guarda um dado para somar a um ataque, teste ou salvaguarda.',async function(t){u.rec.inspiracao--;poeEf(t,'inspirado',{d:bd.die,k:bd.k,fonte:u,dur:{n:100,u:u}},true);flutua(t,'inspirad'+oa(t),'#ffe08a');log('<b>'+u.name+'</b> inspira '+t.name+' (1d'+bd.die+').')});
  /* Manto da Inspiração: "choose a number of creatures you can see and that can see you within 60 feet of you, up to a number equal to your Charisma modifier (minimum of one). Each of them gains 5 temporary hit points [8 no 5º
     nível]. When a creature gains these temporary hit points, it can immediately use its reaction to move up to its speed, without provoking opportunity attacks" */
  if(bd.k==='glamour'){var mt=ali(60,function(o){return o!==u&&ve(u,o)&&ve(o,u)}).concat([u]);si('Manto da Inspiração',(bd.nv>=5?8:5)+' PV temporários e um passo · até '+bd.car,u.rec.inspiracao>0,'b','Ação bônus e uma Inspiração: até '+bd.car+' criaturas que você vê a 18 m ganham PV temporários e podem andar com a reação, sem provocar ataques.',async function(){var L=mt.length>bd.car?await escolheVariosR(mt,bd.car,'Manto da Inspiração','Quem recebe? (até '+bd.car+')'):mt;if(!L.length){u.bonus=true;return}u.rec.inspiracao--;log('<b>'+u.name+'</b> lança o Manto da Inspiração.');
    L.forEach(function(o){fx('reforco',pes(o),{tinta:'#ffc0f0'});poePVT(o,bd.nv>=5?8:5,null,'Manto da Inspiração')});for(var i=0;i<L.length;i++)if(consciente(L[i])&&podeAgir(L[i]))await passoReacao(L[i],casas(L[i]),'Manto da Inspiração','desengajou',{fonte:u})})}
  /* Palavras Perturbadoras: "The creature must subtract the number rolled from the next saving throw it makes before the start of your next turn" */
  if(bd.k==='eloquencia')al('Palavras Perturbadoras','−1d'+bd.die+' na próxima salvaguarda',u.rec.inspiracao>0,ini(60),'b','Ação bônus e uma Inspiração: o inimigo tira o dado da próxima salvaguarda, até o começo do seu próximo turno.',async function(t){u.rec.inspiracao--;var pn=R5.d(bd.die);poeEf(t,'perturbado',{n:pn,fonte:u,ate:{u:u,quando:'inicio'}},true);flutua(t,'−'+pn,'#c0a0ff');log('<b>'+u.name+'</b> perturba '+t.name+': −'+pn+' na próxima salvaguarda.')})}
 if(!b)return;
 if(b.k==='arquifada')L.push(item('Presença Feérica','cubo de 3 m',acaoOk&&u.rec.presenca>0,function(){entraModo({tipo:'magia',id:'presenca-feerica'})},u.rec.presenca>0?'Ação: quem estiver no cubo de 3 m e falhar em Sabedoria fica amedrontado ou enfeitiçado (você escolhe) até o fim do seu próximo turno.':'Já foi usada (volta no descanso curto).',{sec:sec,custo:'a',ic:'sol'}));
 /* Luz Curativa: "you can heal one creature you can see within 60 feet of you, spending dice from the pool. The maximum number of dice you can spend at once equals your Charisma modifier" */
 if(b.k==='celestial'){var n=Math.min(u.rec.luzCura,b.car);al('Luz Curativa',u.rec.luzCura+'d6 na reserva',u.rec.luzCura>0,ali2(60),'b','Ação bônus: cura com até '+b.car+' dados da reserva.',async function(t){var q=n>1?+await escolheOpcaoR('Luz Curativa','Quantos dados gastar em '+t.name+' ('+t.hp+'/'+t.hpMax+')?',Array.from({length:n},function(_,i){return {v:String(n-i),rot:(n-i)+'d6'}})):1;u.rec.luzCura-=q;var rL=R5.rolar(q+'d6'),qL=curaMax(t,rL,rL.total);fx('cura',pes(t));log('Luz Curativa: '+t.name+' recupera '+qL+' PV ('+q+'d6).');cura(t,qL,u)})}
 if(b.k==='lamina')al('Maldição do Hexblade','+'+b.pb+' no dano, crítico com 19',u.rec.maldicaoHex>0,ini(30),'b','Ação bônus, 1 minuto: +'+b.pb+' em todo dano no alvo, crítico com 19 ou 20, e '+(b.nv+b.car)+' PV quando ele morrer.',async function(t){fimHex(u);u.rec.maldicaoHex--;poeEf(t,'hexblade',{fonte:u,dur:{n:10,u:u}},true);flutua(t,'amaldiçoad'+oa(t),'#c0a0ff');log('<b>'+u.name+'</b> amaldiçoa '+t.name+' (1 minuto).')});
 if(b.k==='insondavel'){var tn=tentaculoDe(u);if(tn)L.push(item('Mover o tentáculo e atacar','até 9 m · 1d8 de frio',bon,function(){modoTentaculo(u,false)},'Ação bônus, sem gastar uso: ele anda até 9 m e ataca uma criatura a até 3 m dele.',{sec:sec,custo:'b',ic:'gelo'}));
  L.push(item('Tentáculo das Profundezas','1d8 de frio · '+u.rec.tentaculo+'×',bon&&u.rec.tentaculo>0,function(){modoTentaculo(u,true)},'Ação bônus: um tentáculo surge a até 18 m por 1 minuto e ataca quem estiver a até 3 m dele; quem ele acerta anda 3 m a menos.',{sec:sec,custo:'b',ic:'gelo'}))}}
/* etapa 16: Druida (Forma Selvagem e círculos) e Artífice */
/* que feras: ND 1/4 sem natação nem voo no 2º nível, 1/2 sem voo no 4º, 1 no 8º; no Círculo da Lua, ND 1 já no 2º (e nível ÷ 3 a partir do 6º), com os mesmos limites de voo e natação. Da mais forte para a mais fraca */
function formasDe(u){var d=u.fi.druida,mx=d.k==='lua'?Math.max(1,Math.floor(d.nv/3)):d.nv>=8?1:d.nv>=4?.5:.25,C=R5.CRIATURAS;
 return Object.keys(C).filter(function(k){var c=C[k];return /^Fera/.test(c.classe||'')&&!c.faltam&&!/_diseased$/.test(k)&&c.nd<=mx&&(d.nv>=4||!c.nado)&&(d.nv>=8||!c.voo)}).sort(function(a,b){return C[b].nd-C[a].nd||C[b].pv-C[a].pv||(C[a].nome<C[b].nome?-1:1)})}
var ND_TXT={0:'ND 0',.125:'ND 1/8',.25:'ND 1/4',.5:'ND 1/2'};
function paginaFormas(u,lua){var L=formasDe(u).map(function(k){var c=R5.CRIATURAS[k],a=(c.armas||[])[0];return item(c.nome,c.pv+' PV · CA '+c.ca+(a?' · '+a.dano:''),true,function(){if(lua)u.bonus=false;else gastaAcao(u);u.rec.selvagem--;acao(async function(){assumeForma(u,k);painel(u);menu()})},'Deslocamento '+R5.m(c.desloc)+(c.nado?', natação '+R5.m(c.nado):'')+(c.voo?', voo '+R5.m(c.voo):'')+'. '+(c.armas||[]).map(function(w){return w.nome+' '+R5.sinal(w.ataque)+' ('+w.dano+')'}).join(', ')+'.',{sec:ND_TXT[c.nd]||'ND '+c.nd,custo:lua?'b':'a',ic:'espada'})});
 L.push(item('◂ Voltar','',true,volta,'',{pe:true,ic:'voltar'}));return {titulo:'Forma Selvagem',L:L,ajuda:''}}
function assumeForma(u,k){if(u.ef.simbiose)tiraEf(u,'simbiose','O Corpo Simbiótico de <b>'+u.name+'</b> se recolhe.');if(u.ef.estrelas)tiraEf(u,'estrelas');entraForma(u,k);fx('reforco',pes(u),{tinta:'#a0e090'});log('<b>'+u.name+'</b> assume a forma de '+R5.CRIATURAS[k].nome+'.')}
/* traços de raça que dependem do corpo de antes não passam para a fera; os outros, sim: "You retain the benefit of any features from your class, race, or other source and can use them if the new form is physically capable" */
var TRACO_CORPO={'Mordida':1,'Garras':1,'Garras de Gato':1,'Voo':1,'Defesa da Carapaça':1,'Escalada de Aranha':1,'Mordida Vampírica':1,'Mandíbulas Famintas':1,'Treinamento Marcial':1};
function trocaAparencia(u){vesteSprite(u);defAlt(u,medeAlt(u.F));u.mat.map=u.tx.idle.DL[0];u.mat.needsUpdate=true;u.busto=retrato(u,24,2);u.rosto=retrato(u,18,1);u.por=u.busto;tocar(u,'idle');cacheCam={k:'',c:null};visV++}
function entraForma(u,k){var an=casas(u),b=R5.CRIATURAS[k],fi=JSON.parse(JSON.stringify(b)),o=u.fi;
 ['int','sab','car'].forEach(function(a){fi.atr[a]=o.atr[a];fi.salvBonus[a]=o.salvBonus[a]});
 fi.time=o.time;fi.id=o.id;fi.nome=o.nome;fi.classe=o.classe+' · '+b.nome;fi.recursos=o.recursos;fi.druida=o.druida;fi.magias=[];fi.nivel=o.nivel;fi.prof=o.prof;fi.conjurador=o.conjurador;fi.talentos=o.talentos;
 fi.tracosR=(o.tracosR||[]).filter(function(t){return !TRACO_CORPO[t]});['resist','imune','imuneCond'].forEach(function(q){if(o[q])fi[q]=(fi[q]||[]).concat(o[q]).filter(function(x,i,a){return a.indexOf(x)===i})});
 /* "You also retain all of your skill and saving throw proficiencies, in addition to gaining those of the creature. If the creature has the same proficiency as you and the bonus in its stat block is higher than yours, use the creature's" */
 fi.per=Object.assign({},b.per);Object.keys(ATR_PER).forEach(function(p){var g=grauPer(o,p,ATR_PER[p]);if(g>=1)fi.per[p]=Math.max(bonusPer(b,p,ATR_PER[p]),R5.mod(fi.atr[ATR_PER[p]])+g*o.prof)});
 (o.salv||[]).forEach(function(a){fi.salvBonus[a]=Math.max(fi.salvBonus[a]||0,R5.mod(fi.atr[a])+o.prof)});fi.pp=Math.max(b.pp||10,10+(fi.per.percepcao!=null?fi.per.percepcao:R5.mod(fi.atr.sab)));
 u.forma={fi:o,hp:u.hp,hpMax:u.hpMax,F:u.F};u.fi=fi;u.hp=u.hpMax=fi.pv;if(!FOLHAS[k])FOLHAS[k]=folhaMarcador(fi);u.F=FOLHAS[k];trocaAparencia(u);mudaMov(u,an)}
function voltaForma(u){var f=u.forma,an;if(!f)return;var h0=u.hp;if(h0<=0)u.hp=1;an=casas(u);u.hp=h0;u.forma=null;u.fi=f.fi;u.hp=f.hp;u.hpMax=f.hpMax;u.F=f.F;trocaAparencia(u);mudaMov(u,an)}
function druidaMenu(u,L,item,sec,acaoOk){var d=u.fi.druida,a=u.fi.artif,pode=podeAgir(u),bon=u.bonus&&pode;
 function ali(pes,f){return U.filter(function(o){return o.team===u.team&&!o.morto&&o.hp>0&&R5.distPes3(u,o,altura(u),altura(o))<=pes&&(!f||f(o))})}
 function ini(pes){return inimigos(u).filter(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&ve(u,o)&&R5.distPes3(u,o,altura(u),altura(o))<=pes})}
 function al(nome,det,ok,alvos,custo,dica,faz){var ca=custo==='b'?bon:acaoOk;L.push(item(nome,det,ok&&ca&&alvos.length>0,function(){entraModo({tipo:'alvo',nome:nome,alvos:alvos,msg:'Escolha o alvo.',prevDe:function(){return det},faz:function(t){if(custo==='b')u.bonus=false;else gastaAcao(u);acao(async function(){olhar(u,t);await faz(t);painel(u);menu()})}})},alvos.length?dica:'Nenhum alvo ao alcance.',{sec:sec,custo:custo,ic:'sol'}))}
 function si(nome,det,ok,custo,dica,faz){var ca=custo==='b'?bon:acaoOk;L.push(item(nome,det,ok&&ca,function(){if(custo==='b')u.bonus=false;else gastaAcao(u);acao(async function(){await faz();painel(u);menu()})},dica,{sec:sec,custo:custo,ic:'sol'}))}
 if(d){var lua=d.k==='lua',naoE=d.k!=='estrelas'||!u.ef.estrelas;
  if(u.forma){si('Voltar à forma normal','ação bônus',true,'b','Volta com os PV que tinha.',async function(){voltaForma(u);log('<b>'+u.name+'</b> volta à forma normal.')});
   if(lua)[1,2,3].forEach(function(c){if(u.slots[c]>0&&u.hp<u.hpMax)si('Curar na forma ('+c+'º)',c+'d8',true,'b','Ação bônus: gasta um espaço.',async function(){u.slots[c]--;var q=R5.rolar(c+'d8').total;cura(u,q,u)})})}
  else L.push(item('Forma Selvagem',formasDe(u).length+' feras · '+u.rec.selvagem+'×',u.rec.selvagem>0&&(lua?bon:acaoOk),function(){pilha.push(paginaFormas(u,lua));desenhaMenu()},(lua?'Ação bônus':'Ação')+': escolha a fera (até ND '+(lua?'1':d.nv>=4?'1/2':'1/4')+(d.nv<4?', sem voo nem natação':d.nv<8?', sem voo':'')+'). Os PV são os dela; a zero, você volta à sua forma.',{sec:sec,custo:lua?'b':'a',ic:'espada'}));
  /* Bálsamo: "choose one creature you can see within 120 feet of you and spend a number of those dice equal to half your druid level or less [...] The target also gains 1 temporary hit point per die spent" */
  if(d.k==='sonhos'){var n=Math.min(u.rec.balsamo,Math.max(1,Math.floor(d.nv/2))),fB=U.filter(function(o){return o.team===u.team&&!o.morto&&!dentro(o)&&o.hp<o.hpMax&&(o===u||ve(u,o))&&R5.distPes3(u,o,altura(u),altura(o))<=120});al('Bálsamo da Corte de Verão',u.rec.balsamo+'d6 na reserva',u.rec.balsamo>0,fB,'b','Ação bônus: até '+Math.max(1,Math.floor(d.nv/2))+' dados da reserva; cura e dá 1 PV temporário por dado.',async function(t){var q=n>1?+await escolheOpcaoR('Bálsamo da Corte de Verão','Quantos dados gastar em '+t.name+' ('+t.hp+'/'+t.hpMax+')?',Array.from({length:n},function(_,i){return {v:String(n-i),rot:(n-i)+'d6'}})):1;u.rec.balsamo-=q;var rB=R5.rolar(q+'d6');fx('cura',pes(t));cura(t,curaMax(t,rB,rB.total),u);poePVT(t,q,null,'Bálsamo')})}
  if(d.k==='pastor'){var te=espTotemDe(u);if(te)L.push(item('Mover o espírito','até 18 m',bon,function(){modoTotem(u,null)},'Ação bônus: o '+TOTEM_E[te.k].n+' vai até 18 m, para um ponto que você vê.',{sec:sec,custo:'b',ic:'sol'}));
   Object.keys(TOTEM_E).forEach(function(k){L.push(item(TOTEM_E[k].rot,TOTEM_E[k].det(u),bon&&u.rec.totem>0,function(){modoTotem(u,k)},'Ação bônus, 1 minuto: o espírito surge a até 18 m, com uma aura de 9 m. '+TOTEM_E[k].t(u),{sec:sec,custo:'b',ic:'sol'}))})}
  /* Corpo Simbiótico: "These benefits last for 10 minutes, until you lose all these temporary hit points, or until you use your Wild Shape again" */
  if(d.k==='esporos'&&!u.ef.simbiose&&!u.forma)si('Corpo Simbiótico',4*d.nv+' PV temporários e +1d6 nos golpes',u.rec.selvagem>0,'a','Ação: gasta uma Forma Selvagem. Enquanto durarem esses PV temporários (até 10 minutos), +1d6 necrótico nos golpes corpo a corpo e o Halo de Esporos rola dois dados.',async function(){u.rec.selvagem--;u.pvt=0;poePVT(u,4*d.nv,null,'Corpo Simbiótico');poeEf(u,'simbiose',{fonte:u,dur:{n:100,u:u}},true);fx('reforco',pes(u),{tinta:'#90e070'})});
  /* Forma Estrelada: 10 minutos, "ends early if you dismiss it (no action required), are incapacitated, die, or use this feature again"; o Arqueiro já atira ao assumir a forma */
  if(d.k==='estrelas'&&!u.forma){if(u.ef.estrelas){L.push(item('Encerrar a Forma Estrelada','',true,function(){tiraEf(u,'estrelas','<b>'+u.name+'</b> apaga as estrelas do corpo.');menu()},'Sem gastar nada.',{sec:sec,ic:'x'}));
    if(u.ef.estrelas.f==='arqueiro')al('Flecha Estelar','1d8+'+d.sab+' radiante',true,ini(60),'b','Ação bônus: ataque mágico à distância (18 m).',function(t){return flechaEstelar(u,t)})}
   [['arqueiro','Forma Estrelada: Arqueiro','flecha de 1d8+'+d.sab+' agora e com a ação bônus'],['calice','Forma Estrelada: Cálice','1d8+'+d.sab+' de cura a mais nas magias que curam'],['dragao','Forma Estrelada: Dragão','9 ou menos vira 10 na concentração, Int e Sab']].forEach(function(f){if(!u.ef.estrelas||u.ef.estrelas.f!==f[0])si(f[1],f[2],u.rec.selvagem>0,'b','Ação bônus: gasta uma Forma Selvagem, dura 10 minutos e ilumina 3 m (mais 3 m de penumbra).',async function(){u.rec.selvagem--;poeEf(u,'estrelas',{f:f[0],fonte:u,dur:{n:100,u:u}},true);fx('luz_hit',peito(u),{tinta:'#b0c8ff'});flutua(u,'constelação','#b0c8ff');log('<b>'+u.name+'</b> assume a '+f[1]+'.');checaVisao();
    if(f[0]==='arqueiro'){var aE=ini(60);if(aE.length){var tE=await pegaAlvoR(aE,'Flecha Estelar','Em quem atirar?');if(tE)await flechaEstelar(u,tE)}}})})}}
 if(a){
  var cEs=0;for(var iE=1;iE<=5&&!cEs;iE++)if(u.slots[iE]>0)cEs=iE;
  /* Elixir Experimental: "You can create additional experimental elixirs by expending a spell slot of 1st level or higher for each one [...] you use your action [...] and you choose the elixir's effect" */
  if(a.k==='alquimista')L.push(item('Criar elixir',cEs?'gasta um espaço de '+cEs+'º':'sem espaços',acaoOk&&!!cEs,function(){acao(async function(){var k=await escolheOpcaoR('Criar elixir','Qual efeito?',ELIXIR_L.map(function(q){return {v:q,rot:ELIXIR[q].n+': '+ELIXIR[q].det(a.int)}}));gastaAcao(u);u.slots[cEs]--;(u.elixires=u.elixires||[]).push({k:k,int:a.int});log('<b>'+u.name+'</b> prepara um elixir de '+ELIXIR[k].n+'.');painel(u);menu()})},cEs?'Ação e um espaço de magia: você escolhe o efeito.':'Sem espaços de magia.',{sec:sec,custo:'a',ic:'pocao'}));
  /* Campo Defensivo (Guardião): "gain temporary hit points equal to your level in this class, replacing any temporary hit points you already have" */
  if(a.k==='armeiro'&&a.modelo==='guardiao')si('Campo Defensivo',a.nv+' PV temporários · '+u.rec.manopla+'×',u.rec.manopla>0&&a.nv>(u.pvt||0),'b','Ação bônus: os PV temporários tomam o lugar dos que você tiver.',async function(){u.rec.manopla--;u.pvt=0;poePVT(u,a.nv,null,'Campo Defensivo');fx('reforco',pes(u),{tinta:'#a0c8ff'})});
  if(a.k==='artilheiro'){var cn=canhaoDe(u);
   if(!cn){var livreC=u.rec.canhao>0,vz=[];for(var vx=-1;vx<=1;vx++)for(var vk=-1;vk<=1;vk++)if((vx||vk)&&casaLivre(u.x+vx,u.z+vk)&&!occVisto(u.x+vx,u.z+vk,u.team))vz.push(chave(u.x+vx,u.z+vk));
    L.push(item('Criar Canhão Elemental',livreC?'uma vez por descanso longo':cEs?'gasta um espaço de '+cEs+'º':'já usado',acaoOk&&vz.length>0&&(livreC||!!cEs),function(){acao(async function(){await criaCanhao(u,vz,livreC?0:cEs);painel(u);menu()})},vz.length?'Ação: um canhão a 1,5 m de você, por 1 hora: lança-chamas, balista de força ou protetor.':'Nenhuma casa livre ao seu lado.',{sec:sec,custo:'a',ic:'espada'}))}
   else{var longeC=R5.distPes3(u,{x:cn.x,z:cn.z},altura(u),H(cn.x,cn.z))>60;L.push(item('Ativar o '+CANHAO_E[cn.k].rot.toLowerCase(),CANHAO_E[cn.k].det(a),bon&&!longeC,function(){modoCanhao(u,cn)},longeC?'O canhão está a mais de 18 m.':'Ação bônus: ele anda até 4,5 m (se você quiser) e '+CANHAO_E[cn.k].t(a),{sec:sec,custo:'b',ic:cn.k==='chamas'?'fogo':cn.k==='protetor'?'escudo':'magia'}));
    L.push(item('Desfazer o canhão','',acaoOk,function(){gastaAcao(u);tiraMagico(u,'canhao');log('<b>'+u.name+'</b> desfaz o canhão.');menu()},'Ação.',{sec:sec,custo:'a',ic:'x'}))}}}}
/* Elixir Experimental (Alquimista): um por descanso longo, com o efeito no d6, e mais um por espaço de magia, com o efeito escolhido. "As an action, a creature can drink the elixir or administer it to an incapacitated creature": quem está
   de pé bebe com a própria ação, e o elixir passa de mão em mão com a interação livre */
var ELIXIR_L=['cura','rapidez','resistencia','ousadia','voo','transformacao'],ELIXIR={cura:{n:'Cura',det:function(i){return '2d4+'+i+' PV'}},rapidez:{n:'Rapidez',det:function(){return '+3 m de deslocamento (1 h)'}},resistencia:{n:'Resiliência',det:function(){return '+1 na CA (10 min)'}},
 ousadia:{n:'Ousadia',det:function(){return '1d4 em ataques e salvaguardas'}},voo:{n:'Voo',det:function(){return 'voo de 3 m (10 min)'}},transformacao:{n:'Transformação',det:function(){return 'como Alterar-se (10 min)'}}};
function rolaElixir(u){var a=u.fi.artif;if(!a||a.k!=='alquimista')return;var k=ELIXIR_L[R5.d(6)-1];u.elixires=[{k:k,int:a.int}];log('<b>'+u.name+'</b> tem um elixir experimental de '+ELIXIR[k].n+' (sorteado no descanso longo).')}
async function bebeElixir(u,t,e){u.elixires.splice(u.elixires.indexOf(e),1);olhar(u,t);log(t===u?'<b>'+u.name+'</b> bebe um elixir de '+ELIXIR[e.k].n+'.':'<b>'+u.name+'</b> dá um elixir de '+ELIXIR[e.k].n+' a '+t.name+'.');fx('reforco',pes(t),{tinta:'#b0f0c0'});
 if(e.k==='cura'){var r=R5.rolar('2d4');cura(t,curaMax(t,r,r.total+e.int),u)}
 else if(e.k==='rapidez')poeEf(t,'elixirRap',{fonte:u,dur:{n:600,u:t}},true);
 else if(e.k==='resistencia')poeEf(t,'elixirRes',{fonte:u,dur:{n:100,u:t}},true);
 else if(e.k==='ousadia')poeEf(t,'ousadia',{fonte:u,dur:{n:10,u:t}},true);
 else if(e.k==='voo')poeEf(t,'elixirVoo',{fonte:u,dur:{n:100,u:t}},true);
 else{poeEf(t,'alterar',{fonte:t,modo:'',dur:{n:100,u:t}},true);await escolheForma(t)}
 painel(t)}
/* Elixir de Voo: "a flying speed of 10 feet for 10 minutes". Quem tem dois deslocamentos troca de um para o outro quando quer, e o que já andou conta no novo (mudaMov) */
function alternaVoo(u){var an=casas(u);if(u.ef.voo){delete u.ef.voo;log('<b>'+u.name+'</b> pousa.')}else if(ganhaVoo(u,{fonte:u.ef.elixirVoo.fonte,pes:10,so:1}))log('<b>'+u.name+'</b> levanta voo (3 m por turno).');mudaMov(u,an);checaVisao()}
function elixirMenu(u,L,item,sec,acaoOk){(u.elixires||[]).filter(function(e,i,a){return a.map(function(q){return q.k}).indexOf(e.k)===i}).forEach(function(e){var E=ELIXIR[e.k],n=u.elixires.filter(function(q){return q.k===e.k}).length,perto=U.filter(function(o){return o!==u&&o.team===u.team&&!o.morto&&!dentro(o)&&!o.familiar&&R5.adjacente(u,o,altura(u),altura(o))}),al=[u].concat(perto.filter(function(o){return o.hp<=0||!podeAgir(o)})),mao=perto.filter(function(o){return o.hp>0&&podeAgir(o)});
  L.push(item('Elixir de '+E.n,E.det(e.int)+(n>1?' · ×'+n:''),acaoOk,function(){entraModo({tipo:'alvo',nome:'Elixir de '+E.n,alvos:al,msg:'Quem bebe? (você, ou um aliado incapacitado a 1,5 m)',prevDe:function(t){return t===u?'bebe: '+E.det(e.int):'dá a '+t.name},faz:function(t){gastaAcao(u);acao(async function(){await bebeElixir(u,t,e);menu()})}})},'Ação: beber, ou dar a um aliado incapacitado ao lado. Quem está de pé bebe com a própria ação.',{sec:sec,custo:'a',ic:'pocao'}));
  if(mao.length)L.push(item('Entregar elixir de '+E.n,'a um aliado ao lado',!!u.interacao&&podeAgir(u),function(){entraModo({tipo:'alvo',nome:'Entregar elixir',alvos:mao,msg:'A quem entregar?',prevDe:function(t){return t.name},faz:function(t){u.interacao=false;u.elixires.splice(u.elixires.indexOf(e),1);(t.elixires=t.elixires||[]).push(e);log('<b>'+u.name+'</b> entrega um elixir de '+E.n+' a '+t.name+'.');painel(u);menu()}})},u.interacao?'Interação livre: ele bebe no turno dele.':'A interação livre deste turno já foi usada.',{sec:sec,ic:'pocao'}))})}
/* um bônus numa só rolagem da magia. Arma Arcana de Fogo (Artilheiro, 5º nível): "roll a d8, and you gain a bonus to one of the spell's damage rolls equal to the number rolled". Erudito Alquímico (Alquimista, 5º): "a bonus to one roll of
   the spell. That roll must restore hit points or be a damage roll that deals acid, fire, necrotic, or poison damage, and the bonus equals your Intelligence modifier". Só vale na magia em curso (o canhão e o elixir não são magias) */
function bonusArtif(u,tipo){var a=u&&u.fi&&u.fi.artif,c=CONJ;if(!a||a.nv<5||!c||c.u!==u||c.artif)return 0;
 if(a.k==='artilheiro'&&tipo!=='cura'){c.artif=1;return R5.d(8)}
 if(a.k==='alquimista'&&(tipo==='cura'||tipo==='ácido'||tipo==='fogo'||tipo==='necrótico'||tipo==='veneno')){c.artif=1;return a.int}return 0}
/* nas áreas, a rolagem é uma só para todos: o mesmo bônus vale para cada alvo */
function bonusAreaArtif(u,tipo){var c=CONJ;if(!c||c.u!==u||!u.fi||!u.fi.artif)return 0;if(c.areaArtif==null){c.areaArtif=bonusArtif(u,tipo);if(c.areaArtif)log((u.fi.artif.k==='artilheiro'?'Arma Arcana de Fogo':'Erudito Alquímico')+': +'+c.areaArtif+' no dano da magia.')}return c.areaArtif}
/* Canhão Elemental (Artilheiro): objeto no mapa, por 1 hora; o tipo se escolhe ao criar. Limite: ninguém ataca o canhão (CA 18 e 5 PV por nível, no livro) */
var CANHAO_E={chamas:{rot:'Lança-chamas',cor:'#ff8040',det:function(){return '2d8 de fogo · cone de 4,5 m'},t:function(){return 'solta um cone de fogo de 4,5 m: 2d8, Destreza para metade; acende o que queima.'}},
 balista:{rot:'Canhão balista',cor:'#c0a0ff',det:function(){return '2d8 de energia · 36 m'},t:function(){return 'ataca uma criatura a até 36 m dele: 2d8 de energia e empurra 1,5 m.'}},
 protetor:{rot:'Canhão protetor',cor:'#80c0ff',det:function(a){return '1d8+'+a.int+' PV temporários · 3 m'},t:function(a){return 'dá 1d8+'+a.int+' PV temporários a quem estiver a até 3 m dele.'}}};
function canhaoDe(u){return MAGICO?MAGICO.filter(function(a){return a.tipo==='canhao'&&a.dono===u})[0]||null:null}
async function criaCanhao(u,vz,circ){var k=await escolheOpcaoR('Canhão Elemental','Que canhão?',Object.keys(CANHAO_E).map(function(q){return {v:q,rot:CANHAO_E[q].rot+': '+CANHAO_E[q].det(u.fi.artif)}})),c=await escolheCasaR(vz,'Canhão Elemental','Onde montar (a 1,5 m)?'),p=c.split(',').map(Number);
 gastaAcao(u);if(circ){u.slots[circ]--;log('<b>'+u.name+'</b> gasta um espaço de '+circ+'º círculo.')}else u.rec.canhao=0;await gesto(u);MAGICO.push({tipo:'canhao',k:k,x:p[0],z:p[1],dono:u,fim:rodada+600,ks:[{}]});fx('arcano_hit',noChao(p[0],p[1]),{tinta:CANHAO_E[k].cor});checaVisao();log('<b>'+u.name+'</b> monta um '+CANHAO_E[k].rot.toLowerCase()+' (1 hora).')}
function modoCanhao(u,c){var cs=[];for(var x=c.x-3;x<=c.x+3;x++)for(var z=c.z-3;z<=c.z+3;z++)if((x===c.x&&z===c.z)||(casaLivre(x,z)&&!occVisto(x,z,u.team)&&visaoP(c.x,c.z,.9,x,z,.9,false)>0))cs.push(chave(x,z));
 entraModo({tipo:'casa',nome:CANHAO_E[c.k].rot,casas:cs,msg:'Para onde o canhão anda antes de disparar (até 4,5 m)? Toque na casa dele para ficar.',prevCasa:function(x,z){return x===c.x&&z===c.z?'fica onde está':'anda até ali'},faz:function(x,z){u.bonus=false;c.x=x;c.z=z;checaVisao();acao(async function(){await disparaCanhao(u,c);painel(u);menu()})}})}
async function disparaCanhao(u,c){var a=u.fi.artif,cd=u.fi.conjurador.cd,o0=Object.assign(Object.create(u),{x:c.x,z:c.z,alt:.9}),b0=B5;
 if(c.k==='balista'){var T=inimigos(u).filter(function(o){return !o.morto&&o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&R5.distPes3({x:c.x,z:c.z},o,H(c.x,c.z),altura(o))<=120&&visaoP(c.x,c.z,.9,o.x,o.z,o.alt,false)>0});if(!T.length){log('O canhão não tem quem mirar.');return}var t=await pegaAlvoR(T,'Canhão balista','Em quem ele atira?');if(!t)return;
  var r=await atacar(u,t,{nome:'Balista de Força',dano:'2d8',tipo:'energia',magia:1,atk:u.fi.conjurador.ataque,magiaDist:true,tiro:'magia',impacto:'arcano_hit',distancia:[120,120]},{origem:{x:c.x,z:c.z}});if(r&&r.acerto&&!t.morto)await empurraCasas(o0,t,1,'A balista');return}
 if(c.k==='protetor'){var q=R5.d(8)+a.int,P=U.filter(function(o){return o.team===u.team&&!o.morto&&!dentro(o)&&R5.distPes3({x:c.x,z:c.z},o,H(c.x,c.z),altura(o))<=10});log('O canhão de <b>'+u.name+'</b> protege '+(nomes(P)||'ninguém')+': '+q+' PV temporários.');P.forEach(function(o){poePVT(o,q,null,'canhão');fx('reforco',pes(o),{tinta:'#a0c8ff'})});return}
 var viz=[];for(var x=c.x-1;x<=c.x+1;x++)for(var z=c.z-1;z<=c.z+1;z++)if((x!==c.x||z!==c.z)&&x>=0&&z>=0&&x<V.COLS&&z<V.ROWS)viz.push(chave(x,z));
 var cone=function(p){return b0.area({forma:'cone',tam:15,de:'si'},{x:c.x,z:c.z},{x:p[0],z:p[1]},V.COLS,V.ROWS).filter(function(g){return visaoP(c.x,c.z,.9,g[0],g[1],.9,false)>0})},pega=function(p){var cel=cone(p);return U.filter(function(o){return !o.morto&&!dentro(o)&&cel.some(function(g){return g[0]===o.x&&g[1]===o.z})})};
 viz.sort(function(m,n){var f=function(k){return pega(k.split(',').map(Number)).reduce(function(s,o){return s+(o.team===u.team?-2:o.hp>0?1:0)},0)};return f(n)-f(m)});
 var k=await escolheCasaR(viz,'Lança-chamas','Para que lado sai o fogo (cone de 4,5 m)?',function(x,z){return 'pega '+(nomes(pega([x,z]).filter(function(o){return !ocultoDe(o,u.team)}))||'ninguém')}),d=k.split(',').map(Number),cel=cone(d),L=pega(d),rr=R5.rolar('2d8');
 cel.forEach(function(g){fx('fogo_hit',noChao(g[0],g[1]));teiaPega(g[0],g[1],'o lança-chamas');acende(g[0],g[1])});log('O lança-chamas de <b>'+u.name+'</b>: '+rr.texto+' = '+rr.total+' de fogo. Atingidos: '+(nomes(L)||'ninguém')+'.');await espera(300);
 for(var i=0;i<L.length;i++){var ok=await salvaguarda(L[i],'des',cd,L[i].name+': lança-chamas');await dano(L[i],ok?Math.floor(rr.total/2):rr.total,'fogo',u)}}
/* Totem Espiritual (Pastor): "summon an incorporeal spirit to a point you can see within 60 feet of you. The spirit creates an aura in a 30-foot radius around that point [...] As a bonus action, you can move the spirit up to 60 feet
   to a point you can see. The spirit persists for 1 minute or until you're incapacitated" */
var TOTEM_E={urso:{rot:'Totem do Urso',n:'espírito do urso',cor:'#d8a060',det:function(u){return (5+u.fi.druida.nv)+' PV temporários · Força'},t:function(u){return 'Cada aliado na aura quando ele surge ganha '+(5+u.fi.druida.nv)+' PV temporários; nela, vantagem em testes e salvaguardas de Força.'}},
 falcao:{rot:'Totem do Falcão',n:'espírito do falcão',cor:'#ffe08a',det:function(){return 'vantagem com a sua reação'},t:function(){return 'Quando um aliado ataca alguém na aura, você pode gastar a reação para dar vantagem.'}},
 unicornio:{rot:'Totem do Unicórnio',n:'espírito do unicórnio',cor:'#ffc0f0',det:function(u){return 'cura '+u.fi.druida.nv+' a mais'},t:function(u){return 'Quando você conjura com um espaço uma magia que cura, cada aliado na aura recupera mais '+u.fi.druida.nv+' PV.'}}};
function espTotemDe(u){return MAGICO?MAGICO.filter(function(a){return a.tipo==='espTotem'&&a.dono===u})[0]||null:null}
function naAura9(a,o){return !dentro(o)&&R5.distPes3({x:a.x,z:a.z},o,H(a.x,a.z),altura(o))<=30}
function naAuraTotem(o,k){return !!MAGICO&&MAGICO.some(function(a){return a.tipo==='espTotem'&&a.k===k&&a.dono.team===o.team&&naAura9(a,o)})}
function modoTotem(u,k){var a=espTotemDe(u),cs=casasAte(k?u.x:a.x,k?u.z:a.z,60,u);entraModo({tipo:'casa',nome:TOTEM_E[k||a.k].rot,casas:cs,msg:k?'Onde o espírito surge (até 18 m, num ponto que você vê)?':'Para onde ele vai (até 18 m, num ponto que você vê)?',prevCasa:function(x,z){var n=U.filter(function(o){return o.team===u.team&&!o.morto&&naAura9({x:x,z:z},o)});return 'na aura (9 m): '+(n.length?nomes(n):'ninguém do grupo')},
 faz:function(x,z){u.bonus=false;if(k){u.rec.totem=0;tiraMagico(u,'espTotem');a={tipo:'espTotem',k:k,x:x,z:z,dono:u,fim:rodada+10,ks:[{}]};MAGICO.push(a);log('<b>'+u.name+'</b> chama o '+TOTEM_E[k].n+' (1 minuto).');if(k==='urso')U.forEach(function(o){if(o.team===u.team&&!o.morto&&naAura9(a,o)){poePVT(o,5+u.fi.druida.nv,null,'espírito do urso');fx('reforco',pes(o),{tinta:'#d0a060'})}})}else{a.x=x;a.z=z;log('<b>'+u.name+'</b> move o '+TOTEM_E[a.k].n+'.')}fx('luz_hit',noChao(x,z),{tinta:TOTEM_E[a.k].cor});checaVisao();painel(u);menu()}})}
/* Forma Estrelada: o Arqueiro atira, o Dragão segura a concentração, o Cálice cura a mais */
function dragaoEstelar(u){return !!(u.ef.estrelas&&u.ef.estrelas.f==='dragao')}
async function flechaEstelar(u,t){olhar(u,t);await atacar(u,t,{nome:'Flecha Estelar',dano:'1d8+'+u.fi.druida.sab,tipo:'radiante',magia:1,atk:u.fi.conjurador.ataque,magiaDist:true,tiro:'luz',impacto:'luz_hit',distancia:[60,60]})}
/* depois de uma magia com espaço que curou: Cálice ("you or another creature within 30 feet of you can regain hit points equal to 1d8 + your Wisdom modifier") e Espírito do Unicórnio ("each creature of your choice in the aura also
   regains hit points equal to your druid level") */
async function depoisDeCurar(u){var a=espTotemDe(u);CONJ.curou=0;
 if(u.ef.estrelas&&u.ef.estrelas.f==='calice'){var L=U.filter(function(o){return o.team===u.team&&!o.morto&&!dentro(o)&&o.hp<o.hpMax&&R5.distPes3(u,o,altura(u),altura(o))<=30});if(L.length){var t=await pegaAlvoR(L,'Cálice','Quem recebe a cura das estrelas (1d8+'+u.fi.druida.sab+')?');if(t){var q=R5.d(8)+u.fi.druida.sab;log('Cálice: '+t.name+' recupera '+q+' PV.');cura(t,q,u)}}}
 if(a&&a.k==='unicornio')U.forEach(function(o){if(o.team===u.team&&!o.morto&&o.hp<o.hpMax&&naAura9(a,o)){log('O espírito do unicórnio cura '+o.name+': '+u.fi.druida.nv+' PV.');cura(o,u.fi.druida.nv,u)}})}
/* etapa 17: traços de raça */
function golpeRaca(u,alvo,arma,partes,ehDist){
 if(rt(u,'Fúria dos Pequenos')&&!u.furiaPeq&&(alvo.fi.tam==='M'||gigante(alvo))&&u.fi.tam==='P'){u.furiaPeq=true;partes.push({nome:'Fúria dos Pequenos',e:'+'+u.fi.nivel,tipo:arma.tipo})}
 if(rt(u,'Ataque Surpresa')&&!alvo.turnoNum&&u.surpresaEm!==u.turnoNum){u.surpresaEm=u.turnoNum;partes.push({nome:'Ataque Surpresa',e:'2d6',tipo:arma.tipo})}
 if(u.ef.revelacao&&u.revelaEm!==u.turnoNum){u.revelaEm=u.turnoNum;partes.push({nome:u.ef.revelacao.nome,e:'+'+u.fi.nivel,tipo:u.ef.revelacao.tipo})}}
function armaNatural(u,id,nome,dado,tipo){if(u.fi.armas.some(function(a){return a.id===id}))return;var m=R5.mod(u.fi.atr.for);u.fi.armas.push({id:id,nome:nome,alcance:5,ataque:u.fi.prof+m,dano:dado+(m?R5.sinal(m):''),tipo:tipo,anim:'corpo'})}
function preparaRaca(u){if(!u.fi.tracosR||u.racaOk)return;u.racaOk=true;
 if(rt(u,'Mordida'))armaNatural(u,'mordidaRaca','Mordida','1d6','perfurante');
 if(rt(u,'Garras de Gato')||rt(u,'Garras'))armaNatural(u,'garrasRaca','Garras','1d4','cortante');
 if(rt(u,'Voo')&&!(u.fi.vestes&&u.fi.vestes.arm&&(u.fi.vestes.arm.ct==='pesada'||u.fi.vestes.arm.ct==='media')))u.ef.voo={pes:u.fi.desloc>30?u.fi.desloc:30,nat:1};
 if(rt(u,'Escalada de Aranha'))u.fi.escalada=true;
 if(rt(u,'Mordida Vampírica')&&!u.fi.armas.some(function(a){return a.id==='mordidaVamp'})){var mc=R5.mod(u.fi.atr.con);u.fi.armas.push({id:'mordidaVamp',nome:'Mordida Vampírica',alcance:5,ataque:u.fi.prof+mc,dano:'1d4'+(mc?R5.sinal(mc):''),tipo:'perfurante',anim:'corpo'})}}
function racaMenu(u,L,item,sec,acaoOk){var pode=podeAgir(u),bon=u.bonus&&pode;u.usoRaca=u.usoRaca||{};
 var so=u.fi.sopro;if(so)L.push(item('Sopro',so.tipo+' · '+(so.linha?'linha 9 m':'cone 4,5 m'),acaoOk&&u.rec.soproRaca>0,function(){entraModo({tipo:'magia',id:so.linha?'sopro-raca-linha':'sopro-raca-cone'})},u.rec.soproRaca>0?'Ação, uma vez por descanso: salvaguarda (CD '+so.cd+') para metade.':'Já foi usado (volta no descanso).',{sec:sec,custo:'a',ic:ORBE_IC[so.tipo]||'fogo'}));
 if(rt(u,'Defesa da Carapaça'))L.push(item(u.ef.carapaca?'Sair da carapaça':'Recolher na carapaça',u.ef.carapaca?'volta a andar':'+4 de CA, não anda',u.ef.carapaca?bon:acaoOk,function(){if(u.ef.carapaca){delete u.ef.carapaca;delete u.ef.caido;u.bonus=false;log('<b>'+u.name+'</b> sai da carapaça.')}else{gastaAcao(u);u.ef.carapaca={};u.ef.caido=u.ef.caido||{};u.mov=0;log('<b>'+u.name+'</b> se recolhe na carapaça (+4 de CA).')}painel(u);menu()},u.ef.carapaca?'Ação bônus.':'Ação.',{sec:sec,custo:u.ef.carapaca?'b':'a',ic:'escudo'}));
 function um(k,nome,det,custo,dica,faz,ok){var ca=custo==='b'?bon:acaoOk;L.push(item(nome,det,!u.usoRaca[k]&&ca&&ok!==false,function(){u.usoRaca[k]=1;if(custo==='b')u.bonus=false;else gastaAcao(u);acao(async function(){await faz();painel(u);menu()})},u.usoRaca[k]?'Já foi usado (volta no descanso).':dica,{sec:sec,custo:custo,ic:'sol'}))}
 if(rt(u,'Mãos Curativas')){var fer=U.filter(function(o){return o.team===u.team&&!o.morto&&o.hp<o.hpMax&&(o===u||R5.adjacente(u,o,altura(u),altura(o)))});um('maos','Mãos Curativas','cura '+u.fi.nivel+' PV','a','Ação: toque.',async function(){var t=fer.sort(function(a,b){return a.hp/a.hpMax-b.hp/b.hpMax})[0];cura(t,u.fi.nivel,u);fx('cura',pes(t))},fer.length>0)}
 if(u.fi.nivel>=3){[['Alma Radiante','radiante'],['Consumo Radiante','radiante'],['Mortalha Necrótica','necrótico']].forEach(function(x){if(rt(u,x[0]))um('rev',x[0],'+'+u.fi.nivel+' '+x[1]+' · 1 min','a','Ação.',async function(){u.ef.revelacao={nome:x[0],tipo:x[1]};fx('luz_hit',peito(u),{tinta:x[1]==='radiante'?'#fff0a0':'#a080ff'});if(x[0]==='Alma Radiante')u.ef.voo={pes:30,nat:1};if(x[0]==='Mortalha Necrótica'){var L2=inimigos(u).filter(function(o){return o.hp>0&&R5.distPes3(u,o,altura(u),altura(o))<=10});for(var i=0;i<L2.length;i++)if(!await salvaguarda(L2[i],'car',8+u.fi.prof+R5.mod(u.fi.atr.car),L2[i].name+': medo da mortalha'))poeEf(L2[i],'amedrontado',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true)}})})}
 if(rt(u,'Mandíbulas Famintas'))um('mand','Mandíbulas Famintas','mordida bônus + PV','b','Ação bônus: morde quem está ao lado.',async function(){var w=u.fi.armas.filter(function(a){return a.id==='mordidaRaca'})[0],t=inimigos(u).filter(function(o){return o.hp>0&&alcanca(u,o,w)})[0];if(!t)return;var r=await atacar(u,t,w,{titulo:u.name+' · Mandíbulas Famintas'});if(r&&r.acerto)poePVT(u,Math.max(1,R5.mod(u.fi.atr.con)))},u.fi.armas.some(function(w){return w.id==='mordidaRaca'&&inimigos(u).some(function(o){return o.hp>0&&alcanca(u,o,w)})}));
 if(rt(u,'Salto de Coelho')||rt(u,'Bênção da Rainha Corvo')){var coelho=rt(u,'Salto de Coelho'),nm=coelho?'Salto de Coelho':'Bênção da Rainha Corvo',lim=coelho?u.fi.prof:6,max=coelho?u.fi.prof:1,us=u.usoRaca.hop||0,cs2=[];for(var x2=0;x2<V.COLS;x2++)for(var z2=0;z2<V.ROWS;z2++){var t2=M[x2][z2];if(t2.walk&&!t2.tree&&!t2.barrel&&!occVisto(x2,z2,u.team)&&R5.dist(u.x,u.z,x2,z2)<=lim&&veLugar(u,x2,z2))cs2.push(chave(x2,z2))}
  L.push(item(nm,coelho?'salta '+R5.m(lim*5):'teleporta 9 m',us<max&&bon&&cs2.length>0&&(!coelho||deslocPes(u)>0),function(){entraModo({tipo:'casa',nome:nm,casas:cs2,msg:'Para onde?',faz:function(qx,qz){u.usoRaca.hop=us+1;u.bonus=false;fx('reforco',pes(u),{tinta:'#c0a0ff'});u.x=u.px=qx;u.z=u.pz=qz;u.py=H(u.x,u.z);if(!coelho&&u.fi.nivel>=3)u.ef.corvo={ate:{u:u,quando:'inicio'}};cacheCam={k:'',c:null};visV++;checaVisao();painel(u);menu()}})},'Ação bônus: sem ataques de oportunidade.',{sec:sec,custo:'b',ic:'bonus'}))}
 if(rt(u,'Agilidade Felina'))L.push(item('Agilidade Felina','dobra o deslocamento',!u.felinaUsada&&podeAgir(u),function(){u.felinaUsada=true;u.mov+=casas(u);log('<b>'+u.name+'</b> dispara como um felino.');painel(u);menu()},u.felinaUsada?'Volta depois de um turno sem se mexer.':'Sem gastar ação.',{sec:sec,ic:'disparada'}));
 if(rt(u,'Rastejar Implorando')){var perto=inimigos(u).filter(function(o){return o.hp>0&&R5.distPes3(u,o,altura(u),altura(o))<=10});um('rastejar','Rastejar Implorando','aliados com vantagem','a','Ação, uma vez por descanso: inimigos a 3 m.',async function(){perto.forEach(function(o){u.turnoNum&&poeEf(o,'rastejado',{fonte:u,ate:{u:u,quando:'fim',turno:u.turnoNum+1}},true)});log('<b>'+u.name+'</b> implora e distrai quem está por perto.')},perto.length>0)}
 if(rt(u,'Agressivo'))L.push(item('Agressivo','anda de novo rumo ao inimigo',bon&&u.agressivoEm!==u.turnoNum,function(){u.bonus=false;u.agressivoEm=u.turnoNum;u.mov+=casas(u);log('<b>'+u.name+'</b> avança (Agressivo).');painel(u);menu()},'Ação bônus: mais deslocamento, só para se aproximar de um inimigo.',{sec:sec,custo:'b',ic:'bonus'}));
 if(rt(u,'Passo Oculto'))um('oculto','Passo Oculto','invisível até o próximo turno','b','Ação bônus.',async function(){u.ef.invisivel={fonte:u,ate:{u:u,quando:'inicio'}};flutua(u,'invisível','#c0c8ff')});
 if(rt(u,'Passo Feérico')||tal(u,'teleporte-feerico')){var cs=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){var t=M[x][z];if(t.walk&&!t.tree&&!t.barrel&&!occVisto(x,z,u.team)&&R5.dist(u.x,u.z,x,z)*R5.PE_CASA<=30&&veLugar(u,x,z))cs.push(chave(x,z))}
  L.push(item('Passo Feérico','teleporta 9 m',!u.usoRaca.passo&&bon&&cs.length>0,function(){entraModo({tipo:'casa',nome:'Passo Feérico',casas:cs,msg:'Para onde?',faz:function(qx,qz){u.usoRaca.passo=1;u.bonus=false;fx('reforco',pes(u),{tinta:'#c0a0ff'});u.x=u.px=qx;u.z=u.pz=qz;u.py=H(u.x,u.z);fx('reforco',pes(u),{tinta:'#c0a0ff'});cacheCam={k:'',c:null};visV++;checaVisao();painel(u);menu()}})},'Ação bônus, uma vez por descanso.',{sec:sec,custo:'b',ic:'sol'}))}}
/* etapa 17: talentos */
function pesado(u,arma,ehDist){if(!u.ef.golpePesado||arma.magia)return false;return tal(u,'atirador')&&ehDist||tal(u,'grandes-armas')&&!ehDist&&!!(arma.pesada||(arma.base||arma).pesada)}
async function usaSorte(u,em){var v=await escolheOpcaoR('Sortudo',u.name+' falharia n'+em+'. Gastar um ponto de sorte? ('+u.rec.sorte+' restantes)',[{v:'sim',rot:'Gastar'},{v:'nao',rot:'Guardar'}]);if(v!=='sim')return false;u.rec.sorte--;log('<b>'+u.name+'</b> gasta um ponto de sorte.');return true}
function preparaTalentos(u){if(!u.fi.talentos||u.talOk)return;u.talOk=true;
 var leves=u.fi.armas.filter(function(a){return a.leve&&!a.distancia});if(tal(u,'duas-armas')&&leves.length>1)u.fi.ca+=1;
 if(tal(u,'constituicao-infernal'))u.fi.resist=(u.fi.resist||[]).concat(['frio','veneno']);
 if(tal(u,'pele-draconica')){if(!u.fi.armadura){var ca0=13+R5.mod(u.fi.atr.des)+(u.fi.escudo?2:0);if(ca0>u.fi.ca)u.fi.ca=ca0}armaNatural(u,'garrasDrac','Garras Dracônicas','1d4','cortante')}
 if(tal(u,'lider-inspirador')){var q=u.fi.nivel+Math.max(0,R5.mod(u.fi.atr.car));U.filter(function(o){return o.team===u.team&&!o.criatura}).slice(0,6).forEach(function(o){poePVT(o,q)});log('<b>'+u.name+'</b> inspira o grupo: '+q+' PV temporários.')}}
function talentoMenu(u,L,item,sec,acaoOk){var bon=u.bonus&&podeAgir(u);
 if(tal(u,'medo-draconico')){var am=inimigos(u).filter(function(o){return o.hp>0&&R5.distPes3(u,o,altura(u),altura(o))<=30&&ve(u,o)});L.push(item('Medo Dracônico','9 m · Sabedoria ou amedrontado',acaoOk&&am.length>0&&!u.medoUsado,function(){u.medoUsado=true;gastaAcao(u);acao(async function(){var cd=8+u.fi.prof+R5.mod(u.fi.atr.car);log('<b>'+u.name+'</b> ruge (Medo Dracônico, CD '+cd+').');for(var i=0;i<am.length;i++){var o=am[i];if(!await salvaguarda(o,'sab',cd,o.name+': salvaguarda contra o medo'))poeEf(o,'amedrontado',{fonte:u,salva:{quando:'fim',atr:'sab',cd:cd,nome:'o Medo Dracônico'},dur:{n:10,u:u,quando:'inicio'}})}painel(u);menu()})},u.medoUsado?'Já foi usado.':'Ação, uma vez por descanso.',{sec:sec,custo:'a',ic:'olho'}))}
 if(tal(u,'atirador')||tal(u,'grandes-armas'))L.push(item('Golpe pesado',u.ef.golpePesado?'armado: −5 no ataque, +10 no dano':'−5 no ataque, +10 no dano',podeAgir(u),function(){if(u.ef.golpePesado)delete u.ef.golpePesado;else u.ef.golpePesado={};painel(u);menu()},tal(u,'atirador')?'Vale para ataques à distância.':'Vale para armas pesadas corpo a corpo.',{sec:sec,ic:'espada'}));
 function golpeB(nome,det,ok,arma,dica,extras){var al=arma?inimigos(u).filter(function(o){return o.hp>0&&alcanca(u,o,arma)}):[];L.push(item(nome,det,ok&&bon&&al.length>0,function(){entraModo({tipo:'alvo',nome:nome,alvos:al,msg:'Atacar quem?',prevDe:function(t){return t.name},faz:function(t){u.bonus=false;acao(async function(){await atacar(u,t,arma,{titulo:u.name+' · '+nome,extras:extras});painel(u);menu()})}})},dica,{sec:sec,custo:'b',ic:'espada'}))}
 var cc=u.fi.armas.filter(function(a){return !a.distancia})[0];
 if(tal(u,'investida')&&cc){var rt0=u.reta,reto=!!rt0&&rt0.fim.x===u.x&&rt0.fim.z===u.z&&R5.dist(rt0.ini.x,rt0.ini.z,rt0.fim.x,rt0.fim.z)>=2;golpeB('Investida',reto?'ataque com +5 de dano':'ataque depois da Disparada',u.dispAcao===u.turnoNum,cc,'Ação bônus depois de usar a ação para disparar; +5 de dano se veio 3 m em linha reta.',reto?[{nome:'Investida',e:'5',tipo:cc.tipo}]:null)}
 if(tal(u,'brigao')){var pg0=inimigos(u).filter(function(o){return o.hp>0&&podeManobra(u,o)&&!(o.ef.agarrado&&o.ef.agarrado.fonte===u)});L.push(item('Agarrar (Brigão)','ação bônus',bon&&u.brigouEm===u.turnoNum&&pg0.length>0&&maosLivres(u)>0,function(){entraModo({tipo:'alvo',nome:'Agarrar',alvos:pg0,msg:'Quem agarrar?',prevDe:function(t){return t.name},faz:function(t){u.bonus=false;acao(async function(){var a0=u.acao,r0=u.ataquesRest,x0=u.acaoExtra;await agarrar(u,t);u.acao=a0;u.ataquesRest=r0;u.acaoExtra=x0;painel(u);menu()})}})},'Depois de acertar com o golpe desarmado.',{sec:sec,custo:'b',ic:'punho'}))}
 if(tal(u,'grandes-armas'))golpeB('Golpe de brecha','depois de crítico ou abate',u.brechaEm===u.turnoNum,cc,'Ação bônus: um ataque corpo a corpo depois de um crítico ou de derrubar.');
 if(tal(u,'armas-haste')&&cc&&/alabarda|glaive|bord|lança|pique/i.test(cc.nome)){var cabo=Object.assign({},cc,{nome:'Cabo da arma',dano:'1d4'+(R5.mod(u.fi.atr.for)?R5.sinal(R5.mod(u.fi.atr.for)):''),dano2:null,tipo:'contundente'});golpeB('Golpe com o cabo','1d4 contundente',!u.acao,cabo,'Ação bônus depois de atacar.')}
 if(tal(u,'besteiro')){var bm=u.fi.armas.filter(function(a){return /besta de m/i.test(a.nome)})[0];if(bm)golpeB('Besta de mão','ação bônus',!u.acao,bm,'Depois de atacar.')}
 if(tal(u,'mestre-escudo')&&u.fi.escudo){var al2=inimigos(u).filter(function(o){return o.hp>0&&R5.adjacente(u,o,altura(u),altura(o))});L.push(item('Empurrão com escudo','ação bônus',bon&&!u.acao&&al2.length>0,function(){entraModo({tipo:'alvo',nome:'Empurrão com escudo',alvos:al2,msg:'Empurrar quem?',prevDe:function(t){return t.name},faz:function(t){u.bonus=false;acao(async function(){await empurrar(u,t,false);painel(u);menu()})}})},'Depois de atacar.',{sec:sec,custo:'b',ic:'escudo'}))}
 if(tal(u,'curandeiro')){var fer=U.filter(function(o){return o.team===u.team&&!o.morto&&o.hp<o.hpMax&&!o.curandeiroJa&&(o===u||R5.adjacente(u,o,altura(u),altura(o)))});
  L.push(item('Kit de curandeiro','1d6 + 4 + nível',acaoOk&&fer.length>0,function(){entraModo({tipo:'alvo',nome:'Kit de curandeiro',alvos:fer,msg:'Quem?',prevDe:function(t){return t.name},faz:function(t){gastaAcao(u);t.curandeiroJa=true;var q=R5.d(6)+4+(t.fi.nivel||1);cura(t,q,u,true);log('<b>'+u.name+'</b> trata '+t.name+' (+'+q+').');painel(u);menu()}})},'Ação: cada criatura uma vez por descanso.',{sec:sec,ic:'coracao'}))}}
function patrulheiroMenu(u,L,item,sec){var pr=u.fi.presa,cp=u.fi.companheiro,semB='A ação bônus já foi usada neste turno.',semA='A ação já foi usada neste turno.';
 if(cp){var c=companheiroDe(u);
  if(c)companheiroMenu(u,c,L,item,sec);else if(cp.k==='primal'||cp.k==='aco')reviveMenu(u,L,item,sec);
  else if(cp.k==='drake'){var cs=0;for(var i=1;i<=5&&!cs;i++)if(u.slots[i]>0)cs=i;var ok=!u.drakeUsado||!!cs;
   L.push(item('Invocar Drake',u.drakeUsado?(cs?'gasta um espaço de '+cs+'º círculo':'já usado'):'uma vez por descanso longo',u.acao&&podeAgir(u)&&ok,function(){acao(async function(){await invocaDrake(u,u.drakeUsado?cs:0);painel(u);menu()})},!u.acao?semA:!ok?'Já invocou: agora só com um espaço de magia ou depois de um descanso longo.':'Ação: o drake aparece a até 9 m, com o elemento que você escolher, e age logo depois de você.',{sec:sec,custo:'a',ic:'coracao'}))}
  else if(cp.k==='fogo'&&!u.forma)L.push(item('Invocar Espírito do Fogo','gasta uma Forma Selvagem',u.acao&&podeAgir(u)&&u.rec.selvagem>0,function(){modoEspirito(u)},!u.acao?semA:'Ação: surge numa casa a até 9 m que você vê; quem estiver a até 3 m dele (menos você) faz Destreza ou sofre 2d6 de fogo. Age logo depois de você.',{sec:sec,custo:'a',ic:'fogo'}))}
 if(pr){var plan=pr.k==='planar',nome=plan?'Guerreiro Planar':'Presa do Matador',al=inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&R5.distPes3(u,o,altura(u),altura(o))<=(plan?30:60)&&ve(u,o)&&!(u.ef.presa&&u.ef.presa.alvo===o)});
  L.push(item(nome,plan?'próximo acerto neste turno: energia +'+pr.d:'+'+pr.d+' uma vez por turno',u.bonus&&podeAgir(u)&&al.length>0,function(){entraModo({tipo:'alvo',nome:nome,alvos:al,msg:'Marcar quem?',prevDe:function(t){return t.name},faz:function(t){u.bonus=false;marcaPresa(u,t);menu()}})},!u.bonus?semB:!al.length?'Ninguém à vista a '+R5.m(plan?30:60)+'.':plan?'Ação bônus: o próximo acerto com arma nessa criatura, neste turno, causa só dano de energia, com '+pr.d+' a mais.':'Ação bônus: o primeiro acerto com arma nessa criatura, em cada turno, causa '+pr.d+' a mais. Dura até marcar outra.',{sec:sec,custo:'b',ic:'espada'}))}
 if(u.rec.sentidoC!=null){var alS=inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&ve(u,o)&&R5.distPes3(u,o,altura(u),altura(o))<=60});
  L.push(item('Sentido do Caçador',u.rec.sentidoC+' uso'+(u.rec.sentidoC===1?'':'s'),u.acao&&podeAgir(u)&&u.rec.sentidoC>0&&alS.length>0,function(){entraModo({tipo:'alvo',nome:'Sentido do Caçador',alvos:alS,msg:'Examinar quem?',prevDe:function(t){return t.name},faz:function(t){u.acao=false;u.rec.sentidoC--;acao(async function(){olhar(u,t);await gesto(u);fx('marca',peito(t),{tinta:'#ffe08a',loop:false});log('<b>'+u.name+'</b> examina '+t.name+' (Sentido do Caçador): '+defesasDe(t)+'.');flutua(t,'examinad'+oa(t),'#ffe08a');painel(u);menu()})}})},!u.acao?semA:u.rec.sentidoC<1?'Só depois de um descanso longo.':!alS.length?'Ninguém à vista a 18 m.':'Ação: descobre as imunidades, resistências e vulnerabilidades de uma criatura à vista a até 18 m (aparecem no registro).',{sec:sec,custo:'a',ic:'olho'}))}
 if(u.fi.horda){var hs=u===ativo&&!u.hordaUsada?hordaAlvos(u):[];
  L.push(item('Destruidor de Hordas','outro ataque ao lado do alvo',podeAgir(u)&&hs.length>0,function(){entraModo({tipo:'alvo',nome:'Destruidor de Hordas',alvos:hs,msg:'Atacar quem?',prevDe:function(t){return chanceTxt(u,t,u.hordaDe.arma)},faz:function(t){var a=u.hordaDe.arma;u.hordaUsada=true;acao(async function(){await atacar(u,t,a,{titulo:u.name+' · Destruidor de Hordas'})})}})},u.hordaUsada?'Só uma vez por turno.':!u.hordaDe?'Depois de um ataque com arma, acerte ou erre: outro com a mesma arma contra quem está a 1,5 m do primeiro alvo.':hs.length?'Outro ataque com a mesma arma, sem gastar nada.':'Ninguém ao alcance a 1,5 m do primeiro alvo.',{sec:sec,ic:'espada'}))}}
/* Guerreiro Planar ("The next time you hit that creature on this turn") e Presa do Matador (até marcar outra criatura) */
function marcaPresa(u,t){var k=u.fi.presa.k,plan=k==='planar';u.ef.presa=Object.assign({k:k,alvo:t,turno:null},plan?{ate:{u:u,quando:'fim',turno:u.turnoNum-1}}:{});olhar(u,t);fx('luz_hit',peito(t),{tinta:plan?'#b0a0ff':'#ff9080'});log('<b>'+u.name+'</b> marca '+t.name+' ('+(plan?'Guerreiro Planar':'Presa do Matador')+').');painel(u)}
function defesasDe(o){var L=[];[['imune','imune a '],['resist','resiste a '],['vuln','vulnerável a ']].forEach(function(x){var T=(o.fi[x[0]]||[]).slice();if(T.length)L.push(x[1]+T.join(', '))});return L.length?L.join('; '):'nenhuma imunidade, resistência nem vulnerabilidade a dano'}
/* Drake Companheiro: "It appears in an unoccupied space of your choice within 30 feet of you ... choose a damage type"; sem gastar nada uma vez por descanso longo, depois com um espaço de magia */
var ESSENCIAS=[{v:'fogo',rot:'Fogo',ic:'fogo'},{v:'frio',rot:'Frio',ic:'gelo'},{v:'elétrico',rot:'Elétrico',ic:'bonus'},{v:'ácido',rot:'Ácido',ic:'pocao'},{v:'veneno',rot:'Veneno',ic:'nevoa'}];
/* Espírito do Fogo Selvagem: "appears in an unoccupied space of your choice that you can see within 30 feet of you. Each creature within 10 feet of the spirit (other than you) when it appears must succeed on a Dexterity saving
   throw against your spell save DC or take 2d6 fire damage" */
function modoEspirito(u){var fi=fichaCompanheiro(u.fi.companheiro),cs=casasAte(u.x,u.z,30,u).filter(function(k){var p=k.split(',').map(Number);return casaLivreCriatura(fi,p[0],p[1])}),perto=function(x,z){return U.filter(function(o){return o!==u&&!o.morto&&o.hp>0&&!dentro(o)&&R5.distPes3({x:x,z:z},o,H(x,z),altura(o))<=10})};
 entraModo({tipo:'casa',nome:'Espírito do Fogo',casas:cs,msg:'Onde ele surge (até 9 m)? Quem estiver a até 3 m dele faz Destreza ou sofre 2d6 de fogo, amigos também.',prevCasa:function(x,z){var n=perto(x,z);return n.length?'pega '+nomes(n):'ninguém a 3 m'},
  faz:function(x,z){u.acao=false;u.rec.selvagem--;acao(async function(){await gesto(u);if(u.compU)tiraCompanheiro(u);var d=poeCompanheiro(u,true,{x:x,z:z});if(d){fx('fogo_hit',peito(d));log('<b>'+u.name+'</b> invoca o Espírito do Fogo.');var q=R5.rolar('2d6').total,L=perto(x,z).filter(function(o){return o!==d});for(var i=0;i<L.length;i++)if(!await salvaguarda(L[i],'des',u.fi.conjurador.cd,L[i].name+': chamas do espírito'))await dano(L[i],q,'fogo',u)}painel(u);menu()})}})}
/* Teleporte Flamejante: "The spirit and each willing creature of your choice within 5 feet of it teleport up to 15 feet to unoccupied spaces you can see. Then each creature within 5 feet of the space that the spirit left must succeed
   on a Dexterity saving throw against your spell save DC or take 1d6 + PB fire damage" */
async function teleporteFlamejante(u,c){var de={x:c.x,z:c.z,alt:c.alt},h0=altura(c),j=U.filter(function(o){return o!==c&&o.team===c.team&&!o.morto&&o.hp>0&&!dentro(o)&&R5.adjacente(c,o,altura(c),altura(o))}),L=j.length?await escolheVariosR(j,j.length,'Teleporte Flamejante','Quem vai junto com o espírito?'):[];
 log('<b>'+c.name+'</b> usa o Teleporte Flamejante'+(L.length?' com '+nomes(L):'')+'.');L=[c].concat(L);
 for(var i=0;i<L.length;i++){var cs=casasTele(L[i],15).filter(function(k){var p=k.split(',').map(Number);return veCasa(u,p[0],p[1])&&!(p[0]===de.x&&p[1]===de.z)});if(!cs.length)continue;var k=await escolheCasaR(cs,'Teleporte Flamejante','Para onde vai '+L[i].name+' (até 4,5 m)?'),q=k.split(',').map(Number);await surgeEm(L[i],q[0],q[1],'fogo_hit')}
 var T=U.filter(function(o){return !o.morto&&o.hp>0&&!dentro(o)&&R5.adjacente(de,o,h0,altura(o))}),r=T.length?R5.rolar('1d6+'+c.fi.teleChama.pb).total:0;fx('fogo_hit',noChao(de.x,de.z));
 for(i=0;i<T.length;i++)if(!await salvaguarda(T[i],'des',c.fi.teleChama.cd,T[i].name+': Teleporte Flamejante'))await dano(T[i],r,'fogo',c)}
async function invocaDrake(u,circ){var es=await escolheOpcaoR('Invocar Drake','Qual é o elemento do drake?',ESSENCIAS),fi=fichaCompanheiro(u.fi.companheiro),cs=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(casaLivreCriatura(fi,x,z)&&R5.distPes3(u,{x:x,z:z},altura(u),H(x,z))<=30)cs.push([x,z,R5.dist(u.x,u.z,x,z)]);if(!cs.length){log('Não há casa livre a 9 m para o drake.');return}
 cs.sort(function(a,b){return a[2]-b[2]});cs=cs.map(function(q){return chave(q[0],q[1])});var k=await escolheCasaR(cs,'Invocar Drake','Onde o drake aparece? (até 9 m)'),q=k.split(',').map(Number);
 u.acao=false;if(circ){u.slots[circ]--;log('<b>'+u.name+'</b> gasta um espaço de '+circ+'º círculo.')}u.drakeUsado=true;await gesto(u);var d=poeCompanheiro(u,true,{x:q[0],z:q[1],tipo:es});if(d){fx('luz_hit',peito(d),{tinta:'#ff9a50'});log('<b>'+u.name+'</b> invoca o drake de '+es+'.')}}
function paladinoMenu(u,L,item,sec,acaoOk,semA){var j=u.fi.jura,pode=podeAgir(u),semB='A ação bônus já foi usada neste turno.',cura5=alvosMaos(u);
 L.push(item('Cura pelas Mãos',u.rec.maos+' PV na reserva',acaoOk&&u.rec.maos>0&&cura5.length>0,function(){entraModo({tipo:'alvo',nome:'Cura pelas Mãos',alvos:cura5,msg:'Quem (toque)?',prevDe:function(t){var q=Math.min(u.rec.maos,t.hpMax-t.hp),m=malesMaos(u,t);return (q?'até '+q+' PV':'')+(q&&m.length?', ou ':'')+m.map(function(k){return MALES_MAOS[k].toLowerCase()+' por 5 PV'}).join(' ou ')},faz:function(t){acao(async function(){await usaMaos(u,t);menu()})}})},!acaoOk?semA:u.rec.maos<1?'Reserva vazia.':cura5.length?'Ação: cura quem está a 1,5 m, ou tira um veneno ou uma doença por 5 PV. Não vale para mortos-vivos nem constructos.':'Ninguém ferido, envenenado nem doente a 1,5 m.',{sec:sec,custo:'a',ic:'cura'}));
 L.push(item('Sentido Divino',u.rec.sentido+' uso'+(u.rec.sentido===1?'':'s'),acaoOk&&u.rec.sentido>0,function(){acao(async function(){await sentidoDivino(u);menu()})},!acaoOk?semA:u.rec.sentido<1?'Só depois de um descanso longo.':'Ação: até o fim do seu próximo turno, sabe onde está cada celestial, corruptor e morto-vivo a até 18 m, mesmo escondido (não atrás de cobertura total).',{sec:sec,custo:'a',ic:'olho'}));
 if(u.podeInspirar===u.turnoNum&&j)L.push(item('Destruição Inspiradora','Canalizar · 2d8 + '+j.nivel+' PV temporários',pode&&u.bonus&&u.rec.canalizar>0,function(){acao(async function(){await inspiraDestruicao(u);painel(u);menu()})},!u.bonus?semB:u.rec.canalizar<1?'Canalizar Divindade já foi usado (volta no descanso curto).':'Ação bônus, logo depois de uma Destruição Divina: PV temporários repartidos entre quem você escolher a até 9 m (você também vale).',{sec:sec,custo:'b',ic:'reforco'}));
 if(!j)return;var cn=u.rec.canalizar>0,semC='Canalizar Divindade já foi usado (volta no descanso curto).';
 function si(nome,det,custo,dica,faz,ok,semAlvo){var ca=custo==='a'?acaoOk:u.bonus&&pode;L.push(item(nome,det,cn&&ca&&ok!==false,function(){u.rec.canalizar--;if(custo==='a')u.acao=false;else u.bonus=false;acao(async function(){await faz();painel(u);menu()})},!cn?semC:!ca?(custo==='a'?semA:semB):ok===false?semAlvo:dica,{sec:sec,custo:custo,ic:'sol'}))}
 function al(nome,det,custo,alvos,dica,faz){var ca=custo==='a'?acaoOk:u.bonus&&pode;L.push(item(nome,det,cn&&ca&&alvos.length>0,function(){entraModo({tipo:'alvo',nome:nome,alvos:alvos,msg:'Escolha o alvo.',prevDe:function(){return det},faz:function(t){u.rec.canalizar--;if(custo==='a')u.acao=false;else u.bonus=false;acao(async function(){olhar(u,t);await faz(t);painel(u);menu()})}})},!cn?semC:!ca?(custo==='a'?semA:semB):alvos.length?dica:'Nenhum alvo ao alcance.',{sec:sec,custo:custo,ic:'sol'}))}
 function vejo(pes,f){return inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&ve(u,o)&&R5.distPes3(u,o,altura(u),altura(o))<=pes&&(!f||f(o))})}
 function aliados9(f){return U.filter(function(o){return o.team===u.team&&!o.morto&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=30&&f(o)})}
 var k=j.k;
 if(k==='devocao'){var arS=u.fi.armas.filter(function(a){return a.id!=='desarmado'&&!a.magia&&temArma(u,a)});
  si('Arma Sagrada','+'+j.car+' no ataque · 1 min','a','Ação: uma arma na mão soma Carisma às jogadas de ataque e brilha (luz plena até 6 m, penumbra até 12 m).',async function(){var w=arS.length>1?await escolheOpcaoR('Arma Sagrada','Qual arma?',arS.map(function(a){return {v:a.id,rot:a.nome,ic:a.distancia?'arco':'espada'}})):arS[0].id,a=arS.filter(function(x){return x.id===w})[0]||arS[0];
   await gesto(u);poeEf(u,'armaSagrada',{n:j.car,arma:a.id,nome:a.nome,fonte:u,dur:{n:10,u:u}},true);fx('luz_hit',peito(u),{tinta:'#fff0a0'});log('<b>'+u.name+'</b>: '+a.nome.toLowerCase()+' brilha com energia sagrada: +'+j.car+' nas jogadas de ataque dela (Arma Sagrada).')},!u.ef.armaSagrada&&arS.length>0,u.ef.armaSagrada?'Já está ativa.':'Precisa de uma arma na mão.');
  si('Expulsar o Profano','mortos-vivos e corruptores','a','Ação: quem falhar em Sabedoria foge por 1 minuto, ou até sofrer dano.',function(){return expulsaTipos(u,'Expulsar o Profano',MORTO_FIEND)},alvos9(u,MORTO_FIEND).length>0,'Nenhum morto-vivo nem corruptor a 9 m.')}
 else if(k==='ancioes'){al('Ira da Natureza','vinhas · Força ou Destreza','a',vejo(10,function(o){return !o.ef.impedido}),'Ação: vinhas prendem uma criatura a até 3 m (Força ou Destreza, o que for melhor para ela), que repete a salvaguarda no fim de cada turno dela.',async function(t){if(!await salvaguarda(t,melhorAtr(t),j.cd,t.name+': salvaguarda contra as vinhas')){poeEf(t,'impedido',{fonte:u,cd:j.cd,nome:'Ira da Natureza',salva:{atr:melhorAtr(t),cd:j.cd,quando:'fim',nome:'as vinhas'}});fx('imobilizar',noChao(t.x,t.z),{tinta:'#8fd060'});log('Vinhas prendem <b>'+t.name+'</b>.')}else flutua(t,'resistiu','#d8d4ee')});
  si('Expulsar os Infiéis','fadas e corruptores','a','Ação: quem ouvir e falhar em Sabedoria foge por 1 minuto, ou até sofrer dano.',function(){return expulsaTipos(u,'Expulsar os Infiéis',FADA_FIEND,{ouve:1})},alvos9(u,FADA_FIEND).length>0,'Nenhuma fada nem corruptor a 9 m.')}
 else if(k==='vinganca'){al('Abjurar Inimigo','18 m · amedronta e prende','a',vejo(60),'Ação: Sabedoria ou a criatura fica amedrontada e sem deslocamento por 1 minuto, ou até sofrer dano; passando, anda pela metade.',function(t){return abjuraInimigo(u,t)});
  al('Voto de Inimizade','3 m · vantagem por 1 min','b',vejo(10,function(o){return !(u.ef.voto&&u.ef.voto.alvo===o)}),'Ação bônus: vantagem nos ataques contra uma criatura a até 3 m, por 1 minuto ou até ela cair.',async function(t){poeEf(u,'voto',{alvo:t,fonte:u,dur:{n:10,u:u}},true);log('<b>'+u.name+'</b> jura inimizade a '+t.name+'.');flutua(t,'jurad'+oa(t),'#ffb070')})}
 else if(k==='conquista'){si('Presença Conquistadora','medo em 9 m','a','Ação: quem falhar em Sabedoria fica amedrontado por 1 minuto (repete a salvaguarda no fim de cada turno).',function(){return medoEmVolta(u,'Presença Conquistadora',vejo(30))},vejo(30).length>0,'Ninguém à vista a 9 m.')}
 else if(k==='gloria'){si('Atleta Inigualável','Atletismo e Acrobacia · 10 min','b','Ação bônus: vantagem nesses testes e salta 3 m a mais.',async function(){poeEf(u,'atleta',{fonte:u,dur:{n:100,u:u}},true);log('<b>'+u.name+'</b> usa Atleta Inigualável.')},!u.ef.atleta,'Já está ativo.')}
 else if(k==='vigilantes'){var viz=aliados9(function(o){return o!==u&&ve(u,o)});
  si('Vontade do Vigilante','você e '+j.car+' a 9 m · 1 min','a','Ação: você e até '+j.car+' criatura'+(j.car>1?'s':'')+' à vista a 9 m têm vantagem nas salvaguardas de Inteligência, Sabedoria e Carisma.',async function(){var L2=viz.length>j.car?await escolheVariosR(viz,j.car,'Vontade do Vigilante','Quem, além de '+u.name+'?'):viz;[u].concat(L2).forEach(function(o){poeEf(o,'vigilia',{fonte:u,dur:{n:10,u:u}},true);flutua(o,'vigília','#cfe0ff')});log('<b>'+u.name+'</b> reforça a vontade '+(L2.length?'própria e de '+nomes(L2):'própria')+' (Vontade do Vigilante).')});
  si('Abjurar o Extraplanar','aberrações, fadas…','a','Ação: criaturas de outros planos que ouvirem e falharem em Sabedoria fogem por 1 minuto, ou até sofrer dano.',function(){return expulsaTipos(u,'Abjurar o Extraplanar',ESTRANHO,{ouve:1,reage:1})},alvos9(u,ESTRANHO).length>0,'Nenhuma criatura extraplanar a 9 m.')}
 else if(k==='quebrajuramento'){var temem=inimigos(u).filter(function(o){return o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&R5.distPes3(u,o,altura(u),altura(o))<=30&&ve(o,u)});
  si('Aspecto Terrível','medo em 9 m','a','Ação: quem vê você e falha em Sabedoria fica amedrontado por 1 minuto; só tenta de novo se terminar o turno a mais de 9 m de você.',function(){return medoEmVolta(u,'Aspecto Terrível',temem,30)},temem.length>0,'Ninguém que veja você a 9 m.');
  al('Controlar Morto-Vivo','Sabedoria','a',vejo(30,function(o){return tipoEh(o,'morto')&&(o.fi.nd||0)<j.nivel}),'Ação: o morto-vivo (ND menor que '+j.nivel+') passa a obedecer.',async function(t){if(!await salvaguarda(t,'sab',j.cd,t.name+': salvaguarda contra o controle')){t.team=u.team;flutua(t,'controlad'+oa(t),'#b8a0ff');log('<b>'+t.name+'</b> passa a obedecer a '+u.name+'.');checaVisao();orderBar()}else flutua(t,'resistiu','#d8d4ee')})}
 else if(k==='coroa'){var metade=aliados9(function(o){return consciente(o)&&!o.ef.surdo&&o.hp<=o.hpMax/2});
  si('Reverter a Maré','cura quem está na metade','b','Ação bônus: quem ouve você a 9 m e está com metade dos PV ou menos cura 1d6 + '+j.car+' (quem está caído, inconsciente, não ouve).',async function(){log('<b>'+u.name+'</b> reverte a maré.');metade.forEach(function(o){cura(o,R5.d(6)+j.car,u);fx('cura',pes(o))})},metade.length>0,'Ninguém acordado na metade dos PV a 9 m.');
  si('Desafio do Campeão','não se afastam','b','Ação bônus: quem falhar em Sabedoria não pode se afastar mais de 9 m de você por vontade própria.',async function(){log('<b>'+u.name+'</b> desafia os inimigos.');var L2=vejo(30);for(var i=0;i<L2.length;i++){var o=L2[i];if(!await salvaguarda(o,'sab',j.cd,o.name+': salvaguarda contra o Desafio do Campeão')){poeEf(o,'desafiado',{fonte:u},true);flutua(o,'desafiad'+oa(o),'#ffd08a')}else flutua(o,'resistiu','#d8d4ee')}},vejo(30).length>0,'Ninguém à vista a 9 m.')}}
function melhorAtr(t){return (t.fi.salvBonus.for>=t.fi.salvBonus.des)?'for':'des'}
/* etapa 10: manobras do Mestre da Batalha. golpe: armada antes, o dado entra no dano do próximo acerto com arma */
var MANOBRAS={'ataque-preciso':{nome:'Ataque Preciso',det:'se erraria por pouco',t:'Se o ataque com arma erraria por no máximo o valor do dado, soma o dado à jogada.'},
 'ataque-derrubar':{nome:'Ataque para Derrubar',golpe:1,det:'no dano · Força ou cai',t:'No próximo acerto com arma, o dado entra no dano, e o alvo Grande ou menor faz Força ou cai.'},
 'ataque-empurrar':{nome:'Ataque para Empurrar',golpe:1,det:'no dano · Força ou 4,5 m',t:'No próximo acerto com arma, o dado entra no dano, e o alvo Grande ou menor faz Força ou é empurrado 4,5 m.'},
 'ataque-ameacador':{nome:'Ataque Ameaçador',golpe:1,det:'no dano · Sabedoria ou medo',t:'No próximo acerto com arma, o dado entra no dano, e o alvo faz Sabedoria ou fica amedrontado até o fim do seu próximo turno.'},
 'ataque-provocante':{nome:'Ataque Provocante',golpe:1,det:'no dano · atrai os golpes',t:'No próximo acerto com arma, o dado entra no dano, e o alvo faz Sabedoria ou tem desvantagem para atacar qualquer outro, até o fim do seu próximo turno.'},
 'ataque-distracao':{nome:'Ataque de Distração',golpe:1,det:'no dano · ajuda um aliado',t:'No próximo acerto com arma, o dado entra no dano, e o próximo ataque de outra pessoa contra o alvo tem vantagem, até o começo do seu próximo turno.'},
 'ataque-varredura':{nome:'Ataque de Varredura',golpe:1,det:'em outro ao lado do alvo',t:'No próximo acerto corpo a corpo, outra criatura ao lado do alvo e ao seu alcance sofre o dado de dano, se a mesma jogada também a acertaria.'},
 'ataque-desarmar':{nome:'Ataque para Desarmar',golpe:1,det:'no dano · Força ou larga a arma',t:'No próximo acerto com arma, o dado entra no dano, e o alvo faz Força ou larga a arma no chão.'},
 'ataque-manobra':{nome:'Ataque de Manobra',golpe:1,det:'no dano · um aliado anda',t:'No próximo acerto com arma, o dado entra no dano, e um aliado usa a reação para andar até metade do deslocamento sem provocar o alvo.'},
 'golpe-estendido':{nome:'Ataque com Investida',det:'alcance +1,5 m · no dano',t:'No próximo ataque corpo a corpo deste turno, o alcance aumenta em 1,5 m e, acertando, o dado entra no dano. O dado se gasta ao atacar, mesmo errando.'},
 mobilidade:{nome:'Passo Evasivo',det:'na CA ao andar',t:'Ao andar neste turno, soma o dado à CA até parar.'},
 emboscada:{nome:'Emboscada',det:'na Furtividade',t:'Soma o dado ao próximo teste de Furtividade para se esconder. Na iniciativa, o jogo pergunta no começo da batalha.'},
 'ataque-comandado':{nome:'Ataque Comandado',menu:1},'ataque-finta':{nome:'Finta',menu:1},reuniao:{nome:'Reunir',menu:1},troca:{nome:'Troca Tática',menu:1},'atacar-a-distancia':{nome:'Lançamento Rápido',menu:1},'agarrar-golpe':{nome:'Golpe para Agarrar',menu:1}};
/* o dado de superioridade: quem soma o d6 do estilo Técnica Superior aos de Mestre da Batalha gasta o d6 por último */
function dadoDe(u){return u.fi.dadoExtra&&u.rec.superioridade===1?6:u.fi.dadoSup}
function finta(u,alvo){var f=u.ef.finta;return f&&f.alvo===alvo&&u===ativo&&u.turnoNum===f.turno?f:null}
/* a arma que o Ataque para Desarmar derruba: a fabricada que o alvo usou por último, ou a primeira; a arma ligada (Vínculo com Arma) não sai */
function armaDesarmavel(t){var ids=t.fi.vinculoArma?t.fi.armas.slice(0,2).map(function(a){return a.id}):[],ok=function(a){return a&&armaFabricada(a)&&!a.arremessada&&ids.indexOf(a.id)<0&&!(t.largadas&&t.largadas[a.id])};return ok(t.ultArma)?t.ultArma:t.fi.armas.filter(ok)[0]||null}
/* quem pode atacar com a reação por ordem (Ataque Comandado) e com o quê */
function armaComandada(o,t){var A=o.fi.armas.filter(function(a){return temArma(o,a)&&alcanca(o,t,a)});return A.filter(function(a){return !a.distancia})[0]||A[0]||null}
function manobraMenu(u,k,L,item,secM){var M=MANOBRAS[k],n=u.rec.superioridade||0,d=dadoDe(u),op={sec:secM,custo:'b',ic:'espada'},semDado='Sem dados de superioridade.',semB='A ação bônus já foi usada neste turno.';
 function gasta(){u.rec.superioridade--;painel(u)}
 function poeItem(det,alvos,msg,t,prev,faz,semAlvo){var ok=n>0&&u.bonus&&alvos.length>0&&podeAgir(u);L.push(item(M.nome,'d'+d+' '+det,ok,function(){entraModo({tipo:'alvo',nome:M.nome,alvos:alvos,msg:msg,prevDe:prev,faz:faz})},!n?semDado:!u.bonus?semB:!alvos.length?semAlvo:t,op))}
 var inim=U.filter(function(o){return o.team!==u.team&&!o.morto&&o.hp>0&&!ocultoDe(o,u.team)&&!dentro(o)}),meus=U.filter(function(o){return o!==u&&o.team===u.team&&!o.morto&&!o.familiar&&!dentro(o)});
 if(k==='ataque-finta')poeItem('vantagem · no dano',inim.filter(function(o){return R5.adjacente(u,o,altura(u),altura(o))}),'Quem '+u.name+' engana?','Ação bônus: vantagem no próximo ataque contra um alvo a 1,5 m neste turno, e o dado no dano.',function(){return 'vantagem no próximo ataque, +1d'+d+' no dano'},function(t){u.bonus=false;u.ef.finta={alvo:t,dado:d,turno:u.turnoNum};gasta();log('<b>'+u.name+'</b> finta contra '+t.name+': vantagem no próximo ataque.');menu()},'Ninguém a 1,5 m.');
 else if(k==='reuniao')poeItem('+ Carisma de PV temporários',meus.filter(function(o){return R5.distPes3(u,o,altura(u),altura(o))<=60}),'Quem '+u.name+' anima?','Ação bônus: um aliado a até 18 m que vê ou ouve ganha PV temporários.',function(){return '1d'+d+' + Carisma de PV temporários'},function(t){u.bonus=false;gasta();var r=R5.d(d),v=Math.max(0,r+R5.mod(u.fi.atr.car));fx('reforco',pes(t),{tinta:'#9fe0ff'});log('<b>'+u.name+'</b> reúne '+t.name+'.');poePVT(t,v,null,'Reunir');orderBar();menu()},'Nenhum aliado a 18 m.');
 else if(k==='troca')poeItem('troca de lugar · +CA',u.mov>=1&&!u.ef.agarrado?meus.filter(function(o){return consciente(o)&&podeAgir(o)&&!o.ef.agarrado&&R5.adjacente(u,o,altura(u),altura(o))}):[],'Com quem '+u.name+' troca?','Gasta 1,5 m de deslocamento: troca de lugar com um aliado a 1,5 m, sem provocar ataques, e um dos dois soma o dado à CA.',function(){return '+1d'+d+' na CA de um dos dois'},function(t){acao(function(){return trocaTatica(u,t,d)})},'Precisa de 1,5 m de deslocamento e de um aliado a 1,5 m.');
 else if(k==='atacar-a-distancia')u.fi.armas.filter(function(a){return (a.arremessada||(a.distancia&&a.consome))&&temArma(u,a)}).forEach(function(a){var al=inim.filter(function(o){return alcanca(u,o,a)});poeItem(a.nome.toLowerCase()+' · no dano',al,'Em quem '+u.name+' arremessa?','Ação bônus: arremessa a arma e soma o dado ao dano.',function(t){return chanceTxt(u,t,a)},function(t){u.bonus=false;gasta();acao(function(){return atacar(u,t,a,{titulo:u.name+' · Lançamento Rápido',semManobra:1,extras:[{nome:'Lançamento Rápido',e:'1d'+d,tipo:a.tipo}]})})},'Ninguém ao alcance do arremesso.')});
 else if(k==='agarrar-golpe'){var g=u.agarraGolpe,al=g&&g.turno===u.turnoNum&&!g.alvo.morto&&g.alvo.hp>0&&!g.alvo.ef.agarrado&&tamN(g.alvo)<=tamN(u)+1&&R5.adjacente(u,g.alvo,altura(u),altura(g.alvo))&&maosLivres(u)>=1?[g.alvo]:[];
  poeItem('agarra · soma no teste',al,'Agarrar quem acabou de acertar.','Ação bônus, depois de acertar com arma corpo a corpo: tenta agarrar, somando o dado ao Atletismo. Precisa de uma mão livre.',function(t){return 'Atletismo +1d'+d},function(t){u.bonus=false;u.agarraGolpe=null;gasta();var v=R5.d(d);log('Golpe para Agarrar: +'+v+' no Atletismo.');acao(function(){return agarrar(u,t,v)})},'Primeiro acerte corpo a corpo, com uma mão livre.')}
 else if(k==='ataque-comandado'){var al=meus.filter(function(o){return reacaoLivre(o)&&inim.some(function(t){return !!armaComandada(o,t)})}),ok=n>0&&u.bonus&&podeAtacar(u)&&al.length>0&&podeAgir(u);
  L.push(item(M.nome,'d'+d+' · um aliado ataca',ok,function(){entraModo({tipo:'alvo',nome:M.nome,alvos:al,msg:'Qual aliado ataca?',prevDe:function(o){return 'usa a reação para atacar, +1d'+d+' no dano'},faz:function(o){acao(function(){return comanda(u,o,d)})}})},!n?semDado:!u.bonus?semB:!podeAtacar(u)?'Troca um dos ataques da ação Atacar: não sobrou nenhum.':!al.length?'Nenhum aliado com a reação e um inimigo ao alcance.':'Troca um ataque seu e a ação bônus: o aliado ataca com a reação.',{sec:secM,custo:'a',ic:'espada'}))}}
async function comanda(u,o,d){var T=U.filter(function(t){return t.team!==u.team&&!t.morto&&t.hp>0&&!ocultoDe(t,u.team)&&!dentro(t)&&!!armaComandada(o,t)});if(!T.length)return;var t=reaTeste?T[0]:await alvoJunto(T,'Ataque Comandado','Quem '+o.name+' ataca?');if(!t)return;var a=armaComandada(o,t);consomeAtaque(u);u.bonus=false;u.rec.superioridade--;o.reacao=false;orderBar();painel(u);log('<b>'+u.name+'</b> comanda '+o.name+' a atacar '+t.name+'.');await atacar(o,t,a,{titulo:o.name+' · Ataque Comandado',semManobra:1,extras:[{nome:'Ataque Comandado',e:'1d'+d,tipo:a.tipo}]})}
async function trocaTatica(u,o,d){var a={x:u.x,z:u.z},b={x:o.x,z:o.z},aU=auraAntes(u),aO=auraAntes(o);u.mov-=1;u.rec.superioridade--;[[u,b],[o,a]].forEach(function(p){var c=p[0],q=p[1];c.x=c.px=q.x;c.z=c.pz=q.z;c.py=H(q.x,q.z);fx('reforco',pes(c),{tinta:'#9fe0ff'})});cacheCam={k:'',c:null};log('<b>'+u.name+'</b> troca de lugar com '+o.name+'.');checaVisao();checaAgarres();await chegaDeLonge(u,a,aU);await chegaDeLonge(o,b,aO);
 var q=await escolheOpcaoR('Troca Tática','Quem soma o dado à CA?',[{v:'eu',rot:u.name},{v:'ele',rot:o.name}]),t=q==='ele'?o:u,v=R5.d(d);poeEf(t,'trocaCA',{n:v,fonte:u,dur:{n:1,u:u,quando:'inicio'}},true);flutua(t,'+'+v+' CA','#9fe0ff');log(t.name+' soma '+v+' à CA até o próximo turno de '+u.name+'.');painel(u);painel(o)}
/* Ataque de Manobra: o aliado gasta a reação e anda até metade do deslocamento, sem provocar o alvo do golpe */
async function manobraAliado(u,t){var al=U.filter(function(o){return o!==u&&o.team===u.team&&reacaoLivre(o)&&!o.familiar&&!o.ef.agarrado});if(!al.length){log('Ataque de Manobra: nenhum aliado com a reação livre.');return}var o=reaTeste?al[0]:await alvoJunto(al,'Ataque de Manobra','Qual aliado anda?');if(!o)return;
 await passoReacao(o,Math.floor(casas(o)/2),'Ataque de Manobra','manobrado',{alvo:t})}
/* gasta a reação e anda até n casas na hora (Ataque de Manobra, Manto da Inspiração, Floreio Móvel). ef: o efeito que vale só durante o passo (quem ele não provoca; sem ef, provoca como qualquer um); so: que casas servem */
async function passoReacao(o,n,titulo,ef,val,so){if(!reacaoLivre(o)||deslocPes(o)<=0||o.ef.agarrado)return;var mv=o.mov;o.mov=n;var cam=caminhosDe(o),eu=chave(o.x,o.z),ks=Object.keys(cam).filter(function(k){var q=k.split(',');return k!==eu&&!cam[k].testes&&!cam[k].fogo&&!occ(+q[0],+q[1])&&(!so||so(+q[0],+q[1]))});
 var k=ks.length?await escolheCasaR(ks.concat([eu]),titulo,'Para onde '+o.name+' anda, com a reação? Toque na casa dele para ficar.'):eu;
 if(k!==eu){var e0=ef&&o.ef[ef];o.reacao=false;orderBar();if(ef)o.ef[ef]=val;log('<b>'+o.name+'</b> se reposiciona ('+titulo+').');await andar(o,cam[k]);if(e0)o.ef[ef]=e0;else if(ef)delete o.ef[ef]}o.mov=mv;painel(o)}
/* estilo Combate Desarmado: no começo de cada turno, 1d4 contundente numa criatura agarrada por ele */
async function apertaAgarrado(u){var ag=arrastando(u).filter(function(o){return o.hp>0});if(!ag.length)return;var o=await alvoJunto(ag,'Combate Desarmado','Quem ele aperta?');if(!o)return;
 var d=R5.d(4);fx('golpe',peito(o));log('<b>'+u.name+'</b> aperta <b>'+o.name+'</b>, que está agarrad'+oa(o)+': '+d+' de dano contundente (Combate Desarmado).');await dano(o,d,'contundente',u,{comArma:true})}
function rolaDeNovo(u,rr){var troc=[];rr.faces.forEach(function(fc){if(fc.v<=2){var v=R5.d(fc.f);troc.push(fc.v+'→'+v);rr.total+=v-fc.v;fc.v=v}});if(troc.length){rr.texto+=' (Armas Grandes: '+troc.join(', ')+')'}return rr}
/* Ataque de Varredura: golpe corpo a corpo; outra criatura a 1,5 m do alvo, ao alcance da arma, que a mesma jogada também acertaria. O dado é o dano dela (não soma no alvo) */
function varreduraPega(u,t,arma,dist,tot){return dist?[]:U.filter(function(o){return o!==u&&o!==t&&o.team!==u.team&&!o.morto&&o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&R5.adjacente(o,t,altura(o),altura(t))&&alcanca(u,o,arma)&&tot>=ca(o)})}
async function manobraEfeito(u,t,k,arma,varre){var cd=u.fi.cdManobra,nome=MANOBRAS[k].nome,ate={n:1,u:u,quando:'fim'};painel(u);
 if(k==='ataque-manobra'){await manobraAliado(u,t);return}
 if(k==='ataque-varredura'){var o=await alvoJunto(varre,nome,'Quem mais o golpe pega?');if(!o)return;var d=R5.d(dadoDe(u));log(nome+': o golpe também pega <b>'+o.name+'</b>: '+d+' de dano '+arma.tipo+'.');fx('golpe',peito(o));await dano(o,d,arma.tipo,u,{comArma:true});return}
 if(t.morto||t.hp<=0)return;
 if(k==='ataque-desarmar'){var w=armaDesarmavel(t);if(!w){log(nome+': '+t.name+' não segura uma arma que possa cair.');return}if(await salvaguarda(t,'for',cd,t.name+': salvaguarda contra '+nome)){flutua(t,'resistiu','#d8d4ee');return}largaArma(t,w);flutua(t,'desarmad'+oa(t),'#ffd08a');log('<b>'+t.name+'</b> larga '+w.nome.toLowerCase()+' no chão.');painel(t);return}
 if(k==='ataque-distracao'){poeEf(t,'distraido',{fonte:u,dur:{n:1,u:u}},true);flutua(t,'distraíd'+oa(t),'#ffd08a');log(nome+': o próximo aliado que atacar '+t.name+' tem vantagem.');return}
 var grande=B5.tamN(t.fi)>B5.TAM.G;
 if((k==='ataque-derrubar'||k==='ataque-empurrar')&&grande){log(nome+': '+t.name+' é grande demais.');return}
 var atr=k==='ataque-derrubar'||k==='ataque-empurrar'?'for':'sab';
 var ok=await salvaguarda(t,atr,cd,t.name+': salvaguarda contra '+nome);
 if(ok){flutua(t,'resistiu','#d8d4ee');return}
 if(k==='ataque-derrubar')poeEf(t,'caido',{});
 else if(k==='ataque-empurrar')await empurraCasas(u,t,3,nome);
 else if(k==='ataque-ameacador'){poeEf(t,'amedrontado',{fonte:u,dur:ate});log(t.name+' fica amedrontad'+oa(t)+' até o fim do próximo turno de '+u.name+'.')}
 else{poeEf(t,'provocado',{fonte:u,dur:ate},true);flutua(t,'provocad'+oa(t),'#ffb070');log(t.name+' é provocad'+oa(t)+': desvantagem para atacar outros que não '+u.name+', até o fim do próximo turno '+(fem(u)?'dela':'dele')+'.')}}
function proxGolpeVale(u,arma,ehDist){var p=u.ef.proxGolpe;if(!p||arma.magia)return null;return p.arma==='qualquer'||(p.arma==='dist')===!!ehDist?p:null}
async function proxGolpeEfeito(u,t,p){delete u.ef.proxGolpe;var fica=null;fx('reforco',peito(t),{tinta:PROX_TINTA[p.efeito]});
 if(p.efeito==='empurra'){log('Um trovão se ouve a 90 m.');if(!t.morto&&t.hp>0){var ok=await salvaguarda(t,'for',p.cd,t.name+': salvaguarda de Força contra '+p.nome);if(!ok){await empurraCasas(u,t,2,p.nome);if(!t.morto)poeEf(t,'caido',{})}else flutua(t,'resistiu','#d8d4ee')}}
 else if(p.efeito==='espinhos'){var pegos=U.filter(function(o){return !o.morto&&!dentro(o)&&(o===t||R5.dist(o.x,o.z,t.x,t.z)<=1)}),rr=R5.rolar(p.area);fx('gelo_hit',noChao(t.x,t.z),{tinta:'#b8e070'});
  await mostra({titulo:p.nome+': '+pegos.length+' em volta',linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' perfurante (metade se passar)',fim:rr.total,cls:'dn'}]});
  log(p.nome+': espinhos explodem em volta de '+t.name+', '+rr.texto+' = '+rr.total+' perfurante ('+nomes(pegos)+').');
  for(var i=0;i<pegos.length;i++){var o=pegos[i];if(o.morto)continue;var okE=await salvaguarda(o,'des',p.cd,o.name+': salvaguarda de Destreza contra os espinhos');await dano(o,okE?Math.floor(rr.total/2):rr.total,'perfurante',u)}}
 else if(!t.morto&&t.hp>0){
  if(p.efeito==='queimando'){fica='queimando';poeEf(t,'queimando',{fonte:u,conc:true,gat:{quando:'inicio',dano:p.dur,tipo:'fogo',nome:p.nome},salva:{atr:'con',cd:p.cd,quando:'inicio',nome:p.nome}},true);flutua(t,'em chamas','#ffb060');log(t.name+' pega fogo: no começo de cada turno, '+p.dur+' de fogo e salvaguarda de Constituição para apagar. Uma ação de quem está a 1,5 m também apaga.')}
  else if(p.efeito==='cego'){var okC=await salvaguarda(t,'con',p.cd,t.name+': salvaguarda de Constituição contra '+p.nome);if(!okC){fica='cego';poeEf(t,'cego',{fonte:u,conc:true,salva:{atr:'con',cd:p.cd,quando:'fim',nome:p.nome}},true);flutua(t,'cego','#fff0b0');log(t.name+' fica cego: no fim de cada turno dele, Constituição (CD '+p.cd+') para voltar a enxergar.')}else flutua(t,'resistiu','#d8d4ee')}
  else if(p.efeito==='marca'){fica='brilha';poeEf(t,'brilha',{fonte:u,conc:true});fx('reforco',peito(t),{tinta:'#ffe08a'});flutua(t,'marcado','#ffe08a');log(t.name+' brilha: não pode se beneficiar de invisibilidade enquanto durar '+p.nome+'.')}
  else if(p.efeito==='medo'){var okM=await salvaguarda(t,'sab',p.cd,t.name+': salvaguarda de Sabedoria contra '+p.nome);if(!okM){fica='amedrontado';poeEf(t,'amedrontado',{fonte:u,conc:true,colerica:{cd:p.cd}});log(t.name+' pode usar a ação para um teste de Sabedoria contra a CD '+p.cd+' e vencer o medo.')}else flutua(t,'resistiu','#d8d4ee')}
  else if(p.efeito==='vinhas'){if(t.ef.impedido)log(t.name+' já está impedid'+oa(t)+': as vinhas não fazem mais nada.');else{var okV=await salvaguarda(t,'for',p.cd,t.name+': salvaguarda de Força contra as vinhas',B5.tamN(t.fi)>=B5.TAM.G?{pos:['Grande ou maior']}:null);
   if(!okV){fica='impedido';poeEf(t,'impedido',{fonte:u,conc:true,vinhas:{cd:p.cd},gat:{quando:'inicio',dano:p.dur,tipo:'perfurante',nome:p.nome}});log('Vinhas prendem '+t.name+': '+p.dur+' perfurante no começo de cada turno. Ação de Força (CD '+p.cd+'), dele ou de quem está a 1,5 m, solta.')}else flutua(t,'resistiu','#d8d4ee')}}}
 if(fica&&u.conc&&u.conc.magia===p.id){u.conc.efeito=fica;u.conc.alvos=[t]}else if(u.conc&&u.conc.magia===p.id)u.conc=null;painel(u)}
/* Raio do Caos: 2d8 + 1d6; o tipo sai de um dos d8 (quem conjura escolhe entre os dois); d8 iguais: salta para outra criatura a até 9 m do alvo, com outro ataque (cada criatura uma vez só) */
var CAOS_TIPO=[null,'ácido','frio','fogo','energia','elétrico','veneno','psíquico','trovejante'];
async function raioCaos(u,mg,arma,alvo){var ja=[u],t=alvo,n=0;
 while(t&&n<20){n++;ja.push(t);var salta=false,tipoC=null;
  var res=await atacar(u,t,arma,{titulo:u.name+' · '+mg.nome+(n>1?' (salto '+(n-1)+')':''),extras:[{nome:'Raio do Caos',e:mg.caos,tipo:'fogo',caos:1}],
   aposRolar:async function(partes,crit){var f=partes[0].faces,a=f[0].v,b=f[1].v,ops=a===b?[CAOS_TIPO[a]]:[CAOS_TIPO[a],CAOS_TIPO[b]];
    tipoC=ops.length>1?await escolheOpcaoR(mg.nome,'Os d8 deram '+a+' e '+b+': que tipo de dano?',ops.map(function(x,i){return {v:x,rot:cap(x)+' (d8 '+(i?b:a)+')',ic:ORBE_IC[x]||'magia'}})):ops[0];
    partes.forEach(function(p,i){if(i===0||p.caos)p.tipo=tipoC});salta=a===b;
    log(mg.nome+': d8 '+a+' e '+b+' → '+tipoC+(salta?'; os d8 empataram: o raio vai saltar':'')+'.')}});
  if(!res.acerto||!salta)return;
  var de=t,cand=U.filter(function(o){return !o.morto&&o.hp>0&&!dentro(o)&&ja.indexOf(o)<0&&o.team!==u.team&&!ocultoDe(o,u.team)&&R5.distPes3(de,o,altura(de),altura(o))<=30&&linhaDeVisao(de,o)});
  if(!cand.length){log('O Raio do Caos não tem para onde saltar (nenhum inimigo a até 9 m de '+de.name+').');return}
  t=cand.length===1||reaTeste?cand[0]:await escolheAlvoR(cand,mg.nome+': o raio salta','Escolha outra criatura a até 9 m de '+de.name+' (novo ataque).');
  if(t){await tiro('magia',peito(de),peito(t));olhar(u,t)}}}
/* Sussurros Dissonantes: quem falhou usa a reação (se tiver) para correr o máximo que pode para longe de quem conjurou, sem entrar em fogo, queda ou água */
async function fogeSussurros(u,o){
 if(!o.reacao||o.ef.semReacao||o.ef.chicote||!podeAgir(o)||dentro(o)){log(o.name+' não tem reação para fugir.');return}
 var movEra=o.mov;o.mov=casas(o);if(!o.mov){o.mov=movEra;log(o.name+' não consegue se mover.');return}
 var mel=caminhoParaLonge(o,u);
 o.reacao=false;orderBar();
 if(!mel){o.mov=movEra;log(o.name+' não tem para onde fugir.');return}
 log(o.name+' usa a reação para fugir de '+u.name+' (Sussurros Dissonantes).');flutua(o,'foge!','#c9b0f0');
 await andar(o,mel);o.mov=movEra;painel(o)}
/* Raio de Bruxa: a ação de quem conjurou causa 1d12 elétrico automático no alvo (a até 9 m, sem cobertura total) */
function raioBruxaAlvo(u){var c=u.conc;if(!c||c.efeito!=='raioBruxa')return null;var a=c.alvos[0];return a&&!a.morto&&a.hp>0&&a.ef.raioBruxa?a:null}
function raioBruxaAlcanca(u,a){return R5.distPes3(u,a,altura(u),altura(a))<=MG['raio-bruxa'].alcance&&!dentro(a)&&linhaDeVisao(u,a)}
async function manterRaioBruxa(u){var a=raioBruxaAlvo(u),mg=MG['raio-bruxa'];if(!a)return;a.ef.raioBruxa.turno=u.turnoNum;olhar(u,a);await gesto(u);
 var tv=tiro('magia',peito(u),peito(a));await tv;fx('choque',peito(a),{tinta:'#fff08a'});var rr=R5.rolar(mg.raioBruxa);
 await mostra({titulo:u.name+' · Raio de Bruxa → '+a.name,linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' elétrico (automático)',fim:rr.total,cls:'dn'}]});
 log('<b>'+u.name+'</b> mantém o Raio de Bruxa em '+a.name+': '+rr.texto+' = '+rr.total+' elétrico.');await dano(a,rr.total,'elétrico',u)}
/* fim de turno: o Raio de Bruxa acaba se quem conjurou usou a ação em outra coisa, ou se o alvo saiu do alcance ou ficou atrás de cobertura total */
function confereRaioBruxa(fimDe){U.forEach(function(u){if(!u.conc||u.conc.efeito!=='raioBruxa')return;var a=u.conc.alvos[0];
 if(!a||a.morto||a.hp<=0||!a.ef.raioBruxa){fimConc(u,null);return}
 if(fimDe===u&&!u.acao&&a.ef.raioBruxa.turno!==u.turnoNum){fimConc(u,'usou a ação em outra coisa');return}
 if(!raioBruxaAlcanca(u,a))fimConc(u,a.name+' saiu do alcance (ou da vista) do raio')})}
/* ações para se livrar: apagar as chamas (o alvo ou quem está a 1,5 m), vencer o medo (o próprio), soltar das vinhas (o próprio ou a 1,5 m) */
function itensLivrar(u,L,acaoOk,semA){itemQueimaTeia(u,L);var perto=U.filter(function(o){return !o.morto&&(o===u||R5.adjacente(u,o,altura(u),altura(o)))});
 perto.filter(function(o){return o.ef.caustico}).forEach(function(o){L.push(item('Raspar o ácido',o===u?'de si':o.name,acaoOk,function(){gastaAcao(u);var f=o.ef.caustico.fonte;tiraEf(o,'caustico','<b>'+u.name+'</b> raspa o ácido'+(o===u?'':' de '+o.name)+'.');if(f&&f.conc&&f.conc.efeito==='caustico'){f.conc.alvos=f.conc.alvos.filter(function(a){return a!==o});if(!f.conc.alvos.length){f.conc=null;log('Ninguém mais está coberto: a Infusão Cáustica termina.')}}menu()},acaoOk?'Ação: tira o ácido (não sofre mais o dano no começo do turno).':semA,{sec:'Movimento',custo:'a',ic:'pocao'}))});
 perto.filter(function(o){return o!==u&&o.ef.incapacitado&&o.ef.incapacitado.padrao&&!ocultoDe(o,u.team)}).forEach(function(o){L.push(item('Sacudir',o.name,acaoOk,function(){gastaAcao(u);fimPadrao(o,'<b>'+u.name+'</b> sacode '+o.name+': '+(fem(o)?'ela':'ele')+' acorda do Padrão Hipnótico.');menu()},acaoOk?'Ação: acaba o Padrão Hipnótico em quem está adjacente.':semA,{sec:'Movimento',custo:'a',ic:'olho'}))});
 perto.filter(function(o){return o.ef.queimando}).forEach(function(o){L.push(item('Apagar as chamas',o===u?'em si':o.name,acaoOk,function(){gastaAcao(u);tiraEf(o,'queimando','<b>'+u.name+'</b> apaga as chamas'+(o===u?'':' de '+o.name)+'.');menu()},acaoOk?'Ação: a Destruição Lancinante termina.':semA,{sec:'Movimento',custo:'a',ic:'fogo'}))});
 if(u.ef.amedrontado&&u.ef.amedrontado.colerica){var cdC=u.ef.amedrontado.colerica.cd,bS=R5.mod(u.fi.atr.sab);L.push(item('Vencer o medo','Sabedoria '+R5.sinal(bS)+' · CD '+cdC,acaoOk,function(){gastaAcao(u);acao(async function(){var r=rolaTeste(u,'sab'),tot=r.v+bS,ok=tot>=cdC;await mostra({titulo:u.name+' tenta vencer o medo',linhas:[{rot:'Sabedoria',chips:chipsD20(r),resto:R5.sinal(bS)+' = '+tot+' contra CD '+cdC,fim:ok?'venceu':'falhou',cls:ok?'ok':'no'}]});
   log('<b>'+u.name+'</b> tenta vencer o medo: Sabedoria '+txtTeste(u,r,'sab',bS)+' contra CD '+cdC+' → '+(ok?'consegue':'não consegue')+'.');if(ok)tiraEf(u,'amedrontado',u.name+' não está mais amedrontad'+oa(u)+'.')})},acaoOk?chanceTeste(bS,cdC,vantTeste(u,'sab'))+'% de vencer (teste de Sabedoria contra a CD da Destruição Colérica).':semA,{sec:'Movimento',custo:'a',ic:'olho'}))}
 perto.filter(function(o){return o.ef.impedido&&o.ef.impedido.armadilha}).forEach(function(o){var cdA=o.ef.impedido.armadilha.cd,bA=perDe(u,'arcanismo');L.push(item('Desfazer a armadilha',o===u?'Arcanismo '+R5.sinal(bA)+' · CD '+cdA:o.name,acaoOk,function(){gastaAcao(u);acao(async function(){var r=rolaTeste(u,'int'),tot=r.v+bA,ok=tot>=cdA;
   await mostra({titulo:u.name+' mexe na Armadilha',linhas:[{rot:'Arcanismo',chips:chipsD20(r),resto:R5.sinal(bA)+' = '+tot+' contra CD '+cdA,fim:ok?'soltou':'falhou',cls:ok?'ok':'no'}]});log('<b>'+u.name+'</b> mexe na Armadilha'+(o===u?'':' de '+o.name)+': Arcanismo '+txtTeste(u,r,'arcanismo',bA)+' contra CD '+cdA+' → '+(ok?'desfaz':'não desfaz')+'.');if(ok)tiraEf(o,'impedido')})},acaoOk?chanceTeste(bA,cdA,vantTeste(u,'int'))+'% de soltar (teste de Inteligência com Arcanismo).':semA,{sec:'Movimento',custo:'a',ic:'recua'}))});
 perto.filter(function(o){return o.ef.impedido&&o.ef.impedido.vinhas&&(o===u||!o.ef.impedido.vinhas.so)}).forEach(function(o){var cdV=o.ef.impedido.vinhas.cd,bF=R5.mod(u.fi.atr.for);L.push(item(o.ef.impedido.vinhas.teia?'Soltar da teia':o.ef.impedido.vinhas.garra?'Soltar da garra':'Soltar das vinhas',o===u?'Força '+R5.sinal(bF)+' · CD '+cdV:o.name,acaoOk,function(){gastaAcao(u);acao(function(){return puxaVinhas(u,o)})},acaoOk?chanceTeste(bF,cdV,vantTeste(u,'for'))+'% de soltar (teste de Força).':semA,{sec:'Movimento',custo:'a',ic:'recua'}))})}
/* Força contra a CD para soltar alguém das vinhas (Enredar, Golpe Enredante) ou soltar-se da teia; quem chama gasta a ação */
async function puxaVinhas(u,o){var v=o.ef.impedido.vinhas,oq=v.teia?'a teia':v.garra?'a garra':'as vinhas',b=R5.mod(u.fi.atr.for),r=rolaTeste(u,'for'),tot=r.v+b,ok=tot>=v.cd;
 await mostra({titulo:u.name+' puxa '+oq,linhas:[{rot:'Força',chips:chipsD20(r),resto:R5.sinal(b)+' = '+tot+' contra CD '+v.cd,fim:ok?'soltou':'falhou',cls:ok?'ok':'no'}]});
 log('<b>'+u.name+'</b> puxa '+oq+(o===u?'':' de '+o.name)+': Força '+txtTeste(u,r,'for',b)+' contra CD '+v.cd+' → '+(ok?'solta':'não solta')+'.');if(ok){if(v.garra){var ga=garraDe(o.ef.impedido.fonte);if(ga){garraSolta(ga,o.name+' está livre da garra.');return}}tiraEf(o,'impedido',o.name+' está livre d'+oq+'.')}}
async function expulsar(u){u.rec.canalizar--;await expulsaTipos(u,'Expulsar Mortos-Vivos',function(o){return tipoEh(o,'morto')},{destroi:u.fi.destroi})}
/* o turno de quem está expulso: "must spend its turns trying to move as far away from you as it can ... For its action, it can use only the Dash action or try to escape from an effect that prevents it from moving.
   If there's nowhere to move, the creature can use the Dodge action" */
async function fugir(u){var f=u.ef.expulso.fonte;if(u.ef.caido&&podeLevantar(u))levanta(u);
 if(u.acao&&casas(u)<=0){var iv=u.ef.impedido;if(u.ef.agarrado){u.acao=false;await escapar(u)}else if(iv&&iv.teia){u.acao=false;await rompeTeia(u)}else if(iv&&iv.vinhas){u.acao=false;await puxaVinhas(u,u)}if(u.morto||u.hp<=0)return}
 var disp=u.acao;if(disp)u.mov+=casas(u);var mel=caminhoParaLonge(u,f);
 if(mel){if(disp){u.acao=false;u.disparadas=(u.disparadas||0)+1}log('<b>'+u.name+'</b> foge apavorad'+oa(u)+' de '+f.name+'.');await andar(u,mel)}
 else if(disp){u.acao=false;u.ef.esquiva={};log('<b>'+u.name+'</b> não tem para onde fugir de '+f.name+' e se esquiva.')}
 cacheCam={k:'',c:null}}

/* ======================================================= IA simples (Agir sozinho)
   Continua o turno de onde ele está: usa só a ação, os ataques, a ação bônus e o deslocamento
   que sobraram (o mestre pode ter agido antes). Não mira em quem está escondido. */
var auto=false;
async function ia(u){
 if(ativo!==u)return;
 if(u._ia===u.turnoNum){agenda(function(){return proximoTurno(u)},200);return}
 u._ia=u.turnoNum;busy=true;desenhaMenu();
 try{await iaTurno(u)}catch(e){console.error(e);log('Erro: '+e.message)}
 agenda(function(){return proximoTurno(u)},400);
}
function fora(u){return u.hp<=0||u.morto||!podeAgir(u)}
function temFuga(u){var b=u.fi.bonus||[];return b.some(function(k){return /^(agil|astuta)_(desengajar|esconder)$/.test(k)})}
function iaVisiveis(u){return inimigos(u).filter(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&!enfeiticadoPor(u,o)})}
function iaArma(u,alvo){var lista=u.fi.armas.filter(function(a){return alcanca(u,alvo,a)});if(!lista.length)return null;
 /* Teia: de longe, prende antes de morder */
 var tw=lista.filter(function(a){return a.teia})[0];if(tw&&!R5.adjacente(u,alvo,altura(u),altura(alvo)))return tw;lista=lista.filter(function(a){return !a.teia})||lista;if(!lista.length)return tw||null;var corpo=lista.filter(function(a){return !a.distancia})[0];return corpo&&R5.adjacente(u,alvo,altura(u),altura(alvo))?corpo:lista[0]}
function iaAlvo(u){var c=iaVisiveis(u).filter(function(o){return iaArma(u,o)});var dI=u.ef.duelo&&u.ef.duelo.fonte;c.sort(function(a,b){return (b===dI?1:0)-(a===dI?1:0)||(a.ef.santuario?1:0)-(b.ef.santuario?1:0)||a.hp-b.hp});return c[0]||null}
/* para onde andar: ao lado do inimigo mais fraco que alcança; com arma de distância, uma casa com
   linha de visão dentro do alcance normal (de preferência no alto). Se todos estão escondidos,
   vai para onde foram vistos pela última vez. */
function iaDestino(u){var cs=caminhosDe(u),vis=iaVisiveis(u),fant=!vis.length;
 var alvos=fant?inimigos(u).filter(function(o){return o.hp>0&&o.ef.escondido&&!enfeiticadoPor(u,o)}).map(function(o){return {x:o.ef.escondido.x,z:o.ef.escondido.z,hp:o.hp,alt:o.alt}}):vis;
 if(!alvos.length)return null;var dist=u.fi.armas.filter(function(a){return a.distancia&&!a.teia&&temArma(u,a)})[0],best=null,bs=1e9;
 for(var k in cs){var c=cs[k];if(!c.custo)continue;var p=k.split(','),x=+p[0],z=+p[1],h=H(x,z),pen=(c.testes?3:0)+(c.fogo?4:0)+(c.queda?2:0)+(info(x,z).agua?4:0)+c.custo*.01,sc,perto=Math.min.apply(null,alvos.map(function(o){return R5.dist(x,z,o.x,o.z)}));
  if(dist&&!fant){var ok=alvos.filter(function(o){return R5.distPes3({x:x,z:z},o,h,altura(o))<=dist.distancia[0]&&visaoDe(u,x,z,u.alt,o.x,o.z,o.alt,false)>0});sc=ok.length?-h-ok.length*.1+pen:50+perto+pen}
  else{var adj=alvos.filter(function(o){return R5.adjacente({x:x,z:z},o,h,H(o.x,o.z))});sc=adj.length?-10+Math.min.apply(null,adj.map(function(o){return o.hp}))*.01+pen:perto+pen}
  if(sc<bs){bs=sc;best=c}}
 return best}
async function iaTurno(u){
 if(!podeAgir(u))return;
 if(u.dentroDe&&u.mov>=1)saiDoCorpo(u);
 if(u.subterraneo){if(podeSairTerra(u))saiTerra(u);else return}
 if(u.ef.fantasma&&u.ef.fantasma.ameaca&&u.acao&&!iaAlvo(u)){u.acao=false;await examinaIlusao(u);if(u.morto||u.hp<=0)return}
 /* engolido: cego, ataca quem o engoliu (corpo a corpo) */
 if(u.engolidoPor){var en=u.engolidoPor;while(podeAtacar(u)&&!en.morto&&!fora(u)){var ae2=u.fi.armas.filter(function(a){return alcanca(u,en,a)})[0]||(alcanca(u,en,desarmadoDe(u))?desarmadoDe(u):null);if(!ae2)break;consomeAtaque(u,ae2);await atacar(u,en,ae2)}return}
 if(u.fi.tinta&&u.rec.tinta>0&&u.acao&&M[u.x][u.z].water&&u.hp<=u.hpMax/2){gastaAcao(u);soltaTinta(u)}   /* polvo ferido: solta a tinta e segue o turno sem a ação */
 if(u.fi.engolir&&u.acao&&engolivel(u).length){var eg2=engolivel(u).sort(function(a,b){return a.hp-b.hp});await engolir(u,eg2[0]);if(fora(u))return;await iaBonus(u);return}
 /* estirge grudada: fica drenando; solta se o alvo caiu (não tem mais o que drenar) */
 if(u.gruda){var gt=u.gruda.alvo;if(gt.hp<=0&&u.mov>=1){u.mov-=1;soltaEstirge(u,'<b>'+u.name+'</b> se solta de '+gt.name+', que caiu (gasta 1,5 m).')}else return}
 if(podeLevantar(u))levanta(u);
 var cpI=chaoPerto(u)[0];if(cpI&&u.interacao){u.interacao=false;pega(u,cpI)}
 if(u.ef.agarrado&&u.acao&&!iaAlvo(u)){u.acao=false;await escapar(u);if(fora(u))return}
 /* preso na teia ou nas vinhas e sem ninguém ao alcance: usa a ação para se soltar (Força), em vez de ficar parado */
 var iv=u.ef.impedido;if(iv&&(iv.vinhas||iv.teia)&&u.acao&&!iaAlvo(u)){u.acao=false;await (iv.teia?rompeTeia(u):puxaVinhas(u,u));if(fora(u))return}
 if(podeAtacar(u)){var t=iaAlvo(u);
  if(!t&&u.mov>0){var d=iaDestino(u);if(d){await andar(u,d);if(fora(u))return}t=iaAlvo(u)}
  while(t&&podeAtacar(u)){var ar=iaArma(u,t);consomeAtaque(u,ar);await atacar(u,t,ar,{daAcao:1});if(fora(u))return;t=iaAlvo(u)}}
 else if(u.mov>0&&!escondido(u)&&!(u.bonus&&temFuga(u))&&!iaVisiveis(u).some(function(o){return R5.adjacente(o,u,altura(o),altura(u))})){var d2=iaDestino(u);if(d2){await andar(u,d2);if(fora(u))return}}
 /* ninguém à vista, mas alguém escondido por perto: procura (gasta a ação) */
 if(!iaVisiveis(u).length&&(u.acao||u.acaoExtra)&&ocultosPerto(u).length){gastaAcao(u);await procurar(u);if(fora(u))return}
 await iaBonus(u);
}
/* Fuga Ágil do goblin: colado num inimigo, desengaja e recua para longe (de preferência fora
   da vista); solto, vai para um esconderijo ao alcance e se esconde */
async function iaBonus(u){lentoLimita(u);
 if(u.bonus&&podeAgir(u)){var am=armasFrenesi(u)[0],af=am?alvosFrenesi(u,am):[];af.sort(function(a,b){return a.hp-b.hp});if(af.length){await ataqueFrenesi(u,af[0],am,true);if(fora(u))return}}
 if(boteDisponivel(u)){await usaBote(u);if(fora(u))return}
 if(u.furiaPode&&u.bonus&&u.fi.furia){furia(u);var tf=alvosFuria(u);if(!tf.length&&u.mov>0){var df=iaDestino(u);if(df){await andar(u,df);if(fora(u))return}tf=alvosFuria(u)}
  tf.sort(function(a,b){return a.hp-b.hp});if(tf.length){await usaFuria(u,tf[0]);if(fora(u))return}else{u.mov=Math.min(u.mov,u.furiaAtk.base);u.furiaAtk=null}}
 if(!u.bonus||fora(u)||escondido(u))return;var b=u.fi.bonus||[],des=b.indexOf('agil_desengajar')>=0||b.indexOf('astuta_desengajar')>=0,esc=b.indexOf('agil_esconder')>=0||b.indexOf('astuta_esconder')>=0;
 if(!des&&!esc)return;
 var adj=inimigos(u).filter(function(o){return podeAgir(o)&&!ocultoDe(o,u.team)&&R5.adjacente(o,u,altura(o),altura(u))});
 if(adj.length){if(des&&u.mov>0){var rc=iaRecuo(u);if(rc){u.bonus=false;u.ef.desengajou={};log('<b>'+u.name+'</b> desengaja como ação bônus ('+(b.indexOf('agil_desengajar')>=0?'Fuga Ágil':'Ação Ardilosa')+') e recua.');await andar(u,rc)}}return}
 if(!esc)return;
 if(vistoPor(u).length&&u.mov>0){var e=iaEsconderijo(u);if(e){await andar(u,e);if(fora(u))return}}
 if(!vistoPor(u).length){u.bonus=false;await esconder(u)}
}
function iaRecuo(u){var cs=caminhosDe(u),vis=iaVisiveis(u),best=null,bs=-1e9;
 for(var k in cs){var c=cs[k];if(!c.custo||c.testes||c.fogo)continue;var p=k.split(','),x=+p[0],z=+p[1];
  var dm=Math.min.apply(null,vis.map(function(o){return R5.dist(x,z,o.x,o.z)}).concat([99])),sc=Math.min(dm,6)*2-c.custo*.05+(vistoPor(u,{x:x,z:z}).length?0:20)-(dm<=1?30:0)-(M[x][z].water?12:0);
  if(sc>bs){bs=sc;best=c}}
 return best}
function iaEsconderijo(u){var cs=caminhosDe(u),best=null;
 for(var k in cs){var c=cs[k];if(!c.custo||c.testes||c.fogo)continue;var p=k.split(',');if(info(+p[0],+p[1]).agua||vistoPor(u,{x:+p[0],z:+p[1]}).length)continue;if(!best||c.custo<best.custo)best=c}
 return best}

/* ======================================================= menu de turno: lista direta (cada arma, magia e recurso é um item) */
var cmd=$('#cmd'),pilha=[],maisAcoes=false,rearma=null;
function item(rot,dir,ok,fn,dica,o){var it={rot:rot,dir:dir||'',ok:ok!==false,fn:fn,dica:dica||''};if(o)for(var k in o)it[k]=o[k];return it}
function slotsTxt(u,c){return '●'.repeat(Math.max(0,u.slots[c]||0))+'○'.repeat(Math.max(0,(u.slotsMax[c]||0)-(u.slots[c]||0)))}
function slotsPips(u,c){var s='';for(var i=0;i<(u.slotsMax[c]||0);i++)s+='<i class="pip'+(i<(u.slots[c]||0)?' on':'')+'"></i>';return s}
function motivoMagia(u,mg){
 if(dentro(u)&&(mg.alvo==='ponto'||mg.alvo==='direcao'||mg.alvo==='casa'||mg.area))return u.subterraneo?'Debaixo da terra: saia primeiro (1,5 m).':u.dentroDe?'Dentro do corpo de '+u.dentroDe.name+': saia primeiro (1,5 m).':'Engolid'+oa(u)+': só alcança '+u.engolidoPor.name+'.';
 var mSil=motivoConjura(u,mg);if(mSil)return mSil;
 if(kiDaMagia(u,mg.id)&&!circulosPossiveis(u,mg.id).length)return 'Faltam pontos de ki ('+kiDaMagia(u,mg.id)+').';
 if(mg.circ>0&&!circulosPossiveis(u,mg.id).length)return 'Sem espaços de '+(u.fi.pacto||mg.circ)+'º círculo'+(u.fi.pacto?'':' ou maior')+'.';
 if(mg.lamina&&!u.fi.armas.some(function(a){return !a.distancia&&!a.magia&&temArma(u,a)}))return 'Precisa de uma arma corpo a corpo na mão.';
 if(mg.efeito==='shillelagh'&&!armaShillelagh(u))return 'Precisa de um bordão ou de uma clava.';
 if(mg.lugar==='objeto'&&!casasLugar(u,mg).length)return 'Nenhum objeto solto no chão a até 18 m com alguém no caminho (o mestre põe uma pedra em Opções → Pôr objeto).';
 if(mg.tempo==='bonus'){if(!u.bonus)return 'A ação bônus já foi usada.';if(u.magiaAcao)return 'Já conjurou uma magia de círculo com a ação: magia de ação bônus não dá mais neste turno.'}
 else{if(!(u.acao||u.acaoExtraMagia))return 'A ação já foi usada.';if(u.magiaBonus&&mg.circ>0)return 'Depois de uma magia de ação bônus, só truques neste turno.'}
 if(mg.alvo==='ponto'||mg.alvo==='direcao'||mg.alvo==='casa'||mg.alvo==='aoRedor'||(mg.alvo==='lugar'&&casasLugar(u,mg).length)||alvosValidos(u,{tipo:'magia',id:mg.id}).length||(mg.incendeia==='alvo'&&objetosAlcance(u,mg).length))return '';
 if(mg.alvo==='si'&&mg.efeito&&u.ef[mg.efeito])return mg.nome+' já está ativa.';
 if(mg.apoio==='armaMagica')return 'Ninguém ao alcance (toque) com uma arma comum, sem bônus mágico.';
 if(mg.restaura)return 'Ninguém ao alcance (toque) com cegueira, surdez, paralisia, veneno ou doença.';
 if(mg.efeito&&!mg.cura&&(mg.alvo==='aliado'||mg.alvo==='aliados'))return 'Ninguém ao alcance ('+(mg.alcance>5?R5.m(mg.alcance):'toque')+') sem '+mg.nome+'.';
 var alc=' ao alcance ('+(mg.alcance>5?R5.m(mg.alcance):'toque')+').';
 if(mg.alvo==='inimigo'&&inimigos(u).some(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&R5.distPes3(u,o,altura(u),altura(o))<=Math.max(5,mg.alcance)&&!linhaDeVisao(u,o)}))return 'Sem linha de visão: os inimigos ao alcance estão atrás de cobertura.';
 return mg.soHumanoide?'Nenhum humanoide'+alc:mg.soCaido?'Ninguém caído'+alc:mg.cura?'Ninguém ferido'+alc:mg.alvo==='inimigo'?'Nenhum inimigo'+alc:'Ninguém'+alc}
function podeMagia(u,mg){return !motivoMagia(u,mg)}
function dicaMagia(u,mg){return motivoMagia(u,mg)||(mg.nome+' ('+mg.en+')'+(mg.conc?' · concentração':''))}
/* ataques: a ação abre a sequência do Ataque Extra; Velocidade dá um ataque a mais */
function podeAtacar(u){return !u.familiar&&!soUmAtaque(u)&&(u.ataquesRest>0||u.acao||u.acaoExtra)}
/* conta os ataques: no turno (u.atqTurno: o Ataque Descuidado só vale antes do primeiro, e na Lentidão só há um) e desde o fim do turno anterior (u.atacouDesde, da Fúria) */
function contaAtaque(u,alvo){if(u===ativo)u.atqTurno=(u.atqTurno||0)+1;if(alvo&&alvo!==u&&alvo.team!==u.team)u.atacouDesde=true}
/* Lentidão (etapa 9): "não faz mais de um ataque no turno", mesmo com Ataque Extra, e uma ação ou uma ação bônus, não as duas. lentoLimita roda antes de montar o menu
   e antes da ação bônus da IA; quem já gastou a ação ainda pode ganhar outra (Surto de Ação) */
function soUmAtaque(u){return !!u.ef.lentidao&&u===ativo&&u.atqTurno>0}
function lentoLimita(u){if(!u.ef.lentidao||u!==ativo||u.hp<=0)return;var pq=u.name+' está lent'+oa(u)+' (Lentidão): uma ação ou uma ação bônus por turno, não as duas.';
 if(!u.acao&&u.bonus){u.bonus=false;u.lentoAcao=u.turnoNum;log(pq)}else if(u.acao&&!u.bonus&&u.lentoAcao!==u.turnoNum){u.acao=false;log(pq)}}
/* o turno em curso, para o que o livro diz "uma vez por turno" (e não "no seu turno"): Ataque Furtivo, Matador de Colossos, Mão Danosa valem também numa reação no turno de outro */
function turnoId(){return ativo?U.indexOf(ativo)+':'+ativo.turnoNum:'-'}
/* com que armas u atacou pela ação de Atacar neste turno (Artes Marciais, Rajada, Raio Solar, Aparar do Kensei, segunda lâmina psíquica); f filtra os ids */
function usouNaAcao(u,b){var t=u.usouAcao;if(!t||t.turno!==u.turnoNum)t=u.usouAcao={turno:u.turnoNum,ids:[]};t.ids.push(b?b.id:'especial');if(b&&b.id==='desarmado')aparaKensei(u)}
function atacouNaAcao(u,f){var t=u.usouAcao;return !!t&&u===ativo&&t.turno===u.turnoNum&&(f?t.ids.some(f):true)}
/* arma com recarga: um disparo por ação, mesmo com Ataque Extra */
function consomeAtaque(u,arma){var b=arma&&(arma.base||arma);usouNaAcao(u,b);if(u.ataquesRest>0){u.ataquesRest--;if(u.garraRest&&b&&b.fera==='garras')u.garraRest=false;if(u.multiRest&&b){var i=u.multiRest.indexOf(b.id);if(i>=0)u.multiRest.splice(i,1)}}
 else if(u.acao){u.acao=false;u.ataquesRest=arma&&arma.recarga?0:(u.fi.extra||1)-1;if(u.fi.emboscador&&u.turnoNum===1&&!(arma&&arma.recarga)){u.ataquesRest++;u.emboscaExtra=1}u.multiRest=null;if(u===ativo&&u.fi.bard&&u.fi.bard.k==='espadas'&&deslocPes(u)>0){u.mov+=2;log('<b>'+u.name+'</b> avança com a lâmina: +3 m de deslocamento neste turno (Floreio).')}
  if(u.fi.multi){var m=u.fi.multi.slice(),j=b?m.indexOf(b.id):-1;if(j>=0){m.splice(j,1);u.multiRest=m}else u.ataquesRest=0}}
 else u.acaoExtra=false}
function gastaAcao(u){if(u.acao)u.acao=false;else u.acaoExtra=false}
/* Disparada como ação bônus (Ação Ardilosa, Recuo Acelerado, tinta do polvo, Totem da Águia) */
function disparaBonus(u,porque){u.bonus=false;u.mov+=casas(u);u.disparadas=(u.disparadas||0)+1;log('<b>'+u.name+'</b> dispara como ação bônus'+(porque?' ('+porque+')':'')+'.');menu()}
/* caminhos do turno (guardados até algo mudar) */
var cacheCam={k:'',c:null};
function camAtual(u){var k=u.i+':'+u.x+','+u.z+':'+u.mov+':'+(u.ef.voo?1:0)+':'+(u.ef.aranha?1:0)+':'+(u.ef.salto?1:0)+':'+(u.ef.caido?1:0)+(vendoMedo(u)?1:0)+(arrastando(u).length?'a':'');if(cacheCam.k!==k)cacheCam={k:k,c:caminhosDe(u)};return cacheCam.c}
/* casa livre ao lado do alvo, alcançável com o deslocamento que sobrou (a mais barata, evitando teste e fogo) */
function aproxima(u,alvo,arma){if(u.mov<=0)return null;var cs=camAtual(u),best=null;
 for(var k in cs){var p=k.split(','),x=+p[0],z=+p[1],c=cs[k],o=occVisto(x,z,u.team);if(o&&o!==u)continue;if(!c.custo)continue;
  if(!R5.adjacente({x:x,z:z},alvo,H(x,z),altura(alvo))&&!(arma&&arma.alcance>5&&R5.distPes3({x:x,z:z},alvo,H(x,z),altura(alvo))<=arma.alcance&&visaoP(x,z,u.alt,alvo.x,alvo.z,alvo.alt,false)>0))continue;
  var sc=(c.testes||0)*100+(c.fogo||0)*40+(c.queda||0)*30+c.custo;if(!best||sc<best.sc)best={c:c,sc:sc}}
 return best?best.c:null}
/* ataque ao tocar num inimigo: corpo a corpo se já está ao lado, à distância (ou arremessando) se alcança, senão chega perto */
function armaPadrao(u,alvo,so){var A=(so?[so.base||so]:u.fi.armas).filter(function(a){return temArma(u,a)}),a,i,ar;if(ocultoDe(alvo,u.team))return null;
 for(i=0;i<A.length;i++){a=A[i];if(!a.distancia&&alcanca(u,alvo,a))return {arma:a}}
 for(i=0;i<A.length;i++){a=A[i];if(a.distancia&&alcanca(u,alvo,a))return {arma:a};ar=arremessada(a);if(ar&&alcanca(u,alvo,ar))return {arma:ar}}
 for(i=0;i<A.length;i++){a=A[i];if(!a.distancia){var c=aproxima(u,alvo,a);if(c)return {arma:a,caminho:c}}}
 return null}
function atacaCom(u,alvo,pa,opt){var a=pa.arma,b=a.base||a;opt=opt||{};
 acao(async function(){
  if(pa.caminho){await andar(u,pa.caminho);if(u.hp<=0||u.morto||alvo.morto||!alcanca(u,alvo,a))return}
  if(opt.outraMao)u.bonus=false;else{consomeAtaque(u,a);if(b.leve&&!u.atacouLeve)u.atacouLeve=b;rearma={tipo:'arma',arma:b}}
  await atacar(u,alvo,a,{outraMao:opt.outraMao,daAcao:!opt.outraMao})})}
function chanceTxt(u,o,a,extra){a=porMaos(u,a);var va=vantagemDe(u,o,a,!!a.distancia,extra),cb=coberturaAtaque(u,o,a),p=R5.chance(bonusAtaque(u,a)+(u.ef.bencao?2.5:0)-(u.ef.perdicao?2.5:0),ca(o)+cb.b,va.v,true);return Math.round(p*100)+'% · '+(a.teia?'impede':a.dano+(maisArmaMagica(u,a)?'+'+maisArmaMagica(u,a)+(u.ef.armaMagica.elem?'d4':''):''))+(va.v?(va.v>0?' · vantagem':' · desvantagem'):'')+(cb.b?' · cobertura +'+cb.b:'')}
/* Fúria do bárbaro (etapa 10): 1 minuto. Dano a mais nos ataques corpo a corpo com Força, resistência a dano físico e vantagem em testes e salvaguardas de Força, sem armadura
   pesada. Não conjura nem se concentra (motivoConjura). Acaba se o turno termina sem ter atacado um inimigo nem sofrido dano desde o turno anterior (u.atacouDesde e
   u.sofreuDesde contam também o que veio antes de entrar em Fúria), ao ficar inconsciente, ou com a ação bônus */
function armaduraPesada(u){var v=u.fi.vestes&&u.fi.vestes.arm;return !!v&&v.ct==='pesada'}
async function entraFuria(u,frenesi){u.rec.furia--;await gesto(u);if(u.conc)fimConc(u,'entra em Fúria');var pz=armaduraPesada(u),q=u.fi.furiaB.dano;
 poeEf(u,'furiaB',{fonte:u,dano:pz?0:q,forca:!pz,frenesi:!!frenesi,turno:u.turnoNum,resist:u.fi.totem==='urso'?TIPOS_URSO:pz?[]:['contundente','cortante','perfurante'],dur:{n:10,u:u,quando:'inicio'}},true);fx('reforco',pes(u),{tinta:'#ff7a5a'});flutua(u,frenesi?'FRENESI!':'FÚRIA!','#ff7a5a');var tt=txtTotem(u);
 log('<b>'+u.name+'</b> entra em '+(frenesi?'Fúria Frenética':'Fúria')+' (1 minuto): '+(pz?'de armadura pesada, não ganha o bônus de dano, a vantagem em Força nem a resistência da Fúria':'+'+q+' no dano corpo a corpo com Força, resistência a dano contundente, cortante e perfurante, vantagem em testes e salvaguardas de Força')+'; não conjura nem se concentra.'+(tt?' '+tt+'.':'')+' Fúrias sobrando: '+u.rec.furia+'.');await furiaComeca(u);painel(u)}
function acabaFuria(u,motivo){if(u.ef.furiaB)tiraEf(u,'furiaB','A Fúria de <b>'+u.name+'</b> acaba: '+motivo+'.')}
function paginaPrincipal(u){lentoLimita(u);
 var L=[],monstro=u.team==='b',b=u.fi.bonus||[],n=u.ef.lentidao?1:u.fi.extra||1,acaoOk=u.acao||u.acaoExtra,sec;
 /* ataques: um item por arma; no Ataque Extra o contador mostra quantos faltam */
 var semA0='A ação já foi usada neste turno.';
 u.fi.armas.forEach(function(a){
  var pode=!soComando(u)&&podeAtacar(u),semMaos=!maosOk(u,a),tem=temArma(u,a),alc=a.distancia||a.arremesso,perto=tem&&alvosValidos(u,{tipo:'arma',arma:a}).length,longe=tem&&!perto&&!a.distancia&&inimigos(u).some(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&aproxima(u,o,a)}),semVis=tem&&!perto&&alc&&inimigos(u).some(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&R5.distPes3(u,o,altura(u),altura(o))<=alc[1]&&!linhaDeVisao(u,o)});
  var cont=n>1&&!(a.recarga&&!(u.ataquesRest>0))&&(u.ataquesRest>0||u.acao)?(u.ataquesRest>0?u.ataquesRest:n)+'/'+n:'';
  var motivo=soComando(u)?'Só ataca quando '+u.companheiroDe.name+' manda.':!pode?(soUmAtaque(u)?'Lentidão: só um ataque por turno.':semA0):semMaos?motivoMaos(u,a):u.gruda?'Grudad'+oa(u)+' em '+u.gruda.alvo.name+': não ataca (drena o sangue no começo do turno).':a.volta&&!u.carga[a.id]?'Recarregando: volta com '+a.volta+' ou 6 no d6 do começo do turno.':!tem?'Já foi arremessada: pegue de volta do chão.':(perto||longe)?'':semVis?'Sem linha de visão: os inimigos ao alcance estão atrás de cobertura.':'Nenhum inimigo ao alcance ('+(a.distancia?R5.m(a.distancia[1])+', com desvantagem depois de '+R5.m(a.distancia[0]):R5.m(a.alcance)+(a.arremesso?'; arremessando, '+R5.m(a.arremesso[1]):''))+').';
  var am=porMaos(u,a);L.push(item(a.nome,R5.sinal(a.ataque)+' · '+(a.teia?'impede':am.dano)+(am.umaMao?' (uma mão)':'')+(a.consome?' · ×'+(u.qtd[a.id]||0):'')+(a.volta?' · recarga '+a.volta+'–6':''),pode&&!motivo&&!!(perto||longe),function(){entraModo({tipo:'arma',arma:a})},
   motivo||(R5.sinal(a.ataque)+' para acertar, '+(a.teia?'e quem é atingido fica impedido pela teia (romper: Força CD '+a.teia.cd+'); depois de usar, volta com '+a.volta+' ou 6 no d6 do começo do turno':am.dano+' '+a.tipo)+(am.umaMao?' (versátil com uma mão: a outra está ocupada)':'')+(a.distancia?'; alcance '+R5.m(a.distancia[0])+' (até '+R5.m(a.distancia[1])+' com desvantagem)':'')+(a.arremesso?'; arremessa a '+R5.m(a.arremesso[0])+' (até '+R5.m(a.arremesso[1])+' com desvantagem), e ela fica no chão':'')+'.'+(longe?' Toque num inimigo e '+u.name+' chega perto para atacar.':'')),
   {sec:'Ataques',custo:'a',cont:cont,arma:a}))});
 /* duas armas: o ataque da outra mão, como ação bônus */
 outraMao(u).forEach(function(a){var pt=alvosValidos(u,{tipo:'arma',arma:a}).length||inimigos(u).some(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&aproxima(u,o,a)});
  L.push(item('Outra mão: '+a.nome,R5.sinal(a.ataque)+' · '+a.danoOff,!!pt,function(){entraModo({tipo:'arma',arma:a,outraMao:true})},pt?'Ação bônus: ataca com a outra mão; o dano não soma o modificador de atributo'+(u.fi.estiloDuas?', a não ser pelo estilo Combate com Duas Armas':'')+'.':'Nenhum inimigo ao alcance.',{sec:'Ataques',custo:'b',arma:a,outraMao:true}))});
 if(u.fi.engolir){var eg=engolivel(u),ae=armaEngolir(u),eok=u.acao&&podeAgir(u)&&eg.length>0;L.push(item('Engolir',ae.nome.toLowerCase()+' '+R5.sinal(ae.ataque),eok,function(){if(eg.length===1){acao(function(){return engolir(u,eg[0])})}else entraModo({tipo:'alvo',nome:'Engolir',alvos:eg,msg:'Escolha quem engolir.',prevDe:function(t){return chanceTxt(u,t,ae)},faz:function(t){acao(function(){return engolir(u,t)})}})},
  !u.acao?'A ação já foi usada neste turno.':u.engolido?'Já tem '+u.engolido.name+' engolid'+oa(u.engolido)+': uma criatura por vez.':eg.length?'Ação: '+ae.nome.toLowerCase()+' em '+nomes(eg)+'; acertando, engole.':'Precisa estar agarrando com a '+ae.nome.toLowerCase()+' alguém '+(u.fi.engolir.tam==='P'?'pequeno':'médio')+' ou menor.',{sec:'Ataques',custo:'a',arma:ae}))}
 if(!dentro(u)&&!u.subterraneo)L.push(item('Virar','',true,function(){var cs=[[1,0],[-1,0],[0,1],[0,-1]].map(function(d){return [u.x+d[0],u.z+d[1]]}).filter(function(q){return q[0]>=0&&q[1]>=0&&q[0]<V.COLS&&q[1]<V.ROWS}).map(function(q){return chave(q[0],q[1])});
   entraModo({tipo:'casa',nome:'Virar',casas:cs,msg:'Toque numa das casas ao lado: '+u.name+' fica virad'+oa(u)+' para lá.',prevCasa:function(){return 'vira para cá'},faz:function(x,z){u.f=[Math.sign(x-u.x),Math.sign(z-u.z)];u.virou=u.turnoNum;menu()}})},'Livre: escolhe para onde '+u.name+' fica virad'+oa(u)+'. Sem escolher, ao encerrar o turno vira para o inimigo mais perto.',{sec:'Movimento',custo:'l',ic:'seta'}));
 if(!noAr(u)&&!u.subterraneo&&u.mov>0&&!dentro(u)){var nS=Object.keys(caminhosDe(u,{soSalto:true})).length;L.push(item('Saltar',saltoTxt(u,1),nS>0,function(){entraModo({tipo:'mover',salto:true})},nS?'Mostra só as casas onde dá para cair pulando por cima de água ou de um vão ('+saltoTxt(u)+'; cada pé do salto gasta um pé de deslocamento).':'Nenhum salto possível daqui com o deslocamento que sobrou: só por cima de água ou de um vão, e com 3 m de corrida em linha antes para o salto inteiro.',{sec:'Movimento',custo:'l',ic:'disparada'}))}
 if(u.fi.escava&&!u.subterraneo)L.push(item('Cavar','1,5 m',podeCavar(u),function(){cava(u);menu()},!terraCava(u.x,u.z)?'Só cava em terra ou grama.':podeCavar(u)?'Gasta 1,5 m e some debaixo da terra: ninguém o vê nem o alcança; anda só cavando ('+R5.m(u.fi.escava)+' por turno).':'Sem deslocamento de escavação sobrando neste turno.',{sec:'Movimento',custo:'l',ic:'mover'}));
 if(u.subterraneo)L.push(item('Sair da terra','1,5 m',podeSairTerra(u),function(){saiTerra(u);menu()},u.mov<1?'Sem movimento para sair (1,5 m).':!casaSaiTerra(u)?'Sem casa livre em cima nem ao lado: cave até outra.':'Gasta 1,5 m e volta à superfície'+(occ(u.x,u.z)?' numa casa ao lado (tem alguém em cima).':' nesta casa.'),{sec:'Movimento',custo:'l',ic:'recua'}));
 if(u.dentroDe){var cs0=casaSaida(u);L.push(item('Sair de dentro de '+u.dentroDe.name,'1,5 m',u.mov>=1&&!!cs0&&podeAgir(u),function(){saiDoCorpo(u);menu()},u.mov<1?'Sem movimento para sair (1,5 m).':!cs0?'Não há casa livre em volta.':'Gasta 1,5 m e sai caíd'+oa(u)+'.',{sec:'Movimento',custo:'l',ic:'recua'}))}
 /* teia: atacar a teia que prende alguém (substitui um ataque) */
 var aT=alvosTeia(u).filter(function(o){return o.team===u.team});if(aT.length||U.some(function(o){return !o.morto&&naTeia(o)&&o.team===u.team}))L.push(item('Atacar a teia',aT.length===1?(aT[0]===u?'a sua':aT[0].name):aT.length?aT.length+' presos':'',podeAtacar(u)&&aT.length>0,function(){entraModo({tipo:'alvo',nome:'Atacar a teia',alvos:aT,msg:'Escolha quem está preso na teia.',prevDe:function(t){return prevTeia(u,t)},faz:function(t){acao(function(){return atacaTeia(u,t)})}})},!podeAtacar(u)?semA0:aT.length?'Ataca a teia (no lugar de um ataque): '+prevTeia(u,aT[0])+'.':'Ninguém na teia ao alcance das armas.',{sec:'Ataques',custo:'a',ic:'punho'}));
 /* caído: levantar gasta metade do deslocamento */
 if(u.ef.caido)L.push(item('Levantar-se',Math.floor(casas(u)/2)+' casas',podeLevantar(u),function(){levanta(u);menu()},podeLevantar(u)?'Gasta metade do deslocamento. Sem levantar, dá para rastejar (cada casa custa o dobro).':casas(u)?'Falta deslocamento: levantar gasta metade.':'Não consegue se mover.',{sec:'Movimento',custo:'l'}));
 /* agarrado: escapar (ação); agarrando: soltar (livre); arma arremessada por perto: pegar */
 if(u.ef.agarrado&&u.ef.agarrado.fonte){var fa=u.ef.agarrado.fonte;L.push(item('Escapar',fa.name,u.acao&&podeAgir(u),function(){u.acao=false;acao(function(){return escapar(u)})},!u.acao?semA0:prevEscapar(u)+'. Vencendo, '+u.name+' fica livre.',{sec:'Movimento',custo:'a',ic:'recua'}))}
 if(naTeia(u)){var tw=u.ef.impedido.teia,bf=R5.mod(u.fi.atr.for);L.push(item('Romper a teia','Força '+R5.sinal(bf)+' · CD '+tw.cd,u.acao&&podeAgir(u),function(){u.acao=false;acao(function(){return rompeTeia(u)})},!u.acao?semA0:chanceTeste(bf,tw.cd,vantTeste(u,'for'))+'% de romper (Força '+R5.sinal(bf)+' contra CD '+tw.cd+'). Rompendo, '+u.name+' fica livre.',{sec:'Movimento',custo:'a',ic:'recua'}))}
 arrancaveis(u).forEach(function(o){var t=o.gruda.alvo;L.push(item('Arrancar '+o.name,t===u?'de si':'de '+t.name,u.acao&&podeAgir(u),function(){arranca(u,o)},!u.acao?semA0:'Arranca '+o.name+(t===u?' de si':' de '+t.name)+' (ação): ela para de drenar.',{sec:'Movimento',custo:'a',ic:'punho'}))});
 if(u.gruda){var gt=u.gruda.alvo;L.push(item('Soltar-se de '+gt.name,'1,5 m',u.mov>=1&&podeAgir(u),function(){u.mov-=1;soltaEstirge(u,'<b>'+u.name+'</b> se solta de '+gt.name+' (gasta 1,5 m).');menu()},u.mov>=1?'Gasta 1,5 m do movimento. Grudad'+oa(u)+', não ataca nem anda.':'Sem movimento para se soltar (1,5 m).',{sec:'Movimento',custo:'l',ic:'recua'}))}
 arrastando(u).forEach(function(o){L.push(item('Soltar '+o.name,'',true,function(){soltaAgarrado(u,o);menu()},'Solta (livre).'+(arrastaLento(u)?' Sem arrastar ninguém, o deslocamento volta ao normal.':''),{sec:'Movimento',custo:'l',ic:'punho'}))});
 var jaPeg={};chaoPerto(u).forEach(function(c){if(jaPeg[c.arma.id])return;jaPeg[c.arma.id]=1;var livre=!!u.interacao,okP=livre||u.acao||u.acaoExtra;L.push(item('Pegar '+c.arma.nome.toLowerCase(),'',okP,function(){if(livre)u.interacao=false;else gastaAcao(u);pega(u,c);menu()},livre?'Interação livre com um objeto (uma por turno).':okP?'Já usou a interação livre: pegar outra gasta a ação (Usar um Objeto).':semA0,{sec:'Movimento',custo:livre?'l':'a',ic:'mover'}))});
 /* recursos de classe */
 sec='Recursos';
 if(u.fi.livres&&u.rec.surto>0)L.push(item('Surto de Ação','1 por descanso',!u.acao,function(){u.rec.surto--;u.acao=true;log('<b>'+u.name+'</b> usa Surto de Ação: mais uma ação neste turno.');flutua(u,'surto!','#ffd84a');menu()},u.acao?'Use depois de gastar a ação: o Surto dá mais uma.':'Ganha mais uma ação neste turno.',{sec:sec,custo:'l'}));
 if(u.fi.acoesExtras&&u.rec.canalizar>0){var ex=alvosValidos(u,{tipo:'expulsar'}).length;L.push(item('Expulsar Mortos-Vivos','Canalizar Divindade',u.acao&&ex>0,function(){u.acao=false;acao(function(){return expulsar(u)})},!u.acao?'A ação já foi usada neste turno.':ex?'Mortos-vivos a até 9 m fazem salvaguarda de Sabedoria.':'Nenhum morto-vivo a até 9 m.',{sec:sec,custo:'a'}))}
 if(b.indexOf('furia')>=0&&!u.ef.furiaB){var exF=B5.exaustao(u.ef),podeF=u.bonus&&u.rec.furia>0,pz=armaduraPesada(u),semF=!u.bonus?'A ação bônus já foi usada neste turno.':!(u.rec.furia>0)?'Sem Fúrias: só no descanso longo.':'';
  L.push(item('Fúria',(pz?'de armadura pesada':'+'+u.fi.furiaB.dano+' no dano')+(u.fi.totem==='urso'?' · resiste a quase todo dano':pz?', sem os benefícios':' · resiste a dano físico'),podeF,function(){u.bonus=false;acao(function(){return entraFuria(u)})},semF||'Ação bônus: entra em Fúria por 1 minuto.'+(pz?' De armadura pesada, não ganha o bônus de dano, a vantagem em Força nem a resistência da Fúria'+(u.fi.totem==='urso'?' (a do Totem do Urso continua)':'')+'.':''),{sec:sec,custo:'b',ic:'espada'}));
  if(u.fi.frenesiB)L.push(item('Fúria Frenética','ataque bônus · depois, exaustão',podeF,function(){u.bonus=false;acao(function(){return entraFuria(u,true)})},semF||'Ação bônus: Fúria com Frenesi. A partir do próximo turno, um ataque corpo a corpo como ação bônus; quando a Fúria acabar, 1 nível de exaustão'+(exF?' (já está com '+exF+(exF>=5?': o 6º mata':'')+')':'')+'.',{sec:sec,custo:'b',ic:'espada'}))}
 var frenA=armasFrenesi(u);
 frenA.forEach(function(a){var al=alvosFrenesi(u,a);L.push(item(a.nome+' (Frenesi)',R5.sinal(a.ataque)+' · '+porMaos(u,a).dano,u.bonus&&al.length>0&&podeAgir(u),function(){entraModo({tipo:'alvo',nome:a.nome+' (Frenesi)',alvos:al,msg:'Toque no inimigo para o ataque do Frenesi.',prevDe:function(t){return chanceTxt(u,t,a)},faz:function(t){ataqueFrenesi(u,t,a)}})},!u.bonus?'A ação bônus já foi usada neste turno.':al.length?'Ataque corpo a corpo como ação bônus.':'Nenhum inimigo ao alcance.',{sec:sec,custo:'b',ic:'espada'}))});
 if(totemDe(u,'aguia'))L.push(item('Disparada (Águia)','+'+casas(u)+' casas',u.bonus,function(){disparaBonus(u,'Totem da Águia')},u.bonus?'Dobra o deslocamento, como ação bônus.':'A ação bônus já foi usada neste turno.',{sec:sec,custo:'b',ic:'disparada'}));
 /* etapa 10, 4ª parte */
 if(u.fi.marcaCav&&u.punir&&u.turnoNum===u.punir.turno+1){var pa=punicaoAlvos(u),ar=punicaoArma(u),semP=!u.bonus?'A ação bônus já foi usada neste turno.':!(u.rec.punicao>0)?'Sem usos: só no descanso longo.':!pa.length?'Nenhum marcado que feriu outro ao alcance.':'';
  L.push(item('Golpe de punição','vantagem · +'+u.fi.marcaCav+' de dano · '+u.rec.punicao+' uso'+(u.rec.punicao===1?'':'s'),!semP,function(){entraModo({tipo:'alvo',nome:'Golpe de punição',alvos:pa,msg:'Toque no marcado que feriu outra criatura.',prevDe:function(t){return chanceTxt(u,t,ar,{pos:['Marca Inabalável']})},faz:function(t){golpePunicao(u,t)}})},semP||'Ação bônus: ataque corpo a corpo com vantagem no marcado.',{sec:sec,custo:'b',ic:'espada'}))}
 vinculoForaDaMao(u).forEach(function(c){L.push(item('Chamar '+c.arma.nome.toLowerCase(),'Vínculo com Arma',u.bonus,function(){chamaArma(u,c)},u.bonus?'Ação bônus: a arma ligada volta para a mão, de onde estiver.':'A ação bônus já foi usada neste turno.',{sec:sec,custo:'b',ic:'espada'}))});
 (u.fi.tiros||[]).forEach(function(k){var T=TIROS[k];if(!T)return;var semT=!arcoDe(u)?'Precisa de um arco na mão.':!(u.rec.tiro>0)?'Sem Tiros Arcanos: só no descanso curto.':u.tiroUsado?'Só um Tiro Arcano por turno.':'';
  if(T.semAtaque){var al=alvosTiroDireto(u,k),pd=podeAtacar(u);L.push(item(T.nome,'sem ataque · '+u.rec.tiro+' uso'+(u.rec.tiro===1?'':'s'),!semT&&pd&&al.length>0,function(){entraModo({tipo:'alvo',nome:T.nome,alvos:al,msg:'Escolha o alvo da flecha.',prevDe:function(t){return 'Destreza CD '+u.fi.cdTiro+' · '+arcoDe(u).dano+' + 1d6'},faz:function(t){acao(function(){return tiroDireto(u,t,k)})}})},semT||(!pd?'A ação já foi usada neste turno.':!al.length?'Nenhum inimigo ao alcance.':T.txt+'. Usa um ataque.'),{sec:sec,custo:'a',ic:'arco'}));
   if(k==='busca')buscaEscondidos(u).forEach(function(t){L.push(item(T.nome+': '+t.name,'escondid'+oa(t),!semT&&pd,function(){acao(function(){return tiroDireto(u,t,k)})},semT||(!pd?'A ação já foi usada neste turno.':'A flecha procura quem se escondeu há menos de 1 minuto, onde estiver. Usa um ataque.'),{sec:sec,custo:'a',ic:'arco'}))})}
  else{var arm=!!(u.ef.tiroArcano&&u.ef.tiroArcano.k===k);L.push(item(T.nome,arm?'armada · toque para guardar':u.rec.tiro+' uso'+(u.rec.tiro===1?'':'s')+' · CD '+u.fi.cdTiro,arm||!semT,function(){if(arm)delete u.ef.tiroArcano;else u.ef.tiroArcano={k:k};painel(u);menu()},arm?'O próximo acerto com o arco leva a flecha.':semT||T.txt+'. Gasta o uso quando acertar.',{sec:sec,custo:'',ic:'arco'}))}});
 U.filter(function(o){return o.ef.agarradora&&!o.morto&&(o===u||(!ocultoDe(o,u.team)&&R5.adjacente(u,o,altura(u),altura(o))))}).forEach(function(o){var bE=perDe(u,'atletismo')+maisRuna(u,'for');L.push(item('Arrancar os espinhos',o===u?'Atletismo '+R5.sinal(bE)+' · CD '+o.ef.agarradora.cd:o.name,u.acao,function(){acao(function(){return arrancaEspinhos(u,o)})},u.acao?'Ação: '+chanceTeste(bE,o.ef.agarradora.cd,vantTeste(u,'for',{per:'atletismo'}))+'% de soltar a Flecha Agarradora'+(o===u?'':' de '+o.name)+'.':'A ação já foi usada neste turno.',{sec:'Movimento',custo:'a',ic:'corrente'}))});
 if(u.fi.monge)monkMenu(u,L,item,sec);
 var acaoC=!!u.acao&&podeAgir(u);   /* poderes de classe, raça e talento: a ação extra da Velocidade só serve para atacar uma vez, disparar, desengajar, esconder-se ou usar um objeto */
 ladinoMenu(u,L,item,sec,acaoC,semA);
 if(u.fi.maos!=null||u.rec.maos!=null)paladinoMenu(u,L,item,sec,acaoC,semA);
 if(u.fi.dom)clericoMenu(u,L,item,sec,acaoC);
 if(u.fi.feit||u.fi.arc||u.fi.meta)arcanoMenu(u,L,item,sec,acaoC);
 if(u.fi.brux||u.fi.bard)bruxoBardoMenu(u,L,item,sec,acaoC);
 if(u.fi.druida||u.fi.artif)druidaMenu(u,L,item,sec,acaoC);
 if(u.elixires&&u.elixires.length&&!u.forma)elixirMenu(u,L,item,sec,acaoC);
 if(u.ef.elixirVoo&&(!u.ef.voo||u.ef.voo.so))L.push(item(u.ef.voo?'Pousar':'Levantar voo',u.ef.voo?'volta a andar':'voo de 3 m',podeAgir(u),function(){alternaVoo(u);painel(u);menu()},'Sem gastar nada: o que já andou neste turno conta no deslocamento novo (Elixir de Voo).',{sec:sec,ic:'mover'}));
 if(u.fi.tracosR)racaMenu(u,L,item,sec,acaoC);
 if(u.fi.talentos)talentoMenu(u,L,item,sec,acaoC);
 if(u.fi.presa||u.fi.horda||u.fi.companheiro)patrulheiroMenu(u,L,item,sec);
 if(u.fi.psi){var tl=teleAlvos(u),semP=!(u.rec.psi>0)?'Sem dados psiônicos.':'';
  var armP=!!u.ef.golpePsi;L.push(item('Golpe Psíquico',armP?'armado · toque para guardar':dadoPsi(u)+' · '+u.rec.psi+' dados',armP||(!semP&&!u.psiUsado),function(){if(armP)delete u.ef.golpePsi;else u.ef.golpePsi={};painel(u);menu()},armP?'O próximo acerto com arma soma a energia.':semP||(u.psiUsado?'Só uma vez por turno.':'No próximo acerto com arma deste turno, em quem estiver a até 9 m, dano de energia extra. Gasta um dado só ao acertar.'),{sec:sec,custo:'',ic:'magia'}));
  var gasta=u.rec.psiTele>0?'grátis':'um dado';L.push(item('Movimento Telecinético','9 m · '+gasta,u.acao&&tl.length>0&&(u.rec.psiTele>0||u.rec.psi>0),function(){entraModo({tipo:'alvo',nome:'Movimento Telecinético',alvos:tl,msg:'Escolha o aliado.',prevDe:function(){return 'move até 9 m'},faz:function(t){acao(function(){return telecinese(u,t)})}})},!u.acao?'A ação já foi usada neste turno.':!tl.length?'Nenhum aliado a 9 m para mover.':'Ação: move um aliado até 9 m.',{sec:sec,custo:'a',ic:'recua'}));
  if(u.rec.psi<2*u.fi.prof)L.push(item('Recuperar dado psiônico','1 por descanso curto',u.bonus&&u.rec.psiRec>0,function(){u.bonus=false;u.rec.psiRec--;u.rec.psi++;log('<b>'+u.name+'</b> recupera um dado psiônico.');painel(u);menu()},!u.bonus?'A ação bônus já foi usada neste turno.':u.rec.psiRec>0?'Ação bônus: recupera um dado.':'Só no próximo descanso curto.',{sec:sec,custo:'b',ic:'reforco'}))}
 if(u.fi.gigante&&!u.ef.gigante)L.push(item('Poder do Gigante','+1d6 · '+u.rec.gigante+' usos',u.bonus&&u.rec.gigante>0,function(){u.bonus=false;u.rec.gigante--;poeEf(u,'gigante',{fonte:u,dur:{n:10,u:u,quando:'inicio'}},true);fx('reforco',pes(u),{tinta:'#ffb050'});flutua(u,'gigante!','#ffb050');log('<b>'+u.name+'</b> invoca o Poder do Gigante: vantagem em Força e +1d6 num golpe por turno (1 minuto).');painel(u);menu()},!u.bonus?'A ação bônus já foi usada neste turno.':u.rec.gigante>0?'Ação bônus: cresce por 1 minuto.':'Sem usos: só no descanso longo.',{sec:sec,custo:'b',ic:'reforco'}));
 if(u.fi.runas&&u.fi.runas.indexOf('fogo')>=0){var armF=!!u.ef.runaFogo;L.push(item('Runa do Fogo',armF?'armada · toque para guardar':'2d6 e prende · CD '+u.fi.cdRuna,armF||u.rec.runa_fogo>0,function(){if(armF)delete u.ef.runaFogo;else u.ef.runaFogo={};painel(u);menu()},armF?'O próximo acerto com arma leva o fogo.':u.rec.runa_fogo>0?'No próximo acerto: +2d6 de fogo; Força ou fica impedido, queimando.':'Sem uso: só no descanso curto.',{sec:sec,custo:'',ic:'fogo'}))}
 if(u.fi.runas&&u.fi.runas.indexOf('gelo')>=0&&!u.ef.runaGelo)L.push(item('Runa do Gelo','+2 em Força e Constituição',u.bonus&&u.rec.runa_gelo>0,function(){u.bonus=false;u.rec.runa_gelo--;poeEf(u,'runaGelo',{fonte:u},true);fx('gelo_hit',peito(u));log('<b>'+u.name+'</b> invoca a Runa do Gelo: +2 em testes e salvaguardas de Força e Constituição.');painel(u);menu()},!u.bonus?'A ação bônus já foi usada neste turno.':u.rec.runa_gelo>0?'Ação bônus (10 minutos).':'Sem uso: só no descanso curto.',{sec:sec,custo:'b',ic:'gelo'}));
 if(u.ef.furiaB&&u.fi.tempestade&&u.ef.furiaB.turno!==u.turnoNum)L.push(item('Aura da Tempestade',AMBIENTES[u.fi.tempestade.amb].split(' (')[0].toLowerCase(),u.bonus,function(){u.bonus=false;acao(function(){return auraTempestade(u)})},u.bonus?'Ação bônus: a aura age de novo.':'A ação bônus já foi usada neste turno.',{sec:sec,custo:'b',ic:'nevoa'}));
 if(u.ef.furiaB&&u.ef.furiaB.surto===2&&u.ef.furiaB.turno!==u.turnoNum)L.push(item('Teleporte selvagem','até 9 m',u.bonus,function(){u.bonus=false;acao(function(){return teleSelvagem(u)})},u.bonus?'Ação bônus.':'A ação bônus já foi usada neste turno.',{sec:sec,custo:'b',ic:'nevoa'}));
 if(u.ef.furiaB&&u.ef.furiaB.surto===3&&u.ef.furiaB.turno!==u.turnoNum)L.push(item('Invocar o espírito','explode no fim do turno',u.bonus&&!u.ef.furiaB.espirito&&alvosRaioSelvagem(u).length>0,function(){u.bonus=false;acao(function(){return chamaEspirito(u)})},!u.bonus?'A ação bônus já foi usada neste turno.':u.ef.furiaB.espirito?'O espírito já está no campo.':alvosRaioSelvagem(u).length?'Ação bônus: escolhe onde ele surge; no fim do turno, explode.':'Ninguém à vista a 9 m.',{sec:sec,custo:'b',ic:'magia'}));
 if(u.ef.furiaB&&u.ef.furiaB.surto===8&&u.ef.furiaB.turno!==u.turnoNum){var rl=alvosRaioSelvagem(u);L.push(item('Raio de luz','Constituição · cega',u.bonus&&rl.length>0,function(){entraModo({tipo:'alvo',nome:'Raio de luz',alvos:rl,msg:'Escolha o alvo.',prevDe:function(){return 'Constituição CD '+u.fi.selvagemF.cd},faz:function(t){u.bonus=false;acao(function(){return raioSelvagem(u,t)})}})},!u.bonus?'A ação bônus já foi usada neste turno.':rl.length?'Ação bônus.':'Nenhum inimigo ao alcance.',{sec:sec,custo:'b',ic:'sol'}))}
 if(u.ef.furiaB&&u.fi.espinhosB){var ae=armaEspinhos(u),al2=alvosFrenesi(u,ae);L.push(item('Espinhos da armadura',R5.sinal(ae.ataque)+' · '+ae.dano,u.bonus&&al2.length>0,function(){entraModo({tipo:'alvo',nome:'Espinhos da armadura',alvos:al2,msg:'Toque no inimigo ao seu lado.',prevDe:function(t){return chanceTxt(u,t,ae)},faz:function(t){u.bonus=false;acao(function(){return atacar(u,t,ae)})}})},!u.bonus?'A ação bônus já foi usada neste turno.':al2.length?'Ataque com os espinhos, como ação bônus.':'Nenhum inimigo ao lado.',{sec:sec,custo:'b',ic:'espada'}))}
 if(b.indexOf('espirito')>=0&&!u.ef.espirito)L.push(item('Espírito Combativo','vantagem neste turno · '+u.fi.espirito+' PV temp.',u.bonus&&u.rec.espirito>0,function(){u.bonus=false;u.rec.espirito--;poeEf(u,'espirito',{fonte:u,ate:{u:u,quando:'fim',turno:u.turnoNum-1}},true);fx('reforco',pes(u),{tinta:'#ffd84a'});flutua(u,'espírito!','#ffd84a');log('<b>'+u.name+'</b> usa o Espírito Combativo: vantagem nos ataques com arma até o fim do turno. Usos restantes: '+u.rec.espirito+'.');poePVT(u,u.fi.espirito,null,'Espírito Combativo');painel(u);menu()},!u.bonus?'A ação bônus já foi usada neste turno.':u.rec.espirito>0?'Ação bônus: vantagem nos ataques com arma neste turno.':'Sem usos: só no descanso longo.',{sec:sec,custo:'b',ic:'reforco'}));
 if(u.ef.furiaB)L.push(item('Acabar a Fúria','volta a poder conjurar',u.bonus,function(){u.bonus=false;acabaFuria(u,'por vontade própria');menu()},u.bonus?'Ação bônus: sai da Fúria.':'A ação bônus já foi usada neste turno.',{sec:sec,custo:'b',ic:'recua'}));
 if(u.fi.manobras)u.fi.manobras.forEach(function(k){var M=MANOBRAS[k];if(!M)return;if(M.menu){manobraMenu(u,k,L,item,'Manobras ('+(u.rec.superioridade||0)+' dados)');return}var arm=!!(u.ef.manobra&&u.ef.manobra.k===k);L.push(item(M.nome,arm?'armada · toque para desarmar':'d'+dadoDe(u)+' '+M.det,arm||u.rec.superioridade>0,function(){if(arm)delete u.ef.manobra;else u.ef.manobra={k:k};painel(u);menu()},M.t+' Gasta um dado de superioridade (restam '+(u.rec.superioridade||0)+'); uma manobra por ataque.',{sec:'Manobras ('+(u.rec.superioridade||0)+' dados)',custo:'l',ic:'espada'}))});
 var podeDesc=podeAtacar(u)||(u.bonus&&frenA.length>0);   /* o primeiro ataque do turno pode ser o do Frenesi */
 if(u.fi.descuidado&&!u.ef.descuidado)L.push(item('Ataque Descuidado','vantagem em Força · ataques contra você também',podeDesc&&!u.atqTurno,function(){u.ef.descuidado={fonte:u,ate:{u:u,quando:'inicio'}};flutua(u,'descuidad'+oa(u),'#ffb070');log('<b>'+u.name+'</b> ataca sem se proteger: vantagem nos ataques corpo a corpo com Força neste turno, e os ataques contra '+(fem(u)?'ela':'ele')+' têm vantagem até o próximo turno '+(fem(u)?'dela':'dele')+'.');painel(u);menu()},u.atqTurno?'Só antes do primeiro ataque do turno.':podeDesc?'Livre, antes do primeiro ataque do turno: vantagem nos seus ataques corpo a corpo com Força, e quem atacar você também tem vantagem até o seu próximo turno.':'Sem ação para atacar.',{sec:sec,custo:'l',ic:'espada'}));
 if(b.indexOf('folego')>=0&&u.rec.folego>0)L.push(item('Retomar o Fôlego','1d10+'+u.fi.nivel,u.bonus&&((u.hp<u.hpMax&&!u.ef.doente)||alvosGrito(u).length>0),function(){u.bonus=false;u.rec.folego--;acao(async function(){var r=R5.rolar('1d10+'+u.fi.nivel);await mostra({titulo:u.name+' · Retomar o Fôlego',linhas:[{rot:'Cura',chips:r.faces.map(function(fc){return {v:fc.v,f:10}}),resto:'+'+u.fi.nivel+' = '+r.total,fim:'+'+r.total,cls:'ok'}]});log('<b>'+u.name+'</b> retoma o fôlego: +'+r.total+' PV.');cura(u,curaMax(u,r,r.total),u,true);await gritoDeGuerra(u)})},!u.bonus?'A ação bônus já foi usada neste turno.':alvosGrito(u).length?'Recupera 1d10+'+u.fi.nivel+' PV; Grito de Guerra: até 3 aliados feridos a 18 m, que o vejam ou ouçam, recuperam '+u.fi.gritoGuerra+' PV.':u.ef.doente?'Doente: só recupera PV por magia.':u.hp<u.hpMax?'Recupera 1d10+'+u.fi.nivel+' PV.':'Os PV já estão cheios.',{sec:sec,custo:'b'}));
 [['astuta_disparada','Disparada (ardilosa)'],['astuta_desengajar','Desengajar (ardilosa)'],['astuta_esconder','Esconder (ardilosa)'],['agil_desengajar','Desengajar (fuga ágil)'],['agil_esconder','Esconder (fuga ágil)']].forEach(function(p){
  if(b.indexOf(p[0])<0)return;var tipo=p[0].split('_')[1];
  if(tipo==='esconder'){var me=motivoEsconder(u);L.push(item(p[1],'',u.bonus&&!me,function(){u.bonus=false;acao(function(){return esconder(u)})},!u.bonus?'A ação bônus já foi usada neste turno.':me||dicaEsconder(u),{sec:sec,custo:'b',realce:function(){return realcaEsconderijos(u)}}));return}
  L.push(item(p[1],'',u.bonus,function(){u.bonus=false;if(tipo==='disparada')disparaBonus(u);else{u.ef.desengajou={};log('<b>'+u.name+'</b> desengaja como ação bônus.');menu()}},u.bonus?(tipo==='disparada'?'Dobra o deslocamento, como ação bônus.':'Andar não provoca ataques de oportunidade neste turno.'):'A ação bônus já foi usada neste turno.',{sec:sec,custo:'b'}))});
 if(u.fi.tinta){var naAgua=!!M[u.x][u.z].water;L.push(item('Nuvem de Tinta','raio '+R5.m(u.fi.tinta.raio),acaoOk&&u.rec.tinta>0&&naAgua,function(){gastaAcao(u);soltaTinta(u);menu()},!(u.rec.tinta>0)?'Já usou (volta no descanso).':!naAgua?'Só debaixo d\'água.':!acaoOk?semA:'A água em volta fica densamente obscurecida por 1 minuto; depois, Disparada como ação bônus.',{sec:sec,custo:'a',ic:'nevoa'}))}
 if((u.luzes||[]).some(function(l){return l.tipo==='chamaMao'})){var ach=U.filter(function(o){return o.team!==u.team&&!o.morto&&!ocultoDe(o,u.team)&&!dentro(o)&&linhaDeVisao(u,o)&&R5.distPes3(u,o,altura(u),altura(o))<=30});
  L.push(item('Arremessar a chama',R5.m(30)+' · '+mgDe(u,'produzir-chama').dano,acaoOk&&ach.length>0,function(){entraModo({tipo:'alvo',nome:'Arremessar a chama',alvos:ach,msg:'Escolha o alvo (até 9 m).',prevDe:function(t){return 'ataque mágico, '+mgDe(u,'produzir-chama').dano+' fogo'},faz:function(t){gastaAcao(u);acao(function(){return arremessaChama(u,t)})}})},!acaoOk?semA:ach.length?'Ataque mágico à distância (9 m): a chama some.':'Nenhum inimigo a 9 m.',{sec:'Ataques',custo:'a',ic:'fogo'}))}
 itensMagico(u,L,acaoOk,semA);itensSustentados(u,L,acaoOk,'A ação já foi usada neste turno.');itensLivrar(u,L,acaoOk,semA);
 if(u.pedras&&u.pedras.n>0){var pa2=pedraArma(u),ap2=U.filter(function(o){return o.team!==u.team&&!o.morto&&!ocultoDe(o,u.team)&&!dentro(o)&&linhaDeVisao(u,o)&&R5.distPes3(u,o,altura(u),altura(o))<=60});
  L.push(item('Pedra Encantada',u.pedras.n+' · '+pa2.dano,acaoOk&&ap2.length>0,function(){entraModo({tipo:'alvo',nome:'Pedra Encantada',alvos:ap2,msg:'Escolha o alvo (até 18 m).',prevDe:function(t){return 'ataque mágico, '+pa2.dano+' contundente'},faz:function(t){gastaAcao(u);u.pedras.n--;acao(function(){return atacar(u,t,pedraArma(u),{titulo:u.name+' atira uma pedra encantada'})})}})},!acaoOk?semA:ap2.length?'Ataque mágico à distância (18 m), 1d6 + atributo de conjuração.':'Nenhum inimigo a 18 m.',{sec:'Ataques',custo:'a',ic:'punho'}))}
 if(u.tintaDash)L.push(item('Disparada (tinta)','depois da nuvem',u.bonus,function(){u.tintaDash=false;disparaBonus(u,'na tinta')},u.bonus?'Dobra o deslocamento, como ação bônus.':'A ação bônus já foi usada neste turno.',{sec:sec,custo:'b',ic:'disparada'}));
 if(u.ef.recuo&&u.ef.recuo.fonte===u)L.push(item('Disparada (Recuo)','Recuo Acelerado',u.bonus,function(){disparaBonus(u,'Recuo Acelerado')},u.bonus?'Dobra o deslocamento, como ação bônus.':'A ação bônus já foi usada neste turno.',{sec:sec,custo:'b'}));
 if(b.indexOf('pocao_bonus')>=0&&u.rec.pocao>0)L.push(item('Poção (Mãos Rápidas)','2d4+2',u.bonus&&alvosPocao(u).length>0,function(){usaPocao(u,true)},!u.bonus?'A ação bônus já foi usada neste turno.':alvosPocao(u).length?'Bebe a poção, ou dá a um aliado a 1,5 m, como ação bônus.':'Ninguém ferido: '+u.name+' ou um aliado a 1,5 m.',{sec:sec,custo:'b'}));
 if(u.furiaPode&&u.bonus&&u.fi.furia)L.push(item('Fúria Sanguinária',R5.m(Math.floor(casas(u)/2)*5)+' e '+u.fi.armas.filter(function(w){return w.id===u.fi.furia.arma})[0].nome.toLowerCase(),podeAgir(u),function(){furia(u)},'Ação bônus: anda até metade do deslocamento e ataca com '+u.fi.armas.filter(function(w){return w.id===u.fi.furia.arma})[0].nome.toLowerCase()+'.',{sec:'Ação bônus',custo:'b'}));
 if(u.furiaAtk){var fa2=u.furiaAtk,af=alvosFuria(u);L.push(item(fa2.arma.nome+' (Fúria Sanguinária)',R5.sinal(fa2.arma.ataque)+' · '+fa2.arma.dano,af.length>0&&podeAgir(u),function(){entraModo({tipo:'alvo',nome:fa2.arma.nome+' (Fúria Sanguinária)',alvos:af,msg:'Escolha o alvo da '+fa2.arma.nome.toLowerCase()+'.',prevDe:function(t){return chanceTxt(u,t,fa2.arma)},faz:function(t){acao(function(){return usaFuria(u,t)})}})},af.length?'A mordida da Fúria Sanguinária (o movimento extra que sobrar se perde).':'Ande até um inimigo: sobram '+u.mov+' casas (com a Fúria).',{sec:'Ação bônus',custo:'b',arma:fa2.arma}))}
 if(boteDisponivel(u)){var bb=u.boteBonus;L.push(item(bb.arma.nome+' ('+bb.nome+')',R5.sinal(bb.arma.ataque)+' · '+bb.arma.dano,true,function(){acao(function(){return usaBote(u)})},'Ação bônus: '+bb.nome+' — '+bb.arma.nome.toLowerCase()+' em '+bb.alvo.name+', que está caíd'+oa(bb.alvo)+'.',{sec:'Ação bônus',custo:'b',arma:bb.arma}))}
 /* magias, por círculo */
 if(u.fi.magias)[0,1,2,3,4,5].forEach(function(c){var ids=u.fi.magias.filter(function(id){return MG[id].circ===c});if(!ids.length)return;
  var s=c?c+'º círculo':'Truques',px=c?'<span class="esp">'+slotsPips(u,u.fi.pacto||c)+'</span>':'';
  ids.sort(function(a,b){return (MG[a].tempo==='bonus')-(MG[b].tempo==='bonus')});
  ids.forEach(function(id){var mg=mgDe(u,id);
   if(mg.tempo==='reacao'){var rk=Object.keys(REACOES).filter(function(k){return REACOES[k].magia===id})[0];L.push(item(mg.nome,'reação · '+(rk?NOME_AJ[ajusteDe(u,rk)]:''),false,null,'Só como reação: '+(rk?textoReacao(u,rk).replace(/^Magia de \d+º círculo: /,'')+' Ajuste na ficha (toque no card): '+NOME_AJ[ajusteDe(u,rk)]+'.':''),{sec:s,secX:px,custo:'r',magia:id,reac:1}));return}
   if(mg.tempo==='minuto'){L.push(item(mg.nome,'1 minuto',false,null,'Leva 1 minuto para conjurar: só dá para armar antes da luta, na tela de preparação (e só se o mestre disser que os heróis tiveram tempo).',{sec:s,secX:px,magia:id}));return}
   if(mg.tempo==='hora'){var fx0=familiarDe(u);L.push(item(mg.nome,'1 hora',false,null,'Ritual de 1 hora: o familiar se chama antes da luta, na tela de preparação.'+(fx0?' '+fx0.name.split(' de ')[0]+' está com '+u.name+': dá para entregar magias de toque por '+(fem(fx0)?'ela':'ele')+' (usa a reação '+(fem(fx0)?'dela':'dele')+').':''),{sec:s,secX:px,magia:id}));return}
   L.push(item(mg.nome,(mg.alcance>5?R5.m(mg.alcance):mg.alcance?'toque':'pessoal'),podeMagia(u,mg),function(){escolheMagia(u,id)},dicaMagia(u,mg),{sec:s,secX:px,custo:mg.tempo==='bonus'?'b':'a',magia:id}));
   /* a Marca do Caçador e a Bruxaria passam para outro alvo quando o de agora cai (logo abaixo da magia) */
   if(u.conc&&u.conc.magia===id&&(u.conc.efeito==='marca'||u.conc.efeito==='bruxaria')&&u.conc.alvos.every(function(a){return a.morto||a.hp<=0})){var mid=u.conc.magia,mk=u.conc.efeito,am=alvosValidos(u,{tipo:'magia',id:mid}).length;L.push(item(mk==='marca'?'Mover a Marca':'Mover a Bruxaria','sem gastar espaço',u.bonus&&am>0,function(){entraModo({tipo:'magia',id:mid,moverMarca:true})},!u.bonus?'A ação bônus já foi usada neste turno.':am?'O alvo caiu: '+(mk==='marca'?'a marca passa':'a Bruxaria passa')+' para outro inimigo.':'Nenhum inimigo ao alcance ('+R5.m(MG[mid].alcance)+').',{sec:s,secX:px,custo:'b',magia:mid,realce:null}))}
   /* Imagem Silenciosa: mover a imagem (ação) logo abaixo da magia */
   if(id==='levitacao'&&u.conc&&u.conc.magia===id&&u.conc.alvos[0]&&u.conc.alvos[0].ef.levita)itemLevitacao(u,L,acaoOk,{sec:s,secX:px,magia:id});
   if((id==='imagem-silenciosa'||id==='imagem-maior')&&u.conc&&u.conc.magia===id&&imagemDe(u))itemMoverImagem(u,L,acaoOk,{sec:s,secX:px,custo:'a',magia:id,realce:null});
   if(id==='servo-invisivel'&&servoDe(u))itemServo(u,L,{sec:s,secX:px,custo:'b',magia:id,realce:null});
   /* Raio de Bruxa: manter (ação) logo abaixo da magia */
   if(id==='raio-bruxa'&&raioBruxaAlvo(u)){var rb=raioBruxaAlvo(u),rbOk=raioBruxaAlcanca(u,rb);L.push(item('Manter o Raio de Bruxa',rb.name+' · '+MG[id].raioBruxa+' elétrico',acaoOk&&rbOk,function(){gastaAcao(u);acao(function(){return manterRaioBruxa(u)})},!acaoOk?'A ação já foi usada neste turno.':!rbOk?rb.name+' está fora do alcance ou da vista: o raio vai se romper.':'Ação: '+MG[id].raioBruxa+' de dano elétrico automático, sem jogada. Usar a ação em outra coisa termina a magia.',{sec:s,secX:px,custo:'a',magia:id,realce:null}))}})});
 if(!u.criatura)itemInvestigar(u,L,acaoOk,semA);
 /* alguém do outro lado se escondeu: Procurar fica à mostra */
 var semA='A ação já foi usada neste turno.';
 if(inimigos(u).some(function(o){return ocultoDe(o,u.team)&&!dentro(o)}))L.push(item('Procurar','Percepção '+R5.sinal(u.fi.per.percepcao||0),acaoOk,function(){gastaAcao(u);acao(function(){return procurar(u)})},acaoOk?'Sabedoria (Percepção) contra a Furtividade de quem estiver escondido a até 18 m. Quem for achado deixa de estar escondido.':semA,{sec:'Inimigo escondido',custo:'a'}));
 /* ações comuns, recolhidas num item só */
 sec='Outras ações';
 L.push(item('Disparada','+'+casas(u)+' casas',acaoOk,function(){gastaAcao(u);u.dispAcao=u.turnoNum;u.mov+=casas(u);u.disparadas=(u.disparadas||0)+1;log('<b>'+u.name+'</b> dispara: +'+casas(u)+' casas.');menu()},acaoOk?'Dobra o deslocamento neste turno.':semA,{sec:sec,grupo:'mais',custo:'a'}));
 L.push(item('Esquivar','',u.acao,function(){u.acao=false;u.ef.esquiva={};if(tal(u,'fortitude-ana')&&u.dv>0&&u.hp<u.hpMax){u.dv--;var fa=Math.max(1,R5.rolar('1d10').total+R5.mod(u.fi.atr.con));cura(u,fa,u);log('Fortitude Anã: <b>'+u.name+'</b> gasta um Dado de Vida e recupera '+fa+' PV.')}flutua(u,'esquiva','#9fe0ff');log('<b>'+u.name+'</b> se esquiva: ataques contra ele têm desvantagem.');menu()},u.acao?'Ataques contra '+u.name+' têm desvantagem até o próximo turno.':semA,{sec:sec,grupo:'mais',custo:'a'}));
 L.push(item('Desengajar','',acaoOk,function(){gastaAcao(u);u.ef.desengajou={};log('<b>'+u.name+'</b> desengaja: sem ataques de oportunidade neste turno.');menu()},acaoOk?'Andar não provoca ataques de oportunidade neste turno.':semA,{sec:sec,grupo:'mais',custo:'a'}));
 var meA=motivoEsconder(u);L.push(item('Esconder','Furtividade '+R5.sinal(perDe(u,'furtividade')),acaoOk&&!meA,function(){gastaAcao(u);acao(function(){return esconder(u)})},!acaoOk?semA:meA||dicaEsconder(u),{sec:sec,grupo:'mais',custo:'a',realce:function(){return realcaEsconderijos(u)}}));
 var podeAt=podeAtacar(u)&&!soGarras(u),semAt=podeAt?'':soGarras(u)?'O ataque que sobra é o das garras.':'Sem ataque sobrando neste turno.';
 /* ataques especiais: substituem um dos ataques da ação de Atacar */
 var ag=inimigos(u).filter(function(o){return podeManobra(u,o)&&!(o.ef.agarrado&&o.ef.agarrado.fonte===u)});
 var semMao=maosLivres(u)<1?motivoMaos(u,{id:'agarrar'}):'';L.push(item('Agarrar','Atletismo '+R5.sinal(perDe(u,'atletismo')),podeAt&&ag.length>0&&!semMao,function(){entraModo({tipo:'alvo',nome:'Agarrar',alvos:ag,msg:'Escolha quem agarrar (a 1,5 m).',prevDe:function(t){return prevDisputa(u,t,'atletismo',['atletismo','acrobacia'])},faz:function(t){consomeAtaque(u);acao(function(){return agarrar(u,t)})}})},semAt||semMao||(ag.length?'Substitui um ataque: Atletismo contra o Atletismo ou a Acrobacia do alvo (a 1,5 m, até um tamanho maior). Agarrado, ele não sai do lugar, e '+u.name+' o arrasta com metade do deslocamento.':'Ninguém a 1,5 m para agarrar.'),{sec:sec,grupo:'mais',custo:'a',ic:'punho'}));
 var emp=inimigos(u).filter(function(o){return podeManobra(u,o)&&!destinoEmpurrao(u,o).erro});
 L.push(item('Empurrar','1,5 m',podeAt&&emp.length>0,function(){entraModo({tipo:'alvo',nome:'Empurrar',alvos:emp,msg:'Escolha quem empurrar 1,5 m para longe.',prevDe:function(t){return prevDisputa(u,t,'atletismo',['atletismo','acrobacia'])+' · '+textoDestino(destinoEmpurrao(u,t))},faz:function(t){consomeAtaque(u);acao(function(){return empurrar(u,t,false)})}})},semAt||(emp.length?'Substitui um ataque: Atletismo contra o Atletismo ou a Acrobacia do alvo; vencendo, empurra 1,5 m (do telhado, para o rio, para o fogo).':'Ninguém a 1,5 m que dê para empurrar (parede, obstáculo ou alguém atrás).'),{sec:sec,grupo:'mais',custo:'a',ic:'recua'}));
 var der=inimigos(u).filter(function(o){return podeManobra(u,o)&&!o.ef.caido});
 L.push(item('Derrubar','',podeAt&&der.length>0,function(){entraModo({tipo:'alvo',nome:'Derrubar',alvos:der,msg:'Escolha quem derrubar.',prevDe:function(t){return prevDisputa(u,t,'atletismo',['atletismo','acrobacia'])+' · fica caíd'+oa(t)},faz:function(t){consomeAtaque(u);acao(function(){return empurrar(u,t,true)})}})},semAt||(der.length?'Substitui um ataque: vencendo a disputa, o alvo fica caído (de perto, ataques contra ele têm vantagem).':'Ninguém de pé a 1,5 m.'),{sec:sec,grupo:'mais',custo:'a',ic:'punho'}));
 var gd=desarmadoDe(u);if(u.fi.armas.indexOf(gd)<0){var gp=alvosValidos(u,{tipo:'arma',arma:gd}).length||inimigos(u).some(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&aproxima(u,o,gd)});
  L.push(item(gd.nome,R5.sinal(gd.ataque)+' · '+gd.dano,podeAt&&!!gp,function(){entraModo({tipo:'arma',arma:gd})},semAt||(gp?'Soco, chute ou cabeçada: '+gd.dano+' de dano contundente (1 + Força).':'Ninguém ao alcance.'),{sec:sec,grupo:'mais',custo:'a',arma:gd}))}
 var ajd=alvosAjuda(u);L.push(item('Ajudar','',u.acao&&ajd.length>0,function(){entraModo({tipo:'alvo',nome:'Ajudar',alvos:ajd,msg:'Um inimigo a 1,5 m (o primeiro ataque de um aliado contra ele tem vantagem) ou um aliado a 1,5 m (vantagem no próximo teste).',prevDe:function(t){return t.team!==u.team?'distrai: o primeiro ataque de um aliado contra '+t.name+' tem vantagem':'vantagem no próximo teste de '+t.name},faz:function(t){ajudar(u,t)}})},!u.acao?semA:ajd.length?'Distrai um inimigo ou ajuda um aliado, a 1,5 m, até o próximo turno de '+u.name+'.':'Ninguém a 1,5 m.',{sec:sec,grupo:'mais',custo:'a',ic:'reforco'}));
 if(!u.familiar)L.push(item('Preparar','',u.acao,function(){pilha.push(paginaPreparar(u));desenhaMenu()},u.acao?'Guarda um ataque ou uma magia para a reação: dispara quando um inimigo chegar ao alcance, até o próximo turno.':semA,{sec:sec,grupo:'mais',custo:'a',ic:'mira'}));
 /* usar um objeto */
 if(u.rec.pocao>0&&b.indexOf('pocao_bonus')<0){var ap=alvosPocao(u);L.push(item('Poção de Cura','2d4+2',acaoOk&&ap.length>0,function(){usaPocao(u,false)},!acaoOk?semA:ap.length?'Bebe, ou dá a um aliado a 1,5 m (um aliado caído volta a si).':'Ninguém ferido: '+u.name+' ou um aliado a 1,5 m.',{sec:sec,grupo:'mais',custo:'a'}))}
 syncFrutas(u);if(u.frutas>0){var okF=!!(u.acao||u.acaoExtra),afr=alvosFruta(u);
  L.push(item('Dar uma frutinha',u.frutas+(u.frutas>1?' frutinhas':' frutinha'),okF&&afr.length>0,function(){entraModo({tipo:'alvo',nome:'Dar uma frutinha',alvos:afr,msg:'Escolha o aliado a 1,5 m.',prevDe:function(t){return 'cura 1 PV de '+t.name+(t.hp<=0?' e '+(fem(t)?'ela':'ele')+' volta a si':'')},faz:function(t){gastaAcao(u);acao(function(){return daFruta(u,t)})}})},!okF?semA:afr.length?'Bom Fruto: gasta a ação; o aliado a 1,5 m recupera 1 PV (caído, volta a si).':'Nenhum aliado ferido a 1,5 m.',{sec:sec,grupo:'mais',custo:'a',ic:'coracao'}));
  L.push(item('Comer uma frutinha',u.frutas+(u.frutas>1?' frutinhas':' frutinha'),okF&&u.hp<u.hpMax,function(){gastaAcao(u);acao(function(){return comeFruta(u)})},!okF?semA:u.hp<u.hpMax?'Bom Fruto: gasta a ação e cura 1 PV.':u.name+' está com os PV cheios.',{sec:sec,grupo:'mais',custo:'a',ic:'coracao'}))}
 var cp=caidosPerto(u);
 if(u.rec.kit>0)L.push(item('Kit de curandeiro',u.rec.kit+' usos',acaoOk&&cp.length>0,function(){entraModo({tipo:'alvo',nome:'Kit de curandeiro',alvos:cp,msg:'Escolha o aliado caído a 1,5 m.',prevDe:function(t){return 'estabiliza '+t.name+', sem teste'},faz:function(t){gastaAcao(u);usaKit(u,t);menu()}})},!acaoOk?semA:cp.length?'Estabiliza um aliado caído a 1,5 m, sem teste.':'Nenhum aliado caído a 1,5 m.',{sec:sec,grupo:'mais',custo:'a',ic:'coracao'}));
 L.push(item('Primeiros socorros','Medicina '+R5.sinal(perDe(u,'medicina')),u.acao&&cp.length>0,function(){entraModo({tipo:'alvo',nome:'Primeiros socorros',alvos:cp,msg:'Escolha o aliado caído a 1,5 m.',prevDe:function(t){return 'Medicina CD 10: '+chanceTeste(perDe(u,'medicina'),10,vantTeste(u,'sab'))+'% de estabilizar '+t.name},faz:function(t){u.acao=false;acao(function(){return socorros(u,t)})}})},!u.acao?semA:cp.length?'Sabedoria (Medicina) CD 10 para estabilizar um aliado caído a 1,5 m.':'Nenhum aliado caído a 1,5 m.',{sec:sec,grupo:'mais',custo:'a',ic:'coracao'}));
 if(u.rec.oleo>0){var ao=alvosOleo(u);L.push(item('Frasco de óleo',u.rec.oleo+' '+(u.rec.oleo>1?'frascos':'frasco'),acaoOk&&ao.length>0,function(){entraModo({tipo:'alvo',nome:'Frasco de óleo',alvos:ao,msg:'Arremesse em alguém a até 6 m.',prevDe:function(t){return 'acerto '+chanceTxt(u,t,oleoArma(u)).replace(' · 0','')+' · o próximo dano de fogo soma +5'},faz:function(t){gastaAcao(u);acao(function(){return jogaOleo(u,t)})}})},!acaoOk?semA:ao.length?'Ataque à distância improvisado, até 6 m: se acertar, o próximo dano de fogo nele soma mais 5.':'Nenhum inimigo a até 6 m à vista.',{sec:sec,grupo:'mais',custo:'a',ic:'pocao'}))}
 /* luz de mão (etapa 5c): acender gasta a ação (pederneira) e ocupa uma mão; largar é livre; pegar do chão é a interação livre */
 var naMao=luzNaMao(u);
 ['tocha','lanterna','vela'].forEach(function(tp){if(!(u.rec[tp]>0)||naMao.length)return;var mao=maosLivres(u)>=1,molhado=tempo==='chuva'&&ABERTA[tp];
  L.push(item(ACENDE[tp],tp==='lanterna'?luzTxt(FONTE[tp]):u.rec[tp]+' '+FONTE[tp].nome+(u.rec[tp]>1?'s':''),acaoOk&&mao&&!molhado,function(){gastaAcao(u);acendeLuz(u,tp);menu()},molhado?'A chuva forte apaga chama aberta: só a lanterna (fechada) acende.':!acaoOk?semA:!mao?'Precisa de uma mão livre.':'Acende com a pederneira (ação): '+luzTxt(FONTE[tp])+'. Ocupa uma mão.',{sec:sec,grupo:'mais',custo:'a',ic:'fogo'}))});
 naMao.forEach(function(l){L.push(item('Largar a '+FONTE[l.tipo].nome,'',true,function(){largaLuz(u,l);menu()},'Larga no chão (livre): continua acesa e iluminando.',{sec:sec,grupo:'mais',custo:'l',ic:'fogo'}))});
 luzesPerto(u).forEach(function(c){var livre=!!u.interacao,okP=(livre||acaoOk)&&maosLivres(u)>=1;L.push(item('Pegar a '+FONTE[c.tipo].nome,'acesa',okP,function(){if(livre)u.interacao=false;else gastaAcao(u);pegaLuz(u,c);menu()},maosLivres(u)<1?'Precisa de uma mão livre.':livre?'Interação livre com um objeto (uma por turno).':acaoOk?'Já usou a interação livre: pegar gasta a ação.':semA,{sec:sec,grupo:'mais',custo:livre?'l':'a',ic:'fogo'}))});
 /* rodapé */
 L.push(item('Encerrar turno','',true,function(){agenda(function(){return proximoTurno(u)},50)},'',{pe:true}));
 if(monstro)L.push(item('Agir sozinho','IA simples',true,function(){agenda(function(){return ia(u)},50)},'',{pe:true}));
 return {titulo:u.name,L:L,ajuda:''};
}
async function pocao(u,t){t=t||u;u.rec.pocao--;var r=R5.rolar('2d4+2');if(t!==u)olhar(u,t);await mostra({titulo:t===u?u.name+' bebe uma Poção de Cura':u.name+' dá uma Poção de Cura a '+t.name,linhas:[{rot:'Cura',chips:r.faces.map(function(fc){return {v:fc.v,f:4}}),resto:'+2 = '+r.total,fim:'+'+r.total,cls:'ok'}]});log('<b>'+u.name+'</b> '+(t===u?'bebe uma poção':'dá uma poção a <b>'+t.name+'</b>')+': +'+r.total+' PV.');cura(t,curaMax(t,r,r.total),u)}
/* Esconder: precisa estar fora da vista clara de todos os inimigos; Furtividade contra a Percepção
   passiva de cada um (empate: fica escondido). O total vira a CD para quem Procurar. */
function rastreador(u){var e=u.ef.rastreado;return e&&rastreadoPor(u,e.fonte)&&consciente(e.fonte)?e.fonte:null}
function motivoEsconder(u){if(escondido(u))return 'Já está escondid'+oa(u)+'.';var v=vistoPor(u),ra=rastreador(u);
 if(ra)return ra.name+' sabe onde '+u.name+' está (Agulha Mental): não dá para se esconder '+(fem(ra)?'dela':'dele')+' enquanto durar a concentração.';
 return v.length?'À vista de '+nomes(v)+'. Vá para trás de uma casa, de caixotes ou de um barril, fora da vista de todos os inimigos'+(u.fi.mascara?' (ou fique ao lado de uma árvore: Máscara da Natureza)':'')+(rt(u,'Furtividade Natural')?' (ou atrás de uma criatura maior que você)':'')+'.':''}
function dicaEsconder(u){var pp=Math.max.apply(null,inimigos(u).filter(consciente).map(function(o){return ppDe(o,u)}).concat([0]));
 return 'Furtividade '+R5.sinal(perDe(u,'furtividade'))+(passosBonus(u)?' (com +10 de Passos sem Pegadas)':'')+' contra a Percepção passiva dos inimigos (a maior é '+pp+'). Escondid'+oa(u)+', ninguém mira em '+u.name+', e o próximo ataque tem vantagem.'}
function emboscadaNoTeste(u){if(!(u.ef.manobra&&u.ef.manobra.k==='emboscada'&&u.rec.superioridade>0))return 0;var d=R5.d(dadoDe(u));u.rec.superioridade--;delete u.ef.manobra;log('<b>'+u.name+'</b> usa Emboscada: +'+d+' na Furtividade.');painel(u);return d}
async function esconder(u){
 var v=vistoPor(u),ra=rastreador(u);if(v.length){log('<b>'+u.name+'</b> não consegue se esconder: '+(ra?ra.name+' sabe onde '+(fem(u)?'ela':'ele')+' está (Agulha Mental).':nomes(v)+(v.length>1?' veem':' vê')+' claramente.'));return}
 var r=rolaTeste(u,'des',{per:'furtividade',pos:(u.ef.trapaceiro?['Bênção do Trapaceiro']:[]).concat(u.fi.artif&&u.fi.artif.modelo==='infiltrador'?['Campo Abafador']:[])}),b=perDe(u,'furtividade'),dE=emboscadaNoTeste(u),tot=r.v+b+dE,obs=inimigos(u).filter(consciente),notou=obs.filter(function(o){return ppDe(o,u)>tot}),pp=Math.max.apply(null,obs.map(function(o){return ppDe(o,u)}).concat([0])),ok=!notou.length,rpE=ok?0:await reforcoTeste(u,'furtividade',pp-tot);if(rpE){tot+=rpE;notou=[];ok=true}
 /* monstro: a rolagem é secreta (o total é a CD de quem procurar); herói: aberta */
 var sec=u.team==='b';
 await mostra({titulo:u.name+' tenta se esconder',linhas:[{rot:'Furtividade',chips:sec?[{v:'?',f:20}]:chipsD20(r),resto:sec?'rolagem secreta do mestre':R5.sinal(b)+(dE?' + '+dE+' (Emboscada)':'')+(rpE?' + '+rpE+' (reforço)':'')+' = '+tot+' contra Percepção passiva '+pp,fim:ok?'escondid'+oa(u):'falhou',cls:ok?'ok':'no'}]});
 if(ok){flutua(u,'escondid'+oa(u),'#9fe0ff');u.ef.escondido={cd:tot,x:u.x,z:u.z,r:rodada};log('<b>'+u.name+'</b> se esconde'+(sec?'':' (Furtividade '+txtTeste(u,r,'furtividade',b)+')')+'. Os inimigos não sabem onde '+(fem(u)?'ela':'ele')+' está e não podem mirar n'+(fem(u)?'ela':'ele')+'; o próximo ataque tem vantagem.')}
 else log('<b>'+u.name+'</b> tenta se esconder'+(sec?'':' (Furtividade '+txtTeste(u,r,'furtividade',b)+')')+', mas '+nomes(notou)+(notou.length>1?' percebem':' percebe')+' (Percepção passiva '+notou.map(function(o){return ppDe(o,u)}).join(', ')+').');
 orderBar()}
/* Procurar: Percepção contra a Furtividade de cada inimigo escondido a até 18 m */
function ocultosPerto(u){return inimigos(u).filter(function(o){return ocultoDe(o,u.team)&&!dentro(o)&&R5.distPes3(u,o,altura(u),altura(o))<=60})}
async function procurar(u){
 var op=ocultosPerto(u),todos=op.length&&op.every(function(o){return penumbraPara(u,o)}),r=rolaTeste(u,'sab',motivosPercep(u,todos?op[0]:null)),b=u.fi.per.percepcao||0,tot=r.v+b,achou=ocultosPerto(u).filter(function(o){return tot>=o.ef.escondido.cd});
 await mostra({titulo:u.name+' procura',linhas:[{rot:'Percepção',chips:chipsD20(r),resto:R5.sinal(b)+' = '+tot+' contra a Furtividade de quem está escondido',fim:achou.length?'achou':'nada',cls:achou.length?'ok':'no'}]});
 log('<b>'+u.name+'</b> procura (Percepção '+txtTeste(u,r,'percepcao',b)+')'+(achou.length?' e acha '+nomes(achou)+'.':' e não acha ninguém por perto.'));
 achou.forEach(function(o){revela(o,null,u)})}
/* realce no mapa: onde dá para se esconder (roxo) com o deslocamento que sobrou */
function realcaEsconderijos(u){if(busy||modo||!controla(u))return '';limpaMarcas();rastroG=null;var cs=u.mov>0?camAtual(u):{},n=0;
 for(var k in cs){var c=cs[k];if(!c.custo)continue;var p=k.split(','),x=+p[0],z=+p[1],ok=!vistoPor(u,{x:x,z:z}).length;marcaLeve(x,z,ok?'livreE':'livre');if(ok)n++}
 var aqui=!vistoPor(u).length;if(aqui)marcaLeve(u.x,u.z,'livreE');
 return aqui?'':n?' Roxo no mapa: onde dá para se esconder.':' Nenhum esconderijo ao alcance neste turno.'}
function volta(){if(modo){saiModo();return}if(livrePend){livrePend=null;desenhaMenu();return}if(pilha.length>1)pilha.pop();desenhaMenu()}
/* ======================================================= voltar e refazer a jogada (pedido do Gabriel, 14/12/2026)
   A cada jogada terminada (ação, movimento, ação livre, começo de turno) guarda uma foto do estado da batalha: as unidades
   (menos o desenho e a ficha), a ordem e a vez, as magias no mapa, o fogo, o chão queimado, armas e luzes no chão, nuvens,
   luz e tempo. Voltar repõe a foto anterior; Refazer, a seguinte. Uma jogada nova depois de voltar apaga o que dava para
   refazer. Criatura nova ou Trocar personagem recomeçam a história. Os botões ficam nas Opções (só o mestre). */
var JOG=[],JOG_I=-1,JOG_MAX=120;
var SKIP_U={cfg:1,alt:1,_sant:1,aura:1,fi:1,F:1,tx:1,mat:1,spr:1,sh:1,nivel:1,busto:1,rosto:1,por:1,fxs:1,anim:1,t0:1,cur:1,phase:1,op:1,_ia:1,walking:1},SKIP_M={obj:1,mesh:1,nivel:1,vq:1,vdur:1,ks:1,chamas:1};
function zeraJogadas(){JOG=[];JOG_I=-1;botoesJogada()}
function fotoJogada(){var refs=[],est=new WeakSet();
 function marca(o,d){if(!o||typeof o!=='object'||est.has(o)||d>9)return;est.add(o);for(var k in o)marca(o[k],d+1)}U.forEach(function(u){marca(u.fi,0)});
 function ref(v){var i=refs.indexOf(v);if(i<0){refs.push(v);i=refs.length-1}return {__r:i}}
 function f(v,d,skip){if(v===undefined)return undefined;if(v===null||typeof v!=='object')return typeof v==='function'?ref(v):v;
  var ui=U.indexOf(v);if(ui>=0)return {__u:ui};
  if(est.has(v)||v.isObject3D||v.isTexture||v.isMaterial||v.isVector3||v.isColor||d>12)return ref(v);
  if(Array.isArray(v))return v.map(function(x){return f(x,d+1)});
  if(v instanceof Set){var a=[];v.forEach(function(x){a.push(f(x,d+1))});return {__set:a}}
  if(v instanceof Map){var b=[];v.forEach(function(x,k){b.push([f(k,d+1),f(x,d+1)])});return {__map:b}}
  var o={};Object.keys(v).forEach(function(k){if(skip&&skip[k])return;var x=(k==='fi'||k==='F')&&v[k]?ref(v[k]):f(v[k],d+1);if(x!==undefined)o[k]=x});return o}   /* fi e F (ficha e boneco guardados pela Forma Selvagem): por referência */
 var fogo={};Object.keys(FOGO).forEach(function(k){var q=FOGO[k];fogo[k]={x:q.x,z:q.z,r:q.r,mult:q.mult}});
 function fu(u){var o={};Object.keys(u).forEach(function(k){if(SKIP_U[k])return;var x=f(u[k],1);if(x!==undefined)o[k]=x});o.__fi=ref(u.fi);o.__arm=ref(u.fi.armas);o.__F=ref(u.F);return o}   /* a própria unidade, campo a campo (dentro dela, outra unidade vira {__u}) */
 var st={n:U.length,u:U.map(fu),ordem:ORDEM.map(function(u){return U.indexOf(u)}),turnoI:turnoI,rodada:rodada,ativo:U.indexOf(ativo),
  magico:MAGICO.map(function(a){return f(a,0,SKIP_M)}),fogo:fogo,queimado:Object.keys(QUEIMADO),cinza:Object.keys(CHAO_Q),chaoA:f(CHAO,0),soltos:f(SOLTOS,0),luzChao:f(LUZ_CHAO,0),nuvens:f(NUVENS,0),
  luz:luzBat,tempo:tempo,ilu:ILU_N};
 return {j:JSON.stringify(st),st:st,refs:refs}}
function marcaJogada(){if(busy||modo||pontoR||agendados||prep||!ativo)return;var ft;try{ft=fotoJogada()}catch(e){console.error(e);return}
 var at=JOG[JOG_I];if(at&&at.j===ft.j&&at.refs.length===ft.refs.length&&at.refs.every(function(r,i){return r===ft.refs[i]}))return;
 JOG=JOG.slice(0,JOG_I+1);JOG.push(ft);if(JOG.length>JOG_MAX)JOG.shift();JOG_I=JOG.length-1;botoesJogada()}
function podeJogada(d){var i=JOG_I+d;return !!JOG[i]&&!busy&&!pontoR&&!agendados&&!prep&&JOG[i].st.n===U.length}   /* mirando (modo) pode: a mira é cancelada */
function poeFoto(ft){var st=ft.st,refs=ft.refs;
 function g(v){if(v===null||typeof v!=='object')return v;if(Array.isArray(v))return v.map(g);if(v.__u!=null)return U[v.__u];if(v.__r!=null)return refs[v.__r];
  if(v.__set){var s2=new Set();v.__set.forEach(function(x){s2.add(g(x))});return s2}if(v.__map){var m=new Map();v.__map.forEach(function(p){m.set(g(p[0]),g(p[1]))});return m}
  var o={};for(var k in v)o[k]=g(v[k]);return o}
 /* unidades: tira o que mudou e põe o que estava (o desenho e a ficha ficam) */
 U.forEach(function(u,i){Object.keys(u).forEach(function(k){if(!SKIP_U[k])delete u[k]});var o=g(st.u[i]),F0=u.F;
  /* a ficha, a lista de armas e o boneco daquele momento (arma da Fera, Surto Selvagem, Lâmina Sombria, Forma Selvagem): quem muda a ficha na batalha troca a lista ou a ficha, nunca mexe na antiga */
  u.fi=o.__fi;u.fi.armas=o.__arm;u.F=o.__F;delete o.__fi;delete o.__arm;delete o.__F;for(var k in o)u[k]=o[k];u.walking=false;if(u.F!==F0)trocaAparencia(u);
  tocar(u,u.morto||u.hp<=0||B5.tem(u.ef,'incap')?'ko':'idle')});
 U.forEach(function(u){var ls=u.ef.laminaSombria,lg=u.largadas&&u.largadas['lamina-sombria'];if(ls){poeLamina(u,ls.dano);if(lg)(u.largadas=u.largadas||{})['lamina-sombria']=1}else if(u.fi.armas.some(function(w){return w.id==='lamina-sombria'}))tiraLamina(u);if(u.ef.alterar)alteraFicha(u,u.ef.alterar.modo);else if('nadoBase' in u.fi)alteraFicha(u,'')});
 ORDEM=st.ordem.map(function(i){return U[i]});turnoI=st.turnoI;rodada=st.rodada;ativo=U[st.ativo]||null;sel=ativo;
 /* magias no mapa: tira os desenhos e refaz */
 MAGICO.forEach(function(a){if(a.mesh)chao.remove(a.mesh);if(a.obj)scene.remove(a.obj)});MAGICO=st.magico.map(g);
 MAGICO.forEach(function(a){if(a.tipo==='ilusao')criaIlusao(a);if(a.tipo==='servo')criaServo(a);if(a.tipo==='duplicata')criaDuplicata(a);if(a.tipo==='terra'||a.tipo==='gelo'||a.tipo==='granizo'||a.tipo==='vinhas'||a.tipo==='teia'||a.tipo==='treva'||a.tipo==='espinhos'||a.tipo==='silencio'||a.zd||a.tipo==='graxa'||a.tipo==='poca'||a.tipo==='armadilha')decalMagico(a);if(a.tipo==='armadilha'&&a.preso)criaCorda(a);if((a.tipo==='graxa'||a.tipo==='fogueira'||a.zd)&&!(a.pegou instanceof Map))a.pegou=new Map();if(a.tipo==='teia'&&a.queima)chamasTeia(a)});ILU_N=st.ilu;
 var pgs={};MAGICO.forEach(function(a){if((!a.zd&&a.tipo!=='granizo')||!(a.pegou instanceof Map))return;var k=a.tipo+':'+U.indexOf(a.dono),m=pgs[k];if(m)a.pegou=m;else pgs[k]=a.pegou});   /* as casas da mesma área dividem o mesmo registro (uma vez por turno) */
 /* fogo, objetos queimados e chão chamuscado */
 Object.keys(FOGO).forEach(function(k){FOGO[k].L.forEach(function(o){scene.remove(o.s)});delete FOGO[k]});
 Object.keys(QUEIMADO).forEach(function(k){delete QUEIMADO[k]});st.queimado.forEach(function(k){QUEIMADO[k]=1});
 chao.children.slice().forEach(function(me){var k=me.userData.cinza;if(k&&st.cinza.indexOf(k)<0){chao.remove(me);delete CHAO_Q[k]}});
 st.cinza.forEach(function(k){if(!CHAO_Q[k]){var p=k.split(',');queima(+p[0],+p[1])}});
 var tp=tempo;tempo='limpo';Object.keys(st.fogo).forEach(function(k){var q=st.fogo[k];if(acende(q.x,q.z)){FOGO[k].r=q.r;if(q.mult)FOGO[k].mult=q.mult}});tempo=tp;
 for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){var pr=propEm(x,z);if(!pr||!pr.userData.map0)continue;var k2=chave(x,z),m0=pr.userData.map0;
  if(QUEIMADO[k2]){if(M[x][z].tree){pr.material.map=TRONCO;pr.material.color.setRGB(1,1,1)}else{pr.material.map=m0.map;pr.material.color.setRGB(.34,.28,.27)}}
  else{pr.material.map=m0.map;pr.material.color.copy(m0.c);if(FOGO[k2]&&M[x][z].tree)pr.material.color.setRGB(.78,.62,.5)}pr.material.needsUpdate=true}
 CHAO.length=0;g(st.chaoA).forEach(function(c){CHAO.push(c)});SOLTOS.length=0;g(st.soltos||[]).forEach(function(c){SOLTOS.push(c)});LUZ_CHAO.length=0;g(st.luzChao).forEach(function(c){LUZ_CHAO.push(c)});NUVENS=g(st.nuvens);
 if(st.luz!==luzBat)trocaLuzBat(st.luz);if(st.tempo!==tempo)trocaTempo(st.tempo);
 visV++;luzK='';cacheCam={k:'',c:null};modo=null;caminho=null;livrePend=null;limpaMarcas();checaVisao();fxStatus();orderBar();mostraAlvo(null);if(ativo){painel(ativo);focoTurno(ativo)}
 pilha=ativo?[paginaPrincipal(ativo)]:[];desenhaMenu();botoesJogada()}
function voltaJogada(d){if(!podeJogada(d))return false;JOG_I+=d;poeFoto(JOG[JOG_I]);log(d<0?'<i>O mestre volta uma jogada.</i>':'<i>O mestre refaz a jogada.</i>','sep');botoesJogada();return true}
function botoesJogada(){var a=document.getElementById('bVolta'),b=document.getElementById('bRefaz');if(a)a.disabled=!podeJogada(-1);if(b)b.disabled=!podeJogada(1)}
function menu(){pilha=ativo?[paginaPrincipal(ativo)]:[];desenhaMenu();marcaJogada()}
/* ícone de cada item do menu */
var ICON_ROT={'Procurar':'ver','Encerrar turno':'fim','Agir sozinho':'auto','Expulsar Mortos-Vivos':'sol','Disparada':'disparada','Esquivar':'escudo','Desengajar':'recua','Esconder':'olho','Poção de Cura':'pocao','Poção (Mãos Rápidas)':'pocao','Surto de Ação':'surto','Retomar o Fôlego':'coracao','Fúria Frenética':'espada','Espírito Combativo':'reforco','Mover a Marca':'mira','Disparada (ardilosa)':'disparada','Desengajar (ardilosa)':'recua','Esconder (ardilosa)':'olho','Desengajar (fuga ágil)':'recua','Esconder (fuga ágil)':'olho','Disparada (Recuo)':'disparada'};
var ARMA_IC={'Machado de Batalha':'machado','Rapieira':'espada','Cajado':'cajado','Arco Longo':'arco','Maça':'maca','Cimitarra':'espada','Pancada':'punho','Besta Leve':'arco','Ataque desarmado':'punho','Adaga':'espada','Machadinha':'machado','Machado Grande':'machado','Frasco de óleo':'pocao'};
var MAGIA_IC={'esquentar-metal':'fogo',sugestao:'olho','invocar-fera':'coracao','alterar-se':'reforco','chama-continua':'fogo','forca-fantasma':'olho','coroa-loucura':'olho','acalmar-emocoes':'coracao','pirotecnia':'fogo','garra-terrena':'corrente','lamina-sombria':'espada','vento-protetor':'recua','espirito-curativo':'coracao','redemoinho-poeira':'nevoa','lufada-vento':'recua',levitacao:'recua','passos-sem-pegadas':'recua','aprimorar-habilidade':'reforco','prender-terra':'corrente','crescer-espinhos':'ponto',silencio:'nevoa','vinculo-protecao':'escudo','sopro-dragao':'fogo','arma-espiritual':'espada','lamina-flamejante':'fogo','esfera-flamejante':'fogo','imagem-espelhada':'magia',escuridao:'nevoa','aumentar-reduzir':'bonus','protecao-veneno':'coracao','nuvem-adagas':'espada','raio-lua':'olho','chicote-mental':'magia',nublar:'nevoa','visao-escuro':'olho','golpe-marcador':'espada','cravo-mental':'magia','raio-enfraquecimento':'magia',teia:'corrente',auxilio:'coracao','restauracao-menor':'coracao','pele-arvore':'escudo','arma-magica':'espada',invisibilidade:'olho','ver-invisibilidade':'olho','flecha-acida':'pocao',despedacar:'bonus',chamuscador:'fogo','bolas-neve':'gelo','cegueira-surdez':'olho','servo-invisivel':'punho','imagem-silenciosa':'olho','detectar-magia':'olho','detectar-bem-mal':'olho','criar-destruir-agua':'nevoa','duelo-compelido':'espada','bom-fruto':'coracao','elo-bestial':'corrente','comando':'olho','santuario':'escudo','spray-cores':'sol','amizade-animal':'coracao','salto':'disparada','protecao-bem-mal':'escudo','passos-longos':'disparada','enredar':'corrente','area-escorregadia':'recua','fogo-fadas':'sol','nevoa-obscurecente':'nevoa','catapulta':'punho','sussurros':'olho','tremor-terra':'punho','acido-tasha':'pocao','raio-caos':'magia','raio-bruxa':'bonus','absorver-elementos':'escudo','queda-suave':'recua','repreensao-infernal':'fogo','destruicao-lancinante':'fogo','destruicao-trovejante':'bonus','destruicao-colerica':'olho','golpe-enredante':'corrente','saraivada-espinhos':'arco','golpe-zefiro':'disparada','bruxaria':'lua','causar-medo':'olho','riso-historico':'lua','enfeiticar':'coracao','heroismo':'reforco','faca-gelo':'gelo','maos-flamejantes':'fogo','onda-trovejante':'bonus','bracos-hadar':'corrente','infligir':'lua','raio-nauseante':'nevoa','orbe-cromatico':'magia','vitalidade-falsa':'coracao','agathys':'gelo','armadura-arcana':'escudo','escudo-fe':'escudo','favor-divino':'sol','perdicao':'olho','ilusao-menor':'olho','moldar-terra':'punho','moldar-agua':'gelo','criar-fogueira':'fogo','globos-luz':'sol','controlar-chamas':'fogo','maos-magicas':'punho','lamina-trovejante':'espada','lamina-fogo':'fogo','golpe-certeiro':'mira','protecao-laminas':'escudo','produzir-chama':'fogo','pedra-encantada':'punho','shillelagh':'cajado','orientacao':'reforco','resistencia':'escudo','rajada-vento':'nevoa','rajada-mistica':'magia','badalar':'lua','zombaria':'olho','rajada-veneno':'nevoa','respingo-acido':'pocao','toque-arrepiante':'lua','enregelar':'gelo','lasca-mental':'magia','selvageria':'punho','estrondo':'bonus','explosao-espadas':'espada','palavra-radiante':'sol','chicote-espinhos':'corrente','infestacao':'aranha','atracao-eletrica':'bonus','raio-fogo':'fogo','raio-ardente':'fogo','bola-fogo':'fogo','raio-gelo':'gelo','toque-chocante':'bonus','misseis':'magia','sono':'lua','passos-longos':'mover','recuo':'disparada','passo-nebuloso':'nevoa','patas-aranha':'aranha','voo':'pena','velocidade':'bonus','chama-sagrada':'sol','poupar':'coracao','bencao':'reforco','curar':'coracao','palavra':'coracao','palavra-massa':'coracao','raio-guia':'sol','imobilizar':'corrente','marca':'mira'};
function icone(it){if(it.ic)return ic(it.ic);if(it.magia)return ic(MAGIA_IC[it.magia]||'magia');if(it.arma)return ic(ARMA_IC[it.arma.nome]||(it.arma.distancia?'arco':'espada'));return ic(ICON_ROT[it.rot]||'ponto')}
function detalhe(t){return String(t).replace(/●/g,'<i class="pip on"></i>').replace(/○/g,'<i class="pip"></i>')}
function cap(s){s=String(s||'');return s.charAt(0).toUpperCase()+s.slice(1)}
function recursos(u){return '<div class="rc"><span class="'+(u.acao||u.acaoExtra?'on':'')+'" title="Ação'+(u.acaoExtra&&!u.acao?' extra (Velocidade)':'')+'"><i class="cu a"></i>Ação</span><span class="'+(u.bonus?'on':'')+'" title="Ação bônus"><i class="cu b"></i>Bônus</span><span class="'+(u.reacao?'on':'')+'" title="Reação"><i class="cu r"></i>Reação</span><span class="mv"><b>'+movAqui(u)+'</b> casa'+(movAqui(u)===1?'':'s')+'</span></div>'}

/* posição do menu (escolhida nas opções): ao lado do personagem ou fixo à esquerda/direita */
var MODOS={'lado':'Ao lado do personagem','esq-cima':'Esquerda, em cima','esq-meio':'Esquerda, no meio','esq-baixo':'Esquerda, embaixo','dir-meio':'Direita, no meio'};
var menuModo='esq-meio';try{var _m=localStorage.getItem('vila.menu');if(MODOS[_m])menuModo=_m}catch(x){}
var menuW=262,menuH=300,notaH=0,menuApos=0,menuLado=1,menuPos='',LIM={};
function medeMenu(){if(cmd.hidden)return;menuW=cmd.offsetWidth;menuH=cmd.offsetHeight}
function aplicaModo(){cmd.className=cmd.className.replace(/\s*\bm-[\w-]+/g,'')+' m-'+menuModo;if(menuModo!=='lado'){cmd.style.transform='';cmd.classList.remove('esq','sem-rabo','notabaixo')}
 stage.classList.toggle('rail-esq',menuModo==='dir-meio');
 [].forEach.call(document.querySelectorAll('#posi [data-p]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.p===menuModo))});var pn=$('#posn');if(pn)pn.textContent=MODOS[menuModo];menuPos='';arranjo()}
/* medidas da tela: altura do topo, fichas, barra de escolha e o espaço do menu */
var pedeH=0;
function arranjo(){
 var st=stage.getBoundingClientRect(),W=st.width,Hh=st.height,fone=W<=640,topo=$('#topo'),tb=0;
 [].forEach.call(topo.children,function(c){tb=Math.max(tb,c.offsetTop+c.offsetHeight)});
 stage.style.setProperty('--topo-h',tb+'px');
 var up=$('#upanel'),tp=$('#tpanel'),pede=$('#pede'),hu=up.hidden?0:up.offsetHeight,ht=tp.hidden?0:tp.offsetHeight,rt=$('#upanel .rt')||$('#tpanel .rt'),sai=rt?Math.max(0,-rt.offsetTop):0;
 tp.style.bottom=fone&&hu?'calc(var(--sb) + '+(12+hu+sai+8)+'px)':'';
 if(!tp.hidden)ht=tp.offsetHeight;
 var pb=12,re=$('#reage'),pq=!re.hidden?re:pede;pede.style.width='';re.style.width='';
 if(!pq.hidden){var lado=Math.max(up.hidden?0:up.offsetWidth,tp.hidden?0:tp.offsetWidth)+24,livre=W-2*lado;
  if(fone)pb=12+(hu?hu+sai+8:0)+(ht?ht+sai+8:0);
  else if(livre>=400)pq.style.width=Math.min(560,livre)+'px';
  else pb=12+Math.max(hu,ht)+(hu||ht?sai+10:0)}
 stage.style.setProperty('--pede-b',pb+'px');pedeH=pede.hidden?0:pede.offsetHeight;   /* no celular, o menu termina acima da barra de escolha */
 var barra=fone&&!pq.hidden?pb+pq.offsetHeight+8:0,cb=Math.max(barra,12+(hu?hu+sai+10:0)+(fone&&ht?ht+sai+8:0)),sbpx=Math.max(0,(parseFloat(getComputedStyle(up).bottom)||12)-12);
 stage.style.setProperty('--cmd-b',cb+'px');
 /* faixa vertical livre para o menu fixo; a nota fica acima (ou abaixo, no modo "em cima") */
 var t0=tb+8,f0=Hh-sbpx-cb-8,cartao=$('#ultimo');
 if(menuModo==='dir-meio')f0=Hh-sbpx-Math.max(barra,12+(ht?ht+sai+8:0))-8;
 if(!cartao.hidden&&cartao.style.visibility!=='hidden'){var cl=cartao.offsetLeft,cr2=cl+cartao.offsetWidth,mx0=menuModo==='dir-meio'?W-12-menuW:12,mx1=mx0+menuW;if(menuModo==='lado'||(cl<mx1&&cr2>mx0))t0=Math.max(t0,cartao.offsetTop+cartao.offsetHeight+8)}
 if(menuModo==='esq-cima')f0-=56;else t0+=56;
 LIM={W:W,H:Hh,topo:menuModo==='lado'?t0:tb+8,t0:t0,f0:f0,cam:fone||menuModo==='dir-meio'?0:58,baixo:[]};
 [up,tp,pede,re].forEach(function(e){if(e.hidden)return;var r=e.getBoundingClientRect(),sobe=e.classList.contains('ficha')?sai:0;LIM.baixo.push({x0:r.left-st.left,x1:r.right-st.left,y:r.top-st.top-sobe})});
 stage.style.setProperty('--cmd-max',Math.max(150,(menuModo==='lado'?Hh-tb-24-(fone?cb:0):f0-t0))+'px');
 medeMenu();posMenu(true)}
/* quantos bonecos (vivos, fora quem age) ficariam embaixo do menu nesta posição */
function cobertos(x,y,W,Hh){var n=0,v=new T.Vector3();U.forEach(function(o){if(o===ativo||o.morto)return;var p=o.spr.position;v.set(p.x,p.y+(49-o.F.top)*.5/PPU,p.z).project(cam);
 var ox=(v.x+1)/2*W,oy=(1-v.y)/2*Hh;if(ox>x-16&&ox<x+menuW+16&&oy>y-34&&oy<y+menuH+34)n++});return n}
function posMenu(forca){
 if(cmd.hidden||!ativo)return;
 if(menuModo!=='lado'){if(!forca)return;var top=menuModo==='esq-baixo'?null:menuModo==='esq-cima'?LIM.t0:Math.max(LIM.t0,LIM.t0+(LIM.f0-LIM.t0-menuH)/2);
  if(top!=null)cmd.style.setProperty('--cmd-top',Math.round(top)+'px');return}
 var PX=C.PX,W=LIM.W||stage.clientWidth,Hh=LIM.H||stage.clientHeight,s=ativo.spr.position;
 vtmp.set(s.x,s.y+(49-ativo.F.top)/PPU,s.z).project(cam);var hx=(vtmp.x+1)/2*W,hy=(1-vtmp.y)/2*Hh;
 vtmp.set(s.x,s.y,s.z).project(cam);var fy=(1-vtmp.y)/2*Hh,meio=hy+(fy-hy)*.42;
 var gap=12*PX+14,esq=12,dir=W-12-(LIM.cam||0);
 function xDe(l){return l>0?hx+gap:hx-gap-menuW}
 function cabe(l){var x=xDe(l);return x>=esq&&x+menuW<=dir}
 if(forca&&cabe(1)&&cabe(-1)){var y0=Math.max(LIM.topo||90,hy-22);if(cobertos(xDe(-menuLado),y0,W,Hh)<cobertos(xDe(menuLado),y0,W,Hh))menuLado=-menuLado}
 if(!cabe(menuLado)&&cabe(-menuLado))menuLado=-menuLado;
 if(!cabe(menuLado)&&!cabe(-menuLado))menuLado=hx<W/2?1:-1;
 var x=Math.max(esq,Math.min(dir-menuW,xDe(menuLado))),fundo=Hh-12;
 (LIM.baixo||[]).forEach(function(b){if(x<b.x1&&x+menuW>b.x0)fundo=Math.min(fundo,b.y-8)});
 var topo=LIM.topo||90,y=Math.max(topo,Math.min(fundo-menuH,hy-22));
 var ry=Math.max(18,Math.min(menuH-18,meio-y)),longe=Math.abs(meio-(y+ry))>20||Math.abs((menuLado>0?x-hx:hx-x-menuW)-gap)>16;
 var baixo=y-70<topo;
 var k=Math.round(x)+','+Math.round(y)+','+Math.round(ry)+','+menuLado+','+longe+','+baixo;
 if(k===menuPos&&!forca)return;menuPos=k;
 cmd.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';cmd.style.setProperty('--ry',Math.round(ry)+'px');
 cmd.classList.toggle('esq',menuLado<0);cmd.classList.toggle('sem-rabo',longe);cmd.classList.toggle('notabaixo',baixo)}
window.addEventListener('resize',function(){arranjo()});
function esconde(el){if(!el.hidden){el.hidden=true;return true}return false}
function controla(u){return !!u&&!u.morto&&u.hp>0&&(u.team==='a'||!auto)}
function desenhaMenu(){
 var pede=$('#pede');cacheCam.k='';
 if(!ativo||(busy&&!modo)||(ativo.team==='b'&&auto&&!modo)){livrePend=null;var a=esconde(cmd),b=esconde(pede);if(a||b)arranjo();return}
 if(modo&&menuModo==='lado'){if(esconde(cmd))arranjo()}else listaMenu();
 if(modo||livrePend)desenhaPede();else if(esconde(pede))arranjo();
 if(!modo)preparaLivre();
}
function botaoItem(it,i){var viv=!!(modo&&((it.arma&&modo.tipo==='arma'&&modo.arma===it.arma&&!modo.outraMao===!it.outraMao)||(it.magia&&(modo.tipo==='magia'||modo.tipo==='confirma')&&modo.id===it.magia)));
 return '<button class="ci'+(it.ok||viv?'':' off')+(viv?' vivo':'')+'" data-i="'+i+'"'+(it.ok||viv?'':' aria-disabled="true"')+(viv?' aria-pressed="true"':'')+'>'+icone(it)+'<span>'+it.rot+'</span>'+
  (it.dir?'<small class="det">'+detalhe(it.dir)+'</small>':'')+(it.cont||it.custo?'<span class="dir">'+(it.cont?'<em class="ct">'+it.cont+'</em>':'')+(it.custo?'<i class="cu '+it.custo+'"></i>':'')+'</span>':'')+'</button>'}
function listaMenu(){
 var p=pilha[pilha.length-1]||paginaPrincipal(ativo),L=p.L,u=ativo,sec=null,pe='',ab=false;
 var h='<div class="cab"><span class="tt">'+u.name+'</span>'+(escondido(u)?'<span class="esc">'+ic('olho')+'escondid'+oa(u)+'</span>':'')+'</div>'+recursos(u)+'<div class="lista">';
 L.forEach(function(it,i){
  if(it.pe){pe+=botaoItem(it,i);return}
  if(it.grupo==='mais'&&!maisAcoes){if(!ab){ab=true;h+='<button class="ci mais" data-mais="1" aria-expanded="false"><span>Outras ações</span>'+ic('seta')+'</button>'}return}
  if(it.sec!==sec){sec=it.sec;h+=it.grupo==='mais'?'<button class="sec mais ab" data-mais="1" aria-expanded="true"><span>'+sec+'</span>'+ic('seta')+'</button>':'<div class="sec"><span>'+sec+'</span>'+(it.secX||'')+'</div>'}
  h+=botaoItem(it,i)});
 h+='</div>'+(pe?'<div class="pe">'+pe+'</div>':'')+'<p class="aj pad"></p><i class="rabo"></i>';
 var novo=cmd.hidden,lst=cmd.querySelector('.lista'),rolou=lst?lst.scrollTop:0;cmd.innerHTML=h;cmd.hidden=false;
 if(!novo&&rolou)cmd.querySelector('.lista').scrollTop=rolou;
 if(novo){var falta=Math.max(0,menuApos-performance.now());cmd.style.animationDelay=Math.round(falta)+'ms';cmd.classList.remove('abre');void cmd.offsetWidth;cmd.classList.add('abre');
  if(falta){cmd.classList.add('espera');setTimeout(function(){cmd.classList.remove('espera')},falta)}}
 var aj=cmd.querySelector('.aj');
 function ajuda(it,mais){aj.textContent=(it.dica||'')+(mais||'');aj.className='aj'+(it.dica?(it.ok||it.reac?'':' no'):' pad');if(it.magia)cardMagia(u,it.magia,it.dica,it.ok||it.reac);else cardMagia(null)}
 function realce(it){return it.realce&&!busy&&!modo?it.realce():''}
 [].forEach.call(cmd.querySelectorAll('[data-i]'),function(b){var it=L[+b.dataset.i];
  b.onclick=function(){if(busy||!it)return;if(b.classList.contains('vivo')){saiModo();return}if(it.ok)it.fn();else ajuda(it,realce(it))};
  b.onpointerenter=function(e){if(e.pointerType==='mouse'&&it)ajuda(it,realce(it))};
  b.onpointerleave=function(e){if(e.pointerType==='mouse'){aj.className='aj pad';cardDoModo();if(it&&it.realce&&!busy&&!modo)preparaLivre()}}});
 [].forEach.call(cmd.querySelectorAll('[data-mais]'),function(b){b.onclick=function(){maisAcoes=!maisAcoes;listaMenu()}});
 medeMenu();posMenu(true);cardDoModo();
}
/* escolha no mapa: a barra de baixo diz o que fazer; no toque, confirma */
function desenhaPede(){var m=modo,p=$('#pede'),lp=!m&&livrePend;
 var nome=lp?(lp.tipo==='andar'?'Andar':lp.pa.arma.nome):m.tipo==='mover'?(m.salto?'Saltar':'Mover'):m.tipo==='alvo'||(m.tipo==='casa'&&m.nome)?m.nome:m.tipo==='arma'?m.arma.nome+(m.outraMao?' (outra mão)':''):m.mg?m.mg.nome:'';
 var conf=!!lp||!!(m&&m.tipo==='confirma')||!!m.pendK||!!(m.mg&&m.mg.alvo==='aliados'&&m.escolhidos&&m.escolhidos.length)||!!(m.mg&&m.mg.alvo==='inimigo'&&m.escolhidos&&m.escolhidos.length&&!m.mg.repete);
 var gira=!!(m&&m.tipo==='magia'&&m.mg&&m.mg.area&&m.mg.area.forma==='faixa');
 var pv=lp?lp.prev:(m.aviso||(m.pendK?previa(m.pendK):(m.prev||'')));
 var ms=lp?'Toque de novo no mesmo lugar ou confirme.':m.pendK?'Toque de novo no mesmo lugar ou confirme.':m.msg;
 p.innerHTML='<div class="tx"><div class="tt">'+nome+'</div><div class="ms">'+ms+'</div><div class="pv'+(m&&m.aviso?' no':'')+'">'+cap(pv)+'</div></div>'+
  '<div class="bt">'+(conf?'<button class="ci ok" data-i="ok">'+ic('ok')+'Confirmar</button>':'')+(gira?'<button class="ci" data-i="gira">'+ic('recua')+'Girar</button>':'')+'<button class="ci" data-i="x">'+ic('x')+'Cancelar</button></div>';
 var bg=p.querySelector('[data-i=gira]');if(bg)bg.onclick=function(){if(busy||modo!==m)return;ativo.giroArea=ativo.giroArea?0:1;m.mg=mgDe(ativo,m.id);if(m.pendK)previa(m.pendK);desenhaMenu()};
 p.querySelector('[data-i=x]').onclick=function(){if(busy)return;if(lp){livrePend=null;limpaRastro();desenhaMenu()}else saiModo()};
 var bo=p.querySelector('[data-i=ok]');if(bo)bo.onclick=function(){if(busy)return;if(lp){var a=livrePend;livrePend=null;executaLivre(a)}else if(m.tipo==='confirma')confirmaFaz();else if(m.pendK)confirmaToque();else if(m.escolhidos&&m.escolhidos.length){if(m.mg.alvo==='inimigo')disparaVarios();else fimEscolhaAliados()}};
 var era=p.hidden;p.hidden=false;if(era||p.offsetHeight!==pedeH)arranjo()}
function acao(fn){busy=true;limpaMarcas();livrePend=null;rastroG=null;dica.hidden=true;desenhaMenu();Promise.resolve().then(fn).catch(function(e){console.error(e);log('Erro: '+e.message)}).then(function(){if(agendados){rearma=null;return}busy=false;if(ativo&&!fimDeJogo()){marcaJogada();var r=rearma;rearma=null;pilha=[paginaPrincipal(ativo)];
 if(r&&ativo.ataquesRest>0&&controla(ativo)&&inimigos(ativo).some(function(o){return o.hp>0&&armaPadrao(ativo,o,r.arma)}))entraModo(r);else desenhaMenu();painel(ativo);if(ultEvt)hover(pickAt(ultEvt))}else rearma=null})}

/* ======================================================= modos de escolha no mapa */
/* vários alvos: `perto`, todos a até tantos pés um do outro; `cubo`, todos dentro de um cubo desse lado (Lentidão) */
function alvosJuntos(mg,L,t){return L.every(function(o){return mg.cubo?Math.max(Math.abs(o.x-t.x),Math.abs(o.z-t.z))<mg.cubo/R5.PE_CASA&&Math.abs(altura(o)-altura(t))*R5.PE_NIVEL<mg.cubo:!mg.perto||R5.distPes3(o,t,altura(o),altura(t))<=mg.perto})}
function juntosTxt(mg){return mg.cubo?' que caibam num cubo de '+R5.m(mg.cubo):mg.perto?' a até '+R5.m(mg.perto)+' um do outro':''}
function entraModo(m){
 var u=ativo;modo=m;livrePend=null;limpaMarcas();
 if(m.tipo==='mover'){mostraMover(u,m.salto);m.msg=m.salto?'Saltar: as casas marcadas são pousos de salto ('+saltoTxt(u)+'). Laranja: pousa em terreno difícil (Acrobacia).':'Escolha a casa. Laranja: precisa de teste para escalar.'}
 else if(m.tipo==='arma'){m.alvos=alvosValidos(u,{tipo:'arma',arma:m.arma});m.alvos.forEach(function(o){marca(o.x,o.z,'alvo')});
  m.longe=m.arma.distancia?[]:inimigos(u).filter(function(o){return o.hp>0&&!ocultoDe(o,u.team)&&m.alvos.indexOf(o)<0&&aproxima(u,o,m.arma)});m.longe.forEach(function(o){marca(o.x,o.z,'longe')});
  m.msg=m.longe.length&&!m.alvos.length?'Escolha o alvo: '+u.name+' anda até ele e ataca.':'Escolha o alvo de '+m.arma.nome+(m.longe.length?' (os mais longe: anda até eles e ataca).':'.')+(u.ataquesRest>0?(u.ataquesRest>1?' Faltam ':' Falta ')+u.ataquesRest+' ataque'+(u.ataquesRest>1?'s':'')+'.':'');if(m.outraMao)m.msg='Outra mão, como ação bônus ('+m.arma.nome+'): escolha o alvo.'}
 else if(m.tipo==='alvo'){m.alvos.forEach(function(o){marca(o.x,o.z,o.team===u.team?'aliado':'alvo')})}
 else if(m.tipo==='casa'){m.casas.forEach(function(k){var p=k.split(',');marca(+p[0],+p[1],'casa')})}
 else if(m.tipo==='confirma'){var cmg=m.mg;marca(u.x,u.z,'aliado');if(cmg.alvo==='aoRedor')(cmg.area?celulas(u,cmg,[u.x,u.z]):areaDe(u.x,u.z,5)).forEach(function(q){if(q[0]!==u.x||q[1]!==u.z)marca(q[0],q[1],'casa')})}
 else if(m.tipo==='magia'){var mg=mgDe(u,m.id);m.mg=mg;
  if(mg.alvo==='direcao')m.msg='Escolha a direção ('+B5.nomeArea(mg.area)+').';
  else if(mg.alvo==='ponto'){m.msg='Escolha o centro da área ('+R5.m(mg.alcance)+' de alcance, '+(mg.area?B5.nomeArea(mg.area):'raio '+R5.m(mg.raio))+').';areaAlcance(u,mg.alcance)}
  else if(mg.alvo==='casa'){m.msg='Escolha para onde teleportar: uma casa livre e à vista, a até '+R5.m(mg.alcance)+'.';for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(casaTeleporte(u,mg,x,z))marca(x,z,'casa')}
  else if(mg.alvo==='lugar'){m.casas=casasLugar(u,mg);m.casas.forEach(function(k){var p=k.split(',');marca(+p[0],+p[1],'casa')});m.msg=mg.lugar==='imagem'?LUGAR_MSG.imagem.replace('até 18 m','até '+R5.m(mg.alcance)):LUGAR_MSG[mg.lugar]}
  else if(mg.alvo==='aliados'){m.alvos=alvosValidos(u,{tipo:'magia',id:m.id});m.escolhidos=mg.todos?m.alvos.slice():[];m.alvos.forEach(function(o){marca(o.x,o.z,mg.todos?'alvo':'aliado')});m.msg=mg.todos?'Todos ao alcance já estão escolhidos: toque em alguém para tirar, e confirme.':mg.max>1?'Toque em até '+mg.max+' aliados e confirme.':'Toque no aliado e confirme.'}
  else{m.alvos=alvosValidos(u,{tipo:'magia',id:m.id});m.alvos.forEach(function(o){marca(o.x,o.z,o===u||mg.alvo!=='inimigo'?'aliado':'alvo')});m.msg=mg.ouSi?'Escolha o alvo para arremessar a chama, ou toque em '+u.name+' para só acender.':'Escolha o alvo de '+mg.nome+'.';
   if(mg.alvo==='inimigo'&&nAlvosMagia(u,mg)>1){m.escolhidos=[];m.msg=mg.repete?'Escolha o alvo de cada raio ('+nAlvosMagia(u,mg)+'): pode repetir.':'Toque em até '+nAlvosMagia(u,mg)+' inimigos'+juntosTxt(mg)+' e confirme.'}
   if(mg.apoio==='dissipar'){m.objetos=casasMagicas(u,mg);m.objetos.forEach(function(k){var p=k.split(',');if(!occVisto(+p[0],+p[1],u.team))marca(+p[0],+p[1],'casa')});m.msg='Escolha a criatura'+(m.objetos.length?', ou uma casa marcada com a magia que quer acabar':'')+' (até '+R5.m(mg.alcance)+').'}
   if(mg.incendeia==='alvo'){m.objetos=objetosAlcance(u,mg);m.objetos.forEach(function(k){var p=k.split(',');marca(+p[0],+p[1],'alvo')});if(m.objetos.length)m.msg='Escolha o alvo de '+mg.nome+': uma criatura ou um objeto que pega fogo (caixote, barril, árvore).'}}}
 desenhaMenu();
}
function areaAlcance(u,alc){}
/* magia só em si mesmo: o próprio item do menu já é a confirmação */
/* espaço maior (decisão do Gabriel): o menu pergunta o círculo só quando há mais de um possível; com um só, usa esse */
var ROT_CIRC={pv:'+# PV máximos e atuais',mais:'+# no ataque e no dano',maisElem:'+# no ataque e #d4 no dano',raioTxt:'#',tardio:'# de ácido no fim do turno dele',golpe:'golpe +#',acido:'# de ácido por turno',caos:'2d8 + #',proxGolpe:'#',danoExp:'explosão #',dano:'dano #',cura:'cura #',misseis:'# dardos',sono:'# de PV de criaturas',spray:'# de PV de criaturas',max:'# alvos',alvos:'# alvos',raios:'# raios',pvt:'# PV temporários',frio:'# de frio no revide'};
function ganhoCirculo(u,id,c){var m=MG[id],ce=u.circEsc;u.circEsc={id:id,c:c};var x=mgDe(u,id);u.circEsc=ce;if(!MAIS_CIRCULO[id]||c<=m.circ)return '';
 return Object.keys(ROT_CIRC).filter(function(k){return x[k]!=null&&!(k==='mais'&&x.maisElem)&&JSON.stringify(x[k])!==JSON.stringify(m[k])}).map(function(k){return ROT_CIRC[k].replace(/#/g,k==='proxGolpe'?txtProx(x[k]):x[k])}).join(', ')}
function txtProx(p){return [p.dano?'+'+p.dano+(p.tipo?' '+p.tipo:''):'',p.dur?p.dur+' por turno':'',p.area?p.area+' em volta':''].filter(Boolean).join(', ')}
function paginaCirculo(u,id,cs,depois){var m=MG[id],L=[];
 var kcP=kiDaMagia(u,id);cs.forEach(function(c){var g=ganhoCirculo(u,id,c),base=c===m.circ;L.push(item(c+'º círculo',kcP?(kcP+c-m.circ)+' ki':slotsTxt(u,c),true,function(){u.circEsc={id:id,c:c};pilha.pop();depois()},
  (base?'O círculo da magia':kcP?'Como magia de '+c+'º círculo':'Espaço de '+c+'º círculo')+(g?': '+g:base?'':': a magia não muda (só gasta o espaço maior)')+(kcP?'. Sobram '+(u.rec.ki-kcP-c+m.circ)+' de ki.':'. Sobra'+(u.slots[c]-1===1?'':'m')+' '+(u.slots[c]-1)+' de '+c+'º.'),{sec:'Em que círculo conjurar '+m.nome+'?',custo:m.tempo==='bonus'?'b':m.tempo==='reacao'?'r':'a',magia:id}))});
 L.push(item('◂ Voltar','',true,function(){u.circEsc=null;volta()},'',{pe:true,ic:'voltar'}));
 return {titulo:m.nome,L:L,ajuda:''}}
function perguntaCirculo(u,id,depois){var cs=circulosPossiveis(u,id);if(u.circEsc&&u.circEsc.id===id)return false;
 if(cs.length>1){pilha.push(paginaCirculo(u,id,cs,depois));desenhaMenu();return true}
 if(cs.length===1&&cs[0]>MG[id].circ)u.circEsc={id:id,c:cs[0]};return false}
/* card da magia: nome, círculo, tempo, alcance e duração e a descrição do catálogo do criador; embaixo, os números no combate e a dica */
function catMagia(mg){var C=window.CRIADOR5,k=mg.ck||mg.en.toLowerCase().replace(/'/g,'').replace(/\s+/g,'-');return C&&C.IX&&C.IX.sp?C.IX.sp[k]||null:null}
function cardMagia(u,id,dica,ok){var el=cmd.querySelector('.mgc');if(!u||!id||!MG[id]){if(el)el.remove();cmd.classList.remove('com-card');return}
 var mg=mgDe(u,id),c=catMagia(MG[id]),dur=c?c[7]+(/C/.test(c[8])?' (concentração)':''):'';
 var h='<div class="t">'+mg.nome+' <i>'+mg.en+'</i></div><div class="m">'+[MG[id].circ?MG[id].circ+'º círculo'+(mg.gasta&&mg.gasta>MG[id].circ?' (no '+mg.gasta+'º)':''):MG[id].interna?'habilidade':'truque',c?c[4]:'',c?c[5]:'',dur].filter(Boolean).join(' · ')+'</div>'+
  (c?'<p>'+c[10]+'</p>':'')+'<div class="cb">No combate: '+metaMagia(mg)+'</div>'+(dica&&dica.indexOf(mg.nome+' (')!==0?'<div class="dc'+(ok?'':' no')+'">'+dica+'</div>':'');
 if(!el){el=document.createElement('div');el.className='mgc';cmd.appendChild(el)}el.innerHTML=h;cmd.classList.add('com-card');
 /* do lado do menu que tem espaço; sem espaço dos dois lados (celular), em cima do menu */
 var r=cmd.getBoundingClientRect(),W=innerWidth;el.classList.remove('esq','cima','baixo');
 if(r.right+8+292>W-8){if(r.left-8-292>=8)el.classList.add('esq');else{el.classList.add('cima');if(r.top-el.offsetHeight-6<8)el.classList.add('baixo')}}}
/* enquanto escolhe o alvo de uma magia (ou confirma uma sem alvo), o card dela fica à mostra */
function cardDoModo(){if(cmd.hidden||!ativo)return;if(modo&&(modo.tipo==='magia'||modo.tipo==='confirma')&&modo.id)cardMagia(ativo,modo.id,'',true);else cardMagia(null)}
/* magia sem alvo (em si, ou em volta): pede confirmação, para não sair sem querer (pedido do Gabriel) */
var semConfirma=false;
function confirmaMagia(u,id){var mg=mgDe(u,id);if(semConfirma){usaTempo(u,mg);acao(function(){return conjurar(u,id,mg.alvo==='si'?u:null)});return}
 entraModo({tipo:'confirma',id:id,mg:mg,msg:'Conjurar '+mg.nome+(mg.alvo==='si'?' em '+u.name:' em volta de '+u.name)+'?',prev:metaMagia(mg)})}
function confirmaFaz(){var u=ativo,m=modo;if(!m||m.tipo!=='confirma')return;modo=null;limpaMarcas();usaTempo(u,m.mg);acao(function(){return conjurar(u,m.id,m.mg.alvo==='si'?u:null)})}
function escolheMagia(u,id){var mg=mgDe(u,id);if(perguntaCirculo(u,id,function(){escolheMagia(u,id)}))return;if(mg.alvo==='aoRedor'||mg.alvo==='si'){confirmaMagia(u,id);return}entraModo({tipo:'magia',id:id})}
function saiModo(){if(ativo&&ativo.circEsc)ativo.circEsc=null;modo=null;limpaMarcas();desenhaMenu()}
function fimEscolhaAliados(){var u=ativo,m=modo,ids=m.escolhidos.slice();modo=null;limpaMarcas();var mg=m.mg;if(mg.tempo==='bonus')u.bonus=false;else u.acao=false;acao(function(){return conjurar(u,m.id,null,ids)})}
function alvoArma(u,m,t){return !!t&&t!==u&&t.team!==u.team&&!t.morto&&t.hp>0&&!!armaPadrao(u,t,m.arma)}
function tocaNoModo(k){
 var u=ativo,m=modo,t=k.u||(k.t?occVisto(k.t[0],k.t[1],ativo.team):null);
 if(m.tipo==='confirma'){if(t===u)confirmaFaz();return}
 if(m.tipo==='alvo'){if(!t||m.alvos.indexOf(t)<0){if(!t&&!k.t)saiModo();return}modo=null;limpaMarcas();m.faz(t);return}
 if(m.tipo==='casa'){var tc=k.u?[k.u.x,k.u.z]:k.t;if(!tc||m.casas.indexOf(chave(tc[0],tc[1]))<0){if(!k.u&&!k.t)saiModo();return}modo=null;limpaMarcas();m.faz(tc[0],tc[1]);return}
 if(m.tipo==='mover'){if(!k.t)return;var c=caminho&&caminho[k.t[0]+','+k.t[1]];if(!c)return;modo=null;acao(function(){return andar(u,c)});return}
 if(m.tipo==='arma'){if(!alvoArma(u,m,t)){if(!t){saiModo()}return}var pa=armaPadrao(u,t,m.arma);modo=null;atacaCom(u,t,pa,{outraMao:m.outraMao});return}
 if(m.tipo==='magia'){var mg=m.mg;
  if(mg.alvo==='direcao'){if(!k.t||(k.t[0]===u.x&&k.t[1]===u.z))return;modo=null;usaTempo(u,mg);acao(function(){return conjurar(u,m.id,null,k.t)});return}
  if(mg.alvo==='ponto'){if(!k.t)return;if(!alcancaPonto(u,mg,k.t[0],k.t[1]))return;modo=null;usaTempo(u,mg);acao(function(){return conjurar(u,m.id,null,k.t)});return}
  if(mg.alvo==='lugar'){var tq=k.u?[k.u.x,k.u.z]:k.t;if(!tq||m.casas.indexOf(chave(tq[0],tq[1]))<0)return;modo=null;usaTempo(u,mg);acao(function(){return conjurar(u,m.id,null,tq)});return}
  if(mg.alvo==='casa'){if(!k.t)return;var x=k.t[0],z=k.t[1];if(!casaTeleporte(u,mg,x,z))return;modo=null;usaTempo(u,mg);acao(function(){return conjurar(u,m.id,null,[x,z])});return}
  if(mg.alvo==='inimigo'&&m.escolhidos){if(!t||m.alvos.indexOf(t)<0)return;var nA=nAlvosMagia(u,mg),ja=m.escolhidos.indexOf(t);
   if(mg.repete)m.escolhidos.push(t);else if(ja>=0)m.escolhidos.splice(ja,1);else{if(!alvosJuntos(mg,m.escolhidos,t)){m.aviso='Os alvos precisam '+(mg.cubo?'caber num cubo de '+R5.m(mg.cubo):'estar a até '+R5.m(mg.perto)+' um do outro')+'.';desenhaMenu();return}m.escolhidos.push(t)}m.aviso='';
   if(m.escolhidos.length>=nA){disparaVarios();return}
   limpaMarcas();m.alvos.forEach(function(o){var c=m.escolhidos.filter(function(e){return e===o}).length;marca(o.x,o.z,c?'teste':'alvo')});m.msg=(mg.repete?'Raio '+(m.escolhidos.length+1)+' de '+nA+': escolha o alvo (pode repetir).':m.escolhidos.length+' de '+nA+' escolhidos: toque em outro'+(mg.perto?' a até '+R5.m(mg.perto):mg.cubo?' dentro do mesmo cubo de '+R5.m(mg.cubo):'')+' ou confirme.');desenhaMenu();return}
  if(mg.ouSi&&t===u){modo=null;usaTempo(u,mg);acao(function(){return conjurar(u,m.id,u)});return}
  if(mg.alvo==='aliados'){if(!t||m.alvos.indexOf(t)<0)return;var i=m.escolhidos.indexOf(t);if(i>=0)m.escolhidos.splice(i,1);else if(m.escolhidos.length<mg.max)m.escolhidos.push(t);limpaMarcas();m.alvos.forEach(function(o){marca(o.x,o.z,m.escolhidos.indexOf(o)>=0?'alvo':'aliado')});m.msg=mg.todos?m.escolhidos.length+' de '+m.alvos.length+' escolhidos. Confirme.':mg.max>1?m.escolhidos.length+' de '+mg.max+' escolhidos. Confirme.':(m.escolhidos.length?m.escolhidos[0].name+'. Confirme.':'Toque no aliado e confirme.');desenhaMenu();return}
  if((!t||m.alvos.indexOf(t)<0)&&m.objetos&&k.t&&m.objetos.indexOf(chave(k.t[0],k.t[1]))>=0){var qo=k.t;modo=null;usaTempo(u,mg);acao(function(){return mg.apoio==='dissipar'?conjurar(u,m.id,null,qo):conjurarObjeto(u,m.id,qo)});return}
  if(!t||m.alvos.indexOf(t)<0)return;modo=null;
  if(m.moverMarca){var mk2=u.conc.efeito,velho=u.conc.alvos[0];u.bonus=false;u.conc.alvos=[t];t.ef[mk2]=mk2==='bruxaria'?{fonte:u,atr:velho&&velho.ef.bruxaria?velho.ef.bruxaria.atr:'for'}:{fonte:u};if(velho&&velho!==t)delete velho.ef[mk2];flutua(t,mk2==='marca'?'marcado':'bruxaria','#ffd08a');log('<b>'+u.name+'</b> move a '+(mk2==='marca'?'Marca do Caçador':'Bruxaria')+' para '+t.name+'.');painel(t);menu();return}
  usaTempo(u,mg);acao(function(){return conjurar(u,m.id,t)});return}
}
/* no toque não existe "passar o mouse": o 1º toque escolhe e mostra a chance, o 2º (ou ✓) confirma */
function valido(k){var u=ativo,m=modo,t=k.u||(k.t&&ativo?occVisto(k.t[0],k.t[1],ativo.team):null);if(!m||!u)return false;
 if(m.tipo==='mover')return !!(k.t&&caminho&&caminho[k.t[0]+','+k.t[1]]);
 if(m.tipo==='casa'){var tw=k.u?[k.u.x,k.u.z]:k.t;return !!(tw&&m.casas.indexOf(chave(tw[0],tw[1]))>=0)}
 if(m.tipo==='arma')return alvoArma(u,m,t);
 if(m.tipo==='alvo')return !!(t&&m.alvos.indexOf(t)>=0);
 if(m.tipo==='magia'){var mg=m.mg;
  if(mg.alvo==='direcao')return !!(k.t&&!(k.t[0]===u.x&&k.t[1]===u.z));
  if(mg.alvo==='ponto')return !!(k.t&&alcancaPonto(u,mg,k.t[0],k.t[1]));
  if(mg.alvo==='lugar'){var tv=k.u?[k.u.x,k.u.z]:k.t;return !!(tv&&m.casas.indexOf(chave(tv[0],tv[1]))>=0)}
  if(mg.alvo==='casa')return !!k.t&&casaTeleporte(u,mg,k.t[0],k.t[1]);
  return !!(t&&m.alvos&&m.alvos.indexOf(t)>=0)||!!(m.objetos&&k.t&&m.objetos.indexOf(chave(k.t[0],k.t[1]))>=0)}
 return false}
function armaToque(k){var m=modo,tt=k.u?[k.u.x,k.u.z]:k.t;if(!tt)return;var key=tt[0]+','+tt[1];
 if(m.pend===key){var pk=m.pendK;m.pend=null;m.pendK=null;tocaNoModo(pk);return}
 hover(k);
 if(!valido(k)){if(m.tipo==='arma'&&!(k.u||occ(tt[0],tt[1]))){saiModo();return}m.pend=null;m.pendK=null;m.aviso='Aí não dá. Escolha uma casa marcada.';desenhaMenu();return}
 m.pend=key;m.pendK=k;m.aviso='';desenhaMenu()}
function nAlvosMagia(u,mg){return mg.alvos||(mg.repete?(mgDe(u,mg.id).raios||1):1)}
function disparaVarios(){var u=ativo,m=modo,ids=m.escolhidos.slice();modo=null;limpaMarcas();usaTempo(u,m.mg);acao(function(){return conjurar(u,m.id,ids[0],null,{alvos:ids})})}
function confirmaToque(){var m=modo;if(!m||!m.pendK)return;var pk=m.pendK;m.pend=null;m.pendK=null;tocaNoModo(pk)}
function usaTempo(u,mg){if(mg.tempo==='bonus')u.bonus=false;else if(u.acao)u.acao=false;else u.acaoExtra=false}
/* prévia: área da magia e chance de acerto */
function txtDissipa(u,mg,q){var s=mg.gasta||mg.circ;return q.nome+' ('+q.circ+'º): '+(q.circ<=s?'acaba sozinha':chanceTeste(R5.mod(u.fi.atr[cjDe(u,mg.id).atr]),10+q.circ,vantTeste(u,cjDe(u,mg.id).atr))+'% de acabar')}
function previa(k){
 if(!modo||!ativo)return '';var u=ativo,m=modo,t=k.u||(k.t?occVisto(k.t[0],k.t[1],ativo.team):null);
 if(m.tipo==='alvo')return t&&m.alvos.indexOf(t)>=0&&m.prevDe?m.prevDe(t):'';
 if(m.tipo==='casa'){var tp=k.u?[k.u.x,k.u.z]:k.t;return tp&&m.casas.indexOf(chave(tp[0],tp[1]))>=0&&m.prevCasa?m.prevCasa(tp[0],tp[1]):''}
 if(m.tipo==='magia'&&m.mg.alvo==='lugar'){var tl2=k.u?[k.u.x,k.u.z]:k.t;return tl2&&m.casas.indexOf(chave(tl2[0],tl2[1]))>=0?prevLugar(u,m.mg,tl2[0],tl2[1]):''}
 if(m.tipo==='mover'&&k.t){var c=caminho&&caminho[k.t[0]+','+k.t[1]];if(!c)return 'fora do alcance';return passosTxt(c)}
 if(m.tipo==='arma'&&alvoArma(u,m,t)){var pa=armaPadrao(u,t,m.arma);return 'acerto '+chanceTxt(u,t,pa.arma).replace(' · ',' · dano ')+(pa.caminho?' · anda '+pa.caminho.custo+' casa'+(pa.caminho.custo>1?'s':''):'')}
 if(m.tipo==='magia'){var mg=m.mg;
  if((mg.alvo==='ponto'||mg.alvo==='direcao')&&k.t){if(hoverArea)marcas.remove(hoverArea);hoverArea=new T.Group();var cel=celulas(u,mg,k.t);cel.forEach(function(q){var a=new T.Mesh(tileGeo(q[0],q[1],.03),MAT.area[0]);a.renderOrder=3;hoverArea.add(a)});marcas.add(hoverArea);var n=U.filter(function(o){return !o.morto&&!ocultoDe(o,u.team)&&!(mg.alvo==='direcao'&&o===u)&&!passaPorBaixo(mg,o)&&cel.some(function(q){return q[0]===o.x&&q[1]===o.z})});return n.length+' na área: '+n.map(function(o){return o.name}).join(', ')}
  if(!t&&m.objetos&&k.t&&m.objetos.indexOf(chave(k.t[0],k.t[1]))>=0){if(mg.apoio==='dissipar')return magiasNaCasa(k.t[0],k.t[1]).map(function(q){return txtDissipa(u,mg,q)}).join(' · ');var oo=obj(k.t[0],k.t[1]);return 'acerto '+Math.round(R5.chance(cjDe(u,m.id).ataque+(u.ef.bencao?2.5:0),15,0,true)*100)+'% contra CA 15 · acende '+oo.o+' '+oo.n}
  if(t&&mg.apoio==='dissipar'&&m.alvos.indexOf(t)>=0){var mt2=magiasNaCriatura(t);return mt2.length?mt2.map(function(q){return txtDissipa(u,mg,q)}).join(' · '):'nenhuma magia'}
  if(t&&m.alvos&&m.alvos.indexOf(t)>=0){if(mg.ataque){var va2=vantagemDe(u,t,{distancia:mg.ataque==='dist'?[mg.alcance,mg.alcance]:null},mg.ataque==='dist');return 'acerto '+Math.round(R5.chance(cjDe(u,m.id).ataque,ca(t)+coberturaAtaque(u,t,{}).b,va2.v,true)*100)+'% · dano '+mg.dano}
   if(mg.salv&&B5.salva(t.ef,mg.salv,t.hp<=0).falha)return 'salvaguarda de '+R5.NOME_ATR[mg.salv]+': falha sozinho';if(mg.salv)return 'salvaguarda de '+R5.NOME_ATR[mg.salv]+' CD '+cjDe(u,m.id).cd+': '+Math.round((1-R5.chance(t.fi.salvBonus[mg.salv],cjDe(u,m.id).cd,0,false))*100)+'% de falhar';return mg.cura?'cura '+mg.cura+'+':''}}
 return '';
}
function passosTxt(c){var ps=R5.rota(c),qd=ps.reduce(function(t,p){var a=p.ant;return t+(p.passo.queda&&!(a&&quedaLeve(ativo,H(a.x,a.z)-H(p.x,p.z)))?p.passo.queda:0)},0),esc=ps.filter(function(p){return p.passo.teste&&!p.passo.teste.pouso}),sal=ps.filter(function(p){return p.passo.salto});
 var ne=0;return c.custo+' casa'+(c.custo>1?'s':'')+(esc.length?' · escalar: Atletismo CD '+esc.map(function(p){return p.passo.teste.cd}).join(', '):'')+(sal.length?' · salta '+sal.map(function(p){return R5.m(p.passo.salto.pes)}).join(', ')+(sal.some(function(p){return p.passo.teste})?' e pousa em terreno difícil (Acrobacia CD 10)':''):'')+(c.queda?' · queda: '+(qd?qd+'d6':'sem dano (Graça do Gato)'):'')+(c.fogo-(ne=ps.filter(function(p){var a=espinhosEm(p.x,p.z);return a&&sabeEsp(ativo,a)}).length)>0?' · passa pelo fogo: '+(c.fogo-ne)+'d10':'')+(ne?' · passa pelos espinhos':'')}

/* ======================================================= clique direto no mapa (sem botão Mover)
   chão: anda (no PC o caminho aparece ao passar o mouse; no toque, 1º toque mostra, 2º confirma)
   inimigo: ataca com a arma principal, chegando perto se precisar */
var livrePend=null,rastroG=null;
function preparaLivre(){limpaMarcas();rastroG=null;caminho=null;var u=ativo;if(!u||busy||modo||!controla(u))return;
 if(u.mov>0){caminho=camAtual(u);var esc=escondido(u);for(var k in caminho){var p=k.split(','),c=caminho[k];if(!c.custo)continue;marcaLeve(+p[0],+p[1],c.testes||c.fogo?'livreT':esc&&!vistoPor(u,c).length?'livreE':'livre')}}
 if(livrePend)mostraRastro(livrePend.tipo==='andar'?livrePend.c:livrePend.pa.caminho)}
var LINHA_E=new T.LineBasicMaterial({color:new T.Color('#c4adff').convertSRGBToLinear(),transparent:true,opacity:.6,depthTest:false});
function marcaLeve(x,z,tipo){var a=new T.Mesh(tileGeo(x,z,.02),MAT[tipo][0]);a.renderOrder=3;marcas.add(a);if(tipo==='livreE'){var l=new T.LineLoop(edgeGeo(x,z,.03),LINHA_E);l.renderOrder=5;marcas.add(l)}}
function limpaRastro(){if(rastroG){marcas.remove(rastroG);rastroG=null}}
function mostraRastro(c){limpaRastro();if(!c)return;rastroG=new T.Group();var ps=R5.rota(c);
 ps.forEach(function(p){var mm=MAT[p.passo.teste||(FOGO[chave(p.x,p.z)]&&!noAr(ativo))?'teste':'mover'],a=new T.Mesh(tileGeo(p.x,p.z,.03),mm[0]);a.renderOrder=3;rastroG.add(a)});
 var d=ps[ps.length-1];if(d){var l=new T.LineLoop(edgeGeo(d.x,d.z,.035),MAT.mover[1]);l.renderOrder=4;rastroG.add(l)}marcas.add(rastroG)}
function livreDe(k){var u=ativo;if(!u||busy||modo||!controla(u))return null;var kt=k.t,t=k.u||(k.t?occ(k.t[0],k.t[1]):null);
 if(t&&ocultoDe(t,u.team)){kt=[t.x,t.z];t=null}   /* para quem joga, a casa de quem está escondido parece vazia */
 if(t&&t!==u&&t.team!==u.team&&t.hp>0&&!t.morto){if(!podeAtacar(u))return null;var pa=armaPadrao(u,t);return pa?{tipo:'atacar',alvo:t,pa:pa,prev:pa.arma.nome+': acerto '+chanceTxt(u,t,pa.arma).replace(' · ',' · dano ')+(pa.caminho?' · anda '+pa.caminho.custo+' casa'+(pa.caminho.custo>1?'s':''):'')}:null}
 if(!t&&kt&&caminho){var c=caminho[kt[0]+','+kt[1]];if(c&&c.custo>0){var fu=furtivo(u,c);return {tipo:'andar',c:c,fur:fu,prev:passosTxt(c)+(fu?' · '+fu.txt:'')}}}
 return null}
/* escondido: avisa se o caminho passa à vista de alguém; quem pode se esconder: avisa o esconderijo */
function furtivo(u,c){
 if(escondido(u)){var ps=R5.rota(c);for(var i=0;i<ps.length;i++){var v=vistoPor(u,ps[i]);if(v.length)return {txt:(i<ps.length-1?'no caminho, ':'aí ')+(v.length>2?v.length+' inimigos':nomes(v))+(v.length>1?' veem ':' vê ')+u.name,av:1}}return {txt:'continua escondid'+oa(u),es:1}}
 if(temEsconder(u)&&!vistoPor(u,c).length)return {txt:'dá para se esconder aí',es:1};
 return null}
function temEsconder(u){var b=u.fi.bonus||[];return u.acao||u.acaoExtra||(u.bonus&&(b.indexOf('astuta_esconder')>=0||b.indexOf('agil_esconder')>=0))}
/* por que não dá para atacar esse inimigo daqui */
function motivoLonge(u,o){return u.fi.armas.some(function(a){return a.distancia&&R5.distPes3(u,o,altura(u),altura(o))<=a.distancia[1]&&!linhaDeVisao(u,o)})?'Sem linha de visão: atrás de cobertura':'Longe demais para atacar'}
function executaLivre(a){var u=ativo;limpaRastro();if(!a||busy)return;if(a.tipo==='andar'){acao(function(){return andar(u,a.c)});return}atacaCom(u,a.alvo,a.pa)}
var hoverArea=null;

/* ======================================================= câmera (fluida: inércia, zoom em direção ao cursor, giro suave) */
var target={az:C.az,tx:C.tx,tz:C.tz,ty:C.ty},inercia=null,velT=[0,0],GIRO=1;
function fitPX(){var w=stage.clientWidth,h=stage.clientHeight;return Math.max(2,Math.min(5,Math.floor(Math.min(w/480,h/300))))}
C.PX=fitPX();
function camApply(){var w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;var lw=Math.ceil(w/C.PX),lh=Math.ceil(h/C.PX);
 if(renderer._lw!==lw||renderer._lh!==lh){renderer.setSize(lw,lh,false);renderer._lw=lw;renderer._lh=lh}
 var hw=lw/2/PPU,hh=lh/2/PPU;cam.left=-hw;cam.right=hw;cam.top=hh;cam.bottom=-hh;cam.updateProjectionMatrix();
 var D=60;cam.position.set(C.tx+D*Math.cos(C.el)*Math.sin(C.az),C.ty+D*Math.sin(C.el),C.tz+D*Math.cos(C.el)*Math.cos(C.az));cam.lookAt(C.tx,C.ty,C.tz)}
function snapAz(a){return Math.round((a-Math.PI/4)/(Math.PI/2))*(Math.PI/2)+Math.PI/4}
function rotate(d){target.az=snapAz(target.az)+d*Math.PI/2}
function focus(u){target.tx=Math.max(-6,Math.min(6,V.WX(u.x)+.5));target.tz=Math.max(-6,Math.min(6,V.WZ(u.z)+.5));target.ty=Math.min(2.2,H(u.x,u.z)*LV)}
/* quem age fica no meio do espaço livre ao lado do menu fixo */
function offsetMenu(){if(menuModo==='lado')return 0;var W=stage.clientWidth,mw=(menuW||262)+12,off=Math.max(0,Math.min(mw/2,(W-mw)/4));return menuModo==='dir-meio'?off:-off}
function focoTurno(u){focus(u);if(u.team==='b'&&auto)return;
 if(menuModo!=='lado'){pan(offsetMenu()/(C.PX*PPU),0);return}
 var W=stage.clientWidth,Hh=stage.clientHeight,v=new T.Vector3(),p=u.spr.position,gap=12*C.PX+14,mw=menuW||262,mh=menuH||300,lados=[0,0];
 v.set(p.x,p.y+(49-u.F.top)/PPU,p.z).project(cam);var hx=(v.x+1)/2*W,hy=(1-v.y)/2*Hh;
 U.forEach(function(o){if(o===u||o.morto)return;var q=o.spr.position;v.set(q.x,q.y+(49-o.F.top)*.5/PPU,q.z).project(cam);var dx=(v.x+1)/2*W-hx,dy=(1-v.y)/2*Hh-hy;
  if(dy>-56&&dy<mh+12){if(dx>gap-16&&dx<gap+mw+16)lados[0]++;if(dx<-gap+16&&dx>-gap-mw-16)lados[1]++}});
 menuLado=lados[1]<lados[0]?-1:1;pan(menuLado*(mw+gap)/2/(C.PX*PPU),0)}
function pan(dx,dy){var c=Math.cos(target.az),s=Math.sin(target.az);target.tx=Math.max(-7,Math.min(7,target.tx+dx*c-dy*s));target.tz=Math.max(-7,Math.min(7,target.tz-dx*s-dy*c))}
/* zoom em passos inteiros (a arte continua nítida), mas com transição suave e mantendo o ponto do cursor no lugar */
function zoom(d,fx,fy,sem){var s0=C.PX,s1=Math.max(2,Math.min(6,s0+d));if(s1===s0)return false;var W=stage.clientWidth,Hh=stage.clientHeight;if(fx==null){fx=W/2;fy=Hh/2}
 C.PX=s1;camApply();arrasta((fx-W/2)*(1-s1/s0),(fy-Hh/2)*(1-s1/s0));
 if(!sem&&cnv.animate){try{cnv.getAnimations().forEach(function(a){a.cancel()});cnv.style.transformOrigin=fx+'px '+fy+'px';cnv.animate([{transform:'scale('+(s0/s1)+')'},{transform:'none'}],{duration:200,easing:'cubic-bezier(.2,.7,.3,1)'})}catch(x){}}
 if(!cmd.hidden)posMenu(true);return true}
/* a câmera acompanha quem está andando quando ele sai do miolo da tela */
function segue(u){var W=stage.clientWidth,Hh=stage.clientHeight;vtmp.copy(u.spr.position).project(cam);var x=(vtmp.x+1)/2*W,y=(1-vtmp.y)/2*Hh;
 if(x<W*.24||x>W*.78||y<Hh*.26||y>Hh*.72){focus(u);pan(offsetMenu()/(C.PX*PPU),0)}}

/* ======================================================= toque */
var ray=new T.Raycaster(),ndc=new T.Vector2();
function opaco(u,uv){if(!uv)return true;var c=u.cur,F=u.F,px=Math.floor(uv.x*64),py=Math.floor((1-uv.y)*64);if(px<0||py<0||px>63||py>63)return false;
 if(c.d.charAt(1)==='R')px=63-px;var row=F.q[c.an]['_row'+c.d.charAt(0)+'L'];return F.alfa[(row*64+py)*F.W+c.k*64+px]>100}
function pickAt(e){var r=cnv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(ndc,cam);
 var us=ray.intersectObjects(U.filter(function(u){return u.spr.visible}).map(function(u){return u.spr}),false),hitU=null;
 for(var j=0;j<us.length;j++){var uu=us[j].object.userData.u;if(opaco(uu,us[j].uv)){hitU=uu;break}}
 if(!hitU&&modo&&modo.objetos&&modo.objetos.length){var ps=ray.intersectObjects(V.props,false);for(var pj=0;pj<ps.length;pj++){var po=ps[pj].object,ptx=Math.floor(po.position.x+V.COLS/2),ptz=Math.floor(po.position.z+V.ROWS/2);if(modo.objetos.indexOf(chave(ptx,ptz))>=0)return {u:null,t:[ptx,ptz]}}}
 var ts=ray.intersectObjects(V.terrain,false),tile=null;if(ts.length){var h=ts[0],n=h.face.normal,p=h.point.clone().addScaledVector(n,-.02);tile=[Math.floor(p.x+V.COLS/2),Math.floor(p.z+V.ROWS/2)];if(tile[0]<0||tile[1]<0||tile[0]>=V.COLS||tile[1]>=V.ROWS)tile=null}
 return {u:hitU,t:tile}}
var ultEvt=null,cnv=renderer.domElement,ptr={},moved=false,sx=0,sy=0,az0=0,pd=0,pm=null,pa0=null,dragMode='',amostras=[],pinchK=1,girou=false,ultPtr=null,roda=0,rodaT=0;
/* mouse: arrastar desloca, botão direito (ou do meio, ou Shift) gira; toque: um dedo desloca, dois dedos giram, aproximam e deslocam */
cnv.addEventListener('pointerdown',function(e){fechaPop();inercia=null;ptr[e.pointerId]=[e.clientX,e.clientY];var n=Object.keys(ptr).length;
 if(n===1){sx=e.clientX;sy=e.clientY;moved=false;girou=false;az0=target.az;amostras=[];dragMode=e.pointerType==='mouse'&&(e.button===2||e.button===1||e.shiftKey)?'rot':'pan';if(e.button===1)e.preventDefault()}
 else{dragMode='two';pd=0;pm=null;pa0=null;pinchK=1;az0=target.az}
 try{cnv.setPointerCapture(e.pointerId)}catch(x){}});
function arrasta(mx,my){var k2=1/(C.PX*PPU),c=Math.cos(C.az),s=Math.sin(C.az);target.tx=Math.max(-7,Math.min(7,target.tx-(mx*c+my*s/Math.sin(C.el))*k2));target.tz=Math.max(-7,Math.min(7,target.tz-(-mx*s+my*c/Math.sin(C.el))*k2));C.tx=target.tx;C.tz=target.tz}
function posNoPalco(x,y){var r=stage.getBoundingClientRect();return [x-r.left,y-r.top]}
cnv.addEventListener('pointermove',function(e){
 var p=ptr[e.pointerId];
 if(!p){ultPtr=posNoPalco(e.clientX,e.clientY);ultEvt={clientX:e.clientX,clientY:e.clientY};var k=pickAt(e);hover(k);return}
 var ids=Object.keys(ptr);
 if(ids.length>=2){ptr[e.pointerId]=[e.clientX,e.clientY];var a=ptr[ids[0]],b=ptr[ids[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,ang=Math.atan2(b[1]-a[1],b[0]-a[0]),q=posNoPalco(mx,my);
  if(!pd)pd=d;var kk=d/pd,s0=C.PX;
  if(kk>=(s0+1)/s0&&s0<6){zoom(1,q[0],q[1],true);pd=pd*(s0+1)/s0;kk=d/pd}else if(kk<=(s0-1)/s0&&s0>2){zoom(-1,q[0],q[1],true);pd=pd*(s0-1)/s0;kk=d/pd}
  pinchK=Math.max(.6,Math.min(1.6,kk));cnv.style.transformOrigin=q[0]+'px '+q[1]+'px';cnv.style.transform=Math.abs(pinchK-1)>.004?'scale('+pinchK.toFixed(4)+')':'';
  if(pm)arrasta(mx-pm[0],my-pm[1]);pm=[mx,my];
  if(pa0!=null){var da=ang-pa0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;target.az+=da*GIRO;C.az=target.az;if(Math.abs(target.az-az0)>.06)girou=true}pa0=ang;
  moved=true;return}
 var dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;
 if(dragMode==='pan'){arrasta(e.clientX-p[0],e.clientY-p[1]);var t=performance.now();amostras.push([t,e.clientX,e.clientY]);while(amostras.length>2&&t-amostras[0][0]>90)amostras.shift()}
 else if(dragMode==='rot'){target.az=az0-dx*.008;C.az=target.az;girou=true}
 ptr[e.pointerId]=[e.clientX,e.clientY]});
function solta(e){var was=ptr[e.pointerId];delete ptr[e.pointerId];pm=null;pa0=null;if(Object.keys(ptr).length)return;
 if(dragMode==='two'){if(pinchK!==1){var k=pinchK;pinchK=1;cnv.style.transform='';try{cnv.animate([{transform:'scale('+k+')'},{transform:'none'}],{duration:160,easing:'ease-out'})}catch(x){}}if(girou)target.az=snapAz(target.az);return}
 if(moved&&dragMode==='rot'){target.az=snapAz(target.az);return}
 if(moved&&dragMode==='pan'){if(e.type==='pointerup'&&amostras.length>1){var a=amostras[0],b=amostras[amostras.length-1],dt=(b[0]-a[0])/1000;if(dt>.008&&performance.now()-b[0]<60){var vx=(b[1]-a[1])/dt,vy=(b[2]-a[2])/dt;if(Math.hypot(vx,vy)>160)inercia=[vx,vy]}}return}
 if(was&&e.type==='pointerup'){if(e.pointerType==='mouse'&&e.button===2){if(modo)saiModo();else if(livrePend){livrePend=null;limpaRastro();desenhaMenu()}}else if(e.pointerType!=='mouse'||e.button===0)tap(e)}}
cnv.addEventListener('pointerup',solta);cnv.addEventListener('pointercancel',solta);
cnv.addEventListener('contextmenu',function(e){e.preventDefault()});
cnv.addEventListener('wheel',function(e){e.preventDefault();var q=posNoPalco(e.clientX,e.clientY),agora=performance.now();roda+=e.deltaY*(e.deltaMode===1?16:1);
 if(agora-rodaT<120)return;if(Math.abs(roda)>=36){zoom(roda<0?1:-1,q[0],q[1]);roda=0;rodaT=agora}},{passive:false});
cnv.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){ultPtr=null;ultEvt=null;hover({})}});
/* tocar num boneco fixa a ficha dele à direita; tocar no chão solta; no turno, chão anda e inimigo ataca */
var alvoFixo=null;
function tap(e){var k=pickAt(e);if(pontoR){pontoR.toca(k);return}if(busy)return;var toque=e.pointerType!=='mouse';
 if(modo){if(!toque||(modo.tipo==='magia'&&modo.mg.alvo==='aliados')){tocaNoModo(k);return}armaToque(k);return}
 var tt=k.u?[k.u.x,k.u.z]:k.t,a=livreDe(k);
 if(a){if(!toque){livrePend=null;executaLivre(a);return}
  var key=tt[0]+','+tt[1];if(livrePend&&livrePend.key===key){var b=livrePend;livrePend=null;executaLivre(b);return}
  livrePend=a;a.key=key;hover(k);desenhaMenu();dicaNaCasa(tt);return}
 if(livrePend){livrePend=null;limpaRastro();desenhaMenu()}
 if(toque){hover(k);dicaNaCasa(tt)}
 var t=k.u||(k.t?occTela(k.t[0],k.t[1]):null);if(t)sel=t;
 if(t&&t!==ativo){alvoFixo=t;mostraAlvo(t)}else{alvoFixo=null;mostraAlvo(null);if(t)painel(t)}orderBar()}
var NAMES={grass:'Grama',flowers:'Grama',cobble:'Calçamento',wood:'Madeira',roofR:'Telhado',roofRidge:'Cumeeira',roofB:'Telhado',roofBRidge:'Cumeeira',stoneTop:'Torre',crateTop:'Caixote',water:'Rio',wellTop:'Poço',dirtTop:'Terra'};
/* dica junto do cursor (ou acima da casa tocada): o que é, o que acontece se clicar, terreno */
var dica=$('#dica');
function hover(k){
 if(hoverL){scene.remove(hoverL);hoverL=null}if(hoverArea&&(!modo||!k.t)){marcas.remove(hoverArea);hoverArea=null}
 var t=k.u?[k.u.x,k.u.z]:k.t;
 if(!t){curArrow.visible=false;dica.hidden=true;if(!livrePend)limpaRastro();if(!busy&&!alvoFixo&&!(modo&&modo.pendK))mostraAlvo(null);return}
 hoverL=new T.LineLoop(edgeGeo(t[0],t[1],.03),hoverM);hoverL.renderOrder=4;scene.add(hoverL);
 var tl=M[t[0]][t[1]],h=H(t[0],t[1]),o=k.u||occTela(t[0],t[1]),t2='',cl='';
 var t1=o?o.name+(o.ef.escondido?' (escondid'+oa(o)+(o.team==='a'||verOcultos?', Furtividade '+o.ef.escondido.cd:'')+')':'')+' · '+Math.max(0,o.hp)+'/'+o.hpMax+' PV':(tl.tree?'Árvore':tl.barrel?'Barril':(NAMES[tl.top]||'—'));
 var t3=(o?(NAMES[tl.top]||'')+' · ':'')+'altura '+R5.m((h-1)*R5.PE_NIVEL)+(info(t[0],t[1]).dificil?' · terreno difícil':'')+(info(t[0],t[1]).agua?' · nadar':'')+(FOGO[chave(t[0],t[1])]?' · em chamas':QUEIMADO[chave(t[0],t[1])]?' · carbonizado':'')+chaoTxt(t[0],t[1])+luzChaoTxt(t[0],t[1])+magicoTxt(t[0],t[1])+(luzBat!=='dia'||LUZ_CHAO.length||U.some(function(o){return luzesDe(o).length})?' · '+NIVEL_NOME[nivelLuz(t[0],t[1])]:'');
 if(prep){var pz=prepZona(t[0],t[1]),ph=o&&o.team==='a'&&!o.criatura;if(ph){t2=o===prep.sel?'Escolhid'+oa(o)+': toque numa casa azul':'Toque para escolher'}else if(o){t2='Fora da área dos heróis';cl='no'}else if(pz&&prep.sel){t2='Toque para pôr '+prep.sel.name+' aqui'}else if(!pz){t2='Fora da área dos heróis';cl='no'}}
 else if(modo){if(!modo.pendK){var pv=previa({u:k.u,t:t});modo.prev=pv;var el=$('#pede .pv');if(el&&!modo.aviso){el.textContent=cap(pv);el.className='pv'}t2=cap(pv)}}
 else if(!busy&&ativo&&controla(ativo)){var a=livreDe(k);
  if(a){if(!livrePend)mostraRastro(a.tipo==='andar'?a.c:a.pa.caminho);t2=cap(a.prev);if(a.fur)cl=a.fur.av?'av':'es';if(o&&ocultoDe(o,ativo.team))t3=(ativo.team==='a'?'Os heróis':'Os monstros')+' não sabem que '+(fem(o)?'ela':'ele')+' está aqui · '+t3}
  else{if(!livrePend)limpaRastro();
   if(o&&o!==ativo&&o.team!==ativo.team&&!o.morto&&o.hp>0){if(ocultoDe(o,ativo.team)){t2=(ativo.team==='a'?'Os heróis':'Os monstros')+' não sabem que '+(fem(o)?'ela':'ele')+' está aqui';cl='es'}else{t2=!podeAtacar(ativo)?'Sem ação para atacar':motivoLonge(ativo,o);cl='no'}}
   else if(!o&&ativo.mov>0&&caminho&&!caminho[t[0]+','+t[1]]){t2='Longe demais para andar';cl='no'}
   else if(!o&&ativo.mov<=0){t2='Sem deslocamento sobrando';cl='no'}}}
 $('#tn').textContent=t1;var dp=$('#dp');dp.textContent=t2;dp.className='dt2'+(cl?' '+cl:'');$('#th').textContent=t3;dica.hidden=false;
 if(ultPtr)poeDica(ultPtr[0]+18,ultPtr[1]+22);
 curArrow.visible=!o||(!!ativo&&ocultoDe(o,ativo.team));curArrow.position.set(V.WX(t[0])+.5,h*LV+.55,V.WZ(t[1])+.5);
 if(!busy){if(o)painel(o);else if(!alvoFixo&&!(modo&&modo.pendK))mostraAlvo(null)}
}
function poeDica(x,y){var W=stage.clientWidth,Hh=stage.clientHeight,w=dica.offsetWidth,h=dica.offsetHeight;if(x+w>W-8)x=x-w-40;if(y+h>Hh-8)y=y-h-44;x=Math.max(8,x);y=Math.max(8,y);dica.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)'}
function dicaNaCasa(tt){if(!tt||dica.hidden)return;var v=new T.Vector3(V.WX(tt[0])+.5,H(tt[0],tt[1])*LV,V.WZ(tt[1])+.5).project(cam),W=stage.clientWidth,Hh=stage.clientHeight;poeDica((v.x+1)/2*W-dica.offsetWidth/2,(1-v.y)/2*Hh-dica.offsetHeight-56)}

/* ======================================================= painéis */
/* retratos tirados do próprio sprite: busto 24x24 (fichas e faixa) e rosto 18x18 (faixa no celular) */
function retrato(u,S,dy){var c=document.createElement('canvas');c.width=c.height=S;var cx=u.F.por[0]+11,cy=u.F.por[1]+11;c.getContext('2d').drawImage(u.F.q.idle.DL[0],cx-S/2,cy-S/2+dy,S,S,0,0,S,S);return c.toDataURL()}
U.forEach(function(u){u.busto=retrato(u,24,2);u.rosto=retrato(u,18,1);u.por=u.busto});
var NOMES_EF={manoplado:'atordoado pela manopla (desvantagem contra outros)',ousadia:'Elixir da Ousadia',elixirVoo:'Elixir do Voo',elixirRap:'Elixir da Rapidez',elixirRes:'Elixir da Resiliência',metaP:'Magia Potencializada armada',mares:'Marés do Caos',soTruques:'só truques',crepusculo:'Santuário do Crepúsculo',balsamoPaz:'Bálsamo da Paz',olhosNoite:'Olhos da Noite',olhosSep:'Olhos da Sepultura',eras:'Conhecimento das Eras',abjurado:'abjurado (anda pela metade)',presa:'Presa marcada',sentidoDiv:'Sentido Divino',barreira:'Proteção Arcana',cancao:'Canção da Lâmina',carapaca:'Na carapaça',chamasFle:'Chamas de Flégetos',corvo:'Bênção da Rainha Corvo',destrutiva:'Fúria Destrutiva armada',duplicata:'Duplicata',elo:'Elo Encorajador',esmagado:'abalado (Esmagador)',talhado:'ferido (Retalhador)',retalhado:'lento (Retalhador)',rastejado:'distraído (Rastejar Implorando)',estrelas:'Forma Estrelada',evasivo:'Passo Evasivo',falcao:'Totem do Falcão',golpePesado:'Golpe pesado',hexblade:'Maldição do Hexblade',inspirado:'Inspiração de Bardo',manobrado:'distraído (Ataque de Manobra)',meta:'Metamagia armada',perturbado:'perturbado',presagio:'Prodígio',revelacao:'Revelação',sepultura:'Caminho para a Sepultura',simbiose:'Corpo Simbiótico',tipoTroca:'Tipo de dano trocado',trapaceiro:'Bênção do Trapaceiro',visaoDiabo:'Visão do Diabo',predileto:'Inimigo Predileto',armaSagrada:'Arma Sagrada',voto:'Voto de Inimizade',vigilia:'Vontade do Vigilante',atleta:'Atleta Inigualável',desafiado:'Desafiado',perspicaz:'Luta Perspicaz',presas:'Presas da Serpente de Fogo',bracos:'Braços do Eu Astral',aparaKensei:'Aparar do Kensei',passoVento:'Passo do Vento',atordoante:'Golpe Atordoante armado',maoDanosa:'Mão Danosa armada',tiroKensei:'Tiro do Kensei',finta:'Finta',trocaCA:'Troca Tática: CA maior',golpePsi:'Golpe Psíquico armado',runaFogo:'Runa do Fogo armada',gigante:'Poder do Gigante',runaGelo:'Runa do Gelo',banido:'Banido',marcaCav:'Marca Inabalável',tiroArcano:'Tiro Arcano armado',debilitado:'Debilitado',sombraSeta:'Flecha Sombria',agarradora:'Espinhos da flecha',espirito:'Espírito Combativo',ancestrais:'Protetores Ancestrais',magiaLenta:'Magia atrasada',manobra:'Manobra armada',provocado:'Provocado',furiaB:'Fúria',descuidado:'Ataque Descuidado',fingeMorte:'Fingindo morte',fortaleza:'Fortaleza do Intelecto',flechaRel:'Flecha Relâmpago',esperanca:'Sinal de Esperança',guardioes:'Espíritos Guardiões',meteoros:'Meteoros de Melf',maldicao:'Amaldiçoado',flechas:'Flechas Flamejantes',manto:'Manto do Cruzado',mortalha:'Mortalha Espiritual',auraVit:'Aura de Vitalidade',lentidao:'Lento (Lentidão)',protEnergia:'Proteção contra Energia',alterar:'Alterar-se',fantasma:'Força Fantasmagórica',calmo:'Calmo',laminaSombria:'Lâmina Sombria',ventoProt:'Vento Protetor',levita:'Levitando',terrenado:'Preso à terra',aprimorado:'Aprimorar Habilidade',passosSP:'Passos sem Pegadas',rastreado:'Agulha Mental',vinculo:'Vínculo de Proteção',sopro:'Sopro do Dragão',espelho:'Imagem Espelhada',laminaFogo:'Lâmina Flamejante',aumentado:'Aumentar/Reduzir',protVeneno:'Proteção contra Veneno',chicote:'Chicote Mental',nublar:'Nublar',visaoEscuro:'Visão no Escuro',brilha:'Destruição Marcante',enfraquecido:'Raio do Enfraquecimento',auxilio:'Auxílio',armaMagica:'Arma Mágica',peleArvore:'Pele de Árvore',verInv:'Ver o Invisível',flechaAcida:'ácido da Flecha de Melf',fadas:'Fogo das Fadas',caustico:'coberto de ácido',raioBruxa:'Raio de Bruxa',absorver:'Absorver Elementos',absorverGolpe:'golpe elemental',proxGolpe:'golpe preparado',queimando:'em chamas',bruxaria:'Bruxaria',zefiro:'Golpe do Zéfiro',heroismo:'Heroísmo',perdicao:'Perdição',escudoFe:'Escudo da Fé',favorDivino:'Favor Divino',armaduraArcana:'Armadura Arcana',agathys:'Armadura de Agathys',trovejante:'trovejante',golpeCerteiro:'Golpe Certeiro',protecaoLaminas:'Proteção contra Lâminas',shillelagh:'Shillelagh',orientacao:'Orientação',resistencia:'Resistência',zombado:'zombado',enregelado:'enregelado',lasca:'Lasca Mental',semCura:'sem cura',arrepiado:'arrepiado',doente:'doente',escudoArcano:'Escudo Arcano',distraido:'distraído',ajudado:'ajudado',preparado:'preparado',oleo:'coberto de óleo',letargico:'letárgico',passos:'Passos Longos',recuo:'Recuo Acelerado',aranha:'Patas de Aranha',voo:'Voo',velocidade:'Velocidade',lento:'lento',semReacao:'sem reação',bencao:'Bênção',marca:'marcado',guia:'Raio Guia',paralisado:'paralisado',dormindo:'dormindo',expulso:'expulso',esquiva:'esquivando',desengajou:'desengajou',escondido:'escondido',santuario:'Santuário',salto:'Salto',protecaoBM:'Proteção contra o Bem e o Mal',comandado:'sob Comando',metalQuente:'Metal em brasa',queimado:'Queimado',sugerido:'sob Sugestão',molhado:'molhado',detectaMagia:'Detectar Magia',detectaBM:'Detectar o Bem e o Mal',duelo:'em duelo',eloBestial:'Elo Bestial'};
var EF_MAL={manoplado:1,soTruques:1,abjurado:1,desafiado:1,predileto:1,esmagado:1,talhado:1,retalhado:1,rastejado:1,hexblade:1,manobrado:1,perturbado:1,sepultura:1,banido:1,marcaCav:1,debilitado:1,sombraSeta:1,agarradora:1,magiaLenta:1,provocado:1,ancestrais:1,maldicao:1,lentidao:1,fantasma:1,terrenado:1,rastreado:1,fadas:1,caustico:1,raioBruxa:1,queimando:1,bruxaria:1,perdicao:1,trovejante:1,zombado:1,enregelado:1,lasca:1,semCura:1,arrepiado:1,doente:1,distraido:1,oleo:1,letargico:1,lento:1,semReacao:1,marca:1,paralisado:1,dormindo:1,expulso:1,comandado:1,duelo:1,metalQuente:1,queimado:1,sugerido:1};
function largura(p){return p<=0?'0':'calc('+(p*100).toFixed(1)+'% - 2px)'}
function fichaHTML(u){
 var pct=Math.max(0,u.hp)/u.hpMax,cl=pct<=.25?'bx':pct<=.5?'med':'';
 var efs=tagsEf(u);
 if(u.conc)efs.push('<span>concentrando · '+MG[u.conc.magia].nome+'</span>');
 var est=u.morto?'<span class="mal">morto</span>':u.hp<=0?'<span class="mal">'+(u.estavel?'caído, estável':'caído · morte ✓'+u.mortes.s+' ✗'+u.mortes.f)+'</span>':'';
 var esp=u.fi.espacos?[1,2,3].filter(function(c){return u.slotsMax[c]}).map(function(c){var s='';for(var i=0;i<u.slotsMax[c];i++)s+='<i class="pip'+(i<u.slots[c]?' on':'')+'"></i>';return '<span class="g">'+c+'º '+s+'</span>'}).join(''):'';
 return ic('abrir').replace('class="i"','class="i abre"')+'<div class="rt"><img src="'+u.busto+'" alt=""></div><div class="fd"><div class="nm"><span class="n">'+u.name+'</span><span class="cl">'+u.cls.replace(/ND (\S+)/,'ND&nbsp;$1')+'</span></div>'+
  '<div class="pv"><span class="r">PV</span><span class="barra"><i class="'+cl+'" style="width:'+largura(pct)+'"></i></span><span class="v"><b>'+Math.max(0,u.hp)+'</b> / '+u.hpMax+(u.pvt?' +'+u.pvt:'')+'</span></div>'+
  '<div class="at"><span>CA<b>'+ca(u)+'</b></span><span>Desloc.<b>'+R5.m(deslocPes(u,modoAqui(u)))+(u.ef.voo?' voo':'')+'</b></span><span>Inic.<b>'+(u.ini!=null?u.ini:'—')+'</b></span></div>'+
  (esp?'<div class="esp">'+esp+'</div>':'')+((est||efs.length)?'<div class="cond">'+est+efs.join('')+'</div>':'')+'</div>'}
/* desenha a ficha só quando algo mudou; a barra de vida desliza do valor antigo para o novo */
function poeFicha(p,u,lado){var h=fichaHTML(u),cls='ficha '+lado+' '+(u.team==='a'?'ally':'foe')+(u.hp<=0?' caido':''),pct=Math.max(0,u.hp)/u.hpMax;
 if(!p.hidden&&p._h===h&&p.className===cls)return false;
 var antes=p._u===u&&!p.hidden?p._pct:null;p.className=cls;p.innerHTML=h;p._h=h;p._u=u;p._pct=pct;p.hidden=false;
 if(antes!=null&&antes!==pct){var bi=p.querySelector('.barra i');bi.style.transition='none';bi.style.width=largura(antes);void bi.offsetWidth;bi.style.transition='';bi.style.width=largura(pct)}
 return true}
function painel(u){if(!u)return;if(ativo&&u!==ativo){mostraAlvo(u);return}if(poeFicha($('#upanel'),u,'eu'))arranjo()}
function mostraAlvo(u){var p=$('#tpanel');if(!u||u===ativo){if(!p.hidden){p.hidden=true;p._u=null;arranjo()}return}if(poeFicha(p,u,'ele'))arranjo()}
/* ======================================================= ficha completa (toque no card de baixo) */
var PERICIAS=[['acrobacia','Acrobacia','des'],['arcanismo','Arcanismo','int'],['atletismo','Atletismo','for'],['atuacao','Atuação','car'],['enganacao','Enganação','car'],['furtividade','Furtividade','des'],['historia','História','int'],['intimidacao','Intimidação','car'],['intuicao','Intuição','sab'],['investigacao','Investigação','int'],['adestrar','Lidar com Animais','sab'],['medicina','Medicina','sab'],['natureza','Natureza','int'],['percepcao','Percepção','sab'],['persuasao','Persuasão','car'],['prestidigitacao','Prestidigitação','des'],['religiao','Religião','int'],['sobrevivencia','Sobrevivência','sab']];
var ATRS=[['for','Força'],['des','Destreza'],['con','Constituição'],['int','Inteligência'],['sab','Sabedoria'],['car','Carisma']];
var AB_ATR={for:'FOR',des:'DES',con:'CON',int:'INT',sab:'SAB',car:'CAR'};
var NOME_REC={mapa:'Mapa Estelar (Raio Guia)',canhao:'Canhão Elemental',olhosSep:'Olhos da Sepultura',olhosNoite:'Olhos da Noite (repartir)',sentido:'Sentido Divino',sentidoC:'Sentido do Caçador',balsamo:'Bálsamo da Corte do Verão (d6)',barreira:'Proteção Arcana (PV)',cancao:'Canção da Lâmina',elixir:'Elixir experimental',elo:'Elo Encorajador',equilibrio:'Restaurar o Equilíbrio',favor:'Favorecido pelos Deuses',ira:'Ira da Tempestade',labareda:'Labareda Protetora',lamento:'Lamentos da Sepultura',luzCura:'Luz Curativa (d6)',maldicaoHex:'Maldição do Hexblade',manopla:'Campo Defensivo',mares:'Marés do Caos',presenca:'Presença Feérica',prodigio:'Prodígio',sacerdote:'Sacerdote da Guerra',sepultura:'Força da Sepultura',soproRaca:'Sopro',sorte:'Pontos de sorte',talisma:'Talismã',tentaculo:'Tentáculo das Profundezas',totem:'Totem espiritual',predileto:'Inimigo Predileto',surto:'Surto de Ação',folego:'Retomar o Fôlego',pocao:'Poções de Cura',canalizar:'Canalizar Divindade',furia:'Fúrias',psi:'Dados psiônicos',psiTele:'Telecinese grátis',psiRec:'Recuperar dado',gigante:'Poder do Gigante',runa_fogo:'Runa do Fogo',runa_nuvem:'Runa da Nuvem',runa_gelo:'Runa do Gelo',runa_pedra:'Runa da Pedra',espirito:'Espírito Combativo',punicao:'Golpes de punição',tiro:'Tiros Arcanos',inspiracao:'Inspiração de Bardo',ki:'Pontos de ki',feiticaria:'Pontos de feitiçaria',superioridade:'Dados de superioridade',maos:'Cura pelas Mãos (PV)',selvagem:'Forma Selvagem',kit:'Kit de curandeiro (usos)',oleo:'Frascos de óleo'};
function grauPer(f,id,atr){if((f.especialista||[]).indexOf(id)>=0)return 2;if((f.pericias||[]).indexOf(id)>=0)return 1;if(f.per&&f.per[id]!=null){var x=f.per[id]-R5.mod(f.atr[atr]);return x>=2*f.prof?2:x>=f.prof?1:0}return 0}
function bonusPer(f,id,atr){if(f.per&&f.per[id]!=null)return f.per[id];return R5.mod(f.atr[atr])+grauPer(f,id,atr)*f.prof}
function metaMagia(mg){var p=[mg.tempo==='bonus'?'ação bônus':mg.tempo==='reacao'?'reação':mg.tempo==='minuto'?'1 minuto':mg.tempo==='hora'?'1 hora':'ação',mg.lugar==='tempestade'?'18 m':mg.alcance>5?R5.m(mg.alcance):mg.alcance?'toque':'pessoal'];
 if(mg.area)p.push(B5.nomeArea(mg.area));else if(mg.raio)p.push('raio de '+R5.m(mg.raio));if(mg.ataque)p.push('ataque mágico');if(mg.salv)p.push('salvaguarda de '+R5.NOME_ATR[mg.salv]);
 if(mg.dano)p.push((mg.misseis?mg.misseis+' × ':'')+mg.dano+(mg.tipo?' '+mg.tipo:''));if(mg.cura)p.push('cura '+mg.cura);if(mg.sono)p.push(mg.sono+' PV de criaturas');if(mg.spray)p.push(mg.spray+' PV de criaturas ficam cegas');if(mg.comando)p.push('ordem: Aproxime-se, Fuja, Rasteje ou Pare'+(mg.alvos>1?' (até '+mg.alvos+' alvos a até 9 m um do outro)':''));if(mg.soFera)p.push(mg.alvo==='aliado'?'uma fera amiga (ou enfeitiçada por quem conjura) com Inteligência 3 ou menos':'só feras com Inteligência 3 ou menos');if(mg.frutas)p.push(mg.frutas+' frutinhas por 24 horas; comer uma, ou dar a um aliado a 1,5 m (ação), cura 1 PV');if(mg.agua)p.push('Criar: chuva que apaga as chamas expostas; Destruir: some a névoa do cubo');if(mg.lugar==='servo')p.push('criatura invisível do seu lado (CA 10, 1 PV, não ataca); com a sua ação bônus, anda 4,5 m e pega ou larga um objeto; qualquer dano o desfaz');if(mg.lugar==='imagem')p.push('pilha de caixotes, carroça ou criatura, até um cubo de 4,5 m; tapa a visão de quem não sabe; com a ação, move até '+R5.m(mg.alcance));if(mg.lugar==='tempestade')p.push('a nuvem surge em cima de quem conjura; a cada ação, um raio numa casa à vista a até 18 m: quem está a 1,5 m faz Destreza, metade se passar');if(mg.efeito==='detectaMagia')p.push('vê a aura das ilusões e de quem está sob magia a até 9 m');if(mg.efeito==='detectaBM')p.push('sente mortos-vivos e afins a até 9 m, mesmo escondidos');if(mg.efeito==='duelo')p.push('desvantagem contra os outros; Sabedoria para se afastar mais de 9 m');if(mg.pvt)p.push(mg.pvt+' PV temporários'+(mg.frio?', '+mg.frio+' de frio em quem acertar corpo a corpo':''));if(mg.alvos>1&&!mg.perto)p.push('até '+mg.alvos+' alvos'+juntosTxt(mg));if(mg.erraMetade)p.push('errando, metade do dano');if(mg.tardio)p.push('acertando, mais '+mg.tardio+' de ácido no fim do próximo turno do alvo');if(mg.condAlvo)p.push('quem falha fica '+(mg.condAlvo.opcoes?'cego ou surdo (à escolha), repetindo no fim do turno':(mg.condAlvo.k==='lentidao'?'lento (metade do deslocamento, −2 na CA e na Destreza, sem reações, uma ação ou ação bônus)':mg.condAlvo.k==='maldicao'?'amaldiçoado (à escolha: desvantagem num atributo, desvantagem nos ataques contra você, perder a ação ou +1d8 necrótico dos seus golpes)':B5.COND[mg.condAlvo.k].n)+(mg.condAlvo.caido?' e caído':'')));if(mg.proxGolpe)p.push('o próximo acerto '+PROX_TXT[mg.proxGolpe.efeito](mg.proxGolpe));if(mg.explode)p.push('explode: '+mg.explode.dano+' '+mg.explode.tipo+' a 1,5 m (Destreza)');if(mg.pv)p.push('+'+mg.pv+' PV máximos e atuais por 8 horas');if(mg.mais)p.push('uma arma comum fica mágica: +'+mg.mais+(mg.elem?' no ataque e +'+mg.mais+'d4 do elemento escolhido no dano':' no ataque e no dano'));if(mg.restaura)p.push('desfaz cegueira, surdez, paralisia, veneno ou doença');if(mg.efeito==='invisivel')p.push('invisível até atacar ou conjurar uma magia');if(mg.efeito==='peleArvore')p.push('CA mínima 16');if(mg.efeito==='verInv')p.push('enxerga o invisível');if(mg.max)p.push(mg.todos?'quantos aliados quiser':'até '+mg.max+' aliados');if(mg.conc)p.push('concentração');return p.join(' · ')}
function fichaCompleta(u){var f=u.fi,mon=u.team==='b'||!!u.criatura,pct=Math.max(0,u.hp)/u.hpMax,cl=pct<=.25?'bx':pct<=.5?'med':'';
 var efs=tagsEf(u);
 if(u.conc)efs.push('<span>concentrando · '+MG[u.conc.magia].nome+'</span>');
 if(u.morto)efs.unshift('<span class="mal">morto</span>');else if(u.hp<=0)efs.unshift('<span class="mal">'+(u.estavel?'caído, estável':'caído · salvaguardas contra a morte ✓'+u.mortes.s+' ✗'+u.mortes.f)+'</span>');
 var h='<button class="ic fx" id="fxF" aria-label="Fechar a ficha" title="Fechar (Esc)">'+ic('x')+'</button>';
 h+='<div class="cab2"><div class="rtg"><img src="'+u.busto+'" alt=""></div><div class="cn"><h2>'+u.name+'</h2><p class="cl2">'+u.cls+(f.subclasse?' · '+f.subclasse:'')+'</p>'+(mon?'':'<button type="button" class="lg" id="trF">Trocar personagem</button>')+(efs.length?'<div class="tags">'+efs.join('')+'</div>':'')+'</div></div>';
 h+='<div class="num"><div><small>Classe de Armadura</small><b>'+ca(u)+'</b>'+(ca(u)!==f.ca?'<em>base '+f.ca+'</em>':'')+'</div>'+
  '<div class="pvn"><small>Pontos de Vida</small><b>'+Math.max(0,u.hp)+'<i> / '+u.hpMax+'</i></b>'+(u.pvt?'<em>+'+u.pvt+' temporários</em>':'')+'<span class="barra"><i class="'+cl+'" style="width:'+largura(pct)+'"></i></span></div>'+
  '<div><small>Deslocamento</small><b>'+R5.m(deslocPes(u))+'</b>'+(u===ativo?'<em>'+Math.max(0,u.mov)+' casa'+(u.mov===1?'':'s')+' sobrando</em>':'')+'</div>'+
  '<div><small>Iniciativa</small><b>'+R5.sinal(f.ini)+'</b>'+(u.ini!=null?'<em>rolou '+u.ini+'</em>':'')+'</div>'+
  '<div><small>Proficiência</small><b>'+R5.sinal(f.prof)+'</b></div><div><small>Percepção passiva</small><b>'+f.pp+'</b></div></div>';
 /* efeitos agora, com o que cada um faz (pedido do Gabriel) */
 var ks=Object.keys(u.ef).filter(function(k){return !(k==='caido'&&u.hp<=0)&&descEf(u,k)});
 if(ks.length||u.conc)h+='<div class="bloco"><h3>Efeitos agora</h3><ul class="lis mg">'+ks.map(function(k){return '<li><span class="n"><b class="nm">'+cap(nomeEf(u,k))+rodEf(u,k)+'</b><span class="mt">'+descEf(u,k)+'</span></span></li>'}).join('')+
  (u.conc?'<li><span class="n"><b class="nm">Concentrando · '+MG[u.conc.magia].nome+'</b><span class="mt">Sofrer dano pede salvaguarda de Constituição (CD 10 ou metade do dano); falhando, cair ou conjurar outra magia de concentração, a magia termina.</span></span></li>':'')+'</ul></div>';
 /* coluna 1: atributos e salvaguardas */
 var c1='<div class="bloco"><h3>Atributos</h3><div class="atr">'+ATRS.map(function(a){var v=f.atr[a[0]];return '<div><small>'+a[1]+'</small><b>'+R5.sinal(R5.mod(v))+'</b><span>'+v+'</span></div>'}).join('')+'</div></div>';
 c1+='<div class="bloco"><h3>Salvaguardas</h3><ul class="lis">'+ATRS.map(function(a){var pr=(f.salv||[]).indexOf(a[0])>=0;return '<li><i class="pf'+(pr?' on':'')+'"></i><span class="n">'+a[1]+'</span><b>'+R5.sinal(f.salvBonus[a[0]])+'</b></li>'}).join('')+'</ul></div>';
 /* coluna 2: perícias (monstro: só as que se destacam) */
 var pers=PERICIAS.filter(function(p){return !mon||grauPer(f,p[0],p[2])>0||(f.per&&f.per[p[0]]!=null&&f.per[p[0]]!==R5.mod(f.atr[p[2]]))});
 var c2='<div class="bloco"><h3>Perícias</h3>'+(pers.length?'<ul class="lis">'+pers.map(function(p){var g=grauPer(f,p[0],p[2]);return '<li><i class="pf'+(g===2?' esp':g?' on':'')+'" title="'+(g===2?'especialista':g?'proficiente':'')+'"></i><span class="n">'+p[1]+' <span class="a">'+AB_ATR[p[2]]+'</span></span><b>'+R5.sinal(bonusPer(f,p[0],p[2]))+'</b></li>'}).join('')+'</ul>':'<p class="tx">Nenhuma perícia acima do atributo.</p>')+
  (mon?'':'<p class="leg"><i class="pf on"></i> proficiente <i class="pf esp"></i> especialista</p>')+'</div>';
 /* coluna 3: ataques, magias, características, recursos */
 var c3='<div class="bloco"><h3>Ataques</h3><ul class="lis arm">'+f.armas.concat(f.armas.indexOf(desarmadoDe(u))<0?[desarmadoDe(u)]:[]).map(function(a){return '<li><span class="n"><b class="nm">'+a.nome+'</b><span class="mt">'+(a.distancia?'à distância · '+R5.m(a.distancia[0])+' / '+R5.m(a.distancia[1]):'corpo a corpo · '+R5.m(a.alcance))+(a.sutil?' · acuidade':'')+(a.leve?' · leve':'')+(a.duasMaos?' · duas mãos':'')+(a.versatil?' · versátil ('+a.danoUma+' com uma mão)':'')+(a.arremesso?' · arremesso '+R5.m(a.arremesso[0])+' / '+R5.m(a.arremesso[1]):'')+(a.consome&&u.qtd?' · '+(u.qtd[a.id]||0)+' de '+(a.qtd||1):'')+'</span></span><b>'+R5.sinal(a.ataque)+'</b><span class="dn">'+a.dano+' '+a.tipo+'</span></li>'}).join('')+'</ul>'+
  (f.extra>1?'<p class="tx">Ataca '+f.extra+' vezes com a ação de Atacar.</p>':'')+'</div>';
 if(f.magias&&f.conjurador){var cj=f.conjurador;
  c3+='<div class="bloco"><h3>Magias</h3><p class="tx">'+R5.NOME_ATR[cj.atr]+' · CD '+cj.cd+' · ataque mágico '+R5.sinal(cj.ataque)+'</p>';
  [0,1,2,3,4,5].forEach(function(c){var ids=f.magias.filter(function(id){return MG[id].circ===c});if(!ids.length)return;
   c3+='<div class="mgc"><div class="mgh"><span>'+(c?c+'º círculo':'Truques')+'</span>'+(c?'<span class="esp">'+slotsPips(u,f.pacto||c)+'</span>':'')+'</div><ul class="lis mg">'+ids.map(function(id){var mg=mgDe(u,id);return '<li><span class="n"><b class="nm">'+mg.nome+' <span class="en">'+mg.en+'</span></b><span class="mt">'+metaMagia(mg)+'</span></span></li>'}).join('')+'</ul></div>'});
  c3+='</div>'}
 if(f.magiasOutras&&f.magiasOutras.length)c3+='<div class="bloco"><h3>Outras magias</h3><p class="tx">Ainda não estão no menu do combate.</p><ul class="lis mg">'+f.magiasOutras.slice().sort(function(a,b){return a.circ-b.circ}).map(function(m){return '<li><span class="n"><b class="nm">'+m.nome+' <span class="en">'+m.en+'</span></b><span class="mt">'+(m.circ?m.circ+'º círculo':'truque')+' · '+m.tempo+' · '+m.alcance+(m.obs?' · '+m.obs:'')+'</span><span class="mt">'+m.texto+'</span></span></li>'}).join('')+'</ul></div>';
 var cars=String(f.texto||'').split(/;\s*|\.\s+/).map(function(s){return s.replace(/\.$/,'').trim()}).filter(Boolean);
 if(cars.length)c3+='<div class="bloco"><h3>Características</h3><ul class="lis car">'+cars.map(function(s){return '<li><span class="n">'+s+'</span></li>'}).join('')+'</ul></div>';
 if(f.caracts&&f.caracts.length)c3+='<div class="bloco"><h3>Características</h3><ul class="lis mg">'+f.caracts.map(function(x){return '<li><span class="n"><b class="nm">'+x.n+'</b><span class="mt">'+x.t+'</span></span></li>'}).join('')+'</ul></div>';
 var rksT=reacoesDe(u);
 [['Reações','Uma por rodada. Perguntar: o jogo pergunta só quando a reação muda o resultado.',rksT.filter(function(k){return !noGolpe(REACOES[k])})],['No seu ataque','O que se decide na hora de um ataque seu. Não gasta a reação.',rksT.filter(function(k){return noGolpe(REACOES[k])})]].forEach(function(gr){var rks=gr[2];
 if(rks.length&&!u.morto)c3+='<div class="bloco"><h3>'+gr[0]+'</h3><p class="tx">'+gr[1]+'</p><ul class="lis mg rea">'+rks.map(function(k){var R=REACOES[k],a=ajusteDe(u,k);
  return '<li><span class="n"><b class="nm">'+(noGolpe(R)?'':'<i class="cu r"></i> ')+R.nome+'</b><span class="mt">'+(R.mom==='golpe'?'':momsDe(R).map(function(m){return MOMENTOS[m]}).join(' ou ')+' · ')+textoReacao(u,k)+'</span><span class="cx aj3" role="group" aria-label="Ajuste de '+R.nome+'">'+AJUSTES.map(function(x){return '<button type="button" data-ra="'+k+'" data-aj="'+x+'" aria-pressed="'+(x===a)+'">'+NOME_AJ[x]+'</button>'}).join('')+'</span></span></li>'}).join('')+'</ul></div>'});
 var recs=Object.keys(f.recursos||{}).filter(function(k){return NOME_REC[k]});
 var extras=[];if(f.vuln&&f.vuln.length)extras.push('Vulnerabilidade: '+f.vuln.join(', '));if(f.resist&&f.resist.length)extras.push('Resistência: '+f.resist.join(', '));if(f.imune&&f.imune.length)extras.push('Imunidade: '+f.imune.join(', '));
 syncFrutas(u);if(u.frutas>0)extras.unshift('<b>'+u.frutas+(u.frutas>1?' frutinhas':' frutinha')+' do Bom Fruto</b> · cada uma cura 1 PV · perde'+(u.frutas>1?'m':'')+' a força em '+Math.max(1,Math.ceil(((u.frutasL||[]).reduce(function(m2,l){return Math.min(m2,l.ate)},1e9)-rodada)/600))+' h');
 if(recs.length||extras.length)c3+='<div class="bloco"><h3>Recursos</h3><ul class="lis">'+recs.map(function(k){return '<li><span class="n">'+NOME_REC[k]+'</span><b>'+(u.rec[k]||0)+' / '+f.recursos[k]+'</b></li>'}).join('')+extras.map(function(s){return '<li><span class="n">'+s+'</span></li>'}).join('')+'</ul></div>';
 var cds=Object.keys(u.ef).filter(function(k){return B5.cond(k)&&!(k==='caido'&&u.hp<=0)});
 if(cds.length)c1='<div class="bloco"><h3>Condições</h3><ul class="lis mg">'+cds.map(function(k){return '<li><span class="n"><b class="nm">'+cap(nomeEf(u,k))+rodEf(u,k)+'</b><span class="mt">'+B5.cond(k).t+'</span></span></li>'}).join('')+'</ul></div>'+c1;
 h+=mesaMestre(u);
 return h+'<div class="grade"><div>'+c1+'</div><div>'+c2+'</div><div>'+c3+'</div></div>'}
/* mesa do mestre: pôr e tirar condições, e descansar (o mestre decide quando) */
var mesaAberta=false;
function mesaMestre(u){if(u.morto)return '';var x=B5.exaustao(u.ef),h='<details class="mesa"'+(mesaAberta?' open':'')+'><summary>Mesa do mestre</summary><p class="cp">Condições</p><div class="cx">';
 B5.LISTA.forEach(function(k){if(k==='exaustao')return;var c=B5.COND[k];h+='<button type="button" data-m="cond" data-k="'+k+'" aria-pressed="'+!!u.ef[k]+'" title="'+c.t+'">'+cap(fem(u)?c.f:c.n)+'</button>'});
 if(u.ef.doente)h+='<button type="button" data-m="doenca">Curar a doença</button>';h+='</div><p class="cp">Exaustão</p><div class="nv">'+[0,1,2,3,4,5,6].map(function(n){return '<button type="button" data-m="exa" data-k="'+n+'" aria-pressed="'+(n===x)+'">'+n+'</button>'}).join('')+'</div>';
 if(u.team==='a'&&u.fi.hd)h+='<p class="cp">Descanso</p><div class="cx"><button type="button" data-m="desc" data-k="curto">Descanso curto</button><button type="button" data-m="desc" data-k="longo">Descanso longo</button><button type="button" data-m="dv"'+(u.dv>0&&u.hp>0&&u.hp<u.hpMax&&!u.ef.doente?'':' disabled')+'>Gastar dado de vida (d'+u.fi.hd+R5.sinal(R5.mod(u.fi.atr.con))+') · '+u.dv+' de '+u.fi.nivel+'</button></div>';
 return h+'</details>'}
/* Recuperação Arcana (Mago): "Once per day when you finish a short rest, you can choose expended spell slots to recover [...] a combined level that is equal to or less than half your wizard level (rounded up)". Do maior para o menor */
function recuperaArcana(u){var terra=u.fi.druida&&u.fi.druida.k==='terra';if(!(terra||/^Mag[oa] /.test(u.fi.classe||''))||u.recupArc||!u.slotsMax)return '';var n=Math.ceil(u.fi.nivel/2),L=[];for(var c=5;c>=1;c--)while(c<=n&&(u.slotsMax[c]||0)>(u.slots[c]||0)){u.slots[c]++;n-=c;L.push(c+'º')}if(!L.length)return '';u.recupArc=true;return (terra?'Recuperação Natural':'Recuperação Arcana')+' (espaços de '+L.join(', ')+')'}
function descansa(u,tipo){acabaFuria(u,'o descanso dura mais que 1 minuto');u.implacavelUsado=false;var recA=tipo==='curto'?recuperaArcana(u):'';if(tipo==='longo'){u.recupArc=false;u.olhados=[];u.afiou=0;u.drakeUsado=false;if(companheiroDe(u))companheiroDe(u).reparos=3;rolaElixir(u);if(u.ef.barreira)tiraEf(u,'barreira');rolaProdigio(u)}var g=B5.descansa(u,tipo),nomes2=g.map(function(k){return k==='espacos'?'espaços de magia':NOME_REC[k]||k});if(recA)nomes2.push(recA);
 if(tipo==='longo'){if(u.ef.auxilio)tiraEf(u,'auxilio','O Auxílio de '+u.name+' acaba com as 8 horas de descanso.');if(u.ef.exaustao){var nv=B5.exaustao(u.ef)-1;if(nv)u.ef.exaustao.nv=nv;else delete u.ef.exaustao}recalcPV(u);u.pvt=0;if(u.hp>0){if(u.ef.doente)log(u.name+' está doente: o descanso não devolve os PV.');else u.hp=u.hpMax}}
 log('<b>'+u.name+'</b> faz um descanso '+tipo+(nomes2.length?': volta '+nomes2.join(', '):'')+(tipo==='longo'&&!u.ef.doente?(nomes2.length?' e':': voltam')+' os PV':'')+'.');painel(u);orderBar()}
function usaMesa(u,d){if(busy){return}
 if(d.m==='cond'){if(u.ef[d.k])tiraEf(u,d.k,'O mestre tira de '+u.name+': '+nomeEf(u,d.k)+'.');else poeEf(u,d.k,{})}
 else if(d.m==='exa'){var n=+d.k;if(n)poeEf(u,'exaustao',{nv:n});else tiraEf(u,'exaustao',u.name+' não está mais com exaustão.')}
 else if(d.m==='doenca'){delete u.ef.doente;log('O mestre cura a doença de '+u.name+'.');painel(u);orderBar()}
 else if(d.m==='desc')descansa(u,d.k);
 else if(d.m==='dv'&&u.dv>0){u.dv--;var r=R5.rolar('1d'+u.fi.hd),q=Math.max(0,r.total+R5.mod(u.fi.atr.con));log('<b>'+u.name+'</b> gasta um dado de vida: '+r.total+R5.sinal(R5.mod(u.fi.atr.con))+' = '+q+' PV.');cura(u,q,u,true)}
 var y=fichaC.scrollTop;if(ativo&&!modo)menu();if(!fimDeJogo())abreFicha(u);else fechaFicha();fichaC.scrollTop=y}
var fundoF=$('#fundoF'),fichaC=$('#fichaC'),fichaDe=null;
function abreFicha(u){if(!u)return;fichaDe=u;fichaC.className='fc placa '+(u.team==='a'?'ally':'foe');fichaC.innerHTML=fichaCompleta(u);fundoF.hidden=false;$('#fxF').onclick=fechaFicha;if($('#trF'))$('#trF').onclick=function(){troca.abre(u)};[].forEach.call(fichaC.querySelectorAll('[data-m]'),function(b){b.onclick=function(){usaMesa(u,b.dataset)}});
 [].forEach.call(fichaC.querySelectorAll('[data-ra]'),function(b){b.onclick=function(){mudaAjuste(u,b.dataset.ra,b.dataset.aj);[].forEach.call(b.parentNode.children,function(o){o.setAttribute('aria-pressed',String(o===b))});if(ativo&&!modo&&!busy)menu()}});var dm=fichaC.querySelector('.mesa');if(dm)dm.ontoggle=function(){mesaAberta=dm.open};fichaC.scrollTop=0;dica.hidden=true;try{$('#fxF').focus({preventScroll:true})}catch(x){}}
function fechaFicha(){fundoF.hidden=true;fichaDe=null}
fundoF.onclick=function(e){if(e.target===fundoF)fechaFicha()};
$('#upanel').onclick=function(){abreFicha(this._u)};$('#tpanel').onclick=function(){abreFicha(this._u)};
/* ======================================================= trocar personagem (a tela está em troca.js)
   cfg: raça, classe, nível e escolhas (FICHA5); null = volta o herói de exemplo. Entra no lugar da
   unidade, na mesma casa e na mesma iniciativa, com tudo cheio. */
function trocaUnidade(u,cfg){zeraJogadas();tiraCompanheiro(u);
 if(busy)return false;var fi=cfg?FICHA5.cria(cfg):FICHA5.heroi(u.slot),era=u.name;
 if(MAPA.def)u.cfg=cfg;else{if(cfg)GRUPO[u.slot]=cfg;else delete GRUPO[u.slot];guardaGrupo()}   /* o grupo guardado é o da vila; no mapa de teste, a troca vale só para esta batalha */
 MAGICO.filter(function(a){return a.tipo==='armadilha'&&a.dono===u}).forEach(function(a){if(a.preso)soltaArmadilha(a.preso);else tiraUm(a)});tiraFamiliar(u);limpaEfeitosDe(u);U.forEach(function(o){if(o.conc){var tinha=o.conc.alvos.length;o.conc.alvos=o.conc.alvos.filter(function(a){return a!==u});if(tinha&&!o.conc.alvos.length&&!o.conc.zona)o.conc=null}});
 if(u.morto&&occ(u.x,u.z)){var livre=null;for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){var q=info(x,z);if(!q.andar||q.obstaculo||occ(x,z))continue;var d=R5.dist(u.x,u.z,x,z)+Math.abs(q.h-altura(u));if(!livre||d<livre[2])livre=[x,z,d]}if(livre){u.x=livre[0];u.z=livre[1]}}
 u.fi=fi;u.name=fi.nome;u.cls=fi.classe;u.F=folhaDe(u.slot,cfg,fi);vesteSprite(u);defAlt(u,medeAlt(u.F));u.px=u.x;u.pz=u.z;u.py=H(u.x,u.z);u.busto=retrato(u,24,2);u.rosto=retrato(u,18,1);u.por=u.busto;
 u.hp=u.hpMax=fi.pv;u.pvt=0;u.dv=fi.nivel;u.ef={};u.conc=null;u.morto=false;u.estavel=false;u.mortes={s:0,f:0};u.rec=JSON.parse(JSON.stringify(fi.recursos||{}));u.slots=JSON.parse(JSON.stringify(fi.espacos||{}));u.slotsMax=fi.espacos||{};
 u.reacao=true;tocar(u,'idle');u.mat.map=u.tx.idle.DL[0];iniciaQtd(u);CHAO=CHAO.filter(function(c){return c.dono!==u});cacheCam={k:'',c:null};visV++;
 if(u===ativo){modo=null;livrePend=null;rearma=null;limpaMarcas();u.mov=casas(u);u.acao=true;u.bonus=true;u.ataquesRest=0;u.acaoExtra=false;u.atqTurno=0;u.furtivoUsado=false;u.colossoUsado=false;u.furiaDivinaUsada=false;u.ancestraisUsado=false;u.tiroUsado=false;u.psiUsado=false;u.giganteUsado=false;u.mordidaUsada=false;u.garraExtra=false;u.magiaBonus=false;u.magiaAcao=false}
 log('<b>'+u.name+'</b> ('+u.cls+') entra'+(era!==u.name?' no lugar de '+era:' na batalha')+'.');
 if(comecaCom(u)&&!prep&&ORDEM.length)poeCompanheiro(u,true);
 u.racaOk=false;u.usoRaca={};u.furiaOrcUsada=false;u.segundaUsada=false;u.sumirUsado=false;u.medoUsado=false;u.aparenciasUsado=false;u.vampUsos=0;u.felinaUsada=false;u.furiaPeq=false;if(!prep&&ORDEM.length)preparaRaca(u);
 orderBar();if(ativo){painel(ativo);menu()}checaVisao();if(prep){painel(u);prepPinta()}return true}
var troca=TROCA5({U:U,heroisU:function(){return U.filter(function(o){return o.team==='a'&&!o.criatura})},grupo:MAPA.def?null:GRUPO,ocupado:function(){return busy},troca:trocaUnidade,FOLHAS:FOLHAS,retrato:function(vis){return retrato({F:FOLHAS[vis]},24,2)},retratoMini:function(cfg,fi){return retrato({F:folhaDe(null,cfg,fi)},24,2)},fundo:fundoF,painel:fichaC,fecha:fechaFicha,ic:ic,
 abre:function(){fichaDe=null;abreOpc(false);fundoF.hidden=false;dica.hidden=true}});
$('#bTroca').onclick=function(){troca.abre(prep&&prep.sel?prep.sel:ativo&&ativo.team==='a'?ativo:U[0])};
$('#bCriatura').onclick=function(){fechaPop();abreCriaturas()};
$('#bObjeto').onclick=function(){fechaPop();escolheCasaObjeto()};
/* faixa de iniciativa: quem age primeiro, maior; um traço marca a virada da rodada */
function orderBar(){var fone=stage.clientWidth<=640||stage.clientHeight<=560,h='',n=ORDEM.length;
 for(var k=0;k<n;k++){var idx=turnoI<0?k:(turnoI+k)%n,u=ORDEM[idx];
  if(turnoI>=0&&k>0&&idx===0)h+='<li class="vira" aria-hidden="true"><i></i><span>R'+(rodada+1)+'</span><i></i></li>';
  if(u.morto)continue;
  var on=u===ativo,pct=Math.max(0,u.hp)/u.hpMax,cl=pct<=.25?'bx':pct<=.5?'med':'';
  h+='<li class="'+(u.team==='a'?'ally':'foe')+(on?' on':'')+(u.hp<=0?' caido':'')+(u.ef.escondido?' oculto':'')+(u===alvoFixo&&!on?' sel':'')+'" data-u="'+u.i+'" title="'+u.name+' · iniciativa '+u.ini+(u.ef.escondido?' · escondid'+oa(u):'')+'"><span class="rt"><img src="'+(fone?u.rosto:u.busto)+'" alt="'+u.name+'"><span class="nm">'+u.name+'</span></span><span class="hp"><b class="'+cl+'" style="width:'+Math.round(pct*100)+'%"></b></span></li>'}
 var ol=$('#order');ol.innerHTML=h;$('#rnd').textContent=Math.max(1,rodada);
 [].forEach.call(ol.querySelectorAll('li[data-u]'),function(li){li.onclick=function(){var u=U[+li.dataset.u];if(mostraU(u)===0)return;sel=u;
  if(u!==ativo){alvoFixo=u;mostraAlvo(u);focus(u)}else{alvoFixo=null;mostraAlvo(null);painel(u);focoTurno(u)}orderBar()}})}
function banner(txt,cls){var b=$('#banner'),m=/^Vez de (.+)$/.exec(txt);b.querySelector('small').textContent=m?'Vez de':'Fim da batalha';b.querySelector('b').textContent=m?m[1]:txt;b.className='banner '+cls+(m?'':' fixo');void b.offsetWidth;b.classList.add('show')}
$('#bL').onclick=function(){rotate(-1)};$('#bR').onclick=function(){rotate(1)};$('#bZi').onclick=function(){zoom(1)};$('#bZo').onclick=function(){zoom(-1)};$('#bReset').onclick=function(){if(window.__recomeca)window.__recomeca();else location.reload()};
$('#bRap').onclick=function(){rapido=!rapido;this.setAttribute('aria-pressed',rapido)};
$('#bAuto').onclick=function(){auto=!auto;this.setAttribute('aria-pressed',auto);if(auto&&ativo&&ativo.team==='b'&&!busy)agenda(function(){return ia(ativo)},100);else desenhaMenu()};
$('#bC').onclick=function(){if(prep&&prep.sel&&mostraU(prep.sel)>0){focus(prep.sel);return}if(ativo&&mostraU(ativo)>0)focoTurno(ativo);else if(sel&&mostraU(sel)>0)focus(sel)};
(function(){var b=$('#bInv');if(!b)return;b.setAttribute('aria-pressed',verInvis);b.onclick=function(){verInvis=!verInvis;this.setAttribute('aria-pressed',verInvis);try{localStorage.setItem('vila.invis',verInvis?'1':'0')}catch(x){}orderBar()}})();
(function(){var b=$('#bVer');if(!b)return;b.setAttribute('aria-pressed',verOcultos);b.onclick=function(){verOcultos=!verOcultos;this.setAttribute('aria-pressed',verOcultos);try{localStorage.setItem('vila.ocultos',verOcultos?'1':'0')}catch(x){}orderBar()}})();
[].forEach.call(document.querySelectorAll('#posi [data-p]'),function(b){b.onclick=function(){menuModo=b.dataset.p;try{localStorage.setItem('vila.menu',menuModo)}catch(x){}aplicaModo();if(ativo&&!busy){focoTurno(ativo);desenhaMenu()}}});
aplicaModo();
/* gaveta do registro e opções */
function abreGaveta(v){gaveta.classList.toggle('aberta',v);bLog.setAttribute('aria-expanded',v);if(v){bLog.querySelector('.ponto').hidden=true;reg.scrollTop=reg.scrollHeight;abreOpc(false)}}
function abreOpc(v){$('#opcoes').hidden=!v;$('#bOpc').setAttribute('aria-expanded',v);if(v){abreGaveta(false);botoesJogada()}}
$('#bVolta').onclick=function(){voltaJogada(-1)};$('#bRefaz').onclick=function(){voltaJogada(1)};
function fechaPop(){if(!$('#opcoes').hidden)abreOpc(false)}
bLog.onclick=function(){abreGaveta(!gaveta.classList.contains('aberta'))};$('#bFecha').onclick=function(){abreGaveta(false)};
$('#bOpc').onclick=function(){abreOpc($('#opcoes').hidden)};
var teclas={};
document.addEventListener('keydown',function(e){if(e.target&&/input|textarea|select/i.test(e.target.tagName))return;var k=e.key.toLowerCase();
 if(k==='q'){if(!e.repeat)rotate(-1)}else if(k==='e'){if(!e.repeat)rotate(1)}else if(k==='c'){if(ativo&&mostraU(ativo)>0)focoTurno(ativo)}else if(k==='escape'){if(!fundoF.hidden)fechaFicha();else if(!$('#opcoes').hidden)abreOpc(false);else if(gaveta.classList.contains('aberta'))abreGaveta(false);else if(modo)saiModo();else if(livrePend){livrePend=null;limpaRastro();desenhaMenu()}}
 else if('wasd'.indexOf(k)>=0&&k.length===1||k.indexOf('arrow')===0){teclas[k]=1;e.preventDefault()}});
document.addEventListener('keyup',function(e){delete teclas[e.key.toLowerCase()]});
window.addEventListener('blur',function(){teclas={}});

/* ======================================================= quadro a quadro */
var camR=new T.Vector3(),camF=new T.Vector3(),vtmp=new T.Vector3(),ultimo=0;
function quadroDe(u,n){
 var an=(u.morto||u.hp<=0||u.ef.dormindo||u.ef.inconsciente)&&u.anim!=='hurt'?'ko':(u.walking||u.jump?'walk':u.anim);if(u.ef.caido&&an==='idle')an='ko';
 if((u.ef.paralisado||u.ef.petrificado)&&an==='idle')return ['idle',0];
 if(u.ef.caido&&an==='ko'&&u.anim!=='ko')return ['ko',u.F.dur.ko.length-1];
 var du=u.F.dur[an],N=du.length,tot=0,i;for(i=0;i<N;i++)tot+=du[i];
 var t=an==='walk'?n:(n-(an==='idle'?-u.phase:u.t0));
 if(an==='idle'||an==='walk')t=((t%tot)+tot)%tot;else t=Math.min(t,tot-1);
 for(i=0;i<N;i++){t-=du[i];if(t<0)return [an,i]}return [an,N-1]}
function frame(n){
 var dt=Math.min(.05,(n-(ultimo||n))/1000);ultimo=n;
 var vx=(teclas.d||teclas.arrowright?1:0)-(teclas.a||teclas.arrowleft?1:0),vy=(teclas.w||teclas.arrowup?1:0)-(teclas.s||teclas.arrowdown?1:0),kv=1-Math.exp(-dt*14);
 velT[0]+=(vx-velT[0])*kv;velT[1]+=(vy-velT[1])*kv;
 if(Math.abs(velT[0])>.004||Math.abs(velT[1])>.004){var sp=660/(C.PX*PPU);pan(velT[0]*dt*sp,velT[1]*dt*sp);C.tx=target.tx;C.tz=target.tz}
 if(inercia){arrasta(inercia[0]*dt,inercia[1]*dt);var fr=Math.exp(-dt*5.5);inercia[0]*=fr;inercia[1]*=fr;if(Math.hypot(inercia[0],inercia[1])<12)inercia=null}
 if(ativo&&ativo.walking&&mostraU(ativo)>0&&!Object.keys(ptr).length&&!inercia)segue(ativo);
 var ka=1-Math.exp(-dt*12),kp=1-Math.exp(-dt*7);C.az+=(target.az-C.az)*ka;C.tx+=(target.tx-C.tx)*kp;C.tz+=(target.tz-C.tz)*kp;C.ty+=(target.ty-C.ty)*kp;camApply();
 camR.set(Math.cos(C.az),0,-Math.sin(C.az));camF.set(Math.sin(C.az),0,Math.cos(C.az));
 U.forEach(function(u){
  var fx=u.f[0],fz=u.f[1],toward=fx*camF.x+fz*camF.z>0,side=fx*camR.x+fz*camR.z,d=(toward?'D':'U')+(side>0?'R':'L');
  var q=quadroDe(u,n);u.cur={an:q[0],d:d,k:q[1]};u.mat.map=u.tx[q[0]][d][q[1]];
  var wx=V.WX(u.px)+.5,wz=V.WZ(u.pz)+.5,vivo=!u.morto&&u.hp>0,alvoEl=vivo?elevAlvo(u):0;u.ev=u.ev==null?alvoEl:u.ev+(alvoEl-u.ev)*(1-Math.exp(-dt*(alvoEl>u.ev?3.2:4.5)));if(Math.abs(alvoEl-u.ev)<.004)u.ev=alvoEl;var voa=u.ev>.02?u.ev+(vivo&&alvoEl>0?Math.sin(n/300+u.i)*.06:0):0;
  var hg=!u.morto&&u.hp>0&&u.ef.impedido&&u.ef.impedido.armadilha,penA=.55+(49-u.F.top)/PPU;u.pen=(u.pen||0)+((hg?penA:0)-(u.pen||0))*(1-Math.exp(-dt*9));if(!hg&&u.pen<.01)u.pen=0;   /* Armadilha: pendurado de cabeça para baixo (a folha gira em volta dos pés) */
  u.spr.position.set(wx+camF.x*.28,u.py*LV+.02+voa+u.pen,wz+camF.z*.28);u.mat.rotation=u.pen?Math.PI*Math.min(1,u.pen/penA):0;
  var mv=mostraU(u),alvoOp=mv===2?1:mv===1?.5:0;u.op+=(alvoOp-u.op)*(1-Math.exp(-dt*7));if(Math.abs(alvoOp-u.op)<.01)u.op=alvoOp;
  u.nivel.value=u.op;poeAura(u,n);
  runasSantuario(u);var tq=Math.min(1,(1-u.op)*2);if(tq>0||u.tq){u.tq=tq;u.mat.color.setRGB(1-.34*tq,1-.2*tq,1)}
  if(u.ef.petrificado&&!u.morto){u.pedra=1;u.mat.color.setRGB(.5,.5,.54)}else if(u.pedra){u.pedra=0;u.mat.color.setRGB(1,1,1)}
  u.spr.visible=u.op>.03;
  u.sh.position.set(wx,H(Math.max(0,Math.min(V.COLS-1,Math.round(u.px))),Math.max(0,Math.min(V.ROWS-1,Math.round(u.pz))))*LV+.03,wz);   /* sombra: casa dentro do mapa (no meio de um salto ou empurrão a posição pode passar da borda) */u.sh.material.opacity=(u.jump?.5:1)*(1-Math.min(.55,u.ev*.3))*u.op;var sc=1-Math.min(.35,u.ev*.18);u.sh.scale.set(sc,sc,1);u.sh.visible=u.cur.an!=='ko'&&u.op>.03;
 });
 var a=ativo||(prep&&prep.sel);turnArrow.visible=!!a&&!a.morto&&mostraU(a)>0;if(a)turnArrow.position.set(a.spr.position.x,a.spr.position.y+(49-a.F.top+6)/PPU+Math.abs(Math.sin(n/260))*.12,a.spr.position.z);
 if(curArrow.visible)curArrow.position.y=Math.floor(curArrow.position.y*PPU)/PPU;
 MAT.mover[0].opacity=.32+.12*Math.sin(n/260);MAT.livreE[0].opacity=.4+.1*Math.sin(n/300);MAT.alvo[0].opacity=.38+.14*Math.sin(n/200);MAT.teste[0].opacity=.38+.12*Math.sin(n/260);
 grade();if(luzVis)pintaLuz();animaChamasLuz(n);desenhaSoltos();animaMagico(n);animaClima(n);
 V.TX.water.offset.x=Math.floor(n/400)%16/16;animaFogo(n);fxStatus();animaFX(n);
 animaPops();if(menuModo==='lado')posMenu();
 renderer.render(scene,cam);requestAnimationFrame(frame);
}
new ResizeObserver(function(){C.PX=Math.min(C.PX,6);arranjo();orderBar()}).observe(stage);

/* ======================================================= truques (etapa 6)
   Ataque mágico: efeitosTruque depois do acerto. Salvaguarda: truqueSalva (um ou mais alvos, uma rolagem de dano);
   em volta de si (Estrondo, Explosão de Espadas, Palavra Radiante): truqueAoRedor. Efeitos de quem falha:
   zombado (desvantagem no próximo ataque, até o fim do próximo turno dele), enregelado (o mesmo, só ataque com
   arma), lasca (-1d4 na próxima salvaguarda, até o fim do próximo turno de quem conjurou), semCura (Toque
   Arrepiante, até o começo do próximo turno de quem conjurou; morto-vivo ganha desvantagem contra quem conjurou). */
function fxTruque(mg,alvo){var f=mg.fxS||['arcano_hit'];fx(f[0],f[0]==='nevoa'||f[0]==='choque'?peito(alvo):peito(alvo),f[1]?{tinta:f[1]}:null)}
async function efeitosTruque(u,mg,al,cj){
 if(mg.semCura){poeEf(al,'semCura',{fonte:u,dur:{u:u}},true);flutua(al,'sem cura','#a0f0c0');log(al.name+' não recupera PV até o começo do próximo turno de '+u.name+'.');
  if(al.fi.mortoVivo){poeEf(al,'arrepiado',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true);log(al.name+' (morto-vivo) ataca '+u.name+' com desvantagem até o fim do próximo turno dele.')}}
 if(mg.puxa){if(B5.tamN(al.fi)>B5.TAM.G){log(al.name+' é grande demais para ser puxad'+oa(al)+'.');return}await puxaPara(al,u,mg.puxa/R5.PE_CASA,mg.nome)}}
/* puxa até n casas em linha na direção de quem puxa (para antes de obstáculo, de alguém ou da casa ao lado de quem puxa) */
function destinoPuxao(t,o,n){var x=t.x,z=t.z,ok=null;for(var i=0;i<n;i++){var dx=Math.sign(o.x-x),dz=Math.sign(o.z-z);if(!dx&&!dz)break;var nx=x+dx,nz=z+dz;
  if(nx===o.x&&nz===o.z)break;var q=info(nx,nz);if(!q.andar||q.obstaculo||occ(nx,nz)||H(nx,nz)-H(x,z)>1)break;x=nx;z=nz;ok=[x,z]}return ok}
/* casa a casa, como o empurrão (empurraCasas): o que há em cada casa do caminho vale (Crescer Espinhos, fogo, armadilha), e não só na última */
async function puxaPara(t,o,n,nome){var x0=t.x,z0=t.z,foi=0;
 for(var i=0;i<n&&!t.morto;i++){var d=destinoPuxao(t,o,1);if(!d)break;var h0=altura(t);await moveForcado(t,d[0],d[1],null);foi++;if(h0-altura(t)>3+1e-6)break}
 if(!foi){log(t.name+' não sai do lugar (sem caminho livre).');return}
 log(t.name+' é puxad'+oa(t)+' '+R5.m(R5.dist(x0,z0,t.x,t.z)*R5.PE_CASA)+' na direção de '+o.name+' ('+nome+').')}
async function truqueSalva(u,mg,cj,alvos){await gesto(u);alvos=alvos.filter(function(a,i){return alvos.indexOf(a)===i});
 alvos.forEach(function(al){fxTruque(mg,al)});await espera(380);
 var fer=mg.danoFerido&&alvos.length===1&&alvos[0].hp<alvos[0].hpMax,rr=mg.dano?R5.rolar(fer?mg.danoFerido:mg.dano):null,algum=false;
 for(var i=0;i<alvos.length;i++){var al=alvos[i];if(al.morto)continue;
  if(mg.atrai){var ok0=await salvaguarda(al,mg.salv,cj.cd);if(ok0){flutua(al,'resistiu','#d8d4ee');log(al.name+' resiste à '+mg.nome+'.');continue}
   if(B5.tamN(al.fi)<=B5.TAM.G)await puxaPara(al,u,mg.atrai/R5.PE_CASA,mg.nome);
   if(!R5.adjacente(u,al,altura(u),altura(al))){log(al.name+' não chegou a 1,5 m: sem dano.');continue}}
  else{var cb=mg.salv==='des'&&!mg.ignoraCob?coberturaAtaque(u,al,{}):{b:0},ok=await salvaguarda(al,mg.salv,cj.cd,null,cb.b?{mod:cb.b,txt:'cobertura'}:null);
   if(ok&&!mg.metade){flutua(al,'resistiu','#d8d4ee');log(al.name+' escapa de '+mg.nome+'.');continue}}
  if(!mg.dano){await empurraRajada(u,al);continue}
  var fe=mg.danoFerido&&al.hp<al.hpMax,r1=alvos.length>1||!mg.danoFerido?rr:R5.rolar(fe?mg.danoFerido:mg.dano);if(!algum||alvos.length===1){algum=true;await mostra({titulo:mg.nome+' → '+(alvos.length>1?alvos.map(function(a){return a.name}).join(' e '):al.name),linhas:[{rot:'Dano'+(fe?' (ferido)':''),chips:r1.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+r1.total+' '+mg.tipo,fim:r1.total,cls:'dn'}]})}
  log(al.name+(ok&&mg.metade?' passa na salvaguarda e sofre metade de '+r1.total+' ('+Math.floor(r1.total/2)+') de dano ':' sofre '+r1.total+' de dano ')+mg.tipo+(fe?' (ferido: '+mg.danoFerido.replace(/^\d+/,function(n){return n})+')':'')+'.');await danoMagia(al,r1.total,mg.tipo,u,null,ok&&mg.metade);
  if(ok&&mg.metade){flutua(al,'resistiu','#d8d4ee');continue}
  if(al.morto||al.hp<=0)continue;
  if(mg.falha==='zombado'){poeEf(al,'zombado',{fonte:u,dur:{n:1,u:al,quando:'fim'}},true);flutua(al,'zombado','#ff9ad0');log(al.name+' tem desvantagem no próximo ataque, até o fim do próximo turno dele.')}
  if(mg.falha==='enregelado'){poeEf(al,'enregelado',{fonte:u,dur:{n:1,u:al,quando:'fim'}},true);flutua(al,'enregelado','#bfe8ff');log(al.name+' tem desvantagem no próximo ataque com arma, até o fim do próximo turno dele.')}
  if(mg.falha==='chicote'){poeEf(al,'chicote',{fonte:u,dur:{n:1,u:al,quando:'fim'}},true);flutua(al,'sem reação','#c9b0f0');log(al.name+' não pode reagir até o fim do próximo turno '+(fem(al)?'dela':'dele')+' e, nele, escolhe só mover, agir ou usar a ação bônus.')}
  if(mg.falha==='lasca'){poeEf(al,'lasca',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true);flutua(al,'−1d4','#ffb0e8');log(al.name+' tira 1d4 da próxima salvaguarda, até o fim do próximo turno de '+u.name+'.')}
  if(mg.infesta)await infesta(al);
  if(mg.empurra)await empurraRajada(u,al)}}
/* Rajada de Vento: quem falha é empurrado 1,5 m para longe (movimento forçado) */
/* empurrão de n casas para longe de u (Onda Trovejante): casa a casa, para na parede, no obstáculo, em alguém ou na queda */
async function empurraCasas(u,al,n,nome){var foi=0;for(var i=0;i<n;i++){if(al.morto)return;var dE=destinoEmpurrao(u,al);if(dE.erro){if(!foi)log(al.name+' '+textoDestino(dE)+'.');break}
  var oc=occ(dE.x,dE.z);if(oc&&oc!==al){revela(oc,'<b>'+al.name+'</b> é empurrad'+oa(al)+' contra <b>'+oc.name+'</b>, que estava escondid'+oa(oc)+' ali.',u);break}
  await moveForcado(al,dE.x,dE.z,null);foi++;if(dE.queda)break}
 if(foi)log(nome+' empurra <b>'+al.name+'</b> '+R5.m(foi*R5.PE_CASA)+'.')}
var ORBE_IC={'fogo':'fogo','frio':'gelo','elétrico':'bonus','trovejante':'bonus','ácido':'pocao','veneno':'nevoa'},ORBE_TIRO={fogo:'fogo',frio:'gelo'},ORBE_IMP={fogo:'fogo_hit',frio:'gelo_hit','elétrico':'choque','trovejante':'choque'};
async function empurraRajada(u,al){var dE=destinoEmpurrao(u,al);if(dE.erro){log(al.name+' '+textoDestino(dE)+'.');return}
 var oc=occ(dE.x,dE.z);if(oc&&oc!==al){revela(oc,'<b>'+al.name+'</b> é empurrad'+oa(al)+' contra <b>'+oc.name+'</b>, que estava escondid'+oa(oc)+' ali, e não sai do lugar.',u);return}
 await moveForcado(al,dE.x,dE.z,'A rajada empurra <b>'+al.name+'</b> 1,5 m'+(dE.agua?', para dentro da água':dE.fogo?', para dentro do fogo':dE.altura>3+1e-6?', para fora da beirada':'')+'.')}
async function infesta(al){if(deslocPes(al)<5){log(al.name+' não tem deslocamento para se mexer.');return}var D4=[[0,-1],[1,0],[0,1],[-1,0]],r=R5.d(4),d=D4[r-1],x=al.x+d[0],z=al.z+d[1],q=x>=0&&z>=0&&x<V.COLS&&z<V.ROWS?info(x,z):null;
 if(!q||!q.andar||q.obstaculo||occ(x,z)){log('Infestação (d4 = '+r+'): '+al.name+' não consegue se mexer para lá.');return}
 await moveForcado(al,x,z,'Infestação (d4 = '+r+'): '+al.name+' se mexe 1,5 m sem provocar ataque de oportunidade.')}
async function truqueAoRedor(u,mg,cj){await gesto(u);if(mg.dano)servoAtingido(areaDe(u.x,u.z,5).filter(function(q){return !(q[0]===u.x&&q[1]===u.z)}));
 var pegos=U.filter(function(o){return o!==u&&!o.morto&&!dentro(o)&&R5.adjacente(u,o,altura(u),altura(o))&&(!mg.soInimigos||(o.team!==u.team&&!ocultoDe(o,u.team)&&ve(u,o)))});
 if(mg.fxChao)fx(mg.fxChao,noChao(u.x,u.z));   /* Estrondo: ondas no chão em volta de quem conjura (fx/estrondo) */
 pegos.forEach(function(o){fxTruque(mg,o)});if(mg.tipo==='trovejante'){flutua(u,'BUM','#d8e4ff');log('O trovão se ouve a 30 m.')}await espera(380);
 if(!pegos.length){log(mg.nome+': ninguém a 1,5 m.');return}
 var rr=R5.rolar(mg.dano);await mostra({titulo:mg.nome+': '+pegos.length+' em volta',linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' '+mg.tipo+' (nada se passar)',fim:rr.total,cls:'dn'}]});
 var feridos=[];for(var i=0;i<pegos.length;i++){var o=pegos[i];if(o.morto)continue;var ok=await salvaguarda(o,mg.salv,cj.cd);if(ok){flutua(o,'resistiu','#d8d4ee');continue}feridos.push(o.name);await danoMagia(o,rr.total,mg.tipo,u)}
 log(mg.nome+': '+rr.total+' de '+mg.tipo+' em quem falhou ('+(feridos.join(', ')||'ninguém')+').')}

/* ---------------- truques, 2ª parte: lâminas, Golpe Certeiro, Proteção contra Lâminas, Produzir Chama,
   Pedra Encantada, Shillelagh, Orientação, Resistência (Rajada de Vento usa truqueSalva com `empurra`) */
function armaLamina(u,o){return u.fi.armas.filter(function(a){return !a.distancia&&!a.magia&&temArma(u,a)&&alcanca(u,o,a)})[0]||null}
async function laminaConj(u,mg,alvo,cj){var a=armaLamina(u,alvo);if(!a){log('Sem arma corpo a corpo que alcance '+alvo.name+'.');return}var tp=mg.lamina==='fogo'?'fogo':'trovejante';
 var res=await atacar(u,alvo,a,{titulo:u.name+' · '+mg.nome+' ('+a.nome+')',extras:mg.danoAcerto?[{nome:mg.nome,e:mg.danoAcerto,tipo:tp}]:null});
 if(!res.acerto)return;
 /* o fogo esverdeado salta mesmo que o primeiro alvo tenha caído com o golpe */
 if(mg.lamina==='trovejante'){if(alvo.morto)return;poeEf(alvo,'trovejante',{fonte:u,dur:{u:u},dano:mg.danoMove},true);fx('choque',peito(alvo),{tinta:'#d8e4ff'});flutua(alvo,'trovejante','#d8e4ff');log(alvo.name+' fica envolt'+oa(alvo)+' em energia trovejante: se andar por vontade própria antes do próximo turno de '+u.name+', sofre '+mg.danoMove+' trovejante.');return}
 var cand=U.filter(function(o){return o!==alvo&&o!==u&&!o.morto&&o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&ve(u,o)&&R5.adjacente(o,alvo,altura(o),altura(alvo))&&o.team!==u.team});
 if(!cand.length){log('O fogo esverdeado não tem para onde saltar.');return}
 var o2=cand.length===1||reaTeste?cand[0]:await escolheAlvoR(cand,'Lâmina de Fogo Esverdeado','O fogo salta para outra criatura a 1,5 m de '+alvo.name+'.');if(!o2)return;
 var mod=R5.mod(u.fi.atr[cj.atr]),e=(mg.danoSalto?mg.danoSalto:'')+(mod?(mg.danoSalto?R5.sinal(mod):String(Math.max(0,mod))):''),r=e&&/d/.test(e)?R5.rolar(e):{total:Math.max(0,mod),faces:[]};
 await tiro('fogo',peito(alvo),peito(o2));fx('fogo_hit',peito(o2),{tinta:'#8af08a'});
 await mostra({titulo:'Fogo esverdeado → '+o2.name,linhas:[{rot:'Dano',chips:r.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:(e||'')+' = '+r.total+' fogo',fim:r.total,cls:'dn'}]});
 log('O fogo esverdeado salta para '+o2.name+': '+r.total+' de fogo.');if(r.total>0)await dano(o2,r.total,'fogo',u)}
/* escolha de um alvo no mapa no meio de uma jogada (mesmo com o jogo ocupado): o painel #reage e os toques de pontoR */
function escolheAlvoR(cand,titulo,msg,cor){return new Promise(function(res){var p=null;limpaMarcas();cand.forEach(function(o){marca(o.x,o.z,cor||'alvo')});
 function fim(v){pontoR=null;reageFim=null;limpaMarcas();reageEl.hidden=true;reageEl.innerHTML='';arranjo();res(v)}
 function desenha(){reageEl.innerHTML='<div class="tx"><div class="tt">'+titulo+'</div><div class="ms">'+msg+'</div><div class="pv">'+(p?p.name+(cor==='aliado'?' ('+p.hp+' de '+p.hpMax+' PV)':'')+'; confirme.':'Toque num '+(cor||'alvo')+' marcado.')+'</div></div><div class="bt"><button class="ci ok" data-r="sim"'+(p?'':' disabled')+'>'+ic('ok')+'Confirmar</button></div>';
  reageEl.querySelector('[data-r=sim]').onclick=function(){if(p)fim(p)};reageEl.hidden=false;arranjo()}
 pontoR={toca:function(k){var t=k.u;if(t&&cand.indexOf(t)>=0){p=t;desenha()}}};reageFim=function(x){if(x!==false&&p)fim(p)};desenha()})}
/* Lâmina Trovejante: andar por vontade própria dispara o trovão (e acaba a magia) */
async function trovaoAoAndar(u){var e=u.ef.trovejante;if(!e)return;tiraEf(u,'trovejante');var r=R5.rolar(e.dano||'1d8');fx('choque',peito(u),{tinta:'#d8e4ff'});
 await mostra({titulo:'Lâmina Trovejante: '+u.name+' se move',linhas:[{rot:'Dano',chips:r.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+r.total+' trovejante',fim:r.total,cls:'dn'}]});
 log('<b>'+u.name+'</b> se move e a energia trovejante explode: '+r.total+' de dano trovejante.');await dano(u,r.total,'trovejante',e.fonte)}
function armaShillelagh(u){return u.fi.armas.filter(function(a){return /^(bordão|cajado|clava)/i.test(a.nome)&&!a.distancia})[0]||null}
/* Shillelagh: o bordão ou a clava usa o atributo de conjuração no ataque e no dano, e o dado vira d8 (mágico) */
function comShillelagh(u,a){if(!u.ef.shillelagh||a.magia||a.distancia||!/^(bordão|cajado|clava)/i.test(a.nome))return a;var cj=u.fi.conjurador,m=Math.max(R5.mod(u.fi.atr[cj.atr]),R5.mod(u.fi.atr.for)),x=Object.create(a);/* o livro deixa usar o atributo de conjuração no lugar da Força: fica o melhor */
 x.ataque=u.fi.prof+m;x.dano='1d8'+(m?R5.sinal(m):'');x.danoUma=x.dano;x.danoDuas=x.dano;x.magica=1;return x}
var TRUQUE_EF={
 golpeCerteiro:async function(u,mg,alvo,cj,id){await gesto(u);fx('luz_hit',peito(alvo),{tinta:'#fff0a0'});iniciaConc(u,id,'golpeCerteiro',[u]);poeEf(u,'golpeCerteiro',{fonte:u,conc:true,dur:{n:1,u:u,quando:'fim'}},true);u.ef.golpeCerteiro.alvo=alvo;u.ef.golpeCerteiro.turno=u.turnoNum;
  flutua(alvo,'previsto','#fff0a0');log('<b>'+u.name+'</b> lê as defesas de '+alvo.name+': no próximo turno de '+u.name+', o primeiro ataque d'+(fem(u)?'ela':'ele')+' contra '+(fem(alvo)?'ela':'ele')+' tem vantagem (só '+u.name+'; os aliados não ganham).')},
 protecaoLaminas:async function(u){await gesto(u);poeEf(u,'protecaoLaminas',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true);fx('reforco',pes(u),{tinta:'#c8d8ff'});flutua(u,'proteção','#c8d8ff');log(u.name+' tem resistência a dano contundente, cortante e perfurante de ataques com arma até o fim do próximo turno.')},
 chamaMao:async function(u,mg,alvo,cj){if(u.luzes)u.luzes=u.luzes.filter(function(l){return l.tipo!=='chamaMao'});
  if(!alvo||alvo===u){await gesto(u);(u.luzes=u.luzes||[]).push({tipo:'chamaMao'});flutua(u,'chama','#ffd890');log('Uma chama aparece na mão de '+u.name+' (luz plena 3 m e penumbra mais 3 m, por 10 minutos). Pode arremessá-la depois, como ação.');checaVisao();return}
  await arremessaChama(u,alvo,mg,cj)},
 pedras:async function(u,mg,alvo,cj){await gesto(u);u.pedras={n:3,fonte:u};fx('arcano_hit',peito(u),{tinta:'#d8c8a0'});flutua(u,'3 pedras','#e8dcc0');log('<b>'+u.name+'</b> encanta três pedrinhas (1 minuto): cada uma é um ataque mágico à distância (18 m) de 1d6'+R5.sinal(R5.mod(u.fi.atr[cj.atr]))+' contundente.')},
 shillelagh:async function(u){var a=armaShillelagh(u);await gesto(u);poeEf(u,'shillelagh',{fonte:u,dur:{n:10,u:u}},true);fx('reforco',pes(u),{tinta:'#a8e890'});flutua(u,'shillelagh','#a8e890');log('O '+a.nome.toLowerCase()+' de '+u.name+' fica mágico (1 minuto): ataque e dano com '+R5.NOME_ATR[u.fi.conjurador.atr]+', dado d8.')},
 orientacao:async function(u,mg,alvo,cj,id){await gesto(u);iniciaConc(u,id,'orientacao',[alvo]);poeEf(alvo,'orientacao',{fonte:u,conc:true},true);fx('reforco',pes(alvo),{tinta:'#ffe08a'});flutua(alvo,'orientação','#ffe08a');log(alvo.name+' soma 1d4 ao próximo teste de atributo (Orientação, concentração de '+u.name+').')},
 resistencia:async function(u,mg,alvo,cj,id){await gesto(u);iniciaConc(u,id,'resistencia',[alvo]);poeEf(alvo,'resistencia',{fonte:u,conc:true},true);fx('reforco',pes(alvo),{tinta:'#b9d4ff'});flutua(alvo,'resistência','#b9d4ff');log(alvo.name+' soma 1d4 à próxima salvaguarda (Resistência, concentração de '+u.name+').')}};
async function arremessaChama(u,alvo,mg,cj){mg=mg||mgDe(u,'produzir-chama');cj=cj||cjDe(u,'produzir-chama');if(u.luzes)u.luzes=u.luzes.filter(function(l){return l.tipo!=='chamaMao'});checaVisao();
 var arma={nome:'Produzir Chama',dano:mgDe(u,'produzir-chama').dano,tipo:'fogo',magia:1,atk:cj.ataque,magiaDist:true,tiro:'fogo',impacto:'fogo_hit',distancia:[30,30]};
 await atacar(u,alvo,arma,{titulo:u.name+' arremessa a chama'})}
function pedraArma(u){var p=u.pedras,cj=p.fonte.fi.conjurador,m=R5.mod(p.fonte.fi.atr[cj.atr]);return {nome:'Pedra Encantada',dano:'1d6'+(m?R5.sinal(m):''),tipo:'contundente',magia:1,atk:cj.ataque,magiaDist:true,tiro:'magia',impacto:'golpe',distancia:[60,60]}}

/* ---------------- truques, 3ª parte: magias que ficam num lugar do mapa (Criar Fogueira, Globos de Luz,
   Controlar Chamas, Mãos Mágicas). Os só narrativos (Mensagem, Prestidigitação etc.) ficam fora do combate. */
function fogueiraEm(x,z){return magicoEm('fogueira',x,z)}
function magicoEm(tipo,x,z){if(!MAGICO||!MAGICO.length)return null;for(var i=0;i<MAGICO.length;i++){var a=MAGICO[i];if(a.tipo===tipo&&a.x===x&&a.z===z)return a}return null}
function veCasa(u,x,z){return visaoDe(u,u.x,u.z,altura(u),x,z,.3,false)>0}
function distCasa(u,x,z){return R5.distPes3(u,{x:x,z:z},altura(u),H(x,z))}
function maoDe(u){return MAGICO.filter(function(a){return a.tipo==='mao'&&a.dono===u})[0]||null}
function globosDe(u){return MAGICO.filter(function(a){return a.tipo==='globos'&&a.dono===u})[0]||null}
function tiraMagico(u,tipo){MAGICO=MAGICO.filter(function(a){var sai=a.dono===u&&a.tipo===tipo;if(sai&&a.chamas)apagaChamasTeia(a);if(sai&&a.mesh)chao.remove(a.mesh);if(sai&&a.obj)scene.remove(a.obj);return !sai});checaVisao()}
function tiraUm(a){MAGICO.splice(MAGICO.indexOf(a),1);if(a.chamas)apagaChamasTeia(a);if(a.mesh)chao.remove(a.mesh);if(a.obj)scene.remove(a.obj)}
/* a mão some depois de 1 minuto ou se ficar a mais de 9 m de quem conjurou; os globos, a mais de 36 m */
function venceMagico(u){if(NUVENS.some(function(n){return n.poeira&&n.dono===u&&n.turno!==u.turnoNum})&&tiraPoeira(u)){log('A poeira do redemoinho assenta.');checaVisao()}
 var m=maoDe(u);if(m&&(u.morto||rodada>=m.fim||R5.dist(u.x,u.z,m.x,m.z)*R5.PE_CASA>30)){tiraMagico(u,'mao');log('A mão mágica de '+u.name+' some'+(u.morto||rodada>=m.fim?'.':' (ficou a mais de 9 m).'))}
 var cnD=canhaoDe(u);if(cnD&&(u.morto||rodada>=cnD.fim)){tiraMagico(u,'canhao');log('O Canhão Elemental de '+u.name+' se desfaz.')}
 var toD=espTotemDe(u);if(toD&&(u.morto||rodada>=toD.fim)){tiraMagico(u,'espTotem');log('O '+TOTEM_E[toD.k].n+' de '+u.name+' some.')}
 var tcD=tentaculoDe(u);if(tcD&&(u.morto||rodada>=tcD.fim)){tiraMagico(u,'tentaculo');log('O tentáculo de '+u.name+' se desfaz.')}
 var ae=espiritoDe(u);if(ae&&(u.morto||rodada>=ae.fim)){tiraMagico(u,'armaesp');log('A Arma Espiritual de '+u.name+' se desfaz.')}
 var g=globosDe(u);if(g&&!u.morto&&R5.dist(u.x,u.z,g.x,g.z)*R5.PE_CASA>120)fimConc(u,'se afasta mais de 36 m dos globos');
 var il=MAGICO.filter(function(b){return b.tipo==='ilusao'&&!b.grande&&b.dono===u})[0];if(il&&rodada>=il.fim){tiraUm(il);log('A ilusão de '+u.name+' se desfaz.')}
 var sv=servoDe(u);if(sv&&(rodada>=sv.fim||R5.dist(u.x,u.z,sv.x,sv.z)*R5.PE_CASA>60))tiraServo(sv,rodada>=sv.fim?'A hora do servo invisível de '+u.name+' acaba: ele se desfaz.':'O servo invisível de '+u.name+' ficou a mais de 18 m: ele se desfaz.');
 var gr=MAGICO.filter(function(a){return a.tipo==='graxa'&&a.dono===u&&rodada>=a.fim});if(gr.length){gr.forEach(tiraUm);log('A graxa de '+u.name+' some.')}
 var ch=MAGICO.filter(function(a){return a.tipo==='chuva'&&a.dono===u&&rodada>=a.fim});if(ch.length){ch.forEach(tiraUm);log('A nuvem de '+u.name+' para de chover.')}
 MAGICO.filter(function(a){return a.tipo==='armadilha'&&(rodada>=a.fim||(a.preso&&(a.preso.morto||a.preso.hp<=0||!(a.preso.ef.impedido&&a.preso.ef.impedido.armadilha))))}).forEach(function(a){if(a.preso)soltaArmadilha(a.preso);else{tiraUm(a);log('A Armadilha de '+a.dono.name+' se desfaz.')}});
 var pc=MAGICO.filter(function(a){return a.tipo==='poca'&&a.dono===u&&rodada>=a.fim});if(pc.length){pc.forEach(tiraUm);refazPocas();log('As poças secam.')}}
function magicoTxt(x,z){return MAGICO.filter(function(a){return a.tipo==='ilusao'?a===ilusaoEm(x,z):a.x===x&&a.z===z}).map(function(a){return a.tipo==='fogueira'?' · fogueira mágica':a.tipo==='tentaculo'?' · tentáculo de '+a.dono.name:a.tipo==='canhao'?' · '+CANHAO_E[a.k].rot.toLowerCase()+' de '+a.dono.name:a.tipo==='espTotem'?' · '+TOTEM_E[a.k].n+' de '+a.dono.name+' (aura de 9 m)':a.tipo==='globos'?' · globos de luz':a.tipo==='ilusao'?(sabeEquipe(a,'a')?' · ilusão: '+NOME_IL[a.forma].n+(a.grande?' ('+(a.magia||'Imagem Silenciosa')+')':' (Ilusão Menor)'):''):a.tipo==='vinhas'?' · vinhas (Enredar)':a.tipo==='teia'?' · teia (Teia)':a.tipo==='adagas'?' · nuvem de adagas':a.tipo==='lua'?' · Raio Lunar':a.tipo==='fetida'?' · Névoa Fétida':a.tipo==='diurna'?' · Luz do Dia':a.tipo==='treva'?(a.hadar?' · Fome de Hadar':' · escuridão mágica'):a.tipo==='esfera'?' · Esfera Flamejante':a.tipo==='armaesp'?' · Arma Espiritual':a.tipo==='graxa'?' · graxa (Área Escorregadia)':a.tipo==='terra'?(a.tremor?' · chão rachado (Tremor de Terra)':' · terra revolvida (Moldar a Terra)'):a.tipo==='gelo'?' · gelo (Moldar a Água)':a.tipo==='armadilha'?' · armadilha de '+a.dono.name+(a.preso?' (prende '+a.preso.name+')':' (Armadilha)'):a.tipo==='poca'?' · poça (molha quem entra)':a.tipo==='chuva'?'':a.tipo==='servo'?(a.dono.team==='a'?' · servo invisível de '+a.dono.name+(objServo(a)?' (segura '+objServo(a).nome+')':''):''):' · mão mágica'}).join('')+(naChuva(x,z)?' · chuva (Criar Água)':'')}
/* chamas não mágicas que Controlar Chamas alcança numa casa: o fogo no mapa, luzes no chão e luzes na mão */
var CHAMA_COMUM={tocha:1,vela:1,lanterna:1};
/* apaga uma chama achada por chamasEm (Controlar Chamas e Pirotecnia) */
function apagaChama(u,c,x,z){if(c.tipo==='fogo'){var oo=obj(x,z);apaga(c.k);log('<b>'+u.name+'</b> apaga o fogo '+oo.de+' '+oo.n+'.')}
 else if(c.tipo==='chao'){LUZ_CHAO.splice(LUZ_CHAO.indexOf(c.c),1);log('<b>'+u.name+'</b> apaga '+c.rot+'.')}
 else{var o=c.o;apagaLuzDe(o,c.l);flutua(o,'apagou','#c9c6e8');log('<b>'+u.name+'</b> apaga '+c.rot+'.');painel(o)}}
function chamasEm(u,x,z){var L=[],k=chave(x,z);
 if(FOGO[k]){var oo=obj(x,z);L.push({rot:'o fogo '+oo.de+' '+oo.n,tipo:'fogo',k:k})}
 LUZ_CHAO.forEach(function(c){if(c.x===x&&c.z===z&&CHAMA_COMUM[c.tipo])L.push({rot:'a '+FONTE[c.tipo].nome+' no chão',tipo:'chao',c:c})});
 U.forEach(function(o){if(o.morto||o.x!==x||o.z!==z||dentro(o)||(u&&o!==u&&ocultoDe(o,u.team)))return;(o.luzes||[]).forEach(function(l){if(CHAMA_COMUM[l.tipo])L.push({rot:'a '+FONTE[l.tipo].nome+(o===u?' na sua mão':' de '+o.name),tipo:'mao',o:o,l:l})})});
 return L}
function vizinhosQueimam(x,z){var L=[];if(tempo==='chuva')return L;for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;var a=x+dx,b=z+dz,kk=chave(a,b);
 if(a>=0&&b>=0&&a<V.COLS&&b<V.ROWS&&inflamavel(a,b)&&!FOGO[kk]&&!QUEIMADO[kk])L.push(kk)}return L}
/* objetos leves no chão que a mão consegue levar: armas largadas e luzes acesas */
function objetosEm(x,z){var L=[];SOLTOS.forEach(function(c){if(c.x===x&&c.z===z&&!c.servo)L.push({tipo:'solto',c:c,nome:c.nome})});CHAO.forEach(function(c){if(c.x===x&&c.z===z&&!c.servo)L.push({tipo:'arma',c:c,nome:c.arma.nome.toLowerCase()+' de '+c.dono.name})});
 LUZ_CHAO.forEach(function(c){if(c.x===x&&c.z===z&&!c.servo)L.push({tipo:'luz',c:c,nome:'a '+FONTE[c.tipo].nome+' acesa'})});return L}
function casaLivre(x,z){var t=M[x][z];return !!((t.walk||t.water)&&!t.tree&&!t.barrel)}
function casasLugar(u,mg){var L=[];
 for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){var t=M[x][z];if(distCasa(u,x,z)>mg.alcance)continue;
  if(mg.lugar==='fogueira'&&!(t.walk&&!t.water&&!t.tree&&!t.barrel&&!fogueiraEm(x,z)))continue;
  if(mg.lugar==='mao'&&!casaLivre(x,z))continue;
  if(mg.lugar==='tempestade'&&(!(t.walk||t.water)||R5.dist(u.x,u.z,x,z)*R5.PE_CASA>60))continue;
  if(mg.lugar==='armaesp'&&(t.tree||t.barrel))continue;
  if(mg.lugar==='esfera'&&!(casaBola(x,z)&&!occVisto(x,z,u.team)))continue;
  if(mg.lugar==='espirito'&&!casaMovel(x,z))continue;
  if((mg.lugar==='redemoinho'||mg.lugar==='garra')&&!(casaMovel(x,z)&&!occVisto(x,z,u.team)))continue;
  if(mg.lugar==='fera'&&!((casaMovel(x,z)||t.water)&&!occVisto(x,z,u.team)))continue;
  if(mg.lugar==='servo'&&!casaServo(x,z,null))continue;
  if(mg.lugar==='objeto'&&!(objetosEm(x,z).length&&alvosCatapulta(u,mg,x,z).length))continue;
  if((mg.lugar==='chamas'||mg.lugar==='piro')&&!chamasEm(u,x,z).length)continue;
  if(mg.lugar==='terra'&&!(t.walk&&!t.water&&!t.tree&&!t.barrel&&/^(grass|flowers|cobble|stoneTop|dirtTop)$/.test(t.top)))continue;   /* terra ou pedra: não madeira, telhado nem caixote */
  if(mg.lugar==='ilusao'&&!(t.walk&&!t.water&&!t.tree&&!t.barrel&&!occVisto(x,z,u.team)&&!ilusaoEm(x,z)))continue;
  if(mg.lugar==='imagem'&&!FORMAS_IM.some(function(f){return lugarImagem(u,f,x,z,imagemDe(u))}))continue;
  if(mg.lugar==='agua'&&!(t.water&&(magicoEm('gelo',x,z)||!occVisto(x,z,u.team))))continue;
  if(!(x===u.x&&z===u.z)&&!veCasa(u,x,z))continue;L.push(chave(x,z))}
 return L}
var LUGAR_MSG={tempestade:'Escolha onde cai o primeiro raio, sob a nuvem (ela surge em cima de você e cobre 18 m em volta).',luzDia:'Escolha o ponto da luz (até 18 m), ou a sua própria casa para pôr a luz num objeto que você segura.',fera:'Escolha uma casa livre para a fera (até 27 m); na água, só a do ar ou a da água.',piro:'Escolha a chama (até 18 m): o fogo no mapa, uma tocha ou vela no chão ou na mão de alguém. Ela se apaga e vira fogos ou fumaça.',garra:'Escolha uma casa livre no chão para a mão de terra (até 9 m). Ela agarra uma criatura a 1,5 m.',espirito:'Escolha a casa do espírito curativo (até 18 m, numa casa que você vê).',redemoinho:'Escolha uma casa livre para o redemoinho (até 18 m).',armaesp:'Escolha onde a arma espectral aparece (até 18 m).',esfera:'Escolha uma casa livre para a esfera (até 18 m).',objeto:'Escolha o objeto solto no chão (até 18 m): uma pedra, uma arma largada, uma tocha. Depois, para onde ele voa.',fogueira:'Escolha a casa da fogueira (até 18 m).',globos:'Escolha onde os globos aparecem (até 36 m).',chamas:'Escolha a chama (até 18 m): o fogo no mapa, uma tocha ou vela no chão ou na mão de alguém.',mao:'Escolha onde a mão aparece (até 9 m).',servo:'Escolha onde o servo aparece (até 18 m).',ilusao:'Escolha onde aparece a imagem (até 9 m): caixote, barril ou uma pessoa.',imagem:'Escolha onde aparece a imagem (até 18 m): pilha de caixotes, carroça ou uma criatura (até um cubo de 4,5 m).',terra:'Escolha a terra ou a pedra (até 9 m): vira terreno difícil, ou volta ao normal.',agua:'Escolha a água (até 9 m): congela (sem ninguém dentro), ou derrete o seu gelo.'};
function prevLugar(u,mg,x,z){var cj=cjDe(u,mg.id);
 if(mg.lugar==='fogueira'){var o=occ(x,z),i=inflamavel(x,z)&&!FOGO[chave(x,z)]?' · '+obj(x,z).o+' '+obj(x,z).n+' pega fogo':'';return 'fogueira · Destreza CD '+cj.cd+' ou '+mg.dano+' de fogo'+(o&&!ocultoDe(o,u.team)?' ('+o.name+' está aí)':'')+i}
 if(mg.lugar==='piro')return 'apaga '+chamasEm(u,x,z)[0].rot+' · fogos (cegar, Constituição CD '+cj.cd+') ou fumaça';
 if(mg.lugar==='chamas')return chamasEm(u,x,z).map(function(c){return c.rot}).join(', ');
 if(mg.lugar==='globos')return 'penumbra de 3 m em volta';
 if(mg.lugar==='luzDia')return x===u.x&&z===u.z?'num objeto que '+u.name+' segura: a luz anda junto':'luz plena de 18 m em volta deste ponto, mais 18 m de penumbra';
 if(mg.lugar==='tempestade'){var nt=pertoDoPonto(u,x,z);return (nt.length?'o raio alcança '+nomes(nt):'o raio cai aqui')+' · Destreza CD '+cj.cd+' contra '+mg.dano}
 if(mg.lugar==='armaesp'){var nj=juntoDe(u,{x:x,z:z});return 'a arma aparece aqui'+(nj.length?' e ataca '+nomes(nj):' (ninguém a 1,5 m)')}
 if(mg.lugar==='espirito')return 'o espírito aparece aqui: quem entrar ou começar o turno nesta casa recupera '+mg.dadoCura;
 if(mg.lugar==='fera')return 'a fera aparece aqui e age logo depois de '+u.name+(M[x][z].water?' (ar ou água, escolha a seguir)':' (terra, ar ou água, escolha a seguir)');
 if(mg.lugar==='garra'){var ng=U.filter(function(o){return o!==u&&!o.morto&&o.hp>0&&!ocultoDe(o,u.team)&&R5.dist(o.x,o.z,x,z)<=1});return 'garra de terra: '+(ng.length?'pode agarrar '+nomes(ng)+' · Força CD '+cj.cd+' ou '+mg.dano:'ninguém a 1,5 m (agarrar depois pede outra ação)')}
 if(mg.lugar==='redemoinho')return 'redemoinho: quem terminar o turno a 1,5 m faz Força CD '+cj.cd+' contra '+mg.dano;
 if(mg.lugar==='esfera')return 'esfera de fogo: quem terminar o turno a 1,5 m faz Destreza CD '+cj.cd+' contra '+mg.dano;
 if(mg.lugar==='servo')return 'o servo aparece aqui (1 hora): com a sua ação bônus, anda 4,5 m e pega ou larga um objeto'+(servoDe(u)?' (o servo de agora some)':'');
 if(mg.lugar==='ilusao')return 'imagem de um caixote, barril ou pessoa (1 minuto): tapa a visão dos inimigos';
 if(mg.lugar==='imagem')return 'imagem de até 4,5 m ('+FORMAS_IM.filter(function(f){return lugarImagem(u,f,x,z,imagemDe(u))}).map(function(f){return FORMA_IM[f].rot.toLowerCase()}).join(', ')+'): tapa a visão dos inimigos; com a ação, você a move';
 if(mg.lugar==='objeto'){var ob=objetosEm(x,z);return 'arremessa '+ob[0].nome+(ob.length>1?' (ou outro objeto da casa)':'')+' · Destreza CD '+cj.cd+' ou '+mg.dano+' contundente'}
 if(mg.lugar==='terra')return magicoEm('terra',x,z)?'volta ao normal':'vira terreno difícil'+(nMolde(u,'terra')>=2?' (o mais antigo acaba)':'');
 if(mg.lugar==='agua')return magicoEm('gelo',x,z)?'derrete':'congela: chão de gelo, terreno difícil'+(nMolde(u,'gelo')>=2?' (o mais antigo derrete)':'');return 'a mão aparece aqui'}
/* painel #reage com botões (escolha no meio de uma jogada); nos testes, window.__opcaoR escolhe */
function escolheOpcaoR(titulo,msg,ops){if(reaTeste){var q=window.__opcaoR&&window.__opcaoR.length?window.__opcaoR.shift():null,o=ops.filter(function(p){return p.v===q})[0];return Promise.resolve((o||ops[0]).v)}
 return new Promise(function(res){reageEl.innerHTML='<div class="tx"><div class="tt">'+titulo+'</div><div class="ms">'+msg+'</div></div><div class="bt">'+ops.map(function(p,i){return '<button class="ci'+(i?'':' ok')+'" data-i="'+i+'">'+ic(p.ic||'ponto')+p.rot+'</button>'}).join('')+'</div>';
  [].forEach.call(reageEl.querySelectorAll('[data-i]'),function(b){b.onclick=function(){reageEl.hidden=true;reageEl.innerHTML='';reageFim=null;arranjo();res(ops[+b.dataset.i].v)}});
  reageFim=function(){reageEl.hidden=true;reageEl.innerHTML='';reageFim=null;arranjo();res(ops[0].v)};reageEl.classList.toggle('muitos',ops.length>3||msg.length>90);reageEl.hidden=false;arranjo()})}
function escolheCasaR(casas,titulo,msg,prev){if(reaTeste){var q=window.__casaR&&window.__casaR.length?window.__casaR.shift():null;return Promise.resolve(q&&casas.indexOf(q)>=0?q:casas[0])}
 return new Promise(function(res){var p=null;limpaMarcas();casas.forEach(function(k){var q=k.split(',');marca(+q[0],+q[1],'casa')});
 function fim(v){pontoR=null;reageFim=null;limpaMarcas();reageEl.hidden=true;reageEl.innerHTML='';arranjo();res(v)}
 function desenha(){reageEl.innerHTML='<div class="tx"><div class="tt">'+titulo+'</div><div class="ms">'+msg+'</div><div class="pv">'+(p?(prev?cap(prev(+p.split(',')[0],+p.split(',')[1]))+'; confirme.':'Casa escolhida; confirme.'):'Toque numa casa marcada.')+'</div></div><div class="bt"><button class="ci ok" data-r="sim"'+(p?'':' disabled')+'>'+ic('ok')+'Confirmar</button></div>';
  reageEl.querySelector('[data-r=sim]').onclick=function(){if(p)fim(p)};reageEl.hidden=false;arranjo()}
 pontoR={toca:function(k){var t=k.t||(k.u?[k.u.x,k.u.z]:null);if(t&&casas.indexOf(chave(t[0],t[1]))>=0){p=chave(t[0],t[1]);desenha()}}};reageFim=function(x){if(x!==false&&p)fim(p)};desenha()})}
/* Ilusão Menor: quem conjura e o lado dele sabem; os outros, só investigando (ação) ou passando pela imagem */
var ILU_N=0,ALT_IL={caixote:1.4,barril:1.05,humano:1.9}   /* na escala dos bonecos (um humano tem perto de 1,9) */,NOME_IL={caixote:{n:'caixote',de:'do caixote',o:'o',um:'um'},barril:{n:'barril',de:'do barril',o:'o',um:'um'},humano:{n:'pessoa',de:'da pessoa',o:'a',um:'uma'},
 caixotes:{n:'pilha de caixotes',de:'da pilha de caixotes',o:'a',um:'uma'},carroca:{n:'carroça',de:'da carroça',o:'a',um:'uma'},
 media:{n:'criatura média',de:'da criatura média',o:'a',um:'uma'},grande:{n:'criatura grande',de:'da criatura grande',o:'a',um:'uma'},enorme:{n:'criatura enorme',de:'da criatura enorme',o:'a',um:'uma'}};
function magicoEm2(u,tipo){return MAGICO.filter(function(a){return a.tipo===tipo&&a.dono===u})[0]||null}
function sabeIlusao(a,v){return v.team===a.dono.team||a.sabem.has(v)}
function sabeEquipe(a,time){if(a.dono.team===time)return true;var r=false;a.sabem.forEach(function(o){if(o.team===time)r=true});return r}
function ilusoesQueTapam(v){if(!v||!MAGICO||!MAGICO.length)return null;var L=MAGICO.filter(function(a){return a.tipo==='ilusao'&&!sabeIlusao(a,v)});return L.length?L:null}
function criaIlusao(a){if(a.grande)return criaImagem(a);var x=a.x,z=a.z,y=H(x,z)*LV,o;a.nivel={value:1};
 if(a.forma==='caixote'){var ms=[V.TX.crate,V.TX.crate,V.TX.crateTop,V.TX.crate,V.TX.crate,V.TX.crate].map(function(t){var m=new T.MeshBasicMaterial({map:t,alphaTest:.5});pontilha(m,a.nivel);poeLuzMat(m,false);return m});
  o=new T.Mesh(new T.BoxGeometry(.92,a.alt,.92),ms);o.position.set(V.WX(x)+.5,y+a.alt/2,V.WZ(z)+.5)}
 else{var tx2;if(a.forma==='barril'){var b=null;for(var i=0;i<V.COLS&&!b;i++)for(var j=0;j<V.ROWS&&!b;j++)if(M[i][j].barrel)b=propEm(i,j);tx2=b&&b.material.map}
  else{var Vt=MINI5.vulto('guerreiro');a.vq=Vt.q.map(tex);a.vdur=Vt.dur;tx2=a.vq[0]}   /* pessoa: o vulto branco, parado (idle) */
  var mt=new T.SpriteMaterial({map:tx2,alphaTest:.5});pontilha(mt,a.nivel);poeLuzMat(mt,true);mt.customProgramCacheKey=function(){return 'luzsp-ilusao'};o=new T.Sprite(mt);
  if(a.forma==='barril'){o.center.set(.5,.04);o.scale.set(20/PPU,24/PPU,1)}else{o.center.set(.5,PES);o.scale.set(SW,SH,1)}o.renderOrder=2;o.position.set(V.WX(x)+.5,y,V.WZ(z)+.5)}
 scene.add(o);a.obj=o}

/* Imagem Silenciosa (decisão do Gabriel, 15/12/2026): como a Ilusão Menor, só que maior (até um cubo de 4,5 m) e móvel.
   Formas: pilha de caixotes (3x3 casas), carroça (2x3, atravessada entre quem conjura e o ponto) e criatura (média 1x1, grande 2x2, enorme 3x3, o vulto branco da Ilusão Menor).
   A ilusão grande tem a.grande, a.cel (as casas) e a.alts (altura de cada casa, na escala dos bonecos); a.x, a.z é a casa escolhida. */
var FORMAS_IM=['caixotes','carroca','media','grande','enorme'];
var FORMA_IM={caixotes:{rot:'Pilha de caixotes',w:3,l:3,ic:'ponto'},carroca:{rot:'Carroça',w:2,l:3,ic:'ponto'},media:{rot:'Criatura média',w:1,l:1,k:1,ic:'olho'},grande:{rot:'Criatura grande',w:2,l:2,k:2,ic:'olho'},enorme:{rot:'Criatura enorme',w:3,l:3,k:3,ic:'olho'}};
var CX_IM=1.4   /* um caixote, como o da Ilusão Menor */;
function celIl(a){return a.cel||[[a.x,a.z]]}
function ilusaoEm(x,z){if(!MAGICO||!MAGICO.length)return null;for(var i=0;i<MAGICO.length;i++){var a=MAGICO[i];if(a.tipo!=='ilusao')continue;var c=celIl(a);for(var j=0;j<c.length;j++)if(c[j][0]===x&&c[j][1]===z)return a}return null}
function imagemDe(u){return MAGICO.filter(function(a){return a.tipo==='ilusao'&&a.grande&&a.dono===u})[0]||null}
function casaImagem(u,x,z,ja){if(x<0||z<0||x>=V.COLS||z>=V.ROWS)return false;var t=M[x][z];if(!t.walk||t.water||t.tree||t.barrel||occVisto(x,z,u.team))return false;var il=ilusaoEm(x,z);return !il||il===ja}
function altsImagem(f,cel,ori){var F=FORMA_IM[f];if(f==='caixotes')return cel.map(function(c,i){var lx=i%3,lz=(i/3)|0;return (lx===1||lz===1)?2*CX_IM:CX_IM});   /* cantos com um caixote, o resto com dois */
 if(f==='carroca')return cel.map(function(){return 1.3});return cel.map(function(){return Math.min(1.9*F.k,4.7)})}   /* 4,5 m na escala dos bonecos */
/* onde a forma cabe com a casa (x, z) dentro: primeiro centrada; senão, a primeira posição livre que ainda tem a casa. ja: a própria imagem (ao mover) */
function lugarImagem(u,f,x,z,ja){var F=FORMA_IM[f],ori=0;
 if(f==='carroca'){var dx=Math.abs(x-u.x),dz=Math.abs(z-u.z);ori=dx>=dz?1:0}   /* 1: comprida no sentido z (atravessada para quem olha de lado) */
 var W=ori?F.w:F.l,Lz=ori?F.l:F.w;if(f!=='carroca'){W=F.w;Lz=F.l}
 var ofs=[];for(var ox=0;ox<W;ox++)for(var oz=0;oz<Lz;oz++)ofs.push([ox,oz]);var cx0=(W-1)>>1,cz0=(Lz-1)>>1;
 ofs.sort(function(p,q){return (Math.abs(p[0]-cx0)+Math.abs(p[1]-cz0))-(Math.abs(q[0]-cx0)+Math.abs(q[1]-cz0))});
 for(var i=0;i<ofs.length;i++){var x0=x-ofs[i][0],z0=z-ofs[i][1],cel=[],ok=true;
  for(var b=0;b<Lz&&ok;b++)for(var a2=0;a2<W&&ok;a2++){if(!casaImagem(u,x0+a2,z0+b,ja))ok=false;else cel.push([x0+a2,z0+b])}
  if(ok)return {x:x,z:z,cel:cel,alts:altsImagem(f,cel.map(function(c){return c}),ori),ori:ori,W:W,L:Lz}}
 return null}
/* desenho: caixotes e carroça em 3D com as texturas do mapa; a criatura é o vulto branco da Ilusão Menor no tamanho escolhido (escala inteira, pixels nítidos) */
var TX_RODA=null;
function texRoda(){if(TX_RODA)return TX_RODA;var c=document.createElement('canvas');c.width=c.height=16;var g=c.getContext('2d');
 for(var y=0;y<16;y++)for(var x=0;x<16;x++){var dx=x-7.5,dy=y-7.5,r=Math.sqrt(dx*dx+dy*dy),cor=null;
  if(r<=7.6&&r>6)cor=(x+y)%5===0?'#3e2814':'#5a3a1e';else if(r<=1.8)cor='#3a2614';else if(r<=6&&(Math.abs(dx)<.9||Math.abs(dy)<.9||Math.abs(dx-dy)<1.1||Math.abs(dx+dy)<1.1))cor='#8a5a2c';
  if(cor){g.fillStyle=cor;g.fillRect(x,y,1,1)}}
 var t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.encoding=T.sRGBEncoding;return TX_RODA=t}
function criaImagem(a){a.nivel={value:1};var gr=new T.Group(),y0=Math.min.apply(null,a.cel.map(function(c){return H(c[0],c[1])}))*LV;
 var mx=0,mz=0;a.cel.forEach(function(c){mx+=c[0]+.5;mz+=c[1]+.5});mx/=a.cel.length;mz/=a.cel.length;
 function mat(t){var m=new T.MeshBasicMaterial({map:t,alphaTest:.5});pontilha(m,a.nivel);poeLuzMat(m,false);return m}
 if(a.forma==='caixotes'){var ms=[V.TX.crate,V.TX.crate,V.TX.crateTop,V.TX.crate,V.TX.crate,V.TX.crate].map(mat),gb=new T.BoxGeometry(.92,CX_IM,.92);
  a.cel.forEach(function(c,i){var n=Math.round(a.alts[i]/CX_IM),yc=H(c[0],c[1])*LV;for(var k=0;k<n;k++){var b=new T.Mesh(gb,ms);b.position.set(V.WX(c[0])+.5,yc+CX_IM*(k+.5),V.WZ(c[1])+.5);gr.add(b)}})}
 else if(a.forma==='carroca'){var mw=mat(V.TX.wood),W=a.ori?2:3,Lz=a.ori?3:2,cx=V.WX(0)+mx,cz=V.WZ(0)+mz;
  function caixa(w,h,l,x,y,z){var b=new T.Mesh(new T.BoxGeometry(w,h,l),mw);b.position.set(cx+x,y0+y,cz+z);gr.add(b)}
  var bw=W-.5,bl=Lz-.5;caixa(bw,.18,bl,0,.62,0);   /* o fundo */
  caixa(bw,.42,.1,0,.92,bl/2-.05);caixa(bw,.42,.1,0,.92,-bl/2+.05);caixa(.1,.42,bl,bw/2-.05,.92,0);caixa(.1,.42,bl,-bw/2+.05,.92,0);   /* as laterais */
  var mr=mat(texRoda()),mrl=new T.MeshBasicMaterial({color:0x3e2814});pontilha(mrl,a.nivel);poeLuzMat(mrl,false);var gR=new T.CylinderGeometry(.42,.42,.12,12),eixoX=!a.ori;   /* as rodas ficam nos lados compridos */
  [-1,1].forEach(function(sl){[-1,1].forEach(function(sf){var r=new T.Mesh(gR,[mrl,mr,mr]);if(eixoX){r.rotation.x=Math.PI/2;r.position.set(cx+sf*(bw/2-.45),y0+.42,cz+sl*(bl/2+.02))}else{r.rotation.z=Math.PI/2;r.position.set(cx+sl*(bw/2+.02),y0+.42,cz+sf*(bl/2-.45))}gr.add(r)})});
}
 else{var Vt=MINI5.vulto('guerreiro');a.vq=Vt.q.map(tex);a.vdur=Vt.dur;var k=FORMA_IM[a.forma].k;
  var mt=new T.SpriteMaterial({map:a.vq[0],alphaTest:.5});pontilha(mt,a.nivel);poeLuzMat(mt,true);mt.customProgramCacheKey=function(){return 'luzsp-ilusao'};
  var o=new T.Sprite(mt);o.center.set(.5,PES);o.scale.set(SW*k,SH*k,1);o.renderOrder=2;o.position.set(V.WX(0)+mx,y0,V.WZ(0)+mz);scene.add(o);a.obj=o;return}
 scene.add(gr);a.obj=gr}
/* Levitação: sobe ou desce quem levita, até 6 m por turno de quem conjurou. O próprio alvo gasta movimento (1,5 m por vez); a outra pessoa usa a ação.
   O alvo tem que continuar no alcance da magia (18 m): passosLevita diz quantos níveis ainda dá para subir e para descer */
function passosLevita(u,t){var e=t.ef.levita,ja=e.mexeu&&e.mexeu.turno===u.turnoNum?e.mexeu.n:0,passo=Math.min(t===u?2:ALT_LEVITA,ALT_LEVITA-ja),alc=MG.levitacao.alcance,r={sobe:0,desce:0,ja:ja},n;
 var cabe=function(d){return t===u||R5.distPes3(u,t,altura(u),altura(t)+d)<=alc};
 for(n=1;n<=passo;n++){if(e.alt+n<=ALT_MAX_LEVITA&&cabe(n))r.sobe=n;if(e.alt-n>=0&&cabe(-n))r.desce=n}return r}
function itemLevitacao(u,L,acaoOk,op){var t=u.conc.alvos[0],e=t.ef.levita,eu=t===u,p=passosLevita(u,t),da=p.sobe||p.desce,ok=!!da&&(eu?(u.mov>=1&&podeAgir(u)):acaoOk),onde=' ('+t.name+' está a '+R5.m(e.alt*R5.PE_NIVEL)+' do chão).';
 L.push(item('Mudar a altitude',eu?'1,5 m por casa':'até 6 m',ok,function(){acao(function(){return mudaAltitude(u,t)})},p.ja>=ALT_LEVITA?'A altitude já mudou 6 m neste turno.':!da?t.name+' está fora do alcance da magia (18 m).':eu?(u.mov<1?'Sem movimento.':'Sobe ou desce 1,5 m gastando 1,5 m de movimento, até 6 m por turno'+onde):(acaoOk?'Usa a ação: '+t.name+' sobe ou desce até 6 m'+onde:'A ação já foi usada.'),{sec:op.sec,secX:op.secX,custo:eu?'l':'a',magia:op.magia,ic:'recua'}))}
async function mudaAltitude(u,t){var e=t.ef.levita;if(!e)return;var eu=t===u,p=passosLevita(u,t),ops=[];
 if(p.sobe)ops.push({v:'sobe',rot:'Subir '+R5.m(p.sobe*R5.PE_NIVEL),ic:'recua'});
 if(p.desce)ops.push({v:'desce',rot:'Descer '+R5.m(p.desce*R5.PE_NIVEL),ic:'recua'});
 if(!ops.length)return;var k=await escolheOpcaoR('Levitação','Subir ou descer '+t.name+'?',ops),d=k==='sobe'?p.sobe:-p.desce;
 if(eu)u.mov=Math.max(0,u.mov-1);else usaTempo(u,MG.levitacao);
 e.mexeu={turno:u.turnoNum,n:p.ja+Math.abs(d)};e.alt+=d;fx('reforco',pes(t),{tinta:TINTA.levita});flutua(t,(d>0?'sobe ':'desce ')+R5.m(Math.abs(d)*R5.PE_NIVEL),'#bfe4ff');checaVisao();
 log('<b>'+u.name+'</b> '+(eu?(d>0?'sobe':'desce'):(d>0?'faz '+t.name+' subir':'faz '+t.name+' descer'))+' '+R5.m(Math.abs(d)*R5.PE_NIVEL)+': agora '+(e.alt?'a '+R5.m(e.alt*R5.PE_NIVEL)+' do chão.':'no chão.'));painel(t)}
function itemMoverImagem(u,L,acaoOk,opt){var a=imagemDe(u),cs=[],alI=MG[u.conc.magia].alcance;
 for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){if(distCasa(u,x,z)>alI||(x===a.x&&z===a.z))continue;if(!(x===u.x&&z===u.z)&&!veCasa(u,x,z))continue;if(lugarImagem(u,a.forma,x,z,a))cs.push(chave(x,z))}
 L.push(item('Mover a imagem',NOME_IL[a.forma].n+' · até '+R5.m(alI),acaoOk&&cs.length>0,function(){entraModo({tipo:'casa',nome:'Mover a imagem',casas:cs,msg:'Para onde vai '+NOME_IL[a.forma].o+' '+NOME_IL[a.forma].n+'? (até '+R5.m(alI)+' de você)',
   prevCasa:function(){return NOME_IL[a.forma].o+' '+NOME_IL[a.forma].n+' vai para lá'},faz:function(x,z){gastaAcao(u);acao(function(){return moveImagem(u,a,x,z)})}})},
  !acaoOk?'A ação já foi usada neste turno.':cs.length?'Ação: a imagem vai para outro lugar a até '+R5.m(alI)+' de você, andando de um jeito natural.':'Não há lugar livre para a imagem a até '+R5.m(alI)+'.',opt))}
async function moveImagem(u,a,x,z){var p=lugarImagem(u,a.forma,x,z,a);if(!p)return;await gesto(u);
 if(a.obj)scene.remove(a.obj);a.x=p.x;a.z=p.z;a.cel=p.cel;a.alts=p.alts;a.ori=p.ori;a.alt=Math.max.apply(null,p.alts);criaIlusao(a);visV++;checaVisao();
 log('<b>'+u.name+'</b> move a imagem '+NOME_IL[a.forma].de+' ('+(a.magia||'Imagem Silenciosa')+').')}

/* Servo Invisível (decisão do Gabriel, 15/12/2026): uma força invisível do lado de quem conjurou (CA 10, 1 PV, não ataca), sem turno próprio.
   Com a ação bônus de quem conjurou, anda até 4,5 m e pega ou larga um objeto leve (pedra, arma largada, tocha ou vela no chão).
   Fica em MAGICO (tipo 'servo'), como a mão das Mãos Mágicas: ninguém o mira, porque os inimigos não o veem; dano em área na casa dele o desfaz.
   O que ele segura continua na lista de sempre (SOLTOS, CHAO, LUZ_CHAO), com c.servo = o id dele, e anda junto, um pouco acima do chão. */
var SERVO_N=0;
function servoDe(u){return MAGICO.filter(function(a){return a.tipo==='servo'&&a.dono===u})[0]||null}
function casaServo(x,z,a){if(!casaLivre(x,z)||M[x][z].water||FOGO[chave(x,z)]||fogueiraEm(x,z))return false;var o=occ(x,z);if(o&&!o.morto)return false;
 return !MAGICO.some(function(b){return b.tipo==='servo'&&b!==a&&b.x===x&&b.z===z})}
function objServo(a){var L=[];SOLTOS.forEach(function(c){if(c.servo===a.id)L.push({tipo:'solto',c:c,nome:c.nome})});CHAO.forEach(function(c){if(c.servo===a.id)L.push({tipo:'arma',c:c,nome:c.arma.nome.toLowerCase()+' de '+c.dono.name})});
 LUZ_CHAO.forEach(function(c){if(c.servo===a.id)L.push({tipo:'luz',c:c,nome:'a '+FONTE[c.tipo].nome+' acesa'})});return L[0]||null}
function criaServo(a){if(a.dono.team!=='a')return;var Vt=MINI5.vulto('guerreiro');a.vq=Vt.q.map(tex);a.vdur=Vt.dur;a.nivel={value:.5};
 var mt=new T.SpriteMaterial({map:a.vq[0],alphaTest:.5,color:0x9fc4ff});pontilha(mt,a.nivel);poeLuzMat(mt,true);mt.customProgramCacheKey=function(){return 'luzsp-ilusao'};
 var o=new T.Sprite(mt);o.center.set(.5,PES);o.scale.set(SW,SH,1);o.renderOrder=2;scene.add(o);a.obj=o;posServo(a)}
function posServo(a){if(a.obj)a.obj.position.set(V.WX(a.x)+.5,H(a.x,a.z)*LV,V.WZ(a.z)+.5);var ob=objServo(a);if(ob){ob.c.x=a.x;ob.c.z=a.z}}
function tiraServo(a,msg){var ob=objServo(a);if(ob)delete ob.c.servo;tiraUm(a);if(msg)log(msg+(ob?' '+ob.nome.charAt(0).toUpperCase()+ob.nome.slice(1)+' cai no chão.':''));checaVisao()}
function servoAtingido(cel){MAGICO.filter(function(a){return a.tipo==='servo'&&cel.some(function(q){return q[0]===a.x&&q[1]===a.z})}).forEach(function(a){
 if(a.dono.team==='a')fx('arcano_hit',noChao(a.x,a.z),{tinta:'#9fc4ff'});tiraServo(a,'O servo invisível de '+a.dono.name+' é atingido e se desfaz.')})}
function casasServo(u,a){var L=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){if(R5.dist(a.x,a.z,x,z)*R5.PE_CASA>15||R5.dist(u.x,u.z,x,z)*R5.PE_CASA>60)continue;
 if(Math.abs(H(x,z)-H(a.x,a.z))*R5.PE_NIVEL>5)continue;if((x===a.x&&z===a.z)||casaServo(x,z,a))L.push(chave(x,z))}return L}
function itemServo(u,L,opt){var a=servoDe(u),ob=objServo(a),cs=casasServo(u,a);
 L.push(item('Mandar o servo',ob?'segura '+ob.nome:'até 4,5 m',u.bonus&&cs.length>0,function(){entraModo({tipo:'casa',nome:'Servo Invisível',casas:cs,
   msg:'Toque na casa para onde o servo vai (até 4,5 m; a casa dele mesmo para '+(ob?'largar ':'pegar ')+'sem andar).',
   prevCasa:function(x,z){var o2=objetosEm(x,z);return (x===a.x&&z===a.z?'fica':'anda até lá')+(ob?' · pode largar '+ob.nome:o2.length?' · pode pegar '+o2[0].nome:'')},
   faz:function(x,z){u.bonus=false;acao(function(){return mandaServo(u,a,x,z)})}})},
  !u.bonus?'A ação bônus já foi usada neste turno.':'Ação bônus: o servo anda até 4,5 m e pega ou larga um objeto leve (pedra, arma largada, tocha).',opt))}
async function mandaServo(u,a,x,z){var anda=!(x===a.x&&z===a.z);a.x=x;a.z=z;posServo(a);var ob=objServo(a),ops=[];
 if(ob)ops=[{v:'larga',rot:'Largar '+ob.nome,ic:'ponto'},{v:'fica',rot:'Continuar segurando',ic:'ok'}];
 else ops=objetosEm(x,z).slice(0,3).map(function(o,i){return {v:'p'+i,rot:'Pegar '+o.nome,ic:'punho'}}).concat(ops.length||!objetosEm(x,z).length?[]:[{v:'nada',rot:'Não pegar nada',ic:'ok'}]);
 var esc=ops.length?await escolheOpcaoR('Servo Invisível',ob?'O servo segura '+ob.nome+'.':'O servo chegou. Pegar algo?',ops):'nada';
 if(esc==='larga'){delete ob.c.servo;posServo(a);fx('arcano_hit',noChao(x,z),{tinta:'#9fc4ff'});log('O servo invisível de '+u.name+(anda?' leva '+ob.nome+' e a':' ')+(anda?'larga':'larga '+ob.nome)+' ali.')}
 else if(esc&&esc.charAt(0)==='p'){var o3=objetosEm(x,z)[+esc.slice(1)];o3.c.servo=a.id;posServo(a);log('O servo invisível de '+u.name+(anda?' anda e':'')+' pega '+o3.nome+(o3.tipo==='luz'?'':'')+': o objeto parece flutuar no ar.')}
 else log('O servo invisível de '+u.name+(anda?' se move':' fica onde está')+(ob?', segurando '+ob.nome:'')+'.');
 checaVisao()}
/* Investigar (ação): Inteligência (Investigação) contra a CD de quem conjurou */
function ilusoesVistas(u){return MAGICO.filter(function(a){return a.tipo==='ilusao'&&!sabeIlusao(a,u)&&celIl(a).some(function(c){return R5.dist(u.x,u.z,c[0],c[1])*R5.PE_CASA<=60&&visaoP(u.x,u.z,altura(u),c[0],c[1],.5,false)>0})})}
function perInv(u){var b=perDe(u,'investigacao');return isFinite(b)?b:R5.mod((u.fi.atr||{}).int||10)}
async function investiga(u,a){var r=rolaTeste(u,'int'),b=perInv(u),tot=r.v+b,ok=tot>=a.cd;
 await mostra({titulo:u.name+' examina '+NOME_IL[a.forma].o+' '+NOME_IL[a.forma].n,linhas:[{rot:'Investigação',chips:chipsD20(r),resto:R5.sinal(b)+' = '+tot+' contra CD '+a.cd,fim:ok?'é ilusão':'parece real',cls:ok?'ok':'no'}]});
 if(ok){a.sabem.add(u);visV++;flutua(u,'ilusão!','#c9b8ff');log('<b>'+u.name+'</b> (Investigação '+txtTeste(u,r,'investigacao',b)+') percebe que '+NOME_IL[a.forma].o+' '+NOME_IL[a.forma].n+' é uma ilusão: passa a enxergar através.');checaVisao()}
 else log('<b>'+u.name+'</b> examina '+NOME_IL[a.forma].o+' '+NOME_IL[a.forma].n+' e não nota nada de estranho (Investigação '+txtTeste(u,r,'investigacao',b)+' contra CD '+a.cd+').')}
function itemInvestigar(u,L,acaoOk,semA){var iv=ilusoesVistas(u);if(!iv.length)return;
 L.push(item('Investigar','Investigação '+R5.sinal(perInv(u)),acaoOk,function(){
  if(iv.length===1){gastaAcao(u);acao(function(){return investiga(u,iv[0])});return}
  entraModo({tipo:'casa',nome:'Investigar',casas:[].concat.apply([],iv.map(function(a){return celIl(a).map(function(c){return chave(c[0],c[1])})})),msg:'O que examinar?',prevCasa:function(){return 'Inteligência (Investigação) contra a CD da magia'},faz:function(x,z){var a=ilusaoEm(x,z);gastaAcao(u);acao(function(){return investiga(u,a)})}})},
  acaoOk?'Examina algo que pode ser uma ilusão: Inteligência (Investigação) contra a CD de quem conjurou.':semA,{sec:'Investigar',custo:'a',ic:'olho'}))}
/* Moldar a Terra e Moldar a Água: até dois efeitos de cada por vez; o terceiro acaba com o mais antigo */
function nMolde(u,tipo){return MAGICO.filter(function(a){return a.tipo===tipo&&a.dono===u}).length}
function limitaMolde(u,tipo,msg){var L=MAGICO.filter(function(a){return a.tipo===tipo&&a.dono===u&&!a.tremor});if(L.length>=2){tiraUm(L[0]);log(msg)}}
/* poças (Criar Água, pedido do Gabriel): cada casa desenha a sua parte de uma poça maior. O lado que tem poça vizinha vai até a borda
   (as poças se juntam); os outros lados fecham com borda irregular. Pontinhos secos e reflexos variam de casa para casa; na chuva,
   os reflexos trocam de lugar (dois quadros) */
var TX_POCA={};
function pocaEm(x,z){return !!magicoEm('poca',x,z)}
function hPoca(i,j,k){var v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)}
/* ruído suave no mundo (pixels de 16 por casa): sem emenda entre as casas. esc = tamanho do grão, k = semente */
function ruidoPoca(wx,wy,esc,k){esc=esc||7;k=k==null?5:k;var gx=wx/esc,gy=wy/esc,x0=Math.floor(gx),y0=Math.floor(gy),fx2=gx-x0,fy=gy-y0,sm=function(t){return t*t*(3-2*t)};
 var a=hPoca(x0,y0,k),b=hPoca(x0+1,y0,k),c=hPoca(x0,y0+1,k),d=hPoca(x0+1,y0+1,k),u=sm(fx2),v=sm(fy);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
/* o pixel (wx, wy) do mundo é água? a casa precisa ter poça; a forma fecha nos lados sem poça vizinha (com a borda irregular pelo ruído);
   buracos secos grandes pelo ruído; e sai o que ficaria fino demais (fiapo de 1 pixel) */
function aguaPx0(wx,wy){var cx=Math.floor(wx/16),cz=Math.floor(wy/16);if(!pocaEm(cx,cz))return false;var px=wx-cx*16,py=wy-cz*16;
 var L=pocaEm(cx-1,cz)?-6:1,Rr=pocaEm(cx+1,cz)?22:15,T0=pocaEm(cx,cz-1)?-6:1,B=pocaEm(cx,cz+1)?22:15,r=5,qx=px+.5,qy=py+.5,dx=Math.max(L+r-qx,0,qx-(Rr-r)),dy=Math.max(T0+r-qy,0,qy-(B-r));
 if(Math.sqrt(dx*dx+dy*dy)>=r+(ruidoPoca(wx,wy,7,9)-.5)*5)return false;return ruidoPoca(wx,wy,11,5)>.3}
function aguaPx(wx,wy){if(!aguaPx0(wx,wy))return false;var e=aguaPx0(wx-1,wy),d=aguaPx0(wx+1,wy),c=aguaPx0(wx,wy-1),b=aguaPx0(wx,wy+1);return (e||d)&&(c||b)&&(e+d+c+b>1)}
/* pintura (revisada na bancada de pixel art do PixelLab: nota 98 de 100, 7 cores): borda escura; sombra do barranco em cima e à esquerda;
   brilho embaixo e à direita; fundo mais escuro onde a água é larga; reflexos do céu em traços curtos (trocam de lugar a cada quadro na chuva) */
var COR_POCA={borda:'#25476b',sombra:'#316293',corpo:'#4a89bd',fundo:'#3f7aad',brilho:'#86c0ea',refl:'#d6efff',refl2:'#a9d8f6'};
function txPoca(a,fr){var x=a.x,z=a.z,viz=[];for(var dz=-1;dz<=1;dz++)for(var dx=-1;dx<=1;dx++)viz.push(pocaEm(x+dx,z+dz)?1:0);var key=x+','+z+':'+viz.join('')+':'+fr;
 if(TX_POCA[key])return TX_POCA[key];
 var c=document.createElement('canvas');c.width=c.height=16;var g=c.getContext('2d'),X=x*16,Z=z*16,W2=function(px,py){return aguaPx(X+px,Z+py)},cor={};
 for(var py=0;py<16;py++)for(var px=0;px<16;px++){if(!W2(px,py))continue;var k;
  if(!W2(px-1,py)||!W2(px+1,py)||!W2(px,py-1)||!W2(px,py+1))k='borda';
  else if(!W2(px,py-2)||!W2(px-2,py))k='sombra';
  else if(!W2(px,py+2)||!W2(px+2,py))k='brilho';
  else{var funda=true;for(var a2=-4;a2<=4&&funda;a2+=4)for(var b2=-4;b2<=4;b2+=4)if(!W2(px+a2,py+b2)){funda=false;break}k=funda&&ruidoPoca(X+px+40,Z+py+40,6,3)>.45?'fundo':'corpo'}
  cor[px+','+py]=k;g.fillStyle=COR_POCA[k];g.fillRect(px,py,1,1)}
 var liso=function(px,py){var q=cor[px+','+py];return q==='corpo'||q==='fundo'};
 for(var py2=2;py2<14;py2++)for(var px2=2;px2<13;px2++){if(hPoca(X+px2,Z+py2,21+fr*7)>=.012)continue;var ok=true;for(var a3=-2;a3<=3&&ok;a3++)for(var b3=-2;b3<=2;b3++)if(!W2(px2+a3,py2+b3)){ok=false;break}
  if(!ok||!liso(px2,py2))continue;g.fillStyle=COR_POCA.refl;g.fillRect(px2,py2,1,1);g.fillStyle=COR_POCA.refl2;g.fillRect(px2+1,py2,1,1);if(hPoca(X+px2,Z+py2,22)<.5)g.fillRect(px2+2,py2,1,1)}
 return TX_POCA[key]=tex(c)}
/* Santuário (pedido do Gabriel): as runas giram em volta do protegido enquanto dura (no quadro; aqui fora porque lá `fx` é uma variável) */
function runasSantuario(u){if(u.ef.santuario&&!u.morto&&u.hp>0&&mostraU(u)>0){if(!u._sant)u._sant=fx('runas',pes(u),{loop:true,tinta:TINTA.santuario,ordem:3,segue:function(){return pes(u)}})}else if(u._sant){u._sant.para();u._sant=null}}
/* depois de pôr ou tirar poças, as vizinhas se redesenham para se juntar */
function refazPocas(){MAGICO.forEach(function(a){if(a.tipo!=='poca')return;if(a.mesh)chao.remove(a.mesh);a.mesh=null;decalMagico(a)})}
/* decalques em pixel (desenhados como as cinzas do fogo): terra revolvida e gelo */
var TX_MOLDE={};
function txMolde(tipo){if(TX_MOLDE[tipo])return TX_MOLDE[tipo];var c=document.createElement('canvas');c.width=c.height=16;var g=c.getContext('2d');
 function p(x,y,cor){g.fillStyle=cor;g.fillRect(x,y,1,1)}
 if(tipo==='gelo'){g.fillStyle='#9fd0ec';g.fillRect(0,0,16,16);g.fillStyle='#c4e6f8';g.fillRect(1,1,14,14);
  [[2,3],[3,2],[4,1],[9,12],[10,11],[11,10],[12,9],[6,9],[7,8]].forEach(function(q){p(q[0],q[1],'#eef9ff')});
  [[3,7],[4,7],[5,8],[6,8],[7,9],[8,10],[11,4],[11,5],[12,6],[13,6],[9,3],[10,4],[5,12],[5,13],[6,14]].forEach(function(q){p(q[0],q[1],'#6fa8cc')});
  for(var i=0;i<16;i++){p(i,0,'#7fb6d8');p(0,i,'#7fb6d8');p(i,15,'#5f98bc');p(15,i,'#5f98bc')}}
 else if(tipo==='vinhas'){   /* Enredar: ramos e folhas sobre o chão */
  [[1,3,6,'h'],[6,1,7,'v'],[3,9,8,'h'],[11,5,8,'v'],[8,13,6,'h'],[2,12,3,'v'],[13,1,4,'v']].forEach(function(r){for(var k=0;k<r[2];k++){var x=r[3]==='h'?r[0]+k:r[0]+(k%3===1?1:0),y=r[3]==='v'?r[1]+k:r[1]+(k%3===1?1:0);if(x<16&&y<16){p(x,y,'#2f5a22');if(y+1<16)p(x,y+1,'#1c3814')}}});
  [[3,2],[8,4],[12,3],[5,8],[10,10],[2,13],[13,12],[7,14],[14,7]].forEach(function(q){p(q[0],q[1],'#6cc04a');p(q[0]+1,q[1],'#4f9a36');p(q[0],q[1]+1,'#4f9a36')})}
 else if(tipo==='adagas'){   /* Nuvem de Adagas: quatro adagas cruzadas girando */
  [[2,3,1],[12,2,-1],[3,12,-1],[12,12,1]].forEach(function(d){for(var i=0;i<5;i++){p(d[0]+i,d[1]+i*d[2],i<4?'#e6ecf5':'#8a6a3a');p(d[0]+i+1,d[1]+i*d[2],'#9aa8c0')}});
  [[7,7],[8,8],[7,8],[8,7]].forEach(function(q){p(q[0],q[1],'#fff')})}
 else if(tipo==='espinhos'){   /* Crescer Espinhos: espinhos de madeira dura saindo da terra, na cor do chão (camuflados) */
  [[4,1],[11,2],[7,8],[2,9],[13,10]].forEach(function(q){var x=q[0],y=q[1],W=[1,1,3,3,3,5,5],Cl=['#f4ecc8','#e0cc90','#c9ae68','#b89a58','#a58848','#8a6c34','#6a5026'];
   for(var i=0;i<W.length;i++){var w=W[i],x0=x-(w>>1);for(var k=0;k<w;k++){p(x0+k,y+i,k<(w>>1)||w===1?Cl[i]:(k===(w>>1)?Cl[Math.min(6,i+1)]:'#4a3618'))}}});
  [[8,3],[1,5],[10,13],[5,14],[14,5]].forEach(function(q){p(q[0],q[1],'#6a8f3a');p(q[0]+1,q[1]+1,'#4f7a2a')})}
 else if(tipo==='silencio'){   /* Silêncio: neblina azul-acinzentada rala, sem som */
  for(var sy=0;sy<16;sy++)for(var sx=0;sx<16;sx++){if((sx+sy*2)%5===0)p(sx,sy,'#8fa4c8');else if((sx*3+sy*7)%13===0)p(sx,sy,'#dce6f6')}}
 else if(tipo==='treva'){   /* Escuridão: xadrez quase preto, para o chão ainda aparecer */
  for(var ty=0;ty<16;ty++)for(var tx=0;tx<16;tx++)if((tx+ty)%2===0||(tx%4===1&&ty%4===2))p(tx,ty,(tx*3+ty*7)%11?'#0b0716':'#2a1d4a')}
 else if(tipo==='lua'){   /* Raio Lunar: clarão prateado, mais claro no meio */
  for(var yy=0;yy<16;yy++)for(var xx=0;xx<16;xx++){var rr=Math.sqrt((xx-7.5)*(xx-7.5)+(yy-7.5)*(yy-7.5));if(rr<2.6)p(xx,yy,'#f4f9ff');else if(rr<5)p(xx,yy,(xx+yy)%2?'#d4e4ff':'#e6f0ff');else if(rr<7.4&&(xx*3+yy*5)%4===0)p(xx,yy,'#9fb8e8')}}
 else if(tipo==='teia'){   /* Teia: fios brancos em losangos, de ponta a ponta */
  for(var k=0;k<16;k+=5){for(var ii=0;ii<16;ii++){p(ii,k,'#d8d8e4');p(k,ii,'#d8d8e4')}}
  for(var ii=0;ii<16;ii++){p(ii,ii,'#f4f4fa');p(15-ii,ii,'#f4f4fa')}
  [[2,2],[12,3],[7,8],[3,12],[13,13]].forEach(function(q){p(q[0],q[1],'#9a9ab4');p(q[0]+1,q[1],'#9a9ab4')})}
 else if(tipo==='poca'){   /* Criar Água: poça rasa, azul, com reflexos (regra da casa) */
  var Q=['................','....aaaaa.......','..aabbbbbaa.....','.abbbcbbbbba....','.abbbbbbbbbbaa..','abbbbbbbbbbbbba.','abbbbccbbbbbbba.','.abbbbbbbbbbbba.','..abbbbbbbbcbba.','..abbbbbbbbbbba.','...abbbcbbbbba..','....abbbbbbaa...','.....aaaaaa.....','................','........aaa.....','.......abba.....'],D={a:'#2f5f86',b:'#4d8fbf',c:'#cdeaff'};
  Q.forEach(function(r,y){for(var x=0;x<16;x++)if(D[r[x]])p(x,y,D[r[x]])})}
 else if(tipo==='granizo'){   /* Tempestade de Granizo: gelo fosco com pontinhos de granizo */
  for(var sy=0;sy<16;sy++)for(var sx=0;sx<16;sx++){if((sx*5+sy*3)%13===0)p(sx,sy,'#f2f9ff');else if((sx*3+sy*11)%17===0)p(sx,sy,'#b4d2ee')}}
 else if(tipo==='graxa'){   /* Área Escorregadia: poça escura e brilhante */
  var P=['................','...aaaaaa.......','..abbbbbbaa.....','.abbccbbbbbaa...','.abbbbbbbbbbba..','abbbbbbbbccbbba.','abbbbbbbbbbbbba.','.abbbbccbbbbbba.','.abbbbbbbbbbbbba','..abbbbbbbbbbbba','..abbbbbbbccbba.','...abbbbbbbbba..','....aabbbbbaa...','......aaaaa.....','................','................'],C={a:'#1e1810',b:'#3a2e1c',c:'#a8946a'};
  P.forEach(function(r,y){for(var x=0;x<16;x++)if(C[r[x]])p(x,y,C[r[x]])})}
 else if(tipo==='armadilha'){   /* Armadilha: círculo de corda no chão, com o nó e uns brilhos mágicos */
  for(var yy=0;yy<16;yy++)for(var xx=0;xx<16;xx++){var dd=Math.hypot(xx-7.5,yy-7.5);
   if(dd>=5.3&&dd<=6.9)p(xx,yy,(xx+yy)%3===0?'#9a7640':'#c9a55e');else if((dd>6.9&&dd<=7.9)||(dd>=4.5&&dd<5.3))p(xx,yy,'#4a3418')}
  [[12,2],[13,2],[12,3],[13,3]].forEach(function(q){p(q[0],q[1],'#7a5a30')});p(12,2,'#e6c985');p(13,3,'#3b2812');
  [[7,7],[8,8],[6,9],[9,6]].forEach(function(q){p(q[0],q[1],'#9fe0ff')});p(7,8,'#e8f8ff')}
 else{var cl=[[2,2],[7,1],[12,3],[4,6],[10,6],[1,10],[6,10],[12,11],[3,13],[9,13],[14,8]];cl.forEach(function(q,i){var x=q[0],y=q[1],w=i%3?2:3;
  g.fillStyle='#3e2a1a';g.fillRect(x-1,y,w+2,2);g.fillRect(x,y-1,w,4);g.fillStyle='#6e4c2e';g.fillRect(x,y,w,2);g.fillStyle='#9a7048';g.fillRect(x,y,w-1,1)})}
 return TX_MOLDE[tipo]=tex(c)}
function decalMagico(a){var x=a.x,z=a.z,c=V.corners(M[x][z]),X0=V.WX(x),Z0=V.WZ(z),l=a.tipo==='gelo'?.03:.014,g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([X0,c[0]*LV+l,Z0,X0+1,c[1]*LV+l,Z0,X0+1,c[2]*LV+l,Z0+1,X0,c[3]*LV+l,Z0+1],3));
 g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);
 var me=new T.Mesh(g,new T.MeshBasicMaterial({map:a.tipo==='poca'?txPoca(a,0):txMolde(a.tipo),transparent:a.tipo!=='gelo',alphaTest:.5,depthWrite:a.tipo==='gelo',polygonOffset:true,polygonOffsetFactor:-2}));me.renderOrder=1;poeLuzMat(me.material,false);chao.add(me);a.mesh=me}
/* Nuvem de Adagas e Raio Lunar (etapa 8): a criatura que entra na área pela 1ª vez no turno, ou começa o turno nela, sofre o dano
   (Raio Lunar: Constituição, metade se passar). Uma entrada MAGICO por casa, com o mesmo mapa `pegou` (criatura → turno) */
function zonaDanoEm(x,z){return MAGICO.filter(function(a){return a.zd&&a.x===x&&a.z===z})}
async function danoZona(u,z,como){fx(z.fx,peito(u),z.tinta?{tinta:z.tinta}:undefined);var ok=false;
 if(z.salv){ok=await salvaguarda(u,z.salv,z.cd,u.name+': salvaguarda de '+R5.NOME_ATR[z.salv]+' contra '+z.nome);if(ok&&!z.metade){flutua(u,'resistiu','#d8d4ee');log(u.name+' '+como+' '+z.lugar+' e escapa.');return}}
 var r=R5.rolar(z.dano),q=ok?Math.floor(r.total/2):r.total;await mostra({titulo:z.nome+' → '+u.name,linhas:[{rot:'Dano',chips:r.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+r.total+' '+z.tipoD+(ok?' (passou: metade, '+q+')':''),fim:q,cls:'dn'}]});
 log('<b>'+u.name+'</b> '+como+' '+z.lugar+': '+(ok?'passa na salvaguarda e sofre metade, ':'')+q+' de dano '+z.tipoD+'.');await danoMagia(u,q,z.tipoD,z.dono)}
/* Fome de Hadar e Névoa Fétida (etapa 9): só contam no começo do turno (Névoa Fétida) e no começo e no fim (Fome de Hadar) */
async function efeitoZonaTurno(u,z,como){var ini=como==='começa o turno na',fim=como==='termina o turno na';
 if(z.hadar&&(ini||fim)){var tp=ini?'frio':'ácido';
  if(fim&&await salvaguarda(u,'des',z.cd,u.name+': salvaguarda de Destreza contra os tentáculos da Fome de Hadar')){flutua(u,'escapou','#d8d4ee');log('<b>'+u.name+'</b> termina o turno no vazio de Hadar e escapa dos tentáculos.');return}
  var r=R5.rolar('2d6');fx(ini?'gelo_hit':'fogo_hit',peito(u),ini?undefined:{tinta:'#b8f060'});
  await mostra({titulo:z.nome+' → '+u.name,linhas:[{rot:'Dano',chips:r.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+r.total+' '+tp,fim:r.total,cls:'dn'}]});
  log('<b>'+u.name+'</b> '+(ini?'começa o turno':'termina o turno')+' no vazio gélido de Hadar: '+r.total+' de dano de '+tp+'.');await danoMagia(u,r.total,tp,z.dono);return}
 if(z.fetida&&ini){if(z.pegou.get(u)===rodada+':'+turnoI||ventoProtEm(u.x,u.z))return;z.pegou.set(u,rodada+':'+turnoI);
  if(B5.dano(1,'veneno',u.fi,u.ef).r==='imune'||u.fi.mortoVivo||u.fi.constructo){log(u.name+' '+(u.fi.mortoVivo||u.fi.constructo?'não precisa respirar':'é imune a veneno')+': a Névoa Fétida não faz efeito.');return}
  fx('nevoa',peito(u),{tinta:'#b8d060'});var ok=await salvaguarda(u,'con',z.cd,u.name+': salvaguarda de Constituição contra a Névoa Fétida',u.ef.protVeneno?{pos:['Proteção contra Veneno']}:null);
  if(ok){flutua(u,'resistiu','#d8d4ee');return}
  u.acao=false;flutua(u,'enjoad'+oa(u),'#b8d060');log('<b>'+u.name+'</b> passa mal com o fedor e gasta a ação neste turno vomitando e cambaleando.')}}
async function tocaZona(u,como,surge){if(!u||u.morto||dentro(u)||u.subterraneo)return;var zs=zonaDanoEm(u.x,u.z);
 for(var i=0;i<zs.length;i++){var z=zs[i];if(u.morto)return;
  if(z.hadar||z.fetida){await efeitoZonaTurno(u,z,como);continue}
  if(como==='termina o turno na')continue;
  if(z.tipo==='adagas'&&acimaDe(u,5))continue;   /* a nuvem é um cubo de 1,5 m; o cilindro do Raio Lunar tem 12 m de altura e alcança quem levita */
  if(como==='começa o turno na'){if(!pegaNoComeco(z.pegou,u,(/^Raio/.test(z.nome)?'o ':'a ')+z.nome))continue}else{if(jaPegou(z.pegou,u))continue;marcaPegou(z.pegou,u,surge)}
  await danoZona(u,z,como)}}
async function poeZD(u,mg,cj,p,id,sub,lugar,fxn,tinta){await gesto(u);var cel=celulas(u,mg,p).filter(chaoZona);iniciaConc(u,id,'zdano',[]);u.conc.zona=sub;var pg=new Map();
 cel.forEach(function(q,i){var a={tipo:sub,zd:1,x:q[0],z:q[1],dono:u,cd:cj.cd,dano:mg.dano,tipoD:mg.tipo,salv:mg.salv||null,metade:!!mg.metade,nome:mg.nome,lugar:lugar,fx:fxn,tinta:tinta,pegou:pg};MAGICO.push(a);decalMagico(a);setTimeout(function(){fx(fxn,noChao(q[0],q[1]),{tinta:tinta})},i*40)});await espera(450);
 var dentroZ=pegosZona(u,cel,false);log(mg.nome+' ocupa '+cel.length+' casa'+(cel.length>1?'s':'')+' (concentração, 1 minuto)'+(dentroZ.length?'; na área: '+nomes(dentroZ):'')+'.');checaVisao();
 if(AREA_SURGE_FERE)for(var i=0;i<dentroZ.length;i++)await tocaZona(dentroZ[i],'está na',true)}
/* Chicote Mental de Tasha: no turno seguinte, quem falhou escolhe só uma coisa: mover, agir ou usar a ação bônus */
async function escolheChicote(u){var op=(auto&&u.team==='b'&&u===ativo)?'acao':await escolheOpcaoR('Chicote Mental de Tasha','Neste turno '+u.name+' só pode fazer uma coisa:',[{v:'mover',rot:'Mover',ic:'recua'},{v:'acao',rot:'Ação',ic:'espada'},{v:'bonus',rot:'Ação bônus',ic:'bonus'}]);
 if(op!=='mover')u.mov=0;if(op!=='acao')u.acao=false;if(op!=='bonus')u.bonus=false;u.acaoExtra=false;   /* só uma das três: nem a ação extra da Velocidade */
 log('<b>'+u.name+'</b> está sob o Chicote Mental: neste turno só '+(op==='mover'?'pode se mover':op==='acao'?'pode agir':'pode usar a ação bônus')+'.')}
/* fogueira: Destreza ou o dano; quem entra (a 1ª vez no turno) ou termina o turno nela também; quem voa passa por cima */
async function queimaFogueira(u,fq,como){if(u.morto||dentro(u)||noAr(u)||u.subterraneo)return;var tk=rodada+':'+turnoI;
 if(como!=='termina o turno na'){if(fq.pegou.get(u)===tk)return;fq.pegou.set(u,tk)}
 fx('fogo_hit',peito(u));var ok=await salvaguarda(u,'des',fq.cd);
 if(ok){flutua(u,'resistiu','#d8d4ee');log(u.name+' '+como+' fogueira e escapa das chamas.');return}
 var r=R5.rolar(fq.dano);await mostra({titulo:'Fogueira → '+u.name,linhas:[{rot:'Dano',chips:r.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+r.total+' fogo',fim:r.total,cls:'dn'}]});
 log('<b>'+u.name+'</b> '+como+' fogueira: '+r.total+' de fogo.');await dano(u,r.total,'fogo',fq.dono)}
/* Catapulta: o objeto voa em linha reta até 27 m; para no que for sólido (árvore, barril, parede mais alta) ou na primeira criatura que falhar na Destreza */
function vooCatapulta(u,mg,ox,oz,tx,tz){var h0=H(ox,oz),f={forma:'linha',tam:mg.voo,larg:5,de:'si'},cel=B5.area(f,{x:ox,z:oz},{x:tx,z:tz},V.COLS,V.ROWS).filter(function(q){return !(q[0]===ox&&q[1]===oz)});
 cel.sort(function(a,b){return R5.dist(ox,oz,a[0],a[1])-R5.dist(ox,oz,b[0],b[1])});var L=[];
 for(var i=0;i<cel.length;i++){var t=M[cel[i][0]][cel[i][1]];if(t.tree||t.barrel||H(cel[i][0],cel[i][1])>h0+2.5)break;L.push(cel[i])}return L}
function alvosCatapulta(u,mg,ox,oz){return U.filter(function(o){if(o===u||o.morto||dentro(o)||ocultoDe(o,u.team)||!(o.x!==ox||o.z!==oz))return false;
 return vooCatapulta(u,mg,ox,oz,o.x,o.z).some(function(q){return q[0]===o.x&&q[1]===o.z})})}
async function catapulta(u,mg,cj,q){var ox=q[0],oz=q[1],obs=objetosEm(ox,oz),ob=obs.length>1?await escolheOpcaoR(mg.nome,'Qual objeto?',obs.map(function(o,i){return {v:i,rot:cap(o.nome),ic:'punho'}})):0;ob=obs[ob];
 var al=alvosCatapulta(u,mg,ox,oz),ks=al.map(function(o){return chave(o.x,o.z)}),k=ks.length===1?ks[0]:await escolheCasaR(ks,mg.nome,'Para onde '+ob.nome+' voa? Toque numa criatura no caminho (em linha reta, até 27 m).');
 var pt=k.split(','),cel=vooCatapulta(u,mg,ox,oz,+pt[0],+pt[1]),fim=cel.length?cel[cel.length-1]:[ox,oz],bate=null;
 await gesto(u);fx('arcano_hit',noChao(ox,oz),{tinta:'#9fc4ff'});log('<b>'+u.name+'</b> arremessa '+ob.nome+' com a Catapulta.');
 var de=noChao(ox,oz);de.y+=.25;
 for(var i=0;i<cel.length;i++){var o=occ(cel[i][0],cel[i][1]);if(!o||o===u||o.morto||dentro(o))continue;
  await tiro('pedra',de,peito(o));de=peito(o);var ok=await salvaguarda(o,'des',cj.cd,o.name+': salvaguarda de Destreza contra '+ob.nome);
  if(!ok){bate=o;fim=cel[i];var rr=R5.rolar(mg.dano);fx('golpe',peito(o));
   await mostra({titulo:'Catapulta → '+o.name,linhas:[{rot:'Dano',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total+' contundente',fim:rr.total,cls:'dn'}]});
   log(cap(ob.nome)+' acerta '+o.name+': '+rr.texto+' = '+rr.total+' contundente.');await dano(o,rr.total,'contundente',u);break}
  flutua(o,'desviou','#d8d4ee');log(o.name+' desvia; '+ob.nome+' segue voando.')}
 if(!bate)await tiro('pedra',de,noChao(fim[0],fim[1]));
 ob.c.x=fim[0];ob.c.z=fim[1];log(cap(ob.nome)+' cai '+(bate?'aos pés de '+bate.name:'a '+R5.m(R5.dist(ox,oz,fim[0],fim[1])*R5.PE_CASA)+' de onde estava')+'.');checaVisao()}
/* magias de zona (etapa 7): Enredar (vinhas, terreno difícil; Força ou impedido), Área Escorregadia (graxa, terreno difícil; Destreza ou caído
   ao aparecer, ao entrar e ao terminar o turno nela), Fogo das Fadas (Destreza ou contornado: vantagem contra, sem invisibilidade, penumbra de 3 m)
   e Névoa Obscurecente (nuvem que obscurece tudo, como a tinta do polvo, em qualquer casa) */
/* Crescer Espinhos (etapa 8): cada 1,5 m percorridos sobre os espinhos custam 2d4 perfurante (passo.d5 conta de 1,5 em 1,5 m; a diagonal alterna 1 e 2).
   Quem voa não toca o chão; quem é empurrado ou arrastado também sofre.
   Camuflagem: quem viu a magia (e o time de quem conjurou) sabe onde eles estão; os outros fazem Percepção contra a CD na primeira vez em que iriam pisar. Passando, param antes;
   falhando, entram. Quem sabe desvia: os caminhos tratam essas casas como as de fogo (u.viuEsp[eid]: 1 sabe, 0 falhou no teste). */
function sabeEsp(u,a){return !!(u.viuEsp&&u.viuEsp[a.eid])}
function marcaEsp(u,a,v){var o=Object.assign({},u.viuEsp);o[a.eid]=v;u.viuEsp=o}
async function notaEspinhos(u,a){if(u.viuEsp&&u.viuEsp[a.eid]!==undefined)return false;
 var r=rolaTeste(u,'sab',{per:'percepcao'}),b=perDe(u,'percepcao'),tot=r.v+b,ok=tot>=a.cd;marcaEsp(u,a,ok?1:0);
 await mostra({titulo:u.name+': notar os espinhos camuflados',linhas:[{rot:'Percepção',chips:chipsD20(r),resto:R5.sinal(b)+' = '+tot+' contra CD '+a.cd,fim:ok?'notou':'não viu',cls:ok?'ok':'no'}]});
 log('<b>'+u.name+'</b> '+(ok?'percebe os espinhos camuflados e para antes de pisar.':'não percebe os espinhos camuflados.'));if(ok)flutua(u,'espinhos!','#b8e070');return ok}
function espinhosEm(x,z){return magicoEm('espinhos',x,z)}
async function danoEspinhos(u,a,d5,como){if(!a||u.morto||u.hp<=0||dentro(u)||u.subterraneo||noAr(u))return;
 var n=Math.max(1,d5||1),r=R5.rolar((2*n)+'d4');fx('golpe',pes(u),{tinta:'#e8dcae'});
 await mostra({titulo:'Crescer Espinhos → '+u.name,linhas:[{rot:'Dano',chips:r.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+r.total+' perfurante ('+R5.m(n*5)+' andados)',fim:r.total,cls:'dn'}]});
 log('<b>'+u.name+'</b> '+como+' os espinhos ('+R5.m(n*5)+'): '+r.texto+' = '+r.total+' de dano perfurante.');await dano(u,r.total,'perfurante',a.dono)}
/* Silêncio (etapa 8): dentro da esfera ninguém ouve (surdo), trovejante não causa dano e magia com componente verbal não sai (dados do criador: catMagia) */
function silencioEm(x,z){return magicoEm('silencio',x,z)}
function temVerbal(mg){var c=mg&&mg.en&&catMagia(mg);return !!c&&/V/.test(c[6]||'')}
/* a regra do Silêncio para quem conjura, num lugar só: menu (motivoMagia), Preparar (paginaPreparar) e reações (reacoesDe) */
/* o que impede de conjurar qualquer magia, num lugar só (menu, Preparar e reações): a Fúria e o Silêncio. Exalar o Sopro do Dragão não é conjurar */
function motivoConjura(u,mg){return u.ef.furiaB&&!mg.sopro?'Em Fúria, não dá para conjurar.':u.ef.soTruques&&mg.circ>0?'Deflexão Arcana: só truques até o fim do próximo turno de '+u.name+'.':motivoSilencio(u,mg)}
function motivoSilencio(u,mg){if(u.sutilAgora||(u.ef.meta==='sutil'&&u.rec.feiticaria>0))return '';return silencioEm(u.x,u.z)&&temVerbal(mg)?'Dentro do Silêncio: sem som, não dá para dizer as palavras da magia (componente verbal).':''}
function sincSilencio(){U.forEach(function(o){if(o.morto)return;var s=!!silencioEm(o.x,o.z),w=!s&&!!ventoProtEm(o.x,o.z,null,altura(o)),e=o.ef.surdo;
 if(w){if(!e&&!imuneCond(o,'surdo')){poeEf(o,'surdo',{silencio:1},true);flutua(o,'surdo','#e8f4ff');log('<b>'+o.name+'</b> está dentro do Vento Protetor: o barulho o ensurdece.')}return}
 if(s&&!e&&!imuneCond(o,'surdo')){poeEf(o,'surdo',{silencio:1},true);flutua(o,'silêncio','#aebfe0');log('<b>'+o.name+'</b> está no Silêncio: não ouve nada (surdo) e não pode dizer palavras de magia.')}
 else if(!s&&e&&e.silencio)tiraEf(o,'surdo','<b>'+o.name+'</b> volta a ouvir.')})}
/* Vínculo de Proteção (etapa 8): vale enquanto quem conjurou está de pé e a até 18 m (60 pés) do protegido */
function vinculoOk(u){var e=u.ef.vinculo,f=e&&e.fonte;return !!f&&!f.morto&&f.hp>0&&R5.distPes3(u,f,altura(u),altura(f))<=60}
function confereVinculos(){U.forEach(function(o){var e=o.ef.vinculo;if(!e||o.morto||vinculoOk(o))return;var f=e.fonte;
 tiraEf(o,'vinculo','O Vínculo de Proteção entre '+f.name+' e '+o.name+' acaba'+(f.morto||f.hp<=0?' ('+f.name+' caiu).':' (a mais de 18 m um do outro).'))})}
/* Sopro do Dragão (etapa 8): quem foi tocado exala o cone com a ação; o dano é o da conjuração, e a CD, a de quem conjurou */
var SOPRO_FX={'ácido':['fogo_hit','#b6f07a'],frio:['gelo_hit'],fogo:['fogo_hit'],'elétrico':['choque'],veneno:['nevoa','#8fd05a']};
async function exalaRaca(u,id,ponto){var so=u.fi.sopro;if(!so||!ponto||!(u.rec.soproRaca>0))return;u.rec.soproRaca--;gastaAcao(u);olhar(u,{x:ponto[0],z:ponto[1]});var f=SOPRO_FX[so.tipo]||['arcano_hit'];
 log('<b>'+u.name+'</b> sopra '+so.tipo+' ('+(so.linha?'linha de 9 m':'cone de 4,5 m')+').');await efeitoArea(u,Object.assign({},MG[id],{nome:'Sopro',dano:(u.fi.nivel>=11?'4d6':u.fi.nivel>=6?'3d6':'2d6'),tipo:so.tipo,salv:so.salv,fx:f[0],fxTinta:f[1]||null}),{cd:so.cd},ponto,id);painel(u);menu()}
async function exalaSopro(u,id,ponto){var e=u.ef.sopro;if(!e||!ponto)return;olhar(u,{x:ponto[0],z:ponto[1]});var f=SOPRO_FX[e.tipo]||['arcano_hit'];
 log('<b>'+u.name+'</b> exala '+e.tipo+' num cone de 4,5 m (Sopro do Dragão de '+e.fonte.name+').');
 /* a área se resolve pelo mesmo caminho das magias (efeitoArea), com o dano, o tipo e a CD guardados no efeito */
 await efeitoArea(u,Object.assign({},MG[id],{nome:'Sopro do Dragão',dano:e.dano,tipo:e.tipo,fx:f[0],fxTinta:f[1]||null}),{cd:e.cd},ponto,id)}
async function desfazVinculo(u,o){await gesto(u);tiraEf(o,'vinculo','<b>'+u.name+'</b> desfaz o Vínculo de Proteção com <b>'+o.name+'</b>.');painel(o);painel(u)}
function chaoZona(q){var t=M[q[0]][q[1]];return !!(t.walk&&!t.water&&!t.tree&&!t.barrel)}
function pegosZona(u,cel,semVoo){return U.filter(function(o){return !o.morto&&!dentro(o)&&!(semVoo&&noAr(o))&&cel.some(function(q){return q[0]===o.x&&q[1]===o.z})})}
function duraTxt(n){return n>=600?(n/600)+' hora'+(n>600?'s':''):n>=10?(n/10)+' minuto'+(n>10?'s':''):n+' rodada'+(n>1?'s':'')}
var ZONA={
 vinhas:async function(u,mg,cj,p,id){await gesto(u);var cel=celulas(u,mg,p),ch=cel.filter(chaoZona),pres=[];
  iniciaConc(u,id,'impedido',[]);u.conc.zona='vinhas';
  ch.forEach(function(q,i){var a={tipo:'vinhas',x:q[0],z:q[1],dono:u};MAGICO.push(a);decalMagico(a);setTimeout(function(){fx('imobilizar',noChao(q[0],q[1]),{tinta:'#8af08a'})},i*40)});await espera(450);
  var pg=pegosZona(u,cel.filter(chaoZona),true);log('Vinhas brotam do chão ('+ch.length+' casas de terreno difícil). Na área: '+(nomes(pg)||'ninguém')+'.');
  for(var i=0;i<pg.length;i++){var o=pg[i];if(o.ef.impedido){log(o.name+' já está impedid'+oa(o)+'.');continue}
   var ok=await salvaguarda(o,'for',cj.cd,o.name+': salvaguarda de Força contra as vinhas');
   if(!ok){poeEf(o,'impedido',{fonte:u,conc:true,vinhas:{cd:cj.cd,so:1}});pres.push(o)}else flutua(o,'escapou','#d8d4ee')}
  if(u.conc&&u.conc.magia===id)u.conc.alvos=pres;
  if(pres.length)log('Presos nas vinhas: '+nomes(pres)+'. Cada um pode usar a ação num teste de Força (CD '+cj.cd+') para se soltar.')},
 vento:async function(u,mg,cj,p,id){await gesto(u);iniciaConc(u,id,'vento',[]);u.conc.zona='vento';var a={tipo:'vento',x:u.x,z:u.z,dono:u,cd:cj.cd,v:[p[0]-u.x,p[1]-u.z],ks:[]};MAGICO.push(a);
  var cel=ventoCels(a);cel.forEach(function(q,i){setTimeout(function(){fx('nevoa',noChao(q[0],q[1]),{tinta:'#d8ecff'})},i*45)});await espera(500);
  log('Um vento forte sopra de <b>'+u.name+'</b> numa linha de 18 m por 3 m (concentração, 1 minuto): quem começar o turno na linha faz Força ou é empurrado 4,5 m, e andar na direção de '+u.name+' custa o dobro. Com a ação bônus, '+u.name+' muda a direção.');
  ventoApaga(a);checaVisao()},
 teia:async function(u,mg,cj,p,id){await gesto(u);var cel=celulas(u,mg,p),ch=cel.filter(chaoZona);
  iniciaConc(u,id,'impedido',[]);u.conc.zona='teia';
  /* só o desenho da teia no chão: não há efeito próprio de fios (o imobilizar fica roxo e a névoa parece fumaça; pergunta em aberto com o Gabriel) */
  ch.forEach(function(q){var a={tipo:'teia',x:q[0],z:q[1],dono:u,cd:cj.cd};MAGICO.push(a);decalMagico(a)});await espera(450);
  ch.forEach(function(q){if(FOGO[chave(q[0],q[1])]||fogueiraEm(q[0],q[1])||magicoEm('esfera',q[0],q[1]))teiaPega(q[0],q[1],'já havia fogo ali')});
  /* pelo livro (5etools, 2014) a Teia não tem efeito ao ser conjurada: a Destreza vem ao começar o turno na teia ou ao entrar nela no próprio turno (teiaSalva) */
  var pg=pegosZona(u,ch,false);
  log('Fios de teia cobrem a área ('+ch.length+' casas de terreno difícil). Na área agora: '+(nomes(pg)||'ninguém')+'. Quem começar o turno na teia ou entrar nela no próprio turno faz Destreza (CD '+cj.cd+') ou fica impedido; a teia é inflamável: a casa exposta ao fogo queima em 1 rodada (2d4 de fogo a quem começar o turno nela).')},
 /* Crescer Espinhos: terreno difícil e 2d4 perfurante a cada 1,5 m andados (ou empurrados) na área; a transformação é camuflada */
 espinhos:async function(u,mg,cj,p,id){await gesto(u);var cel=celulas(u,mg,p),ch=cel.filter(chaoZona);iniciaConc(u,id,'espinhos',[]);u.conc.zona='espinhos';
  var eid='e'+rodada+'.'+U.indexOf(u)+'.'+Date.now();U.forEach(function(o){if(o.team===u.team||(!o.ef.cego&&ch.some(function(q){return visaoP(o.x,o.z,o.alt,q[0],q[1],0,false)>0&&luzPara(o,q[0],q[1])>0})))marcaEsp(o,{eid:eid},1)});
  ch.forEach(function(q,i){var a={tipo:'espinhos',x:q[0],z:q[1],dono:u,cd:cj.cd,eid:eid};MAGICO.push(a);decalMagico(a);if((q[0]+q[1])%2===0)setTimeout(function(){fx('nevoa',noChao(q[0],q[1]),{tinta:'#c9b27a'})},i*30)});await espera(450);
  log('O chão se enche de espinhos camuflados ('+ch.length+' casas de terreno difícil, concentração, 10 minutos): quem anda ou é empurrado por ali sofre 2d4 perfurante a cada 1,5 m.')},
 calmo:async function(u,mg,cj,p,id){await gesto(u);iniciaConc(u,id,'calmo',[]);fx('runas',noChao(p[0],p[1]),{tinta:'#ffc0d8',loop:false});await espera(300);
  var L=U.filter(function(o){return !o.morto&&o.hp>0&&o.fi.humanoide&&!dentro(o)&&R5.dist(o.x,o.z,p[0],p[1])*R5.PE_CASA<=mg.raio&&!o.ef.calmo});
  log('Uma onda de calma se espalha ('+R5.m(mg.raio)+' de raio, concentração, 1 minuto).');
  for(var i=0;i<L.length;i++){var o=L[i],preso=o.ef.enfeiticado||o.ef.amedrontado,amigo=o.team===u.team;if(amigo&&!preso)continue;
   var ok=amigo?false:await salvaguarda(o,'car',cj.cd,o.name+': salvaguarda de Carisma contra Acalmar Emoções');if(ok){flutua(o,'resistiu','#d8d4ee');continue}
   var e={fonte:u,conc:true,guardado:{},desde:rodada};if(amigo){['enfeiticado','amedrontado'].forEach(function(k){if(o.ef[k]){e.guardado[k]=o.ef[k];delete o.ef[k]}});log('<b>'+o.name+'</b> se acalma: o medo e o encanto ficam suspensos enquanto a magia durar.')}else{e.ind=1;log('<b>'+o.name+'</b> fica indiferente: não ataca o lado de '+u.name+' até ser ferido ou ver um amigo ferido.')}
   o.ef.calmo=e;if(u.conc)u.conc.alvos.push(o);flutua(o,'calmo','#ffc0d8');painel(o)}checaVisao()},
 /* Silêncio: esfera sem som; surdez, imunidade a trovejante e nada de componente verbal dentro dela */
 silencio:async function(u,mg,cj,p,id){await gesto(u);var cel=celulas(u,mg,p);iniciaConc(u,id,'silencio',[]);u.conc.zona='silencio';
  cel.forEach(function(q,i){var a={tipo:'silencio',x:q[0],z:q[1],dono:u};MAGICO.push(a);decalMagico(a);if((q[0]+2*q[1])%3===0)setTimeout(function(){fx('nevoa',noChao(q[0],q[1]),{tinta:'#c4d2ee'})},i*20)});checaVisao();await espera(400);
  log('Um silêncio total cai sobre a área ('+R5.m(mg.raio)+' de raio, concentração, 10 minutos): quem estiver lá dentro fica surdo, é imune a dano trovejante e não consegue dizer palavras de magia.')},
 adagas:async function(u,mg,cj,p,id){await poeZD(u,mg,cj,p,id,'adagas','nuvem de adagas','golpe','#e8f0ff')},
 lua:async function(u,mg,cj,p,id){await poeZD(u,mg,cj,p,id,'lua','luz do Raio Lunar','chama_sagrada','#cfe0ff');if(u.conc)u.conc.centro=[p[0],p[1]]},
 treva:async function(u,mg,cj,p,id){await gesto(u);iniciaConc(u,id,'treva',[]);u.conc.zona='treva';u.conc.treva=1;
  NUVENS.push({x:p[0],z:p[1],raio:mg.raio,fim:rodada+100,dono:u,treva:1,veDono:u.trevaPts?1:0});areaDe(p[0],p[1],mg.raio).forEach(function(q){var a={tipo:'treva',x:q[0],z:q[1],dono:u};MAGICO.push(a);decalMagico(a)});visV++;checaVisao();
  log('Uma escuridão mágica toma a área ('+R5.m(mg.raio)+' de raio, concentração, '+duraTxt(mg.rod)+'): nem a visão no escuro enxerga através dela.')},
 hadar:async function(u,mg,cj,p,id){await ZONA.treva(u,mg,cj,p,id);MAGICO.forEach(function(a){if(a.tipo==='treva'&&a.dono===u&&!a.zd){a.zd=1;a.hadar=1;a.cd=cj.cd;a.nome=mg.nome;a.pegou=new Map()}});
  log('É o vazio entre as estrelas: terreno difícil; quem começa o turno ali sofre 2d6 de frio, e quem termina o turno ali faz Destreza (CD '+cj.cd+') ou sofre 2d6 de ácido.')},
 fetida:async function(u,mg,cj,p,id){await ZONA.nevoa(u,mg,cj,p,id);u.conc.zona='fetida';NUVENS[NUVENS.length-1].fetida=1;var pg=new Map();areaDe(p[0],p[1],mg.raio).forEach(function(q){MAGICO.push({tipo:'fetida',zd:1,fetida:1,x:q[0],z:q[1],dono:u,cd:cj.cd,nome:mg.nome,pegou:pg})});
  log('O fedor é de embrulhar o estômago: quem começa o turno na nuvem faz Constituição (CD '+cj.cd+') ou gasta a ação vomitando.')},
 granizo:async function(u,mg,cj,p,id){await gesto(u);iniciaConc(u,id,'zdano',[]);u.conc.zona='granizo';u.conc.nevoa=1;var pg=new Map(),cel=areaDe(p[0],p[1],mg.raio).filter(chaoZona);
  NUVENS.push({x:p[0],z:p[1],raio:mg.raio,fim:rodada+600,dono:u,nevoa:1,granizo:1});visV++;
  cel.forEach(function(q,i){var a={tipo:'granizo',x:q[0],z:q[1],dono:u,cd:cj.cd,pegou:pg};MAGICO.push(a);decalMagico(a);if(i%3===0)setTimeout(function(){fx('nevoa',noChao(q[0],q[1]),{tinta:'#cfe6ff'})},i*20)});await espera(500);
  checaVisao();log('Chuva gelada e granizo cobrem '+cel.length+' casas (densamente obscurecidas, terreno difícil, concentração, 1 minuto) e apagam as chamas expostas: quem está nelas agora, entra ou começa o turno faz Destreza (CD '+cj.cd+') ou cai; quem começa o turno concentrado faz Constituição ou perde a concentração.');
  if(AREA_SURGE_FERE){var dz=pegosZona(u,cel,false);for(var i=0;i<dz.length;i++)await granizoToca(dz[i],'está na',null,true)}},
 graxa:async function(u,mg,cj,p,id){await gesto(u);var cel=celulas(u,mg,p).filter(chaoZona);
  cel.forEach(function(q){var a={tipo:'graxa',x:q[0],z:q[1],dono:u,cd:cj.cd,fim:rodada+10,pegou:new Map()};MAGICO.push(a);decalMagico(a);fx('nevoa',noChao(q[0],q[1]),{tinta:'#6a5a3a'})});await espera(350);
  log('Graxa escorregadia cobre '+cel.length+' casas (terreno difícil, 1 minuto).');
  var pg=pegosZona(u,cel,true);for(var i=0;i<pg.length;i++){var a=graxaEm(pg[i].x,pg[i].z);if(a)await escorrega(pg[i],a,'está na')}},
 fadas:async function(u,mg,cj,p,id){await gesto(u);var cel=celulas(u,mg,p),pg=pegosZona(u,cel,false),con=[];
  cel.forEach(function(q,i){setTimeout(function(){fx('luz_hit',noChao(q[0],q[1]),{tinta:'#c9a0ff'})},i*25)});await espera(400);
  log('Luz das fadas enche a área. Na área: '+(nomes(pg)||'ninguém')+'.');
  for(var i=0;i<pg.length;i++){var o=pg[i],ok=await salvaguarda(o,'des',cj.cd,o.name+': salvaguarda de Destreza contra o Fogo das Fadas');
   if(!ok){poeEf(o,'fadas',{fonte:u,conc:true});con.push(o);fx('reforco',pes(o),{tinta:'#c9a0ff'});flutua(o,'contornad'+oa(o),'#c9a0ff')}else flutua(o,'escapou','#d8d4ee')}
  if(con.length){iniciaConc(u,id,'fadas',con);log('Contornad'+(con.length>1?'os':oa(con[0]))+' de luz: '+nomes(con)+' (ataques contra têm vantagem; não aproveitam ser invisíveis; penumbra de 3 m em volta).')}
  else log('Ninguém fica contornado: a magia termina.');checaVisao()},
 nevoa:async function(u,mg,cj,p,id){await gesto(u);var r=mg.raio;iniciaConc(u,id,'nevoa',[]);u.conc.nevoa=1;
  NUVENS.push({x:p[0],z:p[1],raio:r,fim:rodada+600,dono:u,nevoa:1,ini:performance.now()});visV++;
  areaDe(p[0],p[1],r).forEach(function(q,i){setTimeout(function(){fx('nevoa',noChao(q[0],q[1]),mg.zona==='fetida'?{tinta:'#dde08a'}:undefined)},i*15)});
  log('Uma névoa espessa se espalha ('+R5.m(r)+' de raio): a área fica densamente obscurecida (concentração, até '+duraTxt(mg.rod)+').');checaVisao()}};
/* Armadilha (etapa 7, decisão do Gabriel, 15/12/2026): leva 1 minuto, então só se arma na tela de preparação (e só se o mestre disser que os heróis
   tiveram tempo). Uma casa da área azul por espaço de 1º círculo. Quem é do outro lado, Pequeno, Médio ou Grande e não voa e entra na casa faz Destreza
   contra a CD de quem armou: falhando, fica pendurado de cabeça para baixo a 1 m do chão, impedido (repete a Destreza no fim de cada turno dele; um
   teste de Arcanismo, com a ação, de quem o alcança também o solta). Depois de disparada, a magia acaba quando ninguém mais está preso. */
function armadilhaEm(x,z){return MAGICO.filter(function(a){return a.tipo==='armadilha'&&a.x===x&&a.z===z})[0]||null}
function armadilhaDe(u){return MAGICO.filter(function(a){return a.tipo==='armadilha'&&a.preso===u})[0]||null}
function criaCorda(a){var u=a.preso;if(!u||a.obj)return;var m=new T.MeshBasicMaterial({color:0x8a6a38}),me=new T.Mesh(new T.BoxGeometry(.05,1,.05),m);poeLuzMat(m,false);me.renderOrder=2;scene.add(me);a.obj=me;var pq=u.spr.position;me.position.set(pq.x,pq.y+.5,pq.z)}
async function disparaArmadilha(u,a,como){
 if(!a||a.preso||u.morto||u.hp<=0||dentro(u)||noAr(u)||u.team===a.dono.team)return false;
 var n=B5.tamN(u.fi);if(n<1||n>3)return false;
 log('<b>'+u.name+'</b> '+como+' Armadilha de <b>'+a.dono.name+'</b>.');fx('imobilizar',noChao(a.x,a.z));
 var ok=await salvaguarda(u,'des',a.cd,u.name+' '+como+' Armadilha: salvaguarda de Destreza');
 if(ok){flutua(u,'escapou','#d8d4ee');log('<b>'+u.name+'</b> escapa da corda. A Armadilha foi disparada e ninguém ficou preso: ela se desfaz.');tiraUm(a);return false}
 a.preso=u;
 if(!poeEf(u,'impedido',{fonte:a.dono,armadilha:{cd:a.cd},salva:{atr:'des',cd:a.cd,quando:'fim',nome:'Armadilha'}})){a.preso=null;tiraUm(a);return false}
 criaCorda(a);flutua(u,'pendurad'+oa(u),'#d8b66a');
 log('<b>'+u.name+'</b> é erguid'+oa(u)+' no ar, de cabeça para baixo, a 1 m do chão: impedid'+oa(u)+'. No fim de cada turno repete a Destreza (CD '+a.cd+'); quem o alcança pode usar a ação num teste de Arcanismo (CD '+a.cd+') para soltá-l'+oa(u)+'.');
 return true}
function soltaArmadilha(u){var a=armadilhaDe(u);if(!a)return;if(a.obj){scene.remove(a.obj);a.obj=null}a.preso=null;tiraUm(a);
 if(!u.morto)log('<b>'+u.name+'</b> cai no chão (1 m, sem dano). A Armadilha de '+a.dono.name+' se desfaz.');else log('A Armadilha de '+a.dono.name+' se desfaz.');
 if(u.ef.impedido&&u.ef.impedido.armadilha)delete u.ef.impedido}
/* Teia (etapa 8): quem começa o turno na teia ou entra nela no próprio turno faz Destreza contra a CD de quem conjurou; falhando, fica impedido
   enquanto estiver na teia ou até se soltar (Força, ação). O livro não diz "pela primeira vez no turno": quem sai e entra de novo faz outra; andar de uma
   casa da teia para outra não é entrar. Quem sai da teia (empurrão, teleporte) se solta. A teia deixa a área levemente obscurecida (obscuroPara). */
function entraNaTeia(u,a,de){var t0=teiaEm(de.x,de.z);return ativo===u&&!(t0&&t0.dono===a.dono)}
function teiaEm(x,z){return magicoEm('teia',x,z)}
function teiaDe(o){return acimaDe(o,5)?null:teiaEm(o.x,o.z)}   /* a teia em que a criatura está (estendida no chão, tem 1,5 m de altura: quem levita acima dela não está) */
async function teiaSalva(u,a,como){if(!a||u.morto||u.hp<=0||dentro(u)||u.subterraneo)return false;
 if(u.ef.impedido)return false;
 var ok=await salvaguarda(u,'des',a.cd,u.name+' '+como+' teia: salvaguarda de Destreza');
 if(ok){flutua(u,'escapou','#d8d4ee');return false}
 if(!poeEf(u,'impedido',{fonte:a.dono,conc:true,vinhas:{cd:a.cd,so:1,teia:1}}))return false;
 if(a.dono&&a.dono.conc&&a.dono.conc.zona==='teia'&&a.dono.conc.alvos.indexOf(u)<0)a.dono.conc.alvos.push(u);
 log('<b>'+u.name+'</b> fica pres'+oa(u)+' na teia. Pode usar a ação num teste de Força (CD '+a.cd+') para se soltar.');return true}
function confereTeias(){U.forEach(function(o){var e=o.ef&&o.ef.impedido;if(e&&e.vinhas&&e.vinhas.teia&&!o.morto&&!teiaDe(o)){var c=e.fonte&&e.fonte.conc,dura=c&&c.zona==='teia';if(c&&c.alvos){var ix=c.alvos.indexOf(o);if(ix>=0)c.alvos.splice(ix,1)}tiraEf(o,'impedido',dura?'<b>'+o.name+'</b> sai da teia e fica livre.':'A teia se desfaz: <b>'+o.name+'</b> fica livre.')}})}
/* Teia que queima (etapa 8, 13ª parte). Pelo livro (5etools, 2014): "qualquer cubo de teia exposto ao fogo queima em 1 rodada e causa 2d4 de fogo a quem
   começa o turno no fogo". Exposta ao fogo = o fogo do mapa na casa ou numa vizinha, fogueira mágica na casa, dano de fogo em quem está lá, magia de fogo na área
   ou uma chama aberta encostada (item Queimar a teia). `a.queima` = {r, u}: a rodada e a vez em que pegou fogo. A casa queima por uma rodada inteira, até essa mesma
   vez na rodada seguinte (teiaRodada, logo depois do dano do começo do turno), então todo mundo tem um começo de turno nas chamas; a que pegou no virar da rodada
   (fogo do mapa ao lado; u vazio) queima até o virar seguinte. Ao sumir, passa o fogo às teias vizinhas (pergunta no plano) e solta quem estava preso ali (confereTeias). */
function teiaPega(x,z,porque,noTopo){var a=teiaEm(x,z);if(!a||a.queima)return false;a.queima={r:rodada,u:noTopo?null:ativo};chamasTeia(a);fx('fogo_hit',noChao(x,z));
 log('A teia pega fogo ('+porque+'): queima por uma rodada e fere 2d4 de fogo quem começar o turno nela.','ko');return true}
function chamasTeia(a){if(a.chamas)apagaChamasTeia(a);a.chamas=[[-.22,.12],[.2,.2],[0,-.18]].map(function(o){return fx('chama',noChao(a.x,a.z).add(new T.Vector3(o[0],0,o[1])),{loop:true,tinta:undefined})})}
function apagaChamasTeia(a){(a.chamas||[]).forEach(function(h){if(h&&h.para)h.para()});a.chamas=null}
async function queimaTeia(u){var r=R5.rolar('2d4');fx('fogo_hit',peito(u));
 await mostra({titulo:u.name+' começa o turno na teia em chamas',linhas:[{rot:'Fogo',chips:r.faces.map(function(fc){return {v:fc.v,f:4}}),resto:' = '+r.total+' de fogo',fim:r.total,cls:'dn'}]});
 log('<b>'+u.name+'</b> começa o turno na teia em chamas: 2d4 = '+r.total+' de fogo.');await dano(u,r.total,'fogo',null)}
/* topo = no virar da rodada (rodadaFogo); sem topo = no turno de `ativo` (inicioDeTurno) */
function teiaVenceu(a,topo){var q=a.queima;if(!q||rodada<=q.r)return false;if(rodada>q.r+1)return true;return q.u?!topo&&ORDEM.indexOf(ativo)>=ORDEM.indexOf(q.u):!!topo}
function teiaRodada(topo){var T0=MAGICO.filter(function(a){return a.tipo==='teia'});if(!T0.length)return;
 if(topo)T0.forEach(function(a){if(a.queima)return;var f=Object.keys(FOGO).some(function(k){var q=FOGO[k];return Math.abs(q.x-a.x)<=1&&Math.abs(q.z-a.z)<=1});if(f)teiaPega(a.x,a.z,'o fogo está ao lado',true)});
 var velhas=T0.filter(function(a){return teiaVenceu(a,topo)});if(!velhas.length)return;
 velhas.forEach(function(a){T0.forEach(function(b){if(!b.queima&&Math.abs(a.x-b.x)<=1&&Math.abs(a.z-b.z)<=1)teiaPega(b.x,b.z,'o fogo passa de uma casa de teia para a vizinha',topo)})});
 velhas.forEach(tiraUm);visV++;log('A teia queimada vira cinza ('+velhas.length+' casa'+(velhas.length>1?'s':'')+').','ko');confereTeias();checaVisao()}
/* queimar a teia com a chama da tocha ou da vela: a interação livre do turno, numa casa de teia a 1,5 m (ou a própria) */
function itemQueimaTeia(u,L){if(!(u.luzes||[]).some(function(l){return ABERTA[l.tipo]}))return;
 var cs=MAGICO.filter(function(a){return a.tipo==='teia'&&!a.queima&&R5.dist(u.x,u.z,a.x,a.z)<=1}).map(function(a){return chave(a.x,a.z)});if(!cs.length)return;var livre=!!u.interacao;
 L.push(item('Queimar a teia','chama aberta · '+cs.length+' casa'+(cs.length>1?'s':''),livre&&maosLivres(u)>=0,function(){entraModo({tipo:'casa',nome:'Queimar a teia',casas:cs,msg:'Qual casa de teia '+u.name+' acende com a chama?',prevCasa:function(){return 'a teia pega fogo (2d4 de fogo a quem começar o turno nela; some em 1 rodada)'},
  faz:function(x,z){u.interacao=false;fx('chama',pes(u));teiaPega(x,z,u.name+' encosta a chama');menu()}})},livre?'Interação com um objeto (grátis uma vez por turno): a chama aberta acende a teia.':'A interação com um objeto já foi usada neste turno.',{sec:'Movimento',custo:'l',ic:'fogo'}))}
/* Raio Lunar (etapa 8, 13ª parte): com a ação, quem conjurou move o raio até 18 m (60 pés) em qualquer direção. Quem fica dentro dele por causa do movimento entra na
   área: Constituição, uma vez por turno (o mesmo `pegou` das casas). Quem já estava na área e continua nela não repete. */
function luaDe(u){return MAGICO.filter(function(a){return a.zd&&a.tipo==='lua'&&a.dono===u})}
function luaCasas(u){var c=u.conc&&u.conc.magia==='raio-lua'&&u.conc.centro;if(!c||!luaDe(u).length)return [];var r=[];
 for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(!(x===c[0]&&z===c[1])&&R5.dist(c[0],c[1],x,z)*R5.PE_CASA<=60&&chaoZona([x,z]))r.push(chave(x,z));return r}
async function moveLua(u,x,z){var L=luaDe(u);if(!L.length)return;var t=L[0],mg=mgDe(u,'raio-lua'),cel=celulas(u,mg,[x,z]).filter(chaoZona),antes=L.map(function(c){return [c.x,c.z]});
 L.forEach(tiraUm);
 cel.forEach(function(q,i){var a={tipo:'lua',zd:1,x:q[0],z:q[1],dono:u,cd:t.cd,dano:t.dano,tipoD:t.tipoD,salv:t.salv,metade:t.metade,nome:t.nome,lugar:t.lugar,fx:t.fx,tinta:t.tinta,pegou:t.pegou};MAGICO.push(a);decalMagico(a);setTimeout(function(){fx(t.fx,noChao(q[0],q[1]),{tinta:t.tinta})},i*40)});
 u.conc.centro=[x,z];visV++;checaVisao();await espera(450);
 var novos=pegosZona(u,cel,false).filter(function(o){return !antes.some(function(q){return q[0]===o.x&&q[1]===o.z})});
 log('<b>'+u.name+'</b> move o Raio Lunar'+(novos.length?': '+nomes(novos)+' fica'+(novos.length>1?'m':'')+' na luz.':'.'));
 if(AREA_SURGE_FERE)for(var i=0;i<novos.length;i++)await tocaZona(novos[i],'fica na',true)}
/* Agulha Mental (etapa 8): concentração de até 1 hora, mesmo que o alvo passe. Quem falha na Sabedoria é rastreado: quem conjurou sempre sabe onde ele está,
   ele não consegue se esconder de quem conjurou, e a invisibilidade dele não vale contra quem conjurou (`rastreadoPor`, em `ve`, `vistoPor`, `vantagemDe`, `ocultoDe`). */
function rastreiaCravo(u,mg,id,alvo,ok){iniciaConc(u,id,'rastreado',[]);
 if(ok||alvo.morto)return;
 if(poeEf(alvo,'rastreado',{fonte:u,conc:true},true)){u.conc.alvos.push(alvo);revela(alvo,'<b>'+alvo.name+'</b> não consegue mais se esconder de '+u.name+'.',u);
  flutua(alvo,'rastreado','#ffb0e8');log('<b>'+u.name+'</b> sabe onde <b>'+alvo.name+'</b> está enquanto durar a Agulha Mental: '+(alvo.ef.invisivel?'a invisibilidade dele não vale contra '+u.name+'; ':'')+'ele não consegue se esconder de '+u.name+'.');checaVisao();painel(alvo)}}
/* Aprimorar Habilidade (etapa 8): os seis benefícios do livro; a vantagem entra em `motivosTeste`, os PV temporários do Urso em `aprimora` (com dono, `pvtDe`), a queda do Gato em `quedaLeve` */
var APRIM={con:{n:'Resistência do Urso',b:'Urso',m:' (e 2d6 PV temporários)',ic:'coracao',extra:' e 2d6 PV temporários'},for:{n:'Força do Touro',b:'Touro',ic:'punho',extra:' (e carga dobrada, fora do combate)'},des:{n:'Graça do Gato',b:'Gato',m:' (e nenhum dano em queda de até 6 m)',ic:'disparada',extra:' e sem dano em quedas de até 6 m'},car:{n:'Esplendor da Águia',b:'Águia',ic:'sol',extra:''},int:{n:'Astúcia da Raposa',b:'Raposa',ic:'olho',extra:''},sab:{n:'Sabedoria da Coruja',b:'Coruja',ic:'mira',extra:' (Percepção passiva +5)'}};
function graxaEm(x,z){return MAGICO.filter(function(a){return a.tipo==='graxa'&&a.x===x&&a.z===z})[0]||null}
async function escorrega(u,a,como){if(u.morto||dentro(u)||noAr(u)||u.ef.caido)return false;var tk=rodada+':'+turnoI;
 if(como==='entra na'){if(a.pegou.get(u)===tk)return false;a.pegou.set(u,tk)}
 var ok=await salvaguarda(u,'des',a.cd,u.name+' '+como+' graxa: salvaguarda de Destreza');
 if(!ok){poeEf(u,'caido',{});flutua(u,'escorregou','#c9b080');log(u.name+' escorrega na graxa e cai.');return true}return false}
/* Arma Espiritual, Lâmina Flamejante e Esfera Flamejante (etapa 8): magias que o conjurador volta a usar nos turnos seguintes */
function espiritoDe(u){return MAGICO.filter(function(a){return a.tipo==='armaesp'&&a.dono===u})[0]||null}
function esferaDe(u){return MAGICO.filter(function(a){return a.tipo==='esfera'&&a.dono===u})[0]||null}
function juntoDe(u,p){return inimigos(u).filter(function(o){return !o.morto&&o.hp>0&&!dentro(o)&&!ocultoDe(o,u.team)&&((p.x===o.x&&p.z===o.z)||R5.adjacente(p,o,H(p.x,p.z),altura(o)))})}
async function alvoJunto(cand,titulo,msg){return cand.length===1?cand[0]:await escolheAlvoR(cand,titulo,msg)}
async function golpeEspirito(u,a){var cand=juntoDe(u,a);if(!cand.length){log('A Arma Espiritual de '+u.name+' não tem inimigo a 1,5 m para atacar.');return}
 var t=await alvoJunto(cand,'Arma Espiritual','Quem a arma ataca?');if(!t)return;var cj=cjDe(u,'arma-espiritual'),m=R5.mod(u.fi.atr[cj.atr]);
 await atacar(u,t,{nome:'Arma Espiritual',dano:a.dano+(m>0?'+'+m:m<0?String(m):''),tipo:'energia',magia:1,atk:cj.ataque,impacto:'arcano_hit',impTinta:'#ffd870'},{origem:{x:a.x,z:a.z}})}
/* Toque Vampírico (etapa 9): quem conjurou recupera metade do dano necrótico causado; com a ação, repete o ataque enquanto concentra */
/* Mortalha Espiritual: o inimigo que quem conjurou vê e que começa o turno a até 3 m dele anda 3 m a menos até o próximo turno de quem conjurou */
function mortalhaFreia(u){U.forEach(function(c){if(c===u||!c.ef.mortalha||c.team===u.team||!consciente(c)||dentro(u)||R5.distPes3(c,u,altura(c),altura(u))>10||!ve(c,u))return;
 u.ef.lento={fonte:c,ate:{u:c,quando:'inicio'}};flutua(u,'lent'+oa(u),'#c8b0ff');log('Os espíritos da Mortalha de <b>'+c.name+'</b> freiam <b>'+u.name+'</b>: 3 m a menos de deslocamento.')})}
function curaVampirica(u,causado){var q=Math.floor((causado||[]).reduce(function(s,p){return s+(p.tipo==='necrótico'?p.q:0)},0)/2);if(q>0&&u.hp>0){fx('cura',peito(u));log('<b>'+u.name+'</b> drena a vida: recupera '+q+' PV (metade do dano necrótico).');cura(u,q,u)}}
async function golpeVampiro(u){var c=u.conc;if(!c||c.efeito!=='vampirico')return;var cand=juntoDe(u,u);if(!cand.length)return;var t=await alvoJunto(cand,'Toque Vampírico','Quem você toca?');if(!t)return;gastaAcao(u);
 var r=await atacar(u,t,{nome:'Toque Vampírico',dano:c.dano||'3d6',tipo:'necrótico',magia:1,atk:cjDe(u,'toque-vampirico').ataque,impacto:'arcano_hit'});if(r&&r.acerto)curaVampirica(u,r.causado)}
async function golpeLamina(u){var cand=juntoDe(u,u),e=u.ef.laminaFogo;if(!e||!cand.length)return;var t=await alvoJunto(cand,'Lâmina Flamejante','Quem você ataca?');if(!t)return;gastaAcao(u);
 await atacar(u,t,{nome:'Lâmina Flamejante',dano:e.dano,tipo:'fogo',magia:1,atk:cjDe(u,'lamina-flamejante').ataque,impacto:'fogo_hit'})}
async function esferaQueima(o,a,como){if(o.morto||o.hp<=0||dentro(o))return;fx('fogo_hit',peito(o));
 var ok=await salvaguarda(o,'des',a.cd,o.name+': salvaguarda de Destreza contra a Esfera Flamejante');var r=R5.rolar(a.dano),q=ok?Math.floor(r.total/2):r.total;
 await mostra({titulo:'Esfera Flamejante → '+o.name,linhas:[{rot:'Dano',chips:r.faces.map(function(f){return {v:f.v,f:f.f}}),resto:' = '+r.total+' fogo'+(ok?' (passou: metade, '+q+')':''),fim:q,cls:'dn'}]});
 log('<b>'+o.name+'</b> '+como+' Esfera Flamejante'+(ok?', passa na salvaguarda e sofre metade':'')+': '+q+' de dano de fogo.');await dano(o,q,'fogo',a.dono)}
function casaBola(x,z){var t=M[x][z];return !!(t.walk&&!t.water&&!t.tree&&!t.barrel)}
async function moveEsfera(u,a,x,z){var o=occ(x,z);
 if(!o){a.x=x;a.z=z;log('<b>'+u.name+'</b> rola a Esfera Flamejante.');teiaPega(x,z,'a Esfera Flamejante');checaVisao();return}
 var melhor=null,md=99;for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){var cx=o.x+dx,cz=o.z+dz;if((!dx&&!dz)||cx<0||cz<0||cx>=V.COLS||cz>=V.ROWS||!casaBola(cx,cz)||occ(cx,cz))continue;var d=Math.abs(cx-a.x)+Math.abs(cz-a.z);if(d<md){md=d;melhor=[cx,cz]}}
 if(melhor){a.x=melhor[0];a.z=melhor[1];teiaPega(a.x,a.z,'a Esfera Flamejante')}checaVisao();await esferaQueima(o,a,'é atingido pela')}
/* ===== Etapa 8, 8ª parte: Espírito Curativo, Redemoinho de Poeira e Lufada de Vento ===== */
function espiritoDe2(u){return MAGICO.filter(function(a){return a.tipo==='espirito'&&a.dono===u})[0]||null}
function redemoinhoDe(u){return MAGICO.filter(function(a){return a.tipo==='redemoinho'&&a.dono===u})[0]||null}
function ventoDe(u){return MAGICO.filter(function(a){return a.tipo==='vento'&&a.dono===u})[0]||null}
function pseudoEmp(d,x,z){return {x:x,z:z,team:d.team,name:d.name,i:d.i,alt:d.alt}}
function casaMovel(x,z){var t=M[x][z];return !!(t.walk&&!t.water&&!t.tree&&!t.barrel)}
/* Espírito Curativo: quem conjurou ou uma criatura que ele vê entra na casa do espírito (primeira vez no turno) ou começa o turno nela: +1d6 PV (sem ação).
   Constructos e mortos-vivos não são curados. Cada cura gasta um uso (1 + modificador de conjuração, no mínimo 2); acabados os usos o espírito some e a magia acaba. */
async function espiritoCura(o,como){if(o.morto||dentro(o)||acimaDe(o,5))return;var as=MAGICO.filter(function(a){return a.tipo==='espirito'&&a.x===o.x&&a.z===o.z&&a.usos>0});
 for(var i=0;i<as.length;i++){var a=as[i],d=a.dono;if(!d||d.morto||o.morto||o.team!==d.team)continue;   /* "você pode fazer o espírito curar": é escolha de quem conjurou, então o outro lado não é curado nem gasta um uso */
  if(o!==d&&!ve(d,o))continue;if(o.fi.mortoVivo||o.fi.constructo){log('O espírito de <b>'+d.name+'</b> não cura '+o.name+' (morto-vivo ou constructo).');continue}
  var tk=rodada+':'+turnoI;if(a.vez.get(o)===tk)continue;a.vez.set(o,tk);   /* uma cura por turno (o caído que se levanta no começo do turno não é curado duas vezes) */
  if(o.hp>=o.hpMax||o.ef.semCura)continue;   /* quem está inteiro (ou não pode recuperar PV) não gasta um uso */
  var r=R5.rolar(a.dado);a.usos--;fx('cura',peito(o),{tinta:'#a8f0b8'});
  log('O espírito curativo de <b>'+d.name+'</b> cura <b>'+o.name+'</b>: '+r.total+' PV ('+a.dado+' = '+r.total+'). '+(a.usos>0?'Restam '+a.usos+' cura'+(a.usos>1?'s':'')+'.':'Era a última cura: o espírito some.'));
  cura(o,curaMax(o,r,r.total+maisVida(d,(d.conc&&d.conc.circ)||2),d),d);
  if(a.usos<=0){tiraMagico(d,'espirito');if(d.conc&&d.conc.magia===a.id)fimConc(d,'o espírito curativo acabou')}}}
/* Redemoinho de Poeira: quem termina o turno a 1,5 m faz Força: falhando, 1d8 contundente e é empurrado 3 m para longe; passando, metade e fica */
async function redemoinhoGira(o,a){if(o.morto||o.hp<=0||dentro(o))return;fx('estrondo',peito(o),{tinta:'#d8c090'});
 var ok=await salvaguarda(o,'for',a.cd,o.name+': salvaguarda de Força contra o Redemoinho de Poeira');var r=R5.rolar(a.dano),q=ok?Math.floor(r.total/2):r.total;
 await mostra({titulo:'Redemoinho de Poeira → '+o.name,linhas:[{rot:'Dano',chips:r.faces.map(function(f){return {v:f.v,f:f.f}}),resto:' = '+r.total+' contundente'+(ok?' (passou: metade, '+q+')':''),fim:q,cls:'dn'}]});
 log('<b>'+o.name+'</b> termina o turno junto do Redemoinho de Poeira'+(ok?', passa na salvaguarda e sofre metade':'')+': '+q+' de dano contundente.');
 await dano(o,q,'contundente',a.dono);
 /* para longe do redemoinho; quem terminou o turno dentro dele é jogado para trás */
 var den=o.x===a.x&&o.z===a.z;if(!ok&&!o.morto&&o.hp>0)await empurraCasas(pseudoEmp(a.dono,a.x+(den?o.f[0]:0),a.z+(den?o.f[1]:0)),o,2,'O redemoinho')}
/* passando por areia, poeira ou terra solta (dirtTop, ou a terra de Moldar a Terra e Tremor de Terra), o redemoinho levanta uma nuvem de 3 m de raio em volta dele,
   densamente obscurecida, até o começo do próximo turno de quem conjurou (`poeira` em NUVENS; sai em venceMagico e em fimConc) */
function terraSolta(x,z){return M[x][z].top==='dirtTop'||!!magicoEm('terra',x,z)}
function levantaPoeira(u,a,x0,z0){var n=Math.max(1,Math.abs(a.x-x0),Math.abs(a.z-z0)),sujo=false;for(var i=0;i<=n;i++)if(terraSolta(Math.round(x0+(a.x-x0)*i/n),Math.round(z0+(a.z-z0)*i/n)))sujo=true;
 tiraPoeira(u);if(!sujo)return false;NUVENS.push({x:a.x,z:a.z,raio:10,fim:rodada+2,dono:u,nevoa:1,poeira:1,turno:u.turnoNum});visV++;fx('nevoa',noChao(a.x,a.z),{tinta:'#d8b888'});
 log('O redemoinho levanta terra solta: uma nuvem de poeira de '+R5.m(10)+' de raio tapa a visão até o próximo turno de '+u.name+'.');return true}
function tiraPoeira(u){var n=NUVENS.length;NUVENS=NUVENS.filter(function(nv){return !(nv.poeira&&nv.dono===u)});if(NUVENS.length!==n)visV++;return NUVENS.length!==n}
function moveRedemoinho(u,a,x,z){var x0=a.x,z0=a.z;a.x=x;a.z=z;log('<b>'+u.name+'</b> move o redemoinho de poeira.');levantaPoeira(u,a,x0,z0);checaVisao()}
function juntoRedemoinho(u){return MAGICO.filter(function(a){return a.tipo==='redemoinho'&&R5.dist(a.x,a.z,u.x,u.z)*R5.PE_CASA<=5&&Math.abs(H(a.x,a.z)-altura(u))<=1.5})}
/* Lufada de Vento: linha de 18 m por 4,5 m (3 casas, decisão do Gabriel; o livro diz 3 m) que sai de quem conjurou, na direção escolhida (muda com a ação bônus). */
function ventoCels(a){var d=a.dono;if(!d||d.morto)return [];a.x=d.x;a.z=d.z;return celulas(d,MG['lufada-vento'],[d.x+a.v[0],d.z+a.v[1]])}
function ventoEm(x,z){return MAGICO.filter(function(a){return a.tipo==='vento'&&ventoCels(a).some(function(q){return q[0]===x&&q[1]===z})})[0]||null}
function dirVento(a){var l=Math.hypot(a.v[0],a.v[1])||1,an=Math.round(Math.atan2(a.v[1],a.v[0])/(Math.PI/4))*Math.PI/4;return [Math.round(Math.cos(an)),Math.round(Math.sin(an))]}
/* andar contra a Lufada de Vento: quem está na linha gasta mais 1,5 m em cada 1,5 m que o aproxima de quem conjurou (u.vento em R5.caminhos) */
function custoVento(u){var as=MAGICO.filter(function(a){return a.tipo==='vento'&&a.dono&&!a.dono.morto});if(!as.length)return null;var cs=as.map(function(a){return {d:a.dono,c:ventoCels(a)}});
 return function(ax,az,bx,bz){return cs.some(function(v){return v.c.some(function(q){return q[0]===ax&&q[1]===az})&&R5.dist(bx,bz,v.d.x,v.d.z)<R5.dist(ax,az,v.d.x,v.d.z)})}}
/* terreno difícil da área toda, inclusive para quem voa (u.dificil em R5.caminhos): o Vento Protetor de outra criatura e o vazio da Fome de Hadar */
function dificilArea(u){var v=ventoProtDe().some(function(o){return o!==u}),h=MAGICO.some(function(a){return a.hadar}),vn=noAr(u)?[]:U.filter(function(o){return o.team!==u.team&&o.ef.furiaB&&o.ef.furiaB.surto===7&&consciente(o)});   /* "the ground within 15 feet of you": quem voa passa por cima */return v||h||vn.length?function(x,z){return vn.some(function(o){return R5.dist(o.x,o.z,x,z)*R5.PE_CASA<=15})||(v&&!!ventoProtEm(x,z,u))||(h&&MAGICO.some(function(a){return a.hadar&&a.x===x&&a.z===z}))}:null}
/* só quem começa o turno na linha faz a salvaguarda (livro de 2014): entrar nela andando ou empurrado não pede nada */
async function ventoToca(u,como){if(!u||u.morto||u.hp<=0||dentro(u))return;var as=MAGICO.filter(function(a){return a.tipo==='vento'&&Math.abs(altura(u)-altura(a.dono))*R5.PE_NIVEL<=10&&ventoCels(a).some(function(q){return q[0]===u.x&&q[1]===u.z})});
 for(var i=0;i<as.length;i++){var a=as[i];if(u.morto)return;var ok=await salvaguarda(u,'for',a.cd,u.name+': salvaguarda de Força contra a Lufada de Vento');
  if(ok){flutua(u,'aguentou','#d8d4ee');log('<b>'+u.name+'</b> '+como+' a Lufada de Vento e aguenta firme.');continue}
  var dv=dirVento(a);flutua(u,'empurrado','#cfe8ff');log('<b>'+u.name+'</b> '+como+' a Lufada de Vento, falha na salvaguarda e é empurrad'+oa(u)+' 4,5 m ao longo da linha.');
  await empurraCasas(pseudoEmp(a.dono,u.x-dv[0],u.z-dv[1]),u,3,'O vento')}}
/* Lufada de Vento: dispersa o gás e apaga o fogo do mapa, as tochas e as velas da linha; cada lanterna (chama protegida) tem 50% de chance de apagar.
   Vento Protetor (soPequenas): só as chamas do tamanho de uma tocha ou menores, e a névoa é barrada em naNuvem */
function ventoApaga(a,area,soPequenas,semLanterna){var cel=area||ventoCels(a),na=function(x,z){return cel.some(function(q){return q[0]===x&&q[1]===z})},n=0,tirou=0;
 if(!soPequenas)Object.keys(FOGO).filter(function(k){var f=FOGO[k];return na(f.x,f.z)}).forEach(function(k){apaga(k);n++});
 n+=apagaExpostas(na,soPequenas||semLanterna?null:function(){return R5.d(2)===1});if(!soPequenas)tirou=dispersaNevoa(cel);
 if(n||tirou){visV++;log('O vento '+[tirou?'limpa o ar (névoa, fumaça) de '+tirou+' casa'+(tirou>1?'s':''):'',n?'apaga '+n+' chama'+(n>1?'s':'')+' exposta'+(n>1?'s':''):''].filter(Boolean).join(' e ')+'.')}}
/* ===== Etapa 8, 9ª parte: Garra Terrena de Maximilian, Lâmina Sombria e Vento Protetor ===== */
/* Lâmina Sombria: uma arma de verdade na ficha enquanto a concentração dura (mesmo caminho dos outros ataques). Acuidade: o melhor entre Força e Destreza */
function poeLamina(u,dado){var m=Math.max(R5.mod(u.fi.atr.for),R5.mod(u.fi.atr.des)),mel=u.fi.armas.filter(function(a){return !a.distancia&&a.anim})[0];
 var a={id:'lamina-sombria',nome:'Lâmina Sombria',alcance:5,ataque:(u.fi.prof||0)+m,dano:dado+(m>0?'+'+m:m<0?String(m):''),tipo:'psíquico',anim:(mel||u.fi.armas[0]||{}).anim,leve:1,sutil:1,arremesso:[20,60],sombria:1};a.danoOff=dado+(m&&(m<0||u.fi.estiloDuas)?(m>0?'+':'')+m:'');
 if(u.largadas)delete u.largadas[a.id];u.fi=Object.assign({},u.fi,{armas:[a].concat(u.fi.armas.filter(function(w){return w.id!==a.id}))})}
function tiraLamina(u){u.fi=Object.assign({},u.fi,{armas:u.fi.armas.filter(function(w){return w.id!=='lamina-sombria'})});if(u.largadas)delete u.largadas['lamina-sombria'];if(u.ultArma&&u.ultArma.id==='lamina-sombria')u.ultArma=null}
function trevaEm(x,z){return NUVENS.some(function(n){return n.treva&&n.fim>rodada&&R5.dist(n.x,n.z,x,z)*R5.PE_CASA<=n.raio&&!(n.fora&&n.fora[x+','+z])})}
function laminaSumiu(u){return !!(u.ef.laminaSombria&&u.largadas&&u.largadas['lamina-sombria'])}
/* Vento Protetor: 3 m em volta de quem conjurou, anda junto */
function ventoProtArea(o,x,z,alt){return R5.dist(o.x,o.z,x,z)*R5.PE_CASA<=10&&Math.abs((alt==null?H(x,z):alt)-altura(o))*R5.PE_NIVEL<=10}
function ventoProtDe(){return typeof U==='undefined'||!U?[]:U.filter(function(o){return !o.morto&&o.ef.ventoProt})}
function ventoProtEm(x,z,fora,alt){return ventoProtDe().filter(function(o){return o!==fora&&ventoProtArea(o,x,z,alt)})[0]||null}
/* o tiro "entra ou sai" do vento: um dentro e o outro fora, ou os dois fora com a linha passando por dentro */
function ventoCruza(a,b){return ventoProtDe().some(function(w){var ia=ventoProtArea(w,a.x,a.z,altura(a)),ib=ventoProtArea(w,b.x,b.z,altura(b));if(ia!==ib)return true;if(ia)return false;
  var dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))*2);for(var i=1;i<n;i++){var t=i/n;if(ventoProtArea(w,Math.round(a.x+dx*t),Math.round(a.z+dz*t)))return true}return false})}
/* enquanto sopram, os dois ventos apagam o que chega à área deles (a sorte das lanternas é só ao conjurar e ao mudar a direção); chamado em checaVisao */
function ventosApagam(){granizoApaga();(MAGICO||[]).filter(function(a){return a.tipo==='vento'}).forEach(function(a){ventoApaga(a,null,false,true)});ventoProtDe().forEach(function(o){var cel=[];for(var x=Math.max(0,o.x-2);x<=Math.min(V.COLS-1,o.x+2);x++)for(var z=Math.max(0,o.z-2);z<=Math.min(V.ROWS-1,o.z+2);z++)if(ventoProtArea(o,x,z))cel.push([x,z]);ventoApaga(null,cel,true)})}
/* apaga as chamas expostas das casas (o fogo no mapa, tochas e velas); devolve quantas. A Tempestade de Granizo, enquanto dura, e o Maremoto */
function apagaChamas(cel){var na={},n=0;cel.forEach(function(q){na[q[0]+','+q[1]]=1});Object.keys(FOGO).filter(function(k){var f=FOGO[k];return na[f.x+','+f.z]}).forEach(function(k){apaga(k);n++});return n+apagaExpostas(function(x,z){return !!na[x+','+z]})}
function granizoApaga(){var cel=(MAGICO||[]).filter(function(a){return a.tipo==='granizo'}).map(function(a){return [a.x,a.z]});if(!cel.length)return;var n=apagaChamas(cel);if(n)visV++;if(n)log('A tempestade de granizo apaga '+n+' chama'+(n>1?'s':'')+' exposta'+(n>1?'s':'')+'.')}
/* Garra Terrena: a mão fica numa casa e segura uma criatura a 1,5 m dela */
function garraDe(u){return MAGICO.filter(function(a){return a.tipo==='garra'&&a.dono===u})[0]||null}
function garraPreso(a){var o=a&&a.preso,e=o&&o.ef.impedido;return e&&e.vinhas&&e.vinhas.garra&&e.fonte===a.dono&&!o.morto?o:null}
function garraAlcanca(a,o){return !o.morto&&!dentro(o)&&R5.dist(o.x,o.z,a.x,a.z)<=1&&Math.abs(H(a.x,a.z)-altura(o))*R5.PE_NIVEL<=5}
function garraAlvos(a){var d=a.dono;return U.filter(function(o){return o!==d&&o.hp>0&&o!==garraPreso(a)&&garraAlcanca(a,o)&&ve(d,o)&&!ocultoDe(o,d.team)}).sort(function(p,q){return (p.team===d.team)-(q.team===d.team)})}
function garraSolta(a,msg){var o=garraPreso(a),d=a.dono,c=d.conc;a.preso=null;if(!o)return;if(c&&c.alvos){var i=c.alvos.indexOf(o);if(i>=0)c.alvos.splice(i,1)}tiraEf(o,'impedido',msg||'A garra solta <b>'+o.name+'</b>.')}
function confereGarras(){U.forEach(function(o){var e=o.ef&&o.ef.impedido;if(!e||!e.vinhas||!e.vinhas.garra||o.morto)return;var a=garraDe(e.fonte);if(a&&a.preso===o&&garraAlcanca(a,o))return;
  var c=e.fonte&&e.fonte.conc;if(c&&c.alvos){var i=c.alvos.indexOf(o);if(i>=0)c.alvos.splice(i,1)}if(a&&a.preso===o)a.preso=null;tiraEf(o,'impedido',a?'<b>'+o.name+'</b> sai do alcance da garra e fica livre.':'A garra de terra se desfaz: <b>'+o.name+'</b> fica livre.')})}
async function garraDano(a,o,ok,como){var r=R5.rolar(a.dano),q=ok?Math.floor(r.total/2):r.total;fx('estrondo',peito(o),{tinta:'#c8a070'});
 await mostra({titulo:'Garra Terrena → '+o.name,linhas:[{rot:'Dano',chips:r.faces.map(function(f){return {v:f.v,f:f.f}}),resto:' = '+r.total+' contundente'+(ok?' (passou: metade, '+q+')':''),fim:q,cls:'dn'}]});
 log('A garra de terra '+como+' <b>'+o.name+'</b>: '+q+' de dano contundente.');await dano(o,q,'contundente',a.dono)}
async function garraAgarra(a,o){var ok=await salvaguarda(o,'for',a.cd,o.name+': salvaguarda de Força contra a Garra Terrena');
 if(ok){flutua(o,'escapou','#e8d0a0');log('<b>'+o.name+'</b> escapa da garra de terra.');return}
 await garraDano(a,o,false,'agarra');var d=a.dono;if(o.morto||o.hp<=0||o.ef.impedido||garraDe(d)!==a||!garraAlcanca(a,o))return;
 a.preso=o;if(!poeEf(o,'impedido',{fonte:d,conc:true,vinhas:{cd:a.cd,so:1,garra:1}})){a.preso=null;return}
 if(d.conc&&d.conc.zona==='garra'&&d.conc.alvos.indexOf(o)<0)d.conc.alvos.push(o);
 log('<b>'+o.name+'</b> fica impedid'+oa(o)+' pela garra. Pode usar a ação num teste de Força (CD '+a.cd+') para se soltar.')}
async function garraEsmaga(a){var o=garraPreso(a);if(!o)return;var ok=await salvaguarda(o,'for',a.cd,o.name+': salvaguarda de Força contra o esmagamento');await garraDano(a,o,ok,'esmaga')}
/* a garra pega um inimigo; só com aliados por perto, pergunta (a primeira opção é não agarrar ninguém) */
async function garraEscolhe(a){var c=garraAlvos(a),ini=c.filter(function(o){return o.team!==a.dono.team});if(ini.length)return await alvoJunto(ini,'Garra Terrena','Quem a garra agarra?');if(!c.length)return null;
 return await escolheOpcaoR('Garra Terrena','Só há aliados a 1,5 m da mão. Agarrar algum?',[{v:null,rot:'Ninguém'}].concat(c.map(function(o){return {v:o,rot:o.name}})))}
async function garraOutra(a){var o=await garraEscolhe(a);if(!o)return false;garraSolta(a);await garraAgarra(a,o);return true}
/* ===== Etapa 8, 10ª parte: Coroa da Loucura, Acalmar Emoções e Pirotecnia ===== */
/* Coroa da Loucura: no começo do turno (antes de andar), o enfeitiçado usa a ação num ataque corpo a corpo contra quem o conjurador escolher, se alcançar alguém */
async function coroaAtaca(u){var e=u.ef.enfeiticado,d=e&&e.coroa&&e.fonte;if(!d||d.morto||u.morto||u.hp<=0||!u.acao||!podeAgir(u))return;
 var arma=null,alvos=U.filter(function(o){if(o===u||o===d||o.morto||o.hp<=0||ocultoDe(o,d.team))return false;return u.fi.armas.concat([desarmadoDe(u)]).some(function(a){return !a.distancia&&!a.semDano&&!a.magia&&temArma(u,a)&&alcanca(u,o,a)})});
 if(!alvos.length){log('<b>'+u.name+'</b> está sob a Coroa da Loucura, mas não alcança ninguém.');return}
 var t;if(d.team!=='a'&&auto)t=alvos.filter(function(o){return o.team!==d.team})[0]||null;
 else{var i=await escolheOpcaoR('Coroa da Loucura','Quem '+u.name+' ataca, por ordem de '+d.name+'?',alvos.map(function(o,k){return {v:k,rot:o.name,ic:'espada'}}).concat([{v:-1,rot:'Ninguém'}]));t=alvos[i]||null}
 if(!t)return;arma=u.fi.armas.concat([desarmadoDe(u)]).filter(function(a){return !a.distancia&&!a.semDano&&!a.magia&&temArma(u,a)&&alcanca(u,t,a)})[0];
 u.acao=false;log('<b>'+u.name+'</b>, enlouquecid'+oa(u)+' pela coroa, ataca <b>'+t.name+'</b>.');await atacar(u,t,arma)}
/* quem conjurou gasta a ação em cada turno seguinte, ou a magia acaba */
function coroaMantem(u){var c=u.conc;if(c&&c.magia==='coroa-loucura'&&c.mantida!==u.turnoNum)fimConc(u,'não usou a ação para manter a coroa')}
/* Acalmar Emoções: indiferença (não ataca o lado de quem conjurou) até ser ferido ou ver um amigo ferido */
function indiferente(a,o){var e=a.ef.calmo;return !!(e&&e.ind&&e.fonte&&o.team===e.fonte.team)}
function quebraCalma(ferido){U.forEach(function(o){var e=o.ef.calmo;if(!e||!e.ind||o.morto)return;if(o===ferido||(o.team===ferido.team&&ve(o,ferido)&&linhaDeVisao(o,ferido)))tiraEf(o,'calmo','<b>'+o.name+'</b> '+(o===ferido?'é ferido':'vê um amigo ferido')+': a calma acaba.')})}
/* ===== Etapa 8, 11ª parte: Força Fantasmagórica, Alterar-se e Chama Contínua ===== */
/* a ameaça fere no turno de quem conjurou (a partir do turno seguinte); o alvo usa a ação em Investigação para perceber que é ilusão */
async function fantasmaFere(u){var c=u.conc;if(!c||c.magia!=='forca-fantasma')return;for(var i=0;i<c.alvos.length;i++){var o=c.alvos[i],e=o.ef.fantasma;if(!e||!e.ameaca||o.morto||o.hp<=0)continue;
  var r=R5.rolar('1d6');fx('arcano_hit',peito(o),{tinta:'#c08aff'});log('A força fantasmagórica fere <b>'+o.name+'</b>: '+r.total+' de dano psíquico.');await dano(o,r.total,'psíquico',u)}}
async function examinaIlusao(u){var e=u.ef.fantasma;if(!e)return;var b=perDe(u,'investigacao'),r=rolaTeste(u,'int'),tot=r.v+b,ok=tot>=e.cd,d=e.fonte;
 await mostra({titulo:u.name+' examina a ilusão',linhas:[{rot:'Investigação',chips:chipsD20(r),resto:R5.sinal(b)+' = '+tot+' contra CD '+e.cd,fim:ok?'percebeu':'acredita',cls:ok?'ok':'no'}]});
 log('<b>'+u.name+'</b> examina o que vê: Investigação '+txtTeste(u,r,'investigacao',b)+' contra CD '+e.cd+' → '+(ok?'percebe que é ilusão':'continua acreditando')+'.');
 if(ok){if(d&&d.conc&&d.conc.magia==='forca-fantasma')fimConc(d,'viu a ilusão ser descoberta');else tiraEf(u,'fantasma')}}
/* Alterar-se: muda a própria ficha (arma natural ou nado); refeito do efeito depois de desfazer uma jogada, como a Lâmina Sombria */
function alteraFicha(u,modo){var base='nadoBase' in u.fi?u.fi.nadoBase:u.fi.nado,fi=Object.assign({},u.fi,{armas:u.fi.armas.filter(function(w){return w.id!=='garras'}),nado:base,nadoBase:base});
 if(modo==='aqua')fi.nado=Math.max(base||0,fi.desloc);
 if(modo==='garras'){var f=R5.mod(fi.atr.for),mel=fi.armas.filter(function(a){return !a.distancia&&a.anim})[0];fi.armas=fi.armas.concat([{id:'garras',nome:'Armas naturais',alcance:5,ataque:(fi.prof||0)+f+1,dano:'1d6'+(f+1>0?'+'+(f+1):f+1<0?String(f+1):''),tipo:'cortante',anim:(mel||fi.armas[0]||{}).anim,desarmado:1,mag:1}])}
 u.fi=fi}
var FORMAS_ALT={aqua:{rot:'Adaptação aquática (nadar)',ic:'recua',txt:'guelras e membranas: respira na água e nada no deslocamento normal'},garras:{rot:'Armas naturais (1d6, +1)',ic:'espada',txt:'garras: ataque desarmado de 1d6, mágico, com +1'},rosto:{rot:'Mudar a aparência',ic:'olho',txt:'muda de rosto e voz (só narrativa)'}};
async function escolheForma(u){var at=u.ef.alterar&&u.ef.alterar.modo;var k=await escolheOpcaoR('Alterar-se','Que forma?',Object.keys(FORMAS_ALT).filter(function(k){return k!==at}).map(function(k){return {v:k,rot:FORMAS_ALT[k].rot,ic:FORMAS_ALT[k].ic}}));
 u.ef.alterar.modo=k;alteraFicha(u,k);fx('reforco',pes(u),{tinta:TINTA.alterar});flutua(u,FORMAS_ALT[k].rot.split(' (')[0].toLowerCase(),TINTA.alterar);log('<b>'+u.name+'</b> se transforma: '+FORMAS_ALT[k].txt+'.');painel(u)}
/* ===== Etapa 8, 12ª parte: Invocar Fera (Tasha): o Espírito Bestial, na forma do ar (águia), da terra (lobo) ou da água (tubarão).
   A da água só respira na água, mas prende a respiração por 4 minutos (1 + Constituição): numa luta não muda nada, então fica só no texto ===== */
var FORMAS_FERA={terra:{rot:'Terra (lobo)',ic:'espada',n:'da terra',cr:'cr_wolf',txt:'Terra: escala e tem Táticas de Matilha.'},ar:{rot:'Ar (águia)',ic:'pena',n:'do ar',cr:'cr_eagle',txt:'Ar: voa e sai sem ataque de oportunidade, com 10 PV a menos.'},agua:{rot:'Água (tubarão)',ic:'nevoa',n:'da água',cr:'cr_reef_shark',txt:'Água: nada e tem Táticas de Matilha.'}};
function fichaFera(forma,nv,ataque){var ar=forma==='ar',pv=(ar?20:30)+5*(nv-2),n=Math.floor(nv/2),b=R5.CRIATURAS[FORMAS_FERA[forma].cr];
 var f={nome:'Fera Espiritual',classe:'Fera pequena · espírito '+FORMAS_FERA[forma].n,tam:'P',pv:pv,dv:'',ca:11+nv,desloc:30,atr:{for:18,des:11,con:16,int:4,sab:14,car:5},prof:2,salv:[],ini:0,nd:0,fem:1,fera:1,escuro:60,ppSrd:12,
  per:{atletismo:4,acrobacia:0,furtividade:0,percepcao:2},tracos:[ar?'rasante':'matilha'],armas:[{id:'garrada',nome:'Garrada',ataque:ataque,anim:(b&&b.armas[0]||{}).anim||'corpo',alcance:5,dano:'1d8+'+(4+nv),tipo:'perfurante'}],extra:n};
 f.salvBonus={};R5.ATR.forEach(function(a){f.salvBonus[a]=R5.mod(f.atr[a])});f.pp=12;if(n>1){f.multi=[];for(var i=0;i<n;i++)f.multi.push('garrada')}if(ar)f.voo=60;else if(forma==='agua')f.nado=30;else f.escalada=30;return f}
/* a fera some (0 PV ou fim da concentração): fica fora da batalha, sem sair da lista, como o familiar */
function tiraInvocado(f,motivo){if(!f||f.fora)return;f.hp=0;f.morto=true;f.fora=true;if(f.conc)fimConc(f,null);f.spr.visible=false;if(f.sh)f.sh.visible=false;log('<b>'+f.name+'</b> '+(motivo||'se desfaz')+'.');checaAgarres();checaVisao();orderBar();if(ativo===f)agenda(function(){return proximoTurno(f)},500)}
function itensSustentados(u,L,acaoOk,semA){itemMagiaLenta(u,L,acaoOk,semA);
 if(u.ef.fantasma)L.push(item('Examinar a ilusão','Investigação · CD '+u.ef.fantasma.cd,acaoOk,function(){acao(function(){gastaAcao(u);return examinaIlusao(u)})},acaoOk?'Ação: '+chanceTeste(perDe(u,'investigacao'),u.ef.fantasma.cd,vantTeste(u,'int'))+'% de perceber (Inteligência com Investigação); passando, a Força Fantasmagórica acaba.':semA,{sec:'Magia ativa',custo:'a',ic:'olho'}));
 if(u.ef.alterar)L.push(item('Trocar de forma',FORMAS_ALT[u.ef.alterar.modo]?FORMAS_ALT[u.ef.alterar.modo].rot.split(' (')[0]:'',acaoOk,function(){acao(function(){gastaAcao(u);return escolheForma(u)})},acaoOk?'Ação: troca a forma do Alterar-se.':semA,{sec:'Magia ativa',custo:'a',ic:'reforco'}));
 if(u.conc&&u.conc.magia==='coroa-loucura'){var feito=u.conc.mantida===u.turnoNum;L.push(item('Manter a coroa',u.conc.alvos.map(function(o){return o.name}).join(', '),acaoOk&&!feito,function(){gastaAcao(u);u.conc.mantida=u.turnoNum;log('<b>'+u.name+'</b> mantém a Coroa da Loucura.');menu()},feito?'A coroa já está mantida neste turno.':acaoOk?'Ação: sem ela, a magia acaba no fim deste turno.':semA,{sec:'Magia ativa',custo:'a',ic:'olho'}))}
 var ae=espiritoDe(u),es=esferaDe(u),ec=espiritoDe2(u),rd=redemoinhoDe(u),vt=ventoDe(u),semB='A ação bônus já foi usada neste turno.';
 var ma=metalAtivo(u);
 if(ma){var noMao=metalNaMao(ma.alvo,ma.e),depois=ma.e.turno!==u.turnoNum;L.push(item('Esquentar de novo',ma.alvo.name+' · '+ma.e.dano+' de fogo',u.bonus&&noMao&&depois,function(){u.bonus=false;acao(function(){return queimaMetal(u,ma.alvo,false)})},!depois?'A partir do seu próximo turno: a ação bônus queima de novo.':!u.bonus?semB:!noMao?ma.alvo.name+' largou o objeto: não há o que esquentar.':'Ação bônus, de qualquer distância: o metal queima de novo ('+ma.e.dano+' de fogo) e '+ma.alvo.name+' faz Constituição.',{sec:'Magia ativa',custo:'b',ic:'fogo'}))}
 if(u.conc&&u.conc.efeito==='tempestade'){var tc=u.conc.centro,tcs=casasAte(tc[0],tc[1],60,u);L.push(item('Chamar o raio',(u.conc.dano||'3d10')+' elétrico',acaoOk,function(){entraModo({tipo:'casa',nome:'Convocar Relâmpago',casas:tcs,msg:'Onde cai o raio (sob a nuvem, até 18 m do centro)? Quem estiver a 1,5 m faz Destreza.',prevCasa:function(x,z){var n=pertoDoPonto(u,x,z);return n.length?'o raio alcança: '+nomes(n):'o raio cai ali'},faz:function(x,z){acao(function(){gastaAcao(u);return explodeArea(u,x,z,'Convocar Relâmpago',u.conc.dano||'3d10','elétrico',u.conc.cd,'raio_ceu',null,5)})}})},acaoOk?'Ação: um raio cai num ponto sob a nuvem; Destreza (metade se passar) a quem estiver a 1,5 m.':semA,{sec:'Magia ativa',custo:'a',ic:'bonus'}))}
 if(u.ef.meteoros&&u.conc&&u.conc.efeito==='meteoros'){var mt=u.ef.meteoros,mtOk=u.bonus&&mt.n>0&&mt.turno!==u.turnoNum;L.push(item('Lançar meteoros',mt.n+' restante'+(mt.n>1?'s':''),mtOk,function(){acao(async function(){var q=mt.n>1?await escolheOpcaoR('Meteoros Diminutos de Melf','Quantos meteoros?',opsMeteoros(mt.n)):1;u.bonus=false;await lancaMeteoros(u,q)})},mt.turno===u.turnoNum?'A partir do seu próximo turno: a ação bônus manda 1 ou 2 meteoros.':!u.bonus?semB:'Ação bônus: manda 1 ou 2 meteoros, cada um a um ponto a até 36 m.',{sec:'Magia ativa',custo:'b',ic:'fogo'}))}
 U.filter(function(o){return o.ef.fingeMorte&&o.ef.fingeMorte.fonte===u&&o!==u&&!o.morto&&R5.adjacente(o,u,altura(o),altura(u))}).forEach(function(fm){L.push(item('Acordar '+fm.name,'fim do Fingir Morte',acaoOk,function(){gastaAcao(u);acao(async function(){await gesto(u);tiraEf(fm,'fingeMorte','<b>'+u.name+'</b> toca <b>'+fm.name+'</b> e encerra o Fingir Morte.');flutua(fm,'acorda','#d8f0c8')})},!acaoOk?semA:'Ação: toca a criatura ao lado e acaba com a magia.',{sec:'Magia ativa',custo:'a',ic:'coracao'}))});
 if(u.ef.auraVit&&u.conc&&u.conc.efeito==='auraVit'){var avL=U.filter(function(o){return !o.morto&&o.hp<o.hpMax&&R5.distPes3(o,u,altura(o),altura(u))<=30&&!ocultoDe(o,u.team)});L.push(item('Aura de Vitalidade',avL.length?'cura 2d6 · '+avL.length+' ferid'+(avL.length>1?'os':'o')+' na aura':'ninguém ferido na aura',u.bonus&&avL.length>0,function(){u.bonus=false;acao(async function(){var al=avL.length>1?await escolheOpcaoR('Aura de Vitalidade','Quem recebe a cura?',avL.map(function(o,k){return {v:k,rot:o.name+' ('+(o.hp<=0?'caíd'+oa(o):o.hp+'/'+o.hpMax)+')',ic:'coracao'}})):0,a=avL[al]||avL[0],rr=R5.rolar('2d6'),qa=curaMax(a,rr,rr.total+maisVida(u,(u.conc&&u.conc.circ)||3),u);fx('cura',peito(a));await mostra({titulo:'Aura de Vitalidade → '+a.name,linhas:[{rot:'Cura',chips:rr.faces.map(function(fc){return {v:fc.v,f:fc.f}}),resto:' = '+rr.total,fim:'+'+qa,cls:'ok'}]});log('<b>'+u.name+'</b> usa a Aura de Vitalidade: <b>'+a.name+'</b> recupera '+qa+' PV.');cura(a,qa,u)})},!u.bonus?semB:avL.length?'Ação bônus: uma criatura a até 9 m de você recupera 2d6 PV.':'Ninguém ferido dentro da aura.',{sec:'Magia ativa',custo:'b',ic:'coracao'}))}
 if(u.conc&&u.conc.efeito==='sugerido'){var sgA=u.conc.alvos[0];if(sgA&&sgA.ef.sugerido)L.push(item('Lembrar a sugestão',sgA.name+' · '+ORDEM_S[sgA.ef.sugerido.ordem].rot,true,function(){flutua(sgA,ORDEM_S[sgA.ef.sugerido.ordem].rot.toLowerCase(),'#ffe08a');log('⚠ Lembrete: '+sgA.name+' está sob a Sugestão de '+u.name+' ('+ORDEM_S[sgA.ef.sugerido.ordem].d+'). Ordens fora da lista o mestre decide na mesa.')},'Só avisa na tela; não gasta ação nem muda a ordem.',{sec:'Magia ativa',ic:'olho'}))}
 var lc=luaCasas(u);
 if(lc.length)L.push(item('Mover o raio','até 18 m',u.acao,function(){entraModo({tipo:'casa',nome:'Raio Lunar',casas:lc,msg:'Para onde vai o raio (até 18 m)? Quem entrar na luz faz Constituição.',prevCasa:function(x,z){var n=U.filter(function(o){return !o.morto&&o.hp>0&&!ocultoDe(o,u.team)&&R5.dist(o.x,o.z,x,z)<=1&&!luaDe(u).some(function(c){return c.x===o.x&&c.z===o.z})});return n.length?'a luz alcança: '+nomes(n)+' (pode ser mais perto da borda)':'o raio vai para lá'},
  faz:function(x,z){acao(function(){gastaAcao(u);return moveLua(u,x,z)})}})},u.acao?'Ação: o raio anda até 18 m; quem entra nele faz Constituição (uma vez por turno).':semA,{sec:'Magia ativa',custo:'a',ic:'lua'}));
 /* exalar, desfazer o vínculo e atacar com a lâmina pedem a ação do turno: a ação extra da Velocidade só serve para atacar com arma, Disparada, Desengajar, Esconder ou usar um objeto */
 acaoOk=!!u.acao;
 var gr=garraDe(u);
 if(gr){var gp=garraPreso(gr),go=garraAlvos(gr),gc=[];for(var x5=0;x5<V.COLS;x5++)for(var z5=0;z5<V.ROWS;z5++)if(distCasa(u,x5,z5)<=30&&casaMovel(x5,z5)&&!occVisto(x5,z5,u.team)&&!(x5===gr.x&&z5===gr.z)&&veCasa(u,x5,z5))gc.push(chave(x5,z5));
  if(gp)L.push(item('Esmagar com a garra',gp.name+' · '+gr.dano,acaoOk,function(){acao(function(){gastaAcao(u);return garraEsmaga(gr)})},acaoOk?'Ação: Força (CD '+gr.cd+') ou '+gr.dano+' contundente; passando, metade.':semA,{sec:'Magia ativa',custo:'a',ic:'espada'}));
  L.push(item('Agarrar outra criatura',go.length?nomes(go):'ninguém a 1,5 m da garra',acaoOk&&go.length>0,function(){acao(async function(){if(await garraOutra(gr))gastaAcao(u)})},!acaoOk?semA:go.length?'Ação: a garra solta quem segura e tenta agarrar outra criatura a 1,5 m.':'Nenhuma outra criatura a 1,5 m da garra.',{sec:'Magia ativa',custo:'a',ic:'corrente'}));
  L.push(item('Mover a garra','outra casa livre a até 9 m',acaoOk&&gc.length>0,function(){entraModo({tipo:'casa',nome:'Garra Terrena',casas:gc,msg:'Para onde vai a garra (uma casa livre a até 9 m de '+u.name+')?'+(gp?' Ela solta '+gp.name+'.':''),prevCasa:function(){return 'a garra surge ali (agarrar fica para outra ação)'},
   faz:function(x,z){gastaAcao(u);garraSolta(gr);gr.x=x;gr.z=z;log('<b>'+u.name+'</b> move a garra de terra.');fx('estrondo',noChao(x,z),{tinta:'#c8a070'});checaVisao();menu()}})},acaoOk?'Ação: a garra muda de casa e solta quem segura.':semA,{sec:'Magia ativa',custo:'a',ic:'recua'}))}
 if(laminaSumiu(u)){var ls=u.ef.laminaSombria,lv=ls.turno!==u.turnoNum;L.push(item('Fazer a lâmina voltar','Lâmina Sombria',u.bonus&&lv,function(){u.bonus=false;poeLamina(u,ls.dano);fx('runas',pes(u),{tinta:TINTA.laminaSombria,loop:false});log('<b>'+u.name+'</b> faz a lâmina sombria reaparecer na mão.');menu()},!lv?'A espada só se desfaz no fim do turno em que saiu da mão.':u.bonus?'Ação bônus: a espada reaparece na mão.':semB,{sec:'Magia ativa',custo:'b',ic:'espada'}))}
 if(u.ef.sopro){var so=u.ef.sopro;L.push(item('Exalar o sopro',so.tipo+' · cone de 4,5 m',acaoOk,function(){entraModo({tipo:'magia',id:'sopro-exala'})},acaoOk?'Ação: '+so.dano+' de '+so.tipo+' no cone; Destreza (CD '+so.cd+') para metade.':semA,{sec:'Magia ativa',custo:'a',ic:ORBE_IC[so.tipo]||'fogo'}))}
 U.filter(function(o){return o.ef.vinculo&&o.ef.vinculo.fonte===u}).forEach(function(o){L.push(item('Desfazer o vínculo com '+o.name,'Vínculo de Proteção',acaoOk,function(){acao(function(){gastaAcao(u);return desfazVinculo(u,o)})},acaoOk?'Ação: o Vínculo de Proteção acaba.':semA,{sec:'Magia ativa',custo:'a',ic:'x'}))});
 if(ae){var cs=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(R5.dist(ae.x,ae.z,x,z)*R5.PE_CASA<=20&&!M[x][z].tree&&!M[x][z].barrel)cs.push(chave(x,z));
  L.push(item('Atacar com a arma','anda até 6 m',u.bonus&&cs.length>0,function(){entraModo({tipo:'casa',nome:'Arma Espiritual',casas:cs,msg:'Para onde a arma vai (até 6 m; toque na casa dela para ficar)? Ela ataca quem estiver a 1,5 m.',prevCasa:function(x,z){var n=juntoDe(u,{x:x,z:z});return n.length?'ataca '+nomes(n):'ninguém a 1,5 m'},
   faz:function(x,z){u.bonus=false;ae.x=x;ae.z=z;checaVisao();acao(function(){return golpeEspirito(u,ae)})}})},u.bonus?'Ação bônus, sem gastar espaço.':semB,{sec:'Magia ativa',custo:'b',ic:'espada'}))}
 if(u.conc&&u.conc.efeito==='vampirico'){var cv=juntoDe(u,u);L.push(item('Toque Vampírico',(u.conc.dano||'3d6')+' necrótico · cura metade',acaoOk&&cv.length>0,function(){acao(function(){return golpeVampiro(u)})},!acaoOk?semA:cv.length?'Ação: ataque mágico corpo a corpo; você recupera metade do dano.':'Nenhum inimigo a 1,5 m.',{sec:'Magia ativa',custo:'a',ic:'espada'}))}
 if(u.ef.laminaFogo){var cl=juntoDe(u,u);L.push(item('Atacar com a lâmina',u.ef.laminaFogo.dano+' de fogo',acaoOk&&cl.length>0,function(){acao(function(){return golpeLamina(u)})},!acaoOk?semA:cl.length?'Ação: ataque mágico corpo a corpo.':'Nenhum inimigo a 1,5 m.',{sec:'Magia ativa',custo:'a',ic:'espada'}))}
 if(ec){var cc=[];for(var x3=0;x3<V.COLS;x3++)for(var z3=0;z3<V.ROWS;z3++)if(R5.dist(ec.x,ec.z,x3,z3)*R5.PE_CASA<=30&&casaMovel(x3,z3)&&!(x3===ec.x&&z3===ec.z)&&(veCasa(u,x3,z3)||(x3===u.x&&z3===u.z)))cc.push(chave(x3,z3));
  L.push(item('Mover o espírito','até 9 m · '+ec.usos+' cura'+(ec.usos>1?'s':''),u.bonus&&cc.length>0,function(){entraModo({tipo:'casa',nome:'Espírito Curativo',casas:cc,msg:'Para onde vai o espírito (até 9 m, numa casa que você vê)? Quem entrar nele (ou começar o turno ali) recupera '+ec.dado+'.',prevCasa:function(x,z){var o=occ(x,z);return o&&o.team===u.team&&!o.fi.mortoVivo&&!o.fi.constructo?'cura '+o.name+' quando começar o turno ali (ou sair e entrar)':'o espírito fica ali'},
   faz:function(x,z){u.bonus=false;ec.x=x;ec.z=z;log('<b>'+u.name+'</b> move o espírito curativo.');checaVisao();menu()}})},u.bonus?'Ação bônus, sem gastar espaço.':semB,{sec:'Magia ativa',custo:'b',ic:'coracao'}))}
 if(rd){var cr=[];for(var x4=0;x4<V.COLS;x4++)for(var z4=0;z4<V.ROWS;z4++)if(R5.dist(rd.x,rd.z,x4,z4)*R5.PE_CASA<=30&&casaMovel(x4,z4)&&!occVisto(x4,z4,u.team)&&!(x4===rd.x&&z4===rd.z))cr.push(chave(x4,z4));
  L.push(item('Mover o redemoinho','até 9 m',u.bonus&&cr.length>0,function(){entraModo({tipo:'casa',nome:'Redemoinho de Poeira',casas:cr,msg:'Para onde vai o redemoinho (até 9 m)? Quem terminar o turno a 1,5 m dele faz Força.',prevCasa:function(x,z){var n=U.filter(function(o){return !o.morto&&o.hp>0&&!ocultoDe(o,u.team)&&R5.dist(o.x,o.z,x,z)<=1&&!(o.x===x&&o.z===z)});return n.length?'perto: '+nomes(n)+' (só sofre quem terminar o turno ali)':'o redemoinho para ali'},
   faz:function(x,z){u.bonus=false;moveRedemoinho(u,rd,x,z);menu()}})},u.bonus?'Ação bônus, sem gastar espaço.':semB,{sec:'Magia ativa',custo:'b',ic:'nevoa'}))}
 if(vt){var cv=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]].map(function(d){return [u.x+d[0],u.z+d[1]]}).filter(function(q){return q[0]>=0&&q[1]>=0&&q[0]<V.COLS&&q[1]<V.ROWS}).map(function(q){return chave(q[0],q[1])});
  L.push(item('Mudar a direção do vento','ação bônus',u.bonus&&cv.length>0,function(){entraModo({tipo:'casa',nome:'Lufada de Vento',casas:cv,msg:'Toque na casa ao lado de '+u.name+' que mostra para onde o vento sopra.',prevCasa:function(){return 'o vento passa a soprar para cá'},
   faz:function(x,z){u.bonus=false;vt.v=[x-u.x,z-u.z];log('<b>'+u.name+'</b> muda a direção da Lufada de Vento.');ventoApaga(vt);checaVisao();menu()}})},u.bonus?'Ação bônus, sem gastar espaço.':semB,{sec:'Magia ativa',custo:'b',ic:'recua'}))}
 if(es){var ce=[];for(var x2=0;x2<V.COLS;x2++)for(var z2=0;z2<V.ROWS;z2++)if(R5.dist(es.x,es.z,x2,z2)*R5.PE_CASA<=30&&casaBola(x2,z2)&&!(x2===es.x&&z2===es.z))ce.push(chave(x2,z2));
  L.push(item('Rolar a esfera','até 9 m',u.bonus&&ce.length>0,function(){entraModo({tipo:'casa',nome:'Esfera Flamejante',casas:ce,msg:'Para onde a esfera rola (até 9 m)? Sobre uma criatura, ela sofre o fogo.',prevCasa:function(x,z){var o=occ(x,z);return o&&!ocultoDe(o,u.team)?'atinge '+o.name:'a esfera para ali'},
   faz:function(x,z){u.bonus=false;acao(function(){return moveEsfera(u,es,x,z)})}})},u.bonus?'Ação bônus, sem gastar espaço.':semB,{sec:'Magia ativa',custo:'b',ic:'fogo'}))}}
var LUGAR={/* Luz do Dia: "um ponto no alcance, ou um objeto que você segura" (a própria casa); a luz de um ponto fica onde está. Dissipa a Escuridão (2º círculo, até o 3º) que ela tocar */
luzDia:async function(u,mg,cj,q,id){var meu=q[0]===u.x&&q[1]===u.z;await gesto(u);if(meu)(u.luzes=u.luzes||[]).push({tipo:'diurna'});else MAGICO.push({tipo:'diurna',x:q[0],z:q[1],dono:u});
  visV++;fx('luz_hit',meu?peito(u):noChao(q[0],q[1]),{tinta:'#fff4c0'});log('<b>'+u.name+'</b> faz brilhar a luz do dia '+(meu?'num objeto que segura (a luz anda junto)':'num ponto do campo')+': luz plena a 18 m e penumbra por mais 18 m, por 1 hora.');
  dissipaTreva(q[0],q[1],60,3,'vê a escuridão mágica ser dissipada pela Luz do Dia');checaVisao();painel(u)},
/* Convocar Relâmpago: a nuvem (18 m de raio) surge em cima de quem conjura e fica ali; o raio cai num ponto à vista sob ela. Na chuva forte, a tempestade que já existe dá mais 1d10 */
tempestade:async function(u,mg,cj,q,id){await gesto(u);iniciaConc(u,id,'tempestade',[]);u.conc.centro=[u.x,u.z];u.conc.dano=tempo==='chuva'?mg.dano.replace(/^\d+/,function(n){return +n+1}):mg.dano;u.conc.cd=cj.cd;areaDe(u.x,u.z,60).forEach(function(c,i){if(i%3===0)setTimeout(function(){fx('nuvem_chuva',noChao(c[0],c[1]))},i*8)});await espera(500);
  log('<b>'+u.name+'</b> junta nuvens de tempestade em cima de si (concentração, 10 minutos; 18 m de raio)'+(tempo==='chuva'?', e a chuva forte dá mais 1d10 a cada raio':'')+': um raio cai agora e, com a ação, mais um a cada turno (item "Chamar o raio").');await explodeArea(u,q[0],q[1],'Convocar Relâmpago',u.conc?u.conc.dano:mg.dano,'elétrico',cj.cd,'raio_ceu',null,5)},
fera:async function(u,mg,cj,q,id){await gesto(u);var naAgua=!!M[q[0]][q[1]].water,fs=Object.keys(FORMAS_FERA).filter(function(k){return !(naAgua&&k==='terra')}),forma=await escolheOpcaoR(mg.nome,'Que forma o espírito toma? '+fs.map(function(k){return FORMAS_FERA[k].txt}).join(' '),fs.map(function(k){return {v:k,rot:FORMAS_FERA[k].rot,ic:FORMAS_FERA[k].ic}}));
  iniciaConc(u,id,'invocacao',[]);var nv=mg.gasta||mg.circ,fi=fichaFera(forma,nv,cj.ataque);
  /* a casa parecia vazia, mas tinha alguém escondido: o espírito surge na casa livre mais perto e o esconderijo se revela */
  var oc=occ(q[0],q[1]);if(oc){var pt=null;for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){var qx=q[0]+dx,qz=q[1]+dz;if(!casaLivreCriatura(fi,qx,qz))continue;var dd=R5.dist(u.x,u.z,qx,qz);if(!pt||dd<pt[2])pt=[qx,qz,dd]}
   revela(oc,'O espírito surge onde <b>'+oc.name+'</b> estava escondid'+oa(oc)+'.',u);if(!pt){log('Não há espaço livre: a magia se perde.');fimConc(u,null);return}q=pt}
  fx('runas',noChao(q[0],q[1]),{tinta:'#a8f0c8',loop:false});await espera(350);
  /* id próprio (fera_terra, fera_ar, fera_agua): o marcador do espírito não toma o lugar do marcador do lobo ou da águia */
  var f=poeCriatura('fera_'+forma,q[0],q[1],u.team,{ficha:fi,nome:'Fera de '+u.name,depoisDe:u});if(!f){fimConc(u,null);return}u.conc.invocado=f;f.cls='Fera invocada por '+u.name;olhar(f,u);painel(u)},
 piro:async function(u,mg,cj,q){var x=q[0],z=q[1],L=chamasEm(u,x,z);if(!L.length){log('Não há chama ali.');return}await gesto(u);
  var c=L.length>1?L[await escolheOpcaoR(mg.nome,'Qual chama?',L.map(function(c,i){return {v:i,rot:c.rot,ic:'fogo'}}))]:L[0];
  var op=await escolheOpcaoR(mg.nome,'O que sai de '+c.rot+'?',[{v:'fogos',rot:'Fogos (cegar)',ic:'sol'},{v:'fumaca',rot:'Fumaça',ic:'nevoa'}]);
  apagaChama(u,c,x,z);
  if(op==='fumaca'){NUVENS.push({x:x,z:z,raio:20,fim:rodada+10,nevoa:true,fumaca:1});visV++;fx('nevoa',noChao(x,z),{tinta:'#706878'});log('Fumaça negra e densa se espalha ('+R5.m(20)+' de raio, 1 minuto ou até um vento forte).');checaVisao();return}
  fx('luz_hit',noChao(x,z),{tinta:'#ffd0ff'});fx('estrondo',noChao(x,z),{tinta:'#ffb0e0'});
  var alvos=U.filter(function(o){return !o.morto&&o.hp>0&&!dentro(o)&&R5.dist(o.x,o.z,x,z)*R5.PE_CASA<=10&&Math.abs(H(x,z)-altura(o))*R5.PE_NIVEL<=10});
  log('Fogos de artifício estouram: quem está a até 3 m faz Constituição.');
  for(var i=0;i<alvos.length;i++){var o=alvos[i],ok=await salvaguarda(o,'con',cj.cd,o.name+': salvaguarda de Constituição contra os fogos');
   if(!ok&&poeEf(o,'cego',{fonte:u,dur:{n:1,u:u,quando:'fim'}},true))flutua(o,nomeEf(o,'cego'),'#ffe24a')}checaVisao()},
 garra:async function(u,mg,cj,q,id){await gesto(u);iniciaConc(u,id,'impedido',[]);u.conc.zona='garra';var a={tipo:'garra',x:q[0],z:q[1],dono:u,cd:cj.cd,dano:mg.dano,preso:null,ks:[{}]};MAGICO.push(a);fx('estrondo',noChao(q[0],q[1]),{tinta:'#c8a070'});checaVisao();
  log('Uma mão de terra batida se ergue (concentração, 1 minuto). Com a ação, '+u.name+' esmaga quem ela segura, agarra outra criatura ou a move.');
  var o=await garraEscolhe(a);if(o)await garraAgarra(a,o)},
 armaesp:async function(u,mg,cj,q){await gesto(u);tiraMagico(u,'armaesp');var a={tipo:'armaesp',x:q[0],z:q[1],dono:u,fim:rodada+10,dano:mg.dano,ks:[{}]};MAGICO.push(a);fx('arcano_hit',noChao(q[0],q[1]),{tinta:'#ffd870'});checaVisao();
  log('Uma arma espectral aparece (1 minuto, sem concentração). Nos próximos turnos, com a ação bônus, ela anda até 6 m e ataca.');await golpeEspirito(u,a)},
 esfera:async function(u,mg,cj,q,id){await gesto(u);iniciaConc(u,id,'esfera',[]);u.conc.zona='esfera';MAGICO.push({tipo:'esfera',x:q[0],z:q[1],dono:u,cd:cj.cd,dano:mg.dano,ks:[{},{},{},{}]});fx('fogo_hit',noChao(q[0],q[1]));teiaPega(q[0],q[1],'a Esfera Flamejante');checaVisao();
  log('Uma esfera de fogo aparece (concentração, 1 minuto): quem terminar o turno a 1,5 m faz Destreza. Com a ação bônus, '+u.name+' a rola até 9 m.')},
 espirito:async function(u,mg,cj,q,id){await gesto(u);iniciaConc(u,id,'espirito',[]);u.conc.zona='espirito';var m=Math.max(2,1+R5.mod(u.fi.atr[cj.atr]));
  var a={tipo:'espirito',id:id,x:q[0],z:q[1],dono:u,dado:mg.dadoCura,usos:m,vez:new Map(),ks:[{},{}]};MAGICO.push(a);fx('cura',noChao(q[0],q[1]),{tinta:'#a8f0b8'});checaVisao();
  log('Um espírito da natureza aparece (concentração, 1 minuto): quem entrar na casa dele ou começar o turno ali recupera '+mg.dadoCura+' (até '+m+' curas). Com a ação bônus, '+u.name+' o move até 9 m.')},   /* conjurar em cima de alguém não é entrar: cura quem entrar ou começar o turno ali */
 redemoinho:async function(u,mg,cj,q,id){await gesto(u);iniciaConc(u,id,'redemoinho',[]);u.conc.zona='redemoinho';MAGICO.push({tipo:'redemoinho',x:q[0],z:q[1],dono:u,cd:cj.cd,dano:mg.dano,ks:[{},{},{}]});fx('estrondo',noChao(q[0],q[1]),{tinta:'#d8c090'});checaVisao();
  log('Um redemoinho de poeira surge (concentração, 1 minuto): quem terminar o turno a 1,5 m dele faz Força ('+mg.dano+' contundente e é empurrado 3 m). Com a ação bônus, '+u.name+' o move até 9 m.')},
 objeto:async function(u,mg,cj,q){await catapulta(u,mg,cj,q)},
 fogueira:async function(u,mg,cj,q,id){var x=q[0],z=q[1];await gesto(u);iniciaConc(u,id,'fogueira',[]);
  var fq={tipo:'fogueira',x:x,z:z,dono:u,cd:cj.cd,dano:mg.dano,pegou:new Map(),ks:[{},{},{}]};MAGICO.push(fq);fx('fogo_hit',noChao(x,z));checaVisao();
  log('Uma fogueira mágica acende '+(occ(x,z)?'sob '+occ(x,z).name:'no chão')+' (concentração, 1 minuto): luz plena 6 m e penumbra mais 6 m.');
  teiaPega(x,z,'a fogueira mágica');
  if(inflamavel(x,z)&&acende(x,z))log(obj(x,z).n.replace(/^./,function(c){return c.toUpperCase()})+' pega fogo.');
  var o=occ(x,z);if(o)await queimaFogueira(o,fq,'está na')},
 globos:async function(u,mg,cj,q,id){await gesto(u);iniciaConc(u,id,'globos',[]);MAGICO.push({tipo:'globos',x:q[0],z:q[1],dono:u});fx('luz_hit',noChao(q[0],q[1]),{tinta:'#ffe68a'});checaVisao();
  log('Quatro globos de luz flutuam ali (concentração, 1 minuto): penumbra de 3 m. Com a ação bônus, '+u.name+' move os globos até 18 m.')},
 mao:async function(u,mg,cj,q){await gesto(u);tiraMagico(u,'mao');MAGICO.push({tipo:'mao',x:q[0],z:q[1],dono:u,fim:rodada+10});fx('arcano_hit',noChao(q[0],q[1]),{tinta:'#9fc4ff'});
  log('Uma mão espectral aparece (1 minuto). Com a ação, '+u.name+' a move até 9 m e ela leva um objeto leve do chão.')},
 ilusao:async function(u,mg,cj,q){var x=q[0],z=q[1];await gesto(u);
  var fo=await escolheOpcaoR(mg.nome,'Que imagem aparece?',[{v:'caixote',rot:'Caixote',ic:'ponto'},{v:'barril',rot:'Barril',ic:'ponto'},{v:'humano',rot:'Uma pessoa',ic:'olho'}]);
  MAGICO.filter(function(b){return b.tipo==='ilusao'&&!b.grande&&b.dono===u}).forEach(tiraUm);var a={tipo:'ilusao',id:++ILU_N,x:x,z:z,dono:u,cd:cj.cd,forma:fo,fim:rodada+10,sabem:new Set(),alt:ALT_IL[fo]};MAGICO.push(a);criaIlusao(a);fx('arcano_hit',noChao(x,z),{tinta:'#c9b8ff'});visV++;checaVisao();
  log('<b>'+u.name+'</b> cria a imagem '+NOME_IL[fo].de+' (1 minuto). '+(u.team==='a'?'Os inimigos':'Os heróis')+' não enxergam através dela até investigar (ação, Inteligência contra CD '+cj.cd+') ou passar por ela.')},
 servo:async function(u,mg,cj,q){var x=q[0],z=q[1];await gesto(u);var ja=servoDe(u);if(ja)tiraServo(ja,null);
  var a={tipo:'servo',id:'sv'+(++SERVO_N)+'_'+rodada,x:x,z:z,dono:u,fim:rodada+600};MAGICO.push(a);criaServo(a);fx('arcano_hit',noChao(x,z),{tinta:'#9fc4ff'});
  log('Um servo invisível aparece do lado de <b>'+u.name+'</b> (1 hora): CA 10, 1 PV, não ataca, e qualquer dano o desfaz. Com a ação bônus, '+u.name+' o manda andar até 4,5 m e pegar ou largar um objeto.'+(u.team==='a'?' Os inimigos não o veem.':''))},
 imagem:async function(u,mg,cj,q,id){var x=q[0],z=q[1],ja=imagemDe(u),ops=FORMAS_IM.filter(function(f){return lugarImagem(u,f,x,z,ja)});if(!ops.length)return;await gesto(u);
  var fo=await escolheOpcaoR(mg.nome,'Que imagem aparece? (até um cubo de 4,5 m)',ops.map(function(f){return {v:f,rot:FORMA_IM[f].rot,ic:FORMA_IM[f].ic}})),p=lugarImagem(u,fo,x,z,ja);if(!p)return;
  iniciaConc(u,id,'imagem',[]);if(ja&&MAGICO.indexOf(ja)>=0){tiraUm(ja);visV++}var a={tipo:'ilusao',grande:1,id:++ILU_N,x:p.x,z:p.z,cel:p.cel,alts:p.alts,ori:p.ori,dono:u,cd:cj.cd,forma:fo,magia:mg.nome,sabem:new Set(),alt:Math.max.apply(null,p.alts)};
  MAGICO.push(a);criaIlusao(a);a.cel.forEach(function(c){fx('arcano_hit',noChao(c[0],c[1]),{tinta:'#c9b8ff'})});visV++;checaVisao();
  log('<b>'+u.name+'</b> cria a imagem '+NOME_IL[fo].de+' ('+mg.nome+', concentração, 10 minutos). '+(u.team==='a'?'Os inimigos':'Os heróis')+' não enxergam através dela até investigar (ação, Inteligência contra CD '+cj.cd+') ou passar por ela. Com a ação, '+u.name+' a move até '+R5.m(mg.alcance)+'.')},
 terra:async function(u,mg,cj,q){var x=q[0],z=q[1],ja=magicoEm('terra',x,z);await gesto(u);fx('golpe',noChao(x,z),{tinta:'#b08a5a'});
  if(ja){tiraUm(ja);log('A terra em volta volta ao normal.');return}
  limitaMolde(u,'terra','A terra mais antiga que '+u.name+' revolveu volta ao normal.');var a={tipo:'terra',x:x,z:z,dono:u};MAGICO.push(a);decalMagico(a);log('<b>'+u.name+'</b> revolve a terra: a casa vira terreno difícil (1 hora).')},
 agua:async function(u,mg,cj,q){var x=q[0],z=q[1],ja=magicoEm('gelo',x,z);await gesto(u);
  if(ja){tiraUm(ja);fx('gelo_hit',noChao(x,z));log('O gelo derrete e volta a ser água.');return}
  var o=occ(x,z);if(o){fx('gelo_hit',noChao(x,z));log('A água não congela: '+o.name+' está dentro dela.');if(ocultoDe(o,u.team))revela(o,'<b>'+o.name+'</b> estava escondid'+oa(o)+' na água.',u);return}
  limitaMolde(u,'gelo','O gelo mais antigo de '+u.name+' derrete.');var a={tipo:'gelo',x:x,z:z,dono:u};MAGICO.push(a);decalMagico(a);fx('gelo_hit',noChao(x,z));log('<b>'+u.name+'</b> congela a água: chão de gelo escorregadio, terreno difícil (1 hora).')},
 chamas:async function(u,mg,cj,q){var x=q[0],z=q[1],L=chamasEm(u,x,z);if(!L.length){log('Não há chama ali.');return}await gesto(u);
  var c=L.length>1?L[await escolheOpcaoR(mg.nome,'Qual chama?',L.map(function(c,i){return {v:i,rot:c.rot,ic:'fogo'}}))]:L[0];
  var mult=c.tipo==='fogo'?FOGO[c.k].mult:c.tipo==='chao'?c.c.mult:c.l.mult,viz=c.tipo==='fogo'?vizinhosQueimam(x,z):[];
  var ops=[{v:'apaga',rot:'Apagar',ic:'x'}];if(viz.length)ops.push({v:'espalha',rot:'Espalhar 1,5 m',ic:'fogo'});if(mult!==2)ops.push({v:'dobra',rot:'Dobrar a luz',ic:'sol'});if(mult!==.5)ops.push({v:'reduz',rot:'Reduzir a luz',ic:'lua'});
  var op=await escolheOpcaoR(mg.nome,'O que fazer com '+c.rot+'?',ops);fx('fogo_hit',noChao(x,z),{tinta:'#ffb070'});
  if(op==='apaga'){apagaChama(u,c,x,z);checaVisao();return}
  if(op==='espalha'){var kk=viz.length===1?viz[0]:await escolheCasaR(viz,mg.nome,'Para onde o fogo se espalha (1,5 m, onde houver o que queimar)?'),p=kk.split(','),nx=+p[0],nz=+p[1];
   if(acende(nx,nz))log('<b>'+u.name+'</b> espalha o fogo: '+obj(nx,nz).o+' '+obj(nx,nz).n+' pega fogo.');checaVisao();return}
  var m2=op==='dobra'?2:.5;if(c.tipo==='fogo')FOGO[c.k].mult=m2;else if(c.tipo==='chao')c.c.mult=m2;else c.l.mult=m2;
  log('<b>'+u.name+'</b> '+(m2>1?'dobra':'corta pela metade')+' a luz d'+c.rot.replace(/^(a|o) /,function(a,b){return b+' '})+' (1 hora).');checaVisao()}};
/* Mãos Mágicas (ação): a mão anda até 9 m; se passar por um objeto leve no chão, leva-o junto */
function levaObjeto(u,ob,x,z){var m=maoDe(u);if(!m)return;fx('arcano_hit',noChao(ob.c.x,ob.c.z),{tinta:'#9fc4ff'});ob.c.x=x;ob.c.z=z;m.x=x;m.z=z;
 log('A mão mágica de '+u.name+' leva '+ob.nome+' até '+(x===u.x&&z===u.z?'os pés de '+u.name:'outra casa')+'.');checaVisao()}
function itensMagico(u,L,acaoOk,semA){venceMagico(u);var m=maoDe(u),g=globosDe(u);
 /* "You can use your action to control the hand"; o Trapaceiro Arcano, "the bonus action granted by your Cunning Action" */
 var mb=!!(u.fi.maoLadra&&u.bonus),okM=mb||u.acao,gastaM=function(){if(mb)u.bonus=false;else u.acao=false};
 if(m){var dM=function(x,z){return R5.dist(m.x,m.z,x,z)*R5.PE_CASA},cs=[];for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(casaLivre(x,z)&&dM(x,z)<=30&&R5.dist(u.x,u.z,x,z)*R5.PE_CASA<=30&&!(x===m.x&&z===m.z))cs.push(chave(x,z));
  if(objetosEm(m.x,m.z).length)cs.push(chave(m.x,m.z));
  L.push(item('Mãos Mágicas','mão a '+R5.m(R5.dist(u.x,u.z,m.x,m.z)*R5.PE_CASA),okM&&cs.length>0,function(){entraModo({tipo:'casa',nome:'Mãos Mágicas',casas:cs,msg:'Toque num objeto no chão para a mão pegar, ou numa casa para ela ir (até 9 m).',
   prevCasa:function(x,z){var ob=objetosEm(x,z);return ob.length?'pega '+ob[0].nome:'a mão vai para lá'},
   faz:function(x,z){var ob=objetosEm(x,z);if(!ob.length){gastaM();m.x=x;m.z=z;log('A mão mágica de '+u.name+' se move.');menu();return}
    var resto=30-dM(x,z),c2=[];for(var a=0;a<V.COLS;a++)for(var b=0;b<V.ROWS;b++)if(casaLivre(a,b)&&R5.dist(x,z,a,b)*R5.PE_CASA<=resto&&R5.dist(u.x,u.z,a,b)*R5.PE_CASA<=30)c2.push(chave(a,b));
    entraModo({tipo:'casa',nome:'Mãos Mágicas',casas:c2,msg:'Para onde a mão leva '+ob[0].nome+'? (até '+R5.m(resto)+')',prevCasa:function(a,b){return a===u.x&&b===u.z?'aos pés de '+u.name:'deixa ali'},faz:function(a,b){gastaM();levaObjeto(u,ob[0],a,b);menu()}})}})},!okM?semA:(mb?'Ação bônus (Trapaceiro Arcano): a':'A')+' mão anda até 9 m e leva um objeto leve do chão (não ataca nem tira nada de ninguém).',{sec:'Truques',custo:mb?'b':'a',ic:'punho'}))}
 if(g){var gs=[];for(var x2=0;x2<V.COLS;x2++)for(var z2=0;z2<V.ROWS;z2++)if(R5.dist(g.x,g.z,x2,z2)*R5.PE_CASA<=60&&R5.dist(u.x,u.z,x2,z2)*R5.PE_CASA<=120&&!(x2===g.x&&z2===g.z))gs.push(chave(x2,z2));
  L.push(item('Mover os globos','até 18 m',u.bonus&&gs.length>0,function(){entraModo({tipo:'casa',nome:'Mover os globos',casas:gs,msg:'Para onde vão os globos (até 18 m)?',prevCasa:function(){return 'penumbra de 3 m em volta'},faz:function(x,z){u.bonus=false;g.x=x;g.z=z;log(u.name+' move os globos de luz.');checaVisao();menu()}})},u.bonus?'Ação bônus.':'A ação bônus já foi usada.',{sec:'Truques',custo:'b',ic:'sol'}))}}
/* globos e mão: os efeitos de fx/ (globo, mao_magica) em loop, flutuando sobre a casa */
var MGS=new Map();
function animaMagico(n){var vivos=new Set();MAGICO.forEach(function(a){if(a.tipo==='ilusao'&&a.nivel)a.nivel.value=sabeEquipe(a,'a')?.5:1;if(a.tipo==='armadilha'&&a.obj&&a.preso){var pq=a.preso.spr.position;a.obj.position.set(pq.x,pq.y+.5,pq.z);a.obj.visible=a.preso.spr.visible}});
 function poe(k,nome,x,y,z,fase){var L=FXT[nome],mc=window.FX&&FX[nome];if(!L||!mc)return;vivos.add(k);var o=MGS.get(k);
  if(!o){var sp=new T.Sprite(new T.SpriteMaterial({map:L[0],alphaTest:.5}));sp.center.set(mc.ax/mc.w,1-mc.ay/mc.h);sp.scale.set(mc.w/PPU,mc.h/PPU,1);sp.renderOrder=6;scene.add(sp);o={s:sp};MGS.set(k,o)}
  o.s.material.map=L[Math.floor(n/1000*mc.fps+fase)%L.length];o.s.position.set(x,y,z)}
 /* rajada de vento: os quadros pequenos do fx/nevoa (o tufo que nasce e os fiapos em que ele se desmancha), no tamanho deles e sem transparência; fase de 0 a 1.
    Desenhada por baixo dos bonecos, para não tapar ninguém */
 function rajada(k,x,y,z,fase){poe(k,'nevoa',x,y,z,0);var o=MGS.get(k),L=FXT.nevoa;if(!o||!L)return;var q=[0,1,2,8,9,10,11];o.s.material.map=L[q[Math.floor(fase*q.length)%q.length]%L.length];o.s.material.color.set('#e4f2ff');o.s.material.depthWrite=false;o.s.renderOrder=1.9}
 MAGICO.forEach(function(a,i){var bx=V.WX(a.x)+.5,bz=V.WZ(a.z)+.5,by=H(a.x,a.z)*LV;
  /* Garra Terrena: a mão de fx/ (mao_magica) tingida de terra; agarrando, fica em volta de quem ela segura */
  if(a.tipo==='garra'){if(!a.ks)a.ks=[{}];var gp=garraPreso(a),gx=gp?gp.spr.position.x:bx,gz=gp?gp.spr.position.z:bz,gy=gp?gp.spr.position.y:by;poe(a.ks[0],'mao_magica',gx+camF.x*.3,gy+(gp?.3:.55),gz+camF.z*.3,i);var sg=MGS.get(a.ks[0]),mm=window.FX&&FX.mao_magica;if(sg&&mm){sg.s.material.color.set('#ffa040');sg.s.scale.set(mm.w/PPU*2,mm.h/PPU*2,1)}}   /* escala inteira: os pixels continuam do tamanho dos do mapa em dobro */
  if(a.tipo==='globos'){if(!a.ks)a.ks=[{},{},{},{}];a.ks.forEach(function(kk,j){var an=j*Math.PI/2+n/1400,r=.22;poe(kk,'globo',bx+Math.cos(an)*r,by+.72+Math.sin(n/500+j)*.05,bz+Math.sin(an)*r,j*2)})}
  if((a.tipo==='ilusao'||a.tipo==='servo'||a.tipo==='duplicata')&&a.vq&&a.obj){var tot=a.vdur.reduce(function(x,y){return x+y},0),t=n%tot,k=0;while(t>=a.vdur[k]){t-=a.vdur[k];k++}if(a.obj.material.map!==a.vq[k]){a.obj.material.map=a.vq[k];a.obj.material.needsUpdate=false}}
  if(a.tipo==='esfera'){if(!a.ks||a.ks.length<4)a.ks=[{},{},{},{}];[[0,.05,0],[-.2,.22,0],[.2,.22,0],[0,.42,0]].forEach(function(o,j){poe(a.ks[j],'chama',bx+camR.x*o[0],by+o[1],bz+camR.z*o[0],j*2)})}
  if(a.tipo==='espirito'){if(!a.ks||a.ks.length<2)a.ks=[{},{}];var fl=Math.sin(n/500+i)*.08;poe(a.ks[0],'globo',bx,by+.6+fl,bz,i);poe(a.ks[1],'cura',bx,by+.15,bz,i+3);[0,1].forEach(function(j){var se=MGS.get(a.ks[j]);if(se)se.s.material.color.set('#9cf0b0')})}
  if(a.tipo==='redemoinho'){if(!a.ks||a.ks.length<3)a.ks=[{},{},{}];[0,1,2].forEach(function(j){var an=n/260+j*2.1,r=.1+j*.07;poe(a.ks[j],'nevoa',bx+Math.cos(an)*r,by+.35+j*.5,bz+Math.sin(an)*r,j*4);var se=MGS.get(a.ks[j]);if(se)se.s.material.color.set('#d4b886')})}
  if(a.tipo==='vento'){var cs=ventoCels(a);if(!a.ks)a.ks=[];while(a.ks.length<cs.length)a.ks.push({});cs.forEach(function(q,j){var wx=V.WX(q[0])+.5,wz=V.WZ(q[1])+.5,fase=((n/700)+j*.37)%1,dv=dirVento(a);rajada(a.ks[j],wx+dv[0]*(fase-.5)*.9,H(q[0],q[1])*LV+.35,wz+dv[1]*(fase-.5)*.9,fase)})}
  if(a.tipo==='armaesp'){if(!a.ks||!a.ks.length)a.ks=[{}];poe(a.ks[0],'mao_magica',bx+camF.x*.25,by+.75+Math.sin(n/420)*.06,bz+camF.z*.25,i);var se=MGS.get(a.ks[0]);if(se)se.s.material.color.set('#ffd060')}
  if(a.tipo==='canhao'){if(!a.ks||!a.ks.length)a.ks=[{}];poe(a.ks[0],'globo',bx,by+.4,bz,i);var sC=MGS.get(a.ks[0]);if(sC)sC.s.material.color.set(CANHAO_E[a.k].cor)}   /* marcador provisório */
  if(a.tipo==='espTotem'){if(!a.ks||!a.ks.length)a.ks=[{}];var oE=occ(a.x,a.z)?.46:0;poe(a.ks[0],'globo',bx+camR.x*oE,by+.7+oE*.9+Math.sin(n/480)*.07,bz+camR.z*oE,i);var sE=MGS.get(a.ks[0]);if(sE)sE.s.material.color.set(TOTEM_E[a.k].cor)}   /* marcador provisório: a luz dos Globos de Luz, na cor do espírito */
  if(a.tipo==='tentaculo'){if(!a.ks||!a.ks.length)a.ks=[{}];poe(a.ks[0],'mao_magica',bx+camF.x*.25,by+.6+Math.sin(n/520)*.05,bz+camF.z*.25,i);var sT=MGS.get(a.ks[0]);if(sT)sT.s.material.color.set('#50c8d8')}   /* marcador provisório, até o Gabriel aprovar uma arte */
  if(a.tipo==='mao'){if(!a.ks)a.ks=[{}];poe(a.ks[0],'mao_magica',bx+camF.x*.2,by+.5,bz+camF.z*.2,i)}});
 MAGICO.forEach(function(a){if(a.tipo!=='poca'||!a.mesh)return;var fr=naChuva(a.x,a.z)?Math.floor(n/320)%2:0,t=txPoca(a,fr);if(a.mesh.material.map!==t){a.mesh.material.map=t}});
 /* Criar Água: a nuvem de chuva (fx/nuvem_chuva, feita na bancada de efeitos do PixelLab: nuvem, gotas e respingos), uma a cada 2x2 casas
    do cubo, de pé no chão; cada uma começa num quadro diferente */
 MAGICO.forEach(function(a){if(a.tipo!=='chuva'||a.fim<=rodada)return;if(!a.ks)a.ks=a.cel.filter(function(q){return (q[0]-a.x+30)%2===0&&(q[1]-a.z+30)%2===0}).map(function(q){return {x:q[0],z:q[1]}});
  var L=FXT.nuvem_chuva,mc=window.FX&&FX.nuvem_chuva;if(!L||!mc)return;
  a.ks.forEach(function(c,j){vivos.add(c);var o=MGS.get(c);if(!o){var sp=new T.Sprite(new T.SpriteMaterial({map:L[0],alphaTest:.5}));sp.center.set(mc.ax/mc.w,1-mc.ay/mc.h);sp.scale.set(mc.w/PPU,mc.h/PPU,1);sp.renderOrder=6;scene.add(sp);o={s:sp};MGS.set(c,o)}
   o.s.material.map=L[(Math.floor(n/1000*mc.fps)+j*5)%L.length];o.s.position.set(V.WX(c.x)+.5,H(c.x,c.z)*LV+.02,V.WZ(c.z)+.5)})});
 /* Vento Protetor: rajadas pálidas girando em volta de quem conjurou */
 ventoProtDe().forEach(function(o){if(mostraU(o)===0)return;if(!o.vks)o.vks=[{},{},{},{},{},{}];var p=o.spr.position;o.vks.forEach(function(k,j){var an=n/420+j*Math.PI/3,r=1.55;rajada(k,p.x+Math.cos(an)*r,p.y+.15+(j%2)*.25,p.z+Math.sin(an)*r,(n/900+j*.29)%1)})});
 /* Névoa Obscurecente: os quadros cheios do fx/nevoa, indo e voltando devagar, um a cada 2x2 casas (a fumaça cobre as vizinhas; entre elas, dá para ver quem está dentro) */
 NUVENS.forEach(function(nv){if(!nv.nevoa||nv.fim<=rodada)return;if(!nv.cs)nv.cs=areaDe(nv.x,nv.z,nv.raio).filter(function(q){return q[0]%2===0&&q[1]%2===0&&!(nv.fora&&[[0,0],[1,0],[0,1],[1,1]].every(function(d){return nv.fora[(q[0]+d[0])+','+(q[1]+d[1])]}))}).map(function(q){return {x:q[0],z:q[1]}});
  var L=FXT.nevoa,mc=window.FX&&FX.nevoa;if(!L||!mc)return;var SEQ=[4,5,6,5];
  nv.cs.forEach(function(c,j){vivos.add(c);var o=MGS.get(c);if(!o){var sp=new T.Sprite(new T.SpriteMaterial({map:L[4],alphaTest:.5}));sp.center.set(mc.ax/mc.w,1-mc.ay/mc.h);sp.scale.set(mc.w/PPU*1.5,mc.h/PPU*1.5,1);sp.renderOrder=5;scene.add(sp);o={s:sp};MGS.set(c,o)}
   o.s.material.map=L[SEQ[Math.floor(n/1000*2.2+j*1.7)%SEQ.length]];o.s.material.color.set(nv.fumaca?'#5a5262':nv.poeira?'#c8a878':nv.fetida?'#dde08a':'#ffffff');if(nv.fumaca||nv.poeira||nv.fetida)o.s.material.color.convertSRGBToLinear();o.s.position.set(V.WX(c.x)+1,H(c.x,c.z)*LV+.25,V.WZ(c.z)+1)})});
 MGS.forEach(function(o,k){if(!vivos.has(k)){scene.remove(o.s);MGS.delete(k)}})}

/* ======================================================= luz e escuridão (etapa 5c)
   Cada casa tem luz plena (2), penumbra (1) ou escuro (0): a luz da batalha (dia, penumbra, noite) e as
   fontes (tocha, lanterna, vela, a magia Luz, a Iluminação do besouro de fogo), com raio de luz plena e de
   penumbra em pés (grade 5-10-5) e sem atravessar parede. A visão no escuro (fi.escuro; nas criaturas, sentidos.darkvision) sobe um degrau dentro do
   alcance; a percepção às cegas (sentidos.blindsight) enxerga sem luz. Escuro = escuridão densa: quem não
   enxerga o alvo fica como cego contra ele; dá para se esconder. Penumbra = levemente obscurecido: Percepção
   pela visão com desvantagem (passiva -5). */
var LUZ_AMB={dia:2,penumbra:1,noite:0},LUZ_NOME={dia:'Dia',penumbra:'Penumbra',noite:'Noite'},NIVEL_NOME=['escuro','penumbra','luz plena'];
var luzBat='dia';try{var _lz=localStorage.getItem('vila.luz');if(LUZ_AMB[_lz]!=null)luzBat=_lz}catch(x){}if(MAPA.luz)luzBat=MAPA.luz;
var FONTE={estrelas:{nome:'Forma Estrelada',plena:10,pen:10},diurna:{nome:'Luz do Dia',plena:60,pen:60},armaSagrada:{nome:'Arma Sagrada',plena:20,pen:20},crepusculo:{nome:'Santuário do Crepúsculo',plena:0,pen:30},continua:{nome:'Chama Contínua',plena:20,pen:20},brilha:{nome:'Destruição Marcante',plena:0,pen:5},lua:{nome:'Raio Lunar',plena:0,pen:0},esfera:{nome:'Esfera Flamejante',plena:20,pen:20},laminaFogo:{nome:'Lâmina Flamejante',plena:10,pen:10},fadas:{nome:'Fogo das Fadas',plena:0,pen:10},fogueira:{nome:'fogueira',plena:20,pen:20},globos:{nome:'globos de luz',plena:0,pen:10},tocha:{nome:'tocha',plena:20,pen:20,mao:1},lanterna:{nome:'lanterna coberta',plena:30,pen:30,mao:1},vela:{nome:'vela',plena:0,pen:5,mao:1},
 luz:{nome:'Luz',plena:20,pen:20},chamaMao:{nome:'chama',plena:10,pen:10},ilumina:{nome:'Iluminação',plena:10,pen:10},fogo:{nome:'fogo',plena:20,pen:20}};   /* fogo no mapa: como uma tocha (decisão do Gabriel, 13/12/2026) */
var LUZ_CHAO=[];   /* luzes acesas largadas no chão: {x, z, tipo, dono} */
function luzesDe(u){var L=(u.luzes||[]).slice();if(temTraco(u,'ilumina'))L.push({tipo:'ilumina'});return L}
function luzNaMao(u){return (u.luzes||[]).filter(function(l){return FONTE[l.tipo].mao})}
function fontesLuz(){var L=[];
 U.forEach(function(u){if(u.morto||u.fora||dentro(u))return;luzesDe(u).forEach(function(l){L.push({x:u.x,z:u.z,f:escalaF(FONTE[l.tipo],l.mult)})})});
 LUZ_CHAO.forEach(function(c){L.push({x:c.x,z:c.z,f:escalaF(FONTE[c.tipo],c.mult)})});
 Object.keys(FOGO).forEach(function(k){var f=FOGO[k];L.push({x:f.x,z:f.z,f:escalaF(FONTE.fogo,f.mult)})});
 MAGICO.forEach(function(a){if(FONTE[a.tipo])L.push({x:a.x,z:a.z,f:FONTE[a.tipo]})});
 U.forEach(function(u){if(u.ef.laminaFogo&&!u.morto&&!dentro(u))L.push({x:u.x,z:u.z,f:FONTE.laminaFogo})});
 U.forEach(function(u){['fadas','brilha','armaSagrada','crepusculo','estrelas'].forEach(function(k){if(u.ef[k]&&!u.morto&&!dentro(u))L.push({x:u.x,z:u.z,f:FONTE[k]})})});return L}
/* Controlar Chamas dobra ou corta pela metade a luz de uma chama */
function escalaF(F,m){return m&&m!==1?{nome:F.nome,plena:F.plena*m,pen:F.pen*m,mao:F.mao}:F}
var luzG=null,luzK='';
function grade(){var F=fontesLuz(),k=luzBat+'|'+visV+'|'+F.map(function(f){return f.x+','+f.z+','+f.f.nome+','+f.f.plena+','+f.f.pen}).join(';')+'|'+nuvensAtivas().map(function(n){return n.x+','+n.z+','+n.raio}).join(';');if(k===luzK&&luzG)return luzG;
 var amb=LUZ_AMB[luzBat],g=[],fo=[];
 for(var x=0;x<V.COLS;x++){g.push([]);fo.push([]);for(var z=0;z<V.ROWS;z++){var n=amb,quente=0;
  if(amb<2)F.forEach(function(f){var d=R5.dist(f.x,f.z,x,z)*R5.PE_CASA,v=f.f.plena>0&&d<=f.f.plena?2:d<=f.f.plena+f.f.pen?1:0;if(v>amb&&(v>n||!quente)&&luzAlcanca(f.x,f.z,x,z)){n=Math.max(n,v);quente=1}});
  g[x].push(n);fo[x].push(quente)}}
 luzG={n:g,q:fo};luzK=k;luzVis=true;return luzG}
/* a luz chega da fonte à casa? três raios até a casa, sem contar o obstáculo da própria fonte */
var luzLOS={},luzLOSv=-1;
function luzAlcanca(sx,sz,x,z){if(sx===x&&sz===z)return true;if(luzLOSv!==visV){luzLOS={};luzLOSv=visV}var k=sx+','+sz+'>'+x+','+z;if(luzLOS[k]!=null)return luzLOS[k];
 var ey=H(sx,sz)*LV+.9,gy=H(x,z)*LV+.3,ok=false;[[0,0],[.3,.3],[-.3,-.3],[.3,-.3],[-.3,.3]].forEach(function(o){if(!ok&&raioLivre(sx+.5,ey,sz+.5,x+.5+o[0],gy,z+.5+o[1],true))ok=true});return luzLOS[k]=ok}
/* Nuvem de Tinta (polvos, etapa 5c): densamente obscurecido por 1 minuto (10 rodadas) nas casas de água em volta */
var NUVENS=[];
function nuvensAtivas(){NUVENS=NUVENS.filter(function(n){return n.fim>rodada});return NUVENS}
/* q enxerga através desta escuridão mágica? Quem a conjurou com pontos de feitiçaria (Olhos do Escuro) e, a até 36 m, quem tem a Visão do Diabo ("see normally in darkness, both magical and nonmagical") */
function veTreva(q,n,x,z){return !!(q&&n.treva&&((n.veDono&&n.dono===q)||(q.ef.visaoDiabo&&R5.dist(q.x,q.z,x,z)*R5.PE_CASA<=120)))}
function naNuvem(x,z,q){if(!NUVENS.length||x<0||z<0||x>=V.COLS||z>=V.ROWS)return false;var ag=M[x][z].water;return nuvensAtivas().some(function(n){return (n.nevoa||n.treva||ag)&&!(q&&veTreva(q,n,x,z))&&!(n.nevoa&&!n.granizo&&ventoProtEm(x,z))&&R5.dist(n.x,n.z,x,z)*R5.PE_CASA<=n.raio&&!(n.fora&&n.fora[x+','+z])})}
function cruzaNuvem(a,b){if(!NUVENS.length)return false;var q=a.ef?a:null;if(naNuvem(a.x,a.z,q)||naNuvem(b.x,b.z,q))return true;var dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))*2);
 for(var i=1;i<n;i++){var t=i/n;if(naNuvem(Math.round(a.x+dx*t),Math.round(a.z+dz*t),q))return true}return false}
function soltaTinta(u){u.rec.tinta=0;NUVENS.push({x:u.x,z:u.z,raio:u.fi.tinta.raio,fim:rodada+10,dono:u});u.tintaDash=true;fx('nevoa',peito(u));
 log('<b>'+u.name+'</b> solta uma nuvem de tinta ('+R5.m(u.fi.tinta.raio)+' de raio): a água em volta fica densamente obscurecida por 1 minuto.');checaVisao()}
function nivelLuz(x,z){if(x<0||z<0||x>=V.COLS||z>=V.ROWS)return LUZ_AMB[luzBat];return grade().n[x][z]}
function dvDe(u){return Math.max(u.fi.escuro||0,((u.fi.sentidos||{}).darkvision)||0,u.ef.visaoEscuro?60:0,u.ef.olhosNoite?300:0)}
function cegasDe(u){var b=(u.fi.sentidos||{}).blindsight||0;if(b&&temTraco(u,'ecolocal')&&u.ef.surdo)return 0;return b}
/* percepção às cegas: percebe o alvo sem luz */
function percebe(u,o){var b=cegasDe(u);return !!b&&R5.dist(u.x,u.z,o.x,o.z)*R5.PE_CASA<=b}
/* o nível de luz da casa para quem olha (a visão no escuro sobe um degrau dentro do alcance) */
/* o: a criatura olhada. Visão Umbral: "While in darkness, you are invisible to any creature that relies on darkvision to see you in that darkness" */
function luzPara(u,x,z,o){if(naNuvem(x,z,u))return 0;var n=nivelLuz(x,z);if(n===0&&u.ef.visaoDiabo&&R5.dist(u.x,u.z,x,z)*R5.PE_CASA<=120)return 2;if(n===0&&o&&o.fi&&o.fi.umbral&&o!==u)return 0;if(n<2){var dv=dvDe(u);if(dv&&R5.dist(u.x,u.z,x,z)*R5.PE_CASA<=dv)n++}return n}
function enxergaLuz(u,o){if(u.ef.sombraSeta&&R5.dist(u.x,u.z,o.x,o.z)>1)return false;return percebe(u,o)||(!cruzaNuvem(u,o)&&luzPara(u,o.x,o.z,o)>0)}
/* levemente obscurecido para quem olha: penumbra, ou chuva forte, neve e névoa (etapa 5c); devolve o motivo ou '' */
function obscuroPara(u,o){if(percebe(u,o))return '';var n=luzPara(u,o.x,o.z,o);if(!n)return '';return n===1?'penumbra':teiaEm(o.x,o.z)?'teia':tempo!=='limpo'?TEMPO_MOTIVO[tempo]:''}   /* a Teia também obscurece levemente a área dela */
function penumbraPara(u,o){return !!obscuroPara(u,o)}
function trocaLuzBat(v){if(LUZ_AMB[v]==null)return;luzBat=v;try{if(!MAPA.def)localStorage.setItem('vila.luz',v)}catch(x){}luzK='';
 stage.classList.toggle('luz-penumbra',v==='penumbra');stage.classList.toggle('luz-noite',v==='noite');
 [].forEach.call(document.querySelectorAll('#luzSel [data-l]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.l===v))});
 checaVisao();orderBar();if(prep)prepPinta();else if(ativo&&!busy){painel(ativo);menu()}}
/* acender, largar e pegar uma luz de mão; a magia Luz vai num objeto de quem é tocado */
var ACENDE={tocha:'Acender tocha',lanterna:'Acender lanterna',vela:'Acender vela'};
function acendeLuz(u,tipo){u.rec[tipo]--;if(tipo==='lanterna')u.rec.lanterna=0;(u.luzes=u.luzes||[]).push({tipo:tipo});flutua(u,FONTE[tipo].nome,'#ffd890');
 log('<b>'+u.name+'</b> acende '+(tipo==='lanterna'?'a lanterna':'uma '+FONTE[tipo].nome)+' ('+luzTxt(FONTE[tipo])+'). Ocupa uma mão.');checaVisao()}
function luzTxt(f){return (f.plena?'luz plena '+R5.m(f.plena)+' e ':'')+'penumbra '+(f.plena?'mais ':'')+R5.m(f.pen)}
function largaLuz(u,l,msg){u.luzes.splice(u.luzes.indexOf(l),1);LUZ_CHAO.push({x:u.x,z:u.z,tipo:l.tipo,dono:u,mult:l.mult});if(msg!==false)log(msg||'<b>'+u.name+'</b> larga a '+FONTE[l.tipo].nome+' no chão; ela continua acesa.');checaVisao()}
function luzesPerto(u){return LUZ_CHAO.filter(function(c){return !c.servo&&Math.max(Math.abs(c.x-u.x),Math.abs(c.z-u.z))<=1&&Math.abs(H(c.x,c.z)-altura(u))*R5.PE_NIVEL<=5})}
function pegaLuz(u,c){LUZ_CHAO.splice(LUZ_CHAO.indexOf(c),1);(u.luzes=u.luzes||[]).push({tipo:c.tipo,mult:c.mult});log('<b>'+u.name+'</b> pega a '+FONTE[c.tipo].nome+' acesa do chão.');checaVisao()}
function largaTudo(u){luzNaMao(u).forEach(function(l){largaLuz(u,l,'A '+FONTE[l.tipo].nome+' de <b>'+u.name+'</b> cai no chão, acesa.')})}
function poeMagiaLuz(u,alvo){U.forEach(function(o){if(o.luzes)o.luzes=o.luzes.filter(function(l){return !(l.tipo==='luz'&&l.fonte===u)})});
 (alvo.luzes=alvo.luzes||[]).push({tipo:'luz',fonte:u});checaVisao()}
function luzChaoTxt(x,z){var L=LUZ_CHAO.filter(function(c){return c.x===x&&c.z===z});return L.length?' · no chão: '+L.map(function(c){return FONTE[c.tipo].nome+' acesa'}).join(', '):''}
/* luz e sombra no desenho: uma textura de uma casa por texel, filtrada (degradê suave entre as casas), que
   multiplica a cor do terreno, das construções e dos bonecos (onBeforeCompile; os efeitos e as marcas ficam fora) */
var luzVis=true,LUZTX=(function(){var d=new Uint8Array(V.COLS*V.ROWS*4).fill(255),t=new T.DataTexture(d,V.COLS,V.ROWS,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
var LUZU={uLuz:{value:LUZTX},uLuzO:{value:new T.Vector2(V.WX(0),V.WZ(0))},uLuzS:{value:new T.Vector2(V.COLS,V.ROWS)}};
var COR_LUZ={amb:[[52,56,92],[156,160,200],[255,255,255]],fonte:[[52,56,92],[176,150,128],[255,238,212]],tinta:[30,22,46]};
function pintaLuz(){var g=grade(),d=LUZTX.image.data;for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){var c=naNuvem(x,z)?COR_LUZ.tinta:(g.q[x][z]?COR_LUZ.fonte:COR_LUZ.amb)[g.n[x][z]],i=(z*V.COLS+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}LUZTX.needsUpdate=true;luzVis=false}
function poeLuzMat(mat,sprite){if(!mat||mat.__luz)return;mat.__luz=1;var ant=mat.onBeforeCompile;
 mat.onBeforeCompile=function(sh,r){if(ant)ant.call(this,sh,r);sh.uniforms.uLuz=LUZU.uLuz;sh.uniforms.uLuzO=LUZU.uLuzO;sh.uniforms.uLuzS=LUZU.uLuzS;
  sh.vertexShader='varying vec2 vLuzP;\n'+sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n vLuzP='+(sprite?'(modelMatrix*vec4(0.,0.,0.,1.)).xz':'(modelMatrix*vec4(transformed,1.)).xz')+';');
  sh.fragmentShader='uniform sampler2D uLuz;uniform vec2 uLuzO,uLuzS;varying vec2 vLuzP;\n'+sh.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb*=texture2D(uLuz,(vLuzP-uLuzO)/uLuzS).rgb;\n#include <fog_fragment>')};
 mat.customProgramCacheKey=function(){return 'luz'+(sprite?'s':'m')+(mat.__pont?'p':'')};   /* o onBeforeCompile padrão do three sempre existe: a chave diz se tem o pontilhado (e a aura), senão o programa de outro material é reaproveitado sem eles */mat.needsUpdate=true}
/* os objetos soltos no chão (por enquanto, pedras): um sprite pequeno de pixel art na casa, aceso pela luz do mapa */
var SOL_S=new Map();
function desenhaSoltos(){var vivos=new Set();SOLTOS.forEach(function(c,i){vivos.add(c);var s=SOL_S.get(c);
  if(!s){var m=new T.SpriteMaterial({map:TIRO.pedra,alphaTest:.5});poeLuzMat(m,true);s=new T.Sprite(m);s.center.set(.5,0);s.scale.set(9/PPU,6/PPU,1);s.renderOrder=2;scene.add(s);SOL_S.set(c,s)}
  var k=SOLTOS.filter(function(o,j){return j<i&&o.x===c.x&&o.z===c.z}).length;s.position.set(V.WX(c.x)+.5+camF.x*.28+camR.x*(k*.18-.1),H(c.x,c.z)*LV+(c.servo?.7:.01),V.WZ(c.z)+.5+camF.z*.28+camR.z*(k*.18-.1))});
 SOL_S.forEach(function(s,c){if(!vivos.has(c)){scene.remove(s);SOL_S.delete(c)}})}
/* a chama da tocha, da lanterna e da vela: a mesma chama do fogo (fx/chama), menor, na mão ou no chão */
var CHL=new Map(),ESC_CH={tocha:.62,lanterna:.5,vela:.36,fogueira:.95};
function animaChamasLuz(n){var CH=FXT.chama,mc=window.FX&&FX.chama;if(!CH)return;var vivos=new Set();
 function poe(k,tipo,x,y,z,fase){vivos.add(k);var o=CHL.get(k);if(!o){var sp=new T.Sprite(new T.SpriteMaterial({map:CH[0],alphaTest:.5}));sp.center.set(mc.ax/mc.w,1-mc.ay/mc.h);var e=ESC_CH[tipo]||.5;sp.scale.set(mc.w/PPU*e,mc.h/PPU*e,1);sp.renderOrder=6;scene.add(sp);o={s:sp,fase:fase};CHL.set(k,o)}
  o.s.material.map=CH[Math.floor(n/1000*FX.chama.fps+o.fase)%CH.length];o.s.position.set(x,y,z)}
 U.forEach(function(u){if(u.morto||u.fora||dentro(u)||mostraU(u)===0)return;(u.luzes||[]).filter(function(l){return l.tipo==='continua'}).forEach(function(l){var p=u.spr.position;poe(l,'tocha',p.x+camR.x*.32+camF.x*.35,p.y+(49-u.F.top)*.45/PPU,p.z+camR.z*.32+camF.z*.35,u.i*3+2)});
  luzNaMao(u).forEach(function(l){var p=u.spr.position;
  poe(l,l.tipo,p.x+camR.x*.2+camF.x*.12,p.y+(49-u.F.top)*.5/PPU,p.z+camR.z*.2+camF.z*.12,u.i*3)});
  (u.luzes||[]).filter(function(l){return l.tipo==='chamaMao'}).forEach(function(l){var p=u.spr.position;poe(l,'vela',p.x-camR.x*.2+camF.x*.12,p.y+(49-u.F.top)*.5/PPU,p.z-camR.z*.2+camF.z*.12,u.i*3+1)})});
 LUZ_CHAO.forEach(function(c,i){poe(c,c.tipo,V.WX(c.x)+.5+camF.x*.3,H(c.x,c.z)*LV+(c.servo?.7:0),V.WZ(c.z)+.5+camF.z*.3,i*5)});
 MAGICO.forEach(function(a,i){if(a.tipo!=='fogueira')return;if(!a.ks)a.ks=[{},{},{}];a.ks.forEach(function(kk,j){var dx=[-.2,.18,0][j],dz=[.05,.08,-.06][j];poe(kk,'fogueira',V.WX(a.x)+.5+camR.x*dx+camF.x*(.3+dz),H(a.x,a.z)*LV,V.WZ(a.z)+.5+camR.z*dx+camF.z*(.3+dz),i*7+j*3)})});
 CHL.forEach(function(o,k){if(!vivos.has(k)){scene.remove(o.s);CHL.delete(k)}})}
function luzNosMateriais(){V.terrain.forEach(function(m){poeLuzMat(m.material,false)});V.props.forEach(function(p){poeLuzMat(p.material,true)});U.forEach(function(u){poeLuzMat(u.mat,true)})}

/* ======================================================= tempo (etapa 5c): chuva forte, neve e névoa
   Tudo fica levemente obscurecido: Percepção pela visão com desvantagem (passiva -5) e a Máscara da Natureza
   esconde em qualquer lugar. A chuva forte apaga chama aberta (tocha, vela e o fogo no mapa; a lanterna é
   fechada) e não deixa acender. No desenho, um ladrilho em pixel (CLIMA, da bancada de efeitos do PixelLab)
   repetido na tela inteira, na escala dos pixels do mapa. */
var TEMPO_NOME={limpo:'Limpo',chuva:'Chuva forte',neve:'Neve',nevoa:'Névoa'},TEMPO_MOTIVO={chuva:'chuva forte',neve:'neve',nevoa:'névoa'};
var tempo='limpo';try{var _tp=localStorage.getItem('vila.tempo');if(TEMPO_NOME[_tp])tempo=_tp}catch(x){}if(MAPA.tempo)tempo=MAPA.tempo;
var ABERTA={tocha:1,vela:1};
/* apagar a luz que alguém segura, num lugar só: a tocha, a vela ou a lanterna continua com a pessoa, apagada, e dá para acender de novo */
function apagaLuzDe(o,l){o.luzes.splice(o.luzes.indexOf(l),1);if(!o.rec)return;if(l.tipo==='lanterna')o.rec.lanterna=1;else if(ABERTA[l.tipo])o.rec[l.tipo]=(o.rec[l.tipo]||0)+1}
/* as chamas expostas (tocha e vela), na mão e no chão, das casas que passam em na(x, z); lanterna: função que decide cada uma (Lufada de Vento: 50%). Devolve quantas apagou */
function apagaExpostas(na,lanterna){var n=0,vai=function(l){return !!ABERTA[l.tipo]||(l.tipo==='lanterna'&&!!lanterna&&lanterna())};
 U.forEach(function(o){if(o.luzes&&na(o.x,o.z))o.luzes.filter(vai).forEach(function(l){apagaLuzDe(o,l);n++})});
 for(var i=LUZ_CHAO.length-1;i>=0;i--)if(na(LUZ_CHAO[i].x,LUZ_CHAO[i].z)&&vai(LUZ_CHAO[i])){LUZ_CHAO.splice(i,1);n++}return n}
/* tira a névoa das casas (Destruir Água, só a de água; o vento forte, também a fumaça e a poeira). Devolve de quantas casas saiu */
function dispersaNevoa(cel,soAgua){var n=0;NUVENS.forEach(function(nv){if(!nv.nevoa||nv.granizo||nv.fim<=rodada||(soAgua&&(nv.fumaca||nv.poeira||nv.fetida)))return;
 cel.forEach(function(q){var k=q[0]+','+q[1];if(R5.dist(nv.x,nv.z,q[0],q[1])*R5.PE_CASA<=nv.raio&&!(nv.fora&&nv.fora[k])){(nv.fora=nv.fora||{})[k]=1;n++;if(!soAgua)MAGICO.filter(function(a){return a.tipo==='fetida'&&a.dono===nv.dono&&a.x===q[0]&&a.z===q[1]}).forEach(tiraUm)}});nv.cs=null});return n}
function trocaTempo(v){if(!TEMPO_NOME[v])return;tempo=v;try{if(!MAPA.def)localStorage.setItem('vila.tempo',v)}catch(x){}
 [].forEach.call(document.querySelectorAll('#tempoSel [data-t]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.t===v))});
 if(v==='chuva')chuvaApaga();
 log(v==='limpo'?'O tempo abre.':'<b>'+TEMPO_NOME[v]+'</b>: tudo fica levemente obscurecido (Percepção pela visão com desvantagem).'+(v==='chuva'?' A chuva apaga chama aberta.':''));
 climaK='';checaVisao();if(prep)prepPinta();else if(ativo&&!busy){painel(ativo);menu()}}
function chuvaApaga(){var n=apagaExpostas(function(){return true}),f=Object.keys(FOGO);f.forEach(function(k){apaga(k)});
 if(n||f.length)log('A chuva forte apaga '+[n?n+' chama'+(n>1?'s':'')+' de tocha ou vela':'',f.length?'o fogo de '+f.length+' casa'+(f.length>1?'s':''):''].filter(Boolean).join(' e ')+'.');checaVisao()}
var climaC=null,climaK='',climaF={};
function quadroClima(nome,k,px){var key=nome+k+'@'+px;if(climaF[key])return climaF[key];var m=CLIMA[nome],im=climaF['img'+nome];if(!im||!im.complete||!im.naturalWidth)return null;
 var c=document.createElement('canvas');c.width=m.w*px;c.height=m.h*px;var g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,(k%m.cols)*m.w,Math.floor(k/m.cols)*m.h,m.w,m.h,0,0,m.w*px,m.h*px);return climaF[key]=c}
function animaClima(n){if(!window.CLIMA)return;if(!climaC){climaC=document.createElement('canvas');climaC.className='clima';climaC.setAttribute('aria-hidden','true');stage.insertBefore(climaC,stage.querySelector('.vinheta'));
  Object.keys(CLIMA).forEach(function(k){var im=new Image();im.src=CLIMA[k].src;climaF['img'+k]=im})}
 var W=stage.clientWidth,Hh=stage.clientHeight;
 if(tempo==='limpo'){if(climaK!=='limpo'){climaC.hidden=true;climaK='limpo'}return}
 var m=CLIMA[tempo],k=Math.floor(n/1000*m.fps)%m.n,px=C.PX,key=tempo+k+'|'+px+'|'+W+'x'+Hh;if(key===climaK)return;
 var q=quadroClima(tempo,k,px);if(!q)return;climaK=key;climaC.hidden=false;
 if(climaC.width!==W||climaC.height!==Hh){climaC.width=W;climaC.height=Hh}
 var g=climaC.getContext('2d');g.clearRect(0,0,W,Hh);g.fillStyle=g.createPattern(q,'repeat');g.fillRect(0,0,W,Hh)}

/* ======================================================= preparação (etapa 5b), como a formação do FFT
   Antes da iniciativa: escolher quais heróis entram e em que casa da área azul (5x5 em volta da praça).
   Quem fica de fora (u.fora) não aparece nem ocupa casa e sai da batalha ao começar. A formação fica
   guardada neste navegador (vila.prep) e volta no Recomeçar. Nos testes, window.__semPrep pula tudo. */
var PREP_C=(typeof MAPA!=='undefined'&&MAPA&&MAPA.prepC)||[5,7],PREP_R=2;
function prepZona(x,z){if(x<0||z<0||x>=V.COLS||z>=V.ROWS)return false;if(Math.max(Math.abs(x-PREP_C[0]),Math.abs(z-PREP_C[1]))>PREP_R)return false;
 var t=M[x][z];return !!t.walk&&!t.water&&!t.tree&&!t.barrel}
function prepHerois(){return U.filter(function(o){return o.team==='a'&&!o.criatura})}
function prepLivre(x,z,menos){var o=occ(x,z);return prepZona(x,z)&&(!o||o===menos)}
function prepGuarda(){if(MAPA&&MAPA.def)return;var g={fora:[],pos:{},fam:{}};prepHerois().forEach(function(u){if(u.fora)g.fora.push(u.slot);else{g.pos[u.slot]=[u.x,u.z];if(u.famForma)g.fam[u.slot]=u.famForma}});try{localStorage.setItem('vila.prep',JSON.stringify(g))}catch(x){}}
function prepMove(u,x,z){u.x=u.px=x;u.z=u.pz=z;u.py=H(x,z);u.f=[1,0]}
function prepPrimeira(u){for(var r=0;r<=PREP_R;r++)for(var dx=-r;dx<=r;dx++)for(var dz=-r;dz<=r;dz++){var x=PREP_C[0]+dx,z=PREP_C[1]+dz;if(Math.max(Math.abs(dx),Math.abs(dz))===r&&prepLivre(x,z,u))return [x,z]}return null}
function abrePrep(){
 var g=null;if(!(MAPA&&MAPA.def)){try{g=JSON.parse(localStorage.getItem('vila.prep')||'null')}catch(x){}}
 prep={sel:null};
 if(g&&g.pos){var H5=prepHerois();
  H5.forEach(function(u){if((g.fora||[]).indexOf(u.slot)>=0)u.fora=true});
  H5.forEach(function(u){var p=g.pos[u.slot];if(!u.fora&&p&&prepLivre(p[0],p[1],u))prepMove(u,p[0],p[1])});
  H5.forEach(function(u){if(u.fora)return;var o=occ(u.x,u.z);if(o!==u||!prepZona(u.x,u.z)){var c=prepPrimeira(u);if(c)prepMove(u,c[0],c[1]);else u.fora=true}});
  H5.forEach(function(u){var k=g.fam&&g.fam[u.slot];if(!u.fora&&k&&!u.familiarU&&temMagia(u,'encontrar-familiar')&&FAMILIARES.indexOf(k)>=0)poeFamiliar(u,k)})}
 prep.sel=prepHerois().filter(function(u){return !u.fora})[0]||prepHerois()[0];
 stage.classList.add('prep');checaVisao();orderBar();
 pontoR={toca:prepToca};prepPinta();if(prep.sel){painel(prep.sel);focus(prep.sel)}
 prepPerguntaTempo()}
/* Armadilha (1 minuto) só se arma na preparação, e só se o mestre disser que os heróis tiveram tempo (decisão do Gabriel, 15/12/2026) */
function prepPerguntaTempo(){if(!prepHerois().some(function(u){return temMagia(u,'armadilha')}))return;
 escolheOpcaoR('Preparação','Os heróis tiveram tempo para se preparar? Armar uma Armadilha leva 1 minuto.',[{v:true,rot:'Sim, tiveram tempo',ic:'ok'},{v:false,rot:'Não, é de surpresa',ic:'recua'}]).then(function(v){if(!prep)return;prep.tempo=!!v;log(v?'O mestre diz que os heróis tiveram tempo de se preparar.':'Os heróis não tiveram tempo de se preparar: nada de Armadilha.');prepPinta()})}
function prepArma(t){var u=prep.arma,x=t[0],z=t[1],a=armadilhaEm(x,z);if(!u)return;
 if(a){if(a.dono!==u){prepAviso='Essa armadilha é de '+a.dono.name+'.';prepPinta();return}tiraUm(a);u.slots[a.gasto]++;log('<b>'+u.name+'</b> desfaz a Armadilha (o espaço volta).');prepPinta();return}
 if(!prepZona(x,z)){prepAviso='Arme numa casa azul: é a área dos heróis.';prepPinta();return}
 if(occ(x,z)){prepAviso='Essa casa está ocupada.';prepPinta();return}
 if(!circulosPossiveis(u,'armadilha').length){prepAviso=u.name+' está sem espaços de 1º círculo.';prepPinta();return}
 var c=espacoDe(u,'armadilha'),cj=cjDe(u,'armadilha');u.slots[c]--;var ar={tipo:'armadilha',x:x,z:z,dono:u,cd:cj.cd,gasto:c,fim:rodada+4800,preso:null};MAGICO.push(ar);decalMagico(ar);fx('arcano_hit',noChao(x,z),{tinta:'#d8b66a'});
 log('<b>'+u.name+'</b> arma uma Armadilha ('+(c>1?c+'º círculo, ':'')+'CD '+cj.cd+'): quem entrar nela faz Destreza.');prepPinta()}
async function prepFamiliar(u){var ops=[{v:'__nenhum',rot:u.familiarU?'Dispensar o familiar':'Sem familiar',ic:'x'}];
 FAMILIARES.forEach(function(k){if(casaParaFamiliar(u,k,true))ops.push({v:k,rot:R5.CRIATURAS[k].nome,ic:'ponto'})});
 var v=await escolheOpcaoR('Encontrar Familiar','Que forma o familiar de '+u.name+' toma? Ele entra do lado dos heróis, com a vez dele, e entrega magias de toque.',ops);if(!prep)return;
 if(v==='__nenhum'){if(u.familiarU)log('<b>'+u.name+'</b> dispensa o familiar.');tiraFamiliar(u)}
 else{var f=poeFamiliar(u,v);if(f)log('<b>'+u.name+'</b> chama o familiar: '+R5.CRIATURAS[v].nome.toLowerCase()+'.');else prepAviso='Não há casa livre para essa forma.'}
 prepGuarda();prepPinta()}
function prepMoveFam(f,t){if(!prepZona(t[0],t[1])&&!(R5.CRIATURAS[f.id].nado&&!R5.CRIATURAS[f.id].desloc)){prepAviso='Escolha uma casa azul.';prepPinta();return}
 if(occ(t[0],t[1])&&occ(t[0],t[1])!==f||!casaLivreCriatura(R5.CRIATURAS[f.id],t[0],t[1])&&!(t[0]===f.x&&t[1]===f.z)){prepAviso='Essa casa não serve para '+f.name.split(' de ')[0].toLowerCase()+'.';prepPinta();return}
 f.x=f.px=t[0];f.z=f.pz=t[1];f.py=H(t[0],t[1]);olhar(f,f.familiar);prep.movFam=null;checaVisao();prepPinta()}
function prepEscolhe(u){prep.sel=u;if(prep.arma&&prep.arma!==u)prep.arma=null;painel(u);if(!u.fora)focus(u);prepPinta()}
function prepToca(k){if(!prep)return;var o=k.u;
 if(o&&o.familiar){prep.movFam=prep.movFam===o?null:o;prep.arma=null;prepAviso=prep.movFam?'Toque numa casa azul livre para mudar '+o.name+' de lugar.':'';prepPinta();return}
 if(prep.movFam){var tf=k.t||(o?[o.x,o.z]:null);if(tf)prepMoveFam(prep.movFam,tf);return}
 if(prep.arma){var ta=k.t||(o?[o.x,o.z]:null);if(ta)prepArma(ta);return}
 if(o&&o.team==='a'&&!o.criatura){prepEscolhe(o);return}
 var t=k.t;if(!t||!prep.sel)return;
 if(!prepZona(t[0],t[1])){prepAviso='Escolha uma casa azul: é a área dos heróis.';prepPinta();return}
 var u=prep.sel,q=occ(t[0],t[1]);
 if(q&&q!==u&&(q.team!=='a'||q.criatura)){prepAviso='Essa casa está ocupada.';prepPinta();return}
 if(q&&q!==u){if(u.fora){prepAviso='Essa casa já tem '+q.name+'. Escolha uma livre.';prepPinta();return}var vx=u.x,vz=u.z;prepMove(q,vx,vz)}
 var entrou=u.fora;u.fora=false;prepMove(u,t[0],t[1]);if(entrou)u.op=0;checaVisao();prepGuarda();painel(u);prepPinta()}
function prepFora(u,fora){if(fora){u.fora=true;tiraFamiliar(u);if(prep.arma===u)prep.arma=null;MAGICO.filter(function(a){return a.tipo==='armadilha'&&a.dono===u}).forEach(function(a){u.slots[a.gasto]++;tiraUm(a)})}else{var c=prepZona(u.x,u.z)&&prepLivre(u.x,u.z,u)?[u.x,u.z]:prepPrimeira(u);if(!c){prepAviso='Não sobrou casa livre na área azul.';prepPinta();return}u.fora=false;prepMove(u,c[0],c[1]);u.op=0;focus(u)}
 checaVisao();prepGuarda();prepPinta()}
var prepAviso='';
function prepPinta(){if(!prep)return;
 if(!pontoR||pontoR.toca===prepToca)pontoR={toca:prepToca};else return;limpaMarcas();
 for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++){if(!prepZona(x,z))continue;var o=occ(x,z);if(prep.sel&&o===prep.sel)marca(x,z,'aliado');else marca(x,z,'mover')}
 var H5=prepHerois(),na=H5.filter(function(u){return !u.fora}),fo=H5.filter(function(u){return u.fora}),s=prep.sel;
 function li(u){return '<button class="ci hr'+(u===s?' vivo':'')+(u.fora?' fora':'')+'" data-h="'+u.i+'"'+(u===s?' aria-pressed="true"':'')+'><img src="'+u.busto+'" alt=""><span>'+u.name+'</span><small class="det">'+u.cls+'</small></button>'}
 var h='<div class="cab"><span class="tt">Preparação</span></div><div class="lista">';
 h+='<div class="sec"><span>Na batalha · '+na.length+' de '+H5.length+'</span></div>'+na.map(li).join('');
 if(fo.length)h+='<div class="sec"><span>Fora da batalha</span></div>'+fo.map(li).join('');
 h+='<div class="sec"><span>Batalha</span></div><button class="ci" data-p="luz">'+ic(luzBat==='dia'?'sol':'lua')+'<span>Luz: '+LUZ_NOME[luzBat]+'</span><small class="det">toque para trocar (dia, penumbra, noite)</small></button>'+
  '<button class="ci" data-p="tempo">'+ic(tempo==='limpo'?'sol':'nevoa')+'<span>Tempo: '+TEMPO_NOME[tempo]+'</span><small class="det">toque para trocar (limpo, chuva, neve, névoa)</small></button>';
 var fams=H5.filter(function(u){return !u.fora&&temMagia(u,'encontrar-familiar')}),arm=prep.tempo?H5.filter(function(u){return !u.fora&&temMagia(u,'armadilha')}):[];
 if(fams.length||arm.length)h+='<div class="sec"><span>Preparar a luta</span></div>';
 fams.forEach(function(u){var f=u.familiarU;h+='<button class="ci'+(f&&prep.movFam===f?' vivo':'')+'" data-p="fam" data-u="'+u.i+'">'+ic('mira')+'<span>Familiar: '+(f?R5.CRIATURAS[f.id].nome:'nenhum')+'</span><small class="det">'+u.name+(f?' · toque nele no mapa para mudar de lugar':' · toque para escolher a forma')+'</small></button>'});
 if(prep.tempo){
  if(arm.length){
   arm.forEach(function(u){var ps=circulosPossiveis(u,'armadilha').length,n=MAGICO.filter(function(a){return a.tipo==='armadilha'&&a.dono===u}).length,on=prep.arma===u;
    h+='<button class="ci'+(on?' vivo':'')+(ps||on?'':' off')+'" data-p="armar" data-u="'+u.i+'"'+(on?' aria-pressed="true"':'')+((ps||on)?'':' aria-disabled="true"')+'>'+ic('recua')+'<span>Armar Armadilha</span><small class="det">'+u.name+(n?' · '+n+' armada'+(n>1?'s':''):'')+(ps?'':' · sem espaço de 1º')+'</small></button>'})}}
 h+='</div><div class="pe">';
 if(s)h+=s.fora?'<button class="ci" data-p="entra">'+ic('mover')+'<span>Pôr na batalha</span><small class="det">'+s.name+' · na primeira casa livre</small></button>':
  '<button class="ci'+(na.length>1?'':' off')+'" data-p="sai"'+(na.length>1?'':' aria-disabled="true"')+'>'+ic('recua')+'<span>Tirar da batalha</span><small class="det">'+s.name+'</small></button>';
 if(s)h+='<button class="ci" data-p="troca">'+ic('abrir')+'<span>Trocar personagem</span><small class="det">'+s.name+'</small></button>';
 h+='<button class="ci'+(na.length?'':' off')+'" data-p="vai"'+(na.length?'':' aria-disabled="true"')+'>'+ic('ok')+'<span>Começar a batalha</span>'+(na.length?'<small class="det">'+na.length+' herói'+(na.length>1?'s':'')+'</small>':'')+'</button></div>';
 var ar0=prep.arma,aj=prepAviso||(ar0?'Toque numa casa azul livre para armar a Armadilha de '+ar0.name+' (toque numa armadilha dela para desfazer).':s?(s.fora?s.name+' está fora: toque numa casa azul para pôr na batalha.':'Toque numa casa azul para mudar '+s.name+' de lugar, ou em outro herói.'):'Toque num herói.');
 h+='<p class="aj'+(prepAviso?' no':'')+'" role="status">'+aj+'</p>';prepAviso='';
 cmd.innerHTML=h;var novo=cmd.hidden;cmd.hidden=false;cmd.className=cmd.className.replace(/\s*\bm-[\w-]+/g,'').replace(/\s*\b(esq|sem-rabo|notabaixo)\b/g,'')+' m-'+(menuModo==='dir-meio'?'dir-meio':'esq-meio');cmd.style.transform='';
 if(novo){cmd.classList.remove('abre');void cmd.offsetWidth;cmd.classList.add('abre')}
 [].forEach.call(cmd.querySelectorAll('[data-h]'),function(b){b.onclick=function(){var u=U[+b.dataset.h];if(u)prepEscolhe(u)}});
 [].forEach.call(cmd.querySelectorAll('[data-p]'),function(b){b.onclick=function(){if(b.getAttribute('aria-disabled'))return;var k=b.dataset.p;
  if(k==='tempo'){trocaTempo({limpo:'chuva',chuva:'neve',neve:'nevoa',nevoa:'limpo'}[tempo]);return}
  if(k==='luz'){trocaLuzBat({dia:'penumbra',penumbra:'noite',noite:'dia'}[luzBat]);return}
  if(k==='fam'){prep.arma=null;prep.movFam=null;prepFamiliar(U[+b.dataset.u]);return}
  if(k==='armar'){var ua=U[+b.dataset.u];prep.arma=prep.arma===ua?null:ua;if(prep.arma)prep.sel=ua;prepPinta();return}
  if(k==='vai')fechaPrep();else if(k==='troca')troca.abre(prep.sel);else if(k==='sai')prepFora(prep.sel,true);else if(k==='entra')prepFora(prep.sel,false)}});
 arranjo();medeMenu();cmd.style.setProperty('--cmd-top',Math.round(Math.max(LIM.t0,LIM.t0+(LIM.f0-LIM.t0-menuH)/2))+'px')}
function fechaPrep(){if(!prep)return;var na=prepHerois().filter(function(u){return !u.fora});if(!na.length)return;
 prepGuarda();var tira=U.filter(function(u){return u.fora});
 tira.forEach(function(u){scene.remove(u.spr);scene.remove(u.sh);U.splice(U.indexOf(u),1)});U.forEach(function(u,i){u.i=i});
 if(tira.length)log(tira.map(function(u){return '<b>'+u.name+'</b>'}).join(', ')+' fica'+(tira.length>1?'m':'')+' fora da batalha.');
 prep=null;pontoR=null;limpaMarcas();stage.classList.remove('prep');cmd.hidden=true;cmd.innerHTML='';aplicaModo();sel=null;mostraAlvo(null);checaVisao();comecaBatalha()}

/* ======================================================= começo */
luzNosMateriais();stage.classList.toggle('luz-penumbra',luzBat==='penumbra');stage.classList.toggle('luz-noite',luzBat==='noite');
[].forEach.call(document.querySelectorAll('#tempoSel [data-t]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.t===tempo));b.onclick=function(){trocaTempo(b.dataset.t)}});
[].forEach.call(document.querySelectorAll('#luzSel [data-l]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.l===luzBat));b.onclick=function(){trocaLuzBat(b.dataset.l)}});
V.msg.style.display='none';requestAnimationFrame(frame);arranjo();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){arranjo()});
/* Emboscada (manobra): quem a tem pode somar um dado de superioridade à iniciativa */
async function emboscadaIni(){var L=ORDEM.filter(function(u){return u.team==='a'&&u.fi.manobras&&u.fi.manobras.indexOf('emboscada')>=0&&u.rec.superioridade>0});
 for(var i=0;i<L.length;i++){var u=L[i],r=await escolheOpcaoR('Emboscada','Iniciativa de '+u.name+': '+u.ini+'. Somar um dado de superioridade (d'+dadoDe(u)+')?',[{v:'sim',rot:'Somar'},{v:'nao',rot:'Guardar'}]);if(r!=='sim')continue;var d=R5.d(dadoDe(u));u.rec.superioridade--;u.ini+=d;log('<b>'+u.name+'</b> usa Emboscada: +'+d+' na iniciativa ('+u.ini+').')}
 ORDEM.sort(function(a,b){return b.ini-a.ini||b.fi.atr.des-a.fi.atr.des});companheirosNaOrdem();orderBar()}
function comecaBatalha(){rolaIniciativa();orderBar();
 (async function(){busy=true;await emboscadaIni();await mostra({titulo:'Iniciativa',linhas:ORDEM.slice(0,10).map(function(u){return {rot:u.name,chips:[{v:u.iniD,f:20}],resto:R5.sinal(u.fi.ini)+' = '+u.ini,fim:'',cls:''}})});busy=false;await proximoTurno()})()}
/* mapa de teste: o que já começa no mapa (luzes nas mãos, tochas no chão, fogo); a batalha começa direto */
DEF.forEach(function(d,i){if(d.familiar&&U[i]&&!U[i].familiarU)poeFamiliar(U[i],d.familiar)});
if(MAPA.inicio){MAPA.inicio({luz:function(nome,tipo){var u=U.filter(function(o){return o.name===nome})[0];if(u)(u.luzes=u.luzes||[]).push({tipo:tipo})},
 tochaNoChao:function(x,z){LUZ_CHAO.push({x:x,z:z,tipo:'tocha',dono:null})},pedra:function(x,z){poeObjeto(x,z)},acende:function(x,z){acende(x,z)},criatura:function(k,x,z,time){poeCriatura(k,x,z,time||'b',{semIni:true})}});checaVisao()}
if(window.__semPrep||(MAPA.def&&!MAPA.prep))comecaBatalha();else abrePrep();
window.__G={U:U,R5:R5,estado:function(){return {ativo:ativo&&ativo.name,busy:busy,modo:modo&&modo.tipo,rodada:rodada,prep:!!prep}},
 prepToca:function(x,z,nome){var u=nome?U.filter(function(o){return o.name===nome})[0]:null;prepToca({u:u||null,t:x==null?null:[x,z]})},
 luz:function(v){if(v)trocaLuzBat(v);return luzBat},tempo:function(v){if(v)trocaTempo(v);return tempo},nivelLuz:function(x,z){return nivelLuz(x,z)},luzPara:function(a,x,z){var u=U.filter(function(o){return o.name===a})[0];return luzPara(u,x,z)},
 ve:function(a,b){var u=U.filter(function(o){return o.name===a})[0],o=U.filter(function(o){return o.name===b})[0];return ve(u,o)},luzChao:function(){return LUZ_CHAO.map(function(c){return [c.tipo,c.x,c.z]})},
 prep:function(){if(!prep)return null;var H5=prepHerois();return {sel:prep.sel&&prep.sel.name,na:H5.filter(function(u){return !u.fora}).map(function(u){return [u.name,u.x,u.z]}),fora:H5.filter(function(u){return u.fora}).map(function(u){return u.name}),zona:(function(){var n=0;for(var x=0;x<V.COLS;x++)for(var z=0;z<V.ROWS;z++)if(prepZona(x,z))n++;return n})()}},menu:function(){return pilha.length?pilha[pilha.length-1].L.map(function(i){return i.rot+(i.ok?'':' (x)')}):[]},
 item:function(rot){var p=pilha[pilha.length-1];var it=p&&p.L.filter(function(i){return i.rot===rot})[0];return it?[it.ok,it.dir,it.dica]:null},
 escolhe:function(rot){var p=pilha[pilha.length-1];var it=p&&p.L.filter(function(i){return i.rot===rot})[0];if(it&&it.ok){it.fn();return true}if(!it&&['Ação','Atacar','Atacar de novo','Magia','Ação bônus','Ação extra','Truques','1º círculo','2º círculo','3º círculo','Mover','◂ Voltar'].indexOf(rot)>=0)return true;return false},
 toca:function(x,z){var o=occ(x,z);tap0({u:o,t:[x,z]})},caminhos:function(){return caminho},rapido:function(){rapido=true;reaTeste='sempre';semConfirma=true},semConfirma:function(v){semConfirma=!!v},reacoes:function(m){reaTeste=m},poeCriatura:function(k,x,z,t){var u=poeCriatura(k,x,z,t||'b');return u?u.name:null},pontoR:function(){return !!pontoR},pergunta:function(){return reageFim?reageEl.textContent:null},responde:function(sim){if(!reageFim)return false;reageEl.querySelector('[data-r='+(sim?'sim':'nao')+']').click();return true},ajuste:function(nome,k,a){var u=U.filter(function(o){return o.name===nome})[0];if(a)mudaAjuste(u,k,a);return ajusteDe(u,k)},auto:function(v){auto=v},
 forca:function(f){return f({formasDe:formasDe,voltaForma:voltaForma,surtoFeiticeiro:surtoFeiticeiro,metaServe:metaServe,metaDe:metaDe,rolaSurto:rolaSurto,protecaoArcana:protecaoArcana,comDuasMaos:comDuasMaos,motivoConjura:motivoConjura,tiposDoCirculo:tiposDoCirculo,salvaConc:salvaConc,recuperaArcana:recuperaArcana,duplicataDe:duplicataDe,casasDuplicata:casasDuplicata,poeDuplicata:poeDuplicata,origemMagia:origemMagia,balsamoToca:balsamoToca,crepusculoToca:crepusculoToca,alvosPreservar:alvosPreservar,vozAlvos:vozAlvos,eloD4:eloD4,reforcoTeste:reforcoTeste,poeExpulso:poeExpulso,abjuraArcana:abjuraArcana,enfeiticadoPor:enfeiticadoPor,maisVida:maisVida,usaMaos:usaMaos,alvosMaos:alvosMaos,malesMaos:malesMaos,expulsaTipos:expulsaTipos,fugir:fugir,maisSagrada:maisSagrada,companheiroDe:companheiroDe,fichaCompanheiro:fichaCompanheiro,defesasDe:defesasDe,casasLevar:casasLevar,turnoId:turnoId,luzBatAgora:function(){return luzBat},largaArma:largaArma,mudouMapa:function(){visV++;cacheCam={k:'',c:null};checaVisao()},buscaEscondidos:buscaEscondidos,teleCasas:teleCasas,surgeEm:surgeEm,casasTele:casasTele,alvosRaioSelvagem:alvosRaioSelvagem,pertoEspirito:pertoEspirito,naAuraT:naAuraT,tamN:tamN,podeManobra:podeManobra,maisRuna:maisRuna,fimSeducao:fimSeducao,metadeDas:metadeDas,nuvemNovo:nuvemNovo,arrancaEspinhos:arrancaEspinhos,atacaCom:atacaCom,manobraMenu:manobraMenu,atrasDeMaior:atrasDeMaior,magico:function(){return MAGICO},curaMaos:curaMaos,perspicaz:perspicaz,vantagemDe:vantagemDe,disciplina:disciplina,bracosAstrais:bracosAstrais,golpeRaio:golpeRaio,gastaEspaco:gastaEspaco,mgDe:mgDe,golpeRajada:golpeRajada,curaMonge:curaMonge,emboscadaIni:emboscadaIni,ordem:function(){return ORDEM},comanda:comanda,trocaTatica:trocaTatica,manobraAliado:manobraAliado,dadoDe:dadoDe,armaDesarmavel:armaDesarmavel,auraTempestade:auraTempestade,surtoSelvagem:surtoSelvagem,raioSelvagem:raioSelvagem,armaEspinhos:armaEspinhos,entraFuria:entraFuria,acabaFuria:acabaFuria,telecinese:telecinese,teleAlvos:teleAlvos,punicaoAlvos:punicaoAlvos,golpePunicao:golpePunicao,chamaArma:chamaArma,vinculoForaDaMao:vinculoForaDaMao,tiroDireto:tiroDireto,alvosTiroDireto:alvosTiroDireto,agarradoraFere:agarradoraFere,marcaCavDe:marcaCavDe,saltoTxt:saltoTxt,saltoPes:saltoPes,ataqueFrenesi:ataqueFrenesi,alvosGrito:alvosGrito,B5:B5,veLugar:veLugar,casaTeleporte:casaTeleporte,emGuardioes:emGuardioes,guardioesToca:guardioesToca,salvaContraMorte:salvaContraMorte,inicioDeTurno:inicioDeTurno,podeAtacar:podeAtacar,casasMagicas:casasMagicas,magiasNaCasa:magiasNaCasa,magiasNaCriatura:magiasNaCriatura,apagaChamas:apagaChamas,alvosJuntos:alvosJuntos,areaSurge:function(v){if(v!=null)AREA_SURGE_FERE=v;return AREA_SURGE_FERE},granizoToca:granizoToca,granizoEm:granizoEm,curaMax:curaMax,carregaMat:carregaMat,queimaMetal:queimaMetal,metalAtivo:metalAtivo,ORDEM_S:function(){return ORDEM_S},fimDaOrdem:function(u){var i=ORDEM.indexOf(u);if(i>=0){ORDEM.splice(i,1);ORDEM.push(u)}},proxRodada:function(){rodada++;rodadaFogo()},teiaPega:teiaPega,teiaRodada:teiaRodada,queimaTeia:queimaTeia,luaDe:luaDe,luaCasas:luaCasas,moveLua:moveLua,fimDeTurno:fimDeTurno,espiritoCura:espiritoCura,redemoinhoGira:redemoinhoGira,juntoRedemoinho:juntoRedemoinho,moveRedemoinho:moveRedemoinho,ventoToca:ventoToca,ventoCels:ventoCels,ventoApaga:ventoApaga,custoVento:custoVento,dirVento:dirVento,magico:function(){return MAGICO},luzChao:LUZ_CHAO,noAr:noAr,elevNiveis:elevNiveis,elevAlvo:elevAlvo,altura:altura,mudaAltitude:mudaAltitude,chipsD20:chipsD20,passosBonus:passosBonus,invisivelPara:invisivelPara,prevDisputa:prevDisputa,puxaVinhas:puxaVinhas,motivosTeste:motivosTeste,quedaLeve:quedaLeve,rastreador:rastreador,motivoEsconder:motivoEsconder,rolaTeste:rolaTeste,caiDeAltura:caiDeAltura,teiaEm:teiaEm,teiaSalva:teiaSalva,confereTeias:confereTeias,espinhosEm:espinhosEm,danoEspinhos:danoEspinhos,silencioEm:silencioEm,temVerbal:temVerbal,sincSilencio:sincSilencio,vinculoOk:vinculoOk,confereVinculos:confereVinculos,exalaSopro:exalaSopro,danoBase:danoBase,espiritoDe:espiritoDe,esferaDe:esferaDe,esferaQueima:esferaQueima,moveEsfera:moveEsfera,golpeEspirito:golpeEspirito,golpeLamina:golpeLamina,fimDeTurno:fimDeTurno,vantTeste:vantTeste,reacaoLivre:reacaoLivre,tocaZona:tocaZona,zonaDanoEm:zonaDanoEm,escolheChicote:escolheChicote,dvDe:dvDe,luzPara:luzPara,trocaLuzBat:trocaLuzBat,infoCasa:info,maisArmaMagica:maisArmaMagica,bonusAtaque:bonusAtaque,restauraveis:restauraveis,armasMagicaveis:armasMagicaveis,motivoMagia:motivoMagia,fimInvis:fimInvis,recalcPV:recalcPV,fimDeJogo:fimDeJogo,FAMILIARES:FAMILIARES,poeFamiliar:poeFamiliar,tiraFamiliar:tiraFamiliar,familiarDe:familiarDe,familiarPara:familiarPara,casaParaFamiliar:casaParaFamiliar,prepFamiliar:prepFamiliar,ehToque:ehToque,poeArmadilhaTeste:function(u,x,z){var a={tipo:'armadilha',x:x,z:z,dono:u,cd:cjDe(u,'armadilha').cd,gasto:1,fim:rodada+4800,preso:null};MAGICO.push(a);decalMagico(a);return a},armadilhaEm:armadilhaEm,armadilhaDe:armadilhaDe,disparaArmadilha:disparaArmadilha,prepArma:prepArma,magicoTxt:magicoTxt,rodada:function(){return rodada},casasServo:casasServo,servoDe:servoDe,objServo:objServo,mandaServo:mandaServo,servoAtingido:servoAtingido,ilusaoEm:ilusaoEm,imagemDe:imagemDe,lugarImagem:lugarImagem,moveImagem:moveImagem,fxVivos:function(){return fxVivos},molha:molha,naChuva:naChuva,aguaEm:aguaEm,eletrifica:eletrifica,syncFrutas:syncFrutas,daFruta:daFruta,sentirMagia:sentirMagia,sentirBM:sentirBM,comeFruta:comeFruta,armaLargue:armaLargue,armaFabricada:armaFabricada,tipoProtBM:tipoProtBM,fimSantuario:fimSantuario,cumpreComando:cumpreComando,sprayCores:sprayCores,ve:ve,CHAO_:CHAO,soltos:function(){return SOLTOS},poeObjeto:poeObjeto,alvosCatapulta:alvosCatapulta,vooCatapulta:vooCatapulta,magicos:function(){return MAGICO},raioBruxaAlvo:raioBruxaAlvo,proxGolpeEfeito:proxGolpeEfeito,itensLivrar:itensLivrar,alcanca:alcanca,apaga:apaga,propEm:propEm,scene:scene,voltaJogada:voltaJogada,podeJogada:podeJogada,jogadas:function(){return {n:JOG.length,i:JOG_I}},marcaJogada:marcaJogada,descEf:descEf,cardMagia:cardMagia,circulosPossiveis:circulosPossiveis,espacoDe:espacoDe,escolheMagia:escolheMagia,perguntaCirculo:perguntaCirculo,ganhoCirculo:ganhoCirculo,caArcana:caArcana,bencaoD4:bencaoD4,empurraCasas:empurraCasas,investiga:investiga,ilusoesVistas:ilusoesVistas,sabeIlusao:sabeIlusao,topo:function(x,z){return M[x][z].top||''},inflamavel:inflamavel,magicoEm:magicoEm,info:info,casasLugar:casasLugar,queimaFogueira:queimaFogueira,fogueiraEm:fogueiraEm,chamasEm:chamasEm,magico:function(){return MAGICO},objetosEm:objetosEm,levaObjeto:levaObjeto,venceMagico:venceMagico,fimConc:fimConc,fontesLuz:fontesLuz,laminaConj:laminaConj,trovaoAoAndar:trovaoAoAndar,comShillelagh:comShillelagh,arremessaChama:arremessaChama,pedraArma:pedraArma,rolaTeste:rolaTeste,armaLamina:armaLamina,truqueSalva:truqueSalva,truqueAoRedor:truqueAoRedor,efeitosTruque:efeitosTruque,destinoPuxao:destinoPuxao,infesta:infesta,nAlvosMagia:nAlvosMagia,soltaTinta:soltaTinta,naNuvem:naNuvem,NUVENS:function(){return NUVENS},cava:cava,saiTerra:saiTerra,podeCavar:podeCavar,terraCava:terraCava,engolir:engolir,engolivel:engolivel,digere:digere,saiDoCorpo:saiDoCorpo,dentro:dentro,U:U,ativo:ativo,vistoPor:vistoPor,visaoP:visaoP,linhaDeVisao:linhaDeVisao,mostraU:mostraU,esconder:esconder,procurar:procurar,checaVisao:checaVisao,caminhosDe:caminhosDe,ia:ia,realcaEsconderijos:realcaEsconderijos,verOcultos:function(v){verOcultos=v},menuModo:function(m){menuModo=m;aplicaModo();if(ativo){focoTurno(ativo);desenhaMenu()}},occ:occ,menu:menu,painel:painel,orderBar:orderBar,H:H,info:info,M:M,V:V,dano:dano,FOGO:FOGO,QUEIMADO:QUEIMADO,trocaUnidade:trocaUnidade,mgDe:mgDe,disputa:disputa,agarrar:agarrar,empurrar:empurrar,destinoEmpurrao:destinoEmpurrao,cobertura:cobertura,coberturaAtaque:coberturaAtaque,arrastando:arrastando,checaAgarres:checaAgarres,prepara:prepara,ajudar:ajudar,CHAO:function(){return CHAO},desarmadoDe:desarmadoDe,ataqueAgora:ataqueAgora,armaPadrao:armaPadrao,entraModo:entraModo,pocao:pocao,caiDeAltura:caiDeAltura,socorros:socorros,jogaOleo:jogaOleo,outraMao:outraMao,chanceTxt:chanceTxt,perDe:perDe,poeEf:poeEf,tiraEf:tiraEf,poePVT:poePVT,cura:cura,casas:casas,deslocPes:deslocPes,vantagemDe:vantagemDe,salvaguarda:salvaguarda,atacar:atacar,podeAgir:podeAgir,conjurar:conjurar,celulas:celulas,descansa:descansa,alvosValidos:alvosValidos,vantTeste:vantTeste,andar:andar,iniciaConc:iniciaConc,gatilhos:gatilhos,vistoPor:vistoPor,acende:acende,rodadaFogo:rodadaFogo,FXT:FXT,fx:fx,voo:voo,peito:peito,pilha:pilha,modo:function(){return modo},textoDestino:textoDestino,chaoTxt:chaoTxt,passosTxt:passosTxt,consomeAtaque:consomeAtaque,moveForcado:moveForcado,FOGO_:function(){return FOGO},paginaPreparar:paginaPreparar,alvosAjuda:alvosAjuda,soltaArremesso:soltaArremesso,arremessada:arremessada,chao:function(){return CHAO},nuvens:function(){return NUVENS},fotoJogada:fotoJogada,cjDe:cjDe,ordem:function(){return ORDEM},escolheForma:escolheForma,examinaIlusao:examinaIlusao,poeFoto:poeFoto,garraEsmaga:garraEsmaga,garraOutra:garraOutra,garraAlvos:garraAlvos,iaTurno:iaTurno,estabiliza:estabiliza,chaoPerto:chaoPerto,pega:pega,temArma:temArma,poeCriatura:poeCriatura,folhaMarcador:folhaMarcador,efeitosDoGolpe:efeitosDoGolpe,escapar:escapar,ppDe:ppDe,abreCriaturas:abreCriaturas,reage:reage,REACOES:REACOES,reacoesDe:reacoesDe,ca:ca,ajusteDe:ajusteDe,mudaAjuste:mudaAjuste,naTeia:naTeia,armasTeia:armasTeia,atacaTeia:atacaTeia,rompeTeia:rompeTeia,perdePV:perdePV,drena:drena,soltaEstirge:soltaEstirge,furia:furia,usaFuria:usaFuria,alvosFuria:alvosFuria,recarrega:recarrega,checaGrudes:checaGrudes,grudadosEm:grudadosEm,usaPocao:usaPocao,abreFicha:abreFicha,acendeLuz:acendeLuz,largaLuz:largaLuz,pegaLuz:pegaLuz,luzesPerto:luzesPerto,luzNaMao:luzNaMao,maosLivres:maosLivres,nivelLuz:nivelLuz,luzPara:luzPara,enxergaLuz:enxergaLuz,LUZ_CHAO:function(){return LUZ_CHAO},grade:grade,poeMagiaLuz:poeMagiaLuz,caiu:caiu,ocultoDe:ocultoDe,folhagem:folhagem,obscuroPara:obscuroPara})},
 vez:function(nome){var u=U.filter(function(o){return o.name===nome})[0];if(!u)return false;ativo=null;turnoI=ORDEM.indexOf(u)-1;if(turnoI<0)turnoI=ORDEM.length-1;busy=true;proximoTurno();return true},foco:focus,rotate:rotate,zoom:zoom,target:target,pan:pan};
function tap0(k){if(pontoR){pontoR.toca(k);return}if(busy)return;if(modo){tocaNoModo(k);return}var a=livreDe(k);if(a){executaLivre(a);return}var t=k.u;if(t){sel=t;painel(t)}}
}
})();

