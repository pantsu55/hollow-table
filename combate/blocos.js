/* ======================================================================
   Blocos de regra (D&D 5e de 2014), sem desenho: condições, vantagem, salvaguarda, dano por tipo,
   áreas no grid e descanso. O jogo (jogo.js) só aplica o que está aqui; magia, habilidade e traço
   novos usam estes blocos. Testes: node t_blocos.js.
   ====================================================================== */
var B5 = (function () {
'use strict';
/* o que cada condição faz:
   incap     não age nem reage, perde a concentração        parado   deslocamento 0
   ataca     -1/+1: desvantagem/vantagem nos ataques dele    contra   +1/-1: nos ataques contra ele
   falhaFD   falha sozinho em salvaguardas de Força e Destreza    desDes  desvantagem em Destreza
   testes    desvantagem em testes de atributo               critico  acerto a 1,5 m é crítico
   apaga     inconsciente de fato (não vê, não percebe)      cai      também fica caído */
var COND = {
  cego: { n: 'cego', f: 'cega', mal: 1, ataca: -1, contra: 1, naoVe: 1, t: 'Não vê: desvantagem nos ataques, e ataques contra a criatura têm vantagem. Não mira magias que exigem ver o alvo.' },
  enfeiticado: { n: 'enfeitiçado', f: 'enfeitiçada', mal: 1, t: 'Não pode atacar quem a enfeitiçou nem mirar nele algo que faça mal.' },
  surdo: { n: 'surdo', f: 'surda', mal: 1, t: 'Não ouve e falha em testes que dependem de ouvir.' },
  amedrontado: { n: 'amedrontado', f: 'amedrontada', mal: 1, medo: 1, t: 'Desvantagem em ataques e testes enquanto vê a fonte do medo, e não chega mais perto dela por vontade própria.' },
  agarrado: { n: 'agarrado', f: 'agarrada', mal: 1, parado: 1, t: 'Deslocamento 0. Acaba se quem agarra ficar incapacitado.' },
  incapacitado: { n: 'incapacitado', f: 'incapacitada', mal: 1, incap: 1, t: 'Não pode usar ações nem reações.' },
  invisivel: { n: 'invisível', f: 'invisível', ataca: 1, contra: -1, t: 'Vantagem nos ataques, e ataques contra a criatura têm desvantagem. Pode se esconder em qualquer lugar.' },
  paralisado: { n: 'paralisado', f: 'paralisada', mal: 1, incap: 1, parado: 1, falhaFD: 1, contra: 1, critico: 1, t: 'Não age nem se move; falha em salvaguardas de Força e Destreza. Ataques contra a criatura têm vantagem, e acerto a até 1,5 m é crítico.' },
  petrificado: { n: 'petrificado', f: 'petrificada', mal: 1, incap: 1, parado: 1, falhaFD: 1, contra: 1, apaga: 1, pedra: 1, t: 'Virou pedra: não age, falha em Força e Destreza, resiste a todo dano e é imune a veneno. Ataques contra a criatura têm vantagem.' },
  envenenado: { n: 'envenenado', f: 'envenenada', mal: 1, ataca: -1, testes: 1, t: 'Desvantagem em ataques e testes de atributo.' },
  caido: { n: 'caído', f: 'caída', mal: 1, ataca: -1, chao: 1, t: 'Desvantagem nos ataques. Contra a criatura: vantagem a até 1,5 m, desvantagem de longe. Rasteja (custa o dobro) ou se levanta gastando metade do deslocamento.' },
  impedido: { n: 'impedido', f: 'impedida', mal: 1, parado: 1, ataca: -1, contra: 1, desDes: 1, t: 'Deslocamento 0, desvantagem nos ataques e em salvaguardas de Destreza. Ataques contra a criatura têm vantagem.' },
  atordoado: { n: 'atordoado', f: 'atordoada', mal: 1, incap: 1, parado: 1, falhaFD: 1, contra: 1, t: 'Não age nem se move; falha em salvaguardas de Força e Destreza. Ataques contra a criatura têm vantagem.' },
  inconsciente: { n: 'inconsciente', f: 'inconsciente', mal: 1, incap: 1, parado: 1, falhaFD: 1, contra: 1, critico: 1, apaga: 1, cai: 1, t: 'Desacordada: não age, cai, falha em Força e Destreza. Ataques contra a criatura têm vantagem, e acerto a até 1,5 m é crítico.' },
  exaustao: { n: 'exaustão', f: 'exaustão', mal: 1, t: 'Cada nível soma: 1 desvantagem em testes; 2 metade do deslocamento; 3 desvantagem em ataques e salvaguardas; 4 metade dos PV máximos; 5 deslocamento 0; 6 morte.' }
};
var LISTA = Object.keys(COND);
/* só a Tumba de Levistus põe (fora de LISTA: o mestre não a aplica pelo menu): "your speed is reduced to 0, and you are incapacitated" */
COND.tumba = { n: 'no gelo', f: 'no gelo', incap: 1, parado: 1, t: 'Tumba de Levistus: preso no gelo, incapacitado, deslocamento 0 e vulnerável a fogo até o fim do próximo turno.' };
/* o sono da magia Sono é a condição inconsciente, que acaba com dano */
var ALIAS = { dormindo: 'inconsciente' };
function cond(k) { return COND[ALIAS[k] || k] || null }
function tem(ef, p) { for (var k in ef) { var c = ef[k] && cond(k); if (c && c[p]) return true } return false }
function exaustao(ef) { return ef.exaustao ? ef.exaustao.nv || 1 : 0 }

/* vantagem não soma: um motivo a favor e um contra se anulam, sejam quantos forem */
function junta(pos, neg) { return { v: pos.length && neg.length ? 0 : pos.length ? 1 : neg.length ? -1 : 0, pos: pos, neg: neg } }
/* motivos das condições num ataque. o: { perto (até 1,5 m), caiu (alvo com 0 PV), medo (o atacante vê a fonte do medo) } */
function ataque(efA, efB, o) {
  var pos = [], neg = [], indef = false, k, c;
  for (k in efA) { c = efA[k] && cond(k); if (!c) continue; if (c.ataca < 0) neg.push(c.n); if (c.ataca > 0) pos.push(c.n); if (c.medo && o.medo) neg.push(c.n) }
  if (exaustao(efA) >= 3) neg.push('exaustão');
  for (k in efB) { c = efB[k] && cond(k); if (!c) continue; if (c.incap && c.contra > 0) indef = true; else if (c.contra > 0) pos.push('alvo ' + c.n); if (c.contra < 0) neg.push('alvo ' + c.n) }
  if (indef || o.caiu) pos.push('alvo indefeso');
  if (efB.caido || o.caiu) { if (o.perto) { if (!indef && !o.caiu) pos.push('alvo caído') } else neg.push('alvo caído') }
  return { pos: pos, neg: neg };
}
function salva(ef, atr, caiu) {
  var fd = atr === 'for' || atr === 'des', neg = [];
  if (atr === 'des' && tem(ef, 'desDes')) neg.push('impedido');
  if (exaustao(ef) >= 3) neg.push('exaustão');
  return { falha: fd && (caiu || tem(ef, 'falhaFD')), neg: neg };
}
function testes(ef, medo) { var neg = []; if (tem(ef, 'testes')) neg.push('envenenado'); if (ef.amedrontado && medo) neg.push('amedrontado'); if (exaustao(ef) >= 1) neg.push('exaustão'); return neg }
function desloc(ef, p) { var x = exaustao(ef); if (tem(ef, 'parado') || x >= 5) return 0; return x >= 2 ? Math.floor(p / 2) : p }

/* dano por tipo: imunidade, depois resistência (metade, para baixo), depois vulnerabilidade (dobro).
   Fontes: a ficha (imune, resist, vuln) e os efeitos ativos (ef.x.resist, ef.x.imune, ef.x.vuln; 'tudo' vale para qualquer tipo) */
function dano(qtd, tipo, fi, ef, semResist) {
  function de(p) { if ((fi[p] || []).indexOf(tipo) >= 0) return true; for (var k in ef) { var l = ef[k] && ef[k][p]; if (l && (l === 'tudo' || l.indexOf(tipo) >= 0)) return true } return false }
  var pedra = tem(ef, 'pedra');
  if (de('imune') || (pedra && tipo === 'veneno')) return { q: 0, r: 'imune' };
  var q = qtd, r = [];
  if (!semResist && (de('resist') || pedra)) { q = Math.floor(q / 2); r.push('resiste') }
  if (de('vuln')) { q *= 2; r.push('vulneravel') }
  return { q: q, r: r.join(' ') };
}

/* ------------------------------------------------------------------ áreas
   f: { forma: 'esfera' | 'cilindro' | 'cubo' | 'cone' | 'linha' | 'faixa', tam: pés, larg: pés (linha, faixa), de: 'si' | 'ponto' }
   Faixa: retângulo de tam por larg em volta de p; deitada ao longo do x, ou em pé (f.giro), ao longo do z.
   o: casa de quem usa; p: casa apontada. A casa entra se o meio dela está dentro da figura.
   Esfera e cilindro: raio contado como o alcance (diagonais 5-10-5), com centro em p (ou em o, se de 'si').
   Cone: tão largo quanto a distância até a ponta. Cubo de 'si': encostado em quem usa, na direção de p. */
function dist(ax, az, bx, bz) { var dx = Math.abs(ax - bx), dz = Math.abs(az - bz); return Math.max(dx, dz) + Math.floor(Math.min(dx, dz) / 2) }
function area(f, o, p, W, H) {
  var n = f.tam / 5, out = [], si = f.de === 'si', E = 1e-6, x, z;
  function poe(a, b) { if (a >= 0 && b >= 0 && a < W && b < H) out.push([a, b]) }
  if (f.forma === 'esfera' || f.forma === 'cilindro') { var c = si ? o : p; for (x = 0; x < W; x++) for (z = 0; z < H; z++) if (dist(c.x, c.z, x, z) <= n && !(si && x === o.x && z === o.z)) out.push([x, z]); return out }
  if (f.forma === 'faixa') {
    var nl = (f.larg || 5) / 5, w = f.giro ? nl : n, h = f.giro ? n : nl, fx = p.x - Math.floor((w - 1) / 2), fz = p.z - Math.floor((h - 1) / 2);
    for (x = 0; x < w; x++) for (z = 0; z < h; z++) poe(fx + x, fz + z);
    return out;
  }
  var dx = p.x - o.x, dz = p.z - o.z, L = Math.hypot(dx, dz);
  if (f.forma === 'cubo') {
    var x0, z0, meio = Math.floor((n - 1) / 2);
    if (!si) { x0 = p.x - meio; z0 = p.z - meio }
    else { if (!L) return out; var oit = Math.round(Math.atan2(dz, dx) / (Math.PI / 4)), sx = Math.round(Math.cos(oit * Math.PI / 4)), sz = Math.round(Math.sin(oit * Math.PI / 4));
      x0 = sx > 0 ? o.x + 1 : sx < 0 ? o.x - n : o.x - meio; z0 = sz > 0 ? o.z + 1 : sz < 0 ? o.z - n : o.z - meio }
    for (x = 0; x < n; x++) for (z = 0; z < n; z++) poe(x0 + x, z0 + z);
    return out;
  }
  if (!L) return out; dx /= L; dz /= L;
  var meia = f.forma === 'linha' ? (f.larg || 5) / 10 : 0;
  for (x = 0; x < W; x++) for (z = 0; z < H; z++) {
    var vx = x - o.x, vz = z - o.z, ao = vx * dx + vz * dz, la = Math.abs(vx * dz - vz * dx);
    if (ao <= E || ao > n + E) continue;
    if (f.forma === 'linha' && f.larg === 10) { var pv = vx * dz - vz * dx; if (pv <= E && pv >= -1 - E) out.push([x, z]); continue }   /* 3 m de largura: duas casas (a da linha e a ao lado) */
    if (f.forma === 'linha' && f.larg === 15) { if (la <= 1 + E) out.push([x, z]); continue }   /* 3 casas: a da linha e uma de cada lado (Lufada de Vento, decisão do Gabriel) */
    if (la <= (f.forma === 'cone' ? ao / 2 : meia) + E) out.push([x, z]);
  }
  return out;
}
function nomeArea(f) { var m = function (p) { return String(Math.round(p * 3) / 10).replace('.', ',') + ' m' }; return f.forma === 'cone' ? 'cone de ' + m(f.tam) : f.forma === 'linha' ? 'linha de ' + m(f.tam) : f.forma === 'cubo' ? 'cubo de ' + m(f.tam) : f.forma === 'faixa' ? 'faixa de ' + m(f.tam) + ' por ' + m(f.larg || 5) : (f.forma === 'cilindro' ? 'cilindro, ' : '') + 'raio de ' + m(f.tam) }

/* ------------------------------------------------------------------ descanso
   quando cada recurso volta; o que não está aqui (poções) não volta. u: { fi, hp, hpMax, rec, slots, slotsMax, dv, ef } */
var VOLTA = { metaTal: 'longo', petiscos: 'longo', venenoDoses: 'longo', susto: 'longo', ladrao: 'longo', atolar: 'longo', agouro: 'longo', moscas: 'curto', tumba: 'curto', vaso: 'longo', furiaOrc: 'curto', sumir: 'curto', maosCura: 'longo', revelacao: 'longo', mandibulas: 'curto', coelho: 'longo', corvo: 'longo', passoOculto: 'curto', rastejar: 'curto', passoFeerico: 'curto', furiaPeq: 'curto', aparencias: 'curto', pedraGolias: 'curto', implacavel: 'longo', vampirica: 'longo', vidaPassada: 'longo', mapa: 'longo', canhao: 'longo', folego: 'curto', surto: 'curto', canalizar: 'curto', ki: 'curto', superioridade: 'curto', selvagem: 'curto', inspiracao: 'longo', furia: 'longo', lamento: 'longo', espirito: 'longo', punicao: 'longo', predileto: 'longo', sentido: 'longo', sentidoC: 'longo', olhosSep: 'longo', olhosNoite: 'longo', balsamo: 'longo', barreira: 'longo', cancao: 'longo', elixir: 'longo', elo: 'longo', equilibrio: 'longo', favor: 'curto', ira: 'longo', labareda: 'longo', luzCura: 'longo', maldicaoHex: 'curto', manopla: 'longo', mares: 'longo', presenca: 'curto', prodigio: 'longo', sacerdote: 'longo', sepultura: 'longo', soproRaca: 'curto', sorte: 'longo', talisma: 'longo', tentaculo: 'longo', totem: 'curto', tiro: 'curto', psi: 'longo', psiTele: 'curto', psiRec: 'curto', gigante: 'longo', runa_fogo: 'curto', runa_nuvem: 'curto', runa_gelo: 'curto', runa_pedra: 'curto', feiticaria: 'longo', maos: 'longo' };
/* magias da raça e de talentos (raca_...): descanso longo, menos as do firbolg e o Passo Nebuloso do Teleporte Feérico (fi.racaCurto) */
function volta(fi, k) { if (/^raca_/.test(k)) return (fi.racaCurto || []).indexOf(k.slice(5)) >= 0 ? 'curto' : 'longo'; return k === 'inspiracao' && fi.nivel >= 5 ? 'curto' : VOLTA[k] }
function descansa(u, tipo) {
  var longo = tipo === 'longo', ganhou = [];
  Object.keys(u.fi.recursos || {}).forEach(function (k) { var v = volta(u.fi, k); if (!v || (v === 'longo' && !longo)) return; if (u.rec[k] < u.fi.recursos[k]) ganhou.push(k); u.rec[k] = u.fi.recursos[k] });
  if (longo || u.fi.pacto) Object.keys(u.slotsMax).forEach(function (c) { if (u.slots[c] < u.slotsMax[c] && ganhou.indexOf('espacos') < 0) ganhou.push('espacos'); u.slots[c] = u.slotsMax[c] });
  if (longo) { u.dv = Math.min(u.fi.nivel, u.dv + Math.max(1, Math.floor(u.fi.nivel / 2))) }
  return ganhou;
}
/* tamanhos: miúdo 0, pequeno 1, médio 2, grande 3, enorme 4, imenso 5 (fi.tam: MI, P, M, G, E, I) */
var TAM = { MI: 0, P: 1, M: 2, G: 3, E: 4, I: 5 };
function tamN(fi) { return fi && TAM[fi.tam] != null ? TAM[fi.tam] : 2 }
/* cobertura pela fração do corpo à vista (0 a 1): meia (+2) se o obstáculo tapa metade, três quartos (+5) se tapa
   três quartos, total se nada aparece. Uma criatura no caminho dá meia. Só vale a maior. */
function cobertura(f, criatura) { if (f <= 0) return { b: 99, n: 'total' }; var b = f <= 2 / 9 + 1e-6 ? 5 : f <= 4 / 9 + 1e-6 || criatura ? 2 : 0; return { b: b, n: b === 5 ? 'três quartos' : b === 2 ? 'meia' : '' } }
/* disputa: quem age precisa passar do outro; empate deixa como estava */
function disputa(a, b) { return a > b }
/* salto em distância, em pés: a Força com 3 m de corrida antes, metade parado */
function salto(forca, corrida) { return corrida ? forca : Math.floor(forca / 2) }
return { TAM: TAM, tamN: tamN, cobertura: cobertura, disputa: disputa, salto: salto, COND: COND, LISTA: LISTA, cond: cond, tem: tem, exaustao: exaustao, junta: junta, ataque: ataque, salva: salva, testes: testes, desloc: desloc, dano: dano, area: area, nomeArea: nomeArea, volta: volta, descansa: descansa };
})();
if (typeof module !== 'undefined') module.exports = B5;
