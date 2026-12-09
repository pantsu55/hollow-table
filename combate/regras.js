/* ======================================================================
   Regras de D&D 5e para o mapa tático (sem desenho, sem 3D): dados, fichas
   de exemplo (nível 5 e SRD), magias, alcance, movimento pela grade.
   Grade: 1 casa = 1,5 m (5 pés); diagonal alternada 5-10-5 (variante do
   Livro do Mestre); 1 nível de altura = 0,75 m (2,5 pés).
   ====================================================================== */
var R5 = (function () {
'use strict';
var PE_CASA = 5, PE_NIVEL = 2.5;
function m(ft) { return String(Math.round(ft * 0.3 * 10) / 10).replace('.', ',') + ' m' }   /* 5 pés = 1,5 m */
function d(n) { return 1 + Math.floor(Math.random() * n) }
function mod(v) { return Math.floor((v - 10) / 2) }
function sinal(n) { return n >= 0 ? '+' + n : '' + n }

/* "2d6+3", "1d8+4+1d6", "8d6" -> { termos: [{n, f}], mod } */
function expr(s) {
  var t = [], k = 0;
  String(s).replace(/\s/g, '').split(/(?=[+-])/).forEach(function (p) {
    var mm = p.match(/^([+-]?)(\d*)d(\d+)$/);
    if (mm) t.push({ n: (mm[1] === '-' ? -1 : 1) * (+mm[2] || 1), f: +mm[3] });
    else if (p) k += +p;
  });
  return { termos: t, mod: k };
}
function textoExpr(e) {
  var s = e.termos.map(function (t) { return Math.abs(t.n) + 'd' + t.f }).join('+');
  if (e.mod) s += sinal(e.mod);
  return s || String(e.mod);
}
/* rola uma expressão; crit dobra os dados (não o modificador) */
function rolar(s, crit) {
  var e = typeof s === 'string' ? expr(s) : s, faces = [], soma = e.mod;
  e.termos.forEach(function (t) {
    var n = Math.abs(t.n) * (crit ? 2 : 1);
    for (var i = 0; i < n; i++) { var v = d(t.f); faces.push({ f: t.f, v: v }); soma += t.n < 0 ? -v : v }
  });
  return { faces: faces, mod: e.mod, total: Math.max(0, soma), texto: textoExpr(e) };
}
/* d20 com vantagem (1), desvantagem (-1) ou normal (0) */
function d20(vant) {
  var a = d(20), b = vant ? d(20) : null, v = a;
  if (vant > 0) v = Math.max(a, b); else if (vant < 0) v = Math.min(a, b);
  return { dados: b == null ? [a] : [a, b], v: v };
}
/* chance de d20 + bonus >= alvo, com 1 sempre falha e 20 sempre acerta quando ataque */
function chance(bonus, alvo, vant, ataque) {
  var p = 0;
  for (var r = 1; r <= 20; r++) {
    var ok = ataque ? (r === 20 || (r !== 1 && r + bonus >= alvo)) : (r + bonus >= alvo);
    if (ok) p++;
  }
  p /= 20;
  if (vant > 0) return 1 - (1 - p) * (1 - p);
  if (vant < 0) return p * p;
  return p;
}

/* ---------------------------------------------------------------- fichas */
var ATR = ['for', 'des', 'con', 'int', 'sab', 'car'];
var NOME_ATR = { for: 'Força', des: 'Destreza', con: 'Constituição', int: 'Inteligência', sab: 'Sabedoria', car: 'Carisma' };
var FICHAS = {
  zarek: {
    nome: 'Zarek', classe: 'Guerreiro 5 · tiefling', time: 'a', nivel: 5, pv: 49, ca: 17, desloc: 30,
    atr: { for: 16, des: 12, con: 16, int: 11, sab: 12, car: 14 }, prof: 3, salv: ['for', 'con'],
    per: { atletismo: 6, acrobacia: 1, furtividade: 1, percepcao: 4 },
    pericias: ['atletismo', 'intimidacao', 'percepcao', 'sobrevivencia'],
    armas: [{ id: 'machado', nome: 'Machado de Batalha', alcance: 5, ataque: 6, dano: '1d10+3', tipo: 'cortante', anim: 'corpo' }],
    extra: 2, resist: ['fogo'], recursos: { folego: 1, surto: 1, pocao: 1 },
    bonus: ['folego'], livres: ['surto'],
    texto: 'Ataque Extra; Retomar o Fôlego; Surto de Ação. Resistência a fogo.'
  },
  vesh: {
    nome: 'Vesh', classe: 'Ladina 5 · ladra', time: 'a', fem: 1, nivel: 5, pv: 38, ca: 16, desloc: 30,
    atr: { for: 10, des: 18, con: 14, int: 12, sab: 12, car: 14 }, prof: 3, salv: ['des', 'int'],
    per: { atletismo: 3, acrobacia: 7, furtividade: 10, percepcao: 4 },
    pericias: ['acrobacia', 'atletismo', 'enganacao', 'furtividade', 'investigacao', 'percepcao', 'prestidigitacao'], especialista: ['furtividade', 'prestidigitacao'],
    armas: [{ id: 'rapieira', nome: 'Rapieira', alcance: 5, ataque: 7, dano: '1d8+4', tipo: 'perfurante', anim: 'corpo', sutil: 1 }],
    furtivo: '3d6', esquivaSobrenatural: 1, escaladaLadra: 1, recursos: { pocao: 1 },
    bonus: ['astuta_disparada', 'astuta_desengajar', 'astuta_esconder', 'pocao_bonus'],
    texto: 'Ataque Furtivo 3d6; Ação Ardilosa; Esquiva Sobrenatural; Mãos Rápidas (poção como ação bônus); escalar não custa movimento extra.'
  },
  ilyra: {
    nome: 'Ilyra', classe: 'Maga 5 · alta elfa', time: 'a', fem: 1, nivel: 5, pv: 32, ca: 15, desloc: 30,
    atr: { for: 8, des: 14, con: 14, int: 18, sab: 12, car: 10 }, prof: 3, salv: ['int', 'sab'],
    per: { atletismo: -1, acrobacia: 2, furtividade: 2, percepcao: 4 },
    pericias: ['arcanismo', 'historia', 'intuicao', 'investigacao', 'percepcao'],
    armas: [{ id: 'cajado', nome: 'Cajado', alcance: 5, ataque: 2, dano: '1d8-1', tipo: 'contundente', anim: 'corpo' }],
    conjurador: { atr: 'int', cd: 15, ataque: 7 }, espacos: { 1: 4, 2: 3, 3: 2 },
    magias: ['raio-fogo', 'raio-gelo', 'toque-chocante', 'misseis', 'sono', 'passos-longos', 'recuo', 'passo-nebuloso', 'raio-ardente', 'patas-aranha', 'bola-fogo', 'voo', 'velocidade'],
    recursos: { pocao: 1 }, texto: 'Armadura Arcana já conjurada (CA 15). CD 15, ataque mágico +7.'
  },
  senna: {
    nome: 'Senna', classe: 'Patrulheira 5 · elfa da floresta', time: 'a', fem: 1, mascara: 1, nivel: 5, pv: 44, ca: 16, desloc: 35,
    atr: { for: 12, des: 18, con: 14, int: 10, sab: 14, car: 8 }, prof: 3, salv: ['for', 'des'],
    per: { atletismo: 4, acrobacia: 4, furtividade: 7, percepcao: 5 },
    pericias: ['atletismo', 'furtividade', 'natureza', 'percepcao', 'sobrevivencia'],
    armas: [{ id: 'arco', nome: 'Arco Longo', distancia: [150, 600], ataque: 9, dano: '1d8+4', tipo: 'perfurante', anim: 'tiro', tiro: 'flecha' }],
    extra: 2, colosso: '1d8', conjurador: { atr: 'sab', cd: 13, ataque: 5 }, espacos: { 1: 4, 2: 2 },
    magias: ['marca', 'passos-longos', 'curar'], recursos: { pocao: 1 },
    texto: 'Ataque Extra; Estilo Arquearia (+2 com arco, já somado); Matador de Colossos +1d8; Máscara da Natureza (pode se esconder ao lado de uma árvore, mesmo à vista).'
  },
  pip: {
    nome: 'Pip', classe: 'Clérigo 5 · domínio da Vida', time: 'a', nivel: 5, pv: 38, ca: 16, desloc: 30,
    atr: { for: 14, des: 10, con: 14, int: 10, sab: 18, car: 12 }, prof: 3, salv: ['sab', 'car'],
    per: { atletismo: 2, acrobacia: 0, furtividade: 0, percepcao: 4 },
    pericias: ['intuicao', 'medicina', 'persuasao', 'religiao'],
    armas: [{ id: 'maca', nome: 'Maça', alcance: 5, ataque: 5, dano: '1d6+2', tipo: 'contundente', anim: 'corpo' }],
    conjurador: { atr: 'sab', cd: 15, ataque: 7 }, espacos: { 1: 4, 2: 3, 3: 2 }, discipuloVida: 1,
    magias: ['chama-sagrada', 'poupar', 'bencao', 'curar', 'palavra', 'raio-guia', 'imobilizar', 'palavra-massa'],
    recursos: { pocao: 1, canalizar: 1 }, acoesExtras: ['expulsar'],
    texto: 'Discípulo da Vida (+2 + círculo nas curas); Canalizar Divindade: Expulsar Mortos-Vivos (destrói até ND 1/2).'
  },
  goblin: {
    nome: 'Goblin', classe: 'Humanoide pequeno (goblinoide) · ND 1/4', time: 'b', pv: 7, ca: 15, desloc: 30, humanoide: 1,
    atr: { for: 8, des: 14, con: 10, int: 10, sab: 8, car: 8 }, prof: 2, salv: [],
    per: { atletismo: -1, acrobacia: 2, furtividade: 6, percepcao: -1 },
    armas: [{ id: 'cimitarra', nome: 'Cimitarra', alcance: 5, ataque: 4, dano: '1d6+2', tipo: 'cortante', anim: 'corpo' }],
    bonus: ['agil_desengajar', 'agil_esconder'], texto: 'Fuga Ágil: desengajar ou esconder como ação bônus.'
  },
  zumbi: {
    nome: 'Zumbi', classe: 'Morto-vivo médio · ND 1/4', time: 'b', pv: 22, ca: 8, desloc: 20, mortoVivo: 1, nd: 0.25,
    atr: { for: 13, des: 6, con: 16, int: 3, sab: 6, car: 5 }, prof: 2, salv: ['sab'],
    per: { atletismo: 1, acrobacia: -2, furtividade: -2, percepcao: -2 },
    armas: [{ id: 'pancada', nome: 'Pancada', alcance: 5, ataque: 3, dano: '1d6+1', tipo: 'contundente', anim: 'corpo' }],
    imune: ['veneno'], fortitude: 1, texto: 'Fortitude dos Mortos-Vivos; imune a veneno.'
  },
  rask: {
    nome: 'Capitão Rask', classe: 'Capitão bandido · ND 2', time: 'b', pv: 65, ca: 15, desloc: 30, humanoide: 1,
    atr: { for: 15, des: 16, con: 14, int: 14, sab: 11, car: 14 }, prof: 2, salv: ['for', 'des', 'sab'],
    per: { atletismo: 4, acrobacia: 3, furtividade: 3, percepcao: 0 },
    armas: [{ id: 'besta', nome: 'Besta Leve', distancia: [80, 320], ataque: 5, dano: '1d8+3', tipo: 'perfurante', anim: 'tiro', tiro: 'flecha' },
            { id: 'cimitarra', nome: 'Cimitarra', alcance: 5, ataque: 5, dano: '1d6+3', tipo: 'cortante', anim: 'tiro' }],
    extra: 2, aparar: 1, texto: 'Ataques Múltiplos (2); Aparar: +2 de CA contra um ataque corpo a corpo (reação).'
  }
};
Object.keys(FICHAS).forEach(function (k) { var f = FICHAS[k]; f.id = k; f.salvBonus = {}; ATR.forEach(function (a) { f.salvBonus[a] = mod(f.atr[a]) + (f.salv.indexOf(a) >= 0 ? f.prof : 0) }); f.ini = mod(f.atr.des); f.pp = 10 + (f.per.percepcao || 0) });

/* --------------------------------------------------------------- magias
   alvo: 'inimigo' | 'aliado' (inclui a si) | 'si' | 'ponto' (área) | 'casa' (teleporte) | 'aliados' (vários)
   tempo: 'acao' | 'bonus'; alcance em pés (0 = toque = 5 pés) */
var MAGIAS = {
  'raio-fogo': { nome: 'Raio de Fogo', en: 'Fire Bolt', circ: 0, tempo: 'acao', alcance: 120, alvo: 'inimigo', ataque: 'dist', dano: '2d10', tipo: 'fogo', tiro: 'fogo', incendeia: 'alvo' },
  'raio-gelo': { nome: 'Raio de Gelo', en: 'Ray of Frost', circ: 0, tempo: 'acao', alcance: 60, alvo: 'inimigo', ataque: 'dist', dano: '2d8', tipo: 'frio', tiro: 'gelo', lento: 10 },
  'toque-chocante': { nome: 'Toque Chocante', en: 'Shocking Grasp', circ: 0, tempo: 'acao', alcance: 5, alvo: 'inimigo', ataque: 'corpo', dano: '2d8', tipo: 'elétrico', semReacao: 1, impacto: 'choque' },
  'misseis': { nome: 'Mísseis Mágicos', en: 'Magic Missile', circ: 1, tempo: 'acao', alcance: 120, alvo: 'inimigo', misseis: 3, dano: '1d4+1', tipo: 'energia', tiro: 'magia' },
  'sono': { nome: 'Sono', en: 'Sleep', circ: 1, tempo: 'acao', alcance: 90, alvo: 'ponto', raio: 20, sono: '5d8' },
  'passos-longos': { nome: 'Passos Longos', en: 'Longstrider', circ: 1, tempo: 'acao', alcance: 5, alvo: 'aliado', efeito: 'passos' },
  'recuo': { nome: 'Recuo Acelerado', en: 'Expeditious Retreat', circ: 1, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, efeito: 'recuo' },
  'passo-nebuloso': { nome: 'Passo Nebuloso', en: 'Misty Step', circ: 2, tempo: 'bonus', alcance: 30, alvo: 'casa', efeito: 'teleporte' },
  'raio-ardente': { nome: 'Raio Ardente', en: 'Scorching Ray', circ: 2, tempo: 'acao', alcance: 120, alvo: 'inimigo', ataque: 'dist', raios: 3, dano: '2d6', tipo: 'fogo', tiro: 'fogo' },
  'patas-aranha': { nome: 'Patas de Aranha', en: 'Spider Climb', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, efeito: 'aranha' },
  'bola-fogo': { nome: 'Bola de Fogo', en: 'Fireball', circ: 3, tempo: 'acao', alcance: 150, alvo: 'ponto', raio: 20, salv: 'des', dano: '8d6', tipo: 'fogo', metade: 1, incendeia: 'area' },
  'voo': { nome: 'Voo', en: 'Fly', circ: 3, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, efeito: 'voo' },
  'velocidade': { nome: 'Velocidade', en: 'Haste', circ: 3, tempo: 'acao', alcance: 30, alvo: 'aliado', conc: 1, efeito: 'velocidade' },
  'chama-sagrada': { nome: 'Chama Sagrada', en: 'Sacred Flame', circ: 0, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'des', dano: '2d8', tipo: 'radiante' },
  'poupar': { nome: 'Poupar os Moribundos', en: 'Spare the Dying', circ: 0, tempo: 'acao', alcance: 5, alvo: 'aliado', efeito: 'estabilizar', soCaido: 1 },
  'bencao': { nome: 'Bênção', en: 'Bless', circ: 1, tempo: 'acao', alcance: 30, alvo: 'aliados', max: 3, conc: 1, efeito: 'bencao' },
  'curar': { nome: 'Curar Ferimentos', en: 'Cure Wounds', circ: 1, tempo: 'acao', alcance: 5, alvo: 'aliado', cura: '1d8' },
  'palavra': { nome: 'Palavra Curativa', en: 'Healing Word', circ: 1, tempo: 'bonus', alcance: 60, alvo: 'aliado', cura: '1d4' },
  'raio-guia': { nome: 'Raio Guia', en: 'Guiding Bolt', circ: 1, tempo: 'acao', alcance: 120, alvo: 'inimigo', ataque: 'dist', dano: '4d6', tipo: 'radiante', tiro: 'luz', guia: 1 },
  'imobilizar': { nome: 'Imobilizar Pessoa', en: 'Hold Person', circ: 2, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'sab', conc: 1, efeito: 'paralisado', soHumanoide: 1 },
  'palavra-massa': { nome: 'Palavra Curativa em Massa', en: 'Mass Healing Word', circ: 3, tempo: 'bonus', alcance: 60, alvo: 'aliados', max: 6, cura: '1d4' },
  'marca': { nome: 'Marca do Caçador', en: "Hunter's Mark", circ: 1, tempo: 'bonus', alcance: 90, alvo: 'inimigo', conc: 1, efeito: 'marca' }
};
Object.keys(MAGIAS).forEach(function (k) { MAGIAS[k].id = k });

/* ------------------------------------------------------------- distância
   diagonais alternadas: a 1ª custa 1 casa, a 2ª custa 2, e assim por diante */
function dist(ax, az, bx, bz) { var dx = Math.abs(ax - bx), dz = Math.abs(az - bz); return Math.max(dx, dz) + Math.floor(Math.min(dx, dz) / 2) }
function distPes(a, b) { return dist(a.x, a.z, b.x, b.z) * PE_CASA }
/* alcance em 3D: a diferença de altura conta como distância também */
function distPes3(a, b, ha, hb) { var h = Math.abs(ha - hb) * PE_NIVEL, p = distPes(a, b); return Math.max(p, h) + Math.floor(Math.min(p, h) / 10) * 5 }
function adjacente(a, b, ha, hb) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) <= 1 && Math.abs(ha - hb) * PE_NIVEL <= 5 + 1e-6 && !(a.x === b.x && a.z === b.z) }

