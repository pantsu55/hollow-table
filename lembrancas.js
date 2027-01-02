/* Mestre: memórias e anotações dos jogadores (ler, criar, alterar, apagar, histórico, devolver e recuperar do backup).
   Só funciona onde o banco tem as tabelas mem_*; sem elas, nada aparece. */
window.Lembrancas = function (X) {
  'use strict';
  const esc = X.esc, J = { 'Content-Type': 'application/json' };
  const CAMPOS = { memory: [['cap', 'Título'], ['note', 'Anotação'], ['path', 'Imagem']], notes: [['title', 'Título'], ['text', 'Texto']] };
  const CH = { memory: 'items', notes: 'notes' };
  const TIPO = { original: 'Como estava antes de você mexer', criada: 'Criada por você', editada: 'Alterada por você', apagada: 'Apagada por você', restaurada: 'Devolvida por você', recuperada: 'Recuperada do backup', jogador: 'Mudança do jogador', conflito: 'O jogador escreveu sem ter visto a sua alteração. Não apareceu para ele.', apagada_jogador: 'Apagada pelo jogador' };
  const MEUS = ['criada', 'editada', 'apagada', 'restaurada', 'recuperada'];
  const SEM = 'Não tive resposta da nuvem. Toque em Tentar de novo: a mudança não se repete.';
  let S = null, el = null;
  const has = {};

  /* ---------- nuvem ---------- */
  async function rpc(fn, a) {
    const r = await X.req('/rest/v1/rpc/' + fn, { method: 'POST', headers: J, body: JSON.stringify(a) });
    if (!r.ok) { const j = await r.json().catch(function () { return {}; }), e = new Error(j.message || 'falhou'); e.status = r.status; e.certo = r.status >= 400 && r.status < 500; throw e; }
    return r.json();
  }
  async function rows(t, q) {
    const out = [];
    for (;;) {
      const r = await X.req('/rest/v1/' + t + '?' + q + '&limit=1000&offset=' + out.length);
      if (!r.ok) throw new Error(t);
      const j = await r.json(); Array.prototype.push.apply(out, j);
      if (!j.length) return out;
    }
  }
  /* true quando o banco já tem o histórico */
  async function ready(cid) {
    if (has[cid] !== undefined) return has[cid];
    try { const r = await X.req('/rest/v1/mem_versoes?campaign_id=eq.' + cid + '&select=n&limit=1'); if (r.ok) has[cid] = true; else if (r.status === 404) has[cid] = false; } catch (e) { /* tenta depois */ }
    return has[cid] === true;
  }
  const obj = function (b, p) { return '/storage/v1/object/' + b + '/' + p.split('/').map(encodeURIComponent).join('/'); };
  /* null = o arquivo não existe */
  async function pega(b, p) {
    const r = await X.req(obj('authenticated/' + b, p));
    if (r.status === 400 || r.status === 404) return null;
    if (!r.ok) throw new Error('arquivo');
    return r.blob();
  }
  async function sha(blob) { return Array.prototype.map.call(new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }
  async function tipoDe(blob) {
    const b = new Uint8Array(await blob.slice(0, 12).arrayBuffer()), t = function (i, s) { return s.every(function (v, n) { return b[i + n] === v; }); };
    if (t(0, [0xFF, 0xD8])) return ['jpg', 'image/jpeg'];
    if (t(0, [0x89, 0x50, 0x4E, 0x47])) return ['png', 'image/png'];
    if (t(0, [0x52, 0x49, 0x46, 0x46]) && t(8, [0x57, 0x45, 0x42, 0x50])) return ['webp', 'image/webp'];
    throw certo('O formato desta foto não é aceito.');
  }
  function certo(m) { const e = new Error(m); e.certo = true; return e; }
  async function envia(b, p, blob, tipo) {
    const r = await X.req(obj(b, p), { method: 'POST', headers: { 'Content-Type': tipo }, body: blob });
    if (r.ok || r.status === 409) return;
    const j = await r.json().catch(function () { return {}; });
    if (String(j.statusCode) === '409') return;
    throw new Error('envio');
  }
  async function copiaDe(blob) { const t = await tipoDe(blob), nome = S.cid + '/mem-' + await sha(blob) + '.' + t[0]; await envia('mesa', nome, blob, t[1]); return nome; }
  /* guarda a foto do jogador antes de mexer. Sem a cópia, nada é mudado */
  async function guarda(path) {
    if (!path) return null;
    const v = S.vers.filter(function (x) { return x.copia && x.retrato.path === path; })[0];
    if (v) return v.copia;
    const b = await pega('players', path);
    return b ? copiaDe(b) : null;
  }
  async function jpeg(f, max) {
    const u = URL.createObjectURL(f);
    try {
      const i = await new Promise(function (ok, no) { const x = new Image(); x.onload = function () { ok(x); }; x.onerror = no; x.src = u; }), k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k));
      const g = c.getContext('2d'); g.fillStyle = '#0A0912'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
      return await new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error('jpeg')); }, 'image/jpeg', 0.86); });
    } finally { URL.revokeObjectURL(u); }
  }
  const novoId = function (t) { return Math.abs(t || Date.now()).toString(36) + Math.random().toString(36).slice(2, 6); };
  const caminho = function (uid) { return S.cid + '/' + uid + '/mem-' + novoId() + '.jpg'; };

  /* ---------- imagens na tela ---------- */
  const urls = {};
  async function url(path, copia) {
    if (urls[path]) return urls[path];
    const c = copia || (S.vers.filter(function (v) { return v.copia && v.retrato.path === path; })[0] || {}).copia;
    const b = await pega('players', path) || (c ? await pega('mesa', c) : null);
    if (!b) throw new Error('sem foto');
    return (urls[path] = URL.createObjectURL(b));
  }
  function img(path, copia, cls) { return path ? '<span class="lm-i ' + (cls || '') + '"><img alt="" data-lp="' + esc(path) + '"' + (copia ? ' data-lc="' + esc(copia) + '"' : '') + (urls[path] ? ' src="' + urls[path] + '"' : '') + '></span>' : ''; }
  function hidrata() { el.querySelectorAll('img[data-lp]:not([src])').forEach(function (im) { url(im.dataset.lp, im.dataset.lc).then(function (u) { im.src = u; }, function () { im.closest('.lm-i').classList.add('off'); im.alt = 'Foto indisponível'; }); }); }

  /* ---------- estado ---------- */
  const nome = function (uid) { return (S.members.filter(function (m) { return m.user_id === uid; })[0] || {}).name || 'Jogador'; };
  const lista = function () { return (S.doc && S.doc[CH[S.k]]) || []; };
  const item = function (id) { return lista().filter(function (x) { return x.id === id; })[0] || null; };
  const ver = function (id) { return S.vers.filter(function (v) { return v.item === id; }); };
  const campo = function (x, f) { return (x && x[f]) || ''; };
  const titulo = function (x) { return campo(x, S.k === 'memory' ? 'cap' : 'title') || 'Sem título'; };
  const resumo = function (x) { return campo(x, S.k === 'memory' ? 'note' : 'text'); };
  const coisa = function () { return S.k === 'memory' ? 'memória' : 'anotação'; };
  const quando = function (t) { return new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  const local = function (t) { const d = new Date(t); return new Date(t - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

  async function carrega() {
    const s = S, uid = s.uid, k = s.k;
    s.carga = true; s.erro = ''; pinta();
    try {
      const r = await Promise.all([rpc('memoria_ler', { cid: s.cid, uid: uid, k: k }), rows('mem_versoes', 'campaign_id=eq.' + s.cid + '&user_id=eq.' + uid + '&kind=eq.' + k + '&select=*&order=n')]);
      if (S !== s || s.uid !== uid || s.k !== k) return;
      s.doc = r[0].doc; s.marcas = r[0].marcas || {}; s.vers = r[1];
    } catch (e) { if (S !== s || s.uid !== uid || s.k !== k) return; s.erro = 'Não consegui abrir agora. Tente de novo.'; }
    s.carga = false; pinta();
  }
  function vai(t, x) { Object.assign(S, { tela: t, msg: '', tom: '', pede: null, op: null, descarta: null }, x || {}); pinta(); const c = el.querySelector('.lm-body'); if (c) c.scrollTop = 0; }
  function abreItem(id) { const x = item(id); if (!x) return; vai('item', { id: id, r: Object.assign({}, x), base: x, marca: S.marcas[id] || null, foto: null, atual: null }); }
  function sujo() {
    if (S.tela === 'novo') return !!(S.r.t || S.r.x || S.foto);
    return S.tela === 'item' && (!!S.foto || CAMPOS[S.k].some(function (c) { return campo(S.r, c[0]) !== campo(S.base, c[0]); }));
  }

  /* ---------- telas ---------- */
  function seg(n, v, ops) { return '<div class="seg lm-seg" role="radiogroup" aria-label="' + n + '">' + ops.map(function (o) { return '<button type="button" role="radio" aria-checked="' + (v === o[0]) + '" data-l="' + o[2] + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; }
  function aviso() { return S.msg ? '<p class="lm-msg ' + S.tom + '" role="alert">' + esc(S.msg) + '</p>' : ''; }
  function btn(l, t, c, x) { return '<button type="button" class="btn ' + (c || 'quiet') + '" data-l="' + l + '"' + (x || '') + (S.ocupado ? ' disabled' : '') + '>' + t + '</button>'; }
  function telaLista() {
    const l = lista(), vivos = {}; l.forEach(function (x) { vivos[x.id] = 1; });
    const fora = {}; S.vers.forEach(function (v) { if (!vivos[v.item] && v.tipo !== 'conflito') fora[v.item] = v; });
    const ids = Object.keys(fora);
    const head = '<div class="lm-pick"><div class="field"><label for="lm-uid">Jogador</label><select id="lm-uid">' + S.members.map(function (m) { return '<option value="' + esc(m.user_id) + '"' + (m.user_id === S.uid ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + '</select></div>' +
      seg('O que ver', S.k, [['memory', 'Memórias', 'kind'], ['notes', 'Anotações', 'kind']]) + '</div>';
    if (S.carga) return head + '<p class="hint" role="status">Abrindo…</p>';
    if (S.erro) return head + '<p class="lm-msg ruim" role="alert">' + esc(S.erro) + '</p>' + btn('recarrega', 'Tentar de novo');
    const cartao = function (x, apagada) {
      const vs = ver(x.id).filter(function (v) { return v.tipo !== 'conflito'; }), mexi = vs.some(function (v) { return MEUS.indexOf(v.tipo) >= 0; });
      return '<li><button type="button" class="lm-c" data-l="' + (apagada ? 'hist' : 'abre') + '" data-v="' + esc(x.id) + '">' + (S.k === 'memory' ? img(x.path, apagada && apagada.copia) : '') + '<span class="lm-t"><b>' + esc(titulo(x)) + '</b><span>' + esc(resumo(x)) + '</span></span>' +
        (apagada ? '<em>' + (apagada.tipo === 'apagada' ? 'apagada por você' : 'apagada pelo jogador') + '</em>' : (mexi ? '<em>alterada</em>' : '')) + '</button></li>';
    };
    return head + aviso() + '<div class="row lm-acts">' + btn('novo', S.k === 'memory' ? 'Criar memória' : 'Criar anotação', 'primary') + btn('recarrega', 'Atualizar', 'ghost') + '</div>' +
      (l.length ? '<ul class="lm-l ' + S.k + '">' + l.map(function (x) { return cartao(x); }).join('') + '</ul>' : '<p class="empty-hint">' + esc(nome(S.uid)) + ' ainda não tem nada aqui.</p>') +
      (ids.length ? '<section class="sec"><h3>Apagadas</h3><ul class="lm-l ' + S.k + '">' + ids.map(function (i) { return cartao(Object.assign({}, fora[i].retrato, { id: i }), fora[i]); }).join('') + '</ul></section>' : '') +
      '<div class="lm-foot">' + (S.vers.length ? btn('hist', 'Histórico completo', 'ghost sm', ' data-v=""') : '') + btn('backup', 'Recuperar de um backup', 'ghost sm') + '</div>';
  }
  function campos(r, novo) {
    const t = S.k === 'memory' ? ['cap', 'note'] : ['title', 'text'], f = S.foto ? S.foto.url : '';
    return (S.k === 'memory' ? '<div class="lm-foto">' + (f ? '<span class="lm-i big"><img alt="" src="' + f + '"></span>' : img(r.path, null, 'big')) + '<label class="btn quiet sm file-btn">' + (f || r.path ? 'Trocar a imagem' : 'Escolher a imagem') + '<input type="file" id="lm-file" accept="image/*"></label></div>' : '') +
      '<div class="field"><label for="lm-a">Título</label><input type="text" id="lm-a" data-c="' + t[0] + '" maxlength="80" value="' + esc(campo(r, t[0])) + '"></div>' +
      '<div class="field"><label for="lm-b">' + (S.k === 'memory' ? 'Anotação' : 'Texto') + '</label><textarea id="lm-b" data-c="' + t[1] + '" rows="7" maxlength="' + Math.max(S.k === 'memory' ? 2000 : 20000, campo(r, t[1]).length) + '">' + esc(campo(r, t[1])) + '</textarea></div>' +
      (novo ? '<div class="field narrow"><label for="lm-at">Parece guardada em</label><input type="datetime-local" id="lm-at" value="' + esc(r.at) + '"></div>' : '');
  }
  /* antes de qualquer mudança: silêncio é o padrão, e a escolha é feita toda vez */
  function pergunta() {
    const p = S.pede; if (!p) return '';
    const q = esc(nome(S.uid));
    if (S.op && S.op.falhou) return '<div class="lm-ask"><p>' + esc(SEM) + '</p><div class="row">' + btn('faz', 'Tentar de novo', 'primary') + btn('naofaz', 'Voltar', 'ghost') + '</div></div>';
    if (p === 'apagar') return '<div class="lm-ask"><p>Ela some do celular de ' + q + ', em silêncio. O histórico fica com você e dá para devolver.</p><div class="row">' + btn('faz', S.ocupado ? 'Apagando…' : 'Apagar', 'danger-fill') + btn('naofaz', 'Cancelar', 'ghost') + '</div></div>';
    return '<div class="lm-ask"><p>Dar um sinal no celular de ' + q + '?</p><div class="row">' + btn('faz', S.ocupado ? 'Salvando…' : 'Não, em silêncio', 'primary') + btn('fazsinal', 'Sim, tremer uma vez', ' ') + btn('naofaz', 'Cancelar', 'ghost') + '</div></div>';
  }
  function telaItem() {
    const mexi = ver(S.id).length;
    return '<h3>' + esc(nome(S.uid)) + '</h3>' + aviso() + (S.atual ? '<div class="lm-box"><h4>Como está agora no jogador</h4><b>' + esc(titulo(S.atual)) + '</b><p>' + esc(resumo(S.atual)) + '</p></div>' : '') + campos(S.r) +
      (S.pede ? pergunta() : '<div class="row">' + btn('salva', 'Salvar alteração', 'primary') + btn('apaga', 'Apagar', 'danger') + (mexi ? btn('hist', 'Histórico e devolver', 'quiet', ' data-v="' + esc(S.id) + '"') : '') + '</div>');
  }
  function telaNovo() { return '<h3>' + (S.k === 'memory' ? 'Nova memória' : 'Nova anotação') + ' para ' + esc(nome(S.uid)) + '</h3>' + aviso() + campos(S.r, true) + (S.pede ? pergunta() : '<div class="row">' + btn('salva', 'Criar', 'primary') + '</div>'); }
  function telaHist() {
    const l = (S.id ? ver(S.id) : S.vers).slice().reverse();
    return '<h3>' + (S.id ? 'Histórico: ' + esc(titulo(item(S.id) || (l[0] || {}).retrato)) : 'Histórico completo de ' + esc(nome(S.uid))) + '</h3><p class="hint">Só você vê este histórico.</p>' + aviso() +
      '<ol class="lm-h">' + l.map(function (v) {
        const some = v.tipo === 'apagada' || v.tipo === 'apagada_jogador';
        return '<li class="' + (MEUS.indexOf(v.tipo) >= 0 ? 'meu' : '') + '"><div class="lm-hh"><b>' + TIPO[v.tipo] + '</b><span>' + quando(v.quando) + (v.sinal ? ' · com tremor' : '') + (v.importada ? ' · veio do backup' : '') + '</span></div>' +
          '<div class="lm-hb">' + img(v.retrato.path, v.copia) + '<div><b>' + esc(titulo(v.retrato)) + '</b><p>' + esc(resumo(v.retrato)) + '</p></div></div>' +
          (some ? '' : btn('compara', 'Comparar e devolver esta', 'quiet sm', ' data-v="' + v.n + '" data-i="' + esc(v.item) + '"')) + '</li>';
      }).join('') + '</ol>';
  }
  function bloco(t, x, copia, cls) {
    return '<div class="lm-box ' + (cls || '') + '"><h4>' + t + '</h4>' + (x ? img(x.path, copia) + '<b>' + esc(titulo(x)) + '</b><p>' + esc(resumo(x)) + '</p>' : '<p class="muted">Não está no celular.</p>') + '</div>';
  }
  function telaCompara() {
    const c = S.c;
    if (!c) return aviso() + (S.ocupado ? '<p class="hint" role="status">Comparando…</p>' : btn('recompara', 'Tentar de novo'));
    const abertos = c.conflitos || [], quem = esc(nome(S.uid));
    const dec = S.duvida.map(function (f) {
      const r = function (v, t) { return '<label class="lm-r"><input type="radio" name="d-' + f + '" data-d="' + f + '" value="' + v + '"' + (S.dec[f] === v ? ' checked' : '') + (S.ocupado ? ' disabled' : '') + '><span>' + t + '</span></label>'; };
      const rot = f === 'item' ? (c.atual ? 'Você a tinha apagado, mas ela está no celular' : quem + ' apagou') : (CAMPOS[S.k].filter(function (x) { return x[0] === f; })[0] || [f, f === 'show' ? 'Ligação com a imagem mostrada' : f])[1] + ': ' + quem + ' mudou depois';
      return '<fieldset class="lm-dec"><legend>' + rot + '</legend>' + r('versao', f === 'item' ? 'Devolver esta versão' : 'Usar o desta versão') + r('atual', f === 'item' ? 'Deixar como está' : 'Ficar com o de ' + quem) + '</fieldset>';
    }).join('');
    const nada = !c.proposto || ['cap', 'note', 'path', 'show', 'title', 'text'].every(function (f) { return campo(c.proposto, f) === campo(c.atual, f); }) && !!c.atual;
    return '<h3>Devolver para ' + quem + '</h3>' + aviso() + '<div class="lm-4">' + (c.original ? bloco('Original', c.original) : '') + bloco('Sua última alteração', c.alterada) + bloco('Agora no celular', c.atual) + bloco('Versão escolhida', c.escolhida, c.copia) + '</div>' + dec +
      (abertos.length ? '<p class="lm-msg">Escolha acima para ver como vai ficar.</p>' : bloco('Como vai ficar', c.proposto, c.copia, 'vai') + ((c.juntados || []).length ? '<p class="hint">O que ' + quem + ' acrescentou depois foi mantido.</p>' : '')) +
      (S.pede ? pergunta() : '<div class="row">' + (abertos.length ? '' : (nada ? '<p class="hint">Já está assim. Não há o que devolver.</p>' : btn('devolve', 'Devolver', 'primary'))) + '</div>');
  }
  function telaBackup() {
    const b = S.b;
    const top = '<h3>Recuperar de um backup</h3>' + aviso();
    if (!b) return top + '<p class="hint">Escolha o arquivo .zip de “Baixar backup completo”. Primeiro eu mostro o que falta; nada muda antes de você escolher.</p><label class="btn primary file-btn">' + (S.ocupado ? 'Lendo…' : 'Escolher o arquivo') + '<input type="file" id="lm-zip" accept=".zip,application/zip"' + (S.ocupado ? ' disabled' : '') + '></label>';
    if (b.fim) return top + '<p class="lm-msg ' + (b.ruins.length ? 'ruim' : 'bom') + '" role="status">' + esc(b.fim) + '</p>' + (b.ruins.length ? '<ul class="lm-ruins">' + b.ruins.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' + btn('recupera', 'Tentar de novo', 'primary') : '') + btn('volta', 'Pronto');
    const cont = function (s) { return b.itens.filter(function (x) { return x.sit === s; }).length; };
    const linha = function (x, i) { const k = S.k; S.k = x.k; const t = '<label class="lm-r item"><input type="checkbox" data-b="' + i + '"' + (x.on ? ' checked' : '') + '><span><b>' + esc(titulo(x.item)) + '</b> <small>' + esc(nome(x.uid)) + ', ' + coisa() + '</small><br>' + esc(resumo(x.item).slice(0, 160)) + '</span></label>'; S.k = k; return t; };
    const grupo = function (sits, t, h) { const l = b.itens.map(function (x, i) { return [x, i]; }).filter(function (p) { return sits.indexOf(p[0].sit) >= 0; }); return l.length ? '<section class="sec"><h3>' + t + '</h3><p class="hint">' + h + '</p>' + l.map(function (p) { return linha(p[0], p[1]); }).join('') + '</section>' : ''; };
    const q = b.itens.filter(function (x) { return x.on; }).length;
    return top + '<p class="hint">Backup de ' + esc(b.data) + '. Iguais às de agora: ' + cont('igual') + '. Mudaram desde então: ' + cont('diferente') + ' (ficam como estão).' + (cont('saiu_da_mesa') ? ' De quem saiu da mesa: ' + cont('saiu_da_mesa') + '.' : '') + '</p>' +
      grupo(['possivel_perda'], 'Sumiram sem registro', 'Podem ter se perdido, ou o jogador pode ter apagado.') + grupo(['apagada_pelo_mestre', 'apagada_pelo_jogador'], 'Apagadas de propósito', 'Alguém as apagou. Marque só se quiser mesmo trazer de volta.') +
      (b.novas.length ? '<section class="sec"><h3>Histórico</h3><label class="lm-r item"><input type="checkbox" data-bh' + (b.comHist ? ' checked' : '') + '><span>Juntar ' + b.novas.length + (b.novas.length === 1 ? ' versão que falta' : ' versões que faltam') + ' ao histórico. Não muda nada no celular dos jogadores.</span></label></section>' : '') +
      '<div class="row">' + (q || (b.novas.length && b.comHist) ? btn('recupera', S.ocupado ? esc(S.passo || 'Recuperando…') : (q ? 'Recuperar ' + q : 'Juntar o histórico'), 'primary') : '<p class="hint">' + (b.itens.some(function (x) { return x.sit === 'possivel_perda' || /^apagada/.test(x.sit); }) ? 'Marque o que quer recuperar.' : 'Não falta nada.') + '</p>') + '</div>';
  }
  function pinta() {
    if (!S) return;
    const T = { lista: telaLista, item: telaItem, novo: telaNovo, hist: telaHist, compara: telaCompara, backup: telaBackup }[S.tela], b = el.querySelector('.lm-body'), y = b ? b.scrollTop : 0;
    el.innerHTML = '<div class="lm-in"><header class="lm-head">' + (S.tela === 'lista' ? '<span></span>' : btn('volta', 'Voltar', 'quiet sm')) + '<h2>Memórias e anotações</h2>' + btn('fecha', 'Fechar', 'quiet sm') + '</header>' +
      (S.descarta ? '<div class="lm-ask"><p>Descartar o que você escreveu?</p><div class="row">' + btn('descarta', 'Descartar', 'danger-fill') + btn('fica', 'Continuar aqui', 'ghost') + '</div></div>' : '') + '<div class="lm-body">' + T() + '</div></div>';
    el.querySelector('.lm-body').scrollTop = y; hidrata();
    const a = el.querySelector('.lm-ask'); if (a) a.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- mudanças ---------- */
  function diz(m, tom) { S.msg = m; S.tom = tom || 'ruim'; }
  /* monta o pedido uma vez só; tentar de novo manda o mesmo pedido */
  async function faz(sinal) {
    const s = S; if (s.ocupado) return;
    if (!s.op) s.op = { pedido: crypto.randomUUID(), sinal: !!sinal, tela: s.tela };
    const op = s.op; op.falhou = false; s.ocupado = true; s.msg = ''; pinta();
    let r = null;
    try {
      if (op.tela === 'compara') r = await fazDevolver(s, op);
      else r = await fazAlterar(s, op);
    } catch (e) {
      if (S !== s) return;
      s.ocupado = false;
      if (e.status === 409 && op.acao === 'criar') { vai('lista'); diz('Criada.', 'bom'); await carrega(); return; } /* a tentativa anterior tinha dado certo */
      if (e.certo) { s.op = null; s.pede = null; diz('Nada foi mudado. ' + (/[a-zà-ú]/.test(e.message) ? e.message.charAt(0).toUpperCase() + e.message.slice(1) + '.' : '')); } else op.falhou = true;
      pinta(); return;
    }
    if (S !== s) return;
    s.ocupado = false; s.op = null; s.pede = null;
    if (r.ok) {
      const m = r.igual ? 'Nada mudou.' : (op.tela === 'compara' ? 'Devolvida.' : (op.acao === 'criar' ? 'Criada.' : (op.acao === 'apagar' ? 'Apagada. O histórico ficou guardado.' : 'Alterada. A original ficou guardada.'))) + (op.sinal ? ' O celular vai tremer quando ela aparecer.' : '');
      vai('lista'); diz(m + (r.aviso ? ' Atenção: ' + r.aviso + '.' : ''), 'bom'); await carrega(); return;
    }
    if (op.tela === 'compara') { s.c = null; s.dec = {}; s.duvida = []; await compara(); if (S === s) { diz(nome(s.uid) + ' acabou de mexer nesta ' + coisa() + '. Nada foi mudado: confira de novo antes de devolver.'); pinta(); } return; }
    /* mudou ou sumiu: o que o Mestre escreveu continua na tela */
    const sumiu = r.motivo === 'sumiu';
    try { const d = await rpc('memoria_ler', { cid: s.cid, uid: s.uid, k: s.k }); if (S !== s) return; s.doc = d.doc; s.marcas = d.marcas || {}; } catch (e) { /* fica a leitura anterior */ }
    const agora = item(s.id);
    if (agora && !sumiu) {
      CAMPOS[s.k].forEach(function (c) { if (campo(s.r, c[0]) === campo(s.base, c[0])) s.r[c[0]] = agora[c[0]]; });
      s.base = agora; s.marca = s.marcas[s.id] || null; s.atual = agora;
      diz(nome(s.uid) + ' acabou de mexer nesta ' + coisa() + '. Nada foi mudado: confira e salve de novo.');
    } else diz('Esta ' + coisa() + ' não está mais no celular de ' + nome(s.uid) + '. Nada foi mudado.');
    pinta();
  }
  async function fazAlterar(s, op) {
    const a = { cid: s.cid, uid: s.uid, k: s.k, pedido: op.pedido, sinal: op.sinal };
    if (!op.args) {
      if (s.pede === 'apagar') { op.acao = 'apagar'; op.args = { acao: 'apagar', it: s.id, mudancas: null, marca: s.marca, sinal: false }; }
      else if (s.tela === 'novo') {
        let t = new Date(s.r.at).getTime(); if (isNaN(t)) t = Date.now(); const l = lista(); let pos = l.findIndex(function (x) { return (x.at || 0) < t; });
        const m = { at: t }; CAMPOS[s.k].forEach(function (c) { if (c[0] !== 'path') m[c[0]] = campo(s.r, c[0]); });
        op.acao = 'criar'; s.novoIt = s.novoIt || novoId(t); op.args = { acao: 'criar', it: s.novoIt, mudancas: m, posicao: pos < 0 ? l.length : pos };
      } else {
        const m = {}; CAMPOS[s.k].forEach(function (c) { if (c[0] !== 'path' && campo(s.r, c[0]) !== campo(s.base, c[0])) m[c[0]] = campo(s.r, c[0]); });
        op.acao = 'editar'; op.args = { acao: 'editar', it: s.id, mudancas: m, marca: s.marca };
      }
    }
    if (s.k === 'memory') {
      if (op.acao !== 'criar' && op.args.copia === undefined) op.args.copia = await guarda(s.base.path);
      if (s.foto && op.acao !== 'apagar' && !op.args.copia_nova) {
        op.path = op.path || caminho(s.uid);
        await envia('players', op.path, s.foto.blob, 'image/jpeg');
        op.args.copia_nova = await copiaDe(s.foto.blob); op.args.mudancas.path = op.path;
      }
    }
    return rpc('memoria_alterar', Object.assign(a, op.args));
  }
  async function compara() {
    const s = S; s.ocupado = true; pinta();
    try {
      const d = Object.keys(s.dec).length ? s.dec : null, c = await rpc('memoria_comparar', { cid: s.cid, uid: s.uid, k: s.k, it: s.id, alvo: s.alvo, decisoes: d });
      if (S !== s || s.tela !== 'compara') return;
      s.msg = '';
      if (s.c && s.c.marca !== c.marca && d) { s.dec = {}; s.duvida = []; s.c = null; s.ocupado = false; await compara(); if (S === s) { diz(nome(s.uid) + ' acabou de mexer. Escolha de novo.'); pinta(); } return; }
      s.c = c;
      (c.conflitos || []).concat(c.mantidos || []).forEach(function (f) { if (s.duvida.indexOf(f) < 0) { s.duvida.push(f); if ((c.mantidos || []).indexOf(f) >= 0) s.dec[f] = 'atual'; } });
    } catch (e) { if (S !== s) return; s.msg = 'Não consegui comparar agora. Nada foi mudado.'; s.tom = 'ruim'; }
    s.ocupado = false; pinta();
  }
  async function fazDevolver(s, op) {
    const c = s.c, a = { cid: s.cid, uid: s.uid, k: s.k, it: s.id, alvo: s.alvo, pedido: op.pedido, marca: c.marca, decisoes: Object.keys(s.dec).length ? s.dec : null, sinal: op.sinal };
    if (s.k === 'memory' && c.atual && op.copia === undefined) op.copia = await guarda(c.atual.path);
    if (op.copia) a.copia = op.copia;
    if (op.caminho) a.caminho = op.caminho;
    let r = await rpc('memoria_restaurar', a);
    if (!r.ok && r.motivo === 'falta_foto') {
      const b = r.copia ? await pega('mesa', r.copia) : null;
      if (!b) throw certo('A foto desta versão não existe mais');
      op.caminho = caminho(s.uid); await envia('players', op.caminho, b, (await tipoDe(b))[1]);
      r = await rpc('memoria_restaurar', Object.assign(a, { caminho: op.caminho }));
    }
    return r;
  }

  /* ---------- backup ---------- */
  /* lê o .zip feito por este app (arquivos guardados sem compressão) e confere cada arquivo usado */
  const CRC = (function () { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t.push(c >>> 0); } return t; })();
  async function zipLe(f) {
    const dv = async function (a, b) { return new DataView(await f.slice(a, b).arrayBuffer()); }, ruim = certo('Este arquivo não parece um backup do Hollow Table');
    const n0 = Math.max(0, f.size - 66000), t = await dv(n0, f.size); let e = t.byteLength - 22;
    while (e >= 0 && t.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw ruim;
    const ini = t.getUint32(e + 16, true), tam = t.getUint32(e + 12, true), d = await dv(ini, ini + tam), E = {};
    for (let p = 0; p + 46 <= d.byteLength && d.getUint32(p, true) === 0x02014b50;) {
      const nl = d.getUint16(p + 28, true), nm = new TextDecoder().decode(new Uint8Array(d.buffer, p + 46, nl));
      E[nm] = { met: d.getUint16(p + 10, true), crc: d.getUint32(p + 16, true), tam: d.getUint32(p + 24, true), off: d.getUint32(p + 42, true) };
      p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
    }
    return {
      nomes: Object.keys(E),
      le: async function (nm) {
        const x = Object.prototype.hasOwnProperty.call(E, nm) ? E[nm] : null; if (!x) return null;
        if (x.met) throw certo('Use o arquivo .zip original, sem recompactar');
        const h = await dv(x.off, x.off + 30), a = x.off + 30 + h.getUint16(26, true) + h.getUint16(28, true), b = await f.slice(a, a + x.tam).arrayBuffer(), u = new Uint8Array(b);
        let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8);
        if (((c ^ 0xFFFFFFFF) >>> 0) !== x.crc) throw certo('O arquivo está danificado: ' + nm);
        return new Blob([b]);
      }
    };
  }
  const partes = function (l, n) { const o = []; for (let i = 0; i < l.length; i += n) o.push(l.slice(i, i + n)); return o; };
  const sit = async function (cid, l) { let o = []; for (const p of partes(l, 200)) o = o.concat(await rpc('memoria_recuperar_previa', { cid: cid, itens: p.map(function (x) { return { uid: x.uid, k: x.k, item: x.item }; }) })); return o; };
  async function leBackup(f) {
    const s = S; s.ocupado = true; s.msg = ''; pinta();
    try {
      const z = await zipLe(f); let m = null;
      for (const nm of z.nomes) { if (!/^mesas\/.*\.json$/.test(nm)) continue; const j = JSON.parse(await (await z.le(nm)).text()); if (j.mesa && j.mesa.id === s.cid) { m = j; break; } }
      if (!m) throw certo('Este backup não tem esta mesa');
      const itens = [];
      (m.fichas_e_memorias || []).forEach(function (r) {
        if (!CH[r.kind] || !r.data || !Array.isArray(r.data[CH[r.kind]])) return;
        r.data[CH[r.kind]].forEach(function (x, i) { if (x && typeof x.id === 'string') { const c = Object.assign({}, x); delete c.v; delete c.vf; delete c.sinal; itens.push({ uid: r.user_id, k: r.kind, item: c, pos: i, on: false, pedido: crypto.randomUUID() }); } });
      });
      const p = await sit(s.cid, itens); itens.forEach(function (x, i) { x.sit = p[i].situacao; });
      const tem = {}; (await rows('mem_versoes', 'campaign_id=eq.' + s.cid + '&select=pedido&order=user_id,kind,n')).forEach(function (v) { tem[v.pedido] = 1; });
      const novas = (m.historico_das_memorias || []).filter(function (v) { return !tem[v.pedido]; });
      const cf = await z.le('conferencia.json'), feito = cf ? JSON.parse(await cf.text()).feito_em : null;
      if (S !== s) return;
      s.b = { z: z, itens: itens, novas: novas, lotes: m.lotes_das_memorias || [], comHist: novas.length > 0, data: feito ? new Date(feito).toLocaleDateString('pt-BR') : 'data desconhecida', ruins: [], fim: '', feitas: 0, hist: 0 };
    } catch (e) { if (S !== s) return; diz(e.certo ? e.message + '.' : 'Não consegui ler o arquivo agora. Nada foi mudado.'); }
    s.ocupado = false; pinta();
  }
  async function recupera() {
    const s = S, b = s.b; if (s.ocupado) return;
    s.ocupado = true; b.fim = ''; b.ruins = []; s.passo = 'Recuperando…'; pinta();
    const nz = function (p) { return 'arquivos/' + X.bkName(p); };
    if (b.comHist && b.novas.length) {
      try {
        const cs = Array.from(new Set(b.novas.map(function (v) { return v.copia; }).filter(Boolean)));
        for (const c of cs) {
          if (c.indexOf(s.cid + '/mem-') !== 0 || await pega('mesa', c)) continue;
          const f = await b.z.le(nz('mesa/' + c));
          if (!f || c.indexOf(await sha(f)) < 0) { b.ruins.push('Uma foto do histórico não está no backup.'); continue; }
          await envia('mesa', c, f, (await tipoDe(f))[1]);
        }
        let l = b.lotes; for (const p of partes(b.novas, 200)) { b.hist += (await rpc('memoria_importar_historico', { cid: s.cid, versoes: p, lotes: l })).novas; l = []; }
        b.novas = [];
      } catch (e) { b.ruins.push('O histórico não foi juntado por inteiro.'); }
    }
    for (const x of b.itens.filter(function (y) { return y.on; })) {
      const t = (x.k === 'memory' ? x.item.cap : x.item.title) || 'Sem título';
      try {
        let cp = null;
        if (x.k === 'memory' && x.item.path) {
          if (x.item.path.indexOf(s.cid + '/' + x.uid + '/') !== 0) throw certo('foto de outra mesa');
          let f = await pega('players', x.item.path);
          if (!f) { f = await b.z.le(nz('players/' + x.item.path)); if (!f) throw certo('a foto não está no backup'); await envia('players', x.item.path, f, (await tipoDe(f))[1]); }
          cp = await copiaDe(f);
        }
        const r = await rpc('memoria_recuperar', { cid: s.cid, uid: x.uid, k: x.k, conteudo: x.item, pedido: x.pedido, copia: cp, posicao: x.pos });
        x.on = false; if (r.ok) { b.feitas++; x.sit = 'igual'; } else { x.sit = 'diferente'; b.ruins.push(t + ': já existe no celular; ficou como está.'); }
      } catch (e) { b.ruins.push(t + ': ' + (e.certo ? e.message : 'sem resposta da nuvem') + '.'); }
    }
    if (S !== s) return;
    b.fim = (b.feitas === 1 ? '1 recuperada' : b.feitas + ' recuperadas') + (b.hist ? ', ' + b.hist + (b.hist === 1 ? ' versão' : ' versões') + ' no histórico' : '') + (b.ruins.length ? '. Faltou:' : '.');
    s.ocupado = false; pinta();
  }

  /* ---------- toques ---------- */
  function sai(depois) { if (S.ocupado) return; if (sujo() && !S.descarta) { S.descarta = depois; pinta(); return; } S.foto = null; S.descarta = null; if (depois === 'fecha') { S = null; el.hidden = true; el.innerHTML = ''; } else volta(); }
  function volta() {
    if (S.tela === 'compara') { vai('hist', { id: S.deTudo ? '' : S.id }); return; }
    const re = S.tela === 'backup'; vai('lista'); if (re) carrega();
  }
  function clique(e) {
    const t = e.target.closest('[data-l]'); if (!t || !S || t.disabled) return;
    const l = t.dataset.l, v = t.dataset.v;
    if (l === 'fecha') sai('fecha');
    else if (l === 'volta') sai('volta');
    else if (l === 'descarta') { const d = S.descarta; S.r = S.base || {}; if (S.tela === 'novo') S.r = {}; S.foto = null; sai(d); }
    else if (l === 'fica') { S.descarta = null; pinta(); }
    else if (l === 'kind') { if (v !== S.k) { S.k = v; S.msg = ''; S.doc = null; S.vers = []; carrega(); } }
    else if (l === 'recarrega') { S.msg = ''; carrega(); }
    else if (l === 'abre') abreItem(v);
    else if (l === 'novo') vai('novo', { id: '', r: { at: local(Date.now()) }, base: null, marca: null, foto: null, atual: null, novoIt: '' });
    else if (l === 'hist') { if (sujo()) { diz('Salve ou descarte o que escreveu antes de abrir o histórico.'); pinta(); } else vai('hist', { id: v, deTudo: !v }); }
    else if (l === 'compara') { vai('compara', { id: t.dataset.i, alvo: +v, c: null, dec: {}, duvida: [] }); compara(); }
    else if (l === 'recompara') compara();
    else if (l === 'backup') vai('backup', { b: null });
    else if (l === 'recupera') recupera();
    else if (l === 'salva') {
      S.msg = ''; S.op = null;
      const t1 = S.k === 'memory' ? 'cap' : 'title', t2 = S.k === 'memory' ? 'note' : 'text';
      if (S.tela === 'novo' && S.k === 'memory' && !S.foto) diz('Escolha uma imagem para a memória.');
      else if (S.tela === 'novo' && !campo(S.r, t1).trim() && !campo(S.r, t2).trim()) diz('Escreva um título ou um texto.');
      else if (S.tela === 'item' && !sujo()) diz('Você ainda não mudou nada.', '');
      else S.pede = 'sinal';
      pinta();
    }
    else if (l === 'apaga') { S.op = null; S.pede = 'apagar'; pinta(); }
    else if (l === 'devolve') { S.op = null; S.pede = 'sinal'; pinta(); }
    else if (l === 'naofaz') { S.op = null; S.pede = null; pinta(); }
    else if (l === 'faz') faz(false);
    else if (l === 'fazsinal') faz(true);
  }
  async function muda(e) {
    const t = e.target; if (!S) return;
    if (t.id === 'lm-uid') { S.uid = t.value; S.doc = null; S.vers = []; S.msg = ''; carrega(); }
    else if (t.dataset.d) { S.dec[t.dataset.d] = t.value; compara(); }
    else if (t.dataset.b) { S.b.itens[+t.dataset.b].on = t.checked; pinta(); }
    else if (t.dataset.bh !== undefined) { S.b.comHist = t.checked; pinta(); }
    else if (t.id === 'lm-zip' && t.files[0]) leBackup(t.files[0]);
    else if (t.id === 'lm-file' && t.files[0]) {
      const s = S; try { const b = await jpeg(t.files[0], 1600); if (S !== s) return; s.foto = { blob: b, url: URL.createObjectURL(b) }; s.op = null; s.pede = null; } catch (x) { diz('Não consegui abrir esta imagem.'); } pinta();
    }
  }
  function escreve(e) {
    const t = e.target; if (!S || !S.r) return;
    const c = t.dataset.c || (t.id === 'lm-at' ? 'at' : ''); if (!c) return;
    S.r[c] = t.value;
    if (S.pede || S.op) { S.pede = null; S.op = null; const a = el.querySelector('.lm-ask'), p = t.selectionStart; if (a) { pinta(); const n = el.querySelector('#' + t.id); n.focus(); try { n.setSelectionRange(p, p); } catch (x) { /* data */ } } }
  }
  function abre(camp, uid) {
    const ms = (camp.members || []).slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'pt-BR'); });
    if (!ms.length) return;
    if (!el) { el = document.createElement('div'); el.id = 'lemb'; el.className = 'lemb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Memórias e anotações dos jogadores'); document.body.appendChild(el); el.addEventListener('click', clique); el.addEventListener('change', muda); el.addEventListener('input', escreve); el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); sai('fecha'); } }); }
    S = { cid: camp.id, members: ms, uid: uid || ms[0].user_id, k: 'memory', tela: 'lista', doc: null, marcas: {}, vers: [], msg: '', tom: '' };
    el.hidden = false; carrega();
  }
  return { ready: ready, open: abre, rpc: rpc, known: function (cid) { return has[cid] === true; } };
};
