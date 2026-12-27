/* Tela "Trocar personagem": monta qualquer raça, classe e nível de 1 a 5 (FICHA5) no lugar de um herói.
   O jogo chama TROCA5(ctx) uma vez e depois troca.abre(unidade). Toda conta vem de FICHA5 e do criador do app. */
var TROCA5 = function (ctx) {
'use strict';
var C5 = CRIADOR5, K = C5.contas, D = C5.D, IX = C5.IX, MO = MINI5.opts;
/* corpo do boneco de cada vaga (o do herói de exemplo), até alguém mudar no bloco Miniatura */
var CORPO = { zarek: 'guerreiro', vesh: 'guerreira', ilyra: 'guerreira', senna: 'guerreira', pip: 'guerreiro' };
var u = null, cfg = null, S = null, fi = null, abertos = {}, aviso = '';
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
function n1(n) { return esc(FICHA5.semEn(n)) }
function copia(o) { return JSON.parse(JSON.stringify(o)) }
function sn(n) { return R5.sinal(n) }
function opt(v, rot, sel) { return '<option value="' + esc(v) + '"' + (sel ? ' selected' : '') + '>' + rot + '</option>' }
/* o nome entra no registro como HTML: só letras, números e pontuação simples */
function nomeLimpo(s) { return String(s || '').replace(/[<>&"`\\]/g, '').replace(/\s+/g, ' ').slice(0, 24) }

function cfgDe(x) {
  var h = FICHA5.HEROIS[x.slot], g = ctx.grupo ? ctx.grupo[x.slot] : x.cfg, c = g ? copia(g) : { nome: h.nome, cls: h.cls, sub: h.sub, race: h.race, sr: h.sr, lvl: h.lvl, vis: h.vis };
  if (!c.mini || !c.mini.set) c.mini = Object.assign({ set: CORPO[x.slot] || 'guerreira' }, c.mini || {});
  return c;
}
/* bloco Miniatura: as escolhas do editor de miniatura do app; a arma vem da ficha */
var NOME_ARMA = { nenhuma: 'sem arma', espada: 'Espada', machado: 'Machado', maca: 'Maça', cajado: 'Cajado', arco: 'Arco', besta: 'Besta', pistola: 'Pistola' };
function miniatura() {
  var m = MINI5.padrao(cfg, fi), cab = m.elmo ? 'elmo' : m.chapeu;
  function sel(k, L, v, rot) { return '<label>' + rot + '<select data-t="mini" data-k="' + k + '">' + L.map(function (x) { return opt(x[0], esc(x[1]), x[0] === v) }).join('') + '</select></label>' }
  return '<div class="cp todo mn">Miniatura · peças do editor do app · arma da ficha: ' + esc(NOME_ARMA[m.arma] || m.arma) + (fi.armas && fi.armas[0] && m.arma !== 'nenhuma' ? ' (' + esc(fi.armas[0].nome) + ')' : '') + '</div>' +
    sel('set', MO.sets, m.set, 'Corpo') + sel('pele', MO.peles, m.pele, 'Pele') + sel('cabelo', MO.cabelos, m.cabelo, 'Cabelo') +
    sel('pent', MO.pents[m.set], m.pent, 'Penteado') + sel('roupa', MO.roupas[m.set], m.roupa, 'Roupa') + sel('tecido', MO.tecidos, m.tecido, 'Cor da roupa') +
    sel('cab', [['', 'Nada'], ['elmo', 'Elmo']].concat(MO.chapeus), cab, 'Cabeça');
}
function calcula() { S = FICHA5.monta(cfg); fi = FICHA5.cria(cfg) }

/* ---------------------------------------------------------------- tela */
function atributos() {
  return C5.com(S, function () {
    var sc = K.scores(), gasto = K.pbSpent(), slots = K.raceSlots(), fx = K.raceFixed(), flex = IX.race[S.race].flex;
    var h = '<div class="bloco"><h3>Atributos</h3><p class="cp">Compra de pontos: ' + gasto + ' de 27</p><div class="atbs">' + K.AT.map(function (a) {
      var k = a[0], b = S.base[k], sobe = b < 15 && gasto - K.PB[b] + K.PB[b + 1] <= 27, extra = sc[k] - b;
      return '<div class="atb"><span>' + a[2] + '</span><button type="button" data-t="at" data-k="' + k + '" data-v="-1"' + (b <= 8 ? ' disabled' : '') + ' aria-label="Diminuir ' + a[2] + '">−</button><i>' + b + '</i><button type="button" data-t="at" data-k="' + k + '" data-v="1"' + (sobe ? '' : ' disabled') + ' aria-label="Aumentar ' + a[2] + '">+</button><b>' + (extra ? '<em>' + sc[k] + '</em>' : sc[k]) + ' (' + sn(R5.mod(sc[k])) + ')</b></div>' }).join('') + '</div>';
    slots.forEach(function (v, i) { h += '<label>Raça: +' + v + ' em<select data-t="ra" data-k="' + i + '">' + K.AT.filter(function (a) { return S.ra[i] === a[0] || (S.ra.indexOf(a[0]) < 0 && (flex || !(fx[a[0]] > 0))) }).map(function (a) { return opt(a[0], a[2], S.ra[i] === a[0]) }).join('') + '</select></label>' });
    if (K.rget('feat')) h += talento('rf', 'Talento da raça', S.rfeat, false);
    K.asiLevels().forEach(function (l) { h += talento('a' + l, 'Aumento do ' + l + 'º nível', S.asi[l], true) });
    return h + '</div>';
  });
}
/* aumento de atributo ou talento, numa lista só */
function talento(id, rot, t, comAsi) {
  var at = K.AT, val = !t ? '' : t.t === 'asi' ? t.a + '+' + t.b : 'f:' + t.f, h = '<label>' + rot + '<select data-t="tal" data-k="' + id + '">', L = [];
  if (comAsi) {
    at.forEach(function (a) { L.push([a[0] + '+' + a[0], '+2 ' + a[2]]) });
    at.forEach(function (a, i) { at.slice(i + 1).forEach(function (b) { L.push([a[0] + '+' + b[0], '+1 ' + a[2] + ', +1 ' + b[2]]) }) });
    if (t && t.t === 'asi' && t.a !== t.b && !L.some(function (x) { return x[0] === val })) val = t.b + '+' + t.a;
    h += '<optgroup label="Atributos">' + L.map(function (x) { return opt(x[0], x[1], x[0] === val) }).join('') + '</optgroup>';
  }
  var outro = id === 'rf' ? (S.asi[4] || {}).f : (S.rfeat || {}).f;
  h += '<optgroup label="Talentos">' + D.feats.filter(function (f) { return f[0] !== outro || !outro }).map(function (f) { return opt('f:' + f[0], n1(f[1]) + (f[3] ? ' (' + esc(f[3]) + ')' : ''), 'f:' + f[0] === val) }).join('') + '</optgroup></select></label>';
  var f = t && t.f && IX.feat[t.f];
  if (f && (id === 'rf' || t.t === 'feat')) {
    if (f[4].length) { var ops = f[4][0] === '*' ? at.map(function (a) { return a[0] }) : f[4]; h += '<label>+1 do talento em<select data-t="fa" data-k="' + id + '">' + at.filter(function (a) { return ops.indexOf(a[0]) >= 0 }).map(function (a) { return opt(a[0], a[2], t.fa === a[0]) }).join('') + '</select></label>' }
    h += '<p class="tx">' + esc(f[5]) + '</p>';
  }
  return h;
}
function ficas(t, k, lista, tem, nome, ld) { return '<div class="cx">' + lista.map(function (x) { return '<button type="button" data-t="' + t + '" data-k="' + esc(k) + '" data-v="' + esc(x) + '" aria-pressed="' + (tem.indexOf(x) >= 0) + '"' + (ld && ld(x) ? ' class="ld"' : '') + '>' + nome(x) + '</button>' }).join('') + '</div>' }
function pericias() {
  return C5.com(S, function () {
    var SKN = {}; K.SKL.forEach(function (s) { SKN[s[0]] = s[1] });
    var fx = K.skFixed(), all = K.skAll(), h = '<div class="bloco"><h3>Perícias</h3>';
    if (fx.list.length) h += '<p class="cp">Da raça e do antecedente</p><div class="cx"><span class="fx0">' + fx.list.map(function (k) { return SKN[k] }).join(', ') + '</span></div>';
    K.skSources().forEach(function (s) { var meu = S.sk[s.id] || []; h += '<p class="cp">' + n1(s.label.replace(/^Classe \(.*\)$/, 'Classe')) + ': ' + s.n + '</p>' + ficas('sk', s.id, s.from.filter(function (k) { return meu.indexOf(k) >= 0 || !all.set[k] }), meu, function (k) { return SKN[k] }) });
    var ne = K.expCount(); if (ne) h += '<p class="cp">Especialização: ' + ne + '</p>' + ficas('exp', '', Object.keys(all.set), S.exp, function (k) { return SKN[k] });
    h += '</div>';
    var defs = K.choiceDefs(); if (defs.length) {
      h += '<div class="bloco"><h3>Opções de classe</h3>';
      defs.forEach(function (d) { var tem = S.ch[d.li] || [], ops = D.opts[d.li].o.filter(function (o) { return K.reqOk(o[3]) && (!d.filtro || d.filtro(o)) });
        for (var i = 0; i < d.n; i++) h += '<label>' + n1(d.label) + (d.n > 1 ? ' ' + (i + 1) : '') + '<select data-t="ch" data-k="' + d.li + '" data-i="' + i + '">' + ops.map(function (o) { return opt(o[0], n1(o[1]), tem[i] === o[0]) }).join('') + '</select></label>' });
      h += '</div>';
    }
    return h;
  });
}
function magias() {
  return C5.com(S, function () {
    var cn = K.spCounts(), gratis = K.freeSpells().concat(K.raceSpells()).map(function (x) { return x[0] }).concat(S.sp.rc, S.sp.sc), h = '';
    if (!cn && !gratis.length) return '';
    h = '<div class="bloco"><h3>Magias</h3>';
    var lista = K.spList(), mx = Math.min(3, K.maxSpLvl());
    function nome(k) { return n1(IX.sp[k][1]) } function semAuto(k) { return !FICHA5.AUTO[k] }
    function grupo(c, t, tem, n, rot) {
      var ks = D.spells.filter(function (x) { return x[2] === c && lista[x[0]] && gratis.indexOf(x[0]) < 0 }).map(function (x) { return x[0] }).sort(function (a, b) { return semAuto(a) - semAuto(b) || nome(a).localeCompare(nome(b)) }); if (!ks.length) return '';
      return '<details data-d="m' + c + '"' + (abertos['m' + c] ? ' open' : '') + '><summary>' + rot + '<span>' + tem.filter(function (k) { return IX.sp[k][2] === c }).length + (c ? '' : ' de ' + n) + '</span></summary>' + ficas(t, '', ks, tem, nome, semAuto) + '</details>' }
    if (cn) {
      if (cn.n) h += '<p class="cp">' + (cn.mode === 'book' ? 'Grimório: ' + S.sp.k.length + ' magias, ' + cn.prep + ' preparadas' : cn.mode === 'known' ? 'Magias conhecidas: ' + cn.n : 'Magias preparadas: ' + cn.n) + '</p>';
      if (cn.cant) h += grupo(0, 'tq', S.sp.c, cn.cant, 'Truques');
      for (var c = 1; c <= mx; c++) h += grupo(c, 'mg', S.sp.k, cn.n, c + 'º círculo');
    }
    gratis = gratis.filter(function (k, i) { return IX.sp[k] && gratis.indexOf(k) === i });
    if (gratis.length) h += '<p class="tx">Já vêm com a raça ou a subclasse: ' + gratis.map(nome).join(', ') + '.</p>';
    return h + '<p class="tx">* ainda não está no menu do combate; aparece na ficha completa.</p></div>';
  });
}
function pinta(foco) {
  var p = ctx.painel, y = p.scrollTop, at = document.activeElement, chave = at && p.contains(at) && at.dataset.t ? [at.dataset.t, at.dataset.k, at.dataset.i, at.dataset.v] : null;
  try { calcula() } catch (e) { console.error(e); aviso = 'Não consegui montar essa combinação.' }
  var c = IX.cls[S.cls], r = IX.race[S.race], semSub = S.lvl < c.subLv, falta = FICHA5.problemas(S);
  var h = '<button type="button" class="ic fx" data-t="x" aria-label="Fechar" title="Fechar (Esc)">' + ctx.ic('x') + '</button>';
  h += '<div class="cab2"><div class="rtg"><img src="' + ctx.retratoMini(cfg, fi) + '" alt=""></div><div class="cn"><h2>Trocar personagem</h2><p class="cl2">No lugar de ' + esc(u.name) + '</p><div class="tpq">' + ctx.heroisU().map(function (x) { return '<button type="button" data-t="u" data-v="' + x.i + '" aria-pressed="' + (x === u) + '" aria-label="' + esc(x.name) + '" title="' + esc(x.name) + '"><img src="' + x.busto + '" alt=""></button>' }).join('') + '</div></div></div>';
  h += '<div class="tpc"><label class="todo">Nome<input data-t="nome" data-k="" maxlength="24" autocomplete="off" value="' + esc(cfg.nome) + '"></label>' +
    '<label>Raça<select data-t="race" data-k="">' + D.races.slice().sort(function (a, b) { return a.n.localeCompare(b.n) }).map(function (x) { return opt(x.k, n1(x.n), x.k === S.race) }).join('') + '</select></label>' +
    '<label>Sub-raça<select data-t="sr" data-k=""' + (r.subs.length < 2 ? ' disabled' : '') + '>' + (r.subs.length < 2 ? opt('', '—', 1) : r.subs.map(function (x) { return opt(x.k, n1(x.n), x.k === S.sr) }).join('')) + '</select></label>' +
    '<label>Classe<select data-t="cls" data-k="">' + D.classes.slice().sort(function (a, b) { return a.n.localeCompare(b.n) }).map(function (x) { return opt(x.k, n1(x.n), x.k === S.cls) }).join('') + '</select></label>' +
    '<label>' + (semSub ? 'Subclasse (do ' + c.subLv + 'º nível)' : 'Subclasse') + '<select data-t="sub" data-k=""' + (semSub ? ' disabled' : '') + '>' + c.subs.map(function (x) { return opt(x.k, n1(x.n), x.k === (S.sub || cfg.sub)) }).join('') + '</select></label>' +
    '<div class="cp">Nível<div class="nv">' + [1, 2, 3, 4, 5].map(function (l) { return '<button type="button" data-t="lvl" data-v="' + l + '" aria-pressed="' + (S.lvl === l) + '">' + l + '</button>' }).join('') + '</div></div>' +
    miniatura() + '</div>';
  h += '<div class="num">' + [['CA', fi.ca], ['PV', fi.pv], ['Desloc.', R5.m(fi.desloc)], ['Iniciativa', sn(fi.ini)], ['Proficiência', sn(fi.prof)], ['Percepção passiva', fi.pp]].map(function (x) { return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>' }).join('') + '</div>';
  h += '<div class="grade"><div>' + atributos() + '</div><div>' + pericias() + '</div><div><div class="bloco"><h3>Ataques</h3><ul class="lis arm">' + fi.armas.map(function (a) { return '<li><span class="n"><b class="nm">' + a.nome + '</b></span><b>' + sn(a.ataque) + '</b><span class="dn">' + a.dano + ' ' + a.tipo + '</span></li>' }).join('') + '</ul></div>' + magias() + '</div></div>';
  var oc = ctx.ocupado();
  h += '<div class="rod">' + (aviso || falta.length ? '<p class="av" role="status">' + esc(aviso || falta[0]) + '</p>' : '') + (ctx.grupo && ctx.grupo[u.slot] ? '<button type="button" class="lg" data-t="volta">Voltar a ' + FICHA5.HEROIS[u.slot].nome + '</button>' : '') + '<button type="button" class="lg pri" data-t="ok">Entrar na batalha</button></div>';
  p.className = 'fc placa ally tp'; p.innerHTML = h; p.scrollTop = foco ? 0 : y; aviso = '';
  if (chave) { var q = [].filter.call(p.querySelectorAll('[data-t]'), function (e) { var d = e.dataset; return d.t === chave[0] && d.k === chave[1] && d.i === chave[2] && d.v === chave[3] })[0]; if (q && !q.disabled) q.focus({ preventScroll: true }) }
}
/* ---------------------------------------------------------------- mudanças */
function apaga() { [].forEach.call(arguments, function (k) { delete cfg[k] }) }
/* escolher uma ficha nova com a cota cheia tira a última escolhida */
function poe(tem, k, n) { if (tem.indexOf(k) >= 0) return tem; return [k].concat(tem).slice(0, Math.max(n, 1)) }
function muda(d, v) {
  var k = d.k;
  if (d.t === 'nome') { cfg.nome = nomeLimpo(v) }
  else if (d.t === 'race') { cfg.race = v; apaga('sr', 'ra', 'rfeat', 'sk', 'exp'); if (cfg.mini) delete cfg.mini.pele }
  else if (d.t === 'sr') { cfg.sr = v; apaga('ra', 'rfeat', 'sk', 'exp') }
  else if (d.t === 'cls') { cfg.cls = v; apaga('sub', 'base', 'ra', 'asi', 'rfeat', 'sk', 'exp', 'ch', 'truques', 'magias', 'vis', 'bg'); if (cfg.mini) { delete cfg.mini.roupa; delete cfg.mini.cab } }
  else if (d.t === 'mini') { cfg.mini = Object.assign({}, cfg.mini); cfg.mini[k] = v; if (k === 'set') { delete cfg.mini.pent; delete cfg.mini.roupa } }
  else if (d.t === 'sub') { cfg.sub = v; apaga('ch', 'sk', 'exp', 'truques', 'magias') }
  else if (d.t === 'lvl') cfg.lvl = +v;
  else if (d.t === 'at') { var b = copia(S.base); b[k] += +v; cfg.base = b }
  else if (d.t === 'ra') { cfg.ra = S.ra.slice(); cfg.ra[+k] = v }
  else if (d.t === 'tal' || d.t === 'fa') {
    var cur = k === 'rf' ? S.rfeat : S.asi[+k.slice(1)], novo;
    if (d.t === 'fa') novo = Object.assign({}, cur, { fa: v }); else if (v.indexOf('f:') === 0) novo = { t: 'feat', f: v.slice(2), fa: '' }; else novo = { t: 'asi', a: v.split('+')[0], b: v.split('+')[1] };
    if (k === 'rf') cfg.rfeat = novo; else { cfg.asi = cfg.asi || {}; cfg.asi[+k.slice(1)] = novo }
  }
  else if (d.t === 'sk') { var fonte = C5.com(S, function () { return K.skSources() }).filter(function (s) { return s.id === k })[0]; cfg.sk = copia(S.sk); cfg.sk[k] = poe(S.sk[k] || [], v, fonte.n) }
  else if (d.t === 'exp') cfg.exp = poe(S.exp, v, S.exp.length);
  else if (d.t === 'ch') { cfg.ch = copia(S.ch); var L = cfg.ch[k], i = +d.i, j = L.indexOf(v); if (j >= 0) L[j] = L[i]; L[i] = v }
  else if (d.t === 'tq') cfg.truques = poe(S.sp.c, v, S.sp.c.length);
  else if (d.t === 'mg') cfg.magias = poe(S.sp.k, v, S.sp.k.length);
}
function entra(novo) {
  if (ctx.ocupado()) { aviso = 'Espere a jogada terminar e toque de novo.'; pinta(); return }
  if (novo && !cfg.nome.trim()) cfg.nome = FICHA5.HEROIS[u.slot].nome;
  if (novo && ctx.U.some(function (o) { return o !== u && o.name === cfg.nome })) { aviso = 'Já tem alguém chamado ' + cfg.nome + ' na batalha.'; pinta(); return }
  if (novo) { cfg.vis = S.vis; cfg.sub = S.sub || cfg.sub } var c = novo ? copia(cfg) : null; ctx.fecha(); ctx.troca(u, c);
}
ctx.painel.addEventListener('click', function (e) {
  if (!ctx.painel.classList.contains('tp')) return; var b = e.target.closest('button[data-t]'); if (!b || b.disabled) return; var d = b.dataset;
  if (d.t === 'x') { ctx.fecha(); return } if (d.t === 'ok') { entra(true); return } if (d.t === 'volta') { entra(false); return }
  if (d.t === 'u') { abre(ctx.U[+d.v]); return }
  muda(d, d.v); pinta();
});
ctx.painel.addEventListener('change', function (e) { if (!ctx.painel.classList.contains('tp') || !e.target.dataset.t) return; muda(e.target.dataset, e.target.value); pinta() });
ctx.painel.addEventListener('toggle', function (e) { var k = e.target.dataset && e.target.dataset.d; if (k) abertos[k] = e.target.open }, true);
function abre(x) { u = x; cfg = cfgDe(x); aviso = ''; ctx.abre(); pinta(true); try { ctx.painel.querySelector('[data-t=x]').focus({ preventScroll: true }) } catch (e) {} }
return { abre: abre, cfg: function () { return cfg }, ficha: function () { return fi } };
};
