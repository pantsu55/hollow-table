/* Miniaturas do Hollow Table em folhas de 64x64 (montadas no editor de miniatura) e os monstros novos.
   Cada folha: linhas parado, andando, ataque, dano, caído e (quem conjura) conjurar, cada uma de frente (DL) e de costas (UL);
   DR e UR são as mesmas viradas. Pés na linha 49 do quadro. */
var SPR={outline:1};
var FOLHAS=__FOLHAS__;
var ANIMS=['idle','walk','atk','hurt','ko','cast'];   /* 'cast' (Conjurar ou Levantar) só em quem conjura */
/* recorta a folha (canvas inteiro) em quadros de 64x64 por animação e direção; guarda o alfa para o clique */
function fatiaFolha(f,c){var W=c.width,Hh=c.height,d=c.getContext('2d').getImageData(0,0,W,Hh).data,a=new Uint8Array(W*Hh);
 for(var i=0;i<W*Hh;i++)a[i]=d[i*4+3];
 f.alfa=a;f.W=W;f.q={};
 ANIMS.forEach(function(an,ai){if(!f.n[an])return;f.q[an]={};
  ['DL','UL'].forEach(function(dir,di){var row=ai*2+di,L=[],R=[];
   for(var k=0;k<f.n[an];k++){
    var q=document.createElement('canvas');q.width=q.height=64;q.getContext('2d').drawImage(c,k*64,row*64,64,64,0,0,64,64);
    var m=document.createElement('canvas');m.width=m.height=64;var gm=m.getContext('2d');if(!f.marcador){gm.translate(64,0);gm.scale(-1,1)}gm.drawImage(q,0,0);
    L.push(q);R.push(m)}
   f.q[an][dir]=L;f.q[an][dir.charAt(0)+'R']=R;f.q[an]['_row'+dir]=row})})}
function carregarFolhas(pronto){
 var ids=Object.keys(FOLHAS),falta=ids.length,erro=false;
 ids.forEach(function(id){
  var f=FOLHAS[id],im=new Image();
  im.onload=function(){
   var c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);
   fatiaFolha(f,c);
   if(!--falta&&!erro)pronto()};
  im.onerror=function(){erro=true;var m=document.getElementById('msg');if(m){m.style.display='';m.textContent='Não consegui abrir as miniaturas. Recarregue a página.'}};
  im.src=f.src});
}