/* ----------------------------------------------------------- escalada etc.
   subir 1 nível (0,75 m): passo normal; 2 ou mais: escalar (teste de Atletismo,
   custa 1 casa a mais a cada 1,5 m, menos com Patas de Aranha ou para a ladra);
   descer até 3 níveis: normal; 4 ou mais (3 m): queda, 1d6 a cada 3 m. */
function cdEscalada(niv) { return Math.min(20, 10 + 2 * Math.max(0, Math.ceil(niv - 1e-6) - 2)) }

/* caminhos a partir de (x, z): Dijkstra por (casa, paridade da diagonal), preferindo
   menos testes e depois menor custo. info(x, z) -> {h, andar, agua, dificil, obstaculo};
   ocup(x, z) -> unidade ou null; u: {x, z, time, mov, voa, aranha, ladra, nada}.
   Devolve { 'x,z': {custo, testes, queda, ant, passo} } */
function caminhos(u, info, ocup, W, H) {
  var best = {}, out = {}, fila = [];
  /* um rótulo por número de testes e de casas em chamas: não perde casas */
  function chave(x, z, p, t, f) { return x + ',' + z + ',' + p + ',' + Math.min(t, 4) + ',' + Math.min(f || 0, 3) }
  /* prefere menos testes, depois menos fogo (dá a volta se couber no deslocamento), depois o mais curto */
  /* no empate, menos diagonais: o caminho reto (inclusive por dentro de um aliado) ganha do desvio */
  function melhor(a, b) { return a.testes !== b.testes ? a.testes < b.testes : a.fogo !== b.fogo ? a.fogo < b.fogo : a.custo !== b.custo ? a.custo < b.custo : a.diag < b.diag }
  var ini = { x: u.x, z: u.z, p: 0, custo: 0, testes: 0, fogo: 0, queda: 0, diag: 0, ant: null, passo: null };
  best[chave(u.x, u.z, 0, 0, 0)] = ini; fila.push(ini);
  while (fila.length) {
    var mi = 0; for (var i = 1; i < fila.length; i++) if (melhor(fila[i], fila[mi])) mi = i;
    var c = fila.splice(mi, 1)[0];
    if (best[chave(c.x, c.z, c.p, c.testes, c.fogo)] !== c) continue;
    var k2 = c.x + ',' + c.z; if (!out[k2] || melhor(c, out[k2])) out[k2] = c;
    var ta = info(c.x, c.z);
    for (var dx = -1; dx <= 1; dx++) for (var dz = -1; dz <= 1; dz++) {
      if (!dx && !dz) continue;
      var nx = c.x + dx, nz = c.z + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
      var tb = info(nx, nz); if (tb.obstaculo || (!tb.andar && !tb.agua && !u.voa)) continue;
      var diag = dx && dz;
      if (diag) {   /* não corta canto: as duas casas do lado precisam deixar passar */
        var s1 = info(c.x + dx, c.z), s2 = info(c.x, c.z + dz), top = Math.max(ta.h, tb.h) + 1;
        if (s1.obstaculo || s2.obstaculo || s1.h > top || s2.h > top) continue;
      }
      /* criatura na casa: inimigo bloqueia; aliado deixa passar (não parar), e a casa dele
         conta como terreno difícil (Livro do Jogador 2014; não soma com outro terreno difícil) */
      var o = ocup(nx, nz), ot = o ? (o.time || o.team) : null; if (o && ot !== u.time) continue;
      var aliado = !!o;
      var base = diag ? (c.p ? 2 : 1) : 1, np = diag ? 1 - c.p : c.p, teste = null, queda = 0, extra = 0;
      if (u.voa) { if (aliado) base *= 2 }
      else {
        if (tb.agua && !u.nada) base *= 2;
        else if (tb.dificil || aliado) base *= 2;
        var dh = tb.h - ta.h;
        if (dh > 1 + 1e-6) {
          if (!u.aranha && !u.ladra) extra = Math.ceil(dh * PE_NIVEL / PE_CASA - 1e-6);
          if (!u.aranha) teste = { per: 'atletismo', cd: cdEscalada(dh), niv: dh };
        } else if (dh < -3 - 1e-6) queda = Math.floor(-dh * PE_NIVEL / 10 + 1e-6);
      }
      var custo = c.custo + base + extra; if (custo > u.mov) continue;
      var fogo = tb.fogo && !u.voa ? 1 : 0;   /* casa em chamas: dá para passar, mas queima (1d10) */
      var n = { x: nx, z: nz, p: np, custo: custo, testes: c.testes + (teste ? 1 : 0), fogo: c.fogo + fogo, queda: c.queda + queda, diag: c.diag + (diag ? 1 : 0), ant: c, passo: { teste: teste, queda: queda, fogo: fogo, custo: base + extra, aliado: aliado } };
      var kk = chave(nx, nz, np, n.testes, n.fogo), b = best[kk];
      if (!b || n.custo < b.custo || (n.custo === b.custo && n.diag < b.diag)) { best[kk] = n; fila.push(n) }
    }
  }
  delete out[u.x + ',' + u.z];
  for (var k in out) { var p = k.split(','), oc = ocup(+p[0], +p[1]); if (oc && oc !== u) delete out[k] }   /* não termina em casa ocupada */
  return out;
}
function rota(no) { var r = []; while (no && no.ant) { r.unshift(no); no = no.ant } return r }

return { d: d, mod: mod, sinal: sinal, expr: expr, textoExpr: textoExpr, rolar: rolar, d20: d20, chance: chance, m: m,
  FICHAS: FICHAS, MAGIAS: MAGIAS, ATR: ATR, NOME_ATR: NOME_ATR, PE_CASA: PE_CASA, PE_NIVEL: PE_NIVEL,
  dist: dist, distPes: distPes, distPes3: distPes3, adjacente: adjacente, cdEscalada: cdEscalada, caminhos: caminhos, rota: rota };
})();
if (typeof module !== 'undefined') module.exports = R5;
