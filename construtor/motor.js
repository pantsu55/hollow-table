/* Hollow Table · construtor de mapas · o desenho do mapa em 3D com arte em pixel

   A tela é desenhada em baixa resolução (1 ponto = C.PX pontos do aparelho), com câmera sem perspectiva a 32 graus, como no combate:
   22 pontos por casa. O chão inteiro é uma pintura (16 pontos por casa) refeita só onde muda; paredes, telhados e móveis usam as
   texturas de arte.js; árvores, objetos e miniaturas são figuras de pé que viram para a câmera, com a profundidade de um plano em pé
   (por isso uma copa de 7 m não é cortada pela casa de trás). */
var HTMotor = (function () {
  'use strict';
  var T3 = window.THREE, H = window.HTMapa, TERR = H.TERR, OBJ = H.OBJ, TC = H.T;
  var PPU = 22, LV = .5, EL = .56, CE = Math.cos(EL), SE = Math.sin(EL), TG = Math.tan(EL), AND = 3 /* altura de um andar, em casas */, AG = .4 /* a água fica 60 cm abaixo da margem */, R = 8 /* pontos de luz por casa */;
  var SOL = new T3.Vector3(-.45, 1, .75).normalize(), SX = .515, SZ = -.857 /* para onde a sombra cai */;

  function imagem(src) { return new Promise(function (ok, erro) { var i = new Image(); i.onload = function () { ok(i) }; i.onerror = erro; i.src = src }) }
  function pontos(im) { var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return new Uint32Array(g.getImageData(0, 0, im.width, im.height).data.buffer) }
  function textura(im) { var t = new T3.Texture(im); t.magFilter = t.minFilter = T3.NearestFilter; t.generateMipmaps = false; t.flipY = false; t.needsUpdate = true; return t }
  function dados(arr, w, h) { var t = new T3.DataTexture(arr, w, h, T3.RGBAFormat); t.magFilter = t.minFilter = T3.NearestFilter; t.generateMipmaps = false; t.flipY = false; t.needsUpdate = true; return t }
  function hash(x, z, s) { var h = Math.imul(x + 101, 374761393) ^ Math.imul(z + 57, 668265263) ^ Math.imul((s || 0) + 7, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
  /* ruído suave que se repete a cada 128 pontos, de -1 a 1 */
  function ruido(sem, cel) {
    var n = 128 / cel, g = [], o = new Float32Array(128 * 128), i; for (i = 0; i < n * n; i++) g.push(hash(i, sem, 3) * 2 - 1);
    for (var y = 0; y < 128; y++) for (var x = 0; x < 128; x++) { var fx = x / cel, fy = y / cel, x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, x1 = (x0 + 1) % n, y1 = (y0 + 1) % n; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); o[y * 128 + x] = (g[y0 * n + x0] * (1 - tx) + g[y0 * n + x1] * tx) * (1 - ty) + (g[y1 * n + x0] * (1 - tx) + g[y1 * n + x1] * tx) * ty } return o
  }
  var NA = ruido(1, 8), NB = ruido(2, 8), NC = ruido(3, 4), ND = ruido(4, 32);
  function mistura(c, k) { var r = Math.min(255, (c & 255) * k), g = Math.min(255, (c >> 8 & 255) * k), b = Math.min(255, (c >> 16 & 255) * k); return (255 << 24 | b << 16 | g << 8 | r) >>> 0 }
  function cor(s) { return (255 << 24 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0 }

  /* ================================================================ malha: quadriláteros com textura que se repete */
  function Malha() { this.p = []; this.n = []; this.u = []; this.r = []; this.e = []; this.i = []; this.k = 0; this.y0 = 0 }
  /* a,b,c,d: cantos no sentido anti-horário vistos de fora; uv em pontos da textura; ret [x,y,w,h]; n normal; luz por canto ou única */
  Malha.prototype.q = function (a, b, c, d, ua, ub, uc, ud, ret, n, luz, emis) {
    var k = this.k, V = [a, b, c, d], U = [ua, ub, uc, ud];
    for (var j = 0; j < 4; j++) { this.p.push(V[j][0], V[j][1], V[j][2]); this.n.push(n[0], n[1], n[2]); this.u.push(U[j][0], U[j][1]); this.r.push(ret[0], ret[1], ret[2], ret[3]); this.e.push(luz == null ? 1 : luz.length ? luz[j] : luz, V[j][1] - this.y0, emis || 0) }
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); this.k += 4;
  };
  Malha.prototype.geo = function () {
    var g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(this.u, 2));
    g.setAttribute('ret', new T3.Float32BufferAttribute(this.r, 4)); g.setAttribute('ex', new T3.Float32BufferAttribute(this.e, 3)); g.setIndex(this.k > 65000 ? new T3.Uint32BufferAttribute(this.i, 1) : new T3.Uint16BufferAttribute(this.i, 1)); return g
  };
  /* moldura: origem o, direção d (para a direita de quem olha de fora), normal n (para fora) */
  function Quadro(ox, oy, oz, dx, dz, nx, nz) { return { p: function (u, y, n) { return [ox + dx * u + nx * n, oy + y, oz + dz * u + nz * n] }, n: [nx, 0, nz], m: [-nx, 0, -nz], d: [dx, 0, dz], e: [-dx, 0, -dz] } }

  /* ================================================================ programas de vídeo */
  var COMUM = 'precision highp float;uniform sampler2D uTex,uChao,uLuz;uniform vec2 uTam,uMapa;uniform vec3 uCeu;uniform vec4 uFoco[16];uniform int uNF;uniform sampler2D uJogo;uniform float uTempo,uGrade,uAcesa,uFant,uUsaJ;' +
    'vec3 luzEm(vec2 p){vec2 q=clamp((p+uMapa*.5)/uMapa,.001,.999);vec3 l=texture2D(uLuz,q).rgb*2.;l=min(l,vec3(1.15))+max(l-1.15,vec3(0.))*.35;if(uUsaJ>.5)l=max(l,texture2D(uJogo,q).rgb);return l;}' +
    'bool raioX(){for(int i=0;i<16;i++){if(i>=uNF)break;vec4 f=uFoco[i];if(gl_FragCoord.z>f.w)continue;float d=distance(gl_FragCoord.xy,f.xy);if(d>f.z)continue;vec2 q=mod(floor(gl_FragCoord.xy),2.);if(d<f.z*.72?!(q.x<1.&&q.y<1.):mod(q.x+q.y,2.)<1.)return true;}return false;}' +
    'bool fant(){vec2 q=mod(floor(gl_FragCoord.xy),2.);return uFant>.5&&q.x<1.&&q.y<1.;}';
  var VS_S = 'uniform float uY0;attribute vec4 ret;attribute vec3 ex;varying vec2 vUv;varying vec4 vRet;varying vec3 vPos,vNor,vEx;void main(){vUv=uv;vRet=ret;vEx=ex;vNor=normal;vPos=position;gl_Position=projectionMatrix*viewMatrix*vec4(position.x,position.y+uY0,position.z,1.);}';
  var FS_S = COMUM + 'uniform vec3 uSol,uTinta,uSom;uniform float uTampa;varying vec2 vUv;varying vec4 vRet;varying vec3 vPos,vNor,vEx;void main(){if(fant())discard;if(uTampa>.5&&raioX())discard;vec4 c;vec4 r=floor(vRet+.5);' +
    'if(vRet.z<0.){c=texture2D(uChao,vUv);if(c.a<.5)discard;if(uGrade>0.){vec2 g=mod((vPos.xz+uMapa*.5)*16.,16.);if(g.x<1.||g.y<1.)c.rgb*=1.-.2*uGrade;}}else{vec2 t=floor(mod(vUv,r.zw));c=texture2D(uTex,(r.xy+t+.5)/uTam);if(c.a<.5)discard;}' +
    'float nd=dot(vNor,uSol);vec3 l=mix(luzEm(vPos.xz+vNor.xz*.42),nd>0.?uCeu:uSom,smoothstep(1.2,4.,vEx.y));float so=clamp((dot(uCeu,vec3(1.))-dot(l,vec3(1.)))/max(.05,dot(uCeu-uSom,vec3(1.))),0.,1.),f=nd>.02?min(1.08,.56+.55*nd):mix(.6,.9,so);' +
    'if(vEx.z>.5&&uAcesa>.5&&c.b>c.r+.04){float m=(c.r+c.g+c.b)/3.;c.rgb=vec3(.67+m*.5,.37+m*.62,.08+m*.3);l=vec3(1.05);f=1.;}' +
    'gl_FragColor=vec4(mix(c.rgb*l*f*vEx.x,uTinta,uFant*.24),1.);}';
  /* figuras de pé: posição presa à grade de pontos da tela, profundidade de plano em pé (ou do chão, para o que está deitado) */
  var VS_F = 'precision highp float;attribute vec3 anc;attribute vec2 canto;attribute vec4 ret;attribute vec4 pe;attribute vec4 anim;attribute vec4 cfg;uniform mat4 uPV;uniform vec3 uFr;uniform vec2 uRes;uniform float uTempo,uY0;varying vec2 vUv;varying vec4 vRet;varying vec4 vCfg;varying vec3 vBase;varying float vAlt,vSw;void main(){' +
    'float k=anim.x>1.5?floor(mod(uTempo/anim.y+anim.z*anim.x,anim.x)):0.;vRet=vec4(ret.x+k*ret.z,ret.yzw);vec3 an=anc+vec3(0.,uY0,0.);vec4 a=uPV*vec4(an,1.);vec2 px=floor((a.xy*.5+.5)*uRes+.5);vec2 of=vec2(canto.x*ret.z-pe.x,canto.y*ret.w-pe.y+pe.z);' +
    'float al=(canto.y*ret.w+pe.z)/' + PPU.toFixed(1) + '/' + CE.toFixed(5) + ';vec3 w=cfg.x>3.5?an-uFr*((canto.y*ret.w-pe.y)/' + (PPU * SE).toFixed(5) + ')+vec3(0.,.05,0.):an+uFr*(pe.y/' + (PPU * SE).toFixed(5) + '+pe.w)+vec3(0.,al,0.);vec4 b=uPV*vec4(w,1.);' +
    'gl_Position=vec4((px+of)/uRes*2.-1.,b.z,1.);vUv=vec2(canto.x*ret.z,(1.-canto.y)*ret.w);vCfg=cfg;vBase=anc;vAlt=al;vSw=anim.w+anim.z*6.28;}';
  var FS_F = COMUM + 'uniform vec2 uTamF;uniform float uCopas;varying vec2 vUv;varying vec4 vRet;varying vec4 vCfg;varying vec3 vBase;varying float vAlt,vSw;void main(){if(fant())discard;vec2 t=floor(vUv);vec4 r=floor(vRet+.5);bool ar=vCfg.x>.5&&vCfg.x<1.5;' +
    'if(ar){if(raioX())discard;float al=r.w-t.y;float s=smoothstep(.3,.75,al/r.w);t.x+=floor(sin(uTempo*.0011+vSw+al*.05)*s*.95+.5);if(uCopas>.5&&al>24.){vec2 q=mod(floor(gl_FragCoord.xy),2.);if(!(q.x<1.&&q.y<1.))discard;}}' +
    'if(vCfg.y>.5)t.x=r.z-1.-t.x;if(t.x<0.||t.x>=r.z||t.y<0.||t.y>=r.w)discard;vec4 c=texture2D(uTex,(r.xy+t+.5)/uTamF);if(c.a<.5)discard;vec3 l=vCfg.x>2.5&&vCfg.x<3.5?vec3(1.1):mix(luzEm(vBase.xz),uCeu,smoothstep(1.4,4.6,vAlt));if(vCfg.x>1.5&&vCfg.x<2.5)l=max(l,vec3(.66,.64,.72));' +
    'c.rgb*=l;if(vCfg.z>.5)c.rgb=mix(c.rgb,vec3(1.,.93,.6),.32+.16*sin(uTempo*.006));gl_FragColor=vec4(c.rgb,1.);}';
  /* água: a parede da margem é traçada ponto a ponto na pintura do chão (margens tortas com profundidade de verdade) */
  var VS_A = 'uniform float uY0;attribute float tipo;varying vec3 vPos;varying float vT;void main(){vPos=position;vT=tipo;gl_Position=projectionMatrix*viewMatrix*vec4(position.x,position.y+uY0,position.z,1.);}';
  var FS_A = COMUM + 'uniform vec3 uFr;uniform vec4 rAg,rBr,rLv,rSo,rBe,rRo,rPe,rSa,rGe;varying vec3 vPos;varying float vT;' +
    'vec4 tx(vec4 r,vec2 p){return texture2D(uTex,(r.xy+floor(mod(p,r.zw))+.5)/uTam);}' +
    'float terra(vec2 p){vec2 q=(p+uMapa*.5)/uMapa;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return texture2D(uChao,q).a;}' +
    'void main(){if(fant())discard;float T=floor(vT+.5);vec2 P=vPos.xz;float S=' + (AG / TG).toFixed(4) + ';vec3 L=luzEm(P);if(T<4.5){for(int i=1;i<11;i++){float s=S*(1.-float(i)/10.);float ta=terra(P+uFr.xz*s);if(ta>.5){float dp=(S-s)*' + TG.toFixed(4) + ';vec2 h=(P+uFr.xz*s)*16.;vec2 hb=vec2(h.x-h.y,dp*16.+20.);vec3 b=(ta>.97?tx(rSo,hb):ta>.91?tx(rRo,hb):ta>.85?tx(rPe,hb):ta>.79?tx(rSa,hb):tx(rGe,hb)).rgb;gl_FragColor=vec4(b*L*(.8-dp*.7),1.);return;}}}' +
    'vec2 p=floor((P+uMapa*.5)*16.);float t=floor(uTempo/170.);vec4 r=T==3.?rBr:T==4.?rLv:rAg;vec3 c;' +
    'if(T>4.5){vec2 q=vec2(floor((P.x+P.y)*16.),floor(-vPos.y*16.)-t*3.);c=tx(T>5.5?rLv:rAg,q).rgb;c=mix(c,vec3(.85,.93,1.),T>5.5?0.:.35+.25*step(.5,fract(q.x*.23+floor(q.y*.12)*.37)));gl_FragColor=vec4(c*(T>5.5?vec3(1.):L),1.);return;}' +
    'float v=T==4.?.35:T==3.?.2:1.;vec3 a=tx(r,p+vec2(floor(t*.5*v),floor(t*.25*v))).rgb,b=tx(r,p*vec2(1.,1.)+vec2(23.-floor(t*.3*v),17.+floor(t*.2*v))).rgb;c=max(a,b);' +
    'if(T==2.){vec3 e=tx(rBe,p).rgb;c=mix(c,e*vec3(.78,.95,1.02),.5);}' +
    'if(T!=4.){float f=0.;for(int i=0;i<8;i++){float g=float(i)*.7854;vec2 d=vec2(cos(g),sin(g))/16.;if(terra(P+d*1.6)>.5)f=max(f,1.);else if(terra(P+d*(3.4+sin(uTempo*.0016+p.x*.21+p.y*.17)*1.1))>.5)f=max(f,.45);}c=mix(c,T==3.?vec3(.55,.66,.42):vec3(.80,.91,.98),f*(T==3.?.5:.72));}' +
    'gl_FragColor=vec4(c*(T==4.?vec3(1.05):L),1.);}';
  /* realce das casas (cursor, área, posição) */
  var VS_R = 'attribute vec4 tinta;varying vec4 vC;void main(){vC=tinta;vec4 p=projectionMatrix*viewMatrix*vec4(position,1.);p.z-=.0012;gl_Position=p;}';
  var FS_R = 'precision highp float;varying vec4 vC;uniform float uTempo;void main(){gl_FragColor=vec4(vC.rgb,vC.a*(.86+.14*sin(uTempo*.005)));}';
  /* contorno: escurece a borda do que está na frente (tela inteira, pela profundidade) */
  var FS_C = 'precision highp float;uniform sampler2D uCor,uProf;uniform vec2 uRes;uniform float uLiga;varying vec2 v;float pr(vec2 d){return texture2D(uProf,v+d/uRes).x*300.;}void main(){vec4 c=texture2D(uCor,v);if(uLiga>.5&&c.a>.5){float p=pr(vec2(0.));float m=max(max(pr(vec2(1.,0.)),pr(vec2(-1.,0.))),max(pr(vec2(0.,1.)),pr(vec2(0.,-1.))))-p;if(m>.55)c.rgb*=m>2.2?.42:.62;}gl_FragColor=c;}';

  /* ================================================================ o motor */
  function cria(palco, arte, img, hosp) {
    var renderer = hosp ? hosp.renderer : new T3.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
    var cnv = renderer.domElement; if (!hosp) { renderer.setPixelRatio(1); renderer.setClearColor(0, 0); renderer.autoClear = false; cnv.className = 'px'; palco.insertBefore(cnv, palco.firstChild) }
    var cena = hosp ? hosp.scene : new T3.Scene(), cam = hosp ? hosp.cam : new T3.OrthographicCamera(-10, 10, 10, -10, -100, 200); if (!hosp) cena.autoUpdate = false; var Y0 = hosp ? .5 : 0;
    var SQ = arte.solidos.q, FQ = arte.sprites.q, solPx = pontos(img.solidos), solW = img.solidos.width, sprPx = pontos(img.sprites), sprW = img.sprites.width;
    var U = { uTex: { value: textura(img.solidos) }, uTam: { value: new T3.Vector2(img.solidos.width, img.solidos.height) }, uChao: { value: null }, uLuz: { value: null }, uMapa: { value: new T3.Vector2(1, 1) }, uCeu: { value: new T3.Vector3(1, 1, 1) }, uFoco: { value: Array.from({ length: 16 }, function () { return new T3.Vector4(0, 0, 0, 0) }) }, uNF: { value: 0 }, uY0: { value: Y0 }, uJogo: { value: null }, uUsaJ: { value: 0 },
      uTempo: { value: 0 }, uGrade: { value: 1 }, uAcesa: { value: 0 }, uSol: { value: SOL }, uSom: { value: new T3.Vector3(.6, .66, .82) }, uFr: { value: new T3.Vector3() }, uPV: { value: new T3.Matrix4() }, uRes: { value: new T3.Vector2(1, 1) }, uCopas: { value: 0 } };
    function mat(vs, fs, ex, o) { var m = new T3.ShaderMaterial(Object.assign({ vertexShader: vs, fragmentShader: fs, uniforms: Object.assign({}, U, { uFant: { value: 0 }, uTinta: { value: new T3.Vector3(1, 1, 1) }, uTampa: { value: 0 } }, ex) }, o || {})); m.__luz = 1; return m }
    var texF = textura(img.sprites), v4 = function (n) { var r = SQ[n]; return { value: new T3.Vector4(r[0], r[1], r[2], r[3]) } };
    var mChao = mat(VS_S, FS_S), mSol = mat(VS_S, FS_S, { uTampa: { value: 1 } }), mMov = mat(VS_S, FS_S), mFant = mat(VS_S, FS_S, { uFant: { value: 1 } }),
      mFig = mat(VS_F, FS_F, { uTex: { value: texF }, uTamF: { value: new T3.Vector2(sprW, img.sprites.height) } }), mFigF = mat(VS_F, FS_F, { uTex: { value: texF }, uTamF: { value: new T3.Vector2(sprW, img.sprites.height) }, uFant: { value: 1 } }),
      mAgua = mat(VS_A, FS_A, { rAg: v4('agua'), rBr: v4('pantano'), rLv: v4('lava'), rSo: v4('solo'), rBe: v4('terra'), rRo: v4('rocha'), rPe: v4('pedra'), rSa: v4('solo_areia'), rGe: v4('gelo') }), mReal = new T3.ShaderMaterial({ vertexShader: VS_R, fragmentShader: FS_R, uniforms: { uTempo: U.uTempo }, transparent: true, depthWrite: false, side: T3.DoubleSide });
    var alvo = null, tri = new T3.Mesh(new T3.PlaneGeometry(2, 2), new T3.ShaderMaterial({ vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS_C, uniforms: { uCor: { value: null }, uProf: { value: null }, uRes: U.uRes, uLiga: { value: 1 } }, depthTest: false, depthWrite: false })); tri.frustumCulled = false; var cenaC = new T3.Scene(); cenaC.add(tri);

    var C = hosp ? hosp.C : { az: Math.PI / 4, tx: 0, ty: 0, tz: 0, PX: 3 }, V = { C: C, cnv: cnv, mapa: null, vista: { telhado: 1, copas: 1, grade: 1, contorno: 1 }, foraFoco: null, PPU: PPU, LV: LV, EL: EL, selo: null, sel: null };
    var mp, COLS, ROWS, N, chao, tipo, chaoT, luzB, luzT, dono /* índice da casa em cada casa do mapa, +1 */, BASE = -1.6;
    var gChao = new T3.Group(), gMacico = [], gCasas = new T3.Group(), gPar = [], mesh = {}, ped = null; cena.add(gChao); cena.add(gCasas);
    function WX(x) { return x - COLS / 2 } function WZ(z) { return z - ROWS / 2 }
    function novaMalha(M, m, pai) { var o = new T3.Mesh(M.geo(), m); o.frustumCulled = false; o.matrixAutoUpdate = false; (pai || cena).add(o); return o }
    function sobe(o) { o.userData.chao = 1; if (Y0) { o.matrix.makeTranslation(0, Y0, 0); o.matrixWorld.copy(o.matrix) } return o }
    function limpa(g) { while (g.children.length) { var o = g.children.pop(); o.parent = null; if (o.geometry) o.geometry.dispose(); if (o.children && o.children.length) limpa(o) } }
    function troca(k, M, m, pai) { if (mesh[k]) { (mesh[k].parent || cena).remove(mesh[k]); mesh[k].geometry.dispose(); mesh[k] = null } if (M && M.k) mesh[k] = novaMalha(M, m, pai); return mesh[k] }

    /* ------------------------------------------------ alturas */
    function solido(i) { return !dono[i] && TERR[mp.solo[i]].solido && !mp.agua[i] }
    function tipoDe(i) { return dono[i] ? TC[mp.casas[dono[i] - 1].piso || 'assoalho'] : mp.solo[i] }
    function macio(i) { return !mp.duro[i] && !mp.agua[i] && !dono[i] && TERR[mp.solo[i]].org && !ponteEm[i] }
    var ponteEm;
    function cantos(x, z) {   /* no, ne, se, so: em casas (não em níveis) */
      var i = z * COLS + x, a = mp.alt[i], c = [a, a, a, a]; if (!macio(i)) return [a * LV, a * LV, a * LV, a * LV];
      var viz = [[[-1, 0], [0, -1], [-1, -1]], [[1, 0], [0, -1], [1, -1]], [[1, 0], [0, 1], [1, 1]], [[-1, 0], [0, 1], [-1, 1]]];
      for (var k = 0; k < 4; k++) for (var j = 0; j < 3; j++) { var nx = x + viz[k][j][0], nz = z + viz[k][j][1]; if (nx < 0 || nz < 0 || nx >= COLS || nz >= ROWS) continue; var n = nz * COLS + nx; if (mp.alt[n] === a + 1 && macio(n)) c[k] = a + 1 }
      return [c[0] * LV, c[1] * LV, c[2] * LV, c[3] * LV]
    }
    function chaoY(x, z) { x = Math.max(0, Math.min(COLS - 1, x | 0)); z = Math.max(0, Math.min(ROWS - 1, z | 0)); var i = z * COLS + x; if (mp.agua[i] && !ponteEm[i]) return mp.alt[i] * LV - AG; var c = cantos(x, z); return (c[0] + c[1] + c[2] + c[3]) / 4 }

    /* ------------------------------------------------ pintura do chão */
    function txl(r, x, y) { return solPx[(r[1] + ((y % r[3]) + r[3]) % r[3]) * solW + r[0] + ((x % r[2]) + r[2]) % r[2]] }
    function pinta(x0, z0, x1, z1) {
      x0 = Math.max(0, x0 - 1); z0 = Math.max(0, z0 - 1); x1 = Math.min(COLS - 1, x1 + 1); z1 = Math.min(ROWS - 1, z1 + 1);
      var W = COLS * 16, tx, tz, px, pz, i, j, t, k, q, d;
      for (tz = z0; tz <= z1; tz++) for (tx = x0; tx <= x1; tx++) {
        i = tz * COLS + tx; var t0 = tipoDe(i), te = TERR[t0], ag = mp.agua[i], al = mp.alt[i], livre = te.org && !dono[i], viz = null;
        if (ag) { viz = []; for (j = 0; j < 9; j++) { var vx = tx + j % 3 - 1, vz = tz + (j / 3 | 0) - 1; if (j === 4 || vx < 0 || vz < 0 || vx >= COLS || vz >= ROWS) continue; var n = vz * COLS + vx; if (mp.agua[n] || mp.alt[n] !== al || solido(n)) continue; var tv = tipoDe(n), av = TERR[tv].org && !dono[n] ? TERR[tv].amp : 0; if (av) viz.push([j % 3 - 1, (j / 3 | 0) - 1, tv, av]) } }
        for (pz = tz * 16; pz < tz * 16 + 16; pz++) for (px = tx * 16; px < tx * 16 + 16; px++) {
          var nk = (pz & 127) << 7 | px & 127, na = NA[nk], nb = NB[nk], o = pz * W + px; t = t0;
          if (ag) {   /* a margem avança torta para dentro da água */
            t = 255; var u = px & 15, v = pz & 15, m = 99;
            for (k = 0; k < viz.length; k++) { q = viz[k]; var ex = q[0] < 0 ? u + 1 : q[0] > 0 ? 16 - u : 0, ez = q[1] < 0 ? v + 1 : q[1] > 0 ? 16 - v : 0; d = Math.sqrt(ex * ex + ez * ez) - (q[3] * .62 + na * q[3] * .75 + NC[nk] * 1.1); if (d < 0 && d < m) { m = d; t = q[2] } }
          } else if (livre) {
            var a = te.amp * 1.5, jx = (px + .5 + na * a) >> 4, jz = (pz + .5 + nb * a) >> 4;
            if (jx !== tx || jz !== tz) { if (jx >= 0 && jz >= 0 && jx < COLS && jz < ROWS) { j = jz * COLS + jx; if (!mp.agua[j] && !dono[j] && Math.abs(mp.alt[j] - al) <= 1) { t = mp.solo[j]; if (t !== t0) { var ta = TERR[t]; if (!ta.org || ta.solido) t = t0; else if (ta.amp < te.amp) { a = ta.amp * 1.5; if ((px + .5 + na * a) >> 4 !== jx || (pz + .5 + nb * a) >> 4 !== jz) t = t0 } } } } }
          }
          tipo[o] = t;
          if (t === 255) { chao[o] = 0; continue }
          var tt = TERR[t], c = txl(SQ[tt.tex], dono[i] && mp.casas[dono[i] - 1].w < mp.casas[dono[i] - 1].d && t === TC.assoalho ? pz : px, dono[i] && mp.casas[dono[i] - 1].w < mp.casas[dono[i] - 1].d && t === TC.assoalho ? px : pz);
          if (tt.org) { d = ND[nk] + NC[nk] * .22; if (d > .34) c = mistura(c, 1.055); else if (d < -.34) c = mistura(c, .94) }
          chao[o] = c;
        }
      }
      /* bordas entre tipos, enfeites miúdos */
      for (pz = z0 * 16; pz < z1 * 16 + 16; pz++) for (px = x0 * 16; px < x1 * 16 + 16; px++) {
        var o2 = pz * W + px; t = tipo[o2]; if (t === 255 || dono[(pz >> 4) * COLS + (px >> 4)]) continue; var p = TERR[t].org ? TERR[t].pri : 5, s = 0;
        for (k = 0; k < 4; k++) { var ax = px + (k === 0 ? 1 : k === 1 ? -1 : 0), az = pz + (k === 2 ? 1 : k === 3 ? -1 : 0); if (ax < 0 || az < 0 || ax >= W || az >= ROWS * 16) continue; var u2 = tipo[az * W + ax]; if (u2 === t) continue; if (u2 === 255) s = Math.max(s, 2); else { var g = TERR[u2].org ? TERR[u2].pri : 5; if (TERR[u2].tex !== TERR[t].tex) s = Math.max(s, g > p ? 3 : 1) } }
        if (s === 3) chao[o2] = mistura(chao[o2], .7); else if (s === 2) chao[o2] = mistura(chao[o2], .74); else if (s === 1) chao[o2] = mistura(chao[o2], 1.1);
      }
      for (tz = z0; tz <= z1; tz++) for (tx = x0; tx <= x1; tx++) enfeita(tx, tz, W);
      mp.objs.forEach(function (o) { var k = OBJ[o.t]; if (!k.p) return; var q = H.ocupa(o); if (q.x <= x1 && q.x + q.w > x0 && q.z <= z1 && q.z + q.d > z0) desenho(k, o, q, W) });
      /* a transparência guarda o material da margem: o programa da água lê daqui o que desenhar no barranco */
      for (pz = z0 * 16; pz < z1 * 16 + 16; pz++) for (px = x0 * 16; px < x1 * 16 + 16; px++) { o2 = pz * W + px; if ((t = tipo[o2]) !== 255 && MARGEM[t] !== 255) chao[o2] = (chao[o2] & 16777215 | MARGEM[t] << 24) >>> 0 }
      chaoT.needsUpdate = true;
    }
    var MARGEM = TERR.map(function (t) { return { rocha: 240, rocha_escura: 240, pedra: 225, masmorra: 225, solo_areia: 210, gelo: 195 }[t.lado] || 255 });
    var FLOR = ['#f2e6a0', '#e86a7a', '#9ec8ff', '#ffffff', '#f0a040'].map(cor), CAULE = cor('#2f5e22'), MUSGO = [cor('#4c7a38'), cor('#3b6a2c')];
    function enfeita(tx, tz, W) {
      var i = tz * COLS + tx; if (mp.agua[i] || dono[i]) return; var t = TERR[mp.solo[i]], n = t.flor ? 5 + hash(tx, tz, 1) * 3 | 0 : t.id === 'grama' && hash(tx, tz, 2) < .16 ? 1 + hash(tx, tz, 3) * 2 | 0 : 0, k, x, z, o;
      for (k = 0; k < n; k++) { x = tx * 16 + 1 + (hash(tx, tz, 10 + k) * 13 | 0); z = tz * 16 + 1 + (hash(tx, tz, 30 + k) * 12 | 0); o = z * W + x; if (TERR[tipo[o]] !== t) continue; var c = FLOR[hash(tx, tz, 50 + k) * FLOR.length | 0]; chao[o] = c; chao[o + 1] = c; if (hash(tx, tz, 70 + k) < .5) chao[o - W] = c; chao[o + W] = CAULE }
      if ((t.id === 'laje' || t.id === 'calcada' || t.id === 'laje_escura') && hash(tx, tz, 5) < .2) for (k = 0; k < 7; k++) { x = tx * 16 + 2 + (hash(tx, tz, 6) * 7 | 0) + (hash(tx, tz, 80 + k) * 5 | 0); z = tz * 16 + 2 + (hash(tx, tz, 7) * 7 | 0) + (hash(tx, tz, 90 + k) * 5 | 0); if (t.id === 'laje_escura') chao[z * W + x] = mistura(chao[z * W + x], .72); else chao[z * W + x] = MUSGO[k & 1] }
    }
    function desenho(k, o, q, W) {
      var w = q.w * 16, d = q.d * 16, X = q.x * 16, Z = q.z * 16, x, z, i;
      if (k.p === 'tapete') {
        var P = k.v === 'a' ? ['#1f3058', '#33508f', '#4465a8', '#d8b458'] : ['#5f1519', '#9a272b', '#b53b38', '#dcb456'], c = P.map(cor);
        for (z = 2; z < d - 2; z++) for (x = 2; x < w - 2; x++) { var bx = Math.min(x - 2, w - 3 - x), bz = Math.min(z - 2, d - 3 - z), b = Math.min(bx, bz), p = b === 0 ? c[0] : b === 1 || b === 5 ? c[3] : b < 5 ? c[1] : ((x + z) % 12 === 0 || (x - z + 480) % 12 === 0) ? c[3] : ((x + z) % 12 === 6 && (x - z + 480) % 12 === 6) ? c[2] : c[1]; if (b > 5 && ((x + z) % 12 === 0 || (x - z + 480) % 12 === 0)) p = mistura(c[2], 1.12); i = (Z + z) * W + X + x; if (tipo[i] !== 255) chao[i] = p }
        for (z = 2; z < d - 2; z += 2) { [1, w - 2].forEach(function (fx) { if (w >= d) chao[(Z + z) * W + X + fx] = c[3] }) } for (x = 2; x < w - 2; x += 2) { [1, d - 2].forEach(function (fz) { if (d > w) chao[(Z + fz) * W + X + x] = c[3] }) }
      } else if (k.p === 'circulo') {
        var cx = X + w / 2 - .5, cz = Z + d / 2 - .5, c1 = cor('#b79cff'), c2 = cor('#7a5ad8');
        function pt(px, pz, cc) { px = Math.round(px); pz = Math.round(pz); if (px >= 0 && pz >= 0 && px < W && pz < ROWS * 16 && tipo[pz * W + px] !== 255) chao[pz * W + px] = cc }
        for (i = 0; i < 360; i++) { var g = i * Math.PI / 180; pt(cx + Math.cos(g) * 22, cz + Math.sin(g) * 22, c1); pt(cx + Math.cos(g) * 21, cz + Math.sin(g) * 21, c2); pt(cx + Math.cos(g) * 16, cz + Math.sin(g) * 16, c1) }
        for (i = 0; i < 5; i++) { var g1 = i * Math.PI * 2 / 5 - Math.PI / 2, g2 = (i + 2) * Math.PI * 2 / 5 - Math.PI / 2; for (var s = 0; s <= 40; s++) pt(cx + (Math.cos(g1) * (40 - s) + Math.cos(g2) * s) / 40 * 16, cz + (Math.sin(g1) * (40 - s) + Math.sin(g2) * s) / 40 * 16, c1) }
        for (i = 0; i < 12; i++) { var g3 = i * Math.PI / 6; pt(cx + Math.cos(g3) * 19, cz + Math.sin(g3) * 19, c1); pt(cx + Math.cos(g3 + .06) * 19, cz + Math.sin(g3 + .06) * 18, c1) }
      }
    }

    /* ------------------------------------------------ terreno */
    var BL = 12, blocos = {};
    var LADO = [[0, -1, 1, 0, 2, 3], [1, 0, 2, 1, 3, 0], [0, 1, 3, 2, 0, 1], [-1, 0, 0, 3, 1, 2]];   /* dx, dz, canto a, canto b, canto do vizinho em a, em b */
    var NORM = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
    function bloco(bx, bz) {
      var M = new Malha(), A = { p: [], t: [], i: [], k: 0 }, x, z;
      for (z = bz * BL; z < Math.min(ROWS, bz * BL + BL); z++) for (x = bx * BL; x < Math.min(COLS, bx * BL + BL); x++) {
        var i = z * COLS + x; if (solido(i)) continue; var X0 = WX(x), Z0 = WZ(z), P = [[X0, Z0], [X0 + 1, Z0], [X0 + 1, Z0 + 1], [X0, Z0 + 1]], c = cantos(x, z), ag = mp.agua[i], uv = [[x / COLS, z / ROWS], [(x + 1) / COLS, z / ROWS], [(x + 1) / COLS, (z + 1) / ROWS], [x / COLS, (z + 1) / ROWS]], G = [0, 0, -1, 0];
        M.y0 = Math.min(c[0], c[1], c[2], c[3]);
        var v = P.map(function (p, k) { return [p[0], c[k], p[1]] });
        if (c[0] === c[1] && c[1] === c[2] && c[2] === c[3]) M.q(v[3], v[2], v[1], v[0], uv[3], uv[2], uv[1], uv[0], G, [0, 1, 0]);
        else { var dg = c[0] !== c[2] ? [[3, 1, 0], [3, 2, 1]] : [[0, 3, 2], [0, 2, 1]]; dg.forEach(function (t) { var a = v[t[0]], b = v[t[1]], e = v[t[2]], n = new T3.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new T3.Vector3(e[0] - a[0], e[1] - a[1], e[2] - a[2])).normalize(); M.q(a, b, e, e, uv[t[0]], uv[t[1]], uv[t[2]], uv[t[2]], G, [n.x, n.y, n.z]) }) }
        if (ag) { var y = mp.alt[i] * LV - AG; [v[3], v[2], v[1], v[0]].forEach(function (q) { A.p.push(q[0], y, q[2]); A.t.push(ag) }); A.i.push(A.k, A.k + 1, A.k + 2, A.k, A.k + 2, A.k + 3); A.k += 4 }
        var te = TERR[tipoDe(i)], topoR = Math.max(c[0], c[1], c[2], c[3]);
        for (var s = 0; s < 4; s++) {
          var L = LADO[s], nx = x + L[0], nz = z + L[1], ya = ag ? mp.alt[i] * LV - AG : c[L[2]], yb = ag ? ya : c[L[3]], na = BASE, nb = BASE, fora = nx < 0 || nz < 0 || nx >= COLS || nz >= ROWS, nn = nz * COLS + nx;
          if (!fora) { if (mp.agua[nn]) { na = nb = mp.alt[nn] * LV - AG - (ag ? 0 : .35) } else { var nc = cantos(nx, nz); na = nc[L[4]]; nb = nc[L[5]] } }
          if (ag && !fora && mp.agua[nn]) {   /* queda-d'água entre dois níveis de rio */
            if (ya > na + .01) { var a0 = P[L[2]], b0 = P[L[3]];[[a0, na], [b0, na], [b0, ya], [a0, ya]].forEach(function (q) { A.p.push(q[0][0], q[1], q[0][1]); A.t.push(ag === 4 ? 6 : 5) }); A.i.push(A.k, A.k + 1, A.k + 2, A.k, A.k + 2, A.k + 3); A.k += 4 } continue }
          na = Math.min(na, ya); nb = Math.min(nb, yb); if (ya - na < .004 && yb - nb < .004) continue;
          var a = P[L[2]], b = P[L[3]], uA = s % 2 ? (s === 1 ? -a[1] : a[1]) : (s === 0 ? -a[0] : a[0]), u0 = uA * 16 + 960, u1 = u0 + 16, corte = topoR - (te.org ? .95 : 99), ma = Math.max(na, Math.min(ya, corte)), mb = Math.max(nb, Math.min(yb, corte)), r1 = SQ[ag ? 'rocha' : te.lado], r2 = SQ.rocha, n = NORM[s];
          function faixa(p, q, r, w, ret, esc) { if (w - p < .004 && r - q < .004) return; M.q([a[0], p, a[1]], [b[0], q, b[1]], [b[0], r, b[1]], [a[0], w, a[1]], [u0, (topoR - p) * 16], [u1, (topoR - q) * 16], [u1, (topoR - r) * 16], [u0, (topoR - w) * 16], ret, n, esc) }
          M.y0 = Math.min(na, nb); faixa(ma, mb, yb, ya, r1, 1); faixa(na, nb, mb, ma, te.lado === 'rocha_escura' ? SQ.rocha_escura : r2, .9);
          if (te.franja && !ag) { var fr = SQ[te.franja], ox = n[0] * .015, oz = n[2] * .015, hf = fr[3] / 16; M.q([a[0] + ox, ya - hf, a[1] + oz], [b[0] + ox, yb - hf, b[1] + oz], [b[0] + ox, yb, b[1] + oz], [a[0] + ox, ya, a[1] + oz], [u0, fr[3] - .01], [u1, fr[3] - .01], [u1, 0], [u0, 0], fr, n) }
        }
      }
      var ch = bx + ',' + bz; if (blocos[ch]) blocos[ch].forEach(function (o) { gChao.remove(o); o.geometry.dispose() }); var L2 = [];
      if (M.k) L2.push(novaMalha(M, mChao, gChao));
      if (A.k) { var g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(A.p, 3)); g.setAttribute('tipo', new T3.Float32BufferAttribute(A.t, 1)); g.setIndex(A.i); var w = new T3.Mesh(g, mAgua); w.frustumCulled = false; w.matrixAutoUpdate = false; gChao.add(w); L2.push(w) }
      L2.forEach(sobe); blocos[ch] = L2;
    }
    function terreno(x0, z0, x1, z1) { for (var bz = Math.max(0, z0 - 1) / BL | 0; bz <= Math.min(ROWS - 1, z1 + 1) / BL; bz++) for (var bx = Math.max(0, x0 - 1) / BL | 0; bx <= Math.min(COLS - 1, x1 + 1) / BL; bx++) bloco(bx, bz) }

    /* ------------------------------------------------ rocha maciça (masmorra e caverna): as faces do fundo aparecem inteiras, as da frente ficam baixas para não tapar a sala */
    function macico() {
      gMacico.forEach(function (o) { if (o) { cena.remove(o); o.geometry.dispose() } }); gMacico = []; var tem = false, i; for (i = 0; i < N; i++) if (solido(i)) { tem = true; break } if (!tem) return;
      function piso(x, z) { if (x < 0 || z < 0 || x >= COLS || z >= ROWS) return false; return !solido(z * COLS + x) }
      var VISTO = []; for (var a = 0; a < 6; a++) for (var b = 0; b < 6; b++) if ((a || b) && Math.abs(a - b) <= 1) VISTO.push([a, b, Math.max(0, ((a + b) / 2 - 1) * 1.414 * TG)]);
      for (var q = 0; q < 4; q++) {
        var cx = q === 0 || q === 1 ? 1 : -1, cz = q === 0 || q === 3 ? 1 : -1, al = new Float32Array(N), M = new Malha(), x, z;   /* de que lado está a câmera */
        for (z = 0; z < ROWS; z++) for (x = 0; x < COLS; x++) { i = z * COLS + x; if (!solido(i)) { al[i] = -1; continue }
          var h = .25; if (piso(x + cx, z) || piso(x, z + cz) || piso(x + cx, z + cz)) { var f = [[cx, 0], [0, cz], [cx, cz]].find(function (d) { return piso(x + d[0], z + d[1]) }), nat = TERR[tipoDe((z + f[1]) * COLS + x + f[0])].org; h = nat ? 2 + Math.round(hash(x, z, 4) * 3) * .5 : AND; VISTO.forEach(function (v) { if (piso(x - cx * v[0], z - cz * v[1])) h = Math.min(h, Math.max(.25, v[2])) }) } al[i] = h }
        for (z = 0; z < ROWS; z++) for (x = 0; x < COLS; x++) {
          i = z * COLS + x; if (al[i] < 0) continue; var y0 = mp.alt[i] * LV, y = y0 + al[i], X = WX(x), Z = WZ(z), alto = al[i] > .3; M.y0 = y - .2;
          M.q([X, y, Z + 1], [X + 1, y, Z + 1], [X + 1, y, Z], [X, y, Z], [x * 16, z * 16 + 16], [x * 16 + 16, z * 16 + 16], [x * 16 + 16, z * 16], [x * 16, z * 16], SQ.rocha_escura, [0, 1, 0], alto ? .62 : .5);
          for (var s = 0; s < 4; s++) {
            var L = LADO[s], nx = x + L[0], nz = z + L[1], fora = nx < 0 || nz < 0 || nx >= COLS || nz >= ROWS, n = nz * COLS + nx, yb = fora ? BASE : al[n] >= 0 ? mp.alt[n] * LV + al[n] : mp.agua[n] ? mp.alt[n] * LV - AG - .3 : mp.alt[n] * LV; if (yb >= y - .01) continue;
            var P = [[X, Z], [X + 1, Z], [X + 1, Z + 1], [X, Z + 1]], A = P[L[2]], B = P[L[3]], ret, luz = 1; if (fora) { ret = SQ.rocha_escura; luz = .8 } else if (al[n] >= 0) { ret = SQ.breu; luz = 1.2 } else { var tp = TERR[tipoDe(n)]; ret = SQ[tp.org ? 'rocha' : tp.id === 'laje' ? 'pedra' : 'masmorra'] }
            var u = (s % 2 ? (s === 1 ? -A[1] : A[1]) : (s === 0 ? -A[0] : A[0])) * 16 + 960; M.y0 = fora || al[n] >= 0 ? y - 9 : yb;
            M.q([A[0], yb, A[1]], [B[0], yb, B[1]], [B[0], y, B[1]], [A[0], y, A[1]], [u, 480], [u + 16, 480], [u + 16, 480 - (y - yb) * 16], [u, 480 - (y - yb) * 16], ret, NORM[s], [luz * .84, luz * .84, luz, luz]);
          }
        }
        gMacico[q] = sobe(novaMalha(M, mChao));
      }
    }

    /* ------------------------------------------------ paredes e casas */
    /* placa em pé entre u0 e u1, y0 e y1, com espessura; fa: textura de fora, fb: de dentro; v0: linha da textura no alto */
    function placa(M, F, u0, u1, y0, y1, n0, n1, fa, fb, topo, o) {
      o = o || {}; var v = function (y) { return ((o.alto == null ? y1 : o.alto) - y) * 16 }, p = F.p, ua = u0 * 16 + 160, ub = u1 * 16 + 160;
      if (fa) M.q(p(u0, y0, n1), p(u1, y0, n1), p(u1, y1, n1), p(u0, y1, n1), [ua, v(y0)], [ub, v(y0)], [ub, v(y1)], [ua, v(y1)], fa, F.n, o.luz);
      if (fb) M.q(p(u1, y0, n0), p(u0, y0, n0), p(u0, y1, n0), p(u1, y1, n0), [ua, v(y0)], [ub, v(y0)], [ub, v(y1)], [ua, v(y1)], fb, F.m, o.luz);
      if (topo) M.q(p(u0, y1, n1), p(u1, y1, n1), p(u1, y1, n0), p(u0, y1, n0), [ua, 4], [ub, 4], [ub, 1], [ua, 1], topo, [0, 1, 0], o.luzT || 1);
      if (!o.semPonta) { var t = o.ponta || topo || fa; M.q(p(u1, y0, n1), p(u1, y0, n0), p(u1, y1, n0), p(u1, y1, n1), [0, v(y0)], [3, v(y0)], [3, v(y1)], [0, v(y1)], t, F.d); M.q(p(u0, y0, n0), p(u0, y0, n1), p(u0, y1, n1), p(u0, y1, n0), [0, v(y0)], [3, v(y0)], [3, v(y1)], [0, v(y1)], t, F.e) }
    }
    function cartaz(M, F, u, y, n, ret, frente, emis, larg, alt) { var w = larg || ret[2] / 16, h = alt || ret[3] / 16, a = u - w / 2, b = u + w / 2, p = F.p; if (frente) M.q(p(a, y, n), p(b, y, n), p(b, y + h, n), p(a, y + h, n), [0, ret[3] - .01], [ret[2] - .01, ret[3] - .01], [ret[2] - .01, 0], [0, 0], ret, F.n, 1, emis); else M.q(p(b, y, n), p(a, y, n), p(a, y + h, n), p(b, y + h, n), [0, ret[3] - .01], [ret[2] - .01, ret[3] - .01], [ret[2] - .01, 0], [0, 0], ret, F.m, 1, emis) }
    var ESP = .09;
    function quadroCasa(c, l, y) { var x0 = WX(c.x), z0 = WZ(c.z), x1 = x0 + c.w, z1 = z0 + c.d; return l === 0 ? Quadro(x1, y, z0, -1, 0, 0, -1) : l === 1 ? Quadro(x1, y, z1, 0, -1, 1, 0) : l === 2 ? Quadro(x0, y, z1, 1, 0, 0, 1) : Quadro(x0, y, z0, 0, 1, -1, 0) }
    function baseCasa(c) { return mp.alt[c.z * COLS + c.x] * LV }
    /* modo: 'fora' (com telhado) ou o quadrante da câmera 0..3 (sem telhado: a parede da frente fica baixa) */
    function paredesCasa(M, c, modo) {
      var E = H.CASA[c.p], y = baseCasa(c), corte = modo !== 'fora', an = corte ? 1 : c.a || 1; M.y0 = y;
      for (var l = 0; l < 4; l++) {
        var n = l % 2 ? c.d : c.w, frente = corte && (modo === 0 ? l === 1 || l === 2 : modo === 1 ? l === 0 || l === 1 : modo === 2 ? l === 0 || l === 3 : l === 2 || l === 3), F = quadroCasa(c, l, y);
        for (var i = 0; i < n; i++) {
          var u = l < 2 ? n - 1 - i : i, ab = H.abertura(c, l, i), e0 = u === 0 ? -ESP : 0, e1 = u === n - 1 ? ESP : 0;
          if (frente) { if (ab !== 'porta') placa(M, F, u + e0, u + 1 + e1, 0, .34, -ESP, ESP, SQ[E.t[0]], SQ[E.int], SQ[E.topo], { alto: AND, semPonta: u > 0 && u < n - 1 && ab !== 'x', ponta: SQ[E.topo] }); continue }
          for (var f = 0; f < an; f++) {
            var mod = f ? E.a : E.t, k = mod.length > 1 ? (ab && !f ? 0 : u === 0 ? 1 : u === n - 1 ? 2 : (hash(c.x + u, c.z + l * 7, f) < .3 ? 1 + (u & 1) : 0)) : 0, bal = f && E.balanco ? E.balanco : 0, y0 = f * AND, ex = bal ? bal : 0;
            placa(M, F, u + e0 - (u === 0 ? ex : 0), u + 1 + e1 + (u === n - 1 ? ex : 0), y0, y0 + AND, corte ? -ESP : -ESP, ESP + bal, SQ[mod[k]], corte ? SQ[E.int] : null, corte ? SQ[E.topo] : null, { semPonta: !(u === 0 || u === n - 1) || !corte, ponta: SQ[mod[0]] });
            if (bal && f === 1) M.q(F.p(u - ex, y0, ESP), F.p(u + 1 + ex, y0, ESP), F.p(u + 1 + ex, y0, ESP + bal), F.p(u - ex, y0, ESP + bal), [0, 0], [16, 0], [16, 2], [0, 2], SQ.topo_mad, [0, -1, 0], .6);
            if (ab === 'porta' && !f) { var pt = SQ[c.porta || E.porta]; cartaz(M, F, u + .5, 0, ESP + .02, pt, true); if (corte) cartaz(M, F, u + .5, 0, -ESP - .02, pt, false) }
            else if (ab === 'janela' || (f && ab === 'porta')) { var jn = SQ[c.jan || E.jan]; cartaz(M, F, u + .5, y0 + 1.62, ESP + bal + .02, jn, true, 1); if (corte) cartaz(M, F, u + .5, y0 + 1.62, -ESP - .02, SQ.jan_pedra, false, 1) }
          }
        }
      }
    }
    function eixoCume(c) { return c.cume || (c.w >= c.d ? 'x' : 'z') }
    function subida(meio, t) { var k = t === 'palha' ? 1.12 : t === 'madeirite' ? .85 : .98; return Math.min(meio * k, .9 + meio * .62) }
    function telhado(M, c) {
      var E = H.CASA[c.p], y = baseCasa(c) + AND * (c.a || 1), t = SQ[c.t], cx = WX(c.x) + c.w / 2, cz = WZ(c.z) + c.d / 2, ei = eixoCume(c), La = (ei === 'x' ? c.w : c.d) / 2, Lb = (ei === 'x' ? c.d : c.w) / 2, bal = (c.a > 1 && E.balanco) || 0; M.y0 = y - 6;
      if (c.f === 'torre') { torre(M, c, y); return }
      La += bal; Lb += bal; var sub = subida(Lb, c.t), pit = sub / Lb, og = .28, oe = .34, ye = y - oe * pit, yr = y + sub, grs = c.t === 'palha' ? .22 : .13;
      function P(a, b, h) { return ei === 'x' ? [cx + a, h, cz + b] : [cx + b, h, cz + a] }
      function N3(a, h, b) { var m = Math.hypot(a, h, b); return ei === 'x' ? [a / m, h / m, b / m] : [b / m, h / m, a / m] }
      function Q(a, b, d, e, ua, ub, ud, ue, r, n, lz) { if (ei === 'x') M.q(a, b, d, e, ua, ub, ud, ue, r, n, lz); else M.q(b, a, e, d, ub, ua, ue, ud, r, n, lz && lz.length ? [lz[1], lz[0], lz[3], lz[2]] : lz) }
      var hip = c.f === 'aguas' ? Math.min(La, Lb) : 0, comp = Math.hypot(Lb + oe, sub + oe * pit) * 16;
      for (var s = -1; s <= 1; s += 2) {
        var A0 = La + (hip ? oe : og), A1 = hip ? La - hip : La + og, v0 = comp, n = N3(0, 1, s * pit), T = c.t === 'palha' ? 8 : 0;
        if (s > 0) Q(P(-A0, s * (Lb + oe), ye + grs), P(A0, s * (Lb + oe), ye + grs), P(A1, 0, yr + grs), P(-A1, 0, yr + grs), [-A0 * 16 + 480, v0], [A0 * 16 + 480, v0], [A1 * 16 + 480, 0], [-A1 * 16 + 480, 0], t, n);
        else Q(P(A0, s * (Lb + oe), ye + grs), P(-A0, s * (Lb + oe), ye + grs), P(-A1, 0, yr + grs), P(A1, 0, yr + grs), [A0 * 16 + 480, v0], [-A0 * 16 + 480, v0], [-A1 * 16 + 480, 0], [A1 * 16 + 480, 0], t, n);
        /* beiral */
        var nb = N3(0, 0, s), bt = c.t === 'palha' ? t : SQ.topo_mad, e1 = P(-A0 * s, s * (Lb + oe), ye), e2 = P(A0 * s, s * (Lb + oe), ye), e3 = P(A0 * s, s * (Lb + oe), ye + grs), e4 = P(-A0 * s, s * (Lb + oe), ye + grs); Q(e1, e2, e3, e4, [0, grs * 16], [A0 * 32, grs * 16], [A0 * 32, 0], [0, 0], bt, nb, .72);
        if (hip) { var nh = N3(s * sub / hip, 1, 0), w0 = Lb + oe; if (s > 0) Q(P(A0, w0, ye + grs), P(A0, -w0, ye + grs), P(A1, 0, yr + grs), P(A1, 0, yr + grs), [0, v0], [w0 * 32, v0], [w0 * 16, 0], [w0 * 16, 0], t, nh); else Q(P(-A0, -w0, ye + grs), P(-A0, w0, ye + grs), P(-A1, 0, yr + grs), P(-A1, 0, yr + grs), [0, v0], [w0 * 32, v0], [w0 * 16, 0], [w0 * 16, 0], t, nh);
          var q1 = P(s * A0, s * w0, ye), q2 = P(s * A0, -s * w0, ye), q3 = P(s * A0, -s * w0, ye + grs), q4 = P(s * A0, s * w0, ye + grs); Q(q1, q2, q3, q4, [0, 3], [w0 * 32, 3], [w0 * 32, 0], [0, 0], bt, N3(s, 0, 0), .72) }
        else {   /* oitão, com vigas, e a borda inclinada do telhado */
          var Lx = La + ESP, Ly = Lb + ESP, g1 = P(s * Lx, s * Ly, y - .06), g2 = P(s * Lx, -s * Ly, y - .06), g3 = P(s * Lx, 0, yr + .04), r = SQ[E.emp], alt = sub * 16; Q(g1, g2, g3, g3, [480, alt], [480 + Lb * 32, alt], [480 + Lb * 16, 0], [480 + Lb * 16, 0], r, N3(s, 0, 0), [.96, .96, .8, .8]);
          for (var w = -1; w <= 1; w += 2) { var h1 = P(s * A0, w * (Lb + oe), ye), h2 = P(s * A0, 0, yr), h3 = P(s * A0, 0, yr + grs), h4 = P(s * A0, w * (Lb + oe), ye + grs), L = s * w > 0; if (L) Q(h1, h2, h3, h4, [0, 2], [comp, 2], [comp, 0], [0, 0], bt, N3(s, 0, 0), .85); else Q(h2, h1, h4, h3, [0, 2], [comp, 2], [comp, 0], [0, 0], bt, N3(s, 0, 0), .85) }
          if (sub > 1.75 && !c.semJanela) { var cj = P(s * (Lx + .02), 0, y + .32), F = ei === 'x' ? Quadro(cj[0], cj[1], cj[2], 0, -s, s, 0) : Quadro(cj[0], cj[1], cj[2], s, 0, 0, s); cartaz(M, F, 0, 0, 0, SQ.jan_pedra, true, 1) }
        }
      }
      /* cumeeira */
      var A = hip ? La - hip + .1 : La + og + .02, cr = c.t === 'palha' ? .3 : .17; for (var s2 = -1; s2 <= 1; s2 += 2) { var k1 = P(-A * s2, s2 * cr, yr + grs + .06 - cr * pit), k2 = P(A * s2, s2 * cr, yr + grs + .06 - cr * pit), k3 = P(A * s2, 0, yr + grs + .07), k4 = P(-A * s2, 0, yr + grs + .07); Q(k1, k2, k3, k4, [0, 6], [A * 32, 6], [A * 32, 1], [0, 1], t, N3(0, 1, s2 * pit), c.t === 'palha' ? .82 : 1.16) }
      if (c.ch) { var ca = La * .5, cb = -Lb * .34, yt = yr + .62, r2 = .3; for (var l = 0; l < 4; l++) { var o = P(ca, cb, 0), nn = NORM[l], F2 = Quadro(o[0] + nn[0] * r2 - (l === 0 ? -r2 : l === 2 ? r2 : 0), 0, o[2] + nn[2] * r2 - (l === 1 ? -r2 : l === 3 ? r2 : 0), l === 0 ? -1 : l === 2 ? 1 : 0, l === 1 ? -1 : l === 3 ? 1 : 0, nn[0], nn[2]); placa(M, F2, 0, r2 * 2, yr - sub * .6, yt, 0, 0, SQ.pedra, null, null, { semPonta: 1 }); placa(M, F2, -.05, r2 * 2 + .05, yt - .16, yt, 0, .05, SQ.topo_pedra, null, null, { semPonta: 1 }) }
        var ct = P(ca, cb, yt), rr = r2 + .05; M.q([ct[0] - rr, yt, ct[2] + rr], [ct[0] + rr, yt, ct[2] + rr], [ct[0] + rr, yt, ct[2] - rr], [ct[0] - rr, yt, ct[2] - rr], [0, 0], [9, 0], [9, 9], [0, 9], SQ.topo_pedra, [0, 1, 0]); rr = r2 - .1; M.q([ct[0] - rr, yt + .01, ct[2] + rr], [ct[0] + rr, yt + .01, ct[2] + rr], [ct[0] + rr, yt + .01, ct[2] - rr], [ct[0] - rr, yt + .01, ct[2] - rr], [0, 0], [9, 0], [9, 9], [0, 9], SQ.breu, [0, 1, 0]) }
    }
    function torre(M, c, y) {   /* topo plano com ameias */
      var x0 = WX(c.x) - .16, z0 = WZ(c.z) - .16, w = c.w + .32, d = c.d + .32; M.q([x0, y, z0 + d], [x0 + w, y, z0 + d], [x0 + w, y, z0], [x0, y, z0], [0, d * 16], [w * 16, d * 16], [w * 16, 0], [0, 0], SQ.laje, [0, 1, 0]);
      for (var l = 0; l < 4; l++) { var L = l % 2 ? d : w, F = l === 0 ? Quadro(x0 + w, y, z0, -1, 0, 0, -1) : l === 1 ? Quadro(x0 + w, y, z0 + d, 0, -1, 1, 0) : l === 2 ? Quadro(x0, y, z0 + d, 1, 0, 0, 1) : Quadro(x0, y, z0, 0, 1, -1, 0), n = Math.max(2, Math.round(L / .8)), p = L / n; placa(M, F, 0, L, -.3, .3, -.18, .02, SQ.pedra, SQ.pedra, SQ.topo_pedra, { semPonta: 1 }); for (var i = 0; i < n; i++) placa(M, F, i * p + p * .2, i * p + p * .8, .3, .8, -.18, .02, SQ.pedra, SQ.pedra, SQ.topo_pedra, { ponta: SQ.pedra }) }
    }
    function interno(x, z) { return H.dentro(mp, x, z) && (dono[z * COLS + x] > 0 || mp.luz === 'escuro') }
    function paredesSoltas(M, modo) {
      var x, z, v; for (z = 0; z <= ROWS; z++) for (x = 0; x < COLS; x++) if (v = mp.mh[z * COLS + x]) solta(M, modo, v, Quadro(WX(x), 0, WZ(z), 1, 0, 0, 1), x, z, 0);
      for (z = 0; z < ROWS; z++) for (x = 0; x <= COLS; x++) if (v = mp.mv[z * (COLS + 1) + x]) solta(M, modo, v, Quadro(WX(x), 0, WZ(z) + 1, 0, -1, 1, 0), x, z, 1);
    }
    function vizPar(x, z, ver, d) { if (ver) { z += d; return z >= 0 && z < ROWS ? mp.mv[z * (COLS + 1) + x] : 0 } x += d; return x >= 0 && x < COLS ? mp.mh[z * COLS + x] : 0 }
    function solta(M, modo, v, F0, x, z, ver) {
      var pr = H.PAREDE[v & 15], ab = v >> 4; if (!pr) return; var x2 = ver ? x - 1 : x, z2 = ver ? z : z - 1, i1 = H.dentro(mp, x, z), i2 = H.dentro(mp, x2, z2), y1 = i1 ? chaoY(x, z) : -99, y2 = i2 ? chaoY(x2, z2) : -99, y = Math.max(y1, y2), F = { p: function (u, h, n) { var q = F0.p(u, 0, n); q[1] = y + h; return q }, n: F0.n, m: F0.m, d: F0.d, e: F0.e }; M.y0 = y;
      /* a câmera está do lado de (x,z)? */
      var h = pr.h, cx = modo === 0 || modo === 1 ? 1 : -1, cz = modo === 0 || modo === 3 ? 1 : -1, perto = ver ? cx > 0 : cz > 0, tras = perto ? [x2, z2] : [x, z], baixa = modo !== 'fora' && !pr.baixo && interno(tras[0], tras[1]) && i1 && i2 && !solido(tras[1] * COLS + tras[0]) && !(ab && mp.luz === 'escuro' && !dono[tras[1] * COLS + tras[0]]);
      if (pr.g) { MOVEIS[pr.g](M, F, { ab: ab, x: x, z: z, ver: ver, baixa: baixa, viz: function (d) { return vizPar(x, z, ver, d) } }); return }
      var d0 = vizPar(x, z, ver, -1), d1 = vizPar(x, z, ver, 1); if (ver) { var tr = d0; d0 = d1; d1 = tr } var e0 = d0 ? 0 : -ESP, e1 = d1 ? 0 : ESP, fa = SQ[pr.fora || pr.cont], tp = SQ[pr.topo], alto = pr.fora ? AND : null; if (baixa) h = .34;
      if (ab === 1 || ab === 2) { if (baixa) { placa(M, F, e0, .1, 0, h, -ESP, ESP, fa, fa, tp, { alto: alto }); placa(M, F, .9, 1 + e1, 0, h, -ESP, ESP, fa, fa, tp, { alto: alto }); return }
        if (ab === 2) { placa(M, F, e0, .12, 0, h, -ESP, ESP, fa, fa, tp, { alto: AND }); placa(M, F, .88, 1 + e1, 0, h, -ESP, ESP, fa, fa, tp, { alto: AND }); placa(M, F, .12, .88, 2.45, h, -ESP, ESP, fa, fa, tp, { alto: AND, semPonta: 1 }); return } }
      placa(M, F, e0, 1 + e1, 0, h, -ESP, ESP, fa, fa, tp, { alto: alto, semPonta: !!(d0 && d1) }); if (baixa) return;
      if (ab === 1 && pr.porta) { cartaz(M, F, .5, 0, ESP + .02, SQ[pr.porta], true); cartaz(M, F, .5, 0, -ESP - .02, SQ[pr.porta], false) }
      if (ab === 3) { cartaz(M, F, .5, 0, ESP + .02, SQ.grade, true); cartaz(M, F, .5, 0, -ESP - .02, SQ.grade, false) }
      if (ab === 4) { cartaz(M, F, .5, 1.62, ESP + .02, SQ.jan_pedra, true, 1); cartaz(M, F, .5, 1.62, -ESP - .02, SQ.jan_pedra, false, 1) }
    }
    var MOVEIS = HTMoveis.cria({ Malha: Malha, Quadro: Quadro, placa: placa, cartaz: cartaz, SQ: SQ, WX: function (x) { return WX(x) }, WZ: function (z) { return WZ(z) }, mapa: function () { return mp }, chaoY: function (x, z) { return chaoY(x, z) }, ponte: function (x, z) { return H.dentro(mp, x, z) && ponteEm[z * COLS + x] } });
    function casas() {
      limpa(gCasas); mp.casas.forEach(function (c) { var g = new T3.Group(); g.matrixAutoUpdate = false; g.userData.c = c; var M = new Malha(); paredesCasa(M, c, 'fora'); telhado(M, c); g.userData.fora = novaMalha(M, mSol, g); g.userData.q = []; g.userData.dentro = null; gCasas.add(g) });
      gPar.forEach(function (o) { if (o) { cena.remove(o); o.geometry.dispose() } }); gPar = []; var F = new Malha(); paredesSoltas(F, 'fora'); if (F.k) { gPar[4] = novaMalha(F, mSol); for (var q = 0; q < 4; q++) { var Q = new Malha(); paredesSoltas(Q, q); gPar[q] = novaMalha(Q, mSol) } }
    }
    function interior(g, q) { if (!g.userData.q[q]) { var M = new Malha(); paredesCasa(M, g.userData.c, q); g.userData.q[q] = novaMalha(M, mSol, g) } return g.userData.q[q] }
    function quadrante() { var s = Math.sin(C.az), c = Math.cos(C.az); return s >= 0 ? (c >= 0 ? 0 : 1) : (c < 0 ? 2 : 3) }
    function semTelhado(c) { return !V.vista.telhado || (V.aberta && V.aberta === c.id) || !!(V.dentroDe && V.dentroDe[c.id]) }
    function mostra() {
      var q = quadrante(); gMacico.forEach(function (o, i) { if (o) o.visible = i === q });
      var abertas = mp.luz === 'escuro' || !V.vista.telhado || !!V.aberta || !!V.dentroDe; gPar.forEach(function (o, i) { if (o) o.visible = abertas ? i === q : i === 4 });
      gCasas.children.forEach(function (g) { var a = semTelhado(g.userData.c); g.userData.fora.visible = !a; if (a) interior(g, q); g.userData.q.forEach(function (o, i) { if (o) o.visible = a && i === q }) });
    }

    /* ------------------------------------------------ figuras de pé */
    function Figs() { this.a = []; this.c = []; this.r = []; this.p = []; this.m = []; this.g = []; this.i = []; this.k = 0 }
    /* nome, x y z do pé, opções: vira (espelha), yp (sobe em pontos), tipo 0 comum 1 árvore 2 miniatura 3 brilha 4 deitado, frente (avança para a câmera), fase, px (meio em x) */
    Figs.prototype.f = function (nome, x, y, z, o) {
      var q = FQ[nome]; if (!q) return; o = o || {}; var k = this.k, n = q[5] || 1, px = o.px == null ? q[2] / 2 : o.px, t = o.tipo || 0;
      for (var j = 0; j < 4; j++) { this.a.push(x, y, z); this.c.push(j === 1 || j === 2 ? 1 : 0, j > 1 ? 1 : 0); this.r.push(q[0], q[1], q[2], q[3]); this.p.push(Math.round(o.vira ? q[2] - px : px), q[4], o.yp || 0, o.frente || 0); this.m.push(n, o.dur || 90, o.fase || 0, 0); this.g.push(t, o.vira ? 1 : 0, o.sel ? 1 : 0, 0) }
      this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); this.k += 4;
    };
    Figs.prototype.geo = function () { var g = new T3.BufferGeometry(), F = T3.Float32BufferAttribute; g.setAttribute('position', new F(this.a, 3)); g.setAttribute('anc', new F(this.a, 3)); g.setAttribute('canto', new F(this.c, 2)); g.setAttribute('ret', new F(this.r, 4)); g.setAttribute('pe', new F(this.p, 4)); g.setAttribute('anim', new F(this.m, 4)); g.setAttribute('cfg', new F(this.g, 4)); g.setIndex(this.k > 65000 ? new T3.Uint32BufferAttribute(this.i, 1) : new T3.Uint16BufferAttribute(this.i, 1)); return g };
    function trocaF(k, F, m) { if (mesh[k]) { cena.remove(mesh[k]); mesh[k].geometry.dispose(); mesh[k] = null } if (F.k) { var o = new T3.Mesh(F.geo(), m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = 2; cena.add(o); mesh[k] = o } }
    function tampoEm(x, z, ig) { var h = 0, i; for (i = 0; i < mp.objs.length; i++) { var o = mp.objs[i], k = OBJ[o.t]; if (!k.tampo || o === ig) continue; var q = H.ocupa(o); if (x >= q.x && z >= q.z && x < q.x + q.w && z < q.z + q.d) h = Math.max(h, k.tampo) } return h }
    function lugar(o) { var q = H.ocupa(o), k = OBJ[o.t], x = q.x + q.w / 2 + (o.dx || 0), z = q.z + q.d / 2 + (o.dz || 0), y = chaoY(Math.floor(x), Math.floor(z)); if (k.m) y += tampoEm(Math.floor(x), Math.floor(z)); return [WX(x), y, WZ(z)] }
    function escondido(o) { if (V.vista.telhado === 0) return false; var c = H.casaEm(mp, o.x, o.z); return !!(c && !semTelhado(c)) }   /* dentro de casa com telhado: não desenha */
    function objetos() {
      var F = new Figs(), M = new Malha(); mp.objs.forEach(function (o) { umObjeto(F, M, o, V.sel && V.sel === o.id) }); trocaF('figs', F, mFig); troca('moveis', M, mMov); gente();
    }
    function umObjeto(F, M, o, sel) {
      var k = OBJ[o.t]; if (escondido(o)) return; var p = lugar(o), fase = hash(o.x, o.z, 9);
      if (k.g) { M.y0 = p[1]; MOVEIS.objeto(M, F, k, o, p, sel) }
      if (k.s) F.f(k.s, p[0], p[1], p[2], { vira: o.f, tipo: k.ar ? 1 : k.chato ? 4 : 0, fase: fase, sel: sel });
      if (k.ch) F.f('chama', p[0], p[1], p[2], { yp: k.ch[1], tipo: 3, fase: fase, frente: .3 });
    }
    function gente() {
      var F = new Figs(), cr = [Math.cos(C.az), -Math.sin(C.az)], cf = [Math.sin(C.az), Math.cos(C.az)];
      (mp.gente || []).forEach(function (g) { if (escondido(g) && V.vista.telhado) return; var d = g.f || [1, 0], frente = d[0] * cf[0] + d[1] * cf[1] > 0, dir = d[0] * cr[0] + d[1] * cr[1] > 0, mi = arte.mini[g.t]; if (!mi) return; var x = g.x + .5, z = g.z + .5; F.f('mini_' + g.t + '_' + (frente ? 'F' : 'C'), WX(x), chaoY(g.x, g.z), WZ(z), { tipo: 2, vira: dir, px: mi.px, dur: mi.dur, fase: hash(g.x, g.z, 1), frente: .28, sel: V.sel === g.id }) });
      trocaF('gente', F, mFig);
    }

    /* ------------------------------------------------ luz e sombra */
    var LUZES = { dia: { sol: [1, 1, 1], som: [.60, .66, .82], ceu: [1, 1, 1], inc: 1.143 }, tarde: { sol: [1.12, .90, .70], som: [.55, .50, .68], ceu: [1.12, .90, .72], inc: .62 }, noite: { sol: [.40, .46, .72], som: [.27, .31, .54], ceu: [.40, .46, .72], inc: 1.143, acesa: 1 }, escuro: { sol: [.46, .44, .56], som: [.46, .44, .56], ceu: [.46, .44, .56], inc: 0, acesa: 1 } };
    function ilumina() {
      var W = COLS * R, Hh = ROWS * R, L = LUZES[mp.luz] || LUZES.dia, S = new Float32Array(W * Hh).fill(1), O = new Float32Array(W * Hh).fill(1), x, z, i, k, inc = L.inc, dx = SX / Math.max(.1, inc), dz = SZ / Math.max(.1, inc);
      function rect(x0, z0, x1, z1, v) { var a = Math.max(0, Math.round(x0 * R)), b = Math.min(W, Math.round(x1 * R)), c = Math.max(0, Math.round(z0 * R)), d = Math.min(Hh, Math.round(z1 * R)); for (var q = c; q < d; q++) for (var p = a; p < b; p++) if (S[q * W + p] > v) S[q * W + p] = v }
      function caixa(x0, z0, x1, z1, h0, h1, v) { for (var h = h0; h <= h1; h += .14) rect(x0 + dx * h, z0 + dz * h, x1 + dx * h, z1 + dz * h, v) }
      function elipse(cx, cz, r, v, tor) { var a = Math.max(0, (cx - r) * R - 2 | 0), b = Math.min(W - 1, (cx + r) * R + 2 | 0), c = Math.max(0, (cz - r) * R - 2 | 0), d = Math.min(Hh - 1, (cz + r) * R + 2 | 0); for (var q = c; q <= d; q++) for (var p = a; p <= b; p++) { var ex = (p + .5) / R - cx, ez = (q + .5) / R - cz, e = Math.sqrt(ex * ex + ez * ez) / r + (tor ? NC[(q * 2 & 127) << 7 | p * 2 & 127] * tor : 0); if (e < 1 && S[q * W + p] > v) S[q * W + p] = v } }
      if (inc) {
        /* barrancos */
        var temAlt = false; for (i = 0; i < N; i++) if (mp.alt[i]) { temAlt = true; break }
        if (temAlt) for (z = 0; z < Hh; z++) for (x = 0; x < W; x++) { var tx = x / R | 0, tz = z / R | 0, y = mp.alt[tz * COLS + tx]; for (k = 1; k < 9; k++) { var s = k * .4, ax = (x + .5) / R - SX * s, az = (z + .5) / R - SZ * s; if (ax < 0 || az < 0 || ax >= COLS || az >= ROWS) break; if ((mp.alt[(az | 0) * COLS + (ax | 0)] - y) * LV > s * inc + .06) { S[z * W + x] = 0; break } } }
        mp.casas.forEach(function (c) { var h = AND * (c.a || 1); caixa(c.x, c.z, c.x + c.w, c.z + c.d, 0, h, 0); if (c.f === 'torre') return; var ei = eixoCume(c), m = (ei === 'x' ? c.d : c.w) / 2, sb = subida(m, c.t); for (var g = 0; g < sb; g += .14) { var e = m * g / sb, q = h + g; if (ei === 'x') rect(c.x + dx * q, c.z + e + dz * q, c.x + c.w + dx * q, c.z + c.d - e + dz * q, 0); else rect(c.x + e + dx * q, c.z + dz * q, c.x + c.w - e + dx * q, c.z + c.d + dz * q, 0) } });
        for (z = 0; z <= ROWS; z++) for (x = 0; x < COLS; x++) if (k = mp.mh[z * COLS + x]) if (H.PAREDE[k & 15] && H.PAREDE[k & 15].id !== 'cerca') caixa(x, z - .09, x + 1, z + .09, 0, H.PAREDE[k & 15].h, 0);
        for (z = 0; z < ROWS; z++) for (x = 0; x <= COLS; x++) if (k = mp.mv[z * (COLS + 1) + x]) if (H.PAREDE[k & 15] && H.PAREDE[k & 15].id !== 'cerca') caixa(x - .09, z, x + .09, z + 1, 0, H.PAREDE[k & 15].h, 0);
      }
      mp.objs.forEach(function (o) {
        var k = OBJ[o.t]; if (k.p || k.chato) return; var q = H.ocupa(o), cx = q.x + q.w / 2 + (o.dx || 0), cz = q.z + q.d / 2 + (o.dz || 0), f = k.s && FQ[k.s];
        if (k.ar) { var hc = f[3] / PPU / CE, r = f[2] / 2 / PPU; elipse(cx, cz, Math.max(.35, r * .34), .1); if (inc) { elipse(cx + dx * hc * .34, cz + dz * hc * .34, r * .98, .12, .3) } }
        else if (f) { var r2 = Math.max(.16, f[2] / 2 / PPU * .82); elipse(cx + dx * .1, cz + dz * .1, r2, .2); if (inc && f[3] > 24) elipse(cx + dx * .4, cz + dz * .4, r2 * .8, .2) }
        else if (inc && k.h) caixa(q.x + .1, q.z + .1, q.x + q.w - .1, q.z + q.d - .1, 0, k.h, .1); else if (k.g) rect(q.x + .1, q.z + .1, q.x + q.w - .1, q.z + q.d - .1, .3);
      });
      (mp.gente || []).forEach(function (g) { elipse(g.x + .5, g.z + .5, .36, .15) });
      /* dentro de casa: luz própria, sem sombra de fora, mais escura no pé das paredes */
      var esc = mp.luz === 'escuro'; for (z = 0; z < Hh; z++) for (x = 0; x < W; x++) { var gx = x / R | 0, gz = z / R | 0; i = gz * COLS + gx; if (dono[i]) { S[z * W + x] = .62; continue } }
      function canto(x0, z0, x1, z1, v) { var a = Math.max(0, x0 * R | 0), b = Math.min(W, Math.ceil(x1 * R)), c = Math.max(0, z0 * R | 0), d = Math.min(Hh, Math.ceil(z1 * R)); for (var q = c; q < d; q++) for (var p = a; p < b; p++) O[q * W + p] = Math.min(O[q * W + p], v) }
      mp.casas.forEach(function (c) { var e = .26, a = c.x, b = c.z, w = c.x + c.w, d = c.z + c.d; canto(a - e, b - e, w + e, b, .8); canto(a - e, d, w + e, d + e, .8); canto(a - e, b, a, d, .8); canto(w, b, w + e, d, .8); canto(a, b, w, b + e, .84); canto(a, b, a + e, d, .84); canto(a, d - e, w, d, .84); canto(w - e, b, w, d, .84) });
      for (z = 0; z < ROWS; z++) for (x = 0; x < COLS; x++) { i = z * COLS + x; if (mp.agua[i]) continue; var y0 = solido(i) ? 99 : mp.alt[i], f2 = .22; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { var nx = x + d[0], nz = z + d[1]; if (nx < 0 || nz < 0 || nx >= COLS || nz >= ROWS) return; var n = nz * COLS + nx; if ((solido(n) ? 99 : mp.alt[n]) > y0 + 1 && !mp.agua[n]) canto(d[0] > 0 ? x + 1 - f2 : x, d[1] > 0 ? z + 1 - f2 : z, d[0] < 0 ? x + f2 : x + 1, d[1] < 0 ? z + f2 : z + 1, .8) }) }
      /* luzes: tochas, lareiras, velas e, de noite, as janelas */
      var RGB = new Float32Array(W * Hh * 3), so = L.som, sl = L.sol; for (i = 0; i < W * Hh; i++) for (k = 0; k < 3; k++) RGB[i * 3 + k] = (so[k] + (sl[k] - so[k]) * S[i]) * O[i];
      var forca = mp.luz === 'dia' ? .12 : mp.luz === 'tarde' ? .4 : 1; function acende(cx, cz, r, hex, f) { var c = [1, 3, 5].map(function (j) { return parseInt(hex.slice(j, j + 2), 16) / 255 }), a = Math.max(0, (cx - r) * R | 0), b = Math.min(W - 1, (cx + r) * R | 0), e = Math.max(0, (cz - r) * R | 0), d = Math.min(Hh - 1, (cz + r) * R | 0);
        for (var q = e; q <= d; q++) for (var p = a; p <= b; p++) { var X = (p + .5) / R, Z = (q + .5) / R, ds = Math.hypot(X - cx, Z - cz) / r; if (ds >= 1) continue; var v = (1 - ds * ds); v *= v * f; v = Math.ceil(v * 7) / 7; if (v < .02 || !ve(cx, cz, X, Z)) continue; var o = (q * W + p) * 3; RGB[o] += c[0] * v; RGB[o + 1] += c[1] * v; RGB[o + 2] += c[2] * v } }
      var cache = {}; function fecha(x, z, nx, nz) { var kk = (z * COLS + x) * 4 + (nx > x ? 0 : nx < x ? 1 : nz > z ? 2 : 3); if (cache[kk] == null) cache[kk] = nx < 0 || nz < 0 || nx >= COLS || nz >= ROWS || solido(nz * COLS + nx) || H.entre(mp, x, z, nx, nz) === 2 ? 1 : 0; return cache[kk] }
      function ve(ax, az, bx, bz) { var x = Math.floor(ax), z = Math.floor(az), fx = Math.floor(bx), fz = Math.floor(bz), ddx = bx - ax, ddz = bz - az, sx = ddx > 0 ? 1 : -1, sz = ddz > 0 ? 1 : -1, tx = ddx ? ((sx > 0 ? x + 1 : x) - ax) / ddx : 9, tz = ddz ? ((sz > 0 ? z + 1 : z) - az) / ddz : 9, ix = ddx ? Math.abs(1 / ddx) : 9, iz = ddz ? Math.abs(1 / ddz) : 9; for (var g = 0; g < 40 && (x !== fx || z !== fz); g++) { if (tx < tz) { if (fecha(x, z, x + sx, z)) return false; x += sx; tx += ix } else { if (fecha(x, z, x, z + sz)) return false; z += sz; tz += iz } } return true }
      mp.objs.forEach(function (o) { var k = OBJ[o.t]; if (!k.l) return; var q = H.ocupa(o); acende(q.x + q.w / 2 + (o.dx || 0), q.z + q.d / 2 + (o.dz || 0), k.l[0], k.l[1], forca) });
      if (L.acesa) mp.casas.forEach(function (c) { if (c.semJanela) return; for (var l = 0; l < 4; l++) for (var j = 0; j < (l % 2 ? c.d : c.w); j++) if (H.abertura(c, l, j) === 'janela') { var px = l === 0 || l === 2 ? c.x + j + .5 : l === 1 ? c.x + c.w + .3 : c.x - .3, pz = l === 1 || l === 3 ? c.z + j + .5 : l === 2 ? c.z + c.d + .3 : c.z - .3; if (px > 0 && pz > 0 && px < COLS && pz < ROWS) acende(px, pz, 1.9, '#ffb648', .5) } if (!esc) acende(c.x + c.w / 2, c.z + c.d / 2, Math.max(c.w, c.d) * .75, '#ffb95c', .45) });
      if (luzB.length !== W * Hh * 4) { luzB = new Uint8Array(W * Hh * 4); luzT = dados(luzB, W, Hh); U.uLuz.value = luzT }
      for (i = 0; i < W * Hh; i++) { luzB[i * 4] = Math.min(255, RGB[i * 3] * 127.5); luzB[i * 4 + 1] = Math.min(255, RGB[i * 3 + 1] * 127.5); luzB[i * 4 + 2] = Math.min(255, RGB[i * 3 + 2] * 127.5); luzB[i * 4 + 3] = 255 } luzT.needsUpdate = true;
      U.uCeu.value.set(L.ceu[0], L.ceu[1], L.ceu[2]); U.uSom.value.set(L.som[0], L.som[1], L.som[2]); U.uAcesa.value = L.acesa ? 1 : 0;
    }

    /* ------------------------------------------------ realces e fantasmas */
    function realce(L, borda) {   /* L: [[x,z,cor hex,opacidade]] */
      if (mesh.real) { cena.remove(mesh.real); mesh.real.geometry.dispose(); mesh.real = null } if (mesh.realL) { cena.remove(mesh.realL); mesh.realL.geometry.dispose(); mesh.realL = null } if (!L || !L.length) return;
      var P = [], K = [], I = [], P2 = [], K2 = [], n = 0, dentro = {}; L.forEach(function (q) { dentro[q[0] + ',' + q[1]] = 1 });
      L.forEach(function (q) { var x = q[0], z = q[1]; if (!H.dentro(mp, x, z)) return; var c = mp.agua[z * COLS + x] ? [0, 0, 0, 0].map(function () { return mp.alt[z * COLS + x] * LV }) : cantos(x, z), X = WX(x), Z = WZ(z), cc = [1, 3, 5].map(function (j) { return parseInt(q[2].slice(j, j + 2), 16) / 255 }), V4 = [[X, c[0], Z], [X + 1, c[1], Z], [X + 1, c[2], Z + 1], [X, c[3], Z + 1]];
        V4.forEach(function (v) { P.push(v[0], v[1] + .02, v[2]); K.push(cc[0], cc[1], cc[2], q[3] == null ? .34 : q[3]) }); I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4;
        [[0, 1, 0, -1], [1, 2, 1, 0], [2, 3, 0, 1], [3, 0, -1, 0]].forEach(function (e) { if (dentro[(x + e[2]) + ',' + (z + e[3])]) return;[V4[e[0]], V4[e[1]]].forEach(function (v) { P2.push(v[0], v[1] + .03, v[2]); K2.push(cc[0], cc[1], cc[2], 1) }) }) });
      function g(p, k, i) { var b = new T3.BufferGeometry(); b.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); b.setAttribute('tinta', new T3.Float32BufferAttribute(k, 4)); if (i) b.setIndex(i); return b }
      var m = mesh.real = new T3.Mesh(g(P, K, I), mReal); m.frustumCulled = false; m.renderOrder = 5; cena.add(m); if (P2.length) { var l = mesh.realL = new T3.LineSegments(g(P2, K2), mReal); l.frustumCulled = false; l.renderOrder = 6; cena.add(l) }
    }
    function fantasma(o, bom) {   /* prévia pontilhada do que vai ser posto: objeto, casa ou miniatura */
      if (mesh.fant) { cena.remove(mesh.fant); mesh.fant.geometry.dispose(); mesh.fant = null } if (mesh.fantF) { cena.remove(mesh.fantF); mesh.fantF.geometry.dispose(); mesh.fantF = null } if (!o) return;
      var F = new Figs(), M = new Malha(); if (o.paredes) { o.paredes.forEach(function (q) { if (q[0]) solta(M, 'fora', q[3], Quadro(WX(q[1]), 0, WZ(q[2]) + 1, 0, -1, 1, 0), q[1], q[2], 1); else solta(M, 'fora', q[3], Quadro(WX(q[1]), 0, WZ(q[2]), 1, 0, 0, 1), q[1], q[2], 0) }) } else if (o.casa) { paredesCasa(M, o.casa, 'fora'); telhado(M, o.casa) } else if (o.gente) { var d = o.gente.f || [1, 0], mi = arte.mini[o.gente.t]; F.f('mini_' + o.gente.t + '_F', WX(o.gente.x + .5), chaoY(o.gente.x, o.gente.z), WZ(o.gente.z + .5), { tipo: 2, px: mi.px, dur: mi.dur, frente: .28 }) } else { var k = OBJ[o.t], p = lugar(o); if (k.g) { M.y0 = p[1]; MOVEIS.objeto(M, F, k, o, p, false) } if (k.s) F.f(k.s, p[0], p[1], p[2], { vira: o.f, tipo: k.chato ? 4 : 0 }) }
      mFant.uniforms.uTinta.value.set(bom ? .5 : 1, bom ? 1 : .35, bom ? .6 : .3); if (M.k) { mesh.fant = novaMalha(M, mFant); mesh.fant.renderOrder = 3 } if (F.k) { trocaF('fantF', F, mFigF); mesh.fantF.renderOrder = 3 }
    }

    /* ------------------------------------------------ câmera e quadro */
    var telaFixa = null; function tela() { return telaFixa || [palco.clientWidth || 1, palco.clientHeight || 1] }
    function ajusta() {
      var w = tela(), lw = Math.ceil(w[0] / C.PX), lh = Math.ceil(w[1] / C.PX); if (cnv.width !== lw || cnv.height !== lh) { renderer.setSize(lw, lh, false); if (alvo) { alvo.depthTexture.dispose(); alvo.dispose() } alvo = new T3.WebGLRenderTarget(lw, lh, { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter, format: T3.RGBAFormat }); alvo.depthTexture = new T3.DepthTexture(lw, lh); alvo.depthTexture.type = T3.UnsignedIntType; U.uRes.value.set(lw, lh) }
      cnv.style.width = lw * C.PX + 'px'; cnv.style.height = lh * C.PX + 'px';
      var hw = lw / 2 / PPU, hh = lh / 2 / PPU; cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix();
      cam.position.set(C.tx + 60 * CE * Math.sin(C.az), C.ty + 60 * SE, C.tz + 60 * CE * Math.cos(C.az)); cam.lookAt(C.tx, C.ty, C.tz); cam.updateMatrixWorld(true);
      U.uFr.value.set(Math.sin(C.az), 0, Math.cos(C.az)); U.uPV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    }
    var ultAz = null, ultQ = null, v3 = new T3.Vector3();
    function projeta(x, y, z) { v3.set(x, y, z).applyMatrix4(U.uPV.value); var w = U.uRes.value; return [(v3.x + 1) / 2 * w.x * C.PX, (1 - v3.y) / 2 * w.y * C.PX, v3.z * .5 + .5] }
    V.foco = null;   /* [x,z] em casas do mapa: abre um furo pontilhado nas copas e nos telhados que tapam esse ponto */
    function quadro(t) {
      if (!mp) return; if (ped) aplica(); U.uTempo.value = t % 1e7; U.uGrade.value = V.vista.grade ? 1 : 0; U.uCopas.value = V.vista.copas ? 0 : 1; ajusta(); var q = quadrante(); if (ultQ !== q) { ultQ = q; mostra() } if (ultAz == null || Math.abs(ultAz - C.az) > .02) { ultAz = C.az; gente() }
      if (V.foco) { var y = chaoY(V.foco[0], V.foco[1]), p = projeta(WX(V.foco[0] + .5), y + .6, WZ(V.foco[1] + .5)); U.uFoco.value[0].set(p[0] / C.PX, U.uRes.value.y - p[1] / C.PX, 30, p[2] - .0035); U.uNF.value = 1 } else U.uNF.value = 0;
      renderer.setRenderTarget(alvo); renderer.clear(); renderer.render(cena, cam); renderer.setRenderTarget(null); tri.material.uniforms.uCor.value = alvo.texture; tri.material.uniforms.uProf.value = alvo.depthTexture; tri.material.uniforms.uLiga.value = V.vista.contorno ? 1 : 0; renderer.clear(); renderer.render(cenaC, cam);
    }

    /* dentro do combate: acompanha a câmera do jogo. focos: [[x, y, z do mundo]] dos bonecos à vista; dentro: casas do mapa com alguém */
    var contagem = '';
    function acompanha(t, focos, dentro) {
      cam.updateMatrixWorld(true); U.uTempo.value = t % 1e7; U.uGrade.value = V.vista.grade ? 1 : 0; U.uCopas.value = V.vista.copas ? 0 : 1; U.uRes.value.set(renderer._lw || cnv.width, renderer._lh || cnv.height); U.uFr.value.set(Math.sin(C.az), 0, Math.cos(C.az)); var inv = cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); U.uPV.value.multiplyMatrices(cam.projectionMatrix, inv);
      var k = Object.keys(dentro).sort().join(); if (k !== contagem) { contagem = k; V.dentroDe = k ? dentro : null; ultQ = null; objetos() } var q = quadrante(); if (ultQ !== q) { ultQ = q; mostra() }
      var w = U.uRes.value, n = Math.min(16, focos.length); for (var i = 0; i < n; i++) { v3.set(focos[i][0], focos[i][1], focos[i][2]).applyMatrix4(U.uPV.value); U.uFoco.value[i].set((v3.x + 1) / 2 * w.x, (v3.y + 1) / 2 * w.y, 25, v3.z * .5 + .5 - .0035) } U.uNF.value = n
    }
    /* desenha a cena do jogo com o mesmo contorno escuro do construtor */
    function rende() { var w = U.uRes.value; if (!alvo || alvo.width !== w.x || alvo.height !== w.y) { if (alvo) { alvo.depthTexture.dispose(); alvo.dispose() } alvo = new T3.WebGLRenderTarget(w.x, w.y, { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter, format: T3.RGBAFormat }); alvo.texture.encoding = T3.sRGBEncoding; alvo.depthTexture = new T3.DepthTexture(w.x, w.y); alvo.depthTexture.type = T3.UnsignedIntType } renderer.setRenderTarget(alvo); renderer.clear(); renderer.render(cena, cam); renderer.setRenderTarget(null); tri.material.uniforms.uCor.value = alvo.texture; tri.material.uniforms.uProf.value = alvo.depthTexture; renderer.clear(); renderer.render(cenaC, cam) }
    function pegaveis() { return gChao.children.concat(gMacico.filter(function (o) { return o && o.visible })) }
    function luzJogo(dados_, cols, rows, usa) { if (!U.uJogo.value || U.uJogo.value.image.data !== dados_) U.uJogo.value = dados(dados_, cols, rows); U.uJogo.value.needsUpdate = true; U.uUsaJ.value = usa ? 1 : 0 }

    /* ------------------------------------------------ mudanças pedidas (juntas, uma vez por quadro) */
    function marca(m) { if (!ped) ped = { x0: 1e9, z0: 1e9, x1: -1, z1: -1 }; ['chao', 'alt', 'casas', 'objs', 'luz', 'gente', 'macico'].forEach(function (k) { if (m[k]) ped[k] = 1 }); if (m.x0 != null) { ped.x0 = Math.min(ped.x0, m.x0); ped.z0 = Math.min(ped.z0, m.z0); ped.x1 = Math.max(ped.x1, m.x1); ped.z1 = Math.max(ped.z1, m.z1) } else if (m.chao || m.alt) { ped.x0 = ped.z0 = 0; ped.x1 = COLS - 1; ped.z1 = ROWS - 1 } }
    var luzEm = 0; function indices() { dono = new Uint16Array(N); mp.casas.forEach(function (c, k) { for (var z = c.z; z < c.z + c.d; z++) for (var x = c.x; x < c.x + c.w; x++) if (H.dentro(mp, x, z)) dono[z * COLS + x] = k + 1 }); ponteEm = new Uint8Array(N); mp.objs.forEach(function (o) { if (OBJ[o.t].ponte) { var q = H.ocupa(o); for (var z = q.z; z < q.z + q.d; z++) for (var x = q.x; x < q.x + q.w; x++) if (H.dentro(mp, x, z)) ponteEm[z * COLS + x] = 1 } }) }
    function aplica() {
      var m = ped; ped = null; if (m.casas || m.objs) indices();
      if (m.chao && m.x1 >= 0) pinta(m.x0, m.z0, m.x1, m.z1); if ((m.alt || m.chao) && m.x1 >= 0) terreno(m.x0, m.z0, m.x1, m.z1); if (m.macico || m.alt || m.chao) macico(); if (m.casas || m.alt) { casas() } if (m.objs || m.alt || m.casas) objetos(); else if (m.gente) gente();
      if (m.casas || m.macico || m.alt || m.chao) { ultQ = null } if (m.luz) { if (m.agora) ilumina(); else luzEm = performance.now() + 90 }
    }
    function luzes(t) { if (luzEm && t > luzEm) { luzEm = 0; ilumina() } }
    function usa(m, centro) {
      mp = V.mapa = m; COLS = m.cols; ROWS = m.rows; N = COLS * ROWS; U.uMapa.value.set(COLS, ROWS); chao = new Uint32Array(COLS * 16 * ROWS * 16); tipo = new Uint8Array(chao.length); if (chaoT) chaoT.dispose(); chaoT = dados(new Uint8Array(chao.buffer), COLS * 16, ROWS * 16); U.uChao.value = chaoT; luzB = new Uint8Array(0); if (luzT) luzT.dispose();
      Object.keys(blocos).forEach(function (k) { blocos[k].forEach(function (o) { gChao.remove(o); o.geometry.dispose() }) }); blocos = {}; V.sel = null; V.aberta = null; V.foco = null; realce(null); fantasma(null); ultQ = ultAz = null;
      if (centro !== false) { C.tx = 0; C.tz = 0; C.ty = 0; C.az = Math.PI / 4 } indices(); pinta(0, 0, COLS - 1, ROWS - 1); terreno(0, 0, COLS - 1, ROWS - 1); macico(); casas(); objetos(); ilumina(); mostra();
    }

    /* ------------------------------------------------ o que está embaixo do dedo */
    var raio = new T3.Raycaster(), ndc = new T3.Vector2(); raio.params.Line = { threshold: 0 };
    function pega(cx, cy) {   /* coordenadas dentro do palco */
      var w = U.uRes.value, sx = cx / C.PX, sy = cy / C.PX; ndc.set(sx / w.x * 2 - 1, 1 - sy / w.y * 2); raio.setFromCamera(ndc, cam); var r = { t: null, o: null, g: null, c: null }, ts = raio.intersectObjects(gChao.children.concat(gMacico.filter(function (o) { return o && o.visible })), false), h = ts[0];
      if (h) { var n = h.face.normal, p = h.point.clone().addScaledVector(n, -.02), x = Math.floor(p.x + COLS / 2), z = Math.floor(p.z + ROWS / 2); if (H.dentro(mp, x, z)) { r.t = [x, z]; r.fx = p.x + COLS / 2; r.fz = p.z + ROWS / 2; r.prof = projeta(h.point.x, h.point.y, h.point.z)[2] } }
      var cs = raio.intersectObjects(gCasas.children.map(function (g) { return semTelhado(g.userData.c) ? g.userData.q[ultQ] : g.userData.fora }).filter(Boolean), false)[0]; if (cs) { var pc = projeta(cs.point.x, cs.point.y, cs.point.z)[2]; if (r.prof == null || pc < r.prof) { r.c = cs.object.parent.userData.c; r.profC = pc; var cn = cs.face.normal; if (Math.abs(cn.y) < .3) { var lx = cs.point.x + COLS / 2, lz = cs.point.z + ROWS / 2, ld = Math.abs(cn.z) > Math.abs(cn.x) ? (cn.z < 0 ? 0 : 2) : (cn.x > 0 ? 1 : 3); if (semTelhado(r.c)) { var dN = Math.abs(lz - r.c.z), dS = Math.abs(lz - r.c.z - r.c.d), dO = Math.abs(lx - r.c.x), dL = Math.abs(lx - r.c.x - r.c.w), mn = Math.min(dN, dS, dO, dL); ld = mn === dN ? 0 : mn === dL ? 1 : mn === dS ? 2 : 3 } r.pc = [ld, Math.max(0, Math.min((ld % 2 ? r.c.d : r.c.w) - 1, Math.floor(ld % 2 ? lz - r.c.z : lx - r.c.x)))] } } } var ps = raio.intersectObjects(gPar.filter(function (o) { return o && o.visible }), false)[0]; if (ps) { var pp = projeta(ps.point.x, ps.point.y, ps.point.z)[2]; if ((r.prof == null || pp < r.prof + .0006) && (r.profC == null || pp < r.profC)) { var px0 = ps.point.x + COLS / 2, pz0 = ps.point.z + ROWS / 2, fx0 = Math.abs(px0 - Math.round(px0)), fz0 = Math.abs(pz0 - Math.round(pz0)), ve = fx0 < fz0 ? 1 : 0; r.p = ve ? [1, Math.round(px0), Math.floor(pz0)] : [0, Math.floor(px0), Math.round(pz0)]; if (!(ve ? mp.mv[r.p[2] * (COLS + 1) + r.p[1]] : mp.mh[r.p[2] * COLS + r.p[1]])) r.p = null } }
      if (!r.c && r.t) { var dn = dono[r.t[1] * COLS + r.t[0]]; if (dn) r.c = mp.casas[dn - 1] }
      /* figuras: testa o ponto da imagem */
      function testa(nome, x, y, z, o, prof) { var q = FQ[nome]; if (!q) return null; var a = projeta(x, y, z), px = Math.round(a[0] / C.PX), py = Math.round(a[1] / C.PX), mx = o.px == null ? Math.round(q[2] / 2) : Math.round(o.vira ? q[2] - o.px : o.px), u = Math.floor(sx - (px - mx)), v = Math.floor(sy - (py + q[4] - q[3])); if (u < 0 || v < 0 || u >= q[2] || v >= q[3]) return null; if (o.vira) u = q[2] - 1 - u; if ((sprPx[(q[1] + v) * sprW + q[0] + u] >>> 24) < 128) return null; return a[2] }
      var melhor = 9; (mp.gente || []).forEach(function (g) { if (escondido(g)) return; var mi = arte.mini[g.t], d = testa('mini_' + g.t + '_F', WX(g.x + .5), chaoY(g.x, g.z), WZ(g.z + .5), { px: mi.px }); if (d != null && d < melhor) { melhor = d; r.g = g; r.o = null } });
      mp.objs.forEach(function (o) { var k = OBJ[o.t]; if (escondido(o)) return; var p = lugar(o), d = null; if (k.s) { d = testa(k.s, p[0], p[1], p[2], { vira: o.f }); if (d != null && k.ar && !V.vista.copas) { var a = projeta(p[0], p[1], p[2]); if (cy < a[1] - 26 * C.PX) d = null } } else if (k.g && r.t) { var q = H.ocupa(o), yb = projeta(p[0], p[1] + k.h * .5, p[2]); if (r.t[0] >= q.x && r.t[1] >= q.z && r.t[0] < q.x + q.w && r.t[1] < q.z + q.d) d = projeta(p[0], p[1], p[2])[2]; else if (Math.abs(cx - yb[0]) < q.w * PPU * C.PX * .5 && Math.abs(cy - yb[1]) < Math.max(.3, k.h * .5) * PPU * C.PX * CE) d = yb[2] + .001 } else if (k.p && r.t) { var q2 = H.ocupa(o); if (r.t[0] >= q2.x && r.t[1] >= q2.z && r.t[0] < q2.x + q2.w && r.t[1] < q2.z + q2.d) d = 5 } if (d != null && d < melhor) { melhor = d; r.o = o; r.g = null } });
      return r
    }
    /* ------------------------------------------------ figurinhas do painel e foto do mapa inteiro */
    var branco = null;
    function icone(o) {   /* {t} objeto do catálogo ou {casa}: devolve um canvas do tamanho certo */
      var M = new Malha(), F = new Figs(), k = o.t ? OBJ[o.t] : { w: o.casa.w, d: o.casa.d, h: 7 }, gu = { l: U.uLuz.value, c: U.uCeu.value.clone(), r: U.uRes.value.clone(), f: U.uFr.value.clone(), p: U.uPV.value.clone(), z: U.uNF.value, a: U.uAcesa.value }, mpG = mp, dn = dono, cc = [COLS, ROWS];
      if (o.casa) { mp = Object.assign({}, H.novo({ cols: 16, rows: 16 })); COLS = ROWS = 16; dono = new Uint16Array(256); ponteEm = ponteEm || new Uint8Array(256); var c = Object.assign({}, o.casa, { x: 8 - (o.casa.w >> 1), z: 8 - (o.casa.d >> 1) }); paredesCasa(M, c, 'fora'); telhado(M, c); mp = mpG; COLS = cc[0]; ROWS = cc[1]; dono = dn } else if (k.g) MOVEIS.objeto(M, F, k, { t: o.t, x: -9, z: -9, r: o.r || 0 }, [0, 0, 0], false);
      var L = (k.w + k.d) * .7071 * PPU, alt = k.g ? Math.max(k.h || 0, k.g === 'cama' ? 1.1 : k.g === 'cadeira' ? 1.3 : k.g === 'ponte' ? 1.1 : k.g === 'banco' ? .6 : .4) : k.h, w = Math.ceil(L + 12), h = Math.ceil(L * SE + alt * PPU * CE + 14), rt = new T3.WebGLRenderTarget(w, h, { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter }), sc = new T3.Scene(), cm = new T3.OrthographicCamera(-w / 2 / PPU, w / 2 / PPU, h / 2 / PPU, -h / 2 / PPU, -100, 200), a = Math.PI / 4;
      if (!branco) branco = dados(new Uint8Array([134, 134, 134, 255]), 1, 1); U.uLuz.value = branco; U.uCeu.value.set(1.05, 1.05, 1.05); U.uRes.value.set(w, h); U.uFr.value.set(Math.sin(a), 0, Math.cos(a)); U.uNF.value = 0; U.uAcesa.value = 0; var yc = alt / 2; cm.position.set(60 * CE * Math.sin(a), yc + 60 * SE, 60 * CE * Math.cos(a)); cm.lookAt(0, yc, 0); cm.updateMatrixWorld(true); U.uPV.value.multiplyMatrices(cm.projectionMatrix, cm.matrixWorldInverse);
      if (M.k) { var g = new T3.Mesh(M.geo(), mMov); g.frustumCulled = false; sc.add(g) } if (F.k) { var f = new T3.Mesh(F.geo(), mFig); f.frustumCulled = false; sc.add(f) } renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cm); var b = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, b); renderer.setRenderTarget(null); rt.dispose(); if (M.k) g.geometry.dispose(); if (F.k) f.geometry.dispose();
      U.uLuz.value = gu.l; U.uCeu.value.copy(gu.c); U.uRes.value.copy(gu.r); U.uFr.value.copy(gu.f); U.uPV.value.copy(gu.p); U.uNF.value = gu.z; U.uAcesa.value = gu.a;
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d'), im = x.createImageData(w, h); for (var y = 0; y < h; y++) im.data.set(b.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(im, 0, 0); return cv
    }
    function foto(larg, alt, px, centro) {   /* sem medidas: o mapa inteiro; devolve um canvas */
      var g = { PX: C.PX, x: C.tx, y: C.ty, z: C.tz, gr: V.vista.grade, f: V.foco, a: C.az }, top = 0; for (var i = 0; i < N; i++) top = Math.max(top, mp.alt[i]); var L = (COLS + ROWS) * .7071 * PPU; telaFixa = [larg || Math.ceil(L + 90), alt || Math.ceil(L * SE + top * LV * PPU * CE + 250)]; C.PX = px || 1; if (!centro) { C.tx = C.tz = 0; C.ty = top * LV / 2 + 2.6 } V.foco = null; realce(null); quadro(performance.now()); var c = document.createElement('canvas'); c.width = cnv.width; c.height = cnv.height; c.getContext('2d').drawImage(cnv, 0, 0); telaFixa = null; C.PX = g.PX; C.tx = g.x; C.ty = g.y; C.tz = g.z; V.foco = g.f; quadro(performance.now()); return c
    }
    Object.assign(V, { usa: usa, marca: marca, quadro: quadro, luzes: luzes, pega: pega, projeta: function (x, z, y) { return projeta(WX(x), y == null ? chaoY(x, z) : y, WZ(z)) }, realce: realce, fantasma: fantasma, mostra: function () { ultQ = null; objetos() }, chaoY: chaoY, tela: tela, ajusta: ajusta, renderer: renderer, sq: SQ, fq: FQ, img: img, gente: gente, objetos: objetos, luzJa: ilumina, cantos: cantos,
      icone: icone, foto: foto, quadrante: quadrante, acompanha: acompanha, rende: rende, pegaveis: pegaveis, luzJogo: luzJogo });
    return V
  }
  function abre(palco) { return Promise.all([imagem(ARTE.sprites.src), imagem(ARTE.solidos.src)]).then(function (i) { return cria(palco, ARTE, { sprites: i[0], solidos: i[1] }) }) }
  function imagens() { return Promise.all([imagem(ARTE.sprites.src), imagem(ARTE.solidos.src)]).then(function (i) { return { sprites: i[0], solidos: i[1] } }) }
  function hospeda(img, hosp, mapa) { var V = cria(null, ARTE, img, hosp); V.usa(mapa, false); return V }
  return { abre: abre, hash: hash, imagens: imagens, hospeda: hospeda }
})();
