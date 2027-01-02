/* Banco falso: imita o Supabase dentro do navegador (login, tabelas, arquivos e canal ao vivo), para testar o app e
   montar a prévia sem encostar nos dados de verdade. Carregue ANTES do script da página. Não vai para o app no ar.
   Guarda tudo no localStorage/IndexedDB deste navegador, com o prefixo "falso-". As páginas abertas conversam entre si.
   Quem está usando: index.html e tv.html = Mestre; jogar.html = jogador (?eu=bia|caio|davi|lia), e dentro do app do Mestre, o Mestre. */
(function () {
  'use strict';
  var HOST = 'ksucnjrmcagzepxahync.supabase.co', K = 'falso-db-v6';
  var U = { mestre: '00000000-0000-4000-8000-000000000001', bia: '00000000-0000-4000-8000-00000000000b', caio: '00000000-0000-4000-8000-00000000000c', davi: '00000000-0000-4000-8000-00000000000d', lia: '00000000-0000-4000-8000-00000000000e' };
  var C1 = '10000000-0000-4000-8000-000000000001', C2 = '10000000-0000-4000-8000-000000000002', M1 = '20000000-0000-4000-8000-000000000001';
  var qs = new URLSearchParams(location.search), isJog = /jogar(\.html)?$/.test(location.pathname) && !qs.get('embed');
  var EU = isJog ? (U[qs.get('eu')] ? qs.get('eu') : 'bia') : 'mestre';
  window.FALSO = { U: U, eu: EU, C1: C1, C2: C2 };

  /* sessão: cada página é uma pessoa, mesmo no mesmo navegador */
  var ses = JSON.stringify({ access_token: 'falso-' + EU, refresh_token: 'x', expires_at: 4102444800, user: { id: U[EU], email: EU + '@exemplo.com' } });
  var SG = Storage.prototype.getItem, SS = Storage.prototype.setItem, SR = Storage.prototype.removeItem, out = false;
  Storage.prototype.getItem = function (k) { return k === 'cdm-sb' ? (out ? null : ses) : SG.call(this, k); };
  Storage.prototype.setItem = function (k, v) { if (k === 'cdm-sb') { out = false; return; } SS.call(this, k, v); };
  Storage.prototype.removeItem = function (k) { if (k === 'cdm-sb') { out = true; return; } SR.call(this, k); };
  var uid = function () { return crypto.randomUUID ? crypto.randomUUID() : '3' + String(Math.random()).slice(2, 9) + '-0000-4000-8000-' + String(Math.random()).slice(2, 14); };
  var now = function () { return new Date().toISOString(); };

  function dh(cls, sub, anc, com, tr, x) {
    return Object.assign({ ancestry: anc, community: com, cls: cls, sub: sub, level: 2, prof: 1, tr: tr, evasion: 11, armor: { max: 4, v: 1 }, armorName: 'Gibão de couro', thr: { major: 8, severe: 16 }, hp: { max: 6, v: 2 }, stress: { max: 6, v: 1 }, hope: { max: 6, v: 3 }, gold: { h: 0, b: 0, c: 0 }, feats: '', bio: '' }, x);
  }
  function seed() {
    var S = function (u, nm, sheet) { return { campaign_id: C1, user_id: U[u], kind: 'sheet', data: { name: nm, daggerheart: sheet }, rev: 1, edited_by: U[u] }; };
    var mem = [['bia', 'Bia'], ['caio', 'Caio'], ['davi', 'Davi'], ['lia', 'Lia']].map(function (m) { return { user_id: U[m[0]], name: m[1] }; });
    var it = function (u, n, k, q, eq, d, w, notes, v) { return { id: uid(), campaign_id: C1, user_id: u ? U[u] : null, name: n, kind: k, qty: q, equipped: !!eq, data: d || {}, weight: w || 0, notes: notes || '', value: v || '', created_at: now(), updated_at: now() }; };
    var ago = function (m) { return new Date(Date.now() - m * 60000).toISOString(); };
    var roll = function (id, u, who, label, expr, t, text, tag, tone, m) { return { id: id, campaign_id: C1, user_id: U[u], who: who, label: label, expr: expr, result: { total: t, text: text, tag: tag, tone: tone }, kind: 'roll', at: ago(m) }; };
    var tok = function (n, x, y, o) { return Object.assign({ id: uid(), map_id: M1, campaign_id: C1, kind: 'tok', owner: null, hidden: false, gone: false, seq: ++SEQ, cell: null }, o.r || {}, { data: Object.assign({ n: n, x: x, y: y, s: 1 }, o.d || {}) }); };
    var SEQ = 0;
    var five = { race: 'Elfo da Floresta (Wood Elf)', cls: 'Patrulheiro (Ranger)', sub: '', level: 3, bg: 'Forasteiro', align: 'Neutro e bom', at: { for: 12, des: 17, con: 14, int: 10, sab: 15, car: 8 }, sv: { for: true, des: true, con: false, int: false, sab: false, car: false }, sk: { furtividade: 1, percepcao: 2, sobrevivencia: 1, natureza: 1, atletismo: 1 }, ac: 15, speed: '10,5 m', hp: { max: 28, cur: 19, tmp: 4 }, hd: '3d10', atks: [{ n: 'Arco longo', b: 7, dmg: '1d8+3' }, { n: 'Espada curta', b: 5, dmg: '1d6+3' }], spAt: 'sab', slots: [3, 0, 0, 0, 0, 0, 0, 0, 0].map(function (n) { return { max: n, v: n ? 1 : 0 }; }), spells: 'Marca do Caçador (Hunter’s Mark)\nCurar Ferimentos (Cure Wounds)', feats: 'Estilo de luta: Arquearia. Inimigo favorito: mortos-vivos.', bio: 'Cresceu na margem do brejo e aprendeu a andar sem fazer barulho antes de aprender a ler.' };
    var toks = [tok('', 12, 9, { r: { owner: U.bia }, d: { col: '#5EE1F5' } }), tok('', 14, 10, { r: { owner: U.caio }, d: { col: '#FFB86B' } }), tok('', 11, 11, { r: { owner: U.davi }, d: { col: '#6EE0A8' } }), tok('', 13, 12, { r: { owner: U.lia }, d: { col: '#B08CFF' } }),
      tok('Afogado 1', 18, 7, { d: { col: '#FF8F8F' } }), tok('Afogado 2', 19, 9, { d: { col: '#FF8F8F' } }), tok('Rolf', 21, 8, { d: { col: '#F5E27A', hp: { v: 5, m: 6 } } })];
    return {
      campaigns: [{ id: C1, name: 'Os Sinos de Sinoeira', system: 'daggerheart', owner: U.mestre, adv_id: 'demo', cfg: {}, members: mem, created_at: now() }, { id: C2, name: 'A Cripta de Valdorn', system: 'dnd5e', owner: U.mestre, adv_id: 'demo2', cfg: {}, members: mem, created_at: now() }],
      docs: [],
      pdocs: [
        S('bia', 'Nerissa Vau', dh('Patrulheira', 'Andarilha', 'Fauna', 'Ribeirinha', { agi: 2, for: 0, acu: 1, ins: 1, pre: 0, con: -1 }, { exps: [{ n: 'Criada no brejo', b: 2 }, { n: 'Ler pegadas', b: 2 }], weapons: [{ n: 'Arco curto', tr: 'Agilidade', rng: 'Longe', dmg: 'd6+3' }, { n: 'Faca de osso', tr: 'Acuidade', rng: 'Corpo a corpo', dmg: 'd8+1' }], cards: [{ n: 'Passo de névoa', lvl: 1, txt: 'Marque 1 Estresse para sumir até o fim da cena ou até atacar.' }, { n: 'Marca da presa', lvl: 1, txt: 'Gaste 1 Esperança. Você sabe onde o alvo está enquanto ele estiver marcado.' }], feats: 'Foco do Patrulheiro: gaste 1 Esperança ao atacar para marcar o alvo.' })),
        S('caio', 'Tomé Quebra-Remo', dh('Guardião', 'Baluarte', 'Anão', 'Serrana', { agi: 0, for: 2, acu: -1, ins: 0, pre: 1, con: 1 }, { hp: { max: 7, v: 5 }, stress: { max: 6, v: 5 }, hope: { max: 6, v: 1 }, evasion: 9, exps: [{ n: 'Barqueiro', b: 2 }], weapons: [{ n: 'Machado grande', tr: 'Força', rng: 'Corpo a corpo', dmg: 'd10+3' }], cards: [] })),
        S('davi', 'Iago Sem-Sombra', dh('Ladino', 'Sombra', 'Humano', 'Ruas', { agi: 1, for: -1, acu: 2, ins: 0, pre: 1, con: 0 }, { hp: { max: 6, v: 0 }, stress: { max: 6, v: 3 }, hope: { max: 6, v: 5 }, exps: [{ n: 'Fechaduras', b: 2 }], weapons: [{ n: 'Adagas gêmeas', tr: 'Acuidade', rng: 'Corpo a corpo', dmg: 'd8+2' }], cards: [] })),
        { campaign_id: C2, user_id: U.bia, kind: 'sheet', data: { name: 'Lírian Folhagris', dnd5e: five }, rev: 1, edited_by: U.bia },
        { campaign_id: C1, user_id: U.bia, kind: 'notes', data: { notes: [{ id: 'n1', title: 'Quem é quem', text: 'Bertrão: moleiro, reza demais.\nDona Sedra: sabe mais do que diz.\nRolf: caçador, veio antes de nós.', at: Date.now() }, { id: 'n2', title: 'Dívidas', text: 'Devo 2 punhados ao Tomé.', at: Date.now() }] }, rev: 1 }
      ],
      presence: [
        { campaign_id: C1, user_id: U.bia, seen: 0, info: { c: 'Nerissa Vau', k: 'Patrulheira · Nv 2', b: [['PV', 4, 6, 'hp', 1], ['EST', 1, 6, 'st', 1]], o: [3, 6], d: 'Evasão 11' } },
        { campaign_id: C1, user_id: U.caio, seen: 0, info: { c: 'Tomé Quebra-Remo', k: 'Guardião · Nv 2', b: [['PV', 1, 7, 'hp', 1], ['EST', 5, 6, 'st', 1]], o: [1, 6], d: 'Evasão 9' } },
        { campaign_id: C1, user_id: U.davi, seen: 0, info: { c: 'Iago Sem-Sombra', k: 'Ladino · Nv 2', b: [['PV', 6, 6, 'hp', 1], ['EST', 3, 6, 'st', 1]], o: [5, 6], d: 'Evasão 11' } }], rolls: [
        roll(1, 'caio', 'Tomé Quebra-Remo', 'Força', '2d12 dualidade+2', 9, 'Esperança 3 · Medo 4 +2', 'com Medo', 'hot', 9), roll(2, 'bia', 'Nerissa Vau', 'Agilidade', '2d12 dualidade+2', 21, 'Esperança 11 · Medo 8 +2', 'com Esperança', 'good', 6),
        roll(3, 'mestre', 'Rolf, o Caçador Afogado', 'Balestra enferrujada (ataque)', 'd20+2', 22, '20 +2', 'Crítico!', 'good', 5), roll(4, 'davi', 'Iago Sem-Sombra', 'Adagas gêmeas (dano)', 'd8+2', 7, '5 +2', '', '', 3)],
      shows: [], map_pings: [], combats: [], docs_seq: 0,
      items: [it('bia', 'Arco curto', 'arma', 1, true, { tr: 'agi', rng: 'Longe', dmg: 'd6+3' }, 1), it('bia', 'Gibão de couro', 'armadura', 1, true, { thr: [6, 13], sc: 3 }), it('bia', 'Poção de cura', 'consumivel', 2, false, { to: 'hp', amt: '1d4' }, 0, 'Amarga. Cheira a hortelã.'), it('bia', 'Corda de cânhamo', 'equipamento', 1), it('bia', 'Sininho de prata', 'tesouro', 1, false, { r: 'rar' }, 0, 'Toca sozinho perto da água.'), it('bia', 'punhado', 'moeda', 4), it('bia', 'bolsa', 'moeda', 1),
        it('caio', 'Machado grande', 'arma', 1, true, { tr: 'for', rng: 'Corpo a corpo', dmg: 'd10+3' }), it(null, 'Lanterna a óleo', 'equipamento', 1), it(null, 'punhado', 'moeda', 6)],
      maps: [{ id: M1, campaign_id: C1, name: 'Clareira do moinho', img: C1 + '/floresta.jpg', cfg: { w: 1920, h: 1280, cell: 64, ox: 0, oy: 0, per: 1.5, unit: 'm', diag: 's', grid: true, gcol: '#ffffff', gop: 0.2, gt: 'sq', go: 'c' }, shown: true, fog: null, fog_draft: null, fog_cols: null, fog_rows: null, created_at: now() }],
      map_objs: toks, map_views: [{ map_id: M1, campaign_id: C1, name: 'Clareira do moinho', shown: true, rev: 1, pimg: C1 + '/floresta.jpg', view: { g: { t: 'sq', o: 'c', s: 64, ox: 0, oy: 0, per: 1.5, unit: 'm', diag: 's', show: true, gcol: '#ffffff', gop: 0.2 }, crop: [0, 0, 1920, 1280], pf: null } }], seq: SEQ
    };
  }
  function load() { var t = SG.call(localStorage, K); if (t) return JSON.parse(t); var d = seed(); SS.call(localStorage, K, JSON.stringify(d)); return d; }
  function keep(d) { try { SS.call(localStorage, K, JSON.stringify(d)); } catch (e) { d.rolls = d.rolls.slice(-20); SS.call(localStorage, K, JSON.stringify(d)); } }
  window.FALSO.reset = function () { Object.keys(localStorage).forEach(function (k) { SR.call(localStorage, k); }); try { indexedDB.deleteDatabase('falso-arq'); } catch (e) { /* ok */ } };

  /* aventura do Mestre: duas aventuras com cenas prontas */
  if (!isJog && !SG.call(localStorage, 'hollow-table-index') && window.FALSO_CENAS) {
    SS.call(localStorage, 'ht-adv-demo', JSON.stringify({ id: 'demo', name: 'Os Sinos de Sinoeira', cur: 0, scenes: window.FALSO_CENAS }));
    SS.call(localStorage, 'ht-adv-demo2', JSON.stringify({ id: 'demo2', name: 'A Cripta de Valdorn', cur: 0, scenes: [Object.assign({}, window.FALSO_CENAS[1], { title: 'A escada que desce' })] }));
    SS.call(localStorage, 'hollow-table-index', JSON.stringify({ advs: [{ id: 'demo', name: 'Os Sinos de Sinoeira' }, { id: 'demo2', name: 'A Cripta de Valdorn' }], cur: 'demo' }));
  }

  /* arquivos */
  var idb = null;
  function DB() { return idb || (idb = new Promise(function (res, rej) { var r = indexedDB.open('falso-arq', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f'); }; r.onsuccess = function () { res(r.result); }; r.onerror = rej; })); }
  function fput(k, v) { return DB().then(function (d) { return new Promise(function (res) { var t = d.transaction('f', 'readwrite'); t.objectStore('f').put(v, k); t.oncomplete = res; }); }); }
  function fget(k) { return DB().then(function (d) { return new Promise(function (res) { var q = d.transaction('f').objectStore('f').get(k); q.onsuccess = function () { res(q.result); }; q.onerror = function () { res(null); }; }); }); }

  function fkeys() { return DB().then(function (d) { return new Promise(function (res) { var q = d.transaction('f').objectStore('f').getAllKeys(); q.onsuccess = function () { res(q.result.map(String)); }; q.onerror = function () { res([]); }; }); }); }

  var R = function (b, s) { return new Response(b == null ? null : JSON.stringify(b), { status: s || 200, headers: { 'Content-Type': 'application/json' } }); };
  function val(x, t) { if (t === 'null') return x == null; if (t === 'true' || t === 'false') return String(!!x) === t; return String(x) === t; }
  function match(row, p) {
    return p.every(function (f) {
      var neg = /^not\./.test(f[1]), t = f[1].replace(/^not\./, ''), i = t.indexOf('.'), op = t.slice(0, i), v = t.slice(i + 1), x = row[f[0]], r = true;
      if (op === 'eq' || op === 'is') r = val(x, v); else if (op === 'neq') r = !val(x, v);
      else if (op === 'gt' || op === 'lt' || op === 'gte' || op === 'lte') { var a = typeof x === 'number' ? x : String(x), b = typeof x === 'number' ? Number(v) : v; r = op === 'gt' ? a > b : (op === 'lt' ? a < b : (op === 'gte' ? a >= b : a <= b)); }
      else if (op === 'in') r = v.replace(/^\(|\)$/g, '').split(',').map(function (s) { return s.replace(/"/g, ''); }).indexOf(String(x)) >= 0;
      return neg ? !r : r;
    });
  }
  function touch(db, t, row, isNew) {
    if (t === 'map_objs') { row.seq = ++db.seq; if (row.gone == null) row.gone = false; if (row.hidden == null) row.hidden = false; }
    if (t === 'docs' || t === 'items' || t === 'shows') row.updated_at = now();
    if (t === 'map_views' || t === 'combats' || t === 'pdocs') row.rev = (row.rev || 0) + 1;
    if (isNew) { if (!row.id) row.id = t === 'rolls' || t === 'map_pings' ? Date.now() + Math.floor(Math.random() * 99) : uid(); row.created_at = row.created_at || now(); if (t === 'rolls' || t === 'map_pings') { row.at = now(); row.user_id = U[EU]; row.kind = row.kind || 'roll'; } if (t === 'pdocs') { row.user_id = row.user_id || U[EU]; } if (t === 'campaigns') { row.owner = U[EU]; row.members = []; row.cfg = {}; } if (t === 'map_views') { var m = db.maps.filter(function (x) { return x.id === row.map_id; })[0]; row.shown = !!(m && m.shown); } }
  }
  function party(db, cid) {
    var c = db.campaigns.filter(function (x) { return x.id === cid; })[0]; if (!c) return [];
    var on = function (u) { var p = db.presence.filter(function (x) { return x.campaign_id === cid && x.user_id === u; })[0]; return p; };
    var base = [{ user_id: c.owner, name: 'Mestre', mestre: true }].concat(c.members.map(function (m) { return { user_id: m.user_id, name: m.name, mestre: false }; }));
    return base.map(function (b) { var p = on(b.user_id), demo = b.user_id === U.caio || b.user_id === U.davi; return Object.assign(b, { info: (p && p.info) || {}, online: demo || !!(p && p.seen > Date.now() - 70000) }); });
  }
  function setInfo(db, cid, u, inf, seen) { var p = db.presence.filter(function (x) { return x.campaign_id === cid && x.user_id === u; })[0]; if (!p) { p = { campaign_id: cid, user_id: u, info: {}, seen: 0 }; db.presence.push(p); } if (inf) p.info = inf; if (seen != null) p.seen = seen; }
  function rpc(db, n, b) {
    if (n === 'ping') { setInfo(db, b.cid, U[EU], b.inf, b.bye ? 0 : Date.now()); return R(party(db, b.cid)); }
    if (n === 'put_summary') { setInfo(db, b.cid, b.uid, b.inf); return R(null, 204); }
    if (n === 'save_sheet') {
      var d = db.pdocs.filter(function (x) { return x.campaign_id === b.cid && x.user_id === b.uid && x.kind === 'sheet'; })[0];
      if (d && d.rev !== b.base) return R([{ ok: false, rev: d.rev, data: d.data, edited_by: d.edited_by }]);
      if (!d) { d = { campaign_id: b.cid, user_id: b.uid, kind: 'sheet', rev: 0 }; db.pdocs.push(d); }
      d.data = b.doc; d.rev++; d.edited_by = U[EU]; return R([{ ok: true, rev: d.rev }]);
    }
    if (n === 'set_map') { db.maps.forEach(function (m) { if (m.campaign_id === b.cid) m.shown = m.id === b.mid; }); db.map_views.forEach(function (v) { if (v.campaign_id === b.cid) { v.shown = v.map_id === b.mid; v.rev++; } }); return R(true); }
    var o = db.map_objs.filter(function (x) { return x.id === b.oid; })[0];
    if (n === 'move_obj') { if (o) { o.data = Object.assign({}, o.data, { x: b.nx, y: b.ny }); if (b.nc != null) o.cell = b.nc; o.seq = ++db.seq; } return R(true); }
    if (n === 'patch_obj') { if (o) { o.data = Object.assign({}, o.data, b.p); Object.keys(b.p).forEach(function (k) { if (b.p[k] === null) delete o.data[k]; }); o.seq = ++db.seq; } return R(true); }
    if (n === 'set_init') { var c = db.combats.filter(function (x) { return x.campaign_id === b.cid; })[0]; if (c) { (c.data.list || []).forEach(function (e) { if (e.k === b.k) e.ini = b.v; }); c.rev++; } return R(true); }
    if (n === 'give_item') { var i = db.items.filter(function (x) { return x.id === b.iid; })[0]; if (i) { if (b.n >= i.qty) { i.user_id = b.to_user; i.equipped = false; } else { i.qty -= b.n; db.items.push(Object.assign({}, i, { id: uid(), user_id: b.to_user, qty: b.n, equipped: false })); } } return R(true); }
    return R({ message: 'sem função' }, 404);
  }
  async function serve(u, opt) {
    var m = String((opt && opt.method) || 'GET').toUpperCase(), p = u.pathname, body = opt && opt.body;
    if (/^\/auth/.test(p)) return R({ access_token: 'falso', refresh_token: 'x', expires_in: 1e8, user: { id: U[EU], email: EU + '@exemplo.com' } });
    if (/^\/functions/.test(p)) { var fb = JSON.parse(body || '{}'), dd = load(), cc = dd.campaigns.filter(function (x) { return x.id === fb.cid; })[0]; if (fb.action === 'criar' && cc) { cc.members.push({ user_id: uid(), name: fb.name }); keep(dd); } return R({ created: true, password: 'corvo-lua-27' }); }
    if (/^\/storage/.test(p)) {
      var key = p.replace(/^\/storage\/v1\/object\/(authenticated\/)?/, '');
      if (/\/list\//.test(p)) {
        var lq = JSON.parse(body || '{}'), pre = key.replace(/^list\//, '') + '/' + (lq.prefix || ''), keys = await fkeys(), seen = {}, out2 = [];
        keys.forEach(function (k) { if (k.indexOf(pre) !== 0) return; var rest = k.slice(pre.length), i = rest.indexOf('/'), nm = i < 0 ? rest : rest.slice(0, i); if (!seen[nm]) { seen[nm] = 1; out2.push({ name: nm, id: i < 0 ? k : null }); } });
        return R(out2.sort(function (a, b) { return a.name > b.name ? 1 : -1; }).slice(lq.offset || 0, (lq.offset || 0) + (lq.limit || 100)));
      }
      if (m === 'POST' || m === 'PUT') { await fput(key, body); return R({ Key: key }); }
      if (m === 'DELETE') return R({});
      var dj = key.match(/^media\/demo\/(\w+)\.(svg|jpg)$/);
      if (dj && dj[2] === 'jpg') return FET('aventuras/vale-cinza/' + dj[1] + '.jpg');
      if (dj) return new Response(new Blob([window.FALSO_ARQ['demo/' + dj[1] + '.svg']], { type: 'image/svg+xml' }), { status: 200, headers: { 'Content-Type': 'image/svg+xml' } });
      if (/^mapas\/.*\/floresta\.jpg$/.test(key)) return FET('aventuras/vale-cinza/floresta.jpg');
      var b = await fget(key); return b ? new Response(b, { status: 200, headers: { 'Content-Type': b.type || 'application/octet-stream' } }) : R({ message: 'não achei' }, 404);
    }
    var db = load(), t = p.replace('/rest/v1/', ''), j = typeof body === 'string' && body ? JSON.parse(body) : null;
    if (/^mem_/.test(t)) return R({ message: 'tabela não existe' }, 404); /* como o banco de hoje, sem o histórico */
    if (/^rpc\//.test(t)) { var rr = rpc(db, t.slice(4), j || {}); keep(db); return rr; }
    var P = [], sel = '', ord = '', lim = 0, off = 0, conf = '';
    u.searchParams.forEach(function (v, k) { if (k === 'select') sel = v; else if (k === 'order') ord = v; else if (k === 'limit') lim = +v; else if (k === 'offset') off = +v; else if (k === 'on_conflict') conf = v; else P.push([k, v]); });
    if (t === 'members') { if (m === 'DELETE') { db.campaigns.forEach(function (c) { if (match({ campaign_id: c.id }, [P[0]])) c.members = c.members.filter(function (x) { return !match(x, [P[1]]); }); }); keep(db); } return R([]); }
    var T = db[t] || (db[t] = []), rep = /return=representation/.test(((opt && opt.headers) || {}).Prefer || '');
    if (m === 'GET') {
      var L = T.filter(function (x) { return match(x, P); });
      if (t === 'campaigns' && EU !== 'mestre') L = L.filter(function (c) { return c.members.some(function (x) { return x.user_id === U[EU]; }); });
      if (t === 'map_objs' && EU !== 'mestre') L = L.filter(function (x) { return !x.hidden; });
      if (ord) { var ks = ord.split(',').map(function (s) { return s.split('.'); }); L = L.slice().sort(function (a, b) { for (var i = 0; i < ks.length; i++) { var x = a[ks[i][0]], y = b[ks[i][0]]; if (x !== y) return (x > y ? 1 : -1) * (ks[i][1] === 'desc' ? -1 : 1); } return 0; }); }
      if (off) L = L.slice(off);
      if (lim) L = L.slice(0, lim);
      return R(L);
    }
    var hit = [];
    if (m === 'POST') (Array.isArray(j) ? j : [j]).forEach(function (row) {
      row = Object.assign({}, row); if (t === 'pdocs' && !row.user_id) row.user_id = U[EU];
      var old = conf && T.filter(function (x) { return conf.split(',').every(function (k) { return k === 'owner' || x[k] === row[k]; }); })[0];
      if (old) { Object.assign(old, row); touch(db, t, old, false); hit.push(old); } else { if (t === 'items') { row = Object.assign({ equipped: false, weight: 0, value: '', notes: '', data: {}, qty: 1, user_id: null }, row); } touch(db, t, row, true); T.push(row); hit.push(row); }
    });
    if (m === 'PATCH') T.forEach(function (x) { if (match(x, P)) { Object.assign(x, j); touch(db, t, x, false); hit.push(x); } });
    if (m === 'DELETE') db[t] = T.filter(function (x) { return !match(x, P); });
    keep(db);
    return rep ? R(hit) : R(null, 204);
  }
  var FET = window.fetch.bind(window);
  window.fetch = function (r, opt) {
    var u; try { u = new URL(typeof r === 'string' ? r : r.url, location.href); } catch (e) { return FET(r, opt); }
    if (u.host !== HOST) return FET(r, opt);
    return new Promise(function (res) { setTimeout(res, 25); }).then(function () { return serve(u, opt); });
  };

  /* canal ao vivo Mestre <-> TV */
  var WS = window.WebSocket;
  window.WebSocket = function (url) {
    if (String(url).indexOf(HOST) < 0) return new WS(url);
    var me = this, bc = new BroadcastChannel('falso-canal'); me.readyState = 0;
    bc.onmessage = function (e) { if (me.onmessage) me.onmessage({ data: e.data }); };
    me.send = function (t) { var m = JSON.parse(t); if (m.event === 'phx_join' || m.event === 'heartbeat') setTimeout(function () { if (me.onmessage) me.onmessage({ data: JSON.stringify({ topic: m.topic, event: 'phx_reply', ref: m.ref, payload: { status: 'ok' } }) }); }, 10); else if (m.event === 'broadcast') bc.postMessage(t); };
    me.close = function () { me.readyState = 3; bc.close(); };
    setTimeout(function () { me.readyState = 1; if (me.onopen) me.onopen(); }, 20);
  };
})();
