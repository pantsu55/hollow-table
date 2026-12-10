/* Teste dos blocos de regra, sem navegador (node t_blocos.js) */
'use strict';
var B = require('./blocos.js'), erros = [], n = 0;
function eq(nome, a, b) { n++; if (JSON.stringify(a) !== JSON.stringify(b)) erros.push(nome + ': ' + JSON.stringify(a) + ' devia ser ' + JSON.stringify(b)) }
function v(a, b, o) { var x = B.ataque(a, b, o || { perto: true }); return B.junta(x.pos, x.neg).v }
eq('15 condições', B.LISTA.length, 15);
/* ataque: [quem tem, contra quem ataca, contra ele de perto, contra ele de longe] */
var T = { cego: [-1, 1, 1], enfeiticado: [0, 0, 0], surdo: [0, 0, 0], agarrado: [0, 0, 0], incapacitado: [0, 0, 0], invisivel: [1, -1, -1], paralisado: [0, 1, 1], petrificado: [0, 1, 1], envenenado: [-1, 0, 0], caido: [-1, 1, -1], impedido: [-1, 1, 1], atordoado: [0, 1, 1], inconsciente: [0, 1, 1] };
Object.keys(T).forEach(function (k) { var e = {}; e[k] = {}; eq(k, [v(e, {}), v({}, e), v({}, e, { perto: false })], T[k]) });
eq('amedrontado vendo', v({ amedrontado: {} }, {}, { medo: true }), -1); eq('amedrontado sem ver', v({ amedrontado: {} }, {}, {}), 0);
eq('inconsciente e caído de longe se anulam', v({}, { inconsciente: {}, caido: {} }, { perto: false }), 0);
eq('um contra dois se anulam', v({ envenenado: {}, cego: {}, invisivel: {} }, {}), 0);
/* salvaguardas, testes, deslocamento */
['paralisado', 'petrificado', 'atordoado', 'inconsciente'].forEach(function (k) { var e = {}; e[k] = {}; eq(k + ' falha', ['for', 'des', 'con', 'sab'].map(function (a) { return B.salva(e, a).falha }), [true, true, false, false]) });
eq('impedido na Destreza', [B.salva({ impedido: {} }, 'des').neg.length, B.salva({ impedido: {} }, 'for').neg.length], [1, 0]);
eq('envenenado nos testes', B.testes({ envenenado: {} }).length, 1);
['agarrado', 'paralisado', 'petrificado', 'impedido', 'atordoado', 'inconsciente'].forEach(function (k) { var e = {}; e[k] = {}; eq(k + ' parado', B.desloc(e, 30), 0) });
eq('exaustão', [0, 1, 2, 3, 4, 5].map(function (x) { var e = x ? { exaustao: { nv: x } } : {}; return [B.testes(e).length, B.desloc(e, 35), v(e, {}), B.salva(e, 'sab').neg.length] }), [[0, 35, 0, 0], [1, 35, 0, 0], [1, 17, 0, 0], [1, 17, -1, 1], [1, 17, -1, 1], [1, 0, -1, 1]]);
/* dano */
var fi = { resist: ['fogo'], imune: ['veneno'], vuln: ['frio', 'fogo'] };
eq('tipos', ['fogo', 'veneno', 'frio', 'ácido'].map(function (t) { return B.dano(11, t, fi, {}).q }), [10, 0, 22, 11]);
eq('efeito resiste a tudo', B.dano(11, 'ácido', {}, { x: { resist: 'tudo' } }).q, 5); eq('resistência não soma', B.dano(12, 'fogo', { resist: ['fogo'] }, { x: { resist: ['fogo'] } }).q, 6);
eq('pedra', [B.dano(11, 'corte', {}, { petrificado: {} }).q, B.dano(11, 'veneno', {}, { petrificado: {} }).q], [5, 0]);
/* áreas, numa folha 21x21 com quem usa no meio */
function cas(f, p) { return B.area(f, { x: 10, z: 10 }, p, 21, 21) }
var leste = { x: 14, z: 10 }, se = { x: 14, z: 14 };
eq('cone 4,5 m', cas({ forma: 'cone', tam: 15, de: 'si' }, leste).sort(), [[11, 10], [12, 10], [12, 11], [12, 9], [13, 10], [13, 11], [13, 9]].sort());
eq('cone gira igual', [[14, 10], [6, 10], [10, 14], [10, 6]].map(function (p) { return cas({ forma: 'cone', tam: 15, de: 'si' }, { x: p[0], z: p[1] }).length }), [7, 7, 7, 7]);
eq('cone na diagonal', cas({ forma: 'cone', tam: 15, de: 'si' }, se).some(function (q) { return q[0] === 12 && q[1] === 12 }), true);
eq('linha de 9 m', cas({ forma: 'linha', tam: 30, larg: 5, de: 'si' }, leste), [[11, 10], [12, 10], [13, 10], [14, 10], [15, 10], [16, 10]]);
eq('linha na diagonal', cas({ forma: 'linha', tam: 30, larg: 5, de: 'si' }, se), [[11, 11], [12, 12], [13, 13], [14, 14]]);
eq('cubo de 4,5 m à frente', [cas({ forma: 'cubo', tam: 15, de: 'si' }, leste).length, cas({ forma: 'cubo', tam: 15, de: 'si' }, leste)[0]], [9, [11, 9]]);
eq('cubo na diagonal', cas({ forma: 'cubo', tam: 15, de: 'si' }, se)[0], [11, 11]);
eq('cubo num ponto', cas({ forma: 'cubo', tam: 20, de: 'ponto' }, leste).length, 16);
eq('esfera de 1,5 m', cas({ forma: 'esfera', tam: 5, de: 'ponto' }, leste).length, 9);
eq('esfera de si não pega quem usa', cas({ forma: 'esfera', tam: 5, de: 'si' }, leste).length, 8);
eq('quem usa nunca está no cone', cas({ forma: 'cone', tam: 60, de: 'si' }, leste).some(function (q) { return q[0] === 10 && q[1] === 10 }), false);
eq('borda do mapa', B.area({ forma: 'cubo', tam: 15, de: 'si' }, { x: 0, z: 0 }, { x: 5, z: 0 }, 21, 21).length, 6);
/* descanso */
function heroi(fi) { var u = { fi: fi, rec: {}, slots: { 1: 0, 2: 1 }, slotsMax: { 1: 4, 2: 3 }, dv: 0, ef: {} }; Object.keys(fi.recursos).forEach(function (k) { u.rec[k] = 0 }); return u }
var u = heroi({ nivel: 5, recursos: { ki: 5, furia: 3, pocao: 1 } }); B.descansa(u, 'curto'); eq('curto', [u.rec.ki, u.rec.furia, u.rec.pocao, u.slots[1], u.dv], [5, 0, 0, 0, 0]);
B.descansa(u, 'longo'); eq('longo', [u.rec.furia, u.rec.pocao, u.slots[1], u.slots[2], u.dv], [3, 0, 4, 3, 2]);
u = heroi({ nivel: 5, pacto: 3, recursos: { inspiracao: 4 } }); B.descansa(u, 'curto'); eq('pacto e Fonte de Inspiração', [u.slots[1], u.rec.inspiracao], [4, 4]);
u = heroi({ nivel: 4, recursos: { inspiracao: 4 } }); B.descansa(u, 'curto'); eq('inspiração antes do 5º', u.rec.inspiracao, 0);
console.log(n + ' contas conferidas');
if (erros.length) { erros.forEach(function (e) { console.log('ERR ' + e) }); process.exit(1) }
console.log('blocos ok');
