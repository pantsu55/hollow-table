/* ======================================================================
   Fichas no formato do app. Três passos, sem desenho:
     monta(cfg)       raça, sub-raça, classe, subclasse e nível -> estado do criador (S), completo e válido
     CRIADOR5.ficha   S -> ficha do app { name, sheet, items } (as contas são do próprio criador)
     combatente(f)    ficha do app -> combatente (o formato de R5.FICHAS)
   Dentro do app, depois, as fichas reais dos jogadores entram direto no combatente().
   ====================================================================== */
var FICHA5 = (function () {
'use strict';
if (typeof module !== 'undefined' && typeof CRIADOR5 === 'undefined') { global.CRIADOR5 = require('./dados5e.js'); global.R5 = require('./regras.js') }
var C5 = CRIADOR5, K = C5.contas, D = C5.D, IX = C5.IX, NV_MAX = 5, CIRC_MAX = 3;
function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i }) }
function semEn(n) { return String(n || '').replace(/\s*\([^)]*\)\s*$/, '') }
function mod(v) { return Math.floor((v - 10) / 2) }
function pes(metros) { return Math.round(metros / 0.3) }
function copia(o) { return JSON.parse(JSON.stringify(o)) }
function titulo(n) { return n.split(' ').map(function (p) { return /^(de|da|do|das|dos)$/.test(p) ? p : p.charAt(0).toUpperCase() + p.slice(1) }).join(' ') }
/* escolhas que o livro pede e o criador do app ainda não guarda: entram no formato das dele (lista de opções e linha "ch" da subclasse), e daí em diante
   são uma opção de classe como as outras, na tela Trocar personagem e na ficha. Se o criador ganhar a mesma lista, vale a dele.
   [classe, subclasse, nível, lista, título, opções] */
[['barbaro', 'fanatico', 3, 'divina3', 'Fúria Divina', [['radiante', 'Radiante', 'O dano a mais da Fúria Divina é radiante.', ''], ['necrotico', 'Necrótico', 'O dano a mais da Fúria Divina é necrótico.', '']]],
 /* "Choose desert, sea, or tundra ... You can change your environment choice whenever you gain a level in this class": é da ficha, não da batalha */
 ['barbaro', 'tempestade', 3, 'ambiente3', 'Aura da Tempestade', [['deserto', 'Deserto', 'A aura queima todos ao redor, amigos também.', ''], ['mar', 'Mar', 'Um raio numa criatura à sua escolha na aura (Destreza para metade).', ''], ['tundra', 'Tundra', 'PV temporários para você e para quem escolher na aura.', '']]],
 /* "You can change the armor's model whenever you finish a short or long rest": é da ficha */
 ['artifice', 'armeiro', 3, 'modelo3', 'Modelo de Armadura', [['guardiao', 'Guardião', 'Manoplas trovejantes (1d8; quem apanha ataca os outros com desvantagem) e PV temporários com a ação bônus.', ''], ['infiltrador', 'Infiltrador', 'Lançador de raios (1d6 elétrico, 27/90 m, +1d6 uma vez por turno), +1,5 m de deslocamento e vantagem em Furtividade.', '']]]].forEach(function (x) {
  if (D.opts[x[3]]) return;
  D.opts[x[3]] = { t: x[4], o: x[5] };
  IX.cls[x[0]].subs.forEach(function (s) { if (s.k === x[1]) s.ch = (s.ch || []).concat([[x[2], x[3], x[4], 1]]) });
});

/* Armadura com espinhos (Guia do Aventureiro da Costa da Espada; decisão do Gabriel, 27/12/2026): média, CA 14 + Destreza até 2, desvantagem em Furtividade, 75 po.
   O criador ainda não a tem: entra aqui no formato da tabela dele [nome, categoria, CA, Força mínima, Furtividade, peso em quilos (45 libras), preço]; se ele ganhar a mesma, vale a dele.
   O Furioso de Batalha começa vestido com ela (se a ficha não trouxer os próprios itens) e só tem o ataque dos espinhos enquanto a veste */
var ESPINHOS_ARM = 'Armadura com espinhos';
if (!IX.a[ESPINHOS_ARM]) { var linhaEsp = [ESPINHOS_ARM, 'media', 14, 0, 1, 22.5, '75 po']; D.armors.push(linhaEsp); IX.a[ESPINHOS_ARM] = linhaEsp }

/* Patrulheiro pelo Caldeirão de Tasha (decisão do Gabriel, 26/12/2026): as características opcionais substituem as antigas.
   O criador ainda tem as do Livro do Jogador; o combate troca os textos, tira as escolhas que deixam de existir (Inimigo Favorito e terreno)
   e põe as novas (perícia do Explorador Hábil e a fera do Companheiro Primal). */
var TASHA_PAT = {
  'Inimigo Favorito': ['Inimigo Predileto', 'Ao acertar um ataque, marca o alvo por até 1 minuto (concentração): o primeiro acerto nele em cada turno seu causa +1d4. Usos iguais à proficiência; voltam no descanso longo.'],
  'Explorador Natural': ['Explorador Hábil', 'Astuto: dobra a proficiência numa perícia que você já tem, e você fala mais dois idiomas.'],
  'Consciência Primitiva': ['Consciência Primal', 'Aprende Falar com Animais (3º) e Sentido Bestial (5º) sem contar no limite, e conjura cada um uma vez por descanso longo sem gastar espaço.'],
  'Companheiro do Patrulheiro': ['Companheiro Primal', 'Invoca uma fera primal (da terra, do mar ou do céu). Ela anda e reage sozinha, mas só Esquiva: com a ação bônus (ou trocando um ataque, para atacar) você manda nela. Se morrer, volta com a ação e um espaço de magia.']
};
(function () {
  var p = IX.cls.patrulheiro;
  function troca(L) { return L.map(function (x) { var t = TASHA_PAT[x[1]]; return t ? [x[0], t[0], t[1]] : x }) }
  p.f = troca(p.f);
  p.ch = p.ch.filter(function (x) { return x[1] !== 'inimigo' && x[1] !== 'terreno' }).concat([[1, 'astuto', 'Explorador Hábil: especialização', 1]]);
  D.opts.astuto = { t: 'Explorador Hábil', o: [['furtividade', 'Furtividade'], ['percepcao', 'Percepção'], ['atletismo', 'Atletismo'], ['sobrevivencia', 'Sobrevivência'], ['acrobacia', 'Acrobacia'], ['intuicao', 'Intuição'], ['investigacao', 'Investigação'], ['natureza', 'Natureza'], ['adestrar', 'Adestrar Animais']].map(function (s) { return [s[0], s[1], 'Proficiência em dobro em ' + s[1] + ' (se o personagem a tem).', ''] }) };
  D.opts.primal = { t: 'Fera Primal', o: [['terra', 'Fera da Terra', 'Anda e escala 12 m; Malho e investida que derruba.', ''], ['mar', 'Fera do Mar', 'Nada 18 m, anda 1,5 m; golpe que agarra.', ''], ['ceu', 'Fera do Céu', 'Voa 18 m sem provocar ataques de oportunidade.', '']] };
  p.subs.forEach(function (s) { if (s.k === 'bestial') { s.f = troca(s.f); s.ch = (s.ch || []).concat([[3, 'primal', 'Fera Primal', 1]]) } });
})();
/* Adepto Elemental (decisão do Gabriel, 26/12/2026): o tipo de dano é escolha de criação e fica na ficha; sem escolha, fogo */
D.opts.elemento = { t: 'Adepto Elemental', o: [['fogo', 'Fogo'], ['frio', 'Frio'], ['eletrico', 'Elétrico'], ['acido', 'Ácido'], ['trovejante', 'Trovejante']].map(function (x) { return [x[0], x[1], 'Suas magias ignoram a resistência a dano ' + x[1].toLowerCase() + ', e um 1 no dado desse dano vale 2.', ''] }) };
var TIPO_ELEM = { fogo: 'fogo', frio: 'frio', eletrico: 'elétrico', acido: 'ácido', trovejante: 'trovejante' };
/* Técnica Superior: "You learn one maneuver of your choice from among those available to the Battle Master" (a mais, para quem já é Mestre de Batalha) */
if (D.opts.manobra) D.opts.manobraT = { t: 'Técnica Superior', o: D.opts.manobra.o };
/* o estado do criador que está sendo calculado (C5.com), para as escolhas que dependem de outra escolha */
var comCriador = C5.com, S_AGORA = null;
C5.com = function (st, fn) { return comCriador(st, function (S) { var a = S_AGORA; S_AGORA = S; try { return fn(S) } finally { S_AGORA = a } }) };
/* as escolhas que dependem de talento ou de estilo de luta (o criador monta as dele em choiceDefs) */
var defsCriador = K.choiceDefs;
function semPedido(o) { return (!o[3] || o[3] === 'TCoE') && o[0] !== 'ladrao-destinos' }   /* Ladrão dos Cinco Destinos: "once using a warlock spell slot"; quem não é bruxo não tem esse espaço */
K.choiceDefs = function () {
  var L = defsCriador(), S0 = K.featsTaken ? K.featsTaken() : [], ch = (S_AGORA || {}).ch || {};
  if (['estg', 'estp', 'estr', 'estb'].some(function (k) { return (ch[k] || []).indexOf('superior') >= 0 && L.some(function (d) { return d.li === k }) })) L = L.concat([{ li: 'manobraT', label: 'Técnica Superior: manobra', n: 1 }]);
  if ([].concat(S0 || []).some(function (x) { return x === 'adepto-elemental' || (x && x.f === 'adepto-elemental') })) L = L.concat([{ li: 'elemento', label: 'Adepto Elemental: tipo de dano', n: 1 }]);
  var tem = function (k) { return [].concat(S0 || []).some(function (x) { return x === k || (x && x.f === k) }) }, cls = (S_AGORA || {}).cls;
  function de(li, label, n) { L = L.concat([{ li: li, label: label, n: n }]) }
  /* Adepto Marcial, Adepto Místico, Adepto em Metamagia e Iniciado em Luta: o criador já os pede, nas listas das classes (manobra, inv, meta, estg). Aqui só se acerta o que falta nele */
  /* "If you already have a style, the one you choose must be different": o guerreiro escolhe dois na mesma lista; o paladino, o patrulheiro e o bardo das Espadas têm lista própria, e o que já está nela sai da do talento */
  if (tem('iniciado-luta')) { var jaTem = [].concat(ch.estp || [], ch.estr || [], ch.estb || []); L = L.map(function (d) { return d.li !== 'estg' ? d : cls === 'guerreiro' ? { li: 'estg', label: d.label, n: d.n + 1 } : { li: 'estg', label: 'Iniciado em Luta: estilo', n: d.n, filtro: function (o) { return jaTem.indexOf(o[0]) < 0 } } }) }
  if (tem('adepto-mistico') && cls !== 'bruxo') L = L.map(function (d) { return d.li === 'inv' ? { li: 'inv', label: d.label, n: d.n, filtro: semPedido } : d });   /* "If the invocation has a prerequisite of any kind, you can choose that invocation only if you're a warlock who meets the prerequisite" */
  if (tem('toque-feerico')) de('feericaM', 'Tocado pelas Fadas: magia de 1º', 1);
  if (tem('toque-sombrio')) de('sombriaM', 'Tocado pelas Sombras: magia de 1º', 1);
  if (tem('iniciado-magia')) {
    var ic = (ch.iniC || [])[0] || 'mago'; if (!D.opts['iniT_' + ic]) ic = 'mago';
    de('iniC', 'Iniciado em Magia: classe', 1); de('iniT_' + ic, 'Iniciado em Magia: truques', 2); de('iniM_' + ic, 'Iniciado em Magia: magia de 1º', 1);
  }
  if (tem('iniciado-artifice')) { de('artT', 'Iniciado Artífice: truque', 1); de('artM', 'Iniciado Artífice: magia de 1º', 1) }
  return L;
};

/* ------------------------------------------------- escolhas sensatas por classe
   at: ordem dos atributos; bg: antecedente; sk: perícias preferidas; eq: qual opção de cada linha
   do kit inicial; arma: arma no lugar de "uma arma à escolha"; vis: miniatura provisória */
