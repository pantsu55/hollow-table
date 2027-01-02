/* Teste do conversor (node t_fichas.js): os 5 heróis com os números de sempre, e todas as combinações válidas. */
'use strict';
var F = require('./fichas.js'), ANT = require('./herois_antes.json'), fs = 0, erros = [], n = 0;
function eq(onde, a, b) { var x = JSON.stringify(a), y = JSON.stringify(b); n++; if (x !== y) erros.push(onde + ': ' + x + ' devia ser ' + y) }
function ord(x) { return x && x.slice().sort() }
Object.keys(ANT).forEach(function (k) {
  var a = ANT[k], f = R5.FICHAS[k];
  ['nome', 'classe', 'time', 'nivel', 'pv', 'ca', 'desloc', 'prof', 'ini', 'pp', 'fem', 'mascara', 'extra', 'resist', 'furtivo', 'esquivaSobrenatural', 'escaladaLadra', 'colosso', 'discipuloVida', 'conjurador', 'espacos', 'livres', 'acoesExtras', 'texto'].forEach(function (c) { eq(k + '.' + c, f[c], a[c]) });
  R5.ATR.forEach(function (x) { eq(k + '.' + x, f.atr[x], a.atr[x]); eq(k + '.salv ' + x, f.salvBonus[x], a.salvBonus[x]) });
  Object.keys(a.per).forEach(function (x) { eq(k + '.per ' + x, f.per[x], a.per[x]) });
  ['salv', 'pericias', 'especialista', 'magias', 'bonus'].forEach(function (c) { eq(k + '.' + c, ord(f[c]) || [], ord(a[c]) || []) });
  Object.keys(a.recursos).forEach(function (x) { eq(k + '.rec ' + x, f.recursos[x], a.recursos[x]) });
  eq(k + '.n armas', f.armas.length, a.armas.length);
  a.armas.forEach(function (w, i) { ['id', 'nome', 'alcance', 'distancia', 'ataque', 'dano', 'tipo', 'anim', 'sutil', 'tiro'].forEach(function (c) { eq(k + '.' + w.nome + '.' + c, f.armas[i][c], w[c]) }) });
});
var D = CRIADOR5.D, tot = 0;
function confere(cfg) {
  tot++; var q = JSON.stringify(cfg), S, f;
  try { S = F.monta(cfg); var p = F.problemas(S); if (p.length) erros.push(q + ' incompleta: ' + p.join(' ')); f = F.cria(cfg) } catch (e) { erros.push(q + ' quebrou: ' + e.stack.split('\n').slice(0, 3).join(' ')); return null }
  function num(nome, v, a, b) { if (!(typeof v === 'number' && v >= a && v <= b && v === Math.floor(v))) erros.push(q + ' ' + nome + ' = ' + v) }
  num('pv', f.pv, 4, 80); num('ca', f.ca, 8, 21); num('desloc', f.desloc, 25, 60); num('ini', f.ini, -2, 15); num('pp', f.pp, 6, 25);
  R5.ATR.forEach(function (a) { num(a, f.atr[a], 4, 20); num('salv ' + a, f.salvBonus[a], -3, 10) });
  if (!f.armas.length) erros.push(q + ' sem ataque');
  f.armas.forEach(function (w) { num('ataque ' + w.nome, w.ataque, -2, 12); if (!/^\d+(d\d+)?([+-]\d+)?$/.test(w.dano)) erros.push(q + ' dano ' + w.nome + ' ' + w.dano); if (!w.distancia && !w.alcance) erros.push(q + ' sem alcance ' + w.nome); if (!w.tipo) erros.push(q + ' sem tipo ' + w.nome); R5.rolar(w.dano) });
  if (f.magias) f.magias.forEach(function (m) { if (!R5.MAGIAS[m]) erros.push(q + ' magia ' + m) });
  if (/undefined|NaN|null/.test(JSON.stringify(f))) erros.push(q + ' campo vazio: ' + JSON.stringify(f).match(/.{30}(undefined|NaN|null).{20}/)[0]);
  return f;
}
/* 13 classes, as 109 subclasses, níveis 1 a 5 */
D.classes.forEach(function (c) { c.subs.forEach(function (s) { for (var l = 1; l <= 5; l++) confere({ cls: c.k, sub: s.k, race: 'humano', sr: 'padrao', lvl: l }) }) });
/* toda raça e sub-raça com toda classe, nos níveis 1, 3 e 5 */
D.races.forEach(function (r) { (r.subs.length ? r.subs : [{ k: '' }]).forEach(function (s) { D.classes.forEach(function (c) { [1, 3, 5].forEach(function (l) { confere({ cls: c.k, race: r.k, sr: s.k, lvl: l }) }) }) }) });
/* todo talento no 4º nível */
D.feats.forEach(function (t) { confere({ cls: 'guerreiro', race: 'humano', sr: 'variante', lvl: 5, asi: { 4: { t: 'feat', f: t[0] } } }) });
/* contas conferidas à mão no livro */
function caso(cfg, quer) { var f = confere(cfg); if (f) Object.keys(quer).forEach(function (k) { eq(JSON.stringify(cfg) + ' ' + k, k === 'arma' ? [f.armas[0].nome, f.armas[0].ataque, f.armas[0].dano] : f[k], quer[k]) }) }
caso({ cls: 'barbaro', race: 'meioorc', lvl: 1 }, { pv: 14, ca: 13, desloc: 30, arma: ['Machado Grande', 5, '1d12+3'] });
caso({ cls: 'barbaro', sub: 'berserker', race: 'meioorc', lvl: 5 }, { desloc: 40, extra: 2 });
caso({ cls: 'paladino', race: 'anao', sr: 'montanha', lvl: 5 }, { ca: 19, desloc: 25, resist: ['veneno'], espacos: { 1: 4, 2: 2 }, extra: 2 });
caso({ cls: 'bruxo', sub: 'corruptor', race: 'tiferino', sr: 'asmodeus', lvl: 5 }, { espacos: { 3: 2 }, pacto: 3 });
caso({ cls: 'bruxo', sub: 'corruptor', race: 'tiferino', sr: 'asmodeus', lvl: 1 }, { espacos: { 1: 1 }, pacto: 1 });
caso({ cls: 'monge', race: 'humano', sr: 'padrao', lvl: 5 }, { ca: 16, desloc: 40 });
caso({ cls: 'mago', race: 'gnomo', sr: 'rochas', lvl: 3 }, { espacos: { 1: 4, 2: 2 } });
caso({ cls: 'patrulheiro', race: 'humano', sr: 'padrao', lvl: 1 }, { espacos: undefined });
caso({ cls: 'artifice', race: 'humano', sr: 'padrao', lvl: 5 }, { espacos: { 1: 4, 2: 2 } });
caso({ cls: 'guerreiro', sub: 'eldritch', race: 'humano', sr: 'padrao', lvl: 5 }, { espacos: { 1: 3 } });
caso({ cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 1 }, { pv: 12, arma: ['Espada Longa', 5, '1d8+3'] });
/* revisão de 22/12/2026: cada magia do combate acha a sua no catálogo do criador pela chave do AUTO (slug do nome em inglês ou ck),
   no mesmo círculo e com o mesmo tempo de conjuração. Sem isso a ficha feita no criador não recebe a magia, o card fica sem
   texto e o Silêncio não sabe se ela é verbal (Riso Histérico de Tasha e Aumentar/Reduzir estavam assim) */
