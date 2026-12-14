/* Miniaturas montadas com as peças do editor de miniatura do app (etapa 5b).
   As peças (PECAS, gerado por pecas.py a partir de sprites/tactics do main) e as constantes abaixo
   (copiadas do tactics.js do main: manter iguais) montam o boneco na mesma ordem de camadas e com a
   mesma troca de cores do editor. MINI5.folha(c, comMagia) devolve uma folha no formato de folhas.js
   (linhas parado, andando, ataque, dano, caído e conjurar; DL e UL), pronta para a unidade.
   MINI5.padrao(cfg, fi) diz o visual de uma ficha: raça (peças e pele), classe (roupa e cabeça) e a
   arma principal; cfg.mini guarda o que foi mudado no Trocar personagem. */
var MINI5 = (function () {
'use strict';
  const SETS = [['guerreira', 'Feminino'], ['guerreiro', 'Masculino']];
  const ARMAS = [['nenhuma', 'Nenhuma'], ['espada', 'Espada'], ['machado', 'Machado'], ['maca', 'Maça'], ['cajado', 'Cajado'], ['arco', 'Arco'], ['besta', 'Besta'], ['pistola', 'Pistola']];
  const RANGED = { arco: 1, besta: 1, pistola: 1 };
  const DIRS = ['DL', 'DR', 'UR', 'UL'];   // sentido horário visto de cima
  /* paletas: 5 tons, do mais escuro ao mais claro (null = cor original do desenho) */
  const PELES = [
    ['clara', 'Clara', null], ['palida', 'Pálida', ['8a5a50', 'c8968a', 'e8bcae', 'f6dccf', 'fff0e6']],
    ['morena', 'Morena', ['5a3424', '8f5a3c', 'b97a52', 'd49a6c', 'e6b487']], ['marrom', 'Marrom', ['3e2418', '6b4028', '8f5a38', 'ad7448', 'c48d5e']],
    ['escura', 'Escura', ['24140e', '3e2418', '5a3622', '74482e', '8c5c3c']],
    ['verde', 'Verde', ['2c4020', '4a6630', '6a8a40', '8aa858', 'a8c474']], ['cinza', 'Cinza', ['3a4040', '5c6664', '7e8a86', '9eaaa4', 'bcc6c0']],
    ['vermelha', 'Vermelha', ['4e0e12', '86181c', 'b8262a', 'd8443c', 'ee6a56']], ['roxa', 'Roxa', ['3a2048', '5c3470', '7e4c94', '9c68b0', 'b888c8']],
    ['azulada', 'Azulada', ['2a3458', '405088', '5a70b0', '7890c8', '98acdc']]
  ];
  const CABELOS = [
    ['castanho', 'Castanho', null], ['preto', 'Preto', ['0e0d12', '1c1a20', '2a2730', '3a3642', '4c4756']],
    ['loiro', 'Loiro', ['5a3e18', '8a6428', 'b48c3c', 'd4b058', 'ecd080']], ['ruivo', 'Ruivo', ['4a160c', '7a2814', 'a83c1c', 'c8582a', 'e07a3e']],
    ['branco', 'Branco', ['5a5660', '8a8690', 'b4b0ba', 'd4d2da', 'eeeef2']], ['azul', 'Azul', ['141c3c', '23306a', '34489a', '4c64c0', '7088dc']],
    ['roxo', 'Roxo', ['24143a', '3c2260', '583488', '7448a8', '9468c8']], ['verde', 'Verde', ['142a1c', '1f4430', '2e6044', '42805a', '62a078']]
  ];
  /* cor do tecido da roupa ('' = a cor do desenho): troca só a cor principal de cada roupa */
  const TECIDOS = [   // 7 tons (contorno ... brilho); a bolinha mostra o 4º, a base
    ['', 'Original', null], ['vermelho', 'Vermelho', ['300810', '520c1b', '7a1424', 'a3212b', 'c44039', 'dd654f', 'f19170']],
    ['azul', 'Azul', ['131433', '1d2655', '243b79', '2b559f', '3975c2', '5497d9', '7cbcec']], ['verde', 'Verde', ['001f12', '00361b', '0b5022', '2a6b28', '508836', '79a54b', 'a5c569']],
    ['roxo', 'Roxo', ['1a1133', '301a51', '4a2870', '6a3b91', '8c56ad', 'af75c0', 'd49ad1']], ['preto', 'Preto', ['05050a', '0b0d13', '13161d', '1d222a', '2a313a', '3b434c', '525c64']],
    ['branco', 'Branco', ['2a2d39', '7b808d', 'a5abb5', 'cfd5dc', 'e0e5e9', 'f3f2ed', 'fdfcf8']], ['marrom', 'Marrom', ['210e08', '381b0f', '502a15', '6b3d1e', '84532c', '9e6f42', 'b79060']],
    ['cinza', 'Cinza', ['13161c', '282b32', '3d434b', '575e67', '737b84', '909aa2', 'b3bcc3']], ['amarelo', 'Amarelo', ['47230c', '6d3d0a', '925b00', 'b37e00', 'cea116', 'e1c34b', 'f0e07f']],
    ['rosa', 'Rosa', ['360e24', '601f3e', '8c3458', 'b74e71', 'd77089', 'ee939e', 'ffb8b5']]
  ];
  /* raças: camadas extras e a pele sugerida ao escolher */
  const RACAS = [
    ['humano', 'Humano', [], null], ['elfo', 'Elfo', ['orelha_elfo'], null], ['meio-elfo', 'Meio-elfo', ['orelha_elfo'], null],
    ['orc', 'Orc', ['orelha_orc', 'presas'], 'verde'], ['meio-orc', 'Meio-orc', ['presas'], 'cinza'], ['tiefling', 'Tiefling', ['chifres'], 'vermelha']
  ];
  /* penteados por corpo ('' = o cabelo original de cada corpo) */
  const PENTS = {   // 'careca': sem camada de cabelo
    guerreira: [['', 'Rabo de cavalo'], ['hime', 'Hime cut'], ['hime2', 'Hime cut reto'], ['chanel', 'Chanel'], ['joaozinho', 'Joãozinho'], ['tiara', 'Trança tiara'], ['solto', 'Longo solto'], ['rabobaixo', 'Rabo baixo'], ['ondulado', 'Ondulado'], ['rabotranca', 'Rabo com trança']],
    guerreiro: [['', 'Clássico'], ['careca', 'Careca'], ['raspado', 'Raspado'], ['franja', 'Franja de lado'], ['topete', 'Topete para trás'], ['espetado', 'Espetado'], ['espetadocima', 'Espetado para cima'], ['espetadolado', 'Espetado de lado'], ['espetadofranja', 'Espetado com franja'], ['rabobaixo', 'Rabo baixo'], ['solto', 'Longo solto'], ['ombro', 'No ombro'], ['rabotranca', 'Rabo com trança']]
  };
  /* roupas por corpo ('' = a armadura de guerreiro) */
  const ROUPAS = {   // roupa do corpo; "Cor da roupa" troca só o tecido
    guerreira: [['', 'Armadura'], ['maga', 'Maga (corpete)'], ['maga2', 'Maga (vestido longo)'], ['maga3', 'Bruxa'], ['clerigo', 'Clériga'], ['ladino', 'Ladina (couro)'], ['ladino2', 'Ladina (corpete)'], ['ranger', 'Ranger'], ['bardo', 'Barda']],
    guerreiro: [['', 'Armadura'], ['mago', 'Mago'], ['clerigo', 'Clérigo'], ['ranger', 'Ranger'], ['ladino', 'Ladino'], ['bardo', 'Bardo']]
  };
  /* chapéus (no lugar do elmo): o feltro troca com a "Cor da roupa"; o cabelo aparece só por baixo da aba */
  const CHAPEUS = [['mago', 'Chapéu de mago'], ['bardo', 'Chapéu de bardo'], ['mascara', 'Máscara de bandido']];
  const ROSTO = ['mascara'];   // peças do rosto: o cabelo fica inteiro e passa por cima delas (de costas, o nó vai por cima do cabelo)
  const DEF = { set: 'guerreira', raca: 'humano', elmo: false, arma: 'espada', pele: 'clara', cabelo: 'castanho', pent: '', roupa: '', tecido: '', chapeu: '' };

const P = window.PECAS, Fq = P.frame, imgs = {}, tints = {}, cmaps = {}, folhas = {};
function norm(c) {
  c = Object.assign({}, DEF, c || {});
  if (!SETS.some(function (s) { return s[0] === c.set; })) c.set = DEF.set;
  if (!ARMAS.some(function (a) { return a[0] === c.arma; })) c.arma = DEF.arma;
  if (!PELES.some(function (a) { return a[0] === c.pele; })) c.pele = DEF.pele;
  if (!CABELOS.some(function (a) { return a[0] === c.cabelo; })) c.cabelo = DEF.cabelo;
  if (!TECIDOS.some(function (a) { return a[0] === c.tecido; })) c.tecido = '';
  if (!RACAS.some(function (a) { return a[0] === c.raca; })) c.raca = DEF.raca;
  if (!(PENTS[c.set] || []).some(function (a) { return a[0] === c.pent; })) c.pent = '';
  if (!(ROUPAS[c.set] || []).some(function (a) { return a[0] === c.roupa; })) c.roupa = '';
  if (c.elmo || !CHAPEUS.some(function (a) { return a[0] === c.chapeu; })) c.chapeu = '';
  return { set: c.set, raca: c.raca, elmo: !!c.elmo, arma: c.arma, pele: c.pele, cabelo: c.cabelo, pent: c.pent, roupa: c.roupa, tecido: c.tecido, chapeu: c.chapeu };
}
/* carrega as tiras de todas as camadas (data URL) uma vez, antes da batalha */
function carrega(pronto) {
  var L = [];
  Object.keys(P.sets).forEach(function (st) { Object.keys(P.sets[st].camadas).forEach(function (l) { L.push([st, l]) }) });
  var falta = L.length; if (!falta) { pronto(); return }
  L.forEach(function (x) { var im = new Image(); im.onload = im.onerror = function () { if (--falta === 0) pronto() }; im.src = P.sets[x[0]].camadas[x[1]]; imgs[x[0] + '/' + x[1]] = im });
}
function colorMap(set, kind, v) {
  const k = set + '/' + kind + '/' + v;
  if (!cmaps[k]) {
    const s = (((P.cores || {})[set] || {})[kind] || {})[v] || '', m = new Map();
    for (let i = 0; i + 12 <= s.length; i += 12) m.set(parseInt(s.substr(i, 6), 16), parseInt(s.substr(i + 6, 6), 16));
    cmaps[k] = m;
  }
  return cmaps[k];
}
/* troca pura de cores (pele, cabelo, tecido), como no tactics.js; os quadros de clarão do dano ficam como estão */
function tinted(set, l, kind, v) {
  const k = set + '/' + l + '~' + v;
  if (tints[k]) return tints[k];
  const base = imgs[set + '/' + l];
  const cv = document.createElement('canvas'); cv.width = base.naturalWidth; cv.height = base.naturalHeight;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(base, 0, 0);
  const id = ctx.getImageData(0, 0, cv.width, cv.height), d = id.data, W = cv.width;
  const map = colorMap(set, kind, v), fl = ((P.sets[set] || {}).clarao || {})[l] || [], skip = {};
  fl.forEach(function (i) { skip[i] = 1; });
  for (let p = 0, q = 0; p < d.length; p += 4, q++) {
    if (!d[p + 3]) continue;
    if (fl.length && skip[Math.floor((q % W) / Fq)]) continue;
    const t = map.get((d[p] << 16) | (d[p + 1] << 8) | d[p + 2]);
    if (t !== undefined) { d[p] = t >> 16; d[p + 1] = (t >> 8) & 255; d[p + 2] = t & 255; }
  }
  ctx.putImageData(id, 0, 0);
  return (tints[k] = cv);
}
function layerImg(c, l) {
  const kind = ((P.sets[c.set] || {}).tinge || {})[l];
  const v = kind === 'pele' ? (c.pele !== 'clara' ? c.pele : null) : kind === 'cabelo' ? (c.cabelo !== 'castanho' ? c.cabelo : null)
    : kind && (kind.indexOf('roupa') === 0 || kind.indexOf('chapeu') === 0) ? (c.tecido || null) : null;
  return v ? tinted(c.set, l, kind, v) : imgs[c.set + '/' + l];
}
/* a ordem das camadas é a do tactics.js (layersFor) */
function layersFor(c) {
  const have = Object.keys((P.sets[c.set] || {}).camadas || {});
  const ex = (RACAS.filter(function (r) { return r[0] === c.raca; })[0] || RACAS[0])[2];
  const has = function (x) { return ex.indexOf(x) >= 0; };
  const L = c.pent ? ['cabelo_' + c.pent + '_tras', 'corpo', 'corpo_fixo'] : ['corpo', 'corpo_fixo'];
  const ch = c.elmo ? '' : (c.chapeu || '');
  const ro = ROSTO.indexOf(ch) >= 0;
  if (has('presas') && !ro) L.push('presas');
  const R = c.roupa ? 'roupa_' + c.roupa : 'roupa';
  L.push(R, R + '_fixo', R + '_pele');
  const cob = c.elmo ? '_elmo' : ch && !ro ? '_' + ch : '';
  if (ro) L.push('chapeu_' + ch, 'chapeu_' + ch + '_fixo');
  if (c.pent) L.push('cabelo_' + c.pent + cob);
  else L.push('cabelo' + cob, 'cabelo' + cob + '_pele', 'cabelo' + cob + '_fixo');
  if (ro) L.push('chapeu_' + ch + '_costas', 'chapeu_' + ch + '_costas_fixo');
  L.push('corpo_frente', 'corpo_frente_fixo');
  L.push(R + '_pele_frente', R + '_frente', R + '_fixo_frente');
  const ears = ex.filter(function (x) { return x.indexOf('orelha_') === 0; });
  if (!c.elmo) ears.forEach(function (x) { L.push(x); });
  if (c.arma !== 'nenhuma') { L.push(c.arma, c.arma + '_pele'); if (!c.pent) L.push(c.arma + '_cabelo'); }
  else L.push('mao');
  if (c.elmo) { L.push('pele_elmo', 'elmo'); if (c.pent) L.push('elmo_p'); ears.forEach(function (x) { L.push(x + '_elmo' + (c.pent && have.indexOf(x + '_elmo_p') >= 0 ? '_p' : '')); }); }
  if (has('chifres')) L.push(c.elmo ? 'chifres_elmo' : 'chifres');
  if (ch && !ro) L.push('chapeu_' + ch, 'chapeu_' + ch + '_fixo');
  return L.filter(function (l) { return have.indexOf(l) >= 0; });
}
/* furo de 1 pixel: a cor mais escura em volta, como no tactics.js */
function fillHoles(ctx, F) {
  const id = ctx.getImageData(0, 0, F, F), d = id.data, src = new Uint8ClampedArray(d);
  let any = false;
  for (let y = 1; y < F - 1; y++) for (let x = 1; x < F - 1; x++) {
    const i = y * F + x;
    if (src[i * 4 + 3] || !src[(i - F) * 4 + 3] || !src[(i + F) * 4 + 3] || !src[(i - 1) * 4 + 3] || !src[(i + 1) * 4 + 3]) continue;
    let best = -1, bs = 1e9;
    [i - F, i + F, i - 1, i + 1].forEach(function (j) { const s = src[j * 4] + src[j * 4 + 1] + src[j * 4 + 2]; if (s < bs) { bs = s; best = j; } });
    d[i * 4] = src[best * 4]; d[i * 4 + 1] = src[best * 4 + 1]; d[i * 4 + 2] = src[best * 4 + 2]; d[i * 4 + 3] = 255; any = true;
  }
  if (any) ctx.putImageData(id, 0, 0);
}
/* animações do combate (folhas.js) e as do editor */
const DO = { idle: 'Idle', walk: 'Walk', atk: 'Attack', hurt: 'Hurt', ko: 'KO', cast: 'Cast' };
function folha(cfg, comMagia) {
  const c = norm(cfg), key = JSON.stringify(c) + (comMagia ? '+m' : '');
  if (folhas[key]) return folhas[key];
  const L = layersFor(c).map(function (l) { return layerImg(c, l); });
  const an = ANIMS.filter(function (a) { return a !== 'cast' || comMagia; });
  const src = {}, n = {}, dur = {};
  an.forEach(function (a) { const e = a === 'atk' && RANGED[c.arma] ? 'Shoot' : DO[a]; src[a] = e; n[a] = P.quadros[e].DL.length; dur[a] = P.dur[e].slice(); });
  const cols = Math.max.apply(null, an.map(function (a) { return n[a]; }));
  const cv = document.createElement('canvas'); cv.width = cols * Fq; cv.height = ANIMS.length * 2 * Fq;
  const g = cv.getContext('2d', { willReadFrequently: true }), q = document.createElement('canvas'); q.width = q.height = Fq;
  const gq = q.getContext('2d', { willReadFrequently: true });
  an.forEach(function (a) {
    const ai = ANIMS.indexOf(a);
    ['DL', 'UL'].forEach(function (dir, di) {
      P.quadros[src[a]][dir].forEach(function (pos, k) {
        gq.clearRect(0, 0, Fq, Fq);
        L.forEach(function (im) { gq.drawImage(im, pos * Fq, 0, Fq, Fq, 0, 0, Fq, Fq); });
        fillHoles(gq, Fq);
        g.drawImage(q, k * Fq, (ai * 2 + di) * Fq);
      });
    });
  });
  /* topo da cabeça (seta, números) no primeiro quadro parado de frente */
  const a0 = g.getImageData(0, 0, Fq, Fq).data; let top = 49;
  for (let y = 0; y < 49 && top === 49; y++) for (let x = 0; x < Fq; x++) if (a0[(y * Fq + x) * 4 + 3] > 100) { top = y; break; }
  const f = { n: n, dur: dur, top: top, por: [21, 13], mini: c };
  fatiaFolha(f, cv);
  return (folhas[key] = f);
}
/* vulto da Ilusão Menor (pedido do Gabriel, 14/12/2026): o corpo sem roupa, cabelo nem arma, todo branco
   (a sombra do desenho vira tons claros, para a forma continuar legível), nos quadros parados de frente */
function vulto(set) {
  const key = 'vulto/' + set; if (folhas[key]) return folhas[key];
  const have = Object.keys((P.sets[set] || {}).camadas || {});
  const L = ['corpo', 'corpo_fixo', 'corpo_frente', 'corpo_frente_fixo', 'mao'].filter(function (l) { return have.indexOf(l) >= 0; }).map(function (l) { return imgs[set + '/' + l]; });
  const q = P.quadros.Idle.DL.map(function (pos) {
    const cv = document.createElement('canvas'); cv.width = cv.height = Fq; const g = cv.getContext('2d', { willReadFrequently: true });
    L.forEach(function (im) { g.drawImage(im, pos * Fq, 0, Fq, Fq, 0, 0, Fq, Fq); });
    fillHoles(g, Fq);
    const id = g.getImageData(0, 0, Fq, Fq), d = id.data;
    for (let p = 0; p < d.length; p += 4) { if (!d[p + 3]) continue; const l = (d[p] * 3 + d[p + 1] * 6 + d[p + 2]) / 10, v = Math.round(150 + l * 105 / 255); d[p] = v; d[p + 1] = v; d[p + 2] = Math.min(255, v + 6); d[p + 3] = 255; }
    g.putImageData(id, 0, 0); return cv;
  });
  return (folhas[key] = { q: q, dur: P.dur.Idle.slice() });
}
/* visual padrão de uma ficha (decidido pelo Gabriel em 13/12/2026): a raça escolhe as peças e a pele
   sugerida do editor, a classe escolhe roupa e cabeça, a arma é a principal da ficha */
const RACA_ED = { elfo: 'elfo', meioelfo: 'meio-elfo', meioorc: 'meio-orc', orc: 'orc', tiferino: 'tiefling' };
function roupaDe(cls, set) {
  const f = set === 'guerreira';
  return { guerreiro: '', paladino: '', barbaro: '', artifice: '', clerigo: 'clerigo', mago: f ? 'maga2' : 'mago', feiticeiro: f ? 'maga2' : 'mago',
    bruxo: f ? 'maga3' : 'mago', ladino: 'ladino', monge: 'ladino', patrulheiro: 'ranger', druida: 'ranger', bardo: 'bardo' }[cls] || '';
}
function chapeuDe(cls) { return { mago: 'mago', feiticeiro: 'mago', bardo: 'bardo' }[cls] || ''; }
function armaDe(nome) {
  const n = String(nome || '').toLowerCase();
  if (/besta/.test(n)) return 'besta';
  if (/arco/.test(n)) return 'arco';
  if (/machad/.test(n)) return 'machado';
  if (/maça|martelo|mangual|picareta|clava|estrela/.test(n)) return 'maca';
  if (/bordão|cajado|lança|azagaia|tridente|alabarda|glaive/.test(n)) return 'cajado';
  if (/espada|adaga|rapieira|cimitarra|foice/.test(n)) return 'espada';
  return 'nenhuma';
}
function padrao(cfg, fi) {
  const m = (cfg && cfg.mini) || {}, set = m.set || (fi && !fi.fem ? 'guerreiro' : 'guerreira'), raca = RACA_ED[cfg.race] || 'humano';
  const r = RACAS.filter(function (x) { return x[0] === raca; })[0];
  const cab = m.cab != null ? m.cab : chapeuDe(cfg.cls);
  const arma = fi && fi.armas && fi.armas.length ? armaDe(fi.armas[0].nome) : 'nenhuma';
  return norm({ set: set, raca: raca, pele: m.pele || (r && r[3]) || 'clara', cabelo: m.cabelo || 'castanho', pent: m.pent || '',
    roupa: m.roupa != null ? m.roupa : roupaDe(cfg.cls, set), tecido: m.tecido || '', elmo: cab === 'elmo', chapeu: cab === 'elmo' ? '' : cab, arma: arma });
}
return { carrega: carrega, folha: folha, vulto: vulto, padrao: padrao, norm: norm, armaDe: armaDe,
  opts: { sets: SETS, peles: PELES, cabelos: CABELOS, tecidos: TECIDOS, pents: PENTS, roupas: ROUPAS, chapeus: CHAPEUS } };
})();
