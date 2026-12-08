/* Hollow Table · miniatura tática (sprite em camadas, estilo FFT)
   Carrega sprites/tactics/manifest.json e as camadas PNG; desenha qualquer <canvas data-tac='{"set":…}'> que estiver na página.
   Config salva na ficha (SH.tac): { set: 'guerreira'|'guerreiro', elmo: bool, chapeu: ''|'mago'|'bardo'|'mascara', arma: 'nenhuma'|'espada'|… }
   Uso: HTTac.open(cfg, onSave)  -> abre o editor (janela por cima da ficha)
        HTTac.draw(canvas, cfg, anim, dir, t) -> desenha um quadro (para o mapa tático) */
(function () {
  'use strict';
  const BASE = 'sprites/tactics/';
  const VER = '12';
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
  let man = null, manP = null;
  const imgs = {};
  /* prévia do editor: Idle; ao escolher uma arma, um golpe e volta ao Idle */
  const prev = { dir: 'DL', shot: null, t0: performance.now() };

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
    if (c.elmo || !CHAPEUS.some(function (a) { return a[0] === c.chapeu; })) c.chapeu = '';   // elmo ou chapéu, um só
    return { set: c.set, raca: c.raca, elmo: !!c.elmo, arma: c.arma, pele: c.pele, cabelo: c.cabelo, pent: c.pent, roupa: c.roupa, tecido: c.tecido, chapeu: c.chapeu, nu: !!c.nu };   // nu: sem roupa (só na página de revisão)
  }
  const INL = window.HTTAC_INLINE || null;   // página de revisão: manifest e imagens embutidos
  function loadMan() {
    if (INL && !man) { man = INL.manifest; manP = Promise.resolve(man); }
    if (!manP) manP = fetch(BASE + 'manifest.json?v=' + VER, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (m) { man = m; return m; }).catch(function () { manP = null; });
    return manP;
  }
  function img(set, name) {
    const k = set + '/' + name;
    if (!imgs[k]) {
      const h = ((man && man.sets[set] && man.sets[set].hash) || {})[name] || VER;
      const im = new Image(); im.src = INL ? (INL.files[k] || '') : BASE + k + '.png?h=' + h; imgs[k] = im;
    }
    return imgs[k];
  }
  /* pele e cabelo: as camadas vêm na cor padrão e a troca é feita aqui, com o mapa de cores do manifesto
     (cada cor do desenho vira sempre a mesma cor; o que não muda de cor fica nas camadas _fixo).
     Os quadros de clarão do dano ('clarao') ficam como estão. */
  const tints = {}, cmaps = {};
  function colorMap(set, kind, v) {
    const k = set + '/' + kind + '/' + v;
    if (!cmaps[k]) {
      const s = (((man.cores || {})[set] || {})[kind] || {})[v] || '', m = new Map();
      for (let i = 0; i + 12 <= s.length; i += 12) m.set(parseInt(s.substr(i, 6), 16), parseInt(s.substr(i + 6, 6), 16));
      cmaps[k] = m;
    }
    return cmaps[k];
  }
  function tinted(set, l, kind, v) {
    const k = set + '/' + l + '~' + v;
    if (tints[k]) return tints[k];
    const base = img(set, l);
    if (!(base.complete && base.naturalWidth)) return null;   // ainda carregando
    const cv = document.createElement('canvas'); cv.width = base.naturalWidth; cv.height = base.naturalHeight;
    const ctx = cv.getContext('2d'); ctx.drawImage(base, 0, 0);
    const id = ctx.getImageData(0, 0, cv.width, cv.height), d = id.data, W = cv.width, F = man.frame, cols = man.cols;
    const map = colorMap(set, kind, v), fl = ((man.sets[set] || {}).clarao || {})[l] || [], skip = {};
    fl.forEach(function (i) { skip[i] = 1; });
    for (let p = 0, q = 0; p < d.length; p += 4, q++) {
      if (!d[p + 3]) continue;
      if (fl.length && skip[Math.floor(Math.floor(q / W) / F) * cols + Math.floor((q % W) / F)]) continue;
      const t = map.get((d[p] << 16) | (d[p + 1] << 8) | d[p + 2]);
      if (t !== undefined) { d[p] = t >> 16; d[p + 1] = (t >> 8) & 255; d[p + 2] = t & 255; }
    }
    ctx.putImageData(id, 0, 0);
    tints[k] = cv;
    return cv;
  }
  function layerImg(c, l) {
    const kind = ((man.sets[c.set] || {}).tinge || {})[l];
    const v = kind === 'pele' ? (c.pele !== 'clara' ? c.pele : null) : kind === 'cabelo' ? (c.cabelo !== 'castanho' ? c.cabelo : null)
      : kind && (kind.indexOf('roupa') === 0 || kind.indexOf('chapeu') === 0) ? (c.tecido || null) : null;   // roupa e feltro do chapéu: a "Cor da roupa"
    return v ? tinted(c.set, l, kind, v) : img(c.set, l);
  }
  function ready(im) { return !!im && (im.tagName === 'CANVAS' || (im.complete && im.naturalWidth > 0)); }
  function layersFor(c) {
    const have = (man.sets[c.set] || {}).layers || [];
    const ex = (RACAS.filter(function (r) { return r[0] === c.raca; })[0] || RACAS[0])[2];
    const has = function (x) { return ex.indexOf(x) >= 0; };
    const L = c.pent ? ['cabelo_' + c.pent + '_tras', 'corpo', 'corpo_fixo'] : ['corpo', 'corpo_fixo'];   // cabelo de trás: atrás do corpo (aparece onde o corpo sai da frente); _fixo: olho, não muda de cor
    const ch = c.elmo ? '' : (c.chapeu || '');
    const ro = ROSTO.indexOf(ch) >= 0;                // máscara: no rosto, não cobre o cabelo
    if (has('presas') && !ro) L.push('presas');       // com a máscara as presas ficam por baixo do lenço
    const R = c.roupa ? 'roupa_' + c.roupa : 'roupa';
    if (!c.nu) L.push(R, R + '_fixo', R + '_pele');   // R: o tecido (troca de cor); _fixo: couro, metal, dourado (não troca); *_pele: pele que estava desenhada na camada de cima (troca com a pele)
    const cob = c.elmo ? '_elmo' : ch && !ro ? '_' + ch : '';   // com elmo ou chapéu: o cabelo só aparece por baixo dele
    if (ro) L.push('chapeu_' + ch, 'chapeu_' + ch + '_fixo');   // de frente: sobre a pele e a roupa, por baixo do cabelo e dos braços
    if (c.pent) L.push('cabelo_' + c.pent + cob);   // penteado novo: uma camada só
    else L.push('cabelo' + cob, 'cabelo' + cob + '_pele', 'cabelo' + cob + '_fixo');   // _fixo: olho, prendedor e pedaços de roupa que estavam no cabelo (não mudam)
    if (ro) L.push('chapeu_' + ch + '_costas', 'chapeu_' + ch + '_costas_fixo');   // de costas (o nó): por cima do cabelo
    L.push('corpo_frente', 'corpo_frente_fixo');      // braço da frente: camada própria, por cima do cabelo
    if (!c.nu) L.push(R + '_pele_frente', R + '_frente', R + '_fixo_frente');
    const ears = ex.filter(function (x) { return x.indexOf('orelha_') === 0; });
    if (!c.elmo) ears.forEach(function (x) { L.push(x); });
    if (c.arma !== 'nenhuma') { L.push(c.arma, c.arma + '_pele'); if (!c.pent) L.push(c.arma + '_cabelo'); }
    else L.push('mao');                               // sem arma: a mão que segurava a arma (punho fechado)
    if (c.elmo) { L.push('pele_elmo', 'elmo'); if (c.pent) L.push('elmo_p'); ears.forEach(function (x) { L.push(x + '_elmo' + (c.pent && have.indexOf(x + '_elmo_p') >= 0 ? '_p' : '')); }); }   // _p: orelha encostada no elmo (o rabo de cavalo não preenche mais o vão)   // com elmo: orelha por fora dele
    if (has('chifres')) L.push(c.elmo ? 'chifres_elmo' : 'chifres');
    if (ch && !ro) L.push('chapeu_' + ch, 'chapeu_' + ch + '_fixo');   // por cima de tudo: orelha e chifre ficam por baixo da aba
    return L.filter(function (l) { return have.indexOf(l) >= 0; });
  }
  function total(key) { const a = man.anims[key]; let s = 0; if (a) for (let i = 0; i < a[1]; i++) s += man.durations[a[0] + i]; return s; }
  function frameAt(key, t, loop) {
    const a = man.anims[key]; if (!a) return 0;
    let tt = loop ? t % total(key) : Math.max(0, t);
    for (let i = 0; i < a[1]; i++) { tt -= man.durations[a[0] + i]; if (tt < 0) return a[0] + i; }
    return a[0] + a[1] - 1;
  }
  function animKey(c, anim, dir) { return (anim === 'Attack' && RANGED[c.arma] ? 'Shoot' : anim) + '_' + dir; }
  /* furo de 1 pixel (pixel vazio com os 4 vizinhos cheios, onde duas peças quase se encostam):
     vira a cor mais escura entre os vizinhos, como um contorno. A montagem em Python faz igual. */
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
  const frames = new Map();
  function compose(c, fi) {   // o quadro montado em 64x64 (guardado depois que todas as camadas carregaram)
    const key = [c.set, c.raca, c.elmo, c.chapeu, c.arma, c.pele, c.cabelo, c.pent, c.roupa, c.tecido, c.nu, fi].join('|');
    if (frames.has(key)) return frames.get(key);
    const F = man.frame, cols = man.cols, sx = (fi % cols) * F, sy = Math.floor(fi / cols) * F;
    const cv = document.createElement('canvas'); cv.width = F; cv.height = F;
    const ctx = cv.getContext('2d');
    let ok = true;
    layersFor(c).forEach(function (l) { const im = layerImg(c, l); if (ready(im)) ctx.drawImage(im, sx, sy, F, F, 0, 0, F, F); else ok = false; });
    fillHoles(ctx, F);
    if (ok) frames.set(key, cv);
    return cv;
  }
  function blit(cv, c, fi) {
    const ctx = cv.getContext('2d'), F = man.frame, sc = cv.width / F;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(compose(c, fi), 0, 0, F, F, 0, 0, F * sc, F * sc);
  }
  function draw(cv, cfg, anim, dir, t, repeat) {
    if (!man) { loadMan(); return false; }
    const c = norm(cfg), key = animKey(c, anim || 'Idle', dir || 'DL'), a = man.anims[key];
    if (repeat && a && a[2] !== 'loop') t = (t || 0) % (total(key) + 700);   // revisão: repete com uma pausa no fim
    blit(cv, c, frameAt(key, t || 0, !a || a[2] === 'loop'));
    return true;
  }
  /* quadro i de uma animação (para folhas de revisão) */
  function frameCount(cfg, anim, dir) { if (!man) return 0; const a = man.anims[animKey(norm(cfg), anim, dir)]; return a ? a[1] : 0; }
  function drawIndex(cv, cfg, anim, dir, i) {
    if (!man) return false;
    const c = norm(cfg), a = man.anims[animKey(c, anim, dir)]; if (!a) return false;
    blit(cv, c, a[0] + Math.min(i, a[1] - 1)); return true;
  }
  function tick(now) {
    requestAnimationFrame(tick);
    const list = document.querySelectorAll('canvas[data-tac]');
    if (!list.length) return;
    if (!man) { loadMan(); return; }
    list.forEach(function (cv) {
      let c; try { c = norm(JSON.parse(cv.dataset.tac)); } catch (e) { c = norm(null); }
      const t = now - prev.t0;
      if (prev.shot) {
        const k = animKey(c, prev.shot, prev.dir);
        if (t < total(k) + 250) { blit(cv, c, frameAt(k, t, false)); return; }
        prev.shot = null; prev.t0 = now;
      }
      blit(cv, c, frameAt('Idle_' + prev.dir, t, true));
    });
  }
  requestAnimationFrame(tick);

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function chips(key, opts, val) {
    return '<div class="chips wrap" role="group">' + opts.map(function (o) {
      return '<button type="button" class="chip" data-tac-set="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (String(val) === String(o[0])) + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  /* cores: só bolinhas (o nome da escolhida aparece no título do grupo) */
  const SW0 = { pele: 'f4be92', cabelo: '6c4532', tecido: '9a948a' };
  function swatches(key, opts, val) {
    return '<div class="tac-sws" role="group">' + opts.map(function (o) {
      const col = o[2] ? o[2][3] : SW0[key];
      return '<button type="button" class="tac-swb" data-tac-set="' + key + '" data-v="' + o[0] + '" aria-pressed="' + (val === o[0]) + '" aria-label="' + esc(o[1]) + '" title="' + esc(o[1]) + '" style="--sw:#' + col + '"></button>';
    }).join('') + '</div>';
  }
  function cabOf(c) { return c.elmo ? 'elmo' : (c.chapeu || ''); }   // o que vai na cabeça: '', 'elmo' ou um chapéu
  function nameOf(opts, v) { const o = opts.filter(function (x) { return x[0] === v; })[0]; return o ? o[1] : ''; }
  /* editor em janela: trabalha num rascunho; só grava ao Salvar */
  function open(cfg, onSave) {
    if (document.querySelector('.tac-ov')) return;
    const c = norm(cfg);
    prev.dir = 'DL'; prev.shot = null; prev.t0 = performance.now();
    const ov = document.createElement('div');
    ov.className = 'pfit tac-ov';
    ov.innerHTML = '<div class="pfit-in tac-in" role="dialog" aria-modal="true" aria-labelledby="tac-h">' +
      '<div class="tac-hd"><h3 id="tac-h">Editar miniatura</h3><p class="hint">É assim que o personagem aparece no mapa tático.</p></div>' +
      '<div class="tac-bd"><div class="tac-wrap">' +
      '<div class="tac-stage"><canvas class="tac" width="320" height="320" data-tac="' + esc(JSON.stringify(c)) + '" aria-label="Miniatura animada do personagem"></canvas>' +
      '<div class="tac-dir"><button type="button" class="chip" data-tac-rot="-1" aria-label="Girar para a esquerda">⟲</button><span class="tac-dl">Girar</span><button type="button" class="chip" data-tac-rot="1" aria-label="Girar para a direita">⟳</button></div></div>' +
      '<div class="tac-opts">' +
      '<div class="grp"><label>Corpo</label>' + chips('set', SETS, c.set) + '</div>' +
      '<div class="grp"><label>Raça</label>' + chips('raca', RACAS, c.raca) + '</div>' +
      '<div class="grp"><label>Pele <b class="tac-nm" data-nm="pele">' + esc(nameOf(PELES, c.pele)) + '</b></label>' + swatches('pele', PELES, c.pele) + '</div>' +
      '<div class="grp"><label>Penteado</label><div data-pents>' + chips('pent', PENTS[c.set], c.pent) + '</div></div>' +
      '<div class="grp"><label>Cabelo <b class="tac-nm" data-nm="cabelo">' + esc(nameOf(CABELOS, c.cabelo)) + '</b></label>' + swatches('cabelo', CABELOS, c.cabelo) + '</div>' +
      '<div class="grp"><label>Roupa</label><div data-roupas>' + chips('roupa', ROUPAS[c.set], c.roupa) + '</div></div>' +
      '<div class="grp"><label>Cor da roupa <b class="tac-nm" data-nm="tecido">' + esc(nameOf(TECIDOS, c.tecido)) + '</b></label>' + swatches('tecido', TECIDOS, c.tecido) + '</div>' +
      '<div class="grp"><label>Cabeça</label>' + chips('cab', [['', 'Nada'], ['elmo', 'Elmo']].concat(CHAPEUS), cabOf(c)) + '</div>' +
      '<div class="grp"><label>Arma</label>' + chips('arma', ARMAS, c.arma) + '</div>' +
      '<p class="hint">Novas roupas e chapéus vão aparecendo aqui.</p>' +
      '</div></div></div>' +
      '<div class="tac-ft"><button type="button" class="btn q sm" data-tac-x="cancel">Cancelar</button><button type="button" class="btn sm" data-tac-x="ok">Salvar</button></div></div>';
    document.body.appendChild(ov);
    const cv = ov.querySelector('canvas');
    function close() { ov.remove(); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    function mark(k) {
      const cur = k === 'cab' ? cabOf(c) : String(c[k]);
      ov.querySelectorAll('[data-tac-set="' + k + '"]').forEach(function (y) { y.setAttribute('aria-pressed', String(y.dataset.v === cur)); });
      const nm = ov.querySelector('[data-nm="' + k + '"]');
      if (nm) nm.textContent = nameOf(k === 'pele' ? PELES : k === 'tecido' ? TECIDOS : CABELOS, c[k]);
    }
    ov.addEventListener('click', function (e) {
      if (e.target === ov) { close(); return; }
      const x = e.target.closest('[data-tac-x]');
      if (x) { if (x.dataset.tacX === 'ok' && onSave) onSave(norm(c)); close(); return; }
      const r = e.target.closest('[data-tac-rot]');
      if (r) { const i = DIRS.indexOf(prev.dir); prev.dir = DIRS[(i + Number(r.dataset.tacRot) + 4) % 4]; return; }
      const b = e.target.closest('[data-tac-set]');
      if (!b) return;
      const k = b.dataset.tacSet, v = b.dataset.v;
      if (k === 'cab') { c.elmo = v === 'elmo'; c.chapeu = v === 'elmo' ? '' : v; }   // elmo ou um chapéu (ou nada)
      else c[k] = v;
      if (k === 'raca') {   // a raça sugere a pele dela (dá para trocar depois)
        const rr = RACAS.filter(function (x) { return x[0] === v; })[0];
        c.pele = rr && rr[3] ? rr[3] : (['verde', 'cinza', 'vermelha', 'roxa', 'azulada'].indexOf(c.pele) >= 0 ? 'clara' : c.pele);
        mark('pele');
      }
      if (k === 'set') {   // cada corpo tem os seus penteados
        if (!PENTS[c.set].some(function (a) { return a[0] === c.pent; })) c.pent = '';
        ov.querySelector('[data-pents]').innerHTML = chips('pent', PENTS[c.set], c.pent);
        if (!ROUPAS[c.set].some(function (a) { return a[0] === c.roupa; })) c.roupa = '';
        ov.querySelector('[data-roupas]').innerHTML = chips('roupa', ROUPAS[c.set], c.roupa);
      }
      cv.dataset.tac = JSON.stringify(c);
      mark(k);
      if (k === 'arma' && v !== 'nenhuma') { prev.shot = 'Attack'; prev.t0 = performance.now(); }   // a arma só aparece no golpe: mostra um
    });
  }
  window.HTTac = { open: open, norm: norm, draw: draw, drawIndex: drawIndex, frameCount: frameCount, load: loadMan, dirs: DIRS, opts: { sets: SETS, racas: RACAS, peles: PELES, cabelos: CABELOS, tecidos: TECIDOS, armas: ARMAS, pents: PENTS, roupas: ROUPAS, chapeus: CHAPEUS } };
})();
