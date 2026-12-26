/* Hollow Table · construtor de mapas · leva o mapa para a página do combate (só no teste; quem monta a página é montar_batalha.py)

   O chão vira casas do combate (altura, água, rocha, obstáculos) e as paredes finas viram bordas que fecham o caminho e a visão.
   O cenário é desenhado pelo motor do construtor, dentro da cena do jogo. */
var HTBatalha = (function () {
  'use strict';
  var H = window.HTMapa, OBJ = H.OBJ, TERR = H.TERR, mp = null, CEN = null, img = null;
  function le() { var t = null; try { t = window.parent !== window && window.parent.__mapaTeste } catch (x) { } if (!t) try { t = localStorage.getItem('ht.teste') } catch (x) { } return t ? H.le(t) : null }
  function i(x, z) { return z * mp.cols + x }
  function monta(a) {
    var C = mp.cols, R = mp.rows, ponte = {}, x, z; mp.objs.forEach(function (o) { if (OBJ[o.t].ponte) ponte[o.x + ',' + o.z] = 1 });
    function macio(k, X, Z) { return !mp.duro[k] && !mp.agua[k] && TERR[mp.solo[k]].org && !H.casaEm(mp, X, Z) && !ponte[X + ',' + Z] }
    for (z = 0; z < R; z++) for (x = 0; x < C; x++) {
      var k = i(x, z), t = TERR[mp.solo[k]], h = mp.alt[k] + 1, c = H.casaEm(mp, x, z), e = { nome: c ? 'Dentro de casa' : t.nome }, top = c ? (c.piso && c.piso !== 'assoalho' ? 'stoneTop' : 'wood') : t.top;
      if (c) h = mp.alt[i(c.x, c.z)] + 1; else if (ponte[x + ',' + z]) { top = 'wood'; e.nome = 'Ponte' } else if (mp.agua[k]) { h -= .8; e.walk = false; e.nome = H.AGUA[mp.agua[k]].nome; if (mp.agua[k] === 4) top = 'stoneTop'; else { top = 'water'; e.water = true } } else if (t.solido) { h += 6; e.walk = false } else if (macio(k, x, z)) {
        var q = [h, h, h, h], V = [[[-1, 0], [0, -1], [-1, -1]], [[1, 0], [0, -1], [1, -1]], [[1, 0], [0, 1], [1, 1]], [[-1, 0], [0, 1], [-1, 1]]], sobe = false; for (var j = 0; j < 4; j++) V[j].forEach(function (d) { var X = x + d[0], Z = z + d[1]; if (!H.dentro(mp, X, Z)) return; var n = i(X, Z); if (mp.alt[n] === mp.alt[k] + 1 && macio(n, X, Z)) { q[j] = h + 1; sobe = true } }); if (sobe) e.c = q
      }
      if (t.dif && !c && !ponte[x + ',' + z]) e.dif = 1; a.T_(x, z, a.tile(h, top, a.PEDRA, e))
    }
    mp.objs.forEach(function (o) {
      var k = OBJ[o.t], q = H.ocupa(o); if (k.m || k.p || k.ponte) return; for (var x = q.x; x < q.x + q.w; x++) for (var z = q.z; z < q.z + q.d; z++) {
        if (!H.dentro(mp, x, z)) continue; var t = a.M[x][z]; if (k.sobe) { t.h += 2; delete t.c; t.top = 'crateTop'; t.nome = k.nome; continue } if (k.b) { t.walk = false; t.nome = k.nome; if (k.ar) t.tree = 1; else if (k.barril) t.barrel = 1; else if (!t.water) { t.h += Math.round(k.h / .5 * 2) / 2; delete t.c } } else if (k.dif) { t.dif = 1; t.nome = k.nome } }
    });
    /* quem começa numa casa ocupada não fica preso: a casa dele abre */
    mp.gente.forEach(function (g) { var t = a.M[g.x] && a.M[g.x][g.z]; if (t && !t.walk && !t.water && !t.tree && !t.barrel && !TERR[mp.solo[i(g.x, g.z)]].solido) { t.walk = true; t.h = mp.alt[i(g.x, g.z)] + 1 } })
  }
  /* ------------------------------------------------ paredes finas: caminho e visão */
  function fecha(x, z, nx, nz) { if (!H.dentro(mp, x, z) || !H.dentro(mp, nx, nz)) return false; return H.entre(mp, x, z, nx, nz) >= 2 }
  function muro(x, z, nx, nz) {
    if (!mp) return false; if (x === nx || z === nz) { var sx = Math.sign(nx - x), sz = Math.sign(nz - z); while (x !== nx || z !== nz) { if (fecha(x, z, x + sx, z + sz)) return true; x += sx; z += sz } return false }
    if (Math.abs(nx - x) > 1 || Math.abs(nz - z) > 1) return false; return fecha(x, z, nx, z) || fecha(nx, z, nx, nz) || fecha(x, z, x, nz) || fecha(x, nz, nx, nz)
  }
  /* y: altura do raio (no mundo do jogo) ao cruzar a borda */
  function tapa(x, z, nx, nz, y) {
    if (!mp || !H.dentro(mp, x, z) || !H.dentro(mp, nx, nz)) return false; var c1 = H.casaEm(mp, x, z), c2 = H.casaEm(mp, nx, nz), b = (Math.max(mp.alt[i(x, z)], mp.alt[i(nx, nz)]) + 1) * .5, v = nz !== z ? mp.mh[Math.max(z, nz) * mp.cols + x] : mp.mv[z * (mp.cols + 1) + Math.max(x, nx)], r = y - b;
    function abre(ab, h) { if (r > h) return true; if (ab === 'porta' || ab === 1 || ab === 2) return r < 2.45; if (ab === 'janela' || ab === 4) return r > 1.3 && r < 2.6; if (ab === 3) return r < 2.5; return false }
    if (c1 !== c2) { var L = [[c1, x, z, nx, nz], [c2, nx, nz, x, z]]; for (var k = 0; k < 2; k++) { var c = L[k][0]; if (!c) continue; var l = L[k][4] < L[k][2] ? 0 : L[k][3] > L[k][1] ? 1 : L[k][4] > L[k][2] ? 2 : 3; if (!abre(H.abertura(c, l, l % 2 ? L[k][2] - c.z : L[k][1] - c.x), 3 * (c.a || 1))) return true } }
    if (v) { var p = H.PAREDE[v & 15]; if (p && p.id !== 'cerca' && !abre(v >> 4, p.h)) return true } return false
  }
  /* ------------------------------------------------ elenco e luzes */
  function elenco() { var n = {}, tot = {}; mp.gente.forEach(function (g) { tot[g.t] = (tot[g.t] || 0) + 1 }); return mp.gente.map(function (g) { n[g.t] = (n[g.t] || 0) + 1; return { id: g.t, n: H.GENTE[g.t].nome + (tot[g.t] > 1 ? ' ' + n[g.t] : ''), x: g.x, z: g.z, f: g.f || [1, 0] } }) }
  function inicio(a) { mp.objs.forEach(function (o) { var k = OBJ[o.t]; if (!k.l) return; var q = H.ocupa(o), x = q.x + (q.w >> 1), z = q.z + (q.d >> 1); a.luzFixa(x, z, k.l[0] >= 5 ? 'fogueira' : k.l[0] >= 4 ? 'tocha' : 'vela') }); if (mp.luz === 'noite' || mp.luz === 'escuro') { var u = mp.gente.filter(function (g) { return H.GENTE[g.t].lado === 'h' })[0]; if (u) a.luz(H.GENTE[u.t].nome, 'tocha') } }
  function prepara(MAPAS) {
    mp = le(); if (!mp) return false; MAPAS.construtor = { id: 'construtor', nome: mp.nome, desc: '', cols: mp.cols, rows: mp.rows, luz: mp.luz === 'noite' || mp.luz === 'escuro' ? 'noite' : 'dia', tempo: 'limpo', monta: monta, def: elenco(), inicio: inicio }; window.__mapa = 'construtor';
    /* os bonecos do jogo ganham a profundidade de um plano em pé, para a cabeça não entrar na parede de trás */
    var s = THREE.ShaderLib.sprite; if (s.vertexShader.indexOf('mvPosition.xy += rotatedPosition;') > 0) s.vertexShader = s.vertexShader.replace('mvPosition.xy += rotatedPosition;', 'mvPosition.xy += rotatedPosition; mvPosition.z += max( 0., rotatedPosition.y ) * .6269;'); return true
  }
  window.__muro = muro; window.__tapa = tapa;
  window.__CEN = {
    liga: function (V) { var m = H.le(H.grava(mp)); m.gente = []; CEN = HTMotor.hospeda(img, { renderer: V.renderer, scene: V.scene, cam: V.cam, C: V.C }, m); Object.defineProperty(V, 'terrain', { get: CEN.pegaveis }); V.props.length = 0; window.__cen = CEN },
    quadro: function (n, U, mostra) { var L = [], D = {}; U.forEach(function (u) { if (u.morto || u.fora || !mostra(u)) return; var p = u.spr.position; L.push([p.x, p.y + .85, p.z]); var c = H.casaEm(mp, Math.round(u.px), Math.round(u.pz)); if (c) D[c.id] = 1 }); CEN.acompanha(n, L, D); CEN.rende() },
    luz: function (d, c, r, l) { if (CEN) CEN.luzJogo(d, c, r, l !== 'dia') }
  };
  return { prepara: prepara, imagens: function () { return HTMotor.imagens().then(function (q) { img = q }) }, mapa: function () { return mp } }
})();
