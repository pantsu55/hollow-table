/* A tela da mesa de som: climas, efeitos, trilha, a mesa ao lado e os votos. O som em si está em som.js. */
(function () {
  'use strict';
  var $ = function (s, p) { return (p || document).querySelector(s) }, $$ = function (s, p) { return Array.from((p || document).querySelectorAll(s)) };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
  function ic(n) { return '<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="' + (ICONES[n] || '') + '"/></svg>' }
  var RISCO = {
    bom: 'M7 11v9H4v-9zM7 11l4-8c1.700 0 2.500 1.200 2.200 2.800L12.600 9H18c1.500 0 2.400 1.300 2 2.700l-2 7c-.3.8-1 1.300-1.900 1.300H7',
    ruim: 'M17 13V4h3v9zM17 13l-4 8c-1.700 0-2.500-1.200-2.200-2.800l.6-3.200H6c-1.500 0-2.400-1.300-2-2.700l2-7C6.300 4.500 7 4 7.900 4H17',
    som: 'M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', mudo: 'M4 9.500h3.500L12 5.500v13l-4.500-4H4zM16 9.500l5 5M21 9.500l-5 5',
    toca: 'M8 5.500v13l10.500-6.500z', pausa: 'M8.500 6v12M15.500 6v12', prox: 'M6 6v12l8.500-6zM18 6v12', fecha: 'M6.500 6.500l11 11M17.500 6.500l-11 11'
  };
  function risco(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + RISCO[n] + '"/></svg>' }
  function tempoTxt(s) { return Math.floor(s / 60) + ':' + ('0' + Math.round(s % 60)).slice(-2) }

  /* ---------- guardar: neste aparelho e na nuvem da página ---------- */
  var LS = null; try { LS = window.localStorage; LS.setItem('ht.som.t', '1') } catch (x) { LS = null }
  function le(k, p) { try { return JSON.parse(LS.getItem('ht.som.' + k)) || p } catch (x) { return p } } function poe(k, v) { try { LS.setItem('ht.som.' + k, JSON.stringify(v)) } catch (x) { } }
  var votos = le('votos', {}), ajustes = le('ajustes', {}), nuvem = null, naoSubiu = {};
  function sobe(cam, dado) { if (!nuvem) { naoSubiu[cam] = dado; return } nuvem.doc(cam).set(dado).catch(function () { naoSubiu[cam] = dado }) }
  if (window.claude && window.claude.use) window.claude.use('db').then(function (d) {
    if (!d) return; nuvem = d; Object.keys(naoSubiu).forEach(function (k) { var v = naoSubiu[k]; delete naoSubiu[k]; sobe(k, v) });
    d.collection('votos').get().then(function (s) { s.docs.forEach(function (x) { var v = x.data(); if (v && (!votos[x.id] || votos[x.id].quando < v.quando)) votos[x.id] = v }); poe('votos', votos); marcas(); pintaOuvido() }).catch(function () { });
    d.collection('ajustes').get().then(function (s) { s.docs.forEach(function (x) { var v = x.data(); if (v && (!ajustes[x.id] || ajustes[x.id].quando < v.quando)) ajustes[x.id] = v }); poe('ajustes', ajustes) }).catch(function () { });
    d.collection('recados').get().then(function (s) { s.docs.forEach(function (x) { var v = x.data(), r = $('#recado'); if (x.id === 'geral' && v && !r.value) r.value = v.texto || '' }) }).catch(function () { })
  }).catch(function () { });
  function voto(id) { return votos[id] ? votos[id].v : 0 }
  function vota(id, v, nome) { v = voto(id) === v ? 0 : v; votos[id] = { v: v, nome: nome, quando: Date.now() }; poe('votos', votos); sobe('votos/' + id, votos[id]); marcas(); return v }
  function marcas() {
    $$('[data-id]').forEach(function (b) { var id = b.dataset.id, v = voto(id); if (!v && b.dataset.n) { for (var i = 1; i <= +b.dataset.n; i++) { var x = voto(id + '-' + i); if (x === -1) { v = -1; break } if (x === 1) v = 1 } } if (v) b.dataset.voto = v; else delete b.dataset.voto });
    $$('.cam .voto').forEach(function (b) { b.setAttribute('aria-pressed', voto('amb-' + b.dataset.s) === +b.dataset.v) })
  }

  /* ---------- climas ---------- */
  var porClima = {};
  CLIMAS.forEach(function (g) {
    var t = el('h2', '', g.grupo), c = el('div', 'grade'); $('#climas').append(t, c);
    g.itens.forEach(function (k) {
      porClima[k.id] = k; var b = el('button', 'cl'); b.type = 'button'; b.dataset.id = 'clima-' + k.id; b.style.setProperty('--c', k.cor); b.innerHTML = ic(k.ic); b.append(el('span', '', k.nome)); b.setAttribute('aria-pressed', 'false');
      b.onclick = function () { var liga = !Som.estado.clima || Som.estado.clima.id !== k.id; Som.clima(liga ? k : null, volumes(k)); if (liga) { ouviu({ id: 'clima-' + k.id, nome: k.nome, det: 'Clima' + (g.atlas ? ', som do Atlas' : ''), ic: k.ic, cor: k.cor }); if ($('#junto') && $('#junto').checked && k.trilha) tocaTrilha(MUSICAS.find(function (m) { return m.grupo === k.trilha })) } };
      c.append(b)
    })
  });
  function volumes(k) { var a = ajustes[k.id], o = {}; if (a && a.vols) k.camadas.forEach(function (q) { var c = Som.chave(q), i = apelido(q); if (a.vols[i] != null) o[c] = { v: q.v * a.vols[i] / 50, mudo: a.vols[i] === 0 } }); return o }
  function apelido(q) { return q.s || q.d.join('_') }

  /* ---------- efeitos ---------- */
  EFEITOS.forEach(function (g, i) {
    var t = el('h2', '', g.grupo), c = el('div', 'grade fx'); t.id = 'g' + i; $('#fx').append(t, c);
    var s = el('button', '', g.grupo); s.type = 'button'; s.onclick = function () { $('#busca').value = ''; filtra(); t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }; $('#saltos').append(s);
    g.itens.forEach(function (f) {
      var b = el('button', 'ef'); b.type = 'button'; b.dataset.id = 'fx-' + f[0]; b.dataset.n = DADOS.golpes[f[0]].length; b.dataset.busca = limpa(f[1]); b.innerHTML = ic(f[2]); b.append(el('span', '', f[1]));
      b.onclick = function () { var longo = null; Som.tocando.forEach(function (t) { if (t.nome === f[0] && !t.amb && t.dur > 3.5) longo = t }); if (longo) longo.para(); else tocaFx(f) }; c.append(b)
    })
  });
  var porFx = {}; EFEITOS.forEach(function (g) { g.itens.forEach(function (f) { porFx[f[0]] = f }) });
  function limpa(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() }
  function filtra() { var q = limpa($('#busca').value.trim()), n = 0; $$('#fx .grade').forEach(function (g) { var v = 0; $$('.ef', g).forEach(function (b) { b.hidden = q && b.dataset.busca.indexOf(q) < 0; if (!b.hidden) v++ }); g.hidden = !v; g.previousElementSibling.hidden = !v; n += v }); $('#nada').hidden = n > 0 }
  $('#busca').oninput = filtra;
  function tocaFx(f) { Som.golpe(f[0]).then(function (t) { mostraFx(f, t) }).catch(falha) }
  function mostraFx(f, t) {
    var n = DADOS.golpes[f[0]].length; ouviu({ id: 'fx-' + f[0] + '-' + (t.i + 1), nome: f[1], det: (n > 1 ? (t.i + 1) + ' de ' + n + ' · ' : '') + autor('fx/' + f[0], t.i), ic: f[2], outra: n > 1 ? function () { tocaFx(f) } : null, denovo: function () { Som.golpe(f[0], t.i).then(function (t2) { anima(f[0], t2) }) } }); anima(f[0], t)
  }
  function anima(nome, t) { $$('.ef[data-id="fx-' + nome + '"]').forEach(function (b) { b.classList.remove('toca'); void b.offsetWidth; b.style.setProperty('--t', t.dur + 's'); b.classList.add('toca'); b.toque = t }) }
  function autor(ch, i) { var F = DADOS.fontes[ch]; if (!F) return ''; var q = F[Math.min(i || 0, F.length - 1)], a = CREDITOS[q]; return a ? 'gravação de ' + a[1] : '' }

  /* ---------- trilha ---------- */
  TRILHAS.forEach(function (g) {
    var L = MUSICAS.filter(function (m) { return m.grupo === g[0] }); if (!L.length) return; var c = el('div', 'pares'); $('#trilha').append(el('h2', '', g[1]), c);
    L.forEach(function (m) { var b = el('button', 'fx1'), d = el('span'); b.type = 'button'; b.dataset.id = 'mus-' + m.id; b.innerHTML = risco('toca'); d.append(el('b', '', m.nome), el('small', '', m.autor)); b.append(d, el('time', '', tempoTxt(m.dur))); b.setAttribute('aria-pressed', 'false'); b.onclick = function () { var a = Som.trilhaAgora(); if (a && a.m === m) Som.pausa(); else tocaTrilha(m) }; c.append(b) })
  });
  function tocaTrilha(m) { if (!m) return; Som.musica(m); ouviu({ id: 'mus-' + m.id, nome: m.nome, det: 'Música de ' + m.autor + ', do Atlas', ic: 'musical-notes' }) }

  /* ---------- o último som ouvido ---------- */
  var agora = null;
  function ouviu(o) { agora = o; $('#ouvido').hidden = false; $('#ou-ic').innerHTML = ic(o.ic); $('#ou-ic').style.color = o.cor || ''; $('#ou-nome').textContent = o.nome; $('#ou-det').textContent = o.det || ''; $('#ou-outra').hidden = !o.outra; pintaOuvido() }
  function pintaOuvido() { if (!agora) return; var v = voto(agora.id); $('#ou-bom').setAttribute('aria-pressed', v === 1); $('#ou-ruim').setAttribute('aria-pressed', v === -1) }
  $('#ou-bom').innerHTML = risco('bom') + '<span>Gostei</span>'; $('#ou-ruim').innerHTML = risco('ruim') + '<span>Trocar</span>'; $('#ou-bom').setAttribute('aria-label', 'Gostei'); $('#ou-ruim').setAttribute('aria-label', 'Trocar este som');
  $('#ou-bom').onclick = function () { vota(agora.id, 1, agora.nome); pintaOuvido() }; $('#ou-ruim').onclick = function () { vota(agora.id, -1, agora.nome); pintaOuvido() };
  $('#ou-outra').onclick = function () { if (agora && agora.outra) agora.outra() };

  /* ---------- a mesa ---------- */
  function preenche(r) { r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%') }
  $$('input[type=range]').forEach(preenche);
  document.addEventListener('input', function (e) { if (e.target.type === 'range') preenche(e.target) });
  function camadas(k) {
    var u = $('#camadas'); u.innerHTML = ''; if (!k) return;
    k.camadas.forEach(function (q) {
      var c = Som.chave(q), m = Som.vivas[c]; if (!m) return; var li = el('li', 'cam'), nome = q.nome || LACOS_NOMES[q.s], v = Math.round(m.v / q.v * 50);
      var b = el('button'); b.type = 'button'; b.innerHTML = risco(m.mudo ? 'mudo' : 'som'); b.setAttribute('aria-label', 'Calar ' + nome); b.setAttribute('aria-pressed', m.mudo); li.classList.toggle('calada', m.mudo); li.classList.toggle('carrega', !!m.carregando); li.dataset.c = c;
      var d = el('span'), n = el('span', 'nm', nome); if (q.s && DO_ATLAS.indexOf(q.s) >= 0) n.append(el('em', '', 'Atlas')); if (q.d) n.append(el('small', '', 'de vez em quando'));
      var r = el('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = v; r.setAttribute('aria-label', 'Volume de ' + nome); preenche(r); d.append(n, r);
      b.onclick = function () { var s = !li.classList.contains('calada'); Som.mudo(c, s); li.classList.toggle('calada', s); b.innerHTML = risco(s ? 'mudo' : 'som'); b.setAttribute('aria-pressed', s) };
      r.oninput = function () { Som.camada(c, q.v * r.value / 50); if (+r.value > 0 && li.classList.contains('calada')) { li.classList.remove('calada'); b.innerHTML = risco('som') } };
      r.onchange = function () { var a = ajustes[k.id] || { vols: {} }; a.vols[apelido(q)] = +r.value; a.nome = k.nome; a.quando = Date.now(); ajustes[k.id] = a; poe('ajustes', ajustes); sobe('ajustes/' + k.id, a) };
      li.append(b, d);
      if (q.s) { var x = el('span', 'votos'); [['bom', 1, 'Gostei de '], ['ruim', -1, 'Trocar ']].forEach(function (z) { var y = el('button', 'voto ' + z[0]); y.type = 'button'; y.dataset.s = q.s; y.dataset.v = z[1]; y.innerHTML = risco(z[0]); y.setAttribute('aria-label', z[2] + nome); y.onclick = function () { vota('amb-' + q.s, z[1], LACOS_NOMES[q.s]) }; x.append(y) }); li.append(x) }
      else { var o = el('button', 'toca-ja'); o.type = 'button'; o.innerHTML = risco('toca'); o.setAttribute('aria-label', 'Ouvir agora: ' + nome); o.onclick = function () { var f = q.d[Math.floor(Math.random() * q.d.length)]; Som.golpe(f, null, { longe: q.longe, v: Math.max(.3, q.v * 1.9), tom: q.tom }).then(function (t) { mostraFx(porFx[f], t) }).catch(falha) }; li.append(o) }
      u.append(li)
    });
    marcas()
  }
  TEMPOS.forEach(function (t) { var b = el('button', '', t.nome); b.type = 'button'; b.dataset.t = t.id; b.setAttribute('aria-pressed', !t.id); b.onclick = function () { $('#tempo-v input').value = 50; preenche($('#tempo-v input')); Som.tempo(t.id) }; $('#tempo .fila').append(b) });
  $('#tempo-v input').oninput = function () { var f = this.value / 50; Object.keys(Som.vivas).forEach(function (c) { var m = Som.vivas[c]; if (m.tempo) Som.camada(c, m.k.v * f) }) };
  $('#tensao input').oninput = function () { Som.liga(); Som.tensao(this.value / 100) };
  var se = $('#eco select'); [['', 'Do clima']].concat(Object.keys(ECOS).map(function (k) { return [k, ECOS[k].nome] })).forEach(function (q) { var o = el('option', '', q[1]); o.value = q[0]; se.append(o) }); se.onchange = function () { Som.eco(se.value || null); detalhe() };
  function detalhe() {
    var k = Som.estado.clima; $('#ag-det').hidden = !!k; $('#eco').hidden = !k; if (k) se.options[0].textContent = ECOS[k.eco].nome + ' (do clima)';
    $('#tempo small').textContent = !k || !k.dentro || !Som.estado.tempo ? '' : k.dentro === 1 ? 'chega abafado pelas paredes' : 'quase não chega aqui embaixo'
  }
  function pintaClima(k) {
    document.documentElement.style.setProperty('--tom', k ? k.cor : 'var(--active)');
    $('#ag-ic').innerHTML = $('#px-ic').innerHTML = k ? ic(k.ic) : ''; $('#ag-nome').textContent = k ? k.nome : 'Nenhum clima tocando'; $('#px-nome').textContent = k ? k.nome : 'Nenhum clima'; detalhe();
    $$('.cl').forEach(function (b) { b.setAttribute('aria-pressed', !!k && b.dataset.id === 'clima-' + k.id) }); camadas(k); $$('input[type=range]').forEach(preenche); if (!Som.trilhaAgora()) faixa(null)
  }
  function faixa(x) { // a parte da trilha: o que toca, ou o que combina com o clima
    var p = $('#mus'), junto = $('#junto') ? $('#junto').checked : le('junto', false), k = Som.estado.clima, m = x ? x.m || x.carregando : null, sug = !m && k && k.trilha ? MUSICAS.find(function (q) { return q.grupo === k.trilha }) : null; p.innerHTML = '';
    if (m || sug) {
      var f = el('div', 'faixa' + (x && x.tocando ? ' on' : '')), b = el('button'), d = el('div'), z = el('button'), q = m || sug; b.type = z.type = 'button'; b.innerHTML = risco(x && x.tocando ? 'pausa' : 'toca'); b.setAttribute('aria-label', x && x.tocando ? 'Pausar a trilha' : 'Tocar ' + q.nome);
      b.onclick = function () { if (m && Som.trilhaAgora()) Som.pausa(); else tocaTrilha(q) }; d.append(el('small', '', x && x.carregando ? 'Carregando…' : m ? 'Trilha de ' + m.autor : 'Combina com este clima'), el('b', '', q.nome)); f.append(b, d);
      if (m) { z.innerHTML = risco('prox'); z.setAttribute('aria-label', 'Próxima música'); z.onclick = function () { var L = MUSICAS.filter(function (w) { return w.grupo === m.grupo }); tocaTrilha(L[(L.indexOf(m) + 1) % L.length]) }; f.append(z) } p.append(f);
      if (m) { var g = el('progress'); g.max = 1; g.value = 0; g.setAttribute('aria-label', 'Andamento da música'); var l = el('label', 'risca'), r = el('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = Math.round(Som.estado.trilhaV * 100); r.oninput = function () { Som.volTrilha(r.value / 100) }; l.append(el('span', '', 'Volume da trilha'), r); preenche(r); p.append(g, l) }
    }
    var j = el('label', 'liga'), c = el('input'); c.type = 'checkbox'; c.id = 'junto'; c.checked = junto; c.onchange = function () { poe('junto', c.checked) }; j.append(c, el('span', '', 'Tocar a trilha junto com o clima')); p.append(j)
  }
  $('#falando').onclick = function () { Som.falando(!Som.estado.falando) }; $('#silencio').onclick = function () { Som.silencio() };
  $('#puxa').onclick = function () { var a = $('#mesa').classList.toggle('aberta'); this.setAttribute('aria-expanded', a) };
  function podeCalar() { var s = Som.estado; $('#silencio').disabled = !(s.calado || s.clima || s.tempo || Som.trilhaAgora() || s.tensao || Som.tocando.size); $('#silencio').textContent = s.calado ? 'Trazer de volta' : 'Silêncio' }

  Som.ouve(function (q, v) {
    if (q === 'clima') pintaClima(v);
    else if (q === 'camada') $$('.cam').forEach(function (li) { if (li.dataset.c === v.c) li.classList.toggle('carrega', !!v.carregando) });
    else if (q === 'tempo') { $$('#tempo .fila button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === v) }); $('#tempo-v').hidden = !v; detalhe() }
    else if (q === 'tensao') { var r = $('#tensao input'); if (Math.abs(r.value / 100 - v) > .01) { r.value = v * 100; preenche(r) } }
    else if (q === 'falando') $('#falando').setAttribute('aria-pressed', v);
    else if (q === 'trilha') { faixa(v); $$('.fx1').forEach(function (b) { var eu = v && (v.m || v.carregando) && b.dataset.id === 'mus-' + (v.m || v.carregando).id; b.setAttribute('aria-pressed', !!eu); b.classList.toggle('carrega', !!(eu && v.carregando)); b.firstChild.outerHTML = risco(eu && v.tocando ? 'pausa' : 'toca') }) }
    else if (q === 'tempoTrilha') { var g = $('#mus progress'); if (g) g.value = v }
    else if (q === 'acabou') $$('.ef.toca').forEach(function (b) { if (b.toque === v) b.classList.remove('toca') });
    else if (q === 'erro') avisa('Não consegui carregar um som. Confira a internet e toque de novo.');
    podeCalar()
  });
  var avT = 0; function avisa(t) { var a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(avT); avT = setTimeout(function () { a.hidden = true }, 4000) } function falha() { }

  /* ---------- abas ---------- */
  var topo = {}, aba = 'climas';
  function vai(n) { topo[aba] = $('#palco').scrollTop; aba = n; ['climas', 'efeitos', 'trilha'].forEach(function (k) { $('#' + k).hidden = k !== n; $('#t-' + k).setAttribute('aria-selected', k === n) }); $('#palco').scrollTop = topo[n] || 0; $('#mesa').classList.remove('aberta'); $('#puxa').setAttribute('aria-expanded', 'false'); if (location.hash.slice(1) !== n) try { history.replaceState(null, '', '#' + n) } catch (x) { } }
  $$('nav button').forEach(function (b) { b.onclick = function () { vai(b.id.slice(2)) } });
  addEventListener('hashchange', function () { var h = location.hash.slice(1); if (/^(climas|efeitos|trilha)$/.test(h) && h !== aba) vai(h) });

  /* ---------- recado e créditos ---------- */
  var reT = 0, re = $('#recado'); re.value = le('recado', '') || '';
  re.oninput = function () { $('#salvo').textContent = ''; clearTimeout(reT); reT = setTimeout(function () { poe('recado', re.value); sobe('recados/geral', { texto: re.value, quando: Date.now() }); $('#salvo').textContent = re.value ? 'Guardado.' : '' }, 700) };
  (function () {
    var d = $('#creditos div'), p = el('p', '', 'Ambientes e efeitos: gravações em domínio público (CC0), cortadas e niveladas para este teste. Quem gravou: '), nomes = {};
    Object.keys(CREDITOS).forEach(function (k) { var c = CREDITOS[k]; (nomes[c[1]] = nomes[c[1]] || []).push([c[0], c[2]]) });
    Object.keys(nomes).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1 }).forEach(function (n, i, T) { nomes[n].forEach(function (s, j) { var a = el('a', '', j ? String(j + 1) : n); a.href = s[1]; a.title = s[0]; a.target = '_blank'; a.rel = 'noopener'; p.append(a, j < nomes[n].length - 1 ? ' ' : '') }); p.append(i < T.length - 1 ? ', ' : '.') });
    d.append(p); [['Os seis ambientes marcados "Atlas" vêm do pacote que o Atlas VTT oferece, também CC0. As músicas são as do pacote dele: ', '', ''], ['Music by Vindsvept – released under CC-BY 4.0. ', 'https://vindsvept.se', 'vindsvept.se'], ['Music by Scott Buckley – released under CC-BY 4.0. ', 'https://www.scottbuckley.com.au', 'www.scottbuckley.com.au'], ['Ícones: game-icons.net, de Lorc, Delapouite e outros, CC BY 3.0. ', 'https://game-icons.net', 'game-icons.net']].forEach(function (q) { var p = el('p', '', q[0]); if (q[1]) { var a = el('a', '', q[2]); a.href = q[1]; a.target = '_blank'; a.rel = 'noopener'; p.append(a) } d.append(p) })
  })();
  faixa(null); marcas(); podeCalar(); var h0 = location.hash.slice(1); if (/^(efeitos|trilha)$/.test(h0)) vai(h0);
  window.pronto = true
})();
