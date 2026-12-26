/* Hollow Table · construtor de mapas · geradores: cada um devolve um mapa pronto, com tudo editável
   Todos partem de uma semente: a mesma semente dá sempre o mesmo mapa. */
var HTGera = (function () {
  'use strict';
  var H = typeof HTMapa !== 'undefined' ? HTMapa : require('./mapa.js'), TC = H.T, TERR = H.TERR, OBJ = H.OBJ;

  function sorteio(s) { s = s >>> 0 || 1; return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

  /* ferramenta de obra: guarda o mapa, o sorteio e o que já está ocupado */
  function Obra(o) {
    var m = H.novo(o), r = sorteio(o.semente), C = m.cols, R = m.rows, N = C * R, G = { m: m, r: r, C: C, R: R, via: new Uint8Array(N), oc: new Uint8Array(N) };   /* oc: 1 casa, 2 quintal ou objeto, 3 reservado */
    G.i = function (x, z) { return z * C + x }; G.d = function (x, z) { return x >= 0 && z >= 0 && x < C && z < R };
    G.n = function (a, b) { return a + Math.floor(r() * (b - a + 1)) }; G.um = function (l) { return l[Math.floor(r() * l.length)] }; G.ch = function (p) { return r() < p };
    G.peso = function (l) { var t = 0, i; for (i = 0; i < l.length; i += 2) t += l[i + 1]; t *= r(); for (i = 0; i < l.length; i += 2) if ((t -= l[i + 1]) <= 0) return l[i]; return l[0] };
    G.mex = function (l) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t } return l };
    /* ruído suave por casa, de 0 a 1 */
    var g = [], gn = 24; for (var k = 0; k < gn * gn; k++) g.push(r());
    G.ru = function (x, z, e) { x = x / e + 3; z = z / e + 5; var a = Math.floor(x), b = Math.floor(z), u = x - a, v = z - b, q = function (i, j) { return g[((j % gn + gn) % gn) * gn + (i % gn + gn) % gn] }; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v };
    G.id = function () { return 'k' + (m.seq++) };
    G.poe = function (t, x, z, k) { var q = OBJ[t]; if (!q) return null; k = k || {}; var ob = Object.assign({ id: G.id(), t: t, x: x, z: z, r: 0 }, k), a = H.ocupa(ob); for (var i = a.x; i < a.x + a.w; i++) for (var j = a.z; j < a.z + a.d; j++) { if (!G.d(i, j)) return null; if (q.b && !k.forca && (G.via[G.i(i, j)] && !k.naVia)) return null } if (q.b && !k.forca && !H.livre(m, a.x, a.z, a.w, a.d)) return null; delete ob.forca; delete ob.naVia; m.objs.push(ob); if (q.b) for (i = a.x; i < a.x + a.w; i++) for (j = a.z; j < a.z + a.d; j++) if (!G.oc[G.i(i, j)]) G.oc[G.i(i, j)] = 2; return ob };
    G.mi = function (t, x, z, k) { return G.poe(t, x, z, Object.assign({ dx: Math.round((r() - .5) * 60) / 100, dz: Math.round((r() - .5) * 60) / 100, f: r() < .5 ? 1 : 0 }, k || {})) };   /* miudeza fora do centro */
    G.livre = function (x, z) { if (!G.d(x, z)) return false; var i = G.i(x, z); return !G.oc[i] && !G.via[i] && !m.agua[i] && !TERR[m.solo[i]].solido };
    G.ret = function (x, z, w, d, f) { for (var j = z; j < z + d; j++) for (var i = x; i < x + w; i++) if (G.d(i, j)) f(i, j, G.i(i, j)) };
    G.todos = function (f) { G.ret(0, 0, C, R, f) };
    /* linha curva passando pelos pontos, com um pouco de tremor: chama f(x,z,i) nas casas da faixa */
    G.faixa = function (P, larg, trem, f) {
      var L = [], i, j; for (i = 0; i < P.length - 1; i++) { var a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) * 4); for (j = 0; j <= n; j++) { var t = j / n, t2 = t * t, t3 = t2 * t; L.push([0, 1].map(function (k) { return .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3) })) } }
      var feito = {}, s = r() * 90; L.forEach(function (p, k) { var ox = trem ? (G.ru(k * .06 + s, 1, 1) - .5) * trem : 0, oz = trem ? (G.ru(1, k * .06 + s, 1) - .5) * trem : 0, x = p[0] + ox, z = p[1] + oz, w = larg / 2; for (var zz = Math.floor(z - w); zz <= Math.ceil(z + w); zz++) for (var xx = Math.floor(x - w); xx <= Math.ceil(x + w); xx++) { if (!G.d(xx, zz) || feito[xx + ',' + zz]) continue; if (Math.max(Math.abs(xx + .5 - x), Math.abs(zz + .5 - z)) <= w + .02) { feito[xx + ',' + zz] = 1; f(xx, zz, G.i(xx, zz)) } } }); return L };
    G.via_ = function (P, larg, solo, trem) { return G.faixa(P, larg, trem == null ? 1.6 : trem, function (x, z, i) { if (G.oc[i] === 1) return; G.via[i] = 1; if (!m.agua[i]) m.solo[i] = TC[solo] }) };
    G.rio = function (P, larg, tipo, trem) { return G.faixa(P, larg, trem == null ? 3 : trem, function (x, z, i) { m.agua[i] = tipo || 1; G.oc[i] = 3 }) };
    /* ponte onde a via passa pela água */
    G.pontes = function (t) { G.todos(function (x, z, i) { if (!G.via[i] || !m.agua[i]) return; var ao = 0, k; for (k = 1; k < 7; k++) { if (G.d(x + k, z) && !m.agua[G.i(x + k, z)] && G.via[G.i(x + k, z)]) { ao++; break } } for (k = 1; k < 7; k++) { if (G.d(x - k, z) && !m.agua[G.i(x - k, z)] && G.via[G.i(x - k, z)]) { ao++; break } } m.objs.push({ id: G.id(), t: t || 'ponte', x: x, z: z, r: ao === 2 ? 0 : 1 }) }) };
    G.parede = function (x, z, lado, v) { if (lado === 0) m.mh[z * C + x] = v; else if (lado === 2) m.mh[(z + 1) * C + x] = v; else if (lado === 3) m.mv[z * (C + 1) + x] = v; else m.mv[z * (C + 1) + x + 1] = v };
    G.cerca = function (x, z, w, d, v, portao) { var L = []; for (var i = 0; i < w; i++) { L.push([x + i, z, 0]); L.push([x + i, z + d - 1, 2]) } for (i = 0; i < d; i++) { L.push([x, z + i, 3]); L.push([x + w - 1, z + i, 1]) } L.forEach(function (q) { var n = [[0, -1], [1, 0], [0, 1], [-1, 0]][q[2]], nx = q[0] + n[0], nz = q[1] + n[1]; if (G.d(nx, nz) && G.oc[G.i(nx, nz)] === 1) return; G.parede(q[0], q[1], q[2], v) }); if (portao) G.parede(portao[0], portao[1], portao[2], v | (portao[3] == null ? 1 : portao[3]) << 4) };
    G.gente = function (t, x, z, f) { if (G.d(x, z) && !m.gente.some(function (g) { return g.x === x && g.z === z })) m.gente.push({ id: G.id(), t: t, x: x, z: z, f: f || [1, 0] }) };
    /* grupo de miniaturas em volta de um ponto, em casas livres */
    G.grupo = function (L, x, z, f, r0) { var P = []; G.ret(x - 4, z - 4, 9, 9, function (i, j, k) { if (!m.agua[k] && !TERR[m.solo[k]].solido && !m.objs.some(function (o) { if (!OBJ[o.t].b) return false; var q = H.ocupa(o); return i >= q.x && j >= q.z && i < q.x + q.w && j < q.z + q.d }) && !H.casaEm(m, i, j) === !H.casaEm(m, x, z)) P.push([i, j, Math.hypot(i - x, j - z) + r() * .8]) }); P.sort(function (a, b) { return a[2] - b[2] }); L.forEach(function (t, k) { if (P[k]) G.gente(t, P[k][0], P[k][1], f) }) };
    return G
  }
  var HEROIS = ['zarek', 'vesh', 'ilyra', 'senna', 'pip'];

  /* ------------------------------------------------------------- casas */
  var ESTILO = {
    vila: [['enxaimel', 'telha'], 5, ['enxaimel', 'palha'], 4, ['madeira', 'palha'], 4, ['madeira', 'madeirite'], 3, ['pedra', 'ardosia'], 2, ['mista', 'telha'], 3, ['enxaimel', 'madeirite'], 2],
    cidade: [['enxaimel', 'telha'], 6, ['mista', 'telha'], 5, ['mista', 'ardosia'], 5, ['pedra', 'ardosia'], 3, ['enxaimel', 'ardosia'], 3, ['enxaimel', 'telha_verde'], 2, ['pedra', 'telha'], 2]
  };
  var PORTAS = ['porta', 'porta_escura', 'porta_nobre', 'porta_verde', 'porta_clara', 'porta_vermelha'], JAN = ['jan_marrom', 'jan_verde', 'jan_cinza', 'jan_vermelha', 'jan_flor', 'jan_arco'];
  function casa(G, x, z, w, d, lado, pos, o) {
    o = o || {}; var e = o.est || G.peso(ESTILO[o.lugar || 'vila']), c = { id: G.id(), x: x, z: z, w: w, d: d, a: o.a || 1, p: e[0], t: e[1], ab: {} }; if (o.f) c.f = o.f; if (o.piso) c.piso = o.piso; if (o.cume) c.cume = o.cume; c.ab[lado + ':' + pos] = 'porta'; if (G.ch(.7)) c.porta = G.um(PORTAS); if (G.ch(.7) && e[0] !== 'pedra') c.jan = G.um(JAN); if (o.ch || (o.ch == null && w * d >= 20 && G.ch(.7))) c.ch = 1; if (o.f === 'torre') { delete c.ch; delete c.porta } G.m.casas.push(c); var h = G.m.alt[G.i(x, z)]; G.ret(x, z, w, d, function (i, j, k) { G.oc[k] = 1; G.m.alt[k] = h; G.m.agua[k] = 0 }); return c
  }
  function foraPorta(c, k) { var p = Object.keys(c.ab).find(function (q) { return c.ab[q] === 'porta' }); if (!p) return null; var l = +p[0], i = +p.slice(2); k = k || 1; return l === 0 ? [c.x + i, c.z - k, 0] : l === 2 ? [c.x + i, c.z + c.d - 1 + k, 2] : l === 3 ? [c.x - k, c.z + i, 3] : [c.x + c.w - 1 + k, c.z + i, 1] }

  /* móveis encostados nas paredes: r 0 encosta no norte, 1 no leste, 2 no sul, 3 no oeste (a frente olha para dentro) */
  function mobilia(G, c, tipo) {
    var m = G.m, us = {}, x0 = c.x, z0 = c.z, x1 = c.x + c.w - 1, z1 = c.z + c.d - 1, pt = foraPorta(c, 0), k = function (x, z) { return x + ',' + z };
    if (pt) { var dn = [[0, 1], [-1, 0], [0, -1], [1, 0]][pt[2]]; for (var s = 0; s < 2; s++) us[k(pt[0] + dn[0] * s, pt[1] + dn[1] * s)] = 1 }
    function cabe(x, z, w, d) { for (var i = x; i < x + w; i++) for (var j = z; j < z + d; j++) if (i < x0 || j < z0 || i > x1 || j > z1 || us[k(i, j)]) return false; return true }
    function poe(t, x, z, r, extra) { var o = Object.assign({ id: G.id(), t: t, x: x, z: z, r: r || 0 }, extra || {}), q = H.ocupa(o), q2 = OBJ[t]; if (!q2.p && !q2.m && !cabe(q.x, q.z, q.w, q.d)) return null; m.objs.push(o); if (!q2.p && !q2.m) for (var i = q.x; i < q.x + q.w; i++) for (var j = q.z; j < q.z + q.d; j++) us[k(i, j)] = 1; return o }
    function encosta(t, lados) { var T = OBJ[t], L = []; (lados || [0, 3, 1, 2]).forEach(function (r) { var w = r % 2 ? T.d : T.w, d = r % 2 ? T.w : T.d, i; if (r === 0 || r === 2) for (i = x0; i + w - 1 <= x1; i++) L.push([i, r ? z1 - d + 1 : z0, r]); else for (i = z0; i + d - 1 <= z1; i++) L.push([r === 3 ? x0 : x1 - w + 1, i, r]) }); G.mex(L); if (lados && lados.ordem) L.sort(function (a, b) { return lados.indexOf(a[2]) - lados.indexOf(b[2]) }); for (var j = 0; j < L.length; j++) { var o = poe(t, L[j][0], L[j][1], T.s ? 0 : L[j][2]); if (o) return o } return null }
    var fundo = [0, 3], area = c.w * c.d;
    function mesaPosta(t, x, z, r, cad) { var o = poe(t, x, z, r); if (!o) return null; var q = H.ocupa(o), F = ['caneca', 'assado', 'queijo_pao', 'sopa', 'vela', 'pao', 'jarro', 'garrafa']; for (var i = q.x; i < q.x + q.w; i++) for (var j = q.z; j < q.z + q.d; j++) if (G.ch(.8)) m.objs.push({ id: G.id(), t: G.um(F), x: i, z: j, r: 0, dx: Math.round((G.r() - .5) * 20) / 100 }); if (cad !== false) { for (i = q.x; i < q.x + q.w; i++) { if (cabe(i, q.z - 1, 1, 1) && G.ch(.75)) poe('cadeira', i, q.z - 1, 0); if (cabe(i, q.z + q.d, 1, 1) && G.ch(.75)) poe('cadeira', i, q.z + q.d, 2) } } return o }
    if (tipo === 'taverna') {
      encosta('lareira', fundo); var bz = z0 + 1, bx = x1 - 1; for (var b = 0; b < Math.min(5, c.d - 3); b++) poe('balcao', bx - 1, bz + b, 1, { forca: 1 });   /* balcão de frente para o salão */
      for (b = 0; b < Math.min(5, c.d - 3); b++) if (G.ch(.8)) m.objs.push({ id: G.id(), t: G.um(['caneca', 'canecas', 'garrafa', 'jarro']), x: bx - 1, z: bz + b, r: 0 }); for (b = 0; b < Math.min(5, c.d - 3); b += 2) if (cabe(bx - 2, bz + b, 1, 1)) poe('banquinho', bx - 2, bz + b, 0);
      for (b = z0; b <= z1; b++) if (cabe(x1, b, 1, 1) && G.ch(.65)) poe(G.um(['barril', 'barril', 'estante', 'cx_garrafas']), x1, b, 1); for (var tz = z0 + 2; tz < z1; tz += 3) for (var tx = x0 + 1; tx < bx - 3; tx += 4) mesaPosta(G.um(['mesa', 'mesa', 'mesa_q']), tx, tz, 0); encosta('candelabro'); encosta('barril_deitado'); return
    }
    if (tipo === 'loja') { encosta('estante', fundo); encosta('estante', fundo); encosta('armario', fundo); var mz = z0 + (c.d >> 1); for (b = x0 + 1; b < x1; b++) if (cabe(b, mz, 1, 1)) { poe('balcao', b, mz, 0); if (G.ch(.6)) m.objs.push({ id: G.id(), t: G.um(['pocoes', 'pocao_v', 'pocao_a', 'livro', 'moedas', 'ampulheta']), x: b, z: mz, r: 0 }) } encosta('bau'); encosta(G.um(['cx_garrafas', 'pote', 'barril'])); return }
    if (tipo === 'ferreiro') { encosta('forno', [0, 3]); encosta('bigorna'); poe('bigorna', x0 + (c.w >> 1), z0 + (c.d >> 1), 0); encosta('armas', [0, 3]); encosta('rebolo'); encosta('fole'); encosta('barril_agua'); encosta('armadura'); encosta('lenha'); return }
    if (tipo === 'capela') { poe('altar', x0 + (c.w >> 1) - 1, z0, 0); poe('candelabro', x0, z0, 0); poe('candelabro', x1, z0, 0); for (tz = z0 + 2; tz < z1; tz++) if (c.w >= 5) { poe('banco', x0, tz, 2); poe('banco', x1 - 1, tz, 2) } else poe('banco', x0, tz, 2); m.objs.push({ id: G.id(), t: 'velas', x: x0 + (c.w >> 1) - 1, z: z0, r: 0 }); return }
    if (tipo === 'torre') { encosta('escada', [0, 3]); encosta('armas'); encosta('barril'); return }
    if (area >= 16) encosta('lareira', fundo); encosta(area >= 30 && G.ch(.5) ? 'cama_casal' : G.um(['cama', 'cama_a']), [0, 3]); if (area >= 24) encosta(G.um(['cama', 'cama_a']), [0, 3, 1]);
    encosta(G.um(['estante', 'armario']), fundo); encosta('bau'); if (area >= 20) { if (G.ch(.5)) m.objs.push({ id: G.id(), t: G.um(['tapete', 'tapete_a']), x: x0 + Math.max(0, (c.w >> 1) - 1), z: z0 + (c.d >> 1), r: 0 }); mesaPosta('mesa', x0 + Math.max(0, (c.w >> 1) - 1), z0 + (c.d >> 1), 0) } else encosta('mesinha'); encosta(G.um(['barril', 'pote', 'saco', 'vaso_planta', 'roca'])); if (area >= 26) encosta(G.um(['armario', 'estante', 'mesinha', 'sacos']))
  }

  /* ------------------------------------------------------------- vegetação */
  var MATA = {
    folhas: ['carvalho', 5, 'carvalho_alto', 5, 'faia', 3, 'betula', 3, 'arvorinha', 4, 'betulinha', 2, 'carvalho_torto', 1, 'tilia', 1],
    pinheiros: ['pinheiro', 5, 'abeto', 5, 'pinho', 3, 'pinheirinho', 4, 'sequoia', 1.5, 'abeto_azul', 1],
    outono: ['bordo', 5, 'outono', 5, 'carvalho_alto', 2, 'betula', 2, 'galho_seco', 1], brejo: ['salgueiro', 5, 'arvore_morta', 2, 'galho_seco', 2, 'carvalho_torto', 2],
    sombria: ['arvore_morta', 5, 'arvore_oca', 1.4, 'galho_seco', 4, 'pinheiro', 2, 'carvalho_torto', 1.4], neve: ['abeto', 4, 'pinheiro', 4, 'abeto_azul', 5, 'pinheirinho', 4]
  };
  var RASTEIRA = {
    folhas: ['samambaia', 3, 'arbusto', 3, 'arbusto_escuro', 2, 'cogumelos', 1, 'cogumelos_marrons', 1, 'tufo', 5, 'capinzinho', 5, 'pedrinha_musgo', 1, 'galho', 1, 'arbusto_frutas', 1, 'moitinha', 2, 'samambainha', 3, 'flores_azuis', 1, 'margaridas', 1],
    pinheiros: ['samambaia', 3, 'pinheiro_anao', 2, 'arbusto_escuro', 2, 'cogumelos_marrons', 2, 'capinzinho', 4, 'pedrinhas', 1, 'galho', 2, 'samambainha', 3], outono: ['folhas_secas', 6, 'arbusto_laranja', 2, 'arbusto_vermelho', 2, 'cogumelos', 1, 'tufo_seco', 3, 'galho', 1],
    brejo: ['taboa', 4, 'juncos', 4, 'planta_brejo', 3, 'planta_escura', 3, 'cogumelos_azuis', 1, 'capinzinho', 3], sombria: ['espinheiro', 3, 'graveto_seco', 3, 'planta_escura', 3, 'cogumelos_palidos', 2, 'arbusto_morto', 2, 'cranio', .5, 'raizes', 1], neve: ['arbusto_neve', 3, 'pedra_neve', 1, 'graveto_seco', 2, 'pinheiro_anao', 1]
  };
  /* espalha árvores com distância mínima; f(x,z) devolve a chance (0 a 1) */
  function bosque(G, tipo, dist, f) {
    var P = [], L = [], m = G.m; G.todos(function (x, z) { L.push([x, z]) }); G.mex(L); L.forEach(function (p) { var x = p[0], z = p[1]; if (!G.livre(x, z) || G.r() > f(x, z)) return; var d = dist * (.8 + G.r() * .5); if (P.some(function (q) { return Math.hypot(q[0] - x, q[1] - z) < d })) return; if (m.casas.some(function (c) { return x >= c.x - 1 && z >= c.z - 1 && x <= c.x + c.w && z <= c.z + c.d })) return; if (G.poe(G.peso(MATA[tipo]), x, z, { f: G.ch(.5) ? 1 : 0 })) P.push([x, z]) }); return P
  }
  /* em volta de vilas: mata alta no fundo (longe da câmera de partida), árvores baixas e poucas na frente e entre as casas */
  var BAIXAS = { folhas: ['arvorinha', 'macieira', 'betulinha', 'cerejeira'], pinheiros: ['pinheirinho', 'pinheirinho', 'macieira'], outono: ['outono', 'outono', 'galho_seco'] };
  function moldura(G, tipo) {
    var C = G.C, R = G.R, m = G.m; bosque(G, tipo, 2.3, function (x, z) { var b = Math.min(x, z), f = Math.min(C - 1 - x, R - 1 - z); return b < 2 ? .75 : b < 4 && f > 5 ? .35 : f < 1 ? .05 : 0 });
    var L = BAIXAS[tipo] || BAIXAS.folhas, P = []; G.todos(function (x, z) { var f = Math.min(C - 1 - x, R - 1 - z); if (!G.livre(x, z) || !G.ch(f < 2 ? .1 : .045) || P.some(function (q) { return Math.hypot(q[0] - x, q[1] - z) < 4.5 }) || m.casas.some(function (c) { return x >= c.x - 1 && z >= c.z - 1 && x <= c.x + c.w && z <= c.z + c.d })) return; if (G.poe(G.um(L), x, z, { f: G.ch(.5) ? 1 : 0 })) P.push([x, z]) })
  }
  function rasteira(G, tipo, f) { G.todos(function (x, z, i) { if (G.m.agua[i] || G.oc[i] === 1 || G.oc[i] === 2 || G.via[i] || TERR[G.m.solo[i]].solido || !TERR[G.m.solo[i]].org) return; if (G.r() < f(x, z)) G.mi(G.peso(RASTEIRA[tipo]), x, z) }) }
  function perto(G, x, z, r, f) { for (var j = z - r; j <= z + r; j++) for (var i = x - r; i <= x + r; i++) if (G.d(i, j) && f(G.i(i, j), i, j)) return true; return false }
  function margem(G, ch) { var m = G.m; G.todos(function (x, z, i) { if (m.agua[i]) { if (m.agua[i] !== 4 && !perto(G, x, z, 1, function (k) { return !m.agua[k] }) && G.ch(.05)) G.mi(G.um(['nenufar', 'nenufares', 'nenufar1']), x, z); return } if (!G.livre(x, z) || !perto(G, x, z, 1, function (k) { return m.agua[k] })) return; if (G.r() < ch) G.mi(G.peso(['taboa', 3, 'juncos', 4, 'capim', 3, 'pedra', 1, 'pedrinhas', 2, 'samambainha', 2, 'pedras', .6]), x, z) }) }
  /* morro suave: sobe o chão em degraus de 1 nível, sem mexer em ruas, água e casas */
  function morro(G, cx, cz, raio, alt) { var m = G.m; G.todos(function (x, z, i) { var d = Math.hypot(x + .5 - cx, z + .5 - cz) + (G.ru(x, z, 4) - .5) * 3, h = Math.round(alt * (1 - d / raio)); if (h > 0) m.alt[i] = Math.max(m.alt[i], Math.min(alt, h)) }); alisa(G) }
  function alisa(G) { var m = G.m, muda = true, k = 0; G.todos(function (x, z, i) { if (m.agua[i] || G.via[i] || G.oc[i]) m.alt[i] = 0 }); while (muda && k++ < 12) { muda = false; G.todos(function (x, z, i) { if (!m.alt[i]) return; var mn = 9; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (G.d(x + d[0], z + d[1])) mn = Math.min(mn, m.alt[G.i(x + d[0], z + d[1])]) }); if (m.alt[i] > mn + 1) { m.alt[i] = mn + 1; muda = true } }) } }

  /* ============================================================= vilarejo */
  function vilarejo(o) {
    var G = Obra(Object.assign({ cols: 28, rows: 28, solo: 'grama', tipo: 'vilarejo' }, o)), m = G.m, C = G.C, R = G.R, cx = C / 2 + G.n(-2, 2), cz = R / 2 + G.n(-1, 2), comRio = o.rio !== false && (o.rio || G.ch(.75)), rx;
    if (comRio) { var esq = G.ch(.5); rx = esq ? C * .2 : C * .8; G.rio([[rx + G.n(-2, 2), -1], [rx + G.n(-1, 1), R * .33], [rx + G.n(-2, 1), R * .66], [rx + G.n(-2, 2), R + 1]], C >= 28 ? 3 : 2, 1, 2.4) }
    G.via_([[-1, cz + G.n(-3, 3)], [C * .28, cz + G.n(-1, 1)], [cx, cz], [C * .74, cz + G.n(-1, 1)], [C + 1, cz + G.n(-3, 3)]], 2, 'terra'); var sul = G.ch(.6); G.via_(sul ? [[cx, cz], [cx + G.n(-1, 1), R * .75], [cx + G.n(-3, 3), R + 1]] : [[cx, cz], [cx + G.n(-1, 1), R * .25], [cx + G.n(-3, 3), -1]], 2, 'terra');
    /* praça */
    var px = Math.round(cx) - 3, pz = Math.round(cz) - 3; G.ret(px, pz, 7, 6, function (x, z, i) { if (m.agua[i]) return; var b = x === px || z === pz || x === px + 6 || z === pz + 5; if (b && G.ch(.25)) return; m.solo[i] = TC.calcada; G.via[i] = 1 });
    G.poe(G.um(['poco', 'poco', 'poco_baixo']), px + 3, pz + 2, { naVia: 1 }); G.pontes();
    /* casas: lotes livres com um lado virado para a rua */
    var alvo = Math.round(C * R / 82), tent = 0, feitas = [], tipos = ['taverna', 'ferreiro', 'loja', 'capela'];
    while (feitas.length < alvo && tent++ < 4000) {
      var k = feitas.length, grande = k === 0, w = grande ? G.n(6, 7) : G.n(4, 6), d = grande ? G.n(5, 6) : G.n(4, 5); if (G.ch(.5)) { var t = w; w = d; d = t } var x = G.n(1, C - w - 1), z = G.n(1, R - d - 1), ok = true, melhor = null;
      G.ret(x - 1, z - 1, w + 2, d + 2, function (i, j, q) { if (G.oc[q] || m.agua[q]) ok = false; if (G.via[q] && i >= x && j >= z && i < x + w && j < z + d) ok = false }); if (!ok) continue;
      if (Math.hypot(x + w / 2 - cx, z + d / 2 - cz) > (tent < 700 ? 10 : tent < 1500 ? 14 : 99)) continue;
      [[2, w], [1, d], [0, w], [3, d]].forEach(function (l) { for (var q = 1; q < l[1] - 1; q++) { var dn = [[0, -1], [1, 0], [0, 1], [-1, 0]][l[0]], ax = l[0] === 1 ? x + w - 1 : l[0] === 3 ? x : x + q, az = l[0] === 2 ? z + d - 1 : l[0] === 0 ? z : z + q; for (var s = 1; s < (tent < 1500 ? 4 : 6); s++) { var nx = ax + dn[0] * s, nz = az + dn[1] * s; if (!G.d(nx, nz) || G.oc[G.i(nx, nz)]) break; if (G.via[G.i(nx, nz)] && !m.agua[G.i(nx, nz)]) { var nota = s + (l[0] === 0 || l[0] === 3 ? .8 : 0) + G.r() * .5; if (!melhor || nota < melhor[3]) melhor = [l[0], q, s, nota]; break } } } }); if (!melhor) continue;
      var tp = k < tipos.length ? tipos[k] : 'casa', c = casa(G, x, z, w, d, melhor[0], melhor[1], tp === 'capela' ? { est: ['pedra', 'ardosia'], a: 1, piso: 'laje' } : tp === 'taverna' ? { a: 2, est: G.um([['mista', 'telha'], ['enxaimel', 'telha']]), ch: 1 } : { a: G.ch(.2) ? 2 : 1 }); c.uso = tp; feitas.push(c);
      for (var s = 1; s < melhor[2]; s++) { var f = foraPorta(c, s); if (G.d(f[0], f[1]) && !m.agua[G.i(f[0], f[1])]) { m.solo[G.i(f[0], f[1])] = TC.terra; G.via[G.i(f[0], f[1])] = 1 } } mobilia(G, c, tp);
    }
    /* quintais: horta, bichos ou árvores de fruta, com cerca */
    G.mex(feitas.slice()).forEach(function (c, n) { if (n >= feitas.length * .6) return; var L = [[c.x, c.z - 5, c.w, 4], [c.x + c.w + 1, c.z, 4, c.d], [c.x - 5, c.z, 4, c.d], [c.x, c.z + c.d + 1, c.w, 4]]; G.mex(L); for (var i = 0; i < 4; i++) { var q = L[i], ok = true; G.ret(q[0], q[1], q[2], q[3], function (x, z, k) { if (G.oc[k] || G.via[k] || m.agua[k]) ok = false }); if (!ok || q[0] < 0 || q[1] < 0 || q[0] + q[2] > C || q[1] + q[3] > R) continue; quintal(G, q[0], q[1], q[2], q[3], n % 3); break } });
    /* em volta das casas */
    feitas.forEach(function (c) { var f = foraPorta(c, 1), v = f[2] % 2 ? [0, 1] : [1, 0];[-1, 1].forEach(function (s) { var x = f[0] + v[0] * s, z = f[1] + v[1] * s; if (G.livre(x, z) && G.ch(.6)) G.poe(c.uso === 'taverna' ? 'barril' : c.uso === 'ferreiro' ? G.um(['lenha', 'armas']) : G.um(['barril', 'vaso_planta', 'saco', 'roseira', 'arbusto_flor', 'lenha', 'hortensia', 'barril_agua']), x, z) }); for (var i = 0; i < 4; i++) { var x2 = c.x + G.n(-1, c.w), z2 = c.z + G.n(-1, c.d); if (G.livre(x2, z2) && G.ch(.5)) G.mi(G.um(['arbusto', 'arbusto_baixo', 'arbusto_flor', 'papoulas', 'margaridas', 'flores_amarelas', 'lavanda']), x2, z2, { dx: 0, dz: 0 }) } });
    /* praça viva */
    [['barraca_v', px, pz - 1], ['barraca_a', px + 4, pz + 4]].forEach(function (b) { if (G.ch(.8)) G.poe(b[0], b[1], b[2], { naVia: 1 }) }); G.poe('carroca', px + 1, pz + 5, { naVia: 1, r: G.n(0, 1) * 2 });[[px, pz], [px + 6, pz + 5]].forEach(function (p) { G.poe('poste', p[0], p[1], { naVia: 1 }) });
    var ent = null; G.todos(function (x, z, i) { if (x === 1 && !ent && !G.via[i] && G.livre(x, z) && perto(G, x, z, 1, function (k) { return G.via[k] })) ent = [x, z] }); if (ent) G.poe('placa', ent[0], ent[1]);
    /* morro num canto, bosque na beirada, flores */
    var L4 = [[1, 1], [C - 2, 1], [1, R - 2], [C - 2, R - 2]]; morro(G, L4[G.n(0, 3)][0], L4[G.n(0, 3)][1], 7, 3); G.todos(function (x, z, i) { if (m.agua[i] || G.via[i] || G.oc[i]) return; if (G.ru(x, z, 5) > .64) m.solo[i] = TC.florida });
    var tipo = o.mata || 'folhas'; moldura(G, tipo); rasteira(G, tipo, function (x, z) { var b = Math.min(x, z, C - 1 - x, R - 1 - z); return b < 4 ? .3 : .1 }); margem(G, .5);
    G.grupo(HEROIS, 2, Math.round(z0Via(G, 2)), [1, 0]); G.grupo(['goblin', 'goblin', 'goblin', 'zumbi', 'zumbi'], px + 5, pz + 3, [-1, 0]); m.nome = o.nome || 'Vilarejo'; return m
  }
  function z0Via(G, x) { for (var z = 0; z < G.R; z++) if (G.via[G.i(x, z)] && !G.m.agua[G.i(x, z)]) return z; return G.R / 2 }
  function quintal(G, x, z, w, d, tipo) {
    var m = G.m; G.ret(x, z, w, d, function (i, j, k) { G.oc[k] = 2 }); G.cerca(x, z, w, d, 6, [x + (w >> 1), z + d - 1, 2]);
    if (tipo === 0) { var P = G.um([['repolho', 'cenouras', 'alface'], ['abobora', 'tomates', 'morangos'], ['trigo', 'triguinho', 'trigo'], ['milho', 'girassois', 'brotos']]); G.ret(x, z, w, d, function (i, j, k) { if (j === z + d - 1) return; m.solo[k] = TC.lavoura; var t = P[(j - z) % 3]; m.objs.push({ id: G.id(), t: t, x: i, z: j, r: 0, f: G.ch(.5) ? 1 : 0 }) }) }
    else if (tipo === 1) { var B = G.um([['galinha', 'galinha_marrom', 'galinha', 'galinheiro'], ['porco', 'porco', 'cocho'], ['ovelha', 'ovelha', 'cabra', 'feno']]); B.forEach(function (t) { var i = x + G.n(0, w - 1), j = z + G.n(0, d - 1); if (!m.objs.some(function (o) { return o.x === i && o.z === j })) m.objs.push({ id: G.id(), t: t, x: i, z: j, r: 0, f: G.ch(.5) ? 1 : 0 }) }); G.ret(x, z, w, d, function (i, j, k) { if (G.ch(.45)) m.solo[k] = TC.terra }) }
    else { m.objs.push({ id: G.id(), t: G.um(['macieira', 'cerejeira', 'arvorinha']), x: x + 1, z: z + 1, r: 0 });[['lenha', 0], ['palheiro', 1], ['colmeia', 2], ['tina', 3]].forEach(function (q) { var i = x + G.n(0, w - 2), j = z + G.n(0, d - 2); if (G.ch(.5) && H.livre(m, i, j, OBJ[q[0]].w, OBJ[q[0]].d)) m.objs.push({ id: G.id(), t: q[0], x: i, z: j, r: 0 }) }) }
  }

  /* ============================================================= cidade */
  function cidade(o) {
    var G = Obra(Object.assign({ cols: 34, rows: 34, solo: 'calcada', tipo: 'cidade' }, o)), m = G.m, C = G.C, R = G.R, muro = C >= 30, y0 = muro ? 4 : 0; G.todos(function (x, z, i) { G.via[i] = 1 });
    var praca = { x: (C >> 1) - 5 + G.n(-3, 3), z: (R >> 1) - 4 + G.n(-2, 3), w: 10, d: 9 }, blocos = [];
    /* divide em quarteirões, com ruas de 2 ou 3 casas entre eles */
    (function corta(x, z, w, d, n) { var lx = 12, lz = 11; if (w <= lx && d <= lz) { blocos.push([x, z, w, d]); return } var ru = n === 0 ? 3 : 2; if (w > lx && (w - lx >= d - lz || d <= lz)) { var a = G.n(5, w - 5 - ru); if (n === 0) a = Math.max(4, Math.min(w - 7, Math.round(w / 2) - 1 + G.n(-2, 2))); corta(x, z, a, d, n + 1); corta(x + a + ru, z, w - a - ru, d, n + 1) } else { var b = G.n(5, d - 5 - ru); corta(x, z, w, b, n + 1); corta(x, z + b + ru, w, d - b - ru, n + 1) } })(1, y0 + 1, C - 2, R - y0 - 2, 0);
    var feitas = [], tipos = ['taverna', 'loja', 'ferreiro', 'loja', 'capela'];
    function toca(q, p) { return q[0] < p.x + p.w && q[0] + q[2] > p.x && q[1] < p.z + p.d && q[1] + q[3] > p.z }
    blocos.forEach(function (b) { if (toca(b, praca)) { /* o quarteirão perde o pedaço que cai na praça */ var x0 = b[0], z0 = b[1], x1 = b[0] + b[2], z1 = b[1] + b[3], P = praca, cand = [[x0, z0, P.x - x0, z1 - z0], [P.x + P.w, z0, x1 - P.x - P.w, z1 - z0], [x0, z0, x1 - x0, P.z - z0], [x0, P.z + P.d, x1 - x0, z1 - P.z - P.d]].filter(function (q) { return q[2] >= 4 && q[3] >= 4 }).sort(function (p, q) { return q[2] * q[3] - p[2] * p[3] })[0]; if (!cand) return; b = cand } lotes(b[0], b[1], b[2], b[3]) });
    function lotes(x, z, w, d) {
      if (w < 4 || d < 4) return; if (d >= 9) { var a = Math.min(5, (d - 1) >> 1), b = Math.min(5, d - a); fila(x, z, w, a, 0); fila(x, z + d - b, w, b, 2); if (d - a - b > 0) patio(x, z + a, w, d - a - b) } else if (w >= 9 && d > w) { fila(x, z, w >> 1, d, 3) } else fila(x, z, w, Math.min(d, 7), z + d / 2 < R / 2 ? 2 : (G.ch(.7) ? 2 : 0));
    }
    function fila(x, z, w, d, lado) { var i = x, fim = x + w, ant = 0; while (fim - i >= 4) { var l = G.n(4, 6); if (fim - i - l < 4) l = fim - i; if (l > 8) l = 5; var fr = (i + z) / (C + R), a = fr < .42 ? G.n(2, 3) : fr < .62 ? G.n(1, 2) : G.ch(.25) ? 2 : 1; if (a === ant && G.ch(.5)) a = a > 1 ? a - 1 : fr < .62 ? 2 : 1; ant = a; if (d >= 4) { var tp = tipos[feitas.length % 9] || 'casa', c = casa(G, i, z, l, d, lado === 3 ? 3 : lado, lado === 3 ? d >> 1 : Math.max(1, Math.min(l - 2, G.n(1, l - 2))), tp === 'capela' ? { est: ['pedra', 'ardosia'], a: 2, piso: 'laje', cume: 'z' } : { lugar: 'cidade', a: a, cume: G.ch(.55) ? 'z' : 'x' }); c.uso = tp; feitas.push(c); mobilia(G, c, tp) } i += l + (G.ch(.35) ? 1 : 0) } }
    function patio(x, z, w, d) { G.ret(x, z, w, d, function (i, j, k) { if (G.oc[k]) return; m.solo[k] = TC.terra; G.via[k] = 0; if (G.ch(.22)) G.poe(G.um(['barril', 'lenha', 'saco', 'tina', 'arvorinha', 'caixote', 'galinha']), i, j) }) }
    /* praça e mercado */
    G.ret(praca.x, praca.z, praca.w, praca.d, function (x, z, i) { if (G.oc[i] !== 1) m.solo[i] = TC.laje }); G.poe('fonte', praca.x + 3, praca.z + 3, { naVia: 1 });[['barraca_v', 0, 0], ['barraca_a', 4, 0], ['barraca_g', 7, 6], ['barraca_v', 0, 7], ['barraca_a', 3, 7]].forEach(function (b) { if (G.ch(.85)) G.poe(b[0], praca.x + b[1], praca.z + b[2], { naVia: 1 }) }); G.poe('estatua', praca.x + 8, praca.z + 3, { naVia: 1 });[[0, 4], [9, 5]].forEach(function (p) { G.poe('poste', praca.x + p[0], praca.z + p[1], { naVia: 1 }) });
    /* ruas: postes, carga, vasos e canteiros encostados nas casas */
    G.todos(function (x, z, i) { if (G.oc[i] || !G.via[i] || (z < y0)) return; var enc = perto(G, x, z, 1, function (k) { return G.oc[k] === 1 }); if (!enc || m.casas.some(function (c) { var f = foraPorta(c, 1), g = foraPorta(c, 2); return (f[0] === x && f[1] === z) || (g[0] === x && g[1] === z) })) return; if (G.ch(.13)) G.poe(G.peso(['barril', 4, 'caixote', 4, 'saco', 2, 'sacos', 2, 'arvore_vaso', 2, 'vaso_planta', 3, 'cx_verdura', 1, 'barril_agua', 1, 'poste', 2, 'caixote2', 1, 'lenha', 1]), x, z, { naVia: 1 }) });
    G.poe('carroca', praca.x + 4, praca.z + 5, { naVia: 1 });
    /* muralha com torres e portão no lado norte */
    if (muro) { var pg = Math.round(C / 2) - 1, h = 8; G.ret(0, 1, C, 2, function (x, z, i) { if (x >= pg && x < pg + 3) return; m.solo[i] = TC.laje; m.alt[i] = h; G.oc[i] = 3 }); G.ret(0, 0, C, 1, function (x, z, i) { m.solo[i] = x >= pg && x < pg + 3 ? TC.terra : TC.grama }); for (var x = 0; x < C; x++) if (x < pg || x >= pg + 3) { G.parede(x, 1, 0, 8); G.parede(x, 2, 2, 8) } [pg - 4, pg + 3].forEach(function (tx) { G.ret(tx, 1, 4, 3, function (i, j, k) { m.alt[k] = 0; G.oc[k] = 0; if (j === 1) m.mh[1 * C + i] = 0; m.mh[3 * C + i] = 0 }); casa(G, tx, 1, 4, 3, 2, 1, { est: ['pedra', 'ardosia'], a: 4, f: 'torre', piso: 'laje' }) }); for (x = pg; x < pg + 3; x++) G.parede(x, 1, 0, 7 | 1 << 4) }
    G.grupo(HEROIS, praca.x + 1, praca.z + 4, [1, 0]); G.grupo(['goblin', 'goblin', 'zumbi', 'zumbi', 'goblin'], praca.x + 9, praca.z + 5, [-1, 0]); m.nome = o.nome || 'Cidade'; return m
  }

  /* ============================================================= masmorra */
  var SALAS = {
    entrada: function (G, s) { G.poe('escada', s.x + (s.w >> 1), s.z, { forca: 1 }); cantos(G, s, 'tocheiro', 2) },
    guarda: function (G, s) { meio(G, s, 'mesa', 1); G.poe('armas', s.x, s.z + 1); G.poe('barril', s.x + s.w - 1, s.z); G.poe('barril', s.x + s.w - 1, s.z + 1); G.poe('caixote', s.x, s.z); cantos(G, s, 'tocheiro', 1) },
    deposito: function (G, s) { for (var k = 0; k < s.w * s.d * .3; k++) G.poe(G.um(['barril', 'barril', 'caixote', 'caixote', 'sacos', 'caixote2', 'pote', 'anfora', 'cx_garrafas']), borda(G, s)[0], borda(G, s)[1]) },
    cripta: function (G, s) { for (var x = s.x + 1; x < s.x + s.w - 1; x += 2) for (var z = s.z + 1; z < s.z + s.d - 2; z += 3) G.poe('sarcofago', x, z); cantos(G, s, 'candelabro', 2); G.poe('esqueleto', s.x + s.w - 1, s.z + s.d - 2); G.poe('urna', s.x, s.z); G.poe('teia', s.x + s.w - 1, s.z) },
    biblioteca: function (G, s) { for (var x = s.x; x < s.x + s.w; x++) if (G.ch(.85)) G.poe('estante', x, s.z); for (var z = s.z + 1; z < s.z + s.d - 1; z++) if (G.ch(.6)) G.poe('estante', s.x, z, { r: 3 }); meio(G, s, 'mesa', 2); G.poe('atril', s.x + s.w - 2, s.z + 2); G.poe('candelabro', s.x + s.w - 1, s.z + 1); G.poe('tapete_a', s.x + (s.w >> 1) - 1, s.z + (s.d >> 1)) },
    ritual: function (G, s) { var x = s.x + (s.w >> 1) - 1, z = s.z + (s.d >> 1) - 1; G.poe('circulo', x, z); G.poe('altar', x, s.z); G.poe('demonio', s.x, s.z); G.poe('demonio', s.x + s.w - 1, s.z);[[x - 1, z - 1], [x + 3, z - 1], [x - 1, z + 3], [x + 3, z + 3]].forEach(function (p) { if (dentroS(s, p)) G.poe('velas', p[0], p[1]) }); G.poe('cranios', s.x + s.w - 1, s.z + s.d - 1); cantos(G, s, 'braseiro_pe', 1) },
    tesouro: function (G, s) { G.poe('bau', s.x + (s.w >> 1), s.z); G.poe('bau', s.x + (s.w >> 1) + 1, s.z); G.poe('tesouro', s.x + (s.w >> 1), s.z + 1); G.poe('tesouro', s.x + (s.w >> 1) - 1, s.z + 2); G.poe('armadura', s.x, s.z); G.poe('estatua', s.x + s.w - 1, s.z); G.poe('moedas', s.x + 1, s.z + 2); G.poe('coroa', s.x + 2, s.z + 1); cantos(G, s, 'braseiro', 2) },
    prisao: function (G, s) { var n = Math.floor(s.w / 2); for (var k = 0; k < n; k++) { var x = s.x + k * 2; for (var i = 0; i < 2; i++) G.parede(x + i, s.z + 1, 2, 2 | (i ? 1 : 3) << 4); if (k) { G.parede(x, s.z, 3, 2); G.parede(x, s.z + 1, 3, 2) } if (G.ch(.6)) G.mi(G.um(['esqueleto', 'ossos', 'cranio', 'correntes', 'feno']), x + 1, s.z); if (G.ch(.4)) G.poe('grilhoes', x, s.z) } G.poe('gaiola_esqueleto', s.x + s.w - 1, s.z + s.d - 1); G.poe('mesinha', s.x, s.z + s.d - 1); cantos(G, s, 'tocheiro', 1, 2) },
    poco: function (G, s) { G.ret(s.x + 1, s.z + 1, s.w - 2, s.d - 2, function (x, z, i) { G.m.agua[i] = 1 }); cantos(G, s, 'coluna', 4) },
    colunas: function (G, s) { for (var x = s.x + 1; x < s.x + s.w - 1; x += 3) for (var z = s.z + 1; z < s.z + s.d - 1; z += 3) G.poe(G.ch(.75) ? 'coluna' : 'toco_coluna', x, z); G.ret(s.x, s.z, s.w, s.d, function (x, z) { if (G.ch(.06)) G.mi(G.um(['entulho', 'cacos', 'ossos']), x, z) }); cantos(G, s, 'braseiro', 1) }
  };
  function dentroS(s, p) { return p[0] >= s.x && p[1] >= s.z && p[0] < s.x + s.w && p[1] < s.z + s.d }
  function cantos(G, s, t, n, ini) { var L = [[s.x, s.z], [s.x + s.w - 1, s.z], [s.x, s.z + s.d - 1], [s.x + s.w - 1, s.z + s.d - 1]].slice(ini || 0); L.forEach(function (p) { if (n > 0 && G.poe(t, p[0], p[1])) n-- }) }
  function borda(G, s) { var q = G.n(0, 3); return q === 0 ? [G.n(s.x, s.x + s.w - 1), s.z] : q === 1 ? [G.n(s.x, s.x + s.w - 1), s.z + s.d - 1] : q === 2 ? [s.x, G.n(s.z, s.z + s.d - 1)] : [s.x + s.w - 1, G.n(s.z, s.z + s.d - 1)] }
  function meio(G, s, t, tp) { var x = s.x + (s.w >> 1) - 1, z = s.z + (s.d >> 1), o = G.poe(t, x, z); if (!o) return; for (var i = 0; i < 2; i++) { if (G.ch(.8)) G.m.objs.push({ id: G.id(), t: G.um(tp === 2 ? ['livros', 'livro_aberto', 'vela', 'pergaminho', 'mapa', 'pena'] : ['caneca', 'pao', 'vela', 'assado', 'moedas']), x: x + i, z: z, r: 0 }); G.poe('cadeira', x + i, z - 1, { r: 0 }); G.poe('cadeira', x + i, z + 1, { r: 2 }) } }
  function masmorra(o) {
    var G = Obra(Object.assign({ cols: 32, rows: 28, solo: 'macico', tipo: 'masmorra', luz: 'escuro' }, o)), m = G.m, C = G.C, R = G.R, S = [], tent = 0, alvo = Math.max(4, Math.round(C * R / 125));
    while (S.length < alvo && tent++ < 800) { var w = G.n(5, 8), d = G.n(4, 7), x = G.n(1, C - w - 1), z = G.n(1, R - d - 1); if (S.some(function (s) { return x < s.x + s.w + 3 && x + w + 3 > s.x && z < s.z + s.d + 3 && z + d + 3 > s.z })) continue; S.push({ x: x, z: z, w: w, d: d }) }
    S.sort(function (a, b) { return (a.x + a.z) - (b.x + b.z) }); S.reverse(); G.salas = S;
    var tipos = ['guarda', 'deposito', 'biblioteca', 'cripta', 'colunas', 'prisao', 'poco'], uso = G.mex(tipos.slice()); S.forEach(function (s, k) { s.t = k === 0 ? 'entrada' : k === S.length - 1 ? 'tesouro' : k === S.length - 2 ? 'ritual' : uso[(k - 1) % uso.length]; var p = s.t === 'tesouro' || s.t === 'biblioteca' ? TC.laje : TC.laje_escura; G.ret(s.x, s.z, s.w, s.d, function (x, z, i) { m.solo[i] = p; G.oc[i] = 0 }) });
    function centro(s) { return [s.x + (s.w >> 1), s.z + (s.d >> 1)] }
    var lig = [], feito = [0]; while (feito.length < S.length) { var b = null; feito.forEach(function (i) { S.forEach(function (s, j) { if (feito.indexOf(j) >= 0) return; var a = centro(S[i]), c = centro(s), dd = Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]); if (!b || dd < b[2]) b = [i, j, dd] }) }); lig.push([b[0], b[1]]); feito.push(b[1]) } if (S.length > 4) lig.push([0, 2]); if (S.length > 6) lig.push([1, S.length - 3]);
    var salaDe = function (x, z) { for (var i = 0; i < S.length; i++) if (dentroS(S[i], [x, z])) return i; return -1 }, portas = [];
    lig.forEach(function (l) { var a = centro(S[l[0]]), b = centro(S[l[1]]), larg = G.ch(.45) ? 2 : 1, P = [], x = a[0], z = a[1], hz = G.ch(.5); function anda(dx, dz, n) { for (var i = 0; i < n; i++) { x += dx; z += dz; P.push([x, z, dx, dz]) } } if (hz) { anda(Math.sign(b[0] - x), 0, Math.abs(b[0] - x)); anda(0, Math.sign(b[1] - z), Math.abs(b[1] - z)) } else { anda(0, Math.sign(b[1] - z), Math.abs(b[1] - z)); anda(Math.sign(b[0] - x), 0, Math.abs(b[0] - x)) }
      var ant = l[0]; P.forEach(function (p) { var L = [[p[0], p[1]]]; if (larg === 2) L.push(p[2] ? [p[0], p[1] + 1] : [p[0] + 1, p[1]]); var s = salaDe(p[0], p[1]); L.forEach(function (q) { if (!G.d(q[0], q[1]) || q[0] < 1 || q[1] < 1 || q[0] > C - 2 || q[1] > R - 2) return; var i = G.i(q[0], q[1]); if (salaDe(q[0], q[1]) < 0) { m.solo[i] = TC.laje_escura; G.via[i] = 1 } }); if (s !== ant) { if (larg === 1) portas.push([p[0], p[1], p[2], p[3], s, ant]); ant = s } }) });
    portas.forEach(function (p) { if (p[4] >= 0 && p[5] >= 0) return; if (!G.ch(.72)) return; var x = p[0], z = p[1]; if (p[2] > 0) lado(x, z, 3); else if (p[2] < 0) lado(x, z, 1); else if (p[3] > 0) lado(x, z, 0); else lado(x, z, 2); function lado(a, b, l) { /* só vale se os dois lados da passagem forem rocha */ var v = l % 2 ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]], fora = [[0, -1], [1, 0], [0, 1], [-1, 0]][l], cx = p[4] < 0 ? a : a + fora[0], cz = p[4] < 0 ? b : b + fora[1]; if (v.every(function (q) { var i = cx + q[0], j = cz + q[1]; return G.d(i, j) && TERR[m.solo[G.i(i, j)]].solido })) G.parede(a, b, l, 2 | 1 << 4) } });
    S.forEach(function (s) { SALAS[s.t](G, s) }); G.todos(function (x, z, i) { if (TERR[m.solo[i]].solido || m.agua[i]) return; if (G.ch(.03)) G.mi(G.um(['ossos', 'cacos', 'teia', 'pedrinhas', 'cranio']), x, z) });
    var e = centro(S[0]); G.grupo(HEROIS, e[0], e[1] + 1, [-1, 0]); S.slice(1).forEach(function (s, k) { if (s.t === 'poco') return; var c = centro(s); G.grupo(k % 2 ? ['zumbi', 'zumbi'] : ['goblin', 'goblin'], c[0], c[1], [0, 1]) }); m.nome = o.nome || 'Masmorra'; return m
  }

  /* ============================================================= caverna */
  function caverna(o) {
    var G = Obra(Object.assign({ cols: 30, rows: 28, solo: 'macico', tipo: 'caverna', luz: 'escuro' }, o)), m = G.m, C = G.C, R = G.R, a = new Uint8Array(C * R), k, b; G.todos(function (x, z, i) { a[i] = x < 1 || z < 1 || x > C - 2 || z > R - 2 ? 1 : G.ch(.43) ? 1 : 0 });
    for (k = 0; k < 5; k++) { b = a.slice(); G.todos(function (x, z, i) { var n = 0; for (var dz = -1; dz <= 1; dz++) for (var dx = -1; dx <= 1; dx++) if ((dx || dz) && (!G.d(x + dx, z + dz) || a[G.i(x + dx, z + dz)])) n++; b[i] = n > 4 || x < 1 || z < 1 || x > C - 2 || z > R - 2 ? 1 : n < 4 ? 0 : a[i] }); a = b }
    /* junta os salões separados e descarta os muito pequenos */
    var cor = new Int16Array(C * R).fill(-1), L = []; G.todos(function (x, z, i) { if (a[i] || cor[i] >= 0) return; var id = L.length, f = [i], q = []; cor[i] = id; while (f.length) { var c = f.pop(); q.push(c);[1, -1, C, -C].forEach(function (d) { var n = c + d; if (n >= 0 && n < a.length && !a[n] && cor[n] < 0) { cor[n] = id; f.push(n) } }) } L.push(q) }); L.sort(function (p, q) { return q.length - p.length });
    L.slice(1).forEach(function (q) { if (q.length < 12) { q.forEach(function (i) { a[i] = 1 }); return } var m0 = null; q.forEach(function (i) { for (var t = 0; t < 30; t++) { var j = L[0][G.n(0, L[0].length - 1)], d = Math.abs(i % C - j % C) + Math.abs((i / C | 0) - (j / C | 0)); if (!m0 || d < m0[2]) m0 = [i, j, d] } }); G.faixa([[m0[0] % C + .5, (m0[0] / C | 0) + .5], [m0[1] % C + .5, (m0[1] / C | 0) + .5]], 2, 1.5, function (x, z, i) { if (x > 0 && z > 0 && x < C - 1 && z < R - 1) a[i] = 0 }) });
    G.todos(function (x, z, i) { if (!a[i]) { m.solo[i] = G.ru(x, z, 5) > .62 ? TC.terra : TC.rocha } });
    G.faixa([[-1, R * (.2 + G.r() * .3)], [C * .35, R * (.35 + G.r() * .3)], [C * .7, R * (.45 + G.r() * .3)], [C + 1, R * (.6 + G.r() * .3)]], 2, 3, function (x, z, i) { if (!a[i]) m.agua[i] = G.ch(.0) ? 2 : 2 }); var lx = G.n(6, C - 7), lz = G.n(6, R - 7); G.ret(lx - 4, lz - 4, 9, 9, function (x, z, i) { if (!a[i] && Math.hypot(x - lx, z - lz) + G.ru(x, z, 2) * 1.6 < 3.6) m.agua[i] = 1 });
    G.todos(function (x, z, i) { if (a[i] || m.agua[i]) return; var enc = perto(G, x, z, 1, function (k) { return a[k] }); if (enc && G.ch(.2)) G.poe(G.peso(['estalagmite', 5, 'estalagmites', 5, 'pedra', 3, 'pedras', 2, 'cristal_azul', 1.2, 'cristal_roxo', 1, 'cristal_verde', .8]), x, z); else if (G.ch(.09)) G.mi(G.peso(['pedrinhas', 4, 'pedrinha', 3, 'cogumelos_palidos', 3, 'cogumelos_azuis', 3, 'ossos', 1.4, 'cranio', .6, 'pedregulhos', 1]), x, z) });
    var chao = []; G.todos(function (x, z, i) { if (!a[i] && !m.agua[i]) chao.push([x, z]) }); G.mex(chao); var gig = 0; chao.forEach(function (p) { if (gig < 3 && H.livre(m, p[0], p[1], 2, 2) && G.ch(.3)) { if (G.poe(G.um(['cogumelos_gigantes', 'cogumelo_gigante', 'cristais_grandes']), p[0], p[1])) gig++ } }); chao.sort(function (p, q) { return (q[0] + q[1]) - (p[0] + p[1]) });
    var e = chao[Math.min(chao.length - 1, 8)], f = chao[Math.max(0, chao.length - 14)]; G.poe('fogueira', f[0], f[1]); G.poe('ovos', f[0] + 2, f[1]); G.poe('ossada', f[0] - 1, f[1] + 1); G.grupo(HEROIS, e[0], e[1], [-1, 0]); G.grupo(['goblin', 'goblin', 'goblin', 'zumbi', 'zumbi'], f[0], f[1], [1, 0]); m.nome = o.nome || 'Caverna'; return m
  }

  /* ============================================================= floresta */
  function floresta(o) {
    var G = Obra(Object.assign({ cols: 30, rows: 30, solo: 'grama', tipo: 'floresta' }, o)), m = G.m, C = G.C, R = G.R, tipo = o.mata || G.peso(['folhas', 5, 'pinheiros', 3, 'outono', 2, 'sombria', 1.4]), chao = { folhas: 'mata', pinheiros: 'mata', outono: 'seca', sombria: 'mata', brejo: 'lama', neve: 'neve' }[tipo];
    if (tipo === 'neve') m.solo.fill(TC.neve); if (tipo === 'outono') m.solo.fill(TC.seca); G.todos(function (x, z, i) { if (G.ru(x, z, 6) > .5) m.solo[i] = TC[tipo === 'outono' ? 'mata' : chao]; else if (tipo === 'folhas' && G.ru(x + 40, z, 5) > .66) m.solo[i] = TC.florida });
    var deitado = G.ch(.5), a = .3 + G.r() * .4; G.rio(deitado ? [[-1, R * a], [C * .3, R * (a + .1)], [C * .62, R * (a - .08)], [C + 1, R * (a + .06)]] : [[C * a, -1], [C * (a + .1), R * .3], [C * (a - .08), R * .62], [C * (a + .06), R + 1]], 2, tipo === 'brejo' ? 3 : 2, 3.4);
    G.via_(deitado ? [[C * .5 + G.n(-6, 6), -1], [C * .5 + G.n(-3, 3), R * .35], [C * .5 + G.n(-4, 4), R * .7], [C * .5 + G.n(-6, 6), R + 1]] : [[-1, R * .5 + G.n(-6, 6)], [C * .35, R * .5 + G.n(-3, 3)], [C * .7, R * .5 + G.n(-4, 4)], [C + 1, R * .5 + G.n(-6, 6)]], 1.6, 'terra', 2.2); G.pontes();
    /* clareira com algo no meio */
    var kx, kz, t = 0; do { kx = G.n(6, C - 7); kz = G.n(6, R - 7) } while (t++ < 60 && perto(G, kx, kz, 3, function (i) { return m.agua[i] })); var tema = G.um(['menires', 'acampamento', 'ruina', 'arvore']);
    G.ret(kx - 5, kz - 5, 11, 11, function (x, z, i) { if (Math.hypot(x - kx, z - kz) + G.ru(x, z, 2) < 5 && !m.agua[i]) { if (!G.via[i] && !G.oc[i]) G.oc[i] = 3; if (tipo === 'folhas' && G.ch(.6)) m.solo[i] = TC.florida } });
    if (tema === 'menires') { for (var q = 0; q < 7; q++) { var g = q / 7 * 6.283; G.poe(q % 3 === 2 ? 'runa' : 'menir', Math.round(kx + Math.cos(g) * 3.2), Math.round(kz + Math.sin(g) * 3.2), { naVia: 1 }) } G.poe('altar', kx, kz, { naVia: 1 }) }
    else if (tema === 'acampamento') { G.poe('fogueira', kx, kz); G.poe('tenda', kx - 4, kz - 3, { naVia: 1 }); G.poe('tenda', kx + 2, kz - 3, { naVia: 1 }); G.poe('tronco', kx - 1, kz + 1, { naVia: 1 }); G.poe('tronco', kx + 1, kz + 1, { naVia: 1, f: 1 }); G.poe('tripe', kx + 1, kz, { naVia: 1 }); G.poe('caixote', kx - 3, kz + 1, { naVia: 1 }); G.poe('sacos', kx + 3, kz + 1, { naVia: 1 }) }
    else if (tema === 'ruina') { G.ret(kx - 3, kz - 2, 6, 5, function (x, z, i) { if (G.ch(.75) && !m.agua[i]) m.solo[i] = TC.laje });[[-3, -2], [2, -2], [-3, 2], [2, 2]].forEach(function (p) { G.poe(G.um(['coluna', 'toco_coluna', 'coluna']), kx + p[0], kz + p[1], { naVia: 1 }) }); for (var w = 0; w < 6; w++) { if (G.ch(.6)) G.parede(kx - 3 + w, kz - 2, 0, 1); if (w < 5 && G.ch(.45)) G.parede(kx - 3, kz - 2 + w, 3, 1) } G.poe('estatua', kx, kz - 1, { naVia: 1 }); G.poe('entulho', kx + 1, kz + 1) }
    else { G.poe(tipo === 'sombria' ? 'arvore_oca' : 'anciao', kx, kz, { naVia: 1 }); G.poe('raizes', kx + 1, kz + 1); G.mi('cogumelos', kx - 1, kz + 1); G.mi('cogumelos_marrons', kx + 1, kz - 1) }
    morro(G, G.ch(.5) ? 2 : C - 3, G.ch(.5) ? 2 : R - 3, 9, 4); morro(G, G.n(4, C - 5), G.n(4, R - 5), 5, 2);
    bosque(G, tipo, 2.7, function (x, z) { var r = G.ru(x, z, 5), f = (x + z) / (C + R); return r < .36 ? .05 : f > .78 ? .22 : .2 + r * .55 }); G.todos(function (x, z) { if (G.livre(x, z) && G.ch(.035)) G.poe(G.peso(['pedra_musgo', 4, 'toco_musgo', 2, 'toco', 1, 'pedras', 2, 'tronco', 2, 'tronco_caido', 1.5, 'rochedo_musgo', 1, 'toco_oco', .7]), x, z, { f: G.ch(.5) ? 1 : 0 }) }); G.todos(function (x, z, i) { if (G.oc[i] === 3 && !m.agua[i]) G.oc[i] = 0 }); rasteira(G, tipo, function (x, z) { return .22 + G.ru(x + 9, z, 3) * .25 }); margem(G, .5);
    var ini = null; G.todos(function (x, z, i) { if (G.via[i] && !m.agua[i] && (deitado ? z > R - 4 : x < 3) && !ini) ini = [x, z] }); ini = ini || [2, 2]; G.grupo(HEROIS, ini[0], ini[1], deitado ? [0, -1] : [1, 0]); G.grupo(['goblin', 'goblin', 'goblin', 'goblin', 'zumbi'], kx, kz + 2, [0, 1]); m.nome = o.nome || 'Floresta'; return m
  }

  /* ============================================================= riacho: rio largo com queda-d'água, vau e ponte */
  function riacho(o) {
    var G = Obra(Object.assign({ cols: 30, rows: 26, solo: 'grama', tipo: 'riacho' }, o)), m = G.m, C = G.C, R = G.R, tipo = o.mata || G.peso(['folhas', 5, 'pinheiros', 3, 'outono', 2]), corte = Math.round(R * .34), mx = C * .5; G.todos(function (x, z, i) { var b = corte + Math.round((G.ru(x, 3, 4) - .5) * 4); if (z < b) m.alt[i] = 4; m.duro[i] = Math.abs(z - b) < 2 ? 1 : 0; if (tipo === 'outono') m.solo[i] = TC.seca; if (G.ru(x, z, 5) > .6) m.solo[i] = tipo === 'folhas' ? TC.florida : TC.mata });
    G.rio([[mx + G.n(-4, 4), -1], [mx + G.n(-2, 2), corte], [mx + G.n(-1, 1), corte + 3], [mx + G.n(-4, 4), R * .72], [mx + G.n(-6, 6), R + 1]], 3, 1, 1.6); G.ret(Math.round(mx) - 4, corte + 1, 9, 5, function (x, z, i) { if (m.alt[i] === 0 && Math.hypot((x - mx) * .8, z - corte - 3) < 3.3) { m.agua[i] = 1; G.oc[i] = 3 } });
    /* nivela cada margem com a água ao lado, para a queda ficar reta */
    G.todos(function (x, z, i) { if (m.agua[i]) { m.alt[i] = z < corte ? 4 : 0; m.duro[i] = 1 } }); var zz = Math.round(R * .74); G.via_([[-1, zz + G.n(-2, 2)], [C * .3, zz], [C * .7, zz + G.n(-1, 1)], [C + 1, zz + G.n(-2, 2)]], 2, 'terra', 1.2); G.todos(function (x, z, i) { if (G.via[i] && !m.agua[i]) m.alt[i] = 0 }); G.pontes(G.ch(.5) ? 'ponte_pedra' : 'ponte'); G.ret(0, zz + 4, C, 2, function (x, z, i) { if (m.agua[i]) m.agua[i] = 2 });
    G.todos(function (x, z, i) { if (m.agua[i] && !G.via[i] && G.ch(.05)) { m.objs.push({ id: G.id(), t: G.um(['pedra', 'pedras', 'pedra_musgo']), x: x, z: z, r: 0 }) } }); G.todos(function (x, z) { if (G.livre(x, z) && G.ch(.05)) G.poe(G.peso(['pedra_musgo', 3, 'rochedo', 1, 'rochedos', 1.5, 'pedras', 2, 'rocha_pontuda', 1, 'tronco_caido', 1, 'toco', 1]), x, z, { f: G.ch(.5) ? 1 : 0 }) });
    bosque(G, tipo, 2.7, function (x, z) { return Math.abs(x - mx) < 5 ? .08 : .3 }); rasteira(G, tipo, function () { return .2 }); margem(G, .6); G.grupo(HEROIS, 2, zz, [1, 0]); G.grupo(['goblin', 'goblin', 'goblin', 'zumbi', 'zumbi'], C - 4, zz, [-1, 0]); m.nome = o.nome || 'Rio e cachoeira'; return m
  }

  /* ============================================================= taverna */
  function taverna(o) {
    var G = Obra(Object.assign({ cols: 24, rows: 22, solo: 'grama', tipo: 'taverna' }, o)), m = G.m, C = G.C, R = G.R, w = 11, d = 8, x = (C - w) >> 1, z = 4, zz = z + d + 3; G.via_([[-1, zz + 1], [C * .3, zz + 1], [C * .7, zz], [C + 1, zz + 1]], 3, 'terra', 1); G.ret(x - 1, z + d, w + 2, 3, function (i, j, k) { m.solo[k] = TC.calcada; G.via[k] = 1 });
    var c = casa(G, x, z, w, d, 2, 4, { a: 2, est: ['mista', 'telha'], ch: 1 }); c.porta = 'porta_nobre'; c.jan = 'jan_flor'; mobilia(G, c, 'taverna'); G.poe('placa', x + 6, z + d, { naVia: 1 }); G.poe('poste', x + 2, z + d, { naVia: 1 }); G.poe('barris', x - 3, z + d - 1); G.poe('carroca', x + w - 1, z + d + 2, { naVia: 1 });
    var e = casa(G, x + w + 1, z + 1, 4, 5, 2, 1, { est: ['madeira', 'palha'], a: 1 }); mobilia(G, e, 'estabulo'); m.objs = m.objs.filter(function (q) { return !(q.x >= e.x && q.x < e.x + e.w && q.z >= e.z && q.z < e.z + e.d) });[['fardo', 0, 0], ['fardo', 1, 0], ['feno', 3, 0], ['cocho', 0, 2], ['cabra', 2, 2], ['ovelha', 3, 3], ['saco', 3, 1]].forEach(function (q) { m.objs.push({ id: G.id(), t: q[0], x: e.x + q[1], z: e.z + q[2], r: 0 }) });
    G.poe('poco', x - 4, z + 2); G.cerca(1, 1, 5, 5, 6, [3, 5, 2]); G.ret(1, 1, 5, 5, function (i, j, k) { G.oc[k] = 2; if (j < 5) { m.solo[k] = TC.lavoura; m.objs.push({ id: G.id(), t: ['repolho', 'abobora', 'cenouras', 'tomates'][j - 1], x: i, z: j, r: 0 }) } });
    moldura(G, o.mata || 'folhas'); rasteira(G, o.mata || 'folhas', function () { return .14 }); G.grupo(HEROIS, x + 4, z + d + 2, [0, -1]); G.grupo(['goblin', 'goblin', 'goblin', 'zumbi'], x + 5, z + 4, [0, 1]); m.nome = o.nome || 'Taverna'; m.abre = c.id; return m
  }

  function vazio(o) { var G = Obra(Object.assign({ cols: 24, rows: 24, solo: 'grama', tipo: 'livre' }, o)); G.m.nome = o.nome || 'Mapa novo'; return G.m }

  var TIPOS = {
    vilarejo: { nome: 'Vilarejo', desc: 'Casas mobiliadas, praça, hortas e rio', f: vilarejo, tam: [24, 28, 34, 42] }, cidade: { nome: 'Cidade', desc: 'Ruas de pedra, mercado, sobrados e muralha', f: cidade, tam: [28, 34, 40, 48] },
    masmorra: { nome: 'Masmorra', desc: 'Salas com tema, corredores e portas', f: masmorra, tam: [24, 32, 38, 46] }, caverna: { nome: 'Caverna', desc: 'Salões de pedra, lago e cogumelos', f: caverna, tam: [24, 30, 36, 44] },
    floresta: { nome: 'Floresta', desc: 'Mata fechada, trilha, riacho e clareira', f: floresta, tam: [24, 30, 36, 44] }, riacho: { nome: 'Rio e cachoeira', desc: 'Queda-d’água, ponte e vau', f: riacho, tam: [24, 30, 36, 44] },
    taverna: { nome: 'Taverna', desc: 'Salão mobiliado, pátio e estábulo', f: taverna, tam: [24, 26, 30, 34] }, livre: { nome: 'Em branco', desc: 'Só o gramado, para fazer do zero', f: vazio, tam: [16, 24, 32, 44] }
  };
  function gera(tipo, o) { o = Object.assign({}, o); var t = TIPOS[tipo] || TIPOS.livre; o.semente = o.semente || Math.floor(Math.random() * 1e9) + 1; if (o.tam != null) { var n = t.tam[o.tam]; o.cols = n; o.rows = tipo === 'taverna' ? n - 2 : tipo === 'riacho' ? n - 2 : n; delete o.tam } var m = t.f(o); m.semente = o.semente; return m }
  return { TIPOS: TIPOS, gera: gera, mobilia: mobilia, Obra: Obra }
})();
if (typeof module !== 'undefined') module.exports = HTGera;