var TEMPO_CAT = { acao: '1 ação', bonus: '1 ação bônus', reacao: '1 reação' };
var RODADAS = { '1 rodada': 1, '1 minuto': 10, '10 minutos': 100, '1 hora': 600, '8 horas': 4800, '24 horas': 14400 };
Object.keys(R5.MAGIAS).forEach(function (id) {
  var mg = R5.MAGIAS[id]; if (mg.interna) return;
  var k = Object.keys(F.AUTO).filter(function (x) { return F.AUTO[x] === id })[0], c = k && CRIADOR5.IX.sp[k];
  if (!c) { erros.push('magia ' + id + ' (' + mg.en + ') não está no catálogo do criador: falta ck em R5.MAGIAS'); return }
  eq('catálogo ' + id + ' círculo', c[2], mg.circ);
  if (TEMPO_CAT[mg.tempo]) eq('catálogo ' + id + ' tempo', c[4], TEMPO_CAT[mg.tempo]);
  /* revisão de 23/12/2026: o nome que o jogador vê na luta é o do criador, e concentração, prazo e alcance são os do catálogo */
  eq('catálogo ' + id + ' nome', mg.nome, c[1].replace(/ \([^)]*\)$/, ''));
  eq('catálogo ' + id + ' concentração', !!mg.conc, /C/.test(c[8]));
  if ((mg.conc || mg.rod) && id !== 'golpe-certeiro') eq('catálogo ' + id + ' prazo em rodadas', mg.rod, RODADAS[c[7]]);   /* Golpe Certeiro: o próprio efeito acaba no fim do turno seguinte */
  var mt = /^([\d,]+) m$/.exec(c[5]), alvo = /^(inimigo|aliados?|ponto|lugar|casa)$/.test(mg.alvo);
  if (mt && alvo) eq('catálogo ' + id + ' alcance', mg.alcance, Math.round(parseFloat(mt[1].replace(',', '.')) / 0.3));
  if (c[5] === 'Toque' && alvo) eq('catálogo ' + id + ' toque', mg.alcance, 5);
});
/* efeitos visuais: todo nome usado no jogo e nas magias existe em fx/meta.json (um nome errado não dá erro, só não aparece: a Teia estava assim) */
var fs0 = require('fs'), META = JSON.parse(fs0.readFileSync(__dirname + '/fx/meta.json', 'utf8')), JOGO = fs0.readFileSync(__dirname + '/jogo.js', 'utf8'), usados = {};
(JOGO.match(/\bfx\('[a-z_]+'/g) || []).forEach(function (x) { usados[x.slice(4, -1)] = 'jogo.js' });
Object.keys(R5.MAGIAS).forEach(function (id) { var m = R5.MAGIAS[id]; [m.fx, m.fxP, m.fxChao, m.impacto, m.fxS && m.fxS[0], m.condAlvo && m.condAlvo.fx].forEach(function (x) { if (x) usados[x] = 'magia ' + id }) });
Object.keys(usados).forEach(function (x) { eq('efeito visual ' + x + ' (' + usados[x] + ')', !!META[x], true) });
eq('bardo do criador com Riso Histérico de Tasha', F.cria({ cls: 'bardo', race: 'humano', sr: 'padrao', lvl: 1, magias: ['hideous-laughter'] }).magias.indexOf('riso-historico') >= 0, true);
eq('feiticeiro do criador com Aumentar/Reduzir', F.cria({ cls: 'feiticeiro', race: 'humano', sr: 'padrao', lvl: 3, magias: ['enlarge-reduce'] }).magias.indexOf('aumentar-reduzir') >= 0, true);
/* etapa 10: Mestre da Batalha (d8, 4 dados, CD 8 + proficiência + Força ou Destreza) e os estilos de luta que valem no combate */
caso({ cls: 'guerreiro', sub: 'mestre', race: 'humano', sr: 'padrao', lvl: 5 }, { dadoSup: 8, cdManobra: 15 });
eq('Mestre da Batalha, dados no 5º nível', F.cria({ cls: 'guerreiro', sub: 'mestre', race: 'humano', sr: 'padrao', lvl: 5 }).recursos.superioridade, 4);
[['grande', 'armasGrandes'], ['protecao', 'protecao'], ['interceptacao', 'interceptacao'], ['arremesso', 'arremesso'], ['desarmado', 'estiloDesarmado']].forEach(function (e) {
  var f = F.cria({ cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, ch: { estg: [e[0]] } });
  ['armasGrandes', 'protecao', 'interceptacao', 'arremesso', 'estiloDesarmado'].forEach(function (k) { eq('estilo ' + e[0] + ' ' + k, !!f[k], k === e[1]) });
  eq('estilo ' + e[0] + ' desarmado', f.desarmado.dano, e[0] === 'desarmado' ? '1d6+4' : '5');   /* com escudo e arma: d6 */
});
/* etapa 10, 3ª parte: o que cada subclasse dá à ficha, do 3º nível em diante (no 1º, nada) */
function sub10(cls, sub, lvl, ch) { return F.cria({ cls: cls, sub: sub, race: 'humano', sr: 'padrao', lvl: lvl, ch: ch }) }
[1, 3, 5].forEach(function (l) {
  var tem = l >= 3;
  eq('Berserker ' + l, !!sub10('barbaro', 'berserker', l).frenesiB, tem);
  eq('Guardião Ancestral ' + l, !!sub10('barbaro', 'ancestral', l).ancestrais, tem);
  eq('Fanático ' + l, (sub10('barbaro', 'fanatico', l).furiaDivina || {}).dano, tem ? '1d6+' + Math.floor(l / 2) : undefined);   /* "1d6 + half your barbarian level", para baixo */
  /* "The extra damage is necrotic or radiant; you choose the type of damage when you gain this feature": a escolha fica nas opções de classe; sem escolha, radiante */
  [[undefined, 'radiante'], [['radiante'], 'radiante'], [['necrotico'], 'necrótico'], [['fogo'], 'radiante']].forEach(function (x) { eq('Fúria Divina ' + l + ' ' + x[0], (sub10('barbaro', 'fanatico', l, { divina3: x[0] }).furiaDivina || {}).tipo, tem ? x[1] : undefined) });
  ['fanatico', 'berserker'].forEach(function (k) { var S = F.monta({ cls: 'barbaro', sub: k, race: 'humano', sr: 'padrao', lvl: l }); eq('escolha da Fúria Divina ' + k + ' ' + l, S.ch.divina3, tem && k === 'fanatico' ? ['radiante'] : undefined); eq('ficha válida ' + k + ' ' + l, F.problemas(S), []) });
  ['urso', 'aguia', 'lobo', 'alce', 'tigre'].forEach(function (t) { eq('Totêmico ' + t + ' ' + l, sub10('barbaro', 'totem', l, { totem3: [t] }).totem, tem ? t : undefined) });
  var sm = sub10('guerreiro', 'samurai', l), dp = sub10('guerreiro', 'dragaopurpura', l);
  eq('Samurai ' + l, [sm.recursos.espirito, sm.espirito], tem ? [3, 5] : [undefined, undefined]);   /* três vezes, 5 PV temporários até o 9º nível */
  eq('Dragão Púrpura ' + l, dp.gritoGuerra, tem ? l : undefined);   /* "hit points equal to your fighter level" */
});
/* mapas de teste: a classe, a subclasse, a raça e a sub-raça de cada personagem existem no criador (com a chave errada ele virava humano, sem aviso) */
/* todo recurso das fichas volta em algum descanso e tem nome na ficha completa; todo efeito do jogo tem nome (na tela nunca aparece a chave, tipo "visaoDiabo"). Sem descanso: o que é da mochila */
var B5t = require('./blocos.js'), NREC = /var NOME_REC=\{(.*?)\};/s.exec(JOGO)[1], NEF = /var NOMES_EF=\{(.*?)\};/s.exec(JOGO)[1], MOCHILA = { pocao: 1, kit: 1, oleo: 1, tocha: 1, lanterna: 1, vela: 1 }, vistoR = {};
D.classes.forEach(function (c) { c.subs.forEach(function (s) { D.feats.slice(0, 1).concat([['sortudo'], ['adepto-marcial'], ['alerta']]).forEach(function (t) { var f; try { f = F.cria({ cls: c.k, sub: s.k, race: 'draconato', lvl: 5, asi: { 4: { t: 'feat', f: t[0] } } }) } catch (e) { return }
  Object.keys(f.recursos).forEach(function (k) { if (vistoR[k] || MOCHILA[k] || /^raca_/.test(k)) return; vistoR[k] = 1; eq('recurso ' + k + ' volta num descanso', /^(curto|longo)$/.test(B5t.volta(f, k) || ''), true); eq('recurso ' + k + ' tem nome', new RegExp('\\b' + k + ":'").test(NREC), true) }) }) }) });
var chavesEf = {}, mE, reE = /poeEf\([^,()]+(?:\([^)]*\))?,\s*'(\w+)'|\.ef\.(\w+)\s*=[^=]/g; while ((mE = reE.exec(JOGO))) chavesEf[mE[1] || mE[2]] = 1;
Object.keys(chavesEf).forEach(function (k) { eq('efeito ' + k + ' tem nome', !!B5t.COND[k] || new RegExp('\\b' + k + ":'").test(NEF), true) });
/* criaturas: a imunidade a condição e a resistência só valem quando a chave é a do motor ("enfeitiçado", com cedilha, não valia nada e não dava aviso) */
(function () { var C = require('./criaturas.js'), TIPOS = ['ácido', 'contundente', 'cortante', 'elétrico', 'energia', 'fogo', 'frio', 'necrótico', 'perfurante', 'psíquico', 'radiante', 'trovejante', 'veneno'];
  Object.keys(C).forEach(function (k) { var c = C[k];
    eq(c.nome + ': imunidades a condição', (c.imuneCond || []).filter(function (x) { return !B5t.COND[x] }), []);
    eq(c.nome + ': tipos de dano', [].concat(c.resist || [], c.imune || [], c.vuln || [], (c.armas || []).filter(function (a) { return !a.semDano }).map(function (a) { return a.tipo })).filter(function (x) { return TIPOS.indexOf(x) < 0 }), []) });
  function atq(k) { return C[k].armas.map(function (a) { return a.ataque }) }
  /* errata oficial do Livro dos Monstros: "Black Bear: the attack bonus [...] +4"; "Brown Bear: [...] +6"; os demais, a ficha impressa (o pacote do SRD vinha com outro número) */
  eq('urso-negro: +4 nas duas, Percepção +3', [atq('cr_black_bear'), C.cr_black_bear.per.percepcao], [[4, 4], 3]);
  eq('urso-pardo: +6 nas duas', atq('cr_brown_bear'), [6, 6]);
  eq('crocodilo: 6 m e natação 9 m; vespa gigante não nada', [C.cr_crocodile.desloc, C.cr_crocodile.nado, C.cr_giant_wasp.nado], [20, 30, undefined]);
  eq('tubarão-caçador: percepção às cegas 9 m, sem visão no escuro', C.cr_hunter_shark.sentidos, { blindsight: 30 });
  eq('esqueleto: imune a veneno, a exaustão e a envenenado; vulnerável a contundente', [C.cr_skeleton.imune, C.cr_skeleton.imuneCond.slice().sort(), C.cr_skeleton.vuln], [['veneno'], ['envenenado', 'exaustao'], ['contundente']]);
  eq('manes, miserável abissal e demônio bocarra: enfeitiçado, amedrontado e envenenado', ['cr_manes', 'cr_abyssal_wretch', 'cr_maw_demon'].map(function (k) { return C[k].imuneCond.slice().sort().join() }), ['amedrontado,enfeiticado,envenenado', 'amedrontado,enfeiticado,envenenado', 'amedrontado,enfeiticado,envenenado']);
})();
/* Bruxo: Guerreiro Hex usa Carisma numa arma que não seja de duas mãos; a Arma de Pacto Aprimorada soma 1; Dádiva do Mar e Dádiva das Profundezas dão natação; o Gênio tem o dano do seu tipo */
(function () { function bx(sub, ch, base) { return F.cria({ cls: 'bruxo', sub: sub, race: 'humano', sr: 'padrao', lvl: 5, ch: ch || {}, base: base }) } var B8 = { for: 8, des: 12, con: 13, int: 10, sab: 14, car: 15 };
  var a = bx('lamina', { pacto: ['lamina'] }, B8), b = bx('corruptor', { pacto: ['lamina'] }, B8), c = bx('lamina', { pacto: ['lamina'], inv: ['arma-pacto-aprimorada'] }, B8), car = R5.mod(a.atr.car), des = R5.mod(a.atr.des);
  function arma(f, duas) { return f.armas.filter(function (w) { return !!w.duasMaos === duas && w.id !== 'desarmado' })[0] }
  eq('Hexblade: arma de uma mão', [arma(a, false).ataque, arma(a, false).dano.split('+')[1]], [3 + car, String(car)]); eq('Hexblade: arma de duas mãos segue com Destreza', arma(a, true) ? arma(a, true).ataque : 3 + des, 3 + des); eq('outro patrono: Destreza', arma(b, false).ataque, 3 + des);
  eq('Arma de Pacto Aprimorada', [arma(c, false).ataque, arma(c, false).dano.split('+')[1]], [4 + car, String(car + 1)]);
  eq('natação do Insondável', bx('insondavel').nado, 40); eq('Dádiva das Profundezas', bx('corruptor', { inv: ['dadiva-profundezas'] }).nado, 30); eq('outros bruxos não nadam', bx('corruptor').nado, undefined);
  [['dao', 'contundente'], ['djinni', 'trovejante'], ['efreeti', 'fogo'], ['marid', 'frio']].forEach(function (x) { eq('gênio ' + x[0], bx('genio', { genio: [x[0]] }).brux.genio, x[1]) });
  /* "You can cast false life on yourself at will as a 1st-level spell, without expending a spell slot": o Imortal também a conhece pela classe (2) e pode gastar o espaço do pacto, no círculo dele */
  eq('Vigor Infernal: só à vontade no Corruptor; no Imortal que a escolheu, também com espaço', [['corruptor', ['hex']], ['imortal', ['false-life', 'hex']]].map(function (s) { return F.cria({ cls: 'bruxo', sub: s[0], race: 'humano', sr: 'padrao', lvl: 5, magias: s[1], ch: { inv: ['vigor-infernal'] } }).aVontade['vitalidade-falsa'] }), [1, 2]);
  var i4 = F.cria({ cls: 'bruxo', sub: 'corruptor', race: 'humano', sr: 'padrao', lvl: 4, ch: { inv: ['manto-moscas', 'tumba-levistus', 'atolar-mente', 'sinal-agouro', 'ladrao-destinos'] } }); eq('invocações com "Prerequisite: 5th level" não valem no 4º', [i4.recursos.moscas, i4.recursos.tumba, i4.recursos.atolar, i4.recursos.agouro, i4.recursos.ladrao, Object.keys(i4.umaVez)], [undefined, undefined, undefined, undefined, 1, ['perdicao']]) })();
/* Artífice: infusões ("no object can bear more than one of your infusions at a time"; duas itens infundidos até o 5º nível; a partir do 2º nível), Ataque Extra só do Armeiro e do Ferreiro, Inteligência na arma mágica do Ferreiro, os dois modelos do Armeiro */
(function () { function ar(sub, inf, l, mod) { return F.cria({ cls: 'artifice', sub: sub, race: 'humano', sr: 'padrao', lvl: l || 5, ch: { infusao: inf || [], modelo3: mod || [] } }) }
  function besta(f) { return f.armas.filter(function (w) { return /Besta/.test(w.nome) })[0] } function res(w) { return [w.ataque, +(/\+(\d+)$/.exec(w.dano) || [0, 0])[1], !!w.recarga, !!w.magica] }
  var z = ar('artilheiro', ['servo-homunculo', 'afiador-mente']), des = R5.mod(z.atr.des), int = R5.mod(z.atr.int);
  eq('besta sem infusão', res(besta(z)), [3 + des, des, true, false]); eq('Disparo Repetidor', res(besta(ar('artilheiro', ['disparo-repetidor']))), [4 + des, des + 1, false, true]);
  eq('Arma Aprimorada', res(besta(ar('artilheiro', ['arma-aprimorada']))), [4 + des, des + 1, true, true]); eq('duas infusões não somam na mesma arma', res(besta(ar('artilheiro', ['arma-aprimorada', 'disparo-repetidor']))), [4 + des, des + 1, false, true]);
  eq('no 1º nível não há infusão', res(besta(ar('', ['arma-aprimorada'], 1))), [2 + des, des, true, false]); eq('só as duas primeiras valem', res(besta(ar('artilheiro', ['servo-homunculo', 'defesa-aprimorada', 'arma-aprimorada']))), [3 + des, des, true, false]);
  eq('Defesa Aprimorada: +1 na CA', ar('alquimista', ['defesa-aprimorada']).ca - ar('alquimista', ['servo-homunculo', 'afiador-mente']).ca, 1);
  var fh = ar('alquimista', ['servo-homunculo', 'foco-aprimorado']), iH = R5.mod(fh.atr.int); eq('Servo Homúnculo: "your spell attack modifier", sem o +1 do Foco Aprimorado; só a partir do 2º nível', [fh.homunculo.atq, fh.conjurador.ataque, fh.homunculo.int, ar('', ['servo-homunculo'], 1).homunculo], [3 + iH, 4 + iH, iH, undefined]);
  var fo = ar('alquimista', ['foco-aprimorado']).conjurador, fz = ar('alquimista', ['servo-homunculo', 'afiador-mente']).conjurador; eq('Foco Aprimorado: +1 no ataque mágico, não na CD', [fo.ataque - fz.ataque, fo.cd - fz.cd], [1, 0]);
  [['armeiro', 2], ['ferreiro', 2], ['artilheiro', undefined], ['alquimista', undefined]].forEach(function (x) { eq('Ataque Extra ' + x[0], [ar(x[0], [], 4).extra, ar(x[0], [], 5).extra], [undefined, x[1]]) });
  eq('Pronto para a Batalha: Inteligência na arma mágica', res(besta(ar('ferreiro', ['arma-aprimorada']))), [4 + int, int + 1, true, true]); eq('sem magia na arma: Destreza', res(besta(ar('ferreiro', ['servo-homunculo', 'afiador-mente']))).slice(0, 2), [3 + des, des]);
  var g = ar('armeiro', [], 5, ['guardiao']), i5 = ar('armeiro', [], 5, ['infiltrador']); eq('Guardião: manoplas', [g.armas[0].nome, g.armas[0].dano, g.armas[0].ataque, g.desloc, g.recursos.manopla], ['Manopla Trovejante', '1d8+' + int, 3 + int, 30, 3]);
  eq('Infiltrador: lançador', [i5.armas[0].nome, i5.armas[0].dano, i5.armas[0].ataque, i5.armas[0].distancia, i5.desloc, i5.recursos.manopla], ['Lançador de Raios', '1d6+' + int, 3 + int, [90, 300], 35, undefined]);
  eq('sem escolha: Guardião', ar('armeiro').armas[0].nome, 'Manopla Trovejante') })();
/* Raças (etapa 17): deslocamentos, resistências, usos e magias; os números são os do livro de cada raça */
(function () { function rc(race, sr, o) { return F.cria(Object.assign({ cls: 'guerreiro', sub: 'campeao', race: race, sr: sr || '', lvl: 5 }, o || {})) } function md(f, a) { return R5.mod(f.atr[a]) }
  var voa = rc('aarakocra', '', { cls: 'monge', sub: 'aberta' }); eq('aarakocra: a pé 7,5 m, voando 15 m', [voa.desloc - 10, voa.voo], [25, 50]); eq('fada voa o que anda', rc('fada', '', { cls: 'mago', sub: 'evocacao' }).voo, 30);
  [['lagarto'], ['tritao'], ['locathah'], ['genasi', 'agua'], ['elfo', 'mar']].forEach(function (x) { eq('natação de 9 m: ' + x.join(' '), rc(x[0], x[1]).nado, 30) }); eq('humano não nada mais', rc('humano', 'padrao').nado, undefined);
  [['golias', '', ['frio']], ['anao', 'colina', ['veneno']], ['aasimar', 'protetor', ['necrótico', 'radiante']], ['tiferino', 'asmodeus', ['fogo']], ['tritao', '', ['frio']], ['genasi', 'agua', ['ácido']], ['genasi', 'fogo', ['fogo']], ['elfo', 'shadarkai', ['necrótico']], ['reborn', 'padrao', ['veneno']], ['draconato', 'azul', ['elétrico']]].forEach(function (x) { eq('resistência: ' + x[0] + ' ' + x[1], ord(rc(x[0], x[1]).resist), x[2]) }); eq('yuan-ti: imune a veneno', rc('yuanti').imune, ['veneno']);
  [['aasimar', 'protetor', 'maosCura', 1, 'longo'], ['aasimar', 'caido', 'revelacao', 1, 'longo'], ['lagarto', '', 'mandibulas', 1, 'curto'], ['leporino', '', 'coelho', 3, 'longo'], ['elfo', 'shadarkai', 'corvo', 1, 'longo'], ['firbolg', '', 'passoOculto', 1, 'curto'], ['kobold', '', 'rastejar', 1, 'curto'], ['elfo', 'eladrin', 'passoFeerico', 1, 'curto'], ['goblin', '', 'furiaPeq', 1, 'curto'], ['hobgoblin', '', 'aparencias', 1, 'curto'], ['golias', '', 'pedraGolias', 1, 'curto'], ['meioorc', '', 'implacavel', 1, 'longo'], ['dhampir', 'padrao', 'vampirica', 3, 'longo'], ['reborn', 'padrao', 'vidaPassada', 3, 'longo'], ['draconato', 'azul', 'soproRaca', 1, 'curto']].forEach(function (x) { var f = rc(x[0], x[1]); eq('usos de ' + x[2] + ' (' + x[0] + ')', [f.recursos[x[2]], B5t.volta(f, x[2])], [x[3], x[4]]) });
  eq('eladrin: o Passo Feérico é um traço, não a magia Passo Nebuloso', (rc('elfo', 'eladrin').racaMagias || []).indexOf('passo-nebuloso'), -1);
  var ti = rc('tiferino', 'asmodeus'); eq('Legado Infernal: Repreensão no 2º círculo, com Carisma', [ord(ti.racaMagias), ti.racaCirc['repreensao-infernal'], ti.conjurador.atr, ti.recursos['raca_repreensao-infernal'], !!ti.racaEspaco], [['escuridao', 'repreensao-infernal'], 2, 'car', 1, false]);
  eq('no 1º nível, nada; no 3º, só a Repreensão', [rc('tiferino', 'asmodeus', { lvl: 1 }).racaMagias, rc('tiferino', 'asmodeus', { lvl: 3 }).racaMagias], [undefined, ['repreensao-infernal']]);
  eq('firbolg: a magia volta no descanso curto (Disfarçar-se não tem jogo no mapa)', rc('firbolg').racaCurto, ['detectar-magia']);
  /* Controlar Ar e Água (Volo, p. 118): Névoa Obscurecente; no 3º nível, Lufada de Vento; no 5º, Muralha de Água (3º círculo); cada uma 1 vez por descanso longo, com Carisma */
  eq('tritão: uma magia no 1º nível, duas no 3º e três no 5º', [1, 3, 5].map(function (l) { return ord(rc('tritao', '', { lvl: l }).racaMagias) }), [['nevoa-obscurecente'], ['lufada-vento', 'nevoa-obscurecente'], ['lufada-vento', 'muralha-agua', 'nevoa-obscurecente']]);
  var tr5 = rc('tritao'); eq('tritão: a Muralha de Água sai uma vez, sem espaço, com Carisma, e volta no descanso longo', [tr5.recursos['raca_muralha-agua'], tr5.conjurador.atr, !!tr5.racaEspaco, !!tr5.racaCurto, B5t.volta(tr5, 'raca_muralha-agua')], [1, 'car', false, false, 'longo']);
  var trM = rc('tritao', '', { cls: 'mago', sub: 'evocacao', magias: ['wall-of-water'] }); eq('mago tritão que também aprendeu a Muralha de Água: o uso da raça e os espaços', [trM.recursos['raca_muralha-agua'], trM.racaEspaco && trM.racaEspaco['muralha-agua']], [1, 1]);
  [['fada', ''], ['hexblood', 'padrao']].forEach(function (x) { var f = rc(x[0], x[1], { cls: 'feiticeiro', sub: 'draconica' }); eq(x[0] + ': também com os espaços; é do tipo fada', [ord(f.racaMagias), ord(Object.keys(f.racaEspaco)), f.fada, !!f.humanoide], [ord(f.racaMagias), ord(f.racaMagias), 1, false]) });
  /* a classe também conhece a magia da raça ou do talento: o uso de graça continua, e os espaços também servem */
  var bt = rc('tiferino', 'asmodeus', { cls: 'bruxo', sub: 'corruptor', magias: ['hellish-rebuke', 'hex'] }); eq('bruxo tiefling que conhece Repreensão Infernal', [bt.racaMagias.indexOf('repreensao-infernal') >= 0, bt.racaEspaco, bt.magias.filter(function (m) { return m === 'repreensao-infernal' }).length], [true, { 'repreensao-infernal': 1 }, 1]);
  var pe = rc('elfo', 'floresta', { cls: 'patrulheiro', sub: 'cacador', magias: ['longstrider', 'hunters-mark'], asi: { 4: { t: 'feat', f: 'magia-elfo-floresta' } } }); eq('patrulheiro com Magia do Elfo da Floresta que já conhece Passos Longos', [ord(pe.racaMagias), pe.racaEspaco, pe.recursos['raca_passos-longos']], [['passos-longos', 'passos-sem-pegadas'], { 'passos-longos': 1 }, 1]);
  var le = rc('leporino'); eq('leporino: iniciativa', le.ini, md(le, 'des') + 3); eq('halfling de 7,5 m', rc('halfling', 'robusto').desloc, 25);
  /* talentos que mudam a ficha */
  function ta(f, o) { return rc('humano', 'padrao', Object.assign({ asi: { 4: { t: 'feat', f: f } } }, o || {})) }
  var be = ta('besteiro', { itens: [{ n: 'Cota de malha' }, { n: 'Besta pesada' }] }), sb = ta('alerta', { itens: [{ n: 'Cota de malha' }, { n: 'Besta pesada' }] }); eq('Especialista em Besta: sem recarga', [!!be.armas[0].recarga, !!sb.armas[0].recarga], [false, true]);
  var br = ta('brigao'); eq('Brigão: desarmado 1d4 + Força', br.desarmado && br.desarmado.dano, '1d4+' + md(br, 'for')); eq('Alerta: +5 na iniciativa', sb.ini, md(sb, 'des') + 5); var tc = ta('telecinetico', { cls: 'mago', sub: 'evocacao' }); eq('Telecinético: CD 8 + proficiência + Inteligência', tc.telecin, 11 + md(tc, 'int'));
  var tf = F.cria({ cls: 'guerreiro', sub: 'campeao', race: 'elfo', sr: 'alto', lvl: 5, asi: { 4: { t: 'feat', f: 'teleporte-feerico' } } }); eq('Teleporte Feérico: Passo Nebuloso, uma vez por descanso curto', [tf.racaMagias, tf.racaCurto, tf.conjurador.atr], [['passo-nebuloso'], ['passo-nebuloso'], 'int']);
  var du = ta('duas-armas', { itens: [{ n: 'Cota de malha' }, { n: 'Espada longa' }, { n: 'Machado de batalha' }] }); eq('versátil na outra mão: 1d8 sem o modificador', du.armas.slice(0, 2).map(function (a) { return a.danoOff }), ['1d8', '1d8']) })();
/* num arquivo só, uma segunda função com o mesmo nome apaga a primeira sem aviso */
var nomesF = {}; (JOGO.match(/^(?:async )?function \w+/gm) || []).forEach(function (x) { var k = x.split(' ').pop(); nomesF[k] = (nomesF[k] || 0) + 1 }); eq('função repetida em jogo.js', Object.keys(nomesF).filter(function (k) { return nomesF[k] > 1 }).join(', '), '');
/* Guerreiro Abençoado e Guerreiro Druídico: dois truques, com o atributo de conjuração da classe */
[['paladino', 'devocao', 'estp', 'abencoado', ['chama-sagrada', 'orientacao'], 'car'], ['patrulheiro', 'cacador', 'estr', 'druidico', ['produzir-chama', 'shillelagh'], 'sab']].forEach(function (x) { var ch = {}; ch[x[2]] = [x[3]]; var f = sub10(x[0], x[1], 5, ch); eq('estilo ' + x[3], [x[4].every(function (m) { return f.magias.indexOf(m) >= 0 }), f.conjurador.atr], [true, x[5]]); ch[x[2]] = ['defesa']; f = sub10(x[0], x[1], 5, ch); eq('sem o estilo ' + x[3], f.magias.indexOf(x[4][0]) < 0, true) });
var MAPAS = new Function(fs0.readFileSync(__dirname + '/mapas.js', 'utf8') + ';return MAPAS')();
Object.keys(MAPAS).forEach(function (m) { (MAPAS[m].def || []).forEach(function (d) {
  var x = d.cfg; if (!x) return; var c = CRIADOR5.IX.cls[x.cls], r = CRIADOR5.IX.race[x.race], onde = 'mapa ' + m + ', ' + d.n + ': ';
  eq(onde + 'classe ' + x.cls, !!c, true); eq(onde + 'raça ' + x.race, !!r, true);
  if (c && x.sub) eq(onde + 'subclasse ' + x.sub, c.subs.some(function (s) { return s.k === x.sub }), true);
  if (r && x.sr) eq(onde + 'sub-raça ' + x.sr, r.subs.some(function (s) { return s.k === x.sr }), true);
}) });
/* etapa 17: talentos que dão magia, manobra, estilo, metamagia ou invocação, em todas as classes e com cada classe do Iniciado em Magia */
['adepto-marcial', 'iniciado-luta', 'adepto-metamagia', 'adepto-mistico', 'toque-feerico', 'toque-sombrio', 'iniciado-magia', 'iniciado-artifice', 'cozinheiro', 'envenenador', 'telepatico'].forEach(function (t) {
  D.classes.forEach(function (c) { confere({ cls: c.k, sub: c.subs[0].k, race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: t } } }) });
});
['bardo', 'bruxo', 'clerigo', 'druida', 'feiticeiro', 'mago'].forEach(function (k) {
  var f = confere({ cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'iniciado-magia' } }, ch: { iniC: [k] } });
  if (f) eq('Iniciado em Magia de ' + k + ': uma magia de 1º com um uso e dois truques', [(f.racaMagias || []).length, (f.magias || []).length], [1, 3]);
});
/* Adepto Místico: quem não é bruxo só recebe invocação sem pré-requisito */
var am = F.cria({ cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'adepto-mistico' } }, ch: { inv: ['explosao-agonizante'] } });
eq('sem pré-requisito', am.invT, ['armadura-sombras']);
/* Iniciado em Luta no guerreiro: um segundo estilo, diferente do da classe */
var il = F.monta({ cls: 'guerreiro', sub: 'campeao', race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: 'iniciado-luta' } }, ch: { estg: ['defesa', 'arquearia'] } });
eq('dois estilos', il.ch.estg, ['defesa', 'arquearia']);
/* Adepto Marcial com Técnica Superior: dois d6 a mais para o Mestre de Batalha */
var mm = F.cria({ cls: 'guerreiro', sub: 'mestre', race: 'humano', sr: 'padrao', lvl: 5, ch: { estg: ['superior'] }, asi: { 4: { t: 'feat', f: 'adepto-marcial' } } });
eq('dados de superioridade', [mm.recursos.superioridade, mm.dadoExtra, mm.dadoSup], [6, 2, 8]);

