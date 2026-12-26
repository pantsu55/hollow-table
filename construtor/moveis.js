/* Hollow Table · construtor de mapas · móveis e peças em 3D, montados com caixas e as texturas de arte.js
   Cada peça é desenhada com a frente para +z (sul) e gira de 90 em 90 graus (r). Medidas em casas (1 = 1,5 m de chão);
   na altura, uma pessoa tem 2,15 (a régua do LEIA.md). */
var HTMoveis = (function () {
  'use strict';
  function cria(K) {
    var SQ = K.SQ, H = window.HTMapa;
    /* T: lugar da peça {x,y,z (mundo, meio da peça), w, d, r} */
    function lugar(p, w, d, r) {
      var R = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]][r & 3];
      return { w: w, d: d, v: function (x, y, z) { var a = x - w / 2, b = z - d / 2; return [p[0] + a * R[0] + b * R[1], p[1] + y, p[2] + a * R[2] + b * R[3]] }, n: function (x, y, z) { return [x * R[0] + z * R[1], y, x * R[2] + z * R[3]] } }
    }
    function cx(M, T, x0, y0, z0, x1, y1, z1, tx, o) {
      o = o || {}; var t = typeof tx === 'string' ? { t: tx, l: tx } : tx, f = t.f || t.l, k = o.luz || 1;
      function face(a, b, c, d, w, h, nome, n, u, v, fit) { if (!nome) return; var r = SQ[nome], U0, U1, V0, V1; if (fit) { U0 = 0; U1 = r[2] - .01; V0 = 0; V1 = r[3] - .01 } else { U0 = u * 16; U1 = U0 + w * 16; V0 = v * 16; V1 = V0 + h * 16 } M.q(a, b, c, d, [U0, V1], [U1, V1], [U1, V0], [U0, V0], r, n, k) }
      var v = T.v, w = x1 - x0, h = y1 - y0, d = z1 - z0; if (!o.semTopo) face(v(x0, y1, z1), v(x1, y1, z1), v(x1, y1, z0), v(x0, y1, z0), w, d, t.t, T.n(0, 1, 0), x0, z0, o.fitT);
      face(v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1), w, h, f, T.n(0, 0, 1), x0, 8 - y1, o.fit); face(v(x1, y0, z0), v(x0, y0, z0), v(x0, y1, z0), v(x1, y1, z0), w, h, t.b || t.l, T.n(0, 0, -1), x0, 8 - y1, o.fitL);
      face(v(x1, y0, z1), v(x1, y0, z0), v(x1, y1, z0), v(x1, y1, z1), d, h, t.l, T.n(1, 0, 0), z0, 8 - y1, o.fitL); face(v(x0, y0, z0), v(x0, y0, z1), v(x0, y1, z1), v(x0, y1, z0), d, h, t.l, T.n(-1, 0, 0), z0, 8 - y1, o.fitL);
    }
    function plano(M, T, a, b, c, d, tx, w, h, luz, dupla, fit) { var r = SQ[tx], A = T.v.apply(0, a), B = T.v.apply(0, b), C = T.v.apply(0, c), D = T.v.apply(0, d), u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / m, n[1] / m, n[2] / m]; var U = fit ? r[2] - .01 : w * 16, V = fit ? r[3] - .01 : h * 16;
      M.q(A, B, C, D, [0, V], [U, V], [U, 0], [0, 0], r, n, luz); if (dupla) M.q(B, A, D, C, [U, V], [0, V], [0, 0], [U, 0], r, [-n[0], -n[1], -n[2]], luz) }
    var MOV = 'movel', ESC = 'escura';
    var P = {
      mesa: function (M, F, T, o, k) { var w = T.w; cx(M, T, .06, .76, .1, w - .06, .9, .9, { t: MOV, l: MOV }); cx(M, T, .14, .62, .18, w - .14, .76, .82, { t: ESC, l: ESC });[[.12, .16], [w - .26, .16], [.12, .7], [w - .26, .7]].forEach(function (q) { cx(M, T, q[0], 0, q[1], q[0] + .14, .64, q[1] + .14, ESC + '_v') }) },
      cadeira: function (M, F, T) { [[.26, .28], [.62, .28], [.26, .62], [.62, .62]].forEach(function (q) { cx(M, T, q[0], 0, q[1], q[0] + .11, .5, q[1] + .11, 'escura_v') }); cx(M, T, .23, .48, .25, .77, .6, .77, { t: MOV, l: ESC }); cx(M, T, .23, .6, .25, .77, 1.22, .36, { t: ESC, l: 'movel_v' }); cx(M, T, .2, 1.08, .23, .8, 1.26, .38, ESC) },
      banco: function (M, F, T) { var w = T.w;[.16, w - .3].forEach(function (x) { cx(M, T, x, 0, .34, x + .14, .46, .66, 'escura_v') }); cx(M, T, .05, .44, .28, w - .05, .57, .72, { t: MOV, l: ESC }) },
      balcao: function (M, F, T) { cx(M, T, 0, 0, .16, 1, 1, .84, { t: ESC, l: 'escura_v' }); cx(M, T, 0, 1, .06, 1, 1.12, .94, { t: MOV, l: MOV }) },
      cama: function (M, F, T, o, k) {
        var w = T.w, d = T.d, a = .12; cx(M, T, a, .12, .1, w - a, .46, d - .08, { t: ESC, l: ESC }); cx(M, T, a + .04, .46, .14, w - a - .04, .62, d - .14, 'lencol'); cx(M, T, a - .02, .4, .78, w - a + .02, .69, d - .12, { t: k.v, l: k.v }, { luz: 1 });
        for (var i = 0; i < w; i++) cx(M, T, i + a + .1, .62, .2, i + 1 - a - .1, .78, .58, 'lencol', { luz: 1.06 }); cx(M, T, a - .04, 0, .02, w - a + .04, 1.12, .14, { t: MOV, l: 'movel_v' }); cx(M, T, a - .04, 0, d - .1, w - a + .04, .66, d, { t: MOV, l: 'movel_v' })
      },
      estante: function (M, F, T) { cx(M, T, .02, 0, .04, .98, 2.5, .5, { t: ESC, l: 'escura_v', f: 'estante' }, { fit: 1 }) },
      armario: function (M, F, T) { cx(M, T, .04, 0, .05, .96, 2.25, .62, { t: MOV, l: 'movel_v' }); cx(M, T, 0, 2.2, .02, 1, 2.36, .68, ESC); cx(M, T, .485, .12, .6, .515, 2.12, .635, 'breu'); cx(M, T, .4, 1.05, .6, .45, 1.2, .66, 'ouro'); cx(M, T, .55, 1.05, .6, .6, 1.2, .66, 'ouro') },
      bau: function (M, F, T) { cx(M, T, .12, 0, .24, .88, .46, .78, { t: MOV, l: 'bau' }, { fit: 1, fitL: 1 }); cx(M, T, .1, .46, .22, .9, .62, .8, { t: MOV, l: ESC }); cx(M, T, .14, .62, .3, .86, .72, .72, { t: MOV, l: ESC });[.2, .7].forEach(function (x) { cx(M, T, x, .46, .21, x + .1, .73, .81, 'ferro') }) },
      lareira: function (M, F, T) {
        cx(M, T, .08, 0, 0, 1.92, 1.45, .5, { t: 'topo_pedra', l: 'pedra' }); cx(M, T, 0, 1.45, 0, 2, 1.62, .62, { t: MOV, l: ESC }); cx(M, T, .34, 1.62, 0, 1.66, 3, .4, { t: 'topo_pedra', l: 'pedra' }); cx(M, T, .2, 0, .5, 1.8, .12, .78, { t: 'pedra_lisa', l: 'pedra' }); cx(M, T, .5, .1, .47, 1.5, 1.12, .515, 'breu');
        [.72, 1, 1.28].forEach(function (x, i) { var p = T.v(x, .12, .56); F.f('chama', p[0], p[1], p[2], { tipo: 3, fase: i * .37, frente: .05 }) })
      },
      trono: function (M, F, T) { cx(M, T, .08, 0, .2, .92, .2, .96, 'pedra_lisa'); cx(M, T, .16, .2, .28, .84, .66, .84, { t: 'pano_v', l: 'ouro' }); cx(M, T, .1, .2, .16, .9, 2.1, .32, { t: 'ouro', l: 'ouro', f: 'pano_v' }); cx(M, T, .06, 2.1, .14, .94, 2.26, .34, 'ouro');[.06, .8].forEach(function (x) { cx(M, T, x, .2, .28, x + .14, .98, .84, 'ouro') }) },
      altar: function (M, F, T) { cx(M, T, .1, 0, .16, 1.9, .16, .9, 'pedra_lisa'); cx(M, T, .2, .16, .24, 1.8, .88, .82, { t: 'pedra_lisa', l: 'pedra' }); cx(M, T, .08, .88, .12, 1.92, 1.06, .94, 'pedra_lisa'); cx(M, T, .7, 1.05, .11, 1.3, 1.08, .955, 'pano_v'); cx(M, T, .7, .5, .93, 1.3, 1.07, .955, 'pano_v') },
      sarcofago: function (M, F, T) { cx(M, T, .1, 0, .08, .9, .14, 1.92, 'topo_escuro'); cx(M, T, .14, .14, .12, .86, .66, 1.88, { t: 'breu', l: 'pedra' }); cx(M, T, .08, .66, .06, .92, .84, 1.94, 'pedra_lisa'); cx(M, T, .24, .84, .2, .76, .92, 1.76, 'pedra_lisa', { luz: 1.08 }) },
      caixote: function (M, F, T) { cx(M, T, .06, 0, .06, .94, .92, .94, 'caixote', { fit: 1, fitT: 1, fitL: 1 }) },
      caixote2: function (M, F, T) { cx(M, T, .06, 0, .06, .94, .92, .94, 'caixote', { fit: 1, fitT: 1, fitL: 1 }); cx(M, T, .16, .92, .1, .84, 1.6, .78, 'caixote', { fit: 1, fitT: 1, fitL: 1, luz: 1.04 }) },
      barraca: function (M, F, T, o, k) {
        [[.06, .1], [2.84, .1], [.06, 1.72], [2.84, 1.72]].forEach(function (q, i) { cx(M, T, q[0], 0, q[1], q[0] + .1, i < 2 ? 2.75 : 2.3, q[1] + .1, 'escura_v') }); cx(M, T, .16, 0, 1.12, 2.84, .86, 1.62, { t: MOV, l: 'movel_v' }); cx(M, T, .08, .86, 1.04, 2.92, .97, 1.72, { t: MOV, l: ESC });
        plano(M, T, [-.12, 2.28, 2.02], [3.12, 2.28, 2.02], [3.12, 2.84, -.06], [-.12, 2.84, -.06], k.v, 3.24, 2.1, 1); plano(M, T, [-.12, 1.98, 2.02], [3.12, 1.98, 2.02], [3.12, 2.28, 2.02], [-.12, 2.28, 2.02], k.v, 3.24, .3, .92, true);
        [[-.12, 0], [3.12, 1]].forEach(function (q) { var a = [q[0], 2.28, 2.02], b = [q[0], 2.84, -.06], c = [q[0], 2.6, -.06], d = [q[0], 1.98, 2.02]; if (q[1]) plano(M, T, d, c, b, a, 'pano_c', 2.1, .3, .8, true); else plano(M, T, c, d, a, b, 'pano_c', 2.1, .3, .8, true) });
        ['cesto_macas', 'queijo', 'cesto_pao', 'jarro', 'repolho'].forEach(function (s, i) { var p = T.v(.44 + i * .53, .97, 1.36); F.f(s, p[0], p[1], p[2], { frente: .1 }) })
      },
      carroca: function (M, F, T) {
        cx(M, T, .12, .56, .16, 1.56, .68, .84, { t: MOV, l: ESC }); cx(M, T, .12, .68, .1, 1.56, 1.04, .17, { t: ESC, l: MOV }); cx(M, T, .12, .68, .83, 1.56, 1.04, .9, { t: ESC, l: MOV }); cx(M, T, .08, .68, .1, .16, 1.04, .9, { t: ESC, l: MOV });[.22, .7].forEach(function (z) { cx(M, T, 1.5, .56, z, 2.05, .64, z + .08, ESC) });
        [[.035, 0], [.965, 1]].forEach(function (q) { plano(M, T, [.36, 0, q[0]], [1.3, 0, q[0]], [1.3, .98, q[0]], [.36, .98, q[0]], 'roda_t', 1, 1, 1, true, true) }); cx(M, T, .78, .42, .04, .88, .52, .96, ESC); var p = T.v(.6, .68, .5), p2 = T.v(1.12, .68, .5); F.f('saco', p[0], p[1], p[2], { frente: .1 }); F.f('cx_verdura', p2[0], p2[1], p2[2], { frente: .1 })
      },
      tenda: function (M, F, T) {
        var y = 2.55; plano(M, T, [.02, 0, 2.86], [.02, 0, .14], [1.5, y, .14], [1.5, y, 2.86], 'pano_c', 2.7, 2.9, 1); T2(1);
        function T2() { plano(M, T, [2.98, 0, .14], [2.98, 0, 2.86], [1.5, y, 2.86], [1.5, y, .14], 'pano_c', 2.7, 2.9, 1) }
        [[2.78, 1], [.22, 0]].forEach(function (q) { var z = q[0]; if (q[1]) { plano(M, T, [.1, 0, z], [2.9, 0, z], [1.5, y - .05, z], [1.5, y - .05, z], 'pano_c', 2.8, 2.5, .86); plano(M, T, [1.02, 0, z + .015], [1.98, 0, z + .015], [1.5, 1.9, z + .015], [1.5, 1.9, z + .015], 'breu', 1, 1.9, 1) } else plano(M, T, [2.9, 0, z], [.1, 0, z], [1.5, y - .05, z], [1.5, y - .05, z], 'pano_c', 2.8, 2.5, .8) });
        cx(M, T, 1.45, 0, 2.86, 1.55, 2.8, 2.95, 'escura_v'); cx(M, T, 1.45, 0, .05, 1.55, 2.8, .14, 'escura_v'); cx(M, T, 1.44, y - .02, .1, 1.56, y + .06, 2.9, 'pano_v')
      },
      tablado: function (M, F, T) { cx(M, T, 0, 0, 0, T.w, .5, T.d, { t: 'assoalho', l: 'escura_v' }) },
      escada: function (M, F, T) {
        cx(M, T, 0, 0, 0, .12, .34, 2, 'pedra_lisa'); cx(M, T, .88, 0, 0, 1, .34, 2, 'pedra_lisa'); cx(M, T, .12, 0, 0, .88, .34, .12, 'pedra_lisa');
        for (var i = 0; i < 6; i++) { var z = 1.98 - i * .31, k = 1 - i * .155; plano(M, T, [.12, .02, z], [.88, .02, z], [.88, .02, z - .31], [.12, .02, z - .31], 'pedra_lisa', .76, .31, k); plano(M, T, [.12, .03, z - .25], [.88, .03, z - .25], [.88, .03, z - .31], [.12, .03, z - .31], 'breu', .76, .06, 1) }
      },
      ponte: function (M, F, T, o, k) {   /* uma casa de ponte: passa ao longo de x (r par) ou de z; a grade aparece só na beira */
        var pe = k.v === 'pedra', x = o.x, z = o.z, ao = o.r % 2; cx(M, T, 0, -.16, 0, 1, .02, 1, pe ? { t: 'laje', l: 'pedra' } : { t: ao ? 'movel' : 'movel_v', l: ESC });
        [[0, -1], [0, 1]].forEach(function (s) { var nx = ao ? x - s[1] : x, nz = ao ? z : z + s[1]; if (K.ponte(nx, nz)) return; var a = s[1] < 0 ? .02 : .88, b = a + .1; if (pe) cx(M, T, 0, .02, a - .04, 1, .62, b + .06, { t: 'topo_pedra', l: 'pedra' }); else { cx(M, T, 0, .02, a, .1, 1, b, 'escura_v'); cx(M, T, .5, .02, a, .6, 1, b, 'escura_v'); cx(M, T, 0, .84, a + .01, 1, .93, b - .01, ESC); cx(M, T, 0, .46, a + .01, 1, .54, b - .01, ESC) } });
        if (pe && ((ao ? z : x) & 1)) cx(M, T, .3, -.7, .06, .7, -.16, .94, 'pedra')
      }
    };
    /* peças de borda (paredes que não são placa) */
    function deF(F) { return { w: 1, d: 0, v: function (x, y, z) { return F.p(x, y, z) }, n: function (x, y, z) { return z ? (z > 0 ? F.n : F.m) : x ? (x > 0 ? F.d : F.e) : [0, y, 0] } } }
    P.cerca = function (M, F, i) {
      var T = deF(F), a = i.viz(i.ver ? 1 : -1) ? 0 : -.05; if (i.ab) { [0, .93].forEach(function (x) { cx(M, T, x - .03, 0, -.07, x + .1, 1.12, .07, 'escura_v') }); if (i.ab === 1) { [.3, .7].forEach(function (y) { cx(M, T, .1, y, -.03, .92, y + .1, .03, MOV) }); cx(M, T, .16, .22, -.045, .24, .92, .045, 'movel_v'); cx(M, T, .8, .22, -.045, .88, .92, .045, 'movel_v') } return }
      cx(M, T, -.06, 0, -.07, .07, 1, .07, 'escura_v'); if (!i.viz(i.ver ? -1 : 1)) cx(M, T, .93, 0, -.07, 1.06, 1, .07, 'escura_v');[.34, .7].forEach(function (y) { cx(M, T, .05, y, -.035, 1, y + .12, .035, MOV) }); cx(M, T, .46, .22, -.05, .56, .94, .05, 'movel_v')
    };
    P.palicada = function (M, F, i) { var T = deF(F), h = i.baixa ? .36 : 0; if (i.ab) { [0, .86].forEach(function (x) { cx(M, T, x, 0, -.1, x + .14, h || 2.9, .1, 'escura_v') }); if (i.ab === 1 && !h) { cx(M, T, .14, 0, -.05, .86, 2.45, .05, 'movel_v');[.4, 1.9].forEach(function (y) { cx(M, T, .14, y, -.075, .86, y + .16, .075, ESC) }) } return } for (var k = 0; k < 4; k++) { var y = h || 2.55 + ((k * 7 + i.x * 3 + i.z * 5) % 4) * .1, x = k * .25; cx(M, T, x + .01, 0, -.1, x + .24, y, .1, { t: 'topo_mad', l: k & 1 ? 'escura_v' : 'movel_v' }, { luz: k & 1 ? 1 : .82 }); if (!h) cx(M, T, x + .06, y, -.05, x + .19, y + .14, .05, 'topo_mad') } if (!h) cx(M, T, 0, 1.7, -.13, 1, 1.86, .13, ESC) };
    P.ameia = function (M, F, i) { var T = deF(F); cx(M, T, 0, 0, -.16, 1, .36, .16, { t: 'topo_pedra', l: 'pedra' });[0, .5].forEach(function (x) { cx(M, T, x + .08, .36, -.16, x + .42, .95, .16, { t: 'topo_pedra', l: 'pedra' }) }) };
    P.objeto = function (M, F, k, o, p, sel) { P[k.g](M, F, lugar(p, k.w, k.d, o.r || 0), o, k) };
    return P
  }
  return { cria: cria }
})();
