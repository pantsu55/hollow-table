/* Motor de som do teste: climas em camadas, detalhes ao acaso, eco do lugar, tempo lá fora, tensão, efeitos e trilha.
   Nada aqui mexe na tela: quem usa ouve as mudanças por Som.ouve(f). */
(function () {
  'use strict';
  var PASTA = 'sons/', D = window.DADOS, C = null, G = {}, ouvintes = [];
  var E = { clima: null, tempo: '', tensao: 0, eco: null, falando: false, geral: 1.35, trilhaV: .5, trilhaJunto: false, calado: null };
  function avisa(q, v) { ouvintes.forEach(function (f) { f(q, v) }) }
  function sorte(a, b) { return a + Math.random() * (b - a) }
  function rampa(p, v, t) { var n = C.currentTime; p.cancelScheduledValues(n); p.setValueAtTime(p.value, n); p.linearRampToValueAtTime(v, n + (t || .05)) }
  function ganho(v, para) { var g = C.createGain(); g.gain.value = v; if (para) g.connect(para); return g }

  /* ---------- a mesa: ambiente, efeitos e trilha entram separados; o eco é um caminho à parte ---------- */
  function liga() {
    if (C) { if (C.state !== 'running') C.resume(); return C }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch (x) { }
    C = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    G.limite = C.createDynamicsCompressor(); G.limite.threshold.value = -5; G.limite.knee.value = 4; G.limite.ratio.value = 14; G.limite.attack.value = .0015; G.limite.release.value = .18;
    // último guarda: o que ainda passar do teto é arredondado, em vez de estourar na caixa de som
    var meio = ganho(.46), teto = C.createWaveShaper(), cv = new Float32Array(4097); for (var i = 0; i < 4097; i++) { var u = (i / 2048 - 1) * 2, m = Math.abs(u); cv[i] = m < .8 ? u : Math.sign(u) * (.8 + .18 * Math.tanh((m - .8) / .18)) } teto.curve = cv; teto.oversample = '2x';
    G.limite.connect(meio); meio.connect(teto); teto.connect(C.destination); G.saida = teto;
    G.mestre = ganho(E.geral, G.limite);
    G.ambFala = ganho(1, G.mestre); G.amb = ganho(1, G.ambFala);
    G.fx = ganho(1, G.mestre); G.musFala = ganho(1, G.mestre); G.mus = ganho(E.trilhaV, G.musFala);
    G.ecoEnt = ganho(1); G.ambEco = ganho(1, G.ecoEnt);
    if (C.resume) C.resume(); destrava();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && C.state !== 'running') C.resume() });
    poeEco(E.eco || 'nenhum');
    return C
  }

  /* ---------- arquivos: baixa uma vez, guarda decodificado e solta o que faz tempo que não toca ---------- */
  var CACHE = new Map(), emUso = {};
  function carrega(ch) {
    var q = CACHE.get(ch);
    if (!q) {
      q = { b: null };
      q.p = fetch(PASTA + ch + '.mp3').then(function (r) { if (!r.ok) throw new Error(ch + ' ' + r.status); return r.arrayBuffer() })
        .then(function (a) { return new Promise(function (ok, no) { C.decodeAudioData(a, ok, no) }) }).then(function (b) { q.b = b; faxina(); return b });
      q.p.catch(function () { CACHE.delete(ch); avisa('erro', ch) });
      CACHE.set(ch, q)
    }
    q.uso = Date.now(); return q.p
  }
  function faxina() {
    var L = Array.from(CACHE.entries()).filter(function (e) { return e[1].b }), seg = L.reduce(function (s, e) { return s + e[1].b.duration }, 0);
    L.filter(function (e) { return !emUso[e[0]] }).sort(function (a, b) { return a[1].uso - b[1].uso }).forEach(function (e) { if (seg > 700) { seg -= e[1].b.duration; CACHE.delete(e[0]) } })
  }

  /* ---------- eco: a resposta do lugar é calculada aqui (ruído que morre e vai escurecendo), sem arquivo ---------- */
  function impulso(e) {
    var sr = C.sampleRate, pre = Math.round(e.pre * sr), n = Math.round(e.t * 1.15 * sr) + pre, b = C.createBuffer(2, n, sr);
    for (var c = 0; c < 2; c++) {
      var d = b.getChannelData(c), y = 0;
      for (var i = pre; i < n; i++) { var k = (i - pre) / sr / e.t, a = Math.max(.025, .72 * Math.exp(-k * e.escuro)); y += a * (Math.random() * 2 - 1 - y); d[i] = y * Math.pow(10, -3 * k) * Math.min(1, (i - pre) / (sr * .004)) }
      for (var r = 0; r < 6; r++) { var p = pre + Math.round(sr * (.006 + .011 * r * (1 + .23 * c) * Math.min(2.2, e.t))); if (p < n) d[p] += (r % 2 ? -1 : 1) * .5 / (r + 1) }
    }
    return b
  }
  function poeEco(id) {
    var e = ECOS[id] || ECOS.nenhum, velho = G.eco; E.ecoAgora = id;
    if (velho && velho.id === id) return;
    if (velho) { rampa(velho.sai.gain, 0, 1.6); setTimeout(function () { try { G.ecoEnt.disconnect(velho.conv) } catch (x) { } velho.sai.disconnect() }, 1900) }
    if (!e.t) { G.eco = { id: id, sai: ganho(0), conv: ganho(0) }; return }
    var v = C.createConvolver(); v.buffer = impulso(e); var s = ganho(0, G.mestre); G.ecoEnt.connect(v); v.connect(s); rampa(s.gain, 1, 1.2); G.eco = { id: id, conv: v, sai: s }
  }
  function forcaEco() { var e = ECOS[E.ecoAgora]; return e && e.v ? e.v : 0 }

  /* ---------- um toque: efeito ou detalhe ---------- */
  var tocando = new Set(), ultima = {};
  function variacao(nome) { var n = D.golpes[nome].length, i; do { i = Math.floor(Math.random() * n) } while (n > 1 && i === ultima[nome]); ultima[nome] = i; return i }
  function golpe(nome, i, o) {
    o = o || {}; liga(); if (i == null) i = variacao(nome);
    return carrega('fx/' + nome).then(function (b) {
      var q = D.golpes[nome][i], longe = o.longe || 0, s = C.createBufferSource(), v = ganho((o.v == null ? 1 : o.v) * (1 - .45 * longe)), ult = s, tom = (o.tom || 1) * (o.solto ? sorte(.95, 1.05) : 1);
      s.buffer = b; s.playbackRate.value = tom;
      if (longe > .05 || o.abafa) { var f = C.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .4; f.frequency.value = Math.min(o.abafa || 20000, 15000 * Math.pow(.09, longe)); ult.connect(f); ult = f }
      ult.connect(v); var saida = v;
      if (o.pan && C.createStereoPanner) { var p = C.createStereoPanner(); p.pan.value = o.pan; v.connect(p); saida = p }
      saida.connect(o.amb ? G.amb : G.fx);
      var eco = ganho(forcaEco() * (o.amb ? 1 : .8) * (1 + 1.6 * longe), o.amb ? G.ambEco : G.ecoEnt); saida.connect(eco);
      s.start(C.currentTime + .005, Math.max(0, q[0] - .03), q[1] + .13);
      var t = { nome: nome, i: i, dur: q[1] / tom, amb: !!o.amb, para: function () { try { rampa(v.gain, 0, .25); s.stop(C.currentTime + .3) } catch (x) { } } };
      tocando.add(t); s.onended = function () { tocando.delete(t); setTimeout(function () { saida.disconnect(); eco.disconnect() }, 50); avisa('acabou', t) };
      avisa('toque', t); return t
    })
  }

  /* ---------- camadas ---------- */
  var vivas = {}; // chave -> camada tocando
  function chave(k) { return k.s ? k.s : 'd:' + k.d.join('+') + ':' + (k.nome || '') }
  function volume(m) { // volume final da camada, já com a tensão
    var v = m.mudo ? 0 : m.v; if (m.k.vivo) v *= 1 - .9 * Math.min(1, E.tensao * 1.15); return v
  }
  function abafa(m) { if (!m.tempo) return m.k.vivo || !m.k.s ? 20000 : 20000 - 14000 * E.tensao; var d = E.clima ? E.clima.dentro : 0; return d === 1 ? 620 : d === 2 ? 240 : 20000 }
  function forcaTempo(m) { var d = E.clima ? E.clima.dentro : 0; return !m.tempo ? 1 : d === 1 ? .85 : d === 2 ? .5 : 1 }
  function ajusta(m, t) {
    if (!m.g) return; rampa(m.g.gain, volume(m) * forcaTempo(m), t || .15);
    if (m.f) { var n = C.currentTime; m.f.frequency.cancelScheduledValues(n); m.f.frequency.setTargetAtTime(Math.max(120, abafa(m)), n, (t || .15) / 2) }
  }
  function entra(k, extra, tempo) {
    var c = (tempo ? 't:' : '') + chave(k), m = vivas[c];
    if (m) { m.sai = false; m.k = k; if (!m.mexido) m.v = extra && extra.v != null ? extra.v : k.v; ajusta(m, 2.5); return m }
    m = vivas[c] = { c: c, k: k, v: extra && extra.v != null ? extra.v : k.v, mudo: !!(extra && extra.mudo), tempo: tempo };
    if (k.s) {
      emUso['amb/' + k.s] = 1; m.carregando = true;
      carrega('amb/' + k.s).then(function (b) {
        m.carregando = false; if (vivas[m.c] !== m) return;
        var s = m.src = C.createBufferSource(), dur = D.lacos[k.s]; s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = .5 + dur;
        m.f = C.createBiquadFilter(); m.f.type = 'lowpass'; m.f.Q.value = .3; m.f.frequency.value = abafa(m);
        var r = ganho(1), o = C.createOscillator(), p = ganho(.13); o.frequency.value = sorte(.025, .07); o.connect(p); p.connect(r.gain); o.start(); m.osc = o; // respira devagar, para não soar gravação parada
        m.g = ganho(0); s.connect(m.f); m.f.connect(r); r.connect(m.g); m.g.connect(G.amb);
        s.start(0, .5 + Math.random() * dur); ajusta(m, 2.8); avisa('camada', m)
      }).catch(function () { m.carregando = false; m.falhou = true; avisa('camada', m) })
    } else {
      k.d.forEach(function (n) { emUso['fx/' + n] = 1; carrega('fx/' + n).catch(function () { }) });
      m.relogio = setTimeout(function () { solta(m) }, 1000 * sorte(1.2, Math.max(2.5, Math.min(k.cada[0], 14))))
    }
    return m
  }
  function solta(m) { // toca um detalhe e marca o próximo
    if (vivas[m.c] !== m) return; var k = m.k, v = volume(m) * forcaTempo(m), pressa = 1 - .35 * (k.vivo ? 0 : E.tensao);
    if (v > .01 && C.state === 'running') golpe(k.d[Math.floor(Math.random() * k.d.length)], null, { v: v * sorte(.7, 1.1) * 1.9, longe: Math.min(1, (k.longe || 0) * sorte(.75, 1.2)), pan: sorte(-.75, .75), tom: k.tom, solto: true, amb: true, abafa: m.tempo ? abafa(m) : 0 }).catch(function () { });
    m.relogio = setTimeout(function () { solta(m) }, 1000 * pressa * sorte(k.cada[0], k.cada[1]))
  }
  function tira(m, t) {
    if (!m) return; delete vivas[m.c]; clearTimeout(m.relogio); t = t || 3;
    if (m.k.s) { delete emUso['amb/' + m.k.s]; if (m.g) { rampa(m.g.gain, 0, t); m.src.stop(C.currentTime + t + .1); m.osc.stop(C.currentTime + t + .1); setTimeout(function () { m.g.disconnect() }, (t + .4) * 1000) } }
    else m.k.d.forEach(function (n) { delete emUso['fx/' + n] })
  }

  /* ---------- clima, tempo, tensão ---------- */
  function clima(c, guardado) { // o que os dois climas têm em comum continua sem corte
    liga(); E.calado = null; var fica = {}; E.clima = c || null;
    if (c) c.camadas.forEach(function (k) { fica[chave(k)] = 1 });
    Object.keys(vivas).forEach(function (q) { var m = vivas[q]; if (!m.tempo && !m.tenso && !fica[q]) tira(m) });
    if (c) { c.camadas.forEach(function (k) { var m = entra(k, guardado && guardado[chave(k)]); m.mexido = false }); poeEco(E.eco || c.eco) }
    Object.keys(vivas).forEach(function (q) { if (vivas[q].tempo) ajusta(vivas[q], 2.5) });
    tensao(E.tensao, 2.5); avisa('clima', c)
  }
  function tempo(id) {
    liga(); E.calado = null; E.tempo = id; var T = TEMPOS.find(function (t) { return t.id === id }) || TEMPOS[0], fica = {};
    T.camadas.forEach(function (k) { fica['t:' + chave(k)] = 1 });
    Object.keys(vivas).forEach(function (q) { if (vivas[q].tempo && !fica[q]) tira(vivas[q], 3.5) });
    T.camadas.forEach(function (k) { entra(k, null, true) }); avisa('tempo', id)
  }
  function tensao(v, t) { // os bichos e as vozes se calam e sobe um fundo grave
    E.tensao = v; if (!C) return; var q = [['tensao', Math.pow(v, 1.1) * 1.15], ['rumor', Math.max(0, v - .35) * 1.5]];
    q.forEach(function (x) { var c = 'x:' + x[0], m = vivas[c]; if (x[1] > .02) { if (!m) { m = entra({ s: x[0], v: x[1] }, null, false); if (m.c !== c) { delete vivas[m.c]; m.c = c; vivas[c] = m } m.tenso = true } m.v = x[1]; ajusta(m, t || .4) } else if (m) tira(m, 2) });
    Object.keys(vivas).forEach(function (c) { if (!vivas[c].tenso) ajusta(vivas[c], t || .4) }); avisa('tensao', v)
  }

  /* ---------- trilha: duas mãos, para emendar uma música na outra ----------
     No iPad, um tocador só obedece ao programa depois de já ter tocado num toque da pessoa: por isso os dois nascem no primeiro toque, com um silêncio. */
  var maos = null, mus = null, blobs = {}, pedido = 0;
  function destrava() {
    if (maos) return; var n = 2205, d = new DataView(new ArrayBuffer(44 + n * 2)), t = function (o, x) { for (var i = 0; i < x.length; i++) d.setUint8(o + i, x.charCodeAt(i)) };
    t(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 44100, true); d.setUint32(28, 88200, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); t(36, 'data'); d.setUint32(40, n * 2, true);
    var u = URL.createObjectURL(new Blob([d.buffer], { type: 'audio/wav' }));
    maos = [0, 1].map(function () {
      var a = new Audio(), x = { a: a, g: ganho(0, G.mus), m: null, fim: 0 }; a.preload = 'auto'; a.setAttribute('playsinline', ''); a.src = u; C.createMediaElementSource(a).connect(x.g);
      a.ontimeupdate = function () {
        if (mus !== x || !x.m) return; var dur = a.duration || x.m.dur; avisa('tempoTrilha', a.currentTime / dur);
        if (dur > 20 && dur - a.currentTime < 4.2 && !x.emenda) { x.emenda = true; var L = MUSICAS.filter(function (q) { return q.grupo === x.m.grupo }); musica(L[(L.indexOf(x.m) + 1) % L.length], 4) }
      };
      var p = a.play(); if (p && p.catch) p.catch(function () { }); return x
    })
  }
  function musica(m, t) {
    liga(); E.calado = null; var eu = ++pedido; avisa('trilha', { carregando: m });
    var p = blobs[m.id] || (blobs[m.id] = fetch(PASTA + 'musica/' + m.id + '.mp3').then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob() }).then(function (b) { return URL.createObjectURL(b) }));
    p.catch(function () { delete blobs[m.id]; avisa('erro', m.id); if (eu === pedido) avisa('trilha', mus ? { m: mus.m, tocando: !mus.a.paused } : null) });
    return p.then(function (u) {
      if (eu !== pedido) return; var velha = mus, x = velha === maos[0] ? maos[1] : maos[0]; clearTimeout(x.fim); x.m = m; x.emenda = false; x.g.gain.cancelScheduledValues(C.currentTime); x.g.gain.value = 0; x.a.src = u; mus = x;
      return x.a.play().then(function () { rampa(x.g.gain, 1, t || 2); if (velha) somem(velha, t || 2); avisa('trilha', { m: m, tocando: true }) }).catch(function () { if (mus === x) { mus = velha; avisa('trilha', velha ? { m: velha.m, tocando: true } : null) } })
    }).catch(function () { })
  }
  function somem(x, t) { rampa(x.g.gain, 0, t); clearTimeout(x.fim); x.fim = setTimeout(function () { x.a.pause() }, t * 1000 + 80) }
  function pausa() { if (!mus) return; var x = mus; clearTimeout(x.fim); if (x.a.paused) { x.a.play(); rampa(x.g.gain, 1, .5); avisa('trilha', { m: x.m, tocando: true }) } else { somem(x, .4); avisa('trilha', { m: x.m, tocando: false }) } }
  function paraTrilha(t) { pedido++; if (mus) { somem(mus, t || 1.2); mus = null } avisa('trilha', null) }

  /* ---------- narrar ---------- */
  function falando(v) { liga(); E.falando = v; var t = v ? .35 : 1.4; rampa(G.ambFala.gain, v ? .3 : 1, t); rampa(G.ambEco.gain, v ? .3 : 1, t); rampa(G.musFala.gain, v ? .3 : 1, t); avisa('falando', v) }
  function silencio() { // para tudo e lembra do que estava, para trazer de volta
    if (E.calado) { var q = E.calado; E.calado = null; if (q.clima) clima(q.clima, q.vols); if (q.tempo) tempo(q.tempo); if (q.mus) musica(q.mus); if (q.tensao) tensao(q.tensao, 2); avisa('calado', false); return }
    if (!C) return; var tem = Object.keys(vivas).length || mus || tocando.size; if (!tem) return;
    var vols = {}; Object.keys(vivas).forEach(function (c) { var m = vivas[c]; if (!m.tempo && !m.tenso) vols[c] = { v: m.v, mudo: m.mudo } });
    var g = { clima: E.clima, vols: vols, tempo: E.tempo, mus: mus && mus.m, tensao: E.tensao };
    Object.keys(vivas).forEach(function (c) { tira(vivas[c], 1.4) }); tocando.forEach(function (t) { t.para() }); paraTrilha(1.4); E.clima = null; E.tempo = ''; E.tensao = 0; avisa('clima', null); avisa('tempo', ''); avisa('tensao', 0);
    if (g.clima || g.mus || g.tempo) { E.calado = g; avisa('calado', true) }
  }

  window.Som = {
    liga: liga, clima: clima, tempo: tempo, tensao: tensao, golpe: golpe, musica: musica, pausa: pausa, paraTrilha: paraTrilha, falando: falando, silencio: silencio, estado: E, vivas: vivas, tocando: tocando, chave: chave, carrega: carrega,
    camada: function (c, v) { var m = vivas[c]; if (m) { m.v = v; m.mexido = true; if (v > 0) m.mudo = false; ajusta(m, .12) } },
    mudo: function (c, v) { var m = vivas[c]; if (m) { m.mudo = v; ajusta(m, .3) } },
    eco: function (id) { E.eco = id; if (C) poeEco(id || (E.clima ? E.clima.eco : 'nenhum')); avisa('eco', E.ecoAgora || id) },
    volTrilha: function (v) { E.trilhaV = v; if (C) rampa(G.mus.gain, v, .1) }, volGeral: function (v) { E.geral = v; if (C) rampa(G.mestre.gain, v, .1) },
    ouve: function (f) { ouvintes.push(f) }, mesa: G, contexto: function () { return C }, trilhaAgora: function () { return mus && { m: mus.m, tocando: !mus.a.paused } }
  }
})();
