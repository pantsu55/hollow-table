/* ======================================================= tela inicial: escolha do mapa (pedido do Gabriel em 14/12/2026)
   O motor do mapa e o jogo só rodam depois da escolha (estão em <script type="text/plain">, ids js-motor e js-jogo).
   Recomeçar volta ao mesmo mapa (sessionStorage); Trocar de mapa (nas Opções) volta para esta tela.
   Nos testes, window.__mapa escolhe o mapa direto, sem a tela. */
(function () {
  var SS = null; try { SS = window.sessionStorage } catch (x) { }
  function guarda(k, v) { try { if (SS) SS.setItem(k, v) } catch (x) { } }
  function le(k) { try { return SS ? SS.getItem(k) : null } catch (x) { return null } }
  function roda(id) { var s = document.createElement('script'); s.text = document.getElementById(id).textContent; document.body.appendChild(s) }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;') }
  window.__recomeca = function () { guarda('vila.recomeca', '1'); location.reload() };
  function inicia(k) {
    var id = MAPAS[k] ? k : 'vila'; window.__MAPA = id; guarda('vila.mapa', id);
    var t = document.getElementById('inicio'); if (t) t.remove();
    document.getElementById('msg').style.display = '';
    roda('js-motor'); roda('js-jogo'); painelTestes(MAPAS[id]);
  }
  /* lista do que testar: caixinhas guardadas neste navegador (vila.testes.<mapa>) */
  function painelTestes(m) {
    var bm = document.getElementById('bMapa'); if (bm) bm.onclick = function () { location.reload() };
    if (!m.testes) return;
    var chave = 'vila.testes.' + m.id, feitos = {};
    try { feitos = JSON.parse(localStorage.getItem(chave) || '{}') || {} } catch (x) { }
    var b = document.createElement('button'); b.className = 'ic'; b.id = 'bTst'; b.setAttribute('aria-label', 'O que testar neste mapa'); b.title = 'O que testar';
    b.setAttribute('aria-expanded', 'false'); b.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/></svg>';
    var ac = document.querySelector('#topo .acoes'); ac.insertBefore(b, ac.firstChild);
    var p = document.createElement('div'); p.className = 'opcoes placa testes'; p.id = 'testes'; p.hidden = true;
    p.innerHTML = '<h1>' + esc(m.nome) + '</h1><p class="sub">O que testar neste mapa. As marcas ficam guardadas neste aparelho.</p><ol class="tl">' +
      m.testes.map(function (t, i) { return '<li><label><input type="checkbox" data-i="' + i + '"' + (feitos[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label></li>' }).join('') +
      '</ol><button class="lg" id="bTstLimpa">Desmarcar tudo</button>';
    document.getElementById('stage').appendChild(p);
    function salva() { try { localStorage.setItem(chave, JSON.stringify(feitos)) } catch (x) { } }
    [].forEach.call(p.querySelectorAll('input[data-i]'), function (c) { c.onchange = function () { if (c.checked) feitos[c.dataset.i] = 1; else delete feitos[c.dataset.i]; salva() } });
    document.getElementById('bTstLimpa').onclick = function () { feitos = {}; salva(); [].forEach.call(p.querySelectorAll('input[data-i]'), function (c) { c.checked = false }) };
    function abre(v) { p.hidden = !v; b.setAttribute('aria-expanded', String(v)); if (v) { var o = document.getElementById('opcoes'); if (o && !o.hidden) document.getElementById('bOpc').click() } }
    b.onclick = function () { abre(p.hidden) };
    document.getElementById('bOpc').addEventListener('click', function () { if (!p.hidden) abre(false) });
  }
  var pre = window.__mapa;
  if (!pre && le('vila.recomeca')) { try { SS.removeItem('vila.recomeca') } catch (x) { } pre = le('vila.mapa') || 'vila' }
  if (pre) { inicia(pre); return }
  document.getElementById('msg').style.display = 'none';
  var d = document.createElement('div'); d.id = 'inicio'; d.className = 'inicio';
  d.innerHTML = '<div class="opcoes placa"><h1>Batalha na Vila</h1><p class="sub">Escolha o mapa. Os mapas de teste têm só o que cada etapa precisa, e a lista do que testar fica no botão de lista, no topo.</p>' +
    Object.keys(MAPAS).map(function (k) { var m = MAPAS[k]; return '<button class="lg mp" data-m="' + k + '"><b>' + esc(m.nome) + '</b><small>' + esc(m.desc) + '</small></button>' }).join('') + '</div>';
  document.getElementById('stage').appendChild(d);
  [].forEach.call(d.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { inicia(b.dataset.m) } });
})();