var GERAL_SK = ['percepcao', 'furtividade', 'atletismo', 'acrobacia', 'intuicao', 'investigacao', 'persuasao', 'sobrevivencia', 'arcanismo', 'intimidacao', 'enganacao', 'medicina', 'natureza', 'historia', 'religiao', 'prestidigitacao', 'adestrar', 'atuacao'];
var CL = {
  barbaro: { at: 'for con des sab car int', bg: 'forasteiro', eq: [0, 0, 0], arma: 'Machado grande', vis: 'zarek', f: 'Bárbara' },
  bardo: { at: 'car des con sab int for', bg: 'artista', eq: [0, 1, 0, 0], arma: 'Rapieira', sk: ['persuasao', 'enganacao', 'percepcao'], vis: 'vesh', f: 'Barda' },
  bruxo: { at: 'car con des sab int for', bg: 'charlatao', eq: [0, 1, 1, 0], arma: 'Adaga', sk: ['arcanismo', 'intimidacao', 'investigacao'], vis: 'ilyra', f: 'Bruxa' },
  clerigo: { at: 'sab con for des car int', bg: 'acolito', eq: [0, 0, 0, 0, 0], arma: 'Maça', sk: ['medicina', 'persuasao'], vis: 'pip', f: 'Clériga' },
  druida: { at: 'sab con des int for car', bg: 'eremita', eq: [0, 0, 0], arma: 'Cimitarra', sk: ['percepcao', 'natureza'], vis: 'senna', f: 'Druida' },
  feiticeiro: { at: 'car con des sab int for', bg: 'nobre', eq: [0, 1, 0, 0], arma: 'Adaga', sk: ['arcanismo', 'intuicao'], vis: 'ilyra', f: 'Feiticeira' },
  guerreiro: { at: 'for con des sab car int', bg: 'soldado', eq: [0, 0, 0, 0], arma: 'Espada longa', sk: ['percepcao', 'sobrevivencia'], vis: 'zarek', f: 'Guerreira' },
  ladino: { at: 'des con int car sab for', bg: 'criminoso', eq: [0, 0, 0, 0], arma: 'Rapieira', sk: ['percepcao', 'acrobacia', 'investigacao', 'prestidigitacao'], vis: 'vesh', f: 'Ladina' },
  mago: { at: 'int con des sab car for', bg: 'sabio', eq: [0, 1, 0, 0], arma: 'Bordão', sk: ['investigacao', 'intuicao'], vis: 'ilyra', f: 'Maga' },
  monge: { at: 'des sab con for int car', bg: 'eremita', eq: [0, 0, 0], arma: 'Bordão', sk: ['acrobacia', 'furtividade'], vis: 'vesh', f: 'Monja' },
  paladino: { at: 'for car con sab des int', bg: 'nobre', eq: [0, 0, 0, 0], arma: 'Espada longa', sk: ['atletismo', 'religiao'], vis: 'zarek', f: 'Paladina' },
  patrulheiro: { at: 'des sab con for int car', bg: 'forasteiro', eq: [0, 0, 0, 0], arma: 'Espada curta', sk: ['percepcao', 'furtividade', 'natureza'], vis: 'senna', f: 'Patrulheira' },
  artifice: { at: 'int con des sab for car', bg: 'artesao', eq: [0, 0, 1, 0], arma: 'Maça', sk: ['arcanismo', 'investigacao'], vis: 'pip', f: 'Artífice' }
};
/* ajustes de subclasse: atributos, kit e opções */
var SUBCL = {
  'guerreiro:arqueiro': { at: 'des con int sab for car', eq: [1, 1, 0, 0], arma: 'Rapieira', ch: { estg: ['arquearia'] } },
  'guerreiro:eldritch': { at: 'for con int des sab car', eq: [0, 0, 1, 0] },
  'guerreiro:psiquico': { at: 'for con int des sab car' },   /* a Inteligência soma no Golpe Psíquico e no Campo Protetor */
  'ladino:trapaceiro': { at: 'des int con car sab for' },
  'bardo:espadas': { at: 'car des con sab int for' },
  'clerigo:guerra': { at: 'sab for con des car int' }, 'clerigo:tempestade': { at: 'sab for con des car int' }
};
/* opções preferidas (só o que muda o combate; o resto pega a primeira que servir) */
var PREF_CH = { feericaM: ['bane', 'bless'], sombriaM: ['false-life', 'inflict-wounds'], iniC: ['mago'], iniT_mago: ['fire-bolt', 'mage-hand'], iniM_mago: ['shield'], artT: ['fire-bolt'], artM: ['cure-wounds'], estg: ['defesa', 'duelismo'], estp: ['defesa', 'duelismo'], estr: ['arquearia', 'defesa'], estb: ['duelismo'], cac3: ['colosso'], totem3: ['urso'], pacto: ['lamina'], inv: ['explosao-agonizante', 'explosao-repulsiva', 'armadura-sombras'],
  disc: ['punho-ar', 'chicote-agua', 'presas-serpente'], manobra: ['ataque-derrubar', 'ataque-preciso', 'contra-ataque'], manobraT: ['ataque-derrubar'], tiro: ['explosao', 'debilitante'], runa: ['fogo', 'pedra'], meta: ['acelerada', 'gemea'], infusao: ['defesa-aprimorada', 'arma-aprimorada', 'disparo-repetidor', 'arma-retornavel'], terra: ['floresta'], ancestral: ['vermelho'] };
var TRUQUES = ['eldritch-blast', 'fire-bolt', 'sacred-flame', 'ray-of-frost', 'shocking-grasp', 'spare-the-dying', 'vicious-mockery', 'produce-flame', 'thorn-whip', 'shillelagh', 'toll-the-dead', 'chill-touch', 'guidance', 'mage-hand', 'minor-illusion', 'light', 'mending', 'prestidigitation'];
var MAGIAS = ['magic-missile', 'bless', 'cure-wounds', 'healing-word', 'guiding-bolt', 'hunters-mark', 'sleep', 'fireball', 'mass-healing-word', 'haste', 'fly', 'scorching-ray', 'hold-person', 'misty-step', 'spider-climb', 'longstrider', 'expeditious-retreat',
  'shield', 'mage-armor', 'hex', 'burning-hands', 'thunderwave', 'faerie-fire', 'entangle', 'dissonant-whispers', 'shield-of-faith', 'armor-of-agathys', 'hellish-rebuke', 'heroism', 'command', 'bane', 'goodberry', 'ensnaring-strike', 'divine-favor', 'wrathful-smite',
  'spiritual-weapon', 'mirror-image', 'invisibility', 'web', 'shatter', 'moonbeam', 'spike-growth', 'pass-without-trace', 'aid', 'lesser-restoration', 'heat-metal', 'suggestion', 'blur', 'counterspell', 'lightning-bolt', 'spirit-guardians', 'hypnotic-pattern', 'dispel-magic', 'revivify', 'call-lightning', 'conjure-animals', 'bestow-curse', 'vampiric-touch', 'slow'];