/* ---- revisão de 28/12/2026: a 3ª parte dos talentos e os heróis de exemplo, pelo texto dos livros de 2014 */
(function () {
  function tl(cls, sub, t, o) { return Object.assign({ cls: cls, sub: sub, race: 'humano', sr: 'padrao', lvl: 5, asi: { 4: { t: 'feat', f: t } } }, o || {}) }
  function usos(f, m) { return f.recursos['raca_' + m] || 0 }
  /* Iniciado em Luta: "You learn one Fighting Style option of your choice from the fighter class. If you already have a style, the one you choose must be different" */
  [['paladino', 'devocao', 'estp'], ['patrulheiro', 'cacador', 'estr'], ['bardo', 'espadas', 'estb']].forEach(function (x) { D.classes.filter(function (c) { return c.k === x[0] })[0].subs.forEach(function (s) {
    var S = F.monta(tl(x[0], s.k, 'iniciado-luta')), daClasse = (S.ch[x[2]] || [])[0], doTalento = (S.ch.estg || [])[0]; if (daClasse) eq(x[0] + ' ' + s.k + ': dois estilos diferentes', !!doTalento && doTalento !== daClasse, true) }) });
  var pl = F.monta(tl('paladino', 'devocao', 'iniciado-luta', { ch: { estp: ['duelismo'], estg: ['duelismo'] } })); eq('pedir o mesmo estilo duas vezes: o do talento muda', [pl.ch.estp[0], pl.ch.estg.length, pl.ch.estg[0] !== 'duelismo'], ['duelismo', 1, true]);
  /* a ficha só guarda as escolhas que valem: Iniciado em Magia de uma classe não traz a lista das outras */
  var S1 = F.monta(tl('guerreiro', 'campeao', 'iniciado-magia', { ch: { iniC: ['clerigo'] } })); eq('Iniciado em Magia: só a lista do clérigo', Object.keys(S1.ch).filter(function (k) { return /^ini[TM]_/.test(k) }).sort(), ['iniM_clerigo', 'iniT_clerigo']);
  /* "You learn two cantrips of your choice": truques novos, não os que a classe já deu */
  D.classes.filter(function (c) { return ['bardo', 'bruxo', 'clerigo', 'druida', 'feiticeiro', 'mago'].indexOf(c.k) >= 0 }).forEach(function (c) { var S = F.monta(tl(c.k, c.subs[0].k, 'iniciado-magia', { ch: { iniC: [c.k] } })), t = S.ch['iniT_' + c.k] || []; eq('Iniciado em Magia de ' + c.k + ' para ' + c.k + ': dois truques que ele ainda não tinha', [t.length, t.filter(function (m) { return S.sp.c.indexOf(m) >= 0 })], [2, []]) });
  /* um uso por fonte. Githyanki: "you can cast the misty step spell once with this trait"; Tocado pelas Fadas: "You can cast each of these spells without expending a spell slot [...] You can also cast these spells using spell slots" */
  var gy = F.cria({ cls: 'mago', sub: 'evocacao', race: 'gith', sr: 'githyanki', lvl: 5, asi: { 4: { t: 'feat', f: 'toque-feerico' } }, ch: { feericaM: ['bane'] } }); eq('githyanki tocado pelas fadas: dois Passos Nebulosos de graça e os espaços', [usos(gy, 'passo-nebuloso'), !!gy.racaEspaco['passo-nebuloso'], usos(gy, 'perdicao')], [2, true, 1]);
  /* Iniciado em Magia: "Once you cast it, you must finish a long rest before you can cast it again using this feat"; com espaços, só quem CONHECE a magia pela mesma classe (Sage Advice) */
  [['bardo', 'bane', 'perdicao', 1], ['bruxo', 'hex', 'bruxaria', 1], ['feiticeiro', 'shield', 'escudo', 1], ['clerigo', 'sanctuary', 'santuario', 0], ['druida', 'entangle', 'enredar', 0], ['mago', 'shield', 'escudo', 0]].forEach(function (x) { var ch = { iniC: [x[0]] }; ch['iniM_' + x[0]] = [x[1]]; var f = F.cria(tl(x[0], CRIADOR5.IX.cls[x[0]].subs[0].k, 'iniciado-magia', { ch: ch })); eq('Iniciado em Magia, ' + x[0] + ' da própria classe: um uso; com os espaços também?', [usos(f, x[2]), !!(f.racaEspaco && f.racaEspaco[x[2]])], [1, !!x[3]]) });
  var cb = F.cria(tl('clerigo', 'vida', 'iniciado-magia', { ch: { iniC: ['clerigo'], iniM_clerigo: ['cure-wounds'] } })); eq('o clérigo que já tem a magia preparada ganha o uso e mantém os espaços', [usos(cb, 'curar'), !!cb.racaEspaco.curar], [1, true]);
  var gm = F.cria(tl('guerreiro', 'arcano', 'iniciado-magia', { ch: { iniC: ['bruxo'] } })), mg = (gm.racaMagias || [])[0]; eq('de outra classe: só o uso do talento', [usos(gm, mg), !!(gm.racaEspaco && gm.racaEspaco[mg])], [1, false]);
  /* Tocado pelas Fadas, Tocado pelas Sombras e Iniciado Artífice: "You can also cast these spells using spell slots you have"; a fixa e a escolhida, um uso cada */
  [['toque-feerico', { feericaM: ['bane'] }, ['passo-nebuloso', 'perdicao']], ['toque-sombrio', { sombriaM: ['false-life'] }, ['invisibilidade', 'vitalidade-falsa']], ['iniciado-artifice', { artM: ['cure-wounds'] }, ['curar']]].forEach(function (x) { ['mago', 'guerreiro'].forEach(function (k) { var f = F.cria(tl(k, k === 'mago' ? 'evocacao' : 'campeao', x[0], { ch: x[1] })); eq(x[0] + ' no ' + k, [ord(f.racaMagias), x[2].map(function (m) { return [usos(f, m), !!f.racaEspaco[m]] })], [ord(x[2]), x[2].map(function () { return [1, true] })]) }) });
  /* Adepto Místico: o Ladrão dos Cinco Destinos usa "a warlock spell slot": não é oferecido a quem não é bruxo; o Vigor Infernal ("at will") não apaga a Vitalidade Falsa que o mago preparou */
  eq('Ladrão dos Cinco Destinos só para bruxo', [F.cria(tl('bardo', 'conhecimento', 'adepto-mistico', { ch: { inv: ['ladrao-destinos'] } })).invT, F.cria(tl('bruxo', 'corruptor', 'adepto-mistico', { ch: { inv: ['ladrao-destinos'] } })).umaVez && 1].map(function (x) { return Array.isArray(x) ? x.indexOf('ladrao-destinos') : x }), [-1, 1]);
  eq('Vigor Infernal: o mago que prepara a magia sobe o círculo; o guerreiro, não', [F.cria(tl('mago', 'abjuracao', 'adepto-mistico', { ch: { inv: ['vigor-infernal'] }, magias: ['false-life'] })).aVontade['vitalidade-falsa'], F.cria(tl('guerreiro', 'campeao', 'adepto-mistico', { ch: { inv: ['vigor-infernal'] } })).aVontade['vitalidade-falsa']], [2, 1]);

  /* os heróis de exemplo, conta por conta. PV: o máximo do dado no 1º nível e a média (arredondada para cima) nos outros quatro, mais a Constituição em cada nível */
  function pv(d, con) { return d + con + 4 * (d / 2 + 1 + con) }
  function heroi(k, quer) { var f = R5.FICHAS[k]; eq(k + ': ficha completa', F.problemas(F.monta(F.HEROIS[k])), []); Object.keys(quer).forEach(function (q) { eq(k + ' pelo livro, ' + q, q === 'arma' ? [f.armas[0].ataque, f.armas[0].dano] : q === 'cd' ? f.conjurador.cd : q === 'pericias' ? f.pericias.length : f[q], quer[q]) }) }
  heroi('zarek', { atr: { for: 16, des: 12, con: 16, int: 11, sab: 12, car: 14 }, pv: pv(10, 3), ca: 16 + 1, desloc: 30, escuro: 60, resist: ['fogo'], arma: [3 + 3, '1d10+3'], cd: 8 + 3 + 2, racaCirc: { 'repreensao-infernal': 2 }, dadoSup: 8, pericias: 2 + 2 });   /* tiferino: +2 Car, +1 Int; cota de malha 16 e Defesa; Legado Infernal: Repreensão Infernal como de 2º no 3º nível, Escuridão no 5º */
  eq('Zarek: quatro dados, três manobras, uma vez cada magia', [R5.FICHAS.zarek.recursos.superioridade, R5.FICHAS.zarek.manobras.length, usos(R5.FICHAS.zarek, 'repreensao-infernal'), usos(R5.FICHAS.zarek, 'escuridao')], [4, 3, 1, 1]);
  heroi('vesh', { atr: { for: 9, des: 18, con: 14, int: 11, sab: 11, car: 13 }, pv: pv(8, 2), ca: 12 + 4, desloc: 30, ini: 4, arma: [4 + 3, '1d8+4'], talentos: ['atirador'], pericias: 4 + 2 + 1, especialista: ['furtividade', 'prestidigitacao'] });   /* humana variante: +1 em dois atributos, uma perícia e um talento */
  heroi('ilyra', { atr: { for: 8, des: 14, con: 14, int: 18, sab: 12, car: 10 }, pv: pv(6, 2), ca: 13 + 2, desloc: 30, escuro: 60, cd: 8 + 3 + 4, espacos: { 1: 4, 2: 3, 3: 2 }, pericias: 2 + 2 + 1 });   /* alta elfa: +2 Des, +1 Int, Percepção e um truque de mago */
  var SI = F.monta(F.HEROIS.ilyra); eq('Ilyra: 4 truques e o da raça; 6 + 2 por nível no grimório; prepara Int + nível', [SI.sp.c.length, SI.sp.rc.length, SI.sp.k.length, SI.sp.prep.length, SI.sp.prep.filter(function (m) { return SI.sp.k.indexOf(m) < 0 })], [4, 1, 6 + 2 * 4, 4 + 5, []]);
  eq('Ilyra: a ficha não repete como "não preparada" uma magia que está no menu', R5.FICHAS.ilyra.magiasOutras.filter(function (m) { return R5.FICHAS.ilyra.magias.some(function (x) { return R5.MAGIAS[x].nome === m.nome }) }), []);
  heroi('senna', { atr: { for: 12, des: 18, con: 14, int: 10, sab: 14, car: 8 }, pv: pv(10, 2), ca: 12 + 4, desloc: 35, escuro: 60, arma: [4 + 3 + 2, '1d8+4'], cd: 8 + 3 + 2, espacos: { 1: 4, 2: 2 }, pericias: 3 + 2 + 1 });   /* elfa da floresta: +2 Des, +1 Sab, 10,5 m; Arquearia +2 */
  eq('Senna: quatro magias conhecidas', F.monta(F.HEROIS.senna).sp.k.length, 4);
  heroi('pip', { atr: { for: 13, des: 11, con: 14, int: 9, sab: 18, car: 11 }, pv: pv(8, 2), ca: 14 + 2, desloc: 25, tam: 'P', resist: ['veneno'], arma: [1 + 3, '1d6+1'], cd: 8 + 3 + 4, espacos: { 1: 4, 2: 3, 3: 2 }, pericias: 2 + 2 });   /* halfling robusto: +2 Des, +1 Con, 7,5 m, resistência a veneno */
  eq('Pip: prepara Sab + nível, além das seis do domínio da Vida', [F.monta(F.HEROIS.pip).sp.k.length, ['bencao', 'curar', 'restauracao-menor', 'arma-espiritual', 'sinal-esperanca', 'revivificar'].filter(function (m) { return R5.FICHAS.pip.magias.indexOf(m) < 0 })], [4 + 5, []]);
})();

/* ---- revisão de 29/12/2026: a Armadura com espinhos e o Furioso de Batalha, pelo Guia do Aventureiro da Costa da Espada (p. 121) */
(function () {
  function fb(o, k) { return F.cria(Object.assign({ cls: 'barbaro', sub: 'batalha', race: 'anao', sr: 'montanha', lvl: 5 }, o || {}))[k || 'ca'] }
  function linha(n) { return D.armors.filter(function (a) { return a[0] === n })[0] }
  /* "Spiked Armor: 75 gp, AC 14 + Dexterity modifier (max 2), Stealth: Disadvantage, 45 lb." (a tabela do criador está em quilos, e a Brunea também pesa 45 libras) */
  eq('a linha da tabela', linha('Armadura com espinhos'), ['Armadura com espinhos', 'media', 14, 0, 1, linha('Brunea')[5], '75 po']);
  eq('Destreza 13: 14 + 1', [fb(null, 'atr').des, fb()], [13, 15]);
  eq('Destreza 16: só até +2; com Mestre em Armaduras Médias, +3', [fb({ race: 'humano', sr: 'variante', ra: ['des', 'con'], rfeat: { f: 'robusto' }, base: { for: 14, des: 15, con: 13, int: 8, sab: 10, car: 8 } }), fb({ race: 'humano', sr: 'variante', ra: ['des', 'con'], rfeat: { f: 'mestre-media' }, base: { for: 14, des: 15, con: 13, int: 8, sab: 10, car: 8 } })], [16, 17]);
  /* "While you are wearing armor, you gain a +1 bonus to AC" (Defesa, pelo Iniciado em Luta) */
  eq('estilo Defesa soma 1', fb({ asi: { 4: { t: 'feat', f: 'iniciado-luta' } }, ch: { estg: ['defesa'] } }), 14 + 1 + 1);
  /* a Defesa sem Armadura é de quem não veste nada: mesmo quando daria mais, a armadura vestida é que vale */
  eq('Constituição 20 não entra', fb({ m: 'man', base: { for: 15, des: 13, con: 18, int: 8, sab: 10, car: 8 } }), 15);
  /* armadura natural: tartaruga, "a base AC of 17 [...] You gain no benefit from wearing armor"; povo-lagarto, "You can use your natural armor to determine your AC if the armor you wear would leave you with a lower AC" (13 + Destreza) */
  eq('tartaruga: 17', fb({ race: 'tartaruga', sr: '' }), 17);
  eq('povo-lagarto com Destreza 18: 13 + 4, melhor que 14 + 2', fb({ race: 'lagarto', sr: '', m: 'man', base: { for: 14, des: 18, con: 12, int: 8, sab: 10, car: 8 } }), 17);
  /* "When you choose this path at 3rd level": antes disso ele nem é Furioso. "While you are wearing spiked armor" */
  eq('1º e 2º nível: sem armadura e sem espinhos', [1, 2].map(function (l) { return [!!fb({ lvl: l }, 'armadura'), !!fb({ lvl: l }, 'espinhosB')] }), [[false, false], [false, false]]);
  eq('do 3º em diante, vestido', [3, 4, 5].map(function (l) { return [fb({ lvl: l }, 'vestes').arm.nome, fb({ lvl: l }, 'espinhosB')] }), [3, 4, 5].map(function () { return ['Armadura com espinhos', 1] }));
  eq('com outra armadura, ou sem nenhuma, não há espinhos', [[{ n: 'Peitoral' }], [{ n: 'Machado grande' }]].map(function (i) { return !!fb({ itens: i }, 'espinhosB') }), [false, false]);
  eq('outro bárbaro com ela: a CA, sem o ataque dos espinhos', [fb({ sub: 'berserker', itens: [{ n: 'Armadura com espinhos' }] }), !!fb({ sub: 'berserker', itens: [{ n: 'Armadura com espinhos' }] }, 'espinhosB')], [15, false]);
  /* Vesh: "Shortbow 1d6 piercing, range 80/320, two-handed" */
  var arco = R5.FICHAS.vesh.armas[1]; eq('Vesh: arco curto', [arco.distancia, arco.ataque, arco.dano, arco.duasMaos], [[80, 320], 4 + 3, '1d6+4', 1]);
  /* o resumo da ficha vira uma lista, cortada nos pontos e vírgulas: nenhum item pode sair com o parêntese pela metade */
  Object.keys(F.HEROIS).forEach(function (k) { eq('resumo de ' + k + ': parênteses inteiros', R5.FICHAS[k].texto.split(/;\s*|\.\s+/).filter(function (x) { return x.split('(').length !== x.split(')').length }), []) });
})();

console.log(tot + ' fichas, ' + n + ' contas conferidas');
if (erros.length) { console.log('ERR ' + erros.length + ' problemas'); erros.slice(0, 40).forEach(function (e) { console.log('ERR ' + e) }); process.exit(1) }
console.log('fichas ok');