/* magias que o combate já sabe jogar: chave do criador -> id em R5.MAGIAS */
var AUTO = {};
Object.keys(R5.MAGIAS).forEach(function (id) { AUTO[R5.MAGIAS[id].ck || R5.MAGIAS[id].en.toLowerCase().replace(/'/g, '').replace(/\s+/g, '-')] = id });

/* talentos que dão magia: as listas têm só o que o combate já sabe jogar */
var INI_CLASSE = { bardo: ['brd', 'car', 'Bardo'], bruxo: ['bru', 'car', 'Bruxo'], clerigo: ['clr', 'sab', 'Clérigo'], druida: ['drd', 'sab', 'Druida'], feiticeiro: ['fei', 'car', 'Feiticeiro'], mago: ['mag', 'int', 'Mago'] };
(function () {
  function lista(circ, filtro) { return D.spells.filter(function (x) { return x[2] === circ && AUTO[x[0]] && filtro(x) }).map(function (x) { return [x[0], semEn(x[1]), x[10] || '', ''] }) }
  function da(li) { return function (x) { return x[9].indexOf(li) >= 0 } }
  function escola(a, b) { return function (x) { return x[3] === a || x[3] === b } }
  D.opts.iniC = { t: 'Iniciado em Magia', o: Object.keys(INI_CLASSE).map(function (k) { return [k, INI_CLASSE[k][2], '', ''] }) };
  Object.keys(INI_CLASSE).forEach(function (k) { D.opts['iniT_' + k] = { t: 'Truques', o: lista(0, da(INI_CLASSE[k][0])) }; D.opts['iniM_' + k] = { t: 'Magia de 1º círculo', o: lista(1, da(INI_CLASSE[k][0])) } });
  D.opts.artT = { t: 'Truque de artífice', o: lista(0, da('art')) }; D.opts.artM = { t: 'Magia de artífice', o: lista(1, da('art')) };
  D.opts.feericaM = { t: 'Adivinhação ou encantamento', o: lista(1, escola('adv', 'enc')) };
  D.opts.sombriaM = { t: 'Ilusão ou necromancia', o: lista(1, escola('ilu', 'nec')) };
})();

/* completa(escolhidos, n, opcoes, preferidas): guarda o que vale e completa até n */
function completa(tem, n, pode, pref) {
  var out = uniq((tem || []).filter(function (k) { return pode.indexOf(k) >= 0 })).slice(0, n);
  (pref || []).concat(pode).forEach(function (k) { if (out.length < n && pode.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k) });
  return out;
}

/* cfg: { cls, sub, race, sr, lvl, nome, vis } + o que o jogador mexeu: base, ra, asi, rfeat, sk, exp, ch, truques, magias.
   Devolve o estado S do criador, sempre completo. */
function monta(cfg) {
  cfg = cfg || {};
  var cls = IX.cls[cfg.cls] ? cfg.cls : 'guerreiro', c = IX.cls[cls], lvl = Math.max(1, Math.min(NV_MAX, cfg.lvl || 1));
  var race = IX.race[cfg.race] ? cfg.race : 'humano', r = IX.race[race];
  var sr = r.subs.filter(function (s) { return s.k === cfg.sr })[0] || r.subs[0];
  var sub = lvl >= c.subLv ? (c.subs.filter(function (s) { return s.k === cfg.sub })[0] || c.subs[0]).k : '';
  var P = Object.assign({}, CL[cls], SUBCL[cls + ':' + sub] || {}), ordem = P.at.split(' ');
  var st = { cls: cls, sub: sub, race: race, sr: sr ? sr.k : '', lvl: lvl, m: cfg.m || 'pb', name: cfg.nome || 'Personagem', bg: IX.bg[cfg.bg] ? cfg.bg : P.bg, rspat: ordem.filter(function (a) { return a === 'int' || a === 'sab' || a === 'car' })[0], hpm: 'avg' };
  if (cfg.itens) st.itens = cfg.itens.map(function (i) { return { n: i.n, q: i.q || 1 } });
  if (st.m === 'man') st.base = copia(cfg.base);
  else {
    st.base = {}; ordem.forEach(function (a, i) { st.base[a] = [15, 14, 13, 12, 10, 8][i] });
    if (cfg.base) { var gasto = 0, ok = true; K.AT.forEach(function (a) { var v = cfg.base[a[0]]; if (K.PB[v] == null) ok = false; else gasto += K.PB[v] }); if (ok && gasto <= 27) st.base = copia(cfg.base) }
  }
  return C5.com(st, function (S) {
    /* raça: bônus livres e talento */
    var fx = K.raceFixed(), livre = !r.flex, pos = ordem.filter(function (a) { return !livre || !(fx[a] > 0) });
    var nra = K.raceSlots().length; S.ra = completa(cfg.ra, nra, pos, pos);
    if (K.rget('feat')) S.rfeat = IX.feat[cfg.rfeat && cfg.rfeat.f] ? talento(cfg.rfeat, ordem, c.sv) : { f: 'robusto', fa: '' };
    /* aumento do 4º nível: o atributo principal; ímpar com outro ímpar vira +1/+1 */
    K.asiLevels().forEach(function (l) {
      var t = cfg.asi && cfg.asi[l];
      if (t && t.t === 'feat' && IX.feat[t.f] && !(S.rfeat && S.rfeat.f === t.f)) { var x = talento(t, ordem, c.sv); S.asi[l] = { t: 'feat', f: x.f, fa: x.fa }; return }
      if (t && t.t === 'asi' && t.a) { S.asi[l] = { t: 'asi', a: t.a, b: t.b || t.a }; return }
      var sc = K.scores(), p = ordem[0], q = ordem[1];
      if (sc[p] >= 20) p = ordem[1];
      if (sc[p] % 2 && sc[q] % 2 && p !== q) S.asi[l] = { t: 'asi', a: p, b: q };
      else S.asi[l] = { t: 'asi', a: p, b: sc[p] >= 19 ? q : p };
    });
    /* opções de classe (estilo de luta, manobras, invocações...) */
    var ch = {};
    for (var vez = 0; vez < 2; vez++) K.choiceDefs().forEach(function (d) {
      var pode = D.opts[d.li].o.filter(function (o) { return K.reqOk(o[3]) && (!d.filtro || d.filtro(o)) }).map(function (o) { return o[0] });
      S.ch[d.li] = ch[d.li] = completa(cfg.ch && cfg.ch[d.li], d.n, pode, ((P.ch && P.ch[d.li]) || []).concat(PREF_CH[d.li] || []));
    });
    var valem = K.choiceDefs().map(function (d) { return d.li });   /* a escolha de uma lista que não vale mais (os truques de mago de quem é Iniciado em Magia de clérigo) sai da ficha */
    Object.keys(S.ch).forEach(function (li) { if (valem.indexOf(li) < 0) delete S.ch[li] });
    /* perícias, especialização, idiomas e ferramentas */
    var pref = (P.sk || []).concat(GERAL_SK);
    K.skSources().forEach(function (s) {
      var feitas = K.skAll().set, tem = (cfg.sk && cfg.sk[s.id]) || [];
      var pode = s.from.filter(function (k) { return !feitas[k] }); S.sk[s.id] = cfg.skExato ? tem : completa(tem, s.n, pode.length >= s.n ? pode : s.from, pref);
    });
    var tens = Object.keys(K.skAll().set); S.exp = completa(cfg.exp, K.expCount(), tens, ['furtividade', 'percepcao', 'persuasao', 'atletismo', 'acrobacia'].concat(pref));
    var lf = K.langFixed(); S.lang = D.langs.map(function (l) { return l[0] }).filter(function (l) { return lf.indexOf(l) < 0 }).slice(0, K.langCount());
    K.toolDefs().ch.forEach(function (x) { var usadas = Object.keys(S.tool).map(function (k) { return S.tool[k] }), ops = K.toolOpts(x.cats); S.tool[x.id] = ops.filter(function (t) { return usadas.indexOf(t) < 0 })[0] || ops[0] });
    /* equipamento inicial: kit da classe; armadura pesada para quem pode e aguenta */
    var pick = (P.eq || []).slice(), sc2 = K.scores(), pa = K.profArmor(), des = mod(sc2.des);
    if (cls === 'clerigo') pick[1] = pa.indexOf('pesada') >= 0 && sc2.for >= 13 ? 2 : 0;
    if (cls === 'patrulheiro') pick[0] = 11 + des >= 14 + Math.min(2, des) ? 1 : 0;
    if (cls === 'artifice') pick[2] = 12 + des >= 14 + Math.min(2, des) ? 0 : 1;
    S.eq.pick = pick; S.eq.w = {};
    c.eq.forEach(function (linha, li) { var ai = linha.length === 1 ? 0 : (pick[li] || 0); (linha[ai] || []).forEach(function (tok, ii) {
      var m = tok.match(/^(@\w+)(?:\*(\d+))?$/); if (!m) return; var ops = K.wpnCat(m[1]), n = +m[2] || 1;
      for (var i = 0; i < n; i++) S.eq.w['c' + li + 'a' + ai + 'i' + ii + '_' + i] = ops.indexOf(P.arma) >= 0 ? P.arma : ops.indexOf('Maça') >= 0 && ordem[0] !== 'des' ? 'Maça' : ops[0];
    }) });
    if (cls === 'barbaro' && sub === 'batalha' && !cfg.itens) S.itens = K.eqItems().concat([{ n: ESPINHOS_ARM, q: 1 }]);
    /* magias */
    var lista = K.spList(), mx = Math.min(CIRC_MAX, K.maxSpLvl()), cn = K.spCounts(), gratis = K.freeSpells().concat(K.raceSpells()).map(function (x) { return x[0] });
    function truquesDe(li) { return D.spells.filter(function (x) { return x[2] === 0 && x[9].indexOf(li) >= 0 && gratis.indexOf(x[0]) < 0 }).map(function (x) { return x[0] }) }
    if (cn) {
      var pt = D.spells.filter(function (x) { return x[2] === 0 && lista[x[0]] && gratis.indexOf(x[0]) < 0 }).map(function (x) { return x[0] });
      S.sp.c = completa(cfg.truques, cn.cant, pt, TRUQUES);
      var esc = sub === 'eldritch' ? ['abj', 'evo'] : sub === 'trapaceiro' ? ['enc', 'ilu'] : null;
      var pm = D.spells.filter(function (x) { return x[2] > 0 && x[2] <= mx && lista[x[0]] && (gratis.indexOf(x[0]) < 0 || ((cfg.magias || []).indexOf(x[0]) >= 0 && K.freeSpells().every(function (y) { return y[0] !== x[0] }))) });   /* a da raça só entra na lista da classe se a pessoa a escolheu */
      S.sp.k = completa(cfg.magias, cn.n, pm.map(function (x) { return x[0] }), emRodizio(pm, mx, esc));
      if (cfg.prep) S.sp.prep = cfg.prep.filter(function (k) { return S.sp.k.indexOf(k) >= 0 }).slice(0, cn.prep);
    }
    var rs = K.rget('spch'), ss = K.SUB() && K.SUB().spch;
    if (rs) S.sp.rc = completa(null, rs[2], truquesDe(rs[1]).filter(function (k) { return S.sp.c.indexOf(k) < 0 }), TRUQUES);
    if (ss) S.sp.sc = completa(null, ss[2], truquesDe(ss[1]).filter(function (k) { return S.sp.c.indexOf(k) < 0 && S.sp.rc.indexOf(k) < 0 }), TRUQUES);
    /* truques de talento: sem escolha, os que a pessoa ainda não conhece (repetido, o talento não daria nada) */
    var sabe = S.sp.c.concat(S.sp.rc || [], S.sp.sc || [], gratis);
    K.choiceDefs().forEach(function (d) { if (!/^(iniT_|artT$)/.test(d.li)) return; var meus = (cfg.ch && cfg.ch[d.li]) || [];
      S.ch[d.li] = completa(meus, d.n, D.opts[d.li].o.map(function (o) { return o[0] }).filter(function (k) { return sabe.indexOf(k) < 0 || meus.indexOf(k) >= 0 }), PREF_CH[d.li] || []) });
    var res = copia(S); res.vis = cfg.vis || P.vis; return res;
  });
}
function talento(t, ordem, ja) { var f = IX.feat[t.f], ops = f[4][0] === '*' ? K.AT.map(function (a) { return a[0] }) : f[4];
  if (t.f === 'resiliente' && ja) ordem = ordem.filter(function (a) { return ja.indexOf(a) < 0 }).concat(ja);   /* sem escolha, um atributo em que a classe ainda não tem a salvaguarda */ return { f: t.f, fa: ops.length ? (ops.indexOf(t.fa) >= 0 ? t.fa : ordem.filter(function (a) { return ops.indexOf(a) >= 0 })[0]) : '' } }
/* a lista de preferência, um círculo de cada vez (do maior para o menor) */
function emRodizio(pm, mx, escolas) {
  var f = {}, out = [], c;
  for (c = 1; c <= mx; c++) f[c] = pm.filter(function (x) { return x[2] === c }).sort(function (a, b) {
    function nota(x) { var i = MAGIAS.indexOf(x[0]); return (escolas && escolas.indexOf(x[3]) < 0 ? 1000 : 0) + (i < 0 ? 500 : i) } return nota(a) - nota(b) }).map(function (x) { return x[0] });
  for (var i = 0; i < pm.length; i++) for (c = mx; c >= 1; c--) if (f[c] && f[c].length) out.push(f[c].shift());
  return out;
}
/* o que ainda falta na ficha, pelas regras do próprio criador (vazio = ficha válida) */
function problemas(S) { return C5.com(S, function () { var L = []; K.stepsVisible().forEach(function (s) { if (S.m === 'man' && s[0] === 'at') return; K.stepIssues(s[0]).forEach(function (t) { L.push(t) }) }); return L }) }

/* ------------------------------------------------------------ ficha do app -> combatente */
/* traços de raça com número de usos: [recurso, usos ('p' = bônus de proficiência), nível em que aparece]. O descanso em que cada um volta está em VOLTA (blocos.js); o nome, em NOME_REC (jogo.js) */
var USOS_RACA = { 'Mãos Curativas': ['maosCura', 1], 'Alma Radiante': ['revelacao', 1, 3], 'Consumo Radiante': ['revelacao', 1, 3], 'Mortalha Necrótica': ['revelacao', 1, 3], 'Mandíbulas Famintas': ['mandibulas', 1], 'Salto de Coelho': ['coelho', 'p'], 'Bênção da Rainha Corvo': ['corvo', 1], 'Passo Oculto': ['passoOculto', 1], 'Rastejar Implorando': ['rastejar', 1], 'Passo Feérico': ['passoFeerico', 1], 'Fúria dos Pequenos': ['furiaPeq', 1], 'Salvar as Aparências': ['aparencias', 1], 'Resistência da Pedra': ['pedraGolias', 1], 'Resistência Implacável': ['implacavel', 1], 'Mordida Vampírica': ['vampirica', 'p'], 'Conhecimento de Vida Passada': ['vidaPassada', 'p'] };
/* magias da raça que saem num círculo acima do mínimo ("as a 2nd-level spell") */
var CIRC_RACA = { asmodeus: ['hellish-rebuke'], baalzebul: ['ray-of-sickness'], fierna: ['charm-person'], levistus: ['armor-of-agathys'], mefisto: ['burning-hands'], zariel: ['searing-smite'], agua: ['create-or-destroy-water'] };
var RES_RACA = { 'Nascido na Montanha': ['frio'], 'Resiliência Anã': ['veneno'], 'Resiliência dos Robustos': ['veneno'], 'Resistência Infernal': ['fogo'], 'Resistência Celestial': ['necrótico', 'radiante'], 'Resistência Necrótica': ['necrótico'], 'Guardiões das Profundezas': ['frio'], 'Resistência ao Fogo': ['fogo'], 'Resistência ao Ácido': ['ácido'], 'Natureza Imortal': ['veneno'] };
function temProf(w, nomes) { var n = w[0].toLowerCase(); return nomes.some(function (p) { p = p.toLowerCase().trim(); return p === n || (p === 'simples' && w[1][0] === 's') || (p === 'marcial' && w[1][0] === 'm') || (p.indexOf('corpo a corpo de uma mão') >= 0 && w[1].slice(1) === 'c' && !/duas mãos/.test(w[7])) }) }

/* um item de arma da mochila -> ataque */
function ataqueDe(it, o) {
  var d = it.data || {}, w = IX.w[d.src || it.name], prop = d.prop || '', corpo = w ? w[1][1] === 'c' : !/munição/.test(prop), m, alvoDist = null, dd = d.dmg, arr = null;
  if (!dd || !/^\d/.test(dd) || /especial, arremesso/.test(prop)) return null;   /* rede: sem dano; entra nas ações que faltam */
  if ((m = prop.match(/munição \(([\d,]+)\/([\d,]+) m\)/)) || (!corpo && (m = prop.match(/arremesso \(([\d,]+)\/([\d,]+) m\)/)))) alvoDist = [pes(+m[1].replace(',', '.')), pes(+m[2].replace(',', '.'))];
  else if ((m = prop.match(/arremesso \(([\d,]+)\/([\d,]+) m\)/))) arr = [pes(+m[1].replace(',', '.')), pes(+m[2].replace(',', '.'))];   /* arma corpo a corpo que também se arremessa */
  var monge = o.monge && w && corpo && !/duas mãos|pesada/.test(prop) && (w[1][0] === 's' || w[0] === 'Espada curta');
  var sutil = d.at === 'fin', at = sutil || monge ? (o.mods.des >= o.mods.for ? 'des' : 'for') : (d.at || 'for'), md = o.mods[at];
  if (o.hex === it && o.mods.car > md) { at = 'car'; md = o.mods.car }   /* Guerreiro Hex */
  if (o.ferreiro && (+d.b || o.infusa === it || o.repete === it || o.retorna === it) && o.mods.int > md) { at = 'int'; md = o.mods.int }   /* Pronto para a Batalha: "When you attack with a magic weapon, you can use your Intelligence modifier" */
  var duas = /duas mãos/.test(prop), mag = +d.b || (o.pacto === it || o.infusa === it || o.repete === it || o.retorna === it ? 1 : 0);   /* Arma de Pacto Aprimorada: +1, "unless it is a magic weapon that already has a bonus" */
  if (!duas && d.v2 && !o.escudo && !o.estilos.duelismo && (!monge || +d.v2.split('d')[1] >= +o.monge.split('d')[1])) { dd = d.v2; duas = true }
  if (monge && +dd.split('d')[1] < +o.monge.split('d')[1]) dd = o.monge;
  var bd = md + mag + (o.estilos.duelismo && corpo && !duas ? 2 : 0), prof = !w || temProf(w, o.profs) ? o.prof : 0;
  var a = { id: it.id || (w ? w[0] : it.name).toLowerCase(), nome: it.nome || titulo(it.name) };
  if (alvoDist) a.distancia = alvoDist; else a.alcance = /(^|, )alcance/.test(prop) ? 10 : 5;
  a.ataque = prof + md + mag + (alvoDist && o.estilos.arquearia ? 2 : 0);
  /* as partes do bônus de ataque, para o registro mostrar cada uma */
  if (mag) a.mag = mag;
  a.cat = w ? w[0] : it.name;   /* o tipo da arma no Livro do Jogador, mesmo que ela tenha nome próprio */
  a.atkP = [{ n: R5.NOME_ATR[at], v: md }, { n: 'proficiência', v: prof }, { n: 'arma mágica', v: mag }, { n: 'Arquearia', v: alvoDist && o.estilos.arquearia ? 2 : 0 }].filter(function (p) { return p.v });
  a.dano = dd + (bd ? (bd > 0 ? '+' : '') + bd : ''); a.tipo = d.dt; a.anim = alvoDist ? 'tiro' : 'corpo';
  if (alvoDist) a.tiro = 'flecha'; if (sutil) a.sutil = 1; if (/recarga/.test(prop) && o.repete !== it && !(o.besteiro && /besta/i.test(a.cat))) a.recarga = 1;   /* Especialista em Besta: "You ignore the loading property of crossbows with which you are proficient" */ if (/pesada/.test(prop)) a.pesada = 1;
  if (arr) a.arremesso = arr;
  if ((arr || (alvoDist && /arremesso/.test(prop))) && o.retorna !== it) a.consome = 1;     /* arremessada, vai para o chão (a Arma Retornável volta) */
  if (mag) a.magica = 1;
  if (corpo && /(^|, )leve(,|$)/.test(prop)) a.leve = 1;
  if (w) a.material = R5.materialArma(d.src || it.name);
  a.qtd = o.qtd[it.name] || 1;
  /* dano da outra mão (ação bônus): sem o modificador de atributo, a não ser negativo ou com o estilo Duas Armas */
  var off = mag + (o.estilos['duas-armas'] || md < 0 ? md : 0); a.danoOff = (d.v2 && dd === d.v2 ? d.dmg : dd) + (off ? (off > 0 ? '+' : '') + off : '');   /* a versátil na outra mão é sempre com uma mão só */
  /* mãos: arma de duas mãos precisa das duas livres; a versátil guarda o dano com uma mão e com as duas (o jogo escolhe pelo que há na outra mão) */
  function fmt(b) { return b ? (b > 0 ? '+' : '') + b : '' }
  if (/duas mãos/.test(prop)) a.duasMaos = 1;
  else if (d.v2 && !monge) { a.versatil = 1; a.danoUma = d.dmg + fmt(md + mag + (o.estilos.duelismo && corpo ? 2 : 0)); a.danoDuas = d.v2 + fmt(md + mag) }
  return a;
}
function media(a) { var e = R5.expr(a.dano), s = e.mod; e.termos.forEach(function (t) { s += t.n * (t.f + 1) / 2 }); return a.ataque * .6 + s }

var FEMIN = { anão: 'anã', elfo: 'elfa', alto: 'alta', negro: 'negra', humano: 'humana', draconato: 'draconata', gnomo: 'gnoma', branco: 'branca', vermelho: 'vermelha', negra: 'negra', protetor: 'protetora', caído: 'caída', renascido: 'renascida', 'meio-elfo': 'meio-elfa' };
function nomeRaca(sh, r, sr, fem) {
  if (!r) return sh.race;
  var a = semEn(r.n), b = sr && r.subs.length > 1 ? semEn(sr.n) : '', n = a, pura = a.toLowerCase().split(' ')[0];
  if (b && r.k === 'draconato') n = a + ' ' + b.toLowerCase().replace(/^ancestral /, '');
  else if (b && r.k === 'halfling') n = a + ' ' + b.toLowerCase().replace(/^halfling /, '');
  else if (b && r.k !== 'humano' && r.k !== 'tiferino') n = b.toLowerCase().indexOf(pura) >= 0 || ['elfo', 'anao', 'gith'].indexOf(r.k) >= 0 ? b : a + ' ' + b.toLowerCase();
  n = n.toLowerCase(); if (fem) n = n.split(' ').map(function (p) { return FEMIN[p] || p }).join(' ');
  return n;
}
/* f: { name, sheet, items } do app; op: { fem, vis, time, fixo (campos que substituem os calculados) } */
function combatente(f, op) {
  op = op || {};
  var sh = f.sheet, S = sh.cr || {}, c = IX.cls[S.cls] || null, sub = c && sh.level >= c.subLv ? c.subs.filter(function (s) { return s.k === S.sub })[0] : null;
  var r = IX.race[S.race] || null, sr = r ? (r.subs.length === 1 ? r.subs[0] : r.subs.filter(function (s) { return s.k === S.sr })[0]) : null;
  var nv = sh.level, prof = 2 + Math.floor((nv - 1) / 4), at = sh.at, mods = {}, cls = S.cls;
  R5.ATR.forEach(function (a) { mods[a] = mod(at[a]) });
  var feats = [].concat(S.rfeat && S.rfeat.f && r && ((sr && sr.feat) || r.feat) ? [S.rfeat.f] : [], c ? c.asi.filter(function (l) { return l <= nv && S.asi && S.asi[l] && S.asi[l].t === 'feat' }).map(function (l) { return S.asi[l].f }) : []);
  function feat(k) { return feats.indexOf(k) >= 0 }
  function opc(li, k) { return ((S.ch || {})[li] || []).indexOf(k) >= 0 }
  function e(k, n) { return cls === k && nv >= (n || 1) }
  function es(k, s, n) { return e(k, n) && sub && sub.k === s }
  var estilos = {}; ['estg', 'estp', 'estr', 'estb'].forEach(function (li) { ((S.ch || {})[li] || []).forEach(function (k) { estilos[k] = 1 }) });
  var tr = r ? r.tr.concat(sr ? sr.tr : []) : [], temTr = function (n) { return tr.some(function (t) { return t[0] === n }) };

  /* perícias (meia proficiência do bardo: Pau para Toda Obra) */
  var per = {}, pericias = [], esp = [], meia = e('bardo', 2) ? Math.floor(prof / 2) : 0;
  K.SKL.forEach(function (s) { var g = sh.sk[s[0]] || 0; per[s[0]] = mods[s[2]] + (g ? g * prof : meia); if (g) pericias.push(s[0]); if (g === 2) esp.push(s[0]) });

  /* Explorador Hábil (Tasha): especialização na perícia escolhida; sem ela na ficha, na primeira da lista que o personagem tem */
  if (e('patrulheiro', 1)) {
    var ast = ((S.ch || {}).astuto || [])[0];
    if (pericias.indexOf(ast) < 0) ast = ['furtividade', 'percepcao', 'atletismo', 'sobrevivencia', 'acrobacia'].concat(pericias).filter(function (k) { return pericias.indexOf(k) >= 0 })[0];
    var sk = ast && K.SKL.filter(function (s) { return s[0] === ast })[0];
    if (sk) { per[ast] = mods[sk[2]] + 2 * prof; if (esp.indexOf(ast) < 0) esp.push(ast) }
  }

  /* ataques: cada arma da mochila, uma vez; a melhor primeiro */
  var escudo = f.items.some(function (i) { return (i.data || {}).ct === 'escudo' }), profs = [].concat((c && c.wpn) || [], (sub && sub.wpn) || []);
  [r && r.wpn, sr && sr.wpn].forEach(function (x) { if (x) profs = profs.concat(x.split(',')) }); if (temTr('Treinamento Marcial')) profs.push('marcial');
  var artes = cls === 'monge' ? c.col[0][1][nv - 1] : null;
  var qtd = {}; f.items.forEach(function (i) { if (i.kind === 'arma') qtd[i.name] = (qtd[i.name] || 0) + (i.qty || 1) });
  var o = { mods: mods, prof: prof, escudo: escudo, estilos: estilos, profs: profs, monge: artes, qtd: qtd, besteiro: feat('besteiro') }, vistos = {}, armas = [];
  /* Guerreiro Hex: "touch one weapon that you are proficient with and that lacks the two-handed property. When you attack with that weapon, you can use your Charisma modifier". Pacto da Lâmina: a arma de pacto é corpo a corpo.
     O criador não guarda a escolha: vale a melhor da mochila */
  if (cls === 'bruxo') {
    var melhorArma = function (serve) { var b = null, bv = -1; f.items.forEach(function (i) { if (i.kind !== 'arma' || !serve(i)) return; var a = ataqueDe(i, Object.assign({}, o, { hex: hexb ? i : null })); if (a && media(a) > bv) { b = i; bv = media(a) } }); return b },
      hexb = !!(sub && sub.k === 'lamina'), chB = S.ch || {}, umaMao = function (i) { return !/duas mãos/.test((i.data || {}).prop || '') }, mel = function (i) { var a = ataqueDe(i, o); return !!a && !a.distancia };
    if (hexb) o.hex = melhorArma(umaMao);
    if (nv >= 3 && (chB.pacto || [])[0] === 'lamina' && (chB.inv || []).indexOf('arma-pacto-aprimorada') >= 0) o.pacto = o.hex && mel(o.hex) ? o.hex : melhorArma(mel);
  }
  /* infusões do Artífice em armas ("no object can bear more than one of your infusions at a time"): Arma Aprimorada (+1), Disparo Repetidor (arma com munição: +1, sem recarga) e Arma Retornável (de arremesso: +1 e volta
     para a mão). Valem as duas primeiras infusões escolhidas ("Infused Items: 2" até o 5º nível), cada uma na melhor arma que serve */
  if (cls === 'artifice') {
    var inf = nv >= 2 ? ((S.ch || {}).infusao || []).slice(0, 2) : [], usadas = [];
    o.ferreiro = nv >= 3 && sub && sub.k === 'ferreiro';
    if (o.ferreiro) o.profs = o.profs.concat(['marcial']);
    [['disparo-repetidor', 'repete', /munição/], ['arma-retornavel', 'retorna', /arremesso/], ['arma-aprimorada', 'infusa', /(?:)/]].forEach(function (x) { if (inf.indexOf(x[0]) < 0) return; var b = null, bv = -1;
      f.items.forEach(function (i) { if (i.kind !== 'arma' || usadas.indexOf(i) >= 0 || (+(i.data || {}).b) || !x[2].test((i.data || {}).prop || '')) return; var t = {}; t[x[1]] = i; var a = ataqueDe(i, Object.assign({}, o, t)); if (a && media(a) > bv) { b = i; bv = media(a) } }); if (b) { usadas.push(b); o[x[1]] = b } });
  }
  f.items.forEach(function (i) { if (i.kind !== 'arma' || vistos[i.name]) return; vistos[i.name] = 1; var a = ataqueDe(i, o); if (a) armas.push(a) });
  if (artes) { var mm = Math.max(mods.des, mods.for); armas.push({ id: 'desarmado', nome: 'Ataque desarmado', alcance: 5, ataque: prof + mm, dano: artes + (mm ? (mm > 0 ? '+' : '') + mm : ''), tipo: 'contundente', anim: 'corpo' }) }
  var danoDes = feat('brigao') ? '1d4' + (mods.for ? (mods.for > 0 ? '+' : '') + mods.for : '') : String(Math.max(0, 1 + mods.for));   /* Brigão de Taverna: "Your unarmed strike uses a d4 for damage" */
  if (!artes && !armas.length) armas.push({ id: 'desarmado', nome: 'Ataque desarmado', alcance: 5, ataque: prof + mods.for, dano: danoDes, tipo: 'contundente', anim: 'corpo' });
  /* a melhor arma primeiro; com escudo, as de duas mãos (que não dá para usar com ele) vão para o fim */
  armas.sort(function (a, b) { return (escudo && a.duasMaos ? 1 : 0) - (escudo && b.duasMaos ? 1 : 0) || media(b) - media(a) });
  /* ataque desarmado (todo mundo): 1 + Força de dano contundente, com proficiência; o do monge usa as Artes Marciais */
  var desarmado = armas.filter(function (a) { return a.id === 'desarmado' })[0] || { id: 'desarmado', nome: 'Ataque desarmado', alcance: 5, ataque: prof + mods.for, dano: danoDes, tipo: 'contundente', anim: 'corpo' };

  /* magia: a da classe; truque da raça com outro atributo entra em conjDe */
  var conj = null, pacto = 0, k5 = c ? C5.com(S, function () { return K.cast() }) : null;
  function cj(a) { return { atr: a, cd: 8 + prof + mods[a], ataque: prof + mods[a] } }
  if (k5) conj = cj(k5.at);
  var espacos = {}; (sh.slots || []).forEach(function (x, i) { if (x.max) espacos[i + 1] = x.max });
  if (k5 && k5.t === 'pact') pacto = +Object.keys(espacos)[0] || 0;
  var conjDe = {}, magias = [], outras = [], grat = {}, rac = {}, atRac = sr && sr.spat || r && r.spat; if (atRac === 'esc') atRac = S.rspat;
  if (c) C5.com(S, function () { K.freeSpells().forEach(function (x) { grat[x[0]] = 1 }); K.raceSpells().forEach(function (x) { if (x[0]) rac[x[0]] = 1 }) });
  ((S.sp || {}).rc || []).forEach(function (x) { rac[x] = 1 });
  var racLimite = [], racaCirc = {}, racaMais = {}, usosM = {}, racaTal = {}, prep = null, conta = c && k5 && k5.m === 'book' ? C5.com(S, function () { return K.spCounts() }) : null;
  if (conta) { var gk = (S.sp.k || []).slice(); prep = (S.sp.prep || gk.filter(function (x) { return AUTO[x] }).concat(gk.filter(function (x) { return !AUTO[x] }))).slice(0, conta.prep) }
  (sh.spl || []).forEach(function (key) {
    var x = IX.sp[key]; if (!x) return; var daRaca = rac[key] && !grat[key] && !((S.sp || {}).c || []).some(function (y) { return y === key }) && !((S.sp || {}).k || []).some(function (y) { return y === key });
    var fora = prep && x[2] > 0 && !grat[key] && !daRaca && prep.indexOf(key) < 0;
    /* magia de círculo dada pela raça tem uso próprio, sem espaço, seja de que círculo for (a do tritão no 5º nível, Muralha de Água, é do 3º) */
    var usoRaca = !op.semMagiaRaca && AUTO[key] && rac[key] && x[2] > 0 && !(key === 'misty-step' && temTr('Passo Feérico')), daClasse = AUTO[key] && !fora && !(daRaca && x[2] > 0);
    if (usoRaca) { racLimite.push(AUTO[key]); usosM[AUTO[key]] = 1; if (daClasse) racaMais[AUTO[key]] = 1; if (sr && (CIRC_RACA[sr.k] || []).indexOf(key) >= 0) racaCirc[AUTO[key]] = 2 }   /* a classe também conhece a magia: o uso da raça e, além dele, os espaços */
    if (daClasse) { magias.push(AUTO[key]); if (daRaca && atRac && (!conj || conj.atr !== atRac)) conjDe[AUTO[key]] = cj(atRac) }
    else if (usoRaca) { magias.push(AUTO[key]); if (atRac && (!conj || conj.atr !== atRac)) conjDe[AUTO[key]] = cj(atRac) }
    else if (!op.semMagiaRaca && AUTO[key] && daRaca && x[2] > 0) return;
    else outras.push({ k: key, nome: semEn(x[1]), en: (x[1].match(/\(([^)]*)\)\s*$/) || [])[1] || '', circ: x[2], texto: x[10], tempo: x[4], alcance: x[5], obs: fora ? 'no grimório, não preparada' : daRaca ? 'da raça' : '' });
  });
  if (!conj && magias.length && atRac) { conj = cj(atRac); conjDe = {} }

  /* habilidades que o combate já sabe jogar; as outras aparecem na ficha, com os usos */
  var rec = { pocao: 1 }, bonus = [], livres = [], acoesExtras = [], fi = {};
  /* visão no escuro da raça, em pés (etapa 5c): 18 m = 60 pés. Vem antes das classes, que aumentam a que já existe (Visão Umbral, Olhos das Trevas, Runa da Pedra) */
  var dvm = (sr && sr.dv) || (r && r.dv) || 0; if (dvm) fi.escuro = Math.round(dvm / 0.3);
  function col(nome) { var x = [].concat((c && c.col) || [], (sub && sub.col) || []).filter(function (y) { return y[0] === nome })[0]; return x ? parseInt(x[1][nv - 1], 10) || 0 : 0 }
  if (e('guerreiro')) { rec.folego = 1; bonus.push('folego') }
  if (e('guerreiro', 2)) { rec.surto = 1; livres.push('surto') }
  if (es('guerreiro', 'campeao', 3)) fi.critico = 19
  if ((['barbaro', 'guerreiro', 'monge', 'paladino', 'patrulheiro'].indexOf(cls) >= 0 || es('artifice', 'armeiro', 3) || es('artifice', 'ferreiro', 3)) && nv >= 5) fi.extra = 2;
  if (e('ladino')) fi.furtivo = c.col[0][1][nv - 1];
  if (e('ladino', 2)) bonus.push('astuta_disparada', 'astuta_desengajar', 'astuta_esconder');
  if (e('ladino', 5)) fi.esquivaSobrenatural = 1;
  [['assassino', 'assassino'], ['inquisitivo', 'inquisitivo'], ['mentor', 'mentor'], ['batedor', 'batedor'], ['espadachim', 'espadachim'], ['fantasma', 'fantasma']].forEach(function (x) { if (es('ladino', x[0], 3)) fi[x[1]] = 1 });
  if (fi.fantasma) rec.lamento = prof;
  if (es('ladino', 'lamina', 3)) { var lm = Math.max(mods.des, mods.for), fx2 = lm ? (lm > 0 ? '+' : '') + lm : '', lb = { id: 'lamina-psi', nome: 'Lâmina Psíquica', alcance: 5, ataque: prof + lm, dano: '1d6' + fx2, tipo: 'psíquico', sutil: 1, anim: 'corpo', psiLamina: 1 }; armas.splice(0, 0, lb, Object.assign({}, lb, { id: 'lamina-psi-arr', nome: 'Lâmina Psíquica (arremesso)', distancia: [60, 60], tiro: 'magia', anim: 'tiro' })); fi.laminaPsi = { dano: '1d4' + fx2 };
    rec.psi = 2 * prof; rec.psiRec = 1; fi.psiL = { dado: nv >= 17 ? 12 : nv >= 11 ? 10 : nv >= 5 ? 8 : 6 } }   /* Poder Psiônico: 2 x proficiência dados (d6; d8 no 5º nível) */
  if (es('ladino', 'ladrao', 3)) { fi.escaladaLadra = 1; fi.saltoLadrao = Math.max(0, mods.des); bonus.push('pocao_bonus') }   /* "when you make a running jump, the distance you cover increases by a number of feet equal to your Dexterity modifier" */
  if (es('ladino', 'trapaceiro', 3)) fi.maoLadra = 1;   /* controla a mão mágica com a ação bônus */
  if (e('clerigo', 2)) { rec.canalizar = 1; acoesExtras.push('expulsar') }
  if (e('clerigo', 5)) fi.destroi = 0.5;
  if (es('clerigo', 'vida')) fi.discipuloVida = 1;
  if (e('clerigo', 1) && sub) {
    fi.dom = { k: sub.k, nv: nv, sab: Math.max(1, mods.sab), pb: prof };
    if (sub.k === 'luz') rec.labareda = fi.dom.sab;
    if (sub.k === 'tempestade') rec.ira = fi.dom.sab;
    if (sub.k === 'guerra') rec.sacerdote = fi.dom.sab;
    if (sub.k === 'paz') rec.elo = prof;
    if (sub.k === 'tumulo') rec.olhosSep = fi.dom.sab;
    if (sub.k === 'crepusculo') rec.olhosNoite = 1;
  }
  if (es('patrulheiro', 'cacador', 3) && opc('cac3', 'colosso')) fi.colosso = '1d8';
  if (es('patrulheiro', 'cacador', 3) && opc('cac3', 'gigantes')) fi.gigantesMata = 1;
  if (es('patrulheiro', 'cacador', 3) && opc('cac3', 'horda')) fi.horda = 1;
  if (es('patrulheiro', 'sombrio', 3)) { fi.emboscador = 1; fi.umbral = 1; }
  if (es('patrulheiro', 'horizontes', 3)) fi.presa = { k: 'planar', d: nv >= 11 ? '2d8' : '1d8' };
  if (es('patrulheiro', 'matador', 3)) { fi.presa = { k: 'matador', d: '1d6' }; rec.sentidoC = Math.max(1, mods.sab) }
  if (es('patrulheiro', 'feerico', 3)) { fi.feericoD = nv >= 11 ? '1d6' : '1d4'; ['enganacao', 'intimidacao', 'atuacao', 'persuasao'].forEach(function (k) { per[k] += Math.max(1, mods.sab) }) }   /* Encanto Sobrenatural: "whenever you make a Charisma check, you gain a bonus ... equal to your Wisdom modifier (minimum of +1)" */
  if (es('patrulheiro', 'bestial', 3)) fi.companheiro = { k: 'primal', tipo: ((S.ch || {}).primal || [])[0] || 'terra', pb: prof, nv: nv, atk: prof + mods.sab, cd: 8 + prof + mods.sab };   /* Companheiro Primal (Tasha): ataque e CD de magia de quem invoca */
  if (e('patrulheiro', 1)) { rec.predileto = prof; fi.predileto = nv >= 14 ? '1d8' : nv >= 6 ? '1d6' : '1d4' }
  if (feat('adepto-elemental')) fi.adepto = TIPO_ELEM[((S.ch || {}).elemento || [])[0]] || 'fogo';
  if (es('patrulheiro', 'dragao', 3)) fi.companheiro = { k: 'drake', pb: prof, nv: nv };
  if (es('patrulheiro', 'enxame', 3)) fi.enxame = { cd: 8 + prof + mods.sab };
  if (e('barbaro')) rec.furia = col('Fúrias');
  if (e('barbaro')) { bonus.push('furia'); fi.furiaB = { dano: nv >= 16 ? 4 : nv >= 9 ? 3 : 2 } }   /* o Movimento Rápido do 5º nível já vem no deslocamento da ficha (o criador soma os 3 m) */
  if (e('barbaro', 2)) { fi.descuidado = 1; fi.perigo = 1 }
  if (es('barbaro', 'berserker', 3)) fi.frenesiB = 1;
  if (es('barbaro', 'totem', 3)) fi.totem = ((S.ch || {}).totem3 || [])[0] || 'urso';
  if (es('barbaro', 'fanatico', 3)) fi.furiaDivina = { dano: '1d6+' + Math.floor(nv / 2), tipo: opc('divina3', 'necrotico') ? 'necrótico' : 'radiante' };   /* "necrotic or radiant; you choose the type of damage when you gain this feature" */
  if (es('barbaro', 'ancestral', 3)) fi.ancestrais = 1;
  if (es('barbaro', 'tempestade', 3)) fi.tempestade = { nv: nv, cd: 8 + prof + mods.con, amb: opc('ambiente3', 'mar') ? 'mar' : opc('ambiente3', 'tundra') ? 'tundra' : 'deserto' };
  if (es('barbaro', 'fera', 3)) fi.fera = { forma: prof };   /* forma: PV que a mordida recupera */
  if (es('barbaro', 'magiaselvagem', 3)) fi.selvagemF = { cd: 8 + prof + mods.con };
  if (es('guerreiro', 'samurai', 3)) { rec.espirito = 3; bonus.push('espirito'); fi.espirito = nv >= 15 ? 15 : nv >= 10 ? 10 : 5 }   /* espirito: PV temporários do Espírito Combativo */
  if (es('guerreiro', 'dragaopurpura', 3)) fi.gritoGuerra = nv;
  if (es('guerreiro', 'cavaleiro', 3)) { rec.punicao = Math.max(1, mods.for); fi.marcaCav = Math.floor(nv / 2) }   /* dano extra do golpe de punição */
  if (es('guerreiro', 'eldritch', 3)) fi.vinculoArma = 1;
  /* Psiônico (TCoE): dados = 2 x proficiência (o criador mostra 4d8 no 5º nível; o livro dá 6d8) */
  if (es('guerreiro', 'psiquico', 3)) { rec.psi = 2 * prof; rec.psiTele = 1; rec.psiRec = 1; fi.psi = { dado: nv >= 17 ? 12 : nv >= 11 ? 10 : nv >= 5 ? 8 : 6, mod: mods.int } }   /* no Campo Protetor, o jogo garante o mínimo de 1 */
  if (es('guerreiro', 'runico', 3)) { fi.gigante = 1; rec.gigante = prof; fi.cdRuna = 8 + prof + mods.con; fi.runas = ((S.ch || {}).runa || []).slice(); fi.runas.forEach(function (r) { rec['runa_' + r] = 1 }); if (fi.runas.indexOf('pedra') >= 0) fi.escuro = Math.max(fi.escuro || 0, 120) }   /* Runa da Pedra: "you have darkvision out to a range of 120 feet" */
  if (es('guerreiro', 'arqueiro', 3)) { rec.tiro = 2; fi.tiros = ((S.ch || {}).tiro || []).slice(); fi.cdTiro = 8 + prof + mods.int }
  if (e('bardo')) rec.inspiracao = Math.max(1, mods.car);
  if (e('bardo')) fi.bard = { k: nv >= 3 && sub ? sub.k : '', die: nv >= 5 ? 8 : 6, car: Math.max(1, mods.car), nv: nv };
  if (e('bruxo') && sub) {
    fi.brux = { k: sub.k, nv: nv, car: Math.max(1, mods.car), pb: prof, inv: ((S.ch || {}).inv || []).slice(), pacto: nv >= 3 ? ((S.ch || {}).pacto || [])[0] : '' };
    if (sub.k === 'arquifada') rec.presenca = 1;
    if (sub.k === 'celestial') rec.luzCura = 1 + nv;
    if (sub.k === 'lamina') rec.maldicaoHex = 1;
    if (sub.k === 'insondavel') { rec.tentaculo = prof; fi.nado = Math.max(fi.nado || 0, 40) }   /* Dádiva do Mar: natação de 12 m */
    if (sub.k === 'genio') fi.brux.genio = { dao: 'contundente', djinni: 'trovejante', efreeti: 'fogo', marid: 'frio' }[((S.ch || {}).genio || [])[0]] || 'fogo';   /* Ira do Gênio: o dano é o do tipo de gênio */
    if (fi.brux.pacto === 'talisma') rec.talisma = prof;
  }
  if (e('monge', 2)) rec.ki = col('Ki');
  if (cls === 'monge') {
    fi.monge = { dado: artes, nivel: nv, cd: 8 + prof + mods.sab, sab: mods.sab, des: mods.des, prof: prof };
    armas.forEach(function (a) { var w = D.weapons.filter(function (x) { return x[0].toLowerCase() === a.id })[0]; if (a.id === 'desarmado' || (w && w[1][1] === 'c' && !/duas mãos|pesada/.test(String(w[3])) && (w[1][0] === 's' || w[0] === 'Espada curta'))) a.monge = 1 });   /* "shortswords and any simple melee weapons that don't have the two-handed or heavy property" */ desarmado.monge = 1;
    [['maoaberta', 'maoAberta'], ['bebado', 'bebado'], ['misericordia', 'misericordia'], ['longamorte', 'longaMorte'], ['kensei', 'kensei']].forEach(function (x) { if (es('monge', x[0], 3)) fi[x[1]] = 1 });
    /* Kensei: uma arma corpo a corpo e uma à distância, "any simple or martial weapon that lacks the heavy and special properties"; "Weapons of the chosen types are monk weapons for you".
       O criador não guarda a escolha: valem as primeiras da ficha de cada tipo */
    if (fi.kensei) [0, 1].forEach(function (dist) {
      var a = armas.filter(function (x) { return !!x.distancia === !!dist && x.id !== 'desarmado' && !x.pesada })[0]; if (!a) return;
      var mk = Math.max(mods.des, mods.for), dm = String(a.dano).split(/[+-]/)[0], q = function (d) { var p = d.split('d'); return +p[0] * (+p[1] + 1) / 2 };
      a.kensei = 1; a.monge = 1; if (q(artes) > q(dm)) dm = artes; a.dano = dm + (mk ? (mk > 0 ? '+' : '') + mk : ''); a.ataque = Math.max(a.ataque, prof + mk);
    });
  }
  if (e('feiticeiro', 2)) rec.feiticaria = col('Pontos de feitiçaria');
  if (e('feiticeiro', 3)) fi.meta = ((S.ch || {}).meta || []).slice();
  if (e('feiticeiro', 1) && sub) {
    fi.feit = { k: sub.k, nv: nv, car: Math.max(1, mods.car), pb: prof };
    if (sub.k === 'selvagem') rec.mares = 1;
    if (sub.k === 'almadivina') rec.favor = 1;
    if (sub.k === 'sombra') { rec.sepultura = 1; fi.escuro = Math.max(fi.escuro || 0, 120); }
    if (sub.k === 'mecanica') rec.equilibrio = prof;
  }
  if (e('mago', 2) && sub) {
    fi.arc = { k: sub.k, nv: nv, int: Math.max(1, mods.int), pb: prof };
    if (sub.k === 'lamina') rec.cancao = prof;
    if (sub.k === 'adivinhacao') rec.prodigio = 2;
    if (sub.k === 'abjuracao') rec.barreira = 2 * nv + mods.int;
    if (sub.k === 'escribas') fi.arc.livro = uniq(((S.sp || {}).k || []).map(function (x) { return AUTO[x] }).filter(Boolean));   /* Grimório Desperto: vale o tipo de dano de qualquer magia do grimório, preparada ou não */
  }
  if (es('guerreiro', 'mestre', 3)) { rec.superioridade = nv >= 15 ? 6 : nv >= 7 ? 5 : 4; fi.dadoSup = nv >= 18 ? 12 : nv >= 10 ? 10 : 8; fi.cdManobra = 8 + prof + Math.max(mods.for, mods.des); fi.manobras = ((S.ch || {}).manobra || []).slice() }
  /* estilos de Tasha: Técnica Superior (uma manobra e um d6) e Combate às Cegas (percepção às cegas 3 m) */
  if (estilos.superior) {
    var mT = ((S.ch || {}).manobraT || [])[0] || 'ataque-derrubar';
    if (rec.superioridade) { rec.superioridade++; fi.dadoExtra = 1; if (fi.manobras.indexOf(mT) < 0) fi.manobras.push(mT) } else { rec.superioridade = 1; fi.dadoSup = 6; fi.cdManobra = 8 + prof + Math.max(mods.for, mods.des); fi.manobras = [mT] }
  }
  /* Adepto Marcial: "You gain one superiority die, which is a d6 (this die is added to any superiority dice you have from another source)"; CD 8 + proficiência + Força ou Destreza */
  if (feat('adepto-marcial')) {
    var mA = ((S.ch || {}).manobra || []).slice();
    if (rec.superioridade) { rec.superioridade++; fi.dadoExtra = (fi.dadoExtra || 0) + 1 } else { rec.superioridade = 1; fi.dadoSup = 6; fi.cdManobra = 8 + prof + Math.max(mods.for, mods.des); fi.manobras = [] }
    mA.forEach(function (k) { if (fi.manobras.indexOf(k) < 0) fi.manobras.push(k) });
  }
  if (estilos['combate-cego']) fi.sentidos = Object.assign({}, fi.sentidos, { blindsight: Math.max(10, (fi.sentidos || {}).blindsight || 0) });
  if (estilos.grande) fi.armasGrandes = 1; if (estilos.interceptacao) fi.interceptacao = 1; if (estilos.arremesso) fi.arremesso = 1; if (estilos.protecao && escudo) fi.protecao = 1;
  if (estilos.desarmado) { fi.estiloDesarmado = 1; desarmado.dano = '1d' + (!escudo && !armas.some(function (a) { return a.id !== 'desarmado' }) ? 8 : 6) + (mods.for ? (mods.for > 0 ? '+' : '') + mods.for : '') }
  if (fi.umbral) fi.escuro = fi.escuro ? fi.escuro + 30 : 60;
  if (es('clerigo', 'crepusculo')) fi.escuro = 300;   /* Olhos da Noite: "You have darkvision out to a range of 300 feet" */
  if (e('paladino')) { rec.maos = 5 * nv; rec.sentido = Math.max(0, 1 + mods.car) }   /* Sentido Divino: "a number of times equal to 1 + your Charisma modifier" */
  if (e('paladino', 3)) rec.canalizar = 1;
  if (e('paladino', 2)) fi.smite = 1;
  if (e('paladino', 3) && sub) fi.jura = { k: sub.k, cd: 8 + prof + mods.car, car: Math.max(1, mods.car), nivel: nv };
  if (e('druida', 2)) rec.selvagem = 2;
  if (e('druida', 2) && sub) {
    fi.druida = { k: sub.k, nv: nv, sab: Math.max(1, mods.sab), pb: prof };
    if (sub.k === 'sonhos') rec.balsamo = nv;
    if (sub.k === 'pastor') rec.totem = 1;
    if (sub.k === 'estrelas') { rec.mapa = prof; fi.gratis = { 'raio-guia': 'mapa' } }   /* Mapa Estelar: "cast guiding bolt without expending a spell slot [...] a number of times equal to your proficiency bonus" */
    if (sub.k === 'fogoselvagem') fi.companheiro = { k: 'fogo', pb: prof, nv: nv, sab: Math.max(1, mods.sab) };
  }
  if (e('artifice', 1)) {
    fi.artif = { k: nv >= 3 && sub ? sub.k : '', nv: nv, int: Math.max(1, mods.int), pb: prof, inf: nv >= 2 ? ((S.ch || {}).infusao || []).slice(0, 2) : [] };
    if (fi.artif.k === 'armeiro') { fi.artif.modelo = ((S.ch || {}).modelo3 || [])[0] === 'infiltrador' ? 'infiltrador' : 'guardiao'; if (fi.artif.modelo === 'guardiao') rec.manopla = prof }
    if (fi.artif.k === 'artilheiro') rec.canhao = 1;
    if (conj && fi.artif.inf.indexOf('foco-aprimorado') >= 0) { conj = Object.assign({}, conj, { ataque: conj.ataque + 1 }); fi.focoArcano = 1 }   /* Foco Arcano Aprimorado: "a +1 bonus to spell attack rolls [...] ignores half cover when making a spell attack" */
    if (fi.artif.k === 'ferreiro') fi.companheiro = { k: 'aco', pb: prof, nv: nv, int: Math.max(1, mods.int) };
  }
  if (temTr('Máscara da Natureza')) fi.mascara = 1;
  /* objetos de usar em combate, da mochila */
  f.items.forEach(function (i) { if (/^Kit de curandeiro/.test(i.name)) rec.kit = (rec.kit || 0) + (i.qty || 0); if (/^Óleo \(frasco\)/.test(i.name)) rec.oleo = (rec.oleo || 0) + (i.qty || 0); if (/^Tocha/.test(i.name)) rec.tocha = (rec.tocha || 0) + (i.qty || 0); if (/^Lanterna/.test(i.name)) rec.lanterna = 1; if (/^Vela/.test(i.name)) rec.vela = (rec.vela || 0) + (i.qty || 0) });
  if (temTr('Fuga Ágil')) bonus.push('agil_desengajar', 'agil_esconder');
  tr.forEach(function (t) { var x = USOS_RACA[t[0]]; if (x && nv >= (x[2] || 1)) rec[x[0]] = x[1] === 'p' ? prof : x[1] });
  /* natação e voo da raça, em pés (o elfo do mar e o genasi da água só têm o número no texto do traço); "you can't be wearing medium or heavy armor" para voar */
  var nadaR = (sr && sr.swim) || (r && r.swim) || (temTr('Filho do Mar') || (S.race === 'genasi' && sr && sr.k === 'agua') ? 9 : 0); if (nadaR) fi.nado = Math.max(fi.nado || 0, pes(nadaR));
  if (temTr('Voo') && !f.items.some(function (i) { return i.kind === 'armadura' && /^(media|pesada)$/.test((i.data || {}).ct) })) fi.voo = r.fly ? pes(r.fly) : pes(parseFloat(String(sh.speed).replace(',', '.')));
  var resist = []; tr.forEach(function (t) { if (RES_RACA[t[0]]) resist = resist.concat(RES_RACA[t[0]]) }); if (temTr('Resistência a Dano') && sr && sr.dmg) resist.push(sr.dmg);

  var fem = !!op.fem, nomeC = c ? (fem && CL[cls] ? CL[cls].f : semEn(c.n)) : sh.cls, nomeR = nomeRaca(sh, r, sr, fem);
  var carac = [];
  if (c) c.f.concat(sub ? sub.f : []).filter(function (x) { return x[0] <= nv }).sort(function (x, y) { return x[0] - y[0] }).forEach(function (x) { carac.push({ n: x[1], t: x[2], o: 'classe' }) });
  Object.keys(S.ch || {}).forEach(function (li) { if (cls === 'patrulheiro' && (li === 'inimigo' || li === 'terreno')) return; (S.ch[li] || []).forEach(function (k) { var x = C5.com(S, function () { return K.optGet(li, k) }); if (x) carac.push({ n: semEn(x[1]), t: x[2] || '', o: 'opção' }) }) });
  tr.forEach(function (t) { carac.push({ n: t[0], t: t[1], o: 'raça' }) });
  feats.forEach(function (k) { var x = IX.feat[k]; if (x) carac.push({ n: semEn(x[1]), t: x[5], o: 'talento' }) });

  Object.assign(fi, {
    nome: f.name, classe: nomeC + ' ' + nv + ' · ' + nomeR.toLowerCase(), subclasse: sub ? semEn(sub.n) : '', raca: nomeR, time: op.time || 'a', nivel: nv, pv: sh.hp.max, ca: sh.ac, desloc: pes(parseFloat(String(sh.speed).replace(',', '.'))),
    atr: at, prof: prof, salv: R5.ATR.filter(function (a) { return sh.sv[a] }), per: per, pericias: pericias, armas: armas, humanoide: 1,
    ini: mods.des + (sub === 'espadachim' || (S.sub === 'espadachim' && S.lvl >= 3) ? Math.max(0, mods.car) : 0) + (feat('alerta') ? 5 : 0) + (S.race === 'leporino' ? prof : 0) + ((sub === 'sombrio' || (S.sub === 'sombrio' && S.lvl >= 3)) ? mods.sab : 0) + meia, pp: 10 + per.percepcao + (feat('observador') ? 5 : 0),
    recursos: rec, bonus: bonus, caracts: carac, magiasOutras: outras, texto: ''
  });
  if (c) fi.hd = c.hd;
  fi.tam = r && r.sz === 'P' ? 'P' : 'M'; fi.desarmado = desarmado; if (escudo) fi.escudo = 1; if (estilos['duas-armas']) fi.estiloDuas = 1;
  if (nv >= 5 && fi.brux && fi.brux.inv.indexOf('dadiva-profundezas') >= 0) fi.nado = Math.max(fi.nado || 0, fi.desloc);   /* Dádiva das Profundezas: "a swimming speed equal to your walking speed" */
  if (temTr('Imunidade a Veneno')) fi.imuneCond = ['envenenado'];
  if (fem) fi.fem = 1; if (esp.length) fi.especialista = esp; if (livres.length) fi.livres = livres; if (acoesExtras.length) fi.acoesExtras = acoesExtras;
  fi.tracosR = tr.map(function (t) { return t[0] });
  if (temTr('Sopro') && sr && sr.dmg) fi.sopro = { tipo: sr.dmg, linha: ['negro', 'azul', 'latao', 'bronze', 'cobre'].indexOf(sr.k) >= 0, salv: ['verde', 'prata', 'branco'].indexOf(sr.k) >= 0 ? 'con' : 'des', cd: 8 + prof + mods.con };
  if (fi.sopro) rec.soproRaca = 1;
  if (feats.length) { fi.talentos = feats.slice(); if (feats.indexOf('sortudo') >= 0) rec.sorte = 3; if (feats.indexOf('furia-orc') >= 0) rec.furiaOrc = 1; if (feats.indexOf('sumir') >= 0) rec.sumir = 1;
    /* Telecinético: CD 8 + proficiência + o atributo que o talento aumentou */
    if (feats.indexOf('telecinetico') >= 0) { var tT = Object.keys(S.asi || {}).map(function (l) { return S.asi[l] }).concat(S.rfeat || []).filter(function (x) { return x && x.f === 'telecinetico' })[0]; fi.telecin = 8 + prof + mods[(tT && tT.fa) || 'int'] } }
  function faDe(k) { var t = Object.keys(S.asi || {}).map(function (l) { return S.asi[l] }).concat(S.rfeat || []).filter(function (x) { return x && x.f === k })[0]; return (t && t.fa) || 'int' }
  /* Adepto em Metamagia: duas opções e 2 pontos que "can be used only on Metamagic"; voltam no descanso longo */
  if (feat('adepto-metamagia')) { fi.meta = ((S.ch || {}).meta || []).slice(); rec.metaTal = 2 }
  /* Adepto Místico em quem não é bruxo: a invocação sem pré-requisito fica em fi.invT (no bruxo, ela já vem junto das dele) */
  if (feat('adepto-mistico') && !fi.brux) { var livresI = D.opts.inv.o.filter(semPedido).map(function (o) { return o[0] }); fi.invT = ((S.ch || {}).inv || []).filter(function (k) { return livresI.indexOf(k) >= 0 }) }
  /* Cozinheiro: petiscos feitos no descanso longo, tantos quanto a proficiência. Envenenador: doses iguais à proficiência */
  if (feat('cozinheiro')) rec.petiscos = prof;
  if (feat('envenenador')) rec.venenoDoses = prof;
  if (temTr('Tipo Feérico')) { fi.fada = 1; fi.humanoide = 0 }   /* fada e sangue de bruxa: "Your creature type is fey": magia que só pega humanoide não os alcança */
  if (resist.length) fi.resist = uniq(resist); if (temTr('Imunidade a Veneno')) fi.imune = ['veneno']; if (r && r.sz === 'P') fi.pequeno = 1;
  /* monge da Sombra e dos Quatro Elementos: magias pagas com ki (CD e ataque pela Sabedoria); Alma Solar e Eu Astral */
  if (es('monge', 'sombra', 3) || es('monge', 'elementos', 3)) {
    var porKi = sub === 'sombra' || (S.sub === 'sombra') ? { 'escuridao': 2, 'visao-escuro': 2, 'passos-sem-pegadas': 2, 'silencio': 2 } : null;
    if (!porKi) { porKi = {}; var disc = ((S.ch || {}).disc || []); [['punho-trovoes', 'onda-trovejante'], ['corrida-vendaval', 'lufada-vento'], ['golpe-brasas', 'maos-flamejantes']].forEach(function (x) { if (disc.indexOf(x[0]) >= 0) porKi[x[1]] = 2 }); fi.disc = disc.slice() }
    if (!conj) conj = cj('sab'); fi.kiMagias = porKi; Object.keys(porKi).forEach(function (id) { magias.push(id) }); if (es('monge', 'sombra', 3)) magias.push('ilusao-menor');
  }
  if (es('monge', 'almasolar', 3)) { var rs = { id: 'raio-solar', nome: 'Raio Solar Radiante', distancia: [30, 30], ataque: prof + mods.des, dano: artes + (mods.des ? (mods.des > 0 ? '+' : '') + mods.des : ''), tipo: 'radiante', tiro: 'magia', anim: 'tiro', magia: 1, magiaDist: 1, atk: prof + mods.des, atkP: [{ n: 'Destreza', v: mods.des }, { n: 'proficiência', v: prof }] }; armas.splice(1, 0, rs);   /* "a ranged spell attack with a range of 30 feet": não é arma, nem arma de monge */ fi.almaSolar = 1 }
  if (es('monge', 'eu-astral', 3)) fi.astral = 1;
  /* Guerreiro Abençoado (paladino) e Guerreiro Druídico (patrulheiro): "You learn two cantrips of your choice from the cleric spell list ... Charisma is your spellcasting ability for them" (druida, Sabedoria).
     O criador não guarda quais: valem dois de combate */
  if (conj && estilos.abencoado) magias.push('chama-sagrada', 'orientacao'); if (conj && estilos.druidico) magias.push('produzir-chama', 'shillelagh');
  /* Invocações que dão magias (etapa 15): à vontade, sem espaço (Visão Mística, Visões Nebulosas, Vigor Infernal: "You can cast ... at will ... without expending a spell slot or material components")
     e uma vez por descanso longo com um espaço do pacto (Ladrão dos Cinco Destinos, Atolar a Mente, Sinal de Mau Agouro: "once using a warlock spell slot") */
  if (fi.brux || fi.invT) {
    var temI = function (k, n) { if (fi.invT && fi.invT.indexOf(k) >= 0) return true; return !!fi.brux && fi.brux.inv.indexOf(k) >= 0 && fi.brux.nv >= (n || 2) }, aV = {}, uV = {}, sabe = magias.slice();
    if (temI('visao-mistica')) aV['detectar-magia'] = 1;
    if (temI('visoes-nebulosas')) aV['imagem-silenciosa'] = 1;
    if (temI('vigor-infernal')) aV['vitalidade-falsa'] = 1;
    if (temI('ladrao-destinos')) { uV.perdicao = 'ladrao'; rec.ladrao = 1 }
    if (temI('atolar-mente', 5)) { uV.lentidao = 'atolar'; rec.atolar = 1 }
    if (temI('sinal-agouro', 5)) { uV['rogar-maldicao'] = 'agouro'; rec.agouro = 1 }
    if (temI('manto-moscas', 5)) rec.moscas = 1;
    if (temI('tumba-levistus', 5)) rec.tumba = 1;
    if (fi.brux && fi.brux.k === 'genio') rec.vaso = 1;   /* Recipiente do Gênio (Refúgio Engarrafado): uma vez por descanso longo */
    Object.keys(aV).forEach(function (id) { if (sabe.indexOf(id) >= 0) aV[id] = 2 });   /* a classe também a conhece (Vitalidade Falsa, no Imortal ou no mago): dá para gastar um espaço e subir o círculo */
    Object.keys(aV).concat(Object.keys(uV)).forEach(function (id) { magias.push(id) });
    if (fi.brux && fi.brux.pacto === 'corrente') magias.push('encontrar-familiar');   /* Pacto da Corrente: "You learn the find familiar spell and can cast it as a ritual" */
    fi.aVontade = aV; fi.umaVez = uV;
    if (!conj && magias.length) conj = cj(fi.brux ? 'car' : ['int', 'sab', 'car'].sort(function (a, b) { return mods[b] - mods[a] })[0]);   /* "Your spellcasting ability for the invocation is Intelligence, Wisdom, or Charisma (choose when you select this feat)": o melhor dos três */
  }
  /* Servo Homúnculo (infusão do Artífice, Caldeirão de Tasha p. 22): usa o bônus de ataque mágico, o nível e o bônus de proficiência dele */
  if (fi.artif && fi.artif.inf.indexOf('servo-homunculo') >= 0) fi.homunculo = { k: 'homunculo', pb: prof, nv: nv, int: mods.int, atq: prof + mods.int };   /* "your spell attack modifier": sem o +1 do Foco Aprimorado, que é só das jogadas de ataque mágico do artífice */
  if (conj) { fi.conjurador = conj; fi.magias = uniq(magias); if (Object.keys(conjDe).length) fi.conjDe = conjDe }
  /* talentos que dão magia uma vez por descanso, sem espaço. Magia do Elfo da Floresta: "You also learn the longstrider and pass without trace spells" (Xanathar, p. 75; o criador do app diz Pele de Árvore no lugar de Passos Longos) */
  /* [talento, magias de 1 uso, atributo, também com os espaços (Tasha: "You can also cast these spells using spell slots you have of the appropriate level"), truques].
     Iniciado em Magia: com os espaços, só se a classe do talento é a da pessoa, pelas regras dela (Sage Advice): o bardo, o bruxo e o feiticeiro conhecem a magia; o clérigo, o druida e o mago precisam tê-la preparada */
  var talMg = [['alta-magia-drow', ['levitacao', 'dissipar-magia'], 'car'], ['magia-elfo-floresta', ['passos-longos', 'passos-sem-pegadas'], 'sab'], ['teleporte-feerico', ['passo-nebuloso'], 'int']];
  var chT = S.ch || {}, um = function (li) { return AUTO[(chT[li] || [])[0]] };
  if (feat('toque-feerico')) talMg.push(['toque-feerico', ['passo-nebuloso', um('feericaM')], faDe('toque-feerico'), 1]);
  if (feat('toque-sombrio')) talMg.push(['toque-sombrio', [AUTO.invisibility, um('sombriaM')], faDe('toque-sombrio'), 1]);
  if (feat('iniciado-magia')) { var ic = INI_CLASSE[(chT.iniC || [])[0]] ? chT.iniC[0] : 'mago'; talMg.push(['iniciado-magia', [um('iniM_' + ic)], INI_CLASSE[ic][1], cls === ic && ['bardo', 'bruxo', 'feiticeiro'].indexOf(cls) >= 0, (chT['iniT_' + ic] || []).map(function (k) { return AUTO[k] })]) }
  if (feat('iniciado-artifice')) talMg.push(['iniciado-artifice', [um('artM')], 'int', 1, [um('artT')]]);
  if (feat('telepatico') && AUTO['detect-thoughts']) talMg.push(['telepatico', [AUTO['detect-thoughts']], faDe('telepatico'), 1]);
  if (!op.semMagiaRaca) talMg.forEach(function (x) {
    if (feats.indexOf(x[0]) < 0) return; if (!fi.conjurador) fi.conjurador = cj(x[2]); if (!fi.magias) fi.magias = [];
    function poe(id) { if (fi.magias.indexOf(id) >= 0) return false; fi.magias.push(id); if (fi.conjurador.atr !== x[2]) (fi.conjDe || (fi.conjDe = {}))[id] = cj(x[2]); return true }
    var nomeT = semEn((IX.feat[x[0]] || [])[1]);
    x[1].filter(Boolean).forEach(function (id) { var nova = poe(id), jaR = racLimite.indexOf(id) >= 0;
      usosM[id] = (usosM[id] || 0) + 1; if (!jaR) { racLimite.push(id); racaTal[id] = nomeT }   /* a mesma magia pela raça e pelo talento: um uso de cada */
      if (x[3] || (!nova && !jaR)) racaMais[id] = 1 });
    (x[4] || []).filter(Boolean).forEach(poe);
  });
  if (racLimite.length) { fi.racaMagias = racLimite; racLimite.forEach(function (id) { rec['raca_' + id] = usosM[id] || 1 }); if (Object.keys(racaTal).length) fi.racaTal = racaTal; if (Object.keys(racaCirc).length) fi.racaCirc = racaCirc;
    if (S.race === 'fada' || S.race === 'hexblood') racLimite.forEach(function (id) { racaMais[id] = 1 });   /* "You can also cast either of those spells using any spell slots you have" */
    if (Object.keys(racaMais).length) fi.racaEspaco = racaMais;
    if (fi.umaVez) Object.keys(racaMais).forEach(function (id) { if (fi.umaVez[id]) { delete rec[fi.umaVez[id]]; delete fi.umaVez[id] } });   /* a magia que o talento deixa conjurar com os espaços não precisa da invocação que só dá um uso com o espaço do pacto */
    var cu = S.race === 'firbolg' ? racLimite.slice() : []; if (feats.indexOf('teleporte-feerico') >= 0 && cu.indexOf('passo-nebuloso') < 0) cu.push('passo-nebuloso'); if (cu.length) fi.racaCurto = cu }   /* "until you finish a short or long rest" */
  if (Object.keys(espacos).length) fi.espacos = espacos; if (pacto) fi.pacto = pacto;
  if (op.vis) fi.vis = op.vis;
  /* armadura vestida (o escudo não conta): Armadura Arcana só vale em quem está sem armadura */
  if (f.items.some(function (i) { return i.kind === 'armadura' && (i.data || {}).ct !== 'escudo' })) fi.armadura = 1;
  var vArm = f.items.filter(function (i) { return i.kind === 'armadura' && (i.data || {}).ct !== 'escudo' })[0];
  /* vestindo a Armadura com espinhos vale a CA dela, com o estilo Defesa ("while you are wearing armor"), mesmo que a Defesa sem Armadura desse mais; o Furioso de Batalha ganha o ataque dos espinhos.
     A armadura natural da raça continua valendo quando é maior: lagarto e locathah ("You can use your natural armor to determine your AC if the armor you wear would leave you with a lower AC") e tartaruga ("You gain no benefit from wearing armor") */
  if (vArm && ((vArm.data || {}).src || vArm.name) === ESPINHOS_ARM) {
    var natR = String((sr && sr.ac) || (r && r.ac) || '').match(/^(\d+)(\+des)?$/);
    fi.ca = Math.max(IX.a[ESPINHOS_ARM][2] + Math.min(2, mods.des) + (estilos.defesa ? 1 : 0), natR ? +natR[1] + (natR[2] ? mods.des : 0) : 0) + (escudo ? 2 : 0);
    if (es('barbaro', 'batalha', 3)) fi.espinhosB = 1;
  }
  /* Armeiro: a arma do modelo usa Inteligência; o Infiltrador anda 1,5 m a mais. Defesa Aprimorada: +1 na CA da armadura ou do escudo */
  if (fi.artif) {
    if (fi.artif.k === 'armeiro' && vArm) {
      var pI = fi.artif.pb + mods.int, sI = mods.int ? (mods.int > 0 ? '+' : '') + mods.int : '', gI = fi.artif.modelo === 'guardiao';
      fi.armas = [gI ? { id: 'manoplaTrovao', nome: 'Manopla Trovejante', alcance: 5, ataque: pI, dano: '1d8' + sI, tipo: 'trovejante', anim: 'corpo', magica: 1 } : { id: 'lancaRaios', nome: 'Lançador de Raios', distancia: [90, 300], ataque: pI, dano: '1d6' + sI, tipo: 'elétrico', anim: 'tiro', tiro: 'luz', magica: 1, semProjetil: 1 }].concat(fi.armas); if (!gI) fi.desloc += 5;
      fi.armas[0].atkP = [{ n: 'Inteligência', v: mods.int }, { n: 'proficiência', v: fi.artif.pb }].filter(function (p) { return p.v });
    }
    if (fi.artif.inf.indexOf('defesa-aprimorada') >= 0 && (vArm || escudo)) fi.ca += 1;
  }
  if (feat('mestre-media') && vArm && (vArm.data || {}).ct === 'media' && mods.des >= 3) fi.ca += 1;   /* Mestre em Armaduras Médias: "you can add 3, rather than 2, to your AC if you have a Dexterity of 16 or higher" */
  if (vArm) { fi.vestes = { arm: { nome: vArm.nome || vArm.name, ct: (vArm.data || {}).ct, mat: R5.materialArmadura(vArm.name) } }; var dA = IX.a[(vArm.data || {}).src || vArm.name]; if (dA && dA[4]) fi.vestes.arm.barulho = 1 }   /* a coluna Furtividade da tabela de armaduras */
  if (op.armaduraArcana) { fi.ca = Math.max(fi.ca, 13 + mods.des + (escudo ? 2 : 0)); fi.armaduraArcanaJa = 1 }
  if (fi.dom && fi.dom.k === 'forja' && sh.ac > 10 + mods.des) fi.ca += 1;   /* Bênção da Forja na armadura */
  if (op.fixo) Object.assign(fi, copia(op.fixo));
  fi.salvBonus = {}; R5.ATR.forEach(function (a) { fi.salvBonus[a] = mods[a] + (sh.sv[a] ? prof : 0) });
  return fi;
}
/* do cfg ao combatente, de uma vez */
var VIS_FEM = { vesh: 1, ilyra: 1, senna: 1 };
function cria(cfg) {
  var S = monta(cfg), f = C5.ficha(S), vis = cfg.vis || S.vis;
  f.sheet.cr = Object.assign(f.sheet.cr, {});
  if (cfg.itens) f.items.forEach(function (it, i) { var x = cfg.itens[i]; if (x && x.nome) it.nome = x.nome; if (x && x.id) it.id = x.id });
  return combatente(f, Object.assign({ vis: vis, fem: cfg.fem != null ? cfg.fem : cfg.mini && cfg.mini.set ? (cfg.mini.set === 'guerreira' ? 1 : 0) : VIS_FEM[vis] }, cfg.op || {}));
}

/* ------------------------------------------------------------ os 5 heróis de exemplo
   Atributos prontos (m: 'man' = valores antes dos bônus da raça e do 4º nível). Seguem a classe e a raça como no livro (decisões do Gabriel: Pip halfling, Vesh humana variante, Ilyra com 9 magias preparadas, Senna com as
   três perícias da classe; em 26/12/2026, liberou reestruturar as fichas) */
var HEROIS = {
  zarek: { nome: 'Zarek', cls: 'guerreiro', sub: 'mestre', race: 'tiferino', sr: 'asmodeus', lvl: 5, m: 'man', vis: 'zarek', bg: 'soldado', base: { for: 14, des: 12, con: 16, int: 10, sab: 12, car: 12 }, asi: { 4: { t: 'asi', a: 'for', b: 'for' } }, sk: { cls: ['percepcao', 'sobrevivencia'] }, ch: { estg: ['defesa'] },
    itens: [{ n: 'Cota de malha' }, { n: 'Machado de batalha', id: 'machado' }, { n: 'Tocha', q: 10 }],
    op: { fixo: { classe: 'Guerreiro 5 · tiefling', texto: 'Ataque Extra; Retomar o Fôlego; Surto de Ação. Resistência a fogo; Repreensão Infernal e Escuridão uma vez por descanso longo.' } } },
  vesh: { nome: 'Vesh', cls: 'ladino', sub: 'ladrao', race: 'humano', sr: 'variante', ra: ['des', 'con'], rfeat: { f: 'atirador' }, lvl: 5, m: 'man', vis: 'vesh', bg: 'criminoso', base: { for: 9, des: 15, con: 13, int: 11, sab: 11, car: 13 }, asi: { 4: { t: 'asi', a: 'des', b: 'des' } }, skExato: 1, sk: { cls: ['acrobacia', 'investigacao', 'percepcao', 'prestidigitacao'], race0: ['atletismo'] }, exp: ['furtividade', 'prestidigitacao'],
    itens: [{ n: 'Couro batido' }, { n: 'Rapieira', id: 'rapieira' }, { n: 'Arco curto', id: 'arco-curto' }, { n: 'Tocha', q: 10 }],
    op: { fixo: { classe: 'Ladina 5 · ladra', texto: 'Atirador Aguçado (com o arco: sem desvantagem no alcance longo, ignora meia cobertura e três quartos, e pode trocar −5 no ataque por +10 no dano); Ataque Furtivo 3d6; Ação Ardilosa; Esquiva Sobrenatural; Mãos Rápidas (poção como ação bônus); escalar não custa movimento extra.' } } },
  ilyra: { nome: 'Ilyra', cls: 'mago', sub: 'evocacao', race: 'elfo', sr: 'alto', lvl: 5, m: 'man', vis: 'ilyra', bg: 'sabio', base: { for: 8, des: 12, con: 14, int: 15, sab: 12, car: 10 }, asi: { 4: { t: 'asi', a: 'int', b: 'int' } }, sk: { cls: ['intuicao', 'investigacao'] },
    truques: ['fire-bolt', 'ray-of-frost', 'shocking-grasp', 'mage-hand'], magias: ['magic-missile', 'sleep', 'longstrider', 'expeditious-retreat', 'misty-step', 'scorching-ray', 'spider-climb', 'fireball', 'fly', 'haste', 'mage-armor', 'shield', 'counterspell', 'mirror-image'], prep: ['mage-armor', 'magic-missile', 'sleep', 'shield', 'misty-step', 'scorching-ray', 'fireball', 'fly', 'haste'],
    itens: [{ n: 'Bordão', nome: 'Cajado', id: 'cajado' }, { n: 'Tocha', q: 10 }],
    op: { armaduraArcana: 1, fixo: { classe: 'Maga 5 · alta elfa', texto: 'Armadura Arcana já conjurada (CA 15), com um dos espaços de 1º círculo. CD 15, ataque mágico +7.',
      magias: ['raio-fogo', 'raio-gelo', 'toque-chocante', 'maos-magicas', 'badalar', 'misseis', 'sono', 'escudo', 'passo-nebuloso', 'raio-ardente', 'bola-fogo', 'voo', 'velocidade'] } } },   /* 9 preparadas (Int 18 + 5), contando a Armadura Arcana já conjurada */
  senna: { nome: 'Senna', cls: 'patrulheiro', sub: 'cacador', race: 'elfo', sr: 'floresta', lvl: 5, m: 'man', vis: 'senna', bg: 'forasteiro', base: { for: 12, des: 14, con: 14, int: 10, sab: 13, car: 8 }, asi: { 4: { t: 'asi', a: 'des', b: 'des' } }, skExato: 1, sk: { cls: ['furtividade', 'natureza', 'intuicao'] }, ch: { estr: ['arquearia'], cac3: ['colosso'] }, magias: ['hunters-mark', 'longstrider', 'cure-wounds'],
    itens: [{ n: 'Couro batido' }, { n: 'Arco longo', id: 'arco' }, { n: 'Tocha', q: 10 }],
    op: { fixo: { classe: 'Patrulheira 5 · elfa da floresta', texto: 'Ataque Extra; Estilo Arquearia (+2 com arco, já somado); Matador de Colossos +1d8; Máscara da Natureza (pode se esconder ao lado de uma árvore, mesmo à vista).' } } },
  pip: { nome: 'Pip', cls: 'clerigo', sub: 'vida', race: 'halfling', sr: 'robusto', lvl: 5, m: 'man', vis: 'pip', bg: 'acolito', base: { for: 13, des: 9, con: 13, int: 9, sab: 16, car: 11 }, asi: { 4: { t: 'asi', a: 'sab', b: 'sab' } }, sk: { cls: ['medicina', 'persuasao'] }, truques: ['sacred-flame', 'spare-the-dying'], magias: ['healing-word', 'guiding-bolt', 'hold-person', 'mass-healing-word'],
    itens: [{ n: 'Cota de malha' }, { n: 'Maça', id: 'maca' }, { n: 'Tocha', q: 10 }],
    op: { fixo: { classe: 'Clérigo 5 · domínio da Vida', texto: 'Halfling robusto (Sortudo, Corajoso, resiste a veneno); Discípulo da Vida (+2 + círculo nas curas); Canalizar Divindade: Expulsar Mortos-Vivos (destrói até ND 1/2).' } } }
};
function heroi(k) { var fi = cria(HEROIS[k]); fi.id = k; return fi }
Object.keys(HEROIS).forEach(function (k) { R5.FICHAS[k] = heroi(k) });

return { monta: monta, cria: cria, combatente: combatente, problemas: problemas, heroi: heroi, HEROIS: HEROIS, CL: CL, AUTO: AUTO, VIS_FEM: VIS_FEM, NV_MAX: NV_MAX, semEn: semEn };
})();
if (typeof module !== 'undefined') module.exports = FICHA5;
