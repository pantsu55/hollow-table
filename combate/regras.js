/* ======================================================================
   Regras de D&D 5e para o mapa tático (sem desenho, sem 3D): dados, fichas
   dos monstros (SRD; as dos heróis vêm de fichas.js), magias, alcance, movimento pela grade.
   Grade: 1 casa = 1,5 m (5 pés); diagonal alternada 5-10-5 (variante do
   Livro do Mestre); 1 nível de altura = 0,75 m (2,5 pés).
   ====================================================================== */
var R5 = (function () {
'use strict';
var API;
var PE_CASA = 5, PE_NIVEL = 2.5;
function m(ft) { return String(Math.round(ft * 0.3 * 10) / 10).replace('.', ',') + ' m' }   /* 5 pés = 1,5 m */
function d(n) { return 1 + Math.floor(Math.random() * n) }
function mod(v) { return Math.floor((v - 10) / 2) }
function sinal(n) { return n >= 0 ? '+' + n : '' + n }

/* "2d6+3", "1d8+4+1d6", "8d6" -> { termos: [{n, f}], mod } */
function expr(s) {
  var t = [], k = 0;
  String(s).replace(/\s/g, '').split(/(?=[+-])/).forEach(function (p) {
    var mm = p.match(/^([+-]?)(\d*)d(\d+)$/);
    if (mm) t.push({ n: (mm[1] === '-' ? -1 : 1) * (+mm[2] || 1), f: +mm[3] });
    else if (p) k += +p;
  });
  return { termos: t, mod: k };
}
function textoExpr(e) {
  var s = e.termos.map(function (t) { return Math.abs(t.n) + 'd' + t.f }).join('+');
  if (e.mod) s += sinal(e.mod);
  return s || String(e.mod);
}
/* rola uma expressão; crit dobra os dados (não o modificador) */
function rolar(s, crit) {
  var e = typeof s === 'string' ? expr(s) : s, faces = [], soma = e.mod;
  e.termos.forEach(function (t) {
    var n = Math.abs(t.n) * (crit ? 2 : 1);
    for (var i = 0; i < n; i++) { if (API && API.maxDados) API.maxUsou = true; var v = API && API.maxDados ? t.f : d(t.f); if (API && API.rerola > 0 && v <= t.f / 2) { API.rerola--; API.rerolou = (API.rerolou || 0) + 1; v = d(t.f); } if (API && API.rola1 && v === 1) v = d(t.f);   /* Chamas de Flégetos: "you can reroll any roll of 1 on the fire damage dice, but you must use the new roll" */ if (API && API.min2 && v < 2) v = 2; faces.push({ f: t.f, v: v }); soma += t.n < 0 ? -v : v }
  });
  return { faces: faces, mod: e.mod, total: Math.max(0, soma), texto: textoExpr(e) };
}
/* d20 com vantagem (1), desvantagem (-1) ou normal (0) */
function d20(vant) {
  var a = d(20), b = vant ? d(20) : null, v = a;
  if (vant > 0) v = Math.max(a, b); else if (vant < 0) v = Math.min(a, b);
  return { dados: b == null ? [a] : [a, b], v: v };
}
/* chance de d20 + bonus >= alvo, com 1 sempre falha e 20 sempre acerta quando ataque */
function chance(bonus, alvo, vant, ataque) {
  var p = 0;
  for (var r = 1; r <= 20; r++) {
    var ok = ataque ? (r === 20 || (r !== 1 && r + bonus >= alvo)) : (r + bonus >= alvo);
    if (ok) p++;
  }
  p /= 20;
  if (vant > 0) return 1 - (1 - p) * (1 - p);
  if (vant < 0) return p * p;
  return p;
}

/* ---------------------------------------------------------------- fichas */
var ATR = ['for', 'des', 'con', 'int', 'sab', 'car'];
var NOME_ATR = { for: 'Força', des: 'Destreza', con: 'Constituição', int: 'Inteligência', sab: 'Sabedoria', car: 'Carisma' };
var FICHAS = {
  /* os heróis entram aqui pelo conversor (fichas.js) */
  goblin: {
    nome: 'Goblin', classe: 'Humanoide pequeno (goblinoide) · ND 1/4', time: 'b', tam: 'P', pv: 7, ca: 15, desloc: 30, humanoide: 1,
    atr: { for: 8, des: 14, con: 10, int: 10, sab: 8, car: 8 }, prof: 2, salv: [],
    per: { atletismo: -1, acrobacia: 2, furtividade: 6, percepcao: -1 },
    armas: [{ id: 'cimitarra', nome: 'Cimitarra', alcance: 5, ataque: 4, dano: '1d6+2', tipo: 'cortante', anim: 'corpo' }],
    bonus: ['agil_desengajar', 'agil_esconder'], escuro: 60, texto: 'Fuga Ágil: desengajar ou esconder como ação bônus. Visão no escuro 18 m.'
  },
  zumbi: {
    nome: 'Zumbi', classe: 'Morto-vivo médio · ND 1/4', time: 'b', pv: 22, ca: 8, desloc: 20, mortoVivo: 1, nd: 0.25,
    atr: { for: 13, des: 6, con: 16, int: 3, sab: 6, car: 5 }, prof: 2, salv: ['sab'],
    per: { atletismo: 1, acrobacia: -2, furtividade: -2, percepcao: -2 },
    armas: [{ id: 'pancada', nome: 'Pancada', alcance: 5, ataque: 3, dano: '1d6+1', tipo: 'contundente', anim: 'corpo' }],
    imune: ['veneno'], imuneCond: ['envenenado'], fortitude: 1, escuro: 60, texto: 'Fortitude dos Mortos-Vivos; imune a veneno. Visão no escuro 18 m.'
  },
  rask: {
    nome: 'Capitão Rask', classe: 'Capitão bandido · ND 2', time: 'b', pv: 65, ca: 15, desloc: 30, humanoide: 1,
    atr: { for: 15, des: 16, con: 14, int: 14, sab: 11, car: 14 }, prof: 2, salv: ['for', 'des', 'sab'],
    per: { atletismo: 4, acrobacia: 3, furtividade: 3, percepcao: 0 },
    armas: [{ id: 'besta', nome: 'Besta Leve', distancia: [80, 320], ataque: 5, dano: '1d8+3', tipo: 'perfurante', anim: 'tiro', tiro: 'flecha', duasMaos: 1 },
            { id: 'cimitarra', nome: 'Cimitarra', alcance: 5, ataque: 5, dano: '1d6+3', tipo: 'cortante', anim: 'tiro' }],
    extra: 2, aparar: 1, texto: 'Ataques Múltiplos (2); Aparar: +2 de CA contra um ataque corpo a corpo (reação).'
  }
};
Object.keys(FICHAS).forEach(function (k) { var f = FICHAS[k]; f.id = k; f.salvBonus = {}; ATR.forEach(function (a) { f.salvBonus[a] = mod(f.atr[a]) + (f.salv.indexOf(a) >= 0 ? f.prof : 0) }); f.ini = mod(f.atr.des); f.pp = 10 + (f.per.percepcao || 0) });

/* --------------------------------------------------------------- magias
   alvo: 'inimigo' | 'aliado' (inclui a si) | 'si' | 'ponto' (área) | 'casa' (teleporte) | 'aliados' (vários)
   tempo: 'acao' | 'bonus'; alcance em pés (0 = toque = 5 pés) */
var MAGIAS = {
  'raio-fogo': { nome: 'Raio de Fogo', en: 'Fire Bolt', circ: 0, tempo: 'acao', alcance: 120, alvo: 'inimigo', ataque: 'dist', dano: '2d10', tipo: 'fogo', tiro: 'fogo', incendeia: 'alvo' },
  'raio-gelo': { nome: 'Raio de Gelo', en: 'Ray of Frost', circ: 0, tempo: 'acao', alcance: 60, alvo: 'inimigo', ataque: 'dist', dano: '2d8', tipo: 'frio', tiro: 'gelo', lento: 10 },
  'toque-chocante': { nome: 'Toque Chocante', en: 'Shocking Grasp', circ: 0, tempo: 'acao', alcance: 5, alvo: 'inimigo', ataque: 'corpo', dano: '2d8', tipo: 'elétrico', semReacao: 1, contraMetal: 1, impacto: 'choque' },   /* contraMetal: vantagem contra quem veste armadura de metal */
  'misseis': { nome: 'Mísseis Mágicos', en: 'Magic Missile', circ: 1, tempo: 'acao', alcance: 120, alvo: 'inimigo', misseis: 3, dano: '1d4+1', tipo: 'energia', tiro: 'magia' },
  'sono': { nome: 'Sono', en: 'Sleep', circ: 1, tempo: 'acao', alcance: 90, alvo: 'ponto', raio: 20, sono: '5d8' },
  'escudo': { nome: 'Escudo Arcano', en: 'Shield', circ: 1, tempo: 'reacao', alcance: 0, alvo: 'si', efeito: 'escudoArcano' },
  'passos-longos': { nome: 'Passos Longos', en: 'Longstrider', circ: 1, tempo: 'acao', alcance: 5, alvo: 'aliados', max: 1, efeito: 'passos' },
  'recuo': { rod: 100, nome: 'Recuo Acelerado', en: 'Expeditious Retreat', circ: 1, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, efeito: 'recuo' },
  'passo-nebuloso': { nome: 'Passo Nebuloso', en: 'Misty Step', circ: 2, tempo: 'bonus', alcance: 30, alvo: 'casa', efeito: 'teleporte' },
  'raio-ardente': { nome: 'Raio Ardente', en: 'Scorching Ray', circ: 2, tempo: 'acao', alcance: 120, alvo: 'inimigo', ataque: 'dist', raios: 3, repete: 1, dano: '2d6', tipo: 'fogo', tiro: 'fogo' },
  'patas-aranha': { rod: 600, nome: 'Patas de Aranha', en: 'Spider Climb', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, efeito: 'aranha' },
  'bola-fogo': { nome: 'Bola de Fogo', en: 'Fireball', circ: 3, tempo: 'acao', alcance: 150, alvo: 'ponto', raio: 20, salv: 'des', dano: '8d6', tipo: 'fogo', metade: 1, incendeia: 'area' },
  'voo': { rod: 100, nome: 'Voo', en: 'Fly', circ: 3, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, efeito: 'voo' },
  'velocidade': { rod: 10, nome: 'Velocidade', en: 'Haste', circ: 3, tempo: 'acao', alcance: 30, alvo: 'aliado', conc: 1, efeito: 'velocidade' },
  'chama-sagrada': { ignoraCob: 1, nome: 'Chama Sagrada', en: 'Sacred Flame', circ: 0, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'des', dano: '2d8', tipo: 'radiante' },
  'luz': { nome: 'Luz', en: 'Light', circ: 0, tempo: 'acao', alcance: 5, alvo: 'aliado', efeito: 'luz' },
  'rajada-mistica': { nome: 'Rajada Mística', en: 'Eldritch Blast', circ: 0, tempo: 'acao', alcance: 120, alvo: 'inimigo', ataque: 'dist', dano: '1d10', tipo: 'energia', tiro: 'magia', impacto: 'arcano_hit', raiosNivel: 1, repete: 1 },
  'badalar': { nome: 'Badalar dos Mortos', en: 'Toll the Dead', circ: 0, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'sab', dano: '2d8', danoFerido: '2d12', tipo: 'necrótico', fxS: ['arcano_hit', '#a890d8'] },
  'zombaria': { nome: 'Zombaria Viciosa', en: 'Vicious Mockery', circ: 0, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'sab', dano: '2d4', tipo: 'psíquico', falha: 'zombado', fxS: ['arcano_hit', '#ff9ad0'] },
  'rajada-veneno': { gas: 1, nome: 'Rajada de Veneno', en: 'Poison Spray', circ: 0, tempo: 'acao', alcance: 10, alvo: 'inimigo', salv: 'con', dano: '2d12', tipo: 'veneno', fxS: ['nevoa', '#9ce07a'] },
  'respingo-acido': { nome: 'Respingo Ácido', en: 'Acid Splash', circ: 0, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'des', dano: '2d6', tipo: 'ácido', alvos: 2, perto: 5, fxS: ['fogo_hit', '#b8f060'] },
  'toque-arrepiante': { nome: 'Toque Arrepiante', en: 'Chill Touch', circ: 0, tempo: 'acao', alcance: 120, alvo: 'inimigo', ataque: 'dist', dano: '2d8', tipo: 'necrótico', tiro: 'magia', impacto: 'arcano_hit', semCura: 1 },
  'enregelar': { nome: 'Enregelar', en: 'Frostbite', circ: 0, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'con', dano: '2d6', tipo: 'frio', falha: 'enregelado', fxS: ['gelo_hit'] },
  'lasca-mental': { nome: 'Lasca Mental', en: 'Mind Sliver', circ: 0, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'int', dano: '2d6', tipo: 'psíquico', falha: 'lasca', fxS: ['arcano_hit', '#ffb0e8'] },
  'selvageria': { nome: 'Selvageria Primitiva', en: 'Primal Savagery', circ: 0, tempo: 'acao', alcance: 5, alvo: 'inimigo', ataque: 'corpo', dano: '2d10', tipo: 'ácido', impacto: 'golpe' },
  'estrondo': { nome: 'Estrondo', en: 'Thunderclap', circ: 0, tempo: 'acao', alcance: 5, alvo: 'aoRedor', salv: 'con', dano: '2d6', tipo: 'trovejante', fxS: ['choque', '#d8e4ff'], fxChao: 'estrondo' },
  'explosao-espadas': { nome: 'Explosão de Espadas', en: 'Sword Burst', circ: 0, tempo: 'acao', alcance: 5, alvo: 'aoRedor', salv: 'des', dano: '2d6', tipo: 'energia', fxS: ['golpe', '#c8d8ff'] },
  'palavra-radiante': { nome: 'Palavra Radiante', en: 'Word of Radiance', circ: 0, tempo: 'acao', alcance: 5, alvo: 'aoRedor', soInimigos: 1, salv: 'con', dano: '2d6', tipo: 'radiante', fxS: ['luz_hit'] },
  'chicote-espinhos': { nome: 'Chicote de Espinhos', en: 'Thorn Whip', circ: 0, tempo: 'acao', alcance: 30, alvo: 'inimigo', ataque: 'corpo', dano: '2d6', tipo: 'perfurante', impacto: 'golpe', puxa: 10 },
  'infestacao': { nome: 'Infestação', en: 'Infestation', circ: 0, tempo: 'acao', alcance: 30, alvo: 'inimigo', salv: 'con', dano: '2d6', tipo: 'veneno', infesta: 1, fxS: ['nevoa', '#c8b870'] },
  'atracao-eletrica': { nome: 'Atração Elétrica', en: 'Lightning Lure', circ: 0, tempo: 'acao', alcance: 15, alvo: 'inimigo', salv: 'for', dano: '2d8', tipo: 'elétrico', atrai: 10, fxS: ['choque'] },
  'lamina-trovejante': { nome: 'Lâmina Trovejante', en: 'Booming Blade', circ: 0, tempo: 'acao', alcance: 5, alvo: 'inimigo', lamina: 'trovejante', danoAcerto: '1d8', danoMove: '2d8' },
  'lamina-fogo': { nome: 'Lâmina de Fogo Esverdeado', en: 'Green-Flame Blade', circ: 0, tempo: 'acao', alcance: 5, alvo: 'inimigo', lamina: 'fogo', danoAcerto: '1d8', danoSalto: '1d8' },
  'golpe-certeiro': { nome: 'Golpe Certeiro', en: 'True Strike', circ: 0, tempo: 'acao', alcance: 30, alvo: 'inimigo', conc: 1, efeito: 'golpeCerteiro', semAtaque: 1 },
  'protecao-laminas': { nome: 'Proteção contra Lâminas', en: 'Blade Ward', circ: 0, tempo: 'acao', alcance: 0, alvo: 'si', efeito: 'protecaoLaminas' },
  'produzir-chama': { nome: 'Produzir Chama', en: 'Produce Flame', circ: 0, tempo: 'acao', alcance: 30, alvo: 'inimigo', ouSi: 1, efeito: 'chamaMao', dano: '2d8', tipo: 'fogo' },
  'pedra-encantada': { nome: 'Pedra Encantada', en: 'Magic Stone', circ: 0, tempo: 'bonus', alcance: 0, alvo: 'si', efeito: 'pedras' },
  'shillelagh': { nome: 'Shillelagh', en: 'Shillelagh', circ: 0, tempo: 'bonus', alcance: 0, alvo: 'si', efeito: 'shillelagh' },
  'orientacao': { rod: 10, nome: 'Orientação', en: 'Guidance', circ: 0, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, efeito: 'orientacao' },
  'resistencia': { rod: 10, nome: 'Resistência', en: 'Resistance', circ: 0, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, efeito: 'resistencia' },
  'criar-fogueira': { veja: 1, nome: 'Criar Fogueira', en: 'Create Bonfire', circ: 0, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'fogueira', conc: 1, rod: 10, salv: 'des', dano: '2d8', tipo: 'fogo' },
  'globos-luz': { nome: 'Globos de Luz', en: 'Dancing Lights', circ: 0, tempo: 'acao', alcance: 120, alvo: 'lugar', lugar: 'globos', conc: 1, rod: 10 },
  'controlar-chamas': { veja: 1, nome: 'Controlar Chamas', en: 'Control Flames', circ: 0, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'chamas' },
  'maos-magicas': { nome: 'Mãos Mágicas', en: 'Mage Hand', circ: 0, tempo: 'acao', alcance: 30, alvo: 'lugar', lugar: 'mao' },
  'moldar-terra': { veja: 1, nome: 'Moldar a Terra', en: 'Mold Earth', circ: 0, tempo: 'acao', alcance: 30, alvo: 'lugar', lugar: 'terra' },
  'moldar-agua': { veja: 1, nome: 'Moldar a Água', en: 'Shape Water', circ: 0, tempo: 'acao', alcance: 30, alvo: 'lugar', lugar: 'agua' },
  'ilusao-menor': { nome: 'Ilusão Menor', en: 'Minor Illusion', circ: 0, tempo: 'acao', alcance: 30, alvo: 'lugar', lugar: 'ilusao' },
  'rajada-vento': { nome: 'Rajada de Vento', en: 'Gust', circ: 0, tempo: 'acao', alcance: 30, alvo: 'inimigo', salv: 'for', maxTam: 'M', empurra: 5, fxS: ['nevoa', '#e6f2ff'] },
  'poupar': { nome: 'Poupar os Moribundos', en: 'Spare the Dying', circ: 0, tempo: 'acao', alcance: 5, alvo: 'aliado', efeito: 'estabilizar', soCaido: 1 },
  'bencao': { rod: 10, nome: 'Bênção', en: 'Bless', circ: 1, tempo: 'acao', alcance: 30, alvo: 'aliados', max: 3, conc: 1, efeito: 'bencao' },
  'curar': { nome: 'Curar Ferimentos', en: 'Cure Wounds', circ: 1, tempo: 'acao', alcance: 5, alvo: 'aliado', cura: '1d8' },
  'palavra': { nome: 'Palavra Curativa', en: 'Healing Word', circ: 1, tempo: 'bonus', alcance: 60, alvo: 'aliado', cura: '1d4' },
  'raio-guia': { nome: 'Raio Guia', en: 'Guiding Bolt', circ: 1, tempo: 'acao', alcance: 120, alvo: 'inimigo', ataque: 'dist', dano: '4d6', tipo: 'radiante', tiro: 'luz', guia: 1 },
  'imobilizar': { rod: 10, nome: 'Imobilizar Pessoa', en: 'Hold Person', circ: 2, tempo: 'acao', alcance: 60, alvo: 'inimigo', alvos: 1, perto: 30, salv: 'sab', conc: 1, soHumanoide: 1, condAlvo: { k: 'paralisado', repete: 1, fx: 'imobilizar' } },
  'palavra-massa': { nome: 'Palavra Curativa em Massa', en: 'Mass Healing Word', circ: 3, tempo: 'bonus', alcance: 60, alvo: 'aliados', max: 6, cura: '1d4' },
  'marca': { rod: 600, nome: 'Marca do Caçador', en: "Hunter's Mark", circ: 1, tempo: 'bonus', alcance: 90, alvo: 'inimigo', conc: 1, efeito: 'marca' },
  /* etapa 7: magias de 1º círculo (com espaço maior, MAIS_CIRCULO em jogo.js diz o que cresce) */
  'maos-flamejantes': { nome: 'Mãos Flamejantes', en: 'Burning Hands', circ: 1, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'cone', tam: 15, de: 'si' }, salv: 'des', metade: 1, dano: '3d6', tipo: 'fogo', fx: 'fogo_hit', acendeArea: 1 },
  'onda-trovejante': { nome: 'Onda Trovejante', en: 'Thunderwave', circ: 1, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'cubo', tam: 15, de: 'si' }, salv: 'con', metade: 1, dano: '2d8', tipo: 'trovejante', fx: 'choque', fxTinta: '#d8e4ff', empurraArea: 10 },
  'bracos-hadar': { nome: 'Braços de Hadar', en: 'Arms of Hadar', circ: 1, tempo: 'acao', alcance: 0, alvo: 'aoRedor', area: { forma: 'esfera', tam: 10, de: 'si' }, salv: 'for', metade: 1, dano: '2d6', tipo: 'necrótico', fx: 'nevoa', fxTinta: '#7a4fb0', semReacaoFalha: 1 },
  'infligir': { nome: 'Infligir Ferimentos', en: 'Inflict Wounds', circ: 1, tempo: 'acao', alcance: 5, alvo: 'inimigo', ataque: 'corpo', dano: '3d10', tipo: 'necrótico', impacto: 'arcano_hit' },
  'raio-nauseante': { nome: 'Raio Nauseante', en: 'Ray of Sickness', circ: 1, tempo: 'acao', alcance: 60, alvo: 'inimigo', ataque: 'dist', dano: '2d8', tipo: 'veneno', tiro: 'magia', impacto: 'arcano_hit', nausea: 'con' },
  'orbe-cromatico': { nome: 'Orbe Cromático', en: 'Chromatic Orb', circ: 1, tempo: 'acao', alcance: 90, alvo: 'inimigo', ataque: 'dist', dano: '3d8', tipo: 'fogo', tipos: ['ácido', 'frio', 'fogo', 'elétrico', 'veneno', 'trovejante'], tiro: 'magia', impacto: 'arcano_hit' },
  'vitalidade-falsa': { nome: 'Vitalidade Falsa', en: 'False Life', circ: 1, tempo: 'acao', alcance: 0, alvo: 'si', pvt: '1d4+4' },
  'agathys': { nome: 'Armadura de Agathys', en: 'Armor of Agathys', circ: 1, tempo: 'acao', alcance: 0, alvo: 'si', pvt: '5', frio: 5, efeito: 'agathys' },
  'armadura-arcana': { nome: 'Armadura Arcana', en: 'Mage Armor', circ: 1, tempo: 'acao', alcance: 5, alvo: 'aliado', efeito: 'armaduraArcana', semArmadura: 1 },
  'escudo-fe': { rod: 100, nome: 'Escudo da Fé', en: 'Shield of Faith', circ: 1, tempo: 'bonus', alcance: 60, alvo: 'aliado', conc: 1, efeito: 'escudoFe' },
  'favor-divino': { rod: 10, nome: 'Favor Divino', en: 'Divine Favor', circ: 1, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, efeito: 'favorDivino' },
  'perdicao': { rod: 10, nome: 'Perdição', en: 'Bane', circ: 1, tempo: 'acao', alcance: 30, alvo: 'inimigo', alvos: 3, salv: 'car', conc: 1, efeito: 'perdicao' },
  /* etapa 7, 2ª parte: condições por salvaguarda (condAlvo), Heroísmo e Faca de Gelo */
  'causar-medo': { rod: 10, nome: 'Causar Medo', en: 'Cause Fear', circ: 1, tempo: 'acao', alcance: 60, alvo: 'inimigo', alvos: 1, salv: 'sab', conc: 1, condAlvo: { k: 'amedrontado', repete: 1, imunes: ['mortoVivo', 'constructo'] } },
  'riso-historico': { rod: 10, nome: 'Riso Histérico de Tasha', en: "Tasha's Hideous Laughter", ck: 'hideous-laughter', circ: 1, tempo: 'acao', alcance: 30, alvo: 'inimigo', salv: 'sab', conc: 1, condAlvo: { k: 'incapacitado', caido: 1, repete: 1, danoRepete: 1, intMin: 5, riso: 1 } },
  'enfeiticar': { nome: 'Enfeitiçar Pessoa', en: 'Charm Person', circ: 1, tempo: 'acao', alcance: 30, alvo: 'inimigo', alvos: 1, soHumanoide: 1, salv: 'sab', condAlvo: { k: 'enfeiticado', vantagemLuta: 1, quebraDano: 1, horas: 1 } },
  'heroismo': { rod: 10, nome: 'Heroísmo', en: 'Heroism', circ: 1, tempo: 'acao', alcance: 5, alvo: 'aliados', max: 1, conc: 1, efeito: 'heroismo' },
  /* etapa 7, 3ª parte: o próximo acerto com arma (proxGolpe: arma corpo|dist|qualquer, dano extra, efeito), Golpe do Zéfiro e Bruxaria */
  'destruicao-lancinante': { rod: 10, nome: 'Destruição Lancinante', en: 'Searing Smite', circ: 1, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, proxGolpe: { arma: 'corpo', dano: '1d6', tipo: 'fogo', efeito: 'queimando', dur: '1d6' } },
  'destruicao-trovejante': { rod: 10, nome: 'Destruição Trovejante', en: 'Thunderous Smite', circ: 1, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, proxGolpe: { arma: 'corpo', dano: '2d6', tipo: 'trovejante', efeito: 'empurra' } },
  'destruicao-colerica': { rod: 10, nome: 'Destruição Colérica', en: 'Wrathful Smite', circ: 1, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, proxGolpe: { arma: 'corpo', dano: '1d6', tipo: 'psíquico', efeito: 'medo' } },
  'golpe-enredante': { rod: 10, nome: 'Golpe Enredante', en: 'Ensnaring Strike', circ: 1, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, proxGolpe: { arma: 'qualquer', efeito: 'vinhas', dur: '1d6' } },
  'saraivada-espinhos': { rod: 10, nome: 'Saraivada de Espinhos', en: 'Hail of Thorns', circ: 1, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, proxGolpe: { arma: 'dist', efeito: 'espinhos', area: '1d10' } },
  'golpe-zefiro': { rod: 10, nome: 'Golpe do Zéfiro', en: 'Zephyr Strike', circ: 1, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, efeito: 'zefiro' },
  'bruxaria': { rod: 600, nome: 'Bruxaria', en: 'Hex', circ: 1, tempo: 'bonus', alcance: 90, alvo: 'inimigo', conc: 1, efeito: 'bruxaria' },
  'absorver-elementos': { nome: 'Absorver Elementos', en: 'Absorb Elements', circ: 1, tempo: 'reacao', alcance: 0, alvo: 'si', efeito: 'absorver', golpe: '1d6' },
  'queda-suave': { nome: 'Queda Suave', en: 'Feather Fall', circ: 1, tempo: 'reacao', alcance: 60, alvo: 'aliado', efeito: 'quedaSuave' },
  'repreensao-infernal': { nome: 'Repreensão Infernal', en: 'Hellish Rebuke', circ: 1, tempo: 'reacao', alcance: 60, alvo: 'inimigo', salv: 'des', metade: 1, dano: '2d10', tipo: 'fogo', efeito: 'repreensao' },
  'sussurros': { nome: 'Sussurros Dissonantes', en: 'Dissonant Whispers', circ: 1, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'sab', metade: 1, dano: '3d6', tipo: 'psíquico', foge: 1 },
  'tremor-terra': { nome: 'Tremor de Terra', en: 'Earth Tremor', circ: 1, tempo: 'acao', alcance: 0, alvo: 'aoRedor', area: { forma: 'esfera', tam: 10, de: 'si' }, salv: 'des', dano: '1d6', tipo: 'contundente', cond: { k: 'caido' }, fxChao: 'estrondo', tremor: 1, ignoraCob: 1 },
  'acido-tasha': { rod: 10, nome: 'Infusão Cáustica de Tasha', en: "Tasha's Caustic Brew", circ: 1, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'linha', tam: 30, larg: 5, de: 'si' }, salv: 'des', conc: 1, acido: '2d4', tipo: 'ácido', fx: 'fogo_hit', fxTinta: '#b8f060' },
  'raio-caos': { nome: 'Raio do Caos', en: 'Chaos Bolt', circ: 1, tempo: 'acao', alcance: 120, alvo: 'inimigo', ataque: 'dist', dano: '2d8', caos: '1d6', tipo: 'fogo', tiro: 'magia', impacto: 'arcano_hit' },
  'raio-bruxa': { rod: 10, nome: 'Raio de Bruxa', en: 'Witch Bolt', circ: 1, tempo: 'acao', alcance: 30, alvo: 'inimigo', ataque: 'dist', dano: '1d12', tipo: 'elétrico', conc: 1, tiro: 'magia', impacto: 'choque', raioBruxa: '1d12' },
  'catapulta': { nome: 'Catapulta', en: 'Catapult', circ: 1, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'objeto', salv: 'des', dano: '3d8', tipo: 'contundente', voo: 90 },
  'enredar': { rod: 10, nome: 'Enredar', en: 'Entangle', circ: 1, tempo: 'acao', alcance: 90, alvo: 'ponto', area: { forma: 'cubo', tam: 20, de: 'ponto' }, salv: 'for', conc: 1, zona: 'vinhas' },
  'area-escorregadia': { nome: 'Área Escorregadia', en: 'Grease', circ: 1, tempo: 'acao', alcance: 60, alvo: 'ponto', area: { forma: 'cubo', tam: 10, de: 'ponto' }, salv: 'des', zona: 'graxa' },
  'fogo-fadas': { rod: 10, nome: 'Fogo das Fadas', en: 'Faerie Fire', circ: 1, tempo: 'acao', alcance: 60, alvo: 'ponto', area: { forma: 'cubo', tam: 20, de: 'ponto' }, salv: 'des', conc: 1, zona: 'fadas', ignoraCob: 1 },
  'nevoa-obscurecente': { rod: 600, nome: 'Névoa Obscurecente', en: 'Fog Cloud', circ: 1, tempo: 'acao', alcance: 120, alvo: 'ponto', raio: 20, conc: 1, zona: 'nevoa' },
  /* etapa 7, 7ª parte: Comando, Santuário, Spray de Cores, Amizade Animal, Salto e Proteção contra o Bem e o Mal */
  'esquentar-metal': { rod: 10, nome: 'Esquentar Metal', en: 'Heat Metal', ck: 'heat-metal', circ: 2, tempo: 'acao', alcance: 60, alvo: 'inimigo', alvos: 1, conc: 1, dano: '2d8', tipo: 'fogo', metal: 1 },
  'sugestao': { rod: 4800, nome: 'Sugestão', en: 'Suggestion', circ: 2, tempo: 'acao', alcance: 30, alvo: 'inimigo', alvos: 1, salv: 'sab', conc: 1, sugestao: 1 },
  /* etapa 9 (magias de 3º círculo), 1ª parte */
  'relampago': { nome: 'Relâmpago', en: 'Lightning Bolt', circ: 3, tempo: 'acao', alcance: 100, alvo: 'direcao', area: { forma: 'linha', tam: 100, larg: 5, de: 'si' }, salv: 'des', metade: 1, dano: '8d6', tipo: 'elétrico', fx: 'choque', fxAlvo: 'raio_ceu', acendeArea: 1 },
  'destruicao-cegante': { rod: 10, nome: 'Destruição Cegante', en: 'Blinding Smite', circ: 3, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, proxGolpe: { arma: 'corpo', dano: '3d8', tipo: 'radiante', efeito: 'cego' } },
  'protecao-energia': { rod: 600, nome: 'Proteção contra Energia', en: 'Protection from Energy', circ: 3, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, efeito: 'protEnergia', apoio: 'protEnergia' },
  'lentidao': { rod: 10, nome: 'Lentidão', en: 'Slow', circ: 3, tempo: 'acao', alcance: 120, alvo: 'inimigo', alvos: 6, cubo: 40, salv: 'sab', conc: 1, condAlvo: { k: 'lentidao', repete: 1 } },
  'medo': { contra: ['amedrontado'], rod: 10, nome: 'Medo', en: 'Fear', circ: 3, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'cone', tam: 30, de: 'si' }, salv: 'sab', conc: 1, medo: 1, fx: 'nevoa', fxTinta: '#9a6ad8' },
  'padrao-hipnotico': { contra: ['enfeiticado'], rod: 10, nome: 'Padrão Hipnótico', en: 'Hypnotic Pattern', circ: 3, tempo: 'acao', alcance: 120, alvo: 'ponto', area: { forma: 'cubo', tam: 30, de: 'ponto' }, salv: 'sab', conc: 1, padrao: 1, fx: 'nevoa', fxTinta: '#ffa0e0' },
  'fome-hadar': { rod: 10, nome: 'Fome de Hadar', en: 'Hunger of Hadar', circ: 3, tempo: 'acao', alcance: 150, alvo: 'ponto', raio: 20, conc: 1, zona: 'hadar' },
  'nevoa-fetida': { rod: 10, nome: 'Névoa Fétida', en: 'Stinking Cloud', circ: 3, tempo: 'acao', alcance: 90, alvo: 'ponto', raio: 20, conc: 1, zona: 'fetida' },
  'flechas-flamejantes': { rod: 600, nome: 'Flechas Flamejantes', en: 'Flame Arrows', circ: 3, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, apoio: 'flechas', muni: 12 },
  'arma-elemental': { rod: 600, nome: 'Arma Elemental', en: 'Elemental Weapon', circ: 3, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, apoio: 'armaMagica', mais: 1, elem: 1 },
  'manto-cruzado': { rod: 10, nome: 'Manto do Cruzado', en: "Crusader's Mantle", circ: 3, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, apoio: 'manto' },
  'mortalha-espiritual': { rod: 10, nome: 'Mortalha Espiritual', en: 'Spirit Shroud', circ: 3, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, apoio: 'mortalha', dado: '1d8' },
  'aura-vitalidade': { rod: 10, nome: 'Aura de Vitalidade', en: 'Aura of Vitality', circ: 3, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, apoio: 'auraVit' },
  'toque-vampirico': { rod: 10, nome: 'Toque Vampírico', en: 'Vampiric Touch', circ: 3, tempo: 'acao', alcance: 5, alvo: 'inimigo', ataque: 'corpo', dano: '3d6', tipo: 'necrótico', conc: 1, vampirico: 1, impacto: 'arcano_hit' },
  'transferencia-vida': { nome: 'Transferência de Vida', en: 'Life Transference', circ: 3, tempo: 'acao', alcance: 30, alvo: 'aliado', dano: '4d8', tipo: 'necrótico em quem conjura', apoio: 'transfere' },
  'dissipar-magia': { nome: 'Dissipar Magia', en: 'Dispel Magic', circ: 3, tempo: 'acao', alcance: 120, alvo: 'aliado', ambos: 1, apoio: 'dissipar' },
  'rogar-maldicao': { rod: 10, nome: 'Rogar Maldição', en: 'Bestow Curse', circ: 3, tempo: 'acao', alcance: 5, alvo: 'inimigo', alvos: 1, salv: 'sab', conc: 1, condAlvo: { k: 'maldicao', maldicao: 1 } },
  'remover-maldicao': { nome: 'Remover Maldição', en: 'Remove Curse', circ: 3, tempo: 'acao', alcance: 5, alvo: 'aliado', apoio: 'removerMaldicao' },
  /* etapa 17b, 2ª parte (30/12/2026) */
  'revivificar': { nome: 'Revivificar', en: 'Revivify', circ: 3, tempo: 'acao', alcance: 5, alvo: 'morto', apoio: 'revive' },
  'piscar': { rod: 10, nome: 'Piscar', en: 'Blink', circ: 3, tempo: 'acao', alcance: 0, alvo: 'si', efeito: 'piscar', apoio: 'piscar' },
  'forma-gasosa': { rod: 600, nome: 'Forma Gasosa', en: 'Gaseous Form', circ: 3, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, quer: 1, efeito: 'gasosa', apoio: 'gasosa' },
  'inimigos-por-todos-os-lados': { rod: 10, nome: 'Inimigos por Todos os Lados', en: 'Enemies Abound', circ: 3, tempo: 'acao', alcance: 120, alvo: 'inimigo', salv: 'int', conc: 1, condAlvo: { k: 'loucura', imuneComo: 'amedrontado', cdDano: 1, fx: 'arcano_hit', tinta: '#c060ff' } },
  'passo-trovejante': { nome: 'Passo Trovejante', en: 'Thunder Step', circ: 3, tempo: 'acao', alcance: 90, alvo: 'casa', efeito: 'teleporte', trovao: 1, salv: 'con', metade: 1, dano: '3d10', tipo: 'trovejante' },
  'conjurar-rajada': { nome: 'Conjurar Rajada', en: 'Conjure Barrage', circ: 3, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'cone', tam: 60, de: 'si' }, salv: 'des', metade: 1, dano: '3d8', tipo: 'perfurante', tipoArma: 1, fx: 'golpe' },
  'luz-dia': { nome: 'Luz do Dia', en: 'Daylight', circ: 3, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'luzDia' },
  'terra-eruptiva': { veja: 1, nome: 'Terra Eruptiva', en: 'Erupting Earth', circ: 3, tempo: 'acao', alcance: 120, alvo: 'ponto', area: { forma: 'cubo', tam: 20, de: 'ponto' }, salv: 'des', metade: 1, dano: '3d12', tipo: 'contundente', fx: 'estrondo', tremor: 1 },
  'espiritos-guardioes': { rod: 100, nome: 'Espíritos Guardiões', en: 'Spirit Guardians', circ: 3, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, apoio: 'guardioes', dado: '3d8' },
  'convocar-relampago': { veja: 1, rod: 100, nome: 'Convocar Relâmpago', en: 'Call Lightning', circ: 3, tempo: 'acao', alcance: 120, alvo: 'lugar', lugar: 'tempestade', conc: 1, dano: '3d10', tipo: 'elétrico' },
  'meteoros-melf': { rod: 100, nome: 'Meteoros Diminutos de Melf', en: "Melf's Minute Meteors", circ: 3, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, apoio: 'meteoros', muni: 6 },
  'imagem-maior': { veja: 1, rod: 100, nome: 'Imagem Maior', en: 'Major Image', circ: 3, tempo: 'acao', alcance: 120, alvo: 'lugar', lugar: 'imagem', conc: 1 },
  'tempestade-granizo': { rod: 10, nome: 'Tempestade de Granizo', en: 'Sleet Storm', circ: 3, tempo: 'acao', alcance: 150, alvo: 'ponto', raio: 40, salv: 'des', conc: 1, zona: 'granizo' },
  'sinal-esperanca': { rod: 10, nome: 'Sinal de Esperança', en: 'Beacon of Hope', circ: 3, tempo: 'acao', alcance: 30, alvo: 'aliados', max: 99, todos: 1, conc: 1, efeito: 'esperanca' },
  'fortaleza-intelecto': { rod: 600, nome: 'Fortaleza do Intelecto', en: 'Intellect Fortress', circ: 3, tempo: 'acao', alcance: 30, alvo: 'aliado', conc: 1, apoio: 'fortaleza' },
  'flecha-relampago': { rod: 10, nome: 'Flecha Relâmpago', en: 'Lightning Arrow', circ: 3, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, apoio: 'flechaRel', dano: '4d8', tipo: 'elétrico' },
  'maremoto': { rod: 0, nome: 'Maremoto', en: 'Tidal Wave', circ: 3, tempo: 'acao', alcance: 120, alvo: 'ponto', area: { forma: 'faixa', tam: 30, larg: 10, alt: 10, de: 'ponto' }, salv: 'des', metade: 1, dano: '4d8', tipo: 'contundente', cond: { k: 'caido' }, apagaFogo: 30, fx: 'estrondo', fxTinta: '#6fb8ff' },
  /* muralhas (etapa 17b): a faixa é a parede, em pé no chão (`alt` em pés); o botão Girar a deita ou a põe de través. `veja`: "a point you can see" (motivoPonto) */
  'muralha-vento': { rod: 10, nome: 'Muralha de Vento', en: 'Wind Wall', circ: 3, tempo: 'acao', alcance: 120, alvo: 'ponto', area: { forma: 'faixa', tam: 50, larg: 5, alt: 15, de: 'ponto' }, salv: 'for', metade: 1, dano: '3d8', tipo: 'contundente', conc: 1, zona: 'muroVento' },
  'muralha-agua': { rod: 100, veja: 1, nome: 'Muralha de Água', en: 'Wall of Water', circ: 3, tempo: 'acao', alcance: 60, alvo: 'ponto', area: { forma: 'faixa', tam: 30, larg: 5, alt: 10, de: 'ponto' }, conc: 1, zona: 'muroAgua' },
  'muralha-areia': { rod: 100, veja: 1, nome: 'Muralha de Areia', en: 'Wall of Sand', circ: 3, tempo: 'acao', alcance: 90, alvo: 'ponto', area: { forma: 'faixa', tam: 30, larg: 10, alt: 10, de: 'ponto' }, conc: 1, zona: 'muroAreia' },
  'fingir-morte': { rod: 600, nome: 'Fingir Morte', en: 'Feign Death', circ: 3, tempo: 'acao', alcance: 5, alvo: 'aliado', apoio: 'fingeMorte' },
  'contramagica': { nome: 'Contramágica', en: 'Counterspell', circ: 3, tempo: 'reacao', alcance: 60, alvo: 'si', efeito: 'contramagica' },
  'comando': { nome: 'Comando', en: 'Command', circ: 1, tempo: 'acao', alcance: 60, alvo: 'inimigo', alvos: 1, perto: 30, salv: 'sab', comando: 1 },
  'santuario': { nome: 'Santuário', en: 'Sanctuary', circ: 1, tempo: 'bonus', alcance: 30, alvo: 'aliado', efeito: 'santuario' },
  'spray-cores': { nome: 'Spray de Cores', en: 'Color Spray', circ: 1, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'cone', tam: 15, de: 'si' }, spray: '6d10' },
  'amizade-animal': { nome: 'Amizade Animal', en: 'Animal Friendship', circ: 1, tempo: 'acao', alcance: 30, alvo: 'inimigo', alvos: 1, soFera: 1, salv: 'sab', condAlvo: { k: 'enfeiticado', intMax: 3, quebraDano: 1, horas: 24, trocaLado: 1 } },
  'salto': { rod: 10, nome: 'Salto', en: 'Jump', circ: 1, tempo: 'acao', alcance: 5, alvo: 'aliado', efeito: 'salto' },
  'protecao-bem-mal': { rod: 100, nome: 'Proteção contra o Bem e o Mal', en: 'Protection from Evil and Good', circ: 1, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, efeito: 'protecaoBM' },
  /* etapa 7, 8ª parte: Duelo Compelido, Bom Fruto e Elo Bestial */
  'duelo-compelido': { rod: 10, nome: 'Duelo Compelido', en: 'Compelled Duel', circ: 1, tempo: 'bonus', alcance: 30, alvo: 'inimigo', salv: 'sab', conc: 1, efeito: 'duelo' },
  'bom-fruto': { nome: 'Bom Fruto', en: 'Goodberry', circ: 1, tempo: 'acao', alcance: 0, alvo: 'si', frutas: 10 },
  'elo-bestial': { rod: 100, nome: 'Elo Bestial', en: 'Beast Bond', circ: 1, tempo: 'acao', alcance: 5, alvo: 'aliado', soFera: 1, intMax: 3, conc: 1, efeito: 'eloBestial' },
  /* etapa 7, 9ª parte: Detectar Magia, Detectar o Bem e o Mal, Criar ou Destruir Água */
  'detectar-magia': { rod: 100, nome: 'Detectar Magia', en: 'Detect Magic', circ: 1, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, efeito: 'detectaMagia' },
  'detectar-bem-mal': { rod: 100, nome: 'Detectar o Bem e o Mal', en: 'Detect Evil and Good', circ: 1, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, efeito: 'detectaBM' },
  'criar-destruir-agua': { nome: 'Criar ou Destruir Água', en: 'Create or Destroy Water', circ: 1, tempo: 'acao', alcance: 30, alvo: 'ponto', area: { forma: 'cubo', tam: 30, de: 'ponto' }, agua: 1 },
  /* etapa 7, 10ª parte: Imagem Silenciosa (decisão do Gabriel, 15/12/2026) */
  'servo-invisivel': { nome: 'Servo Invisível', en: 'Unseen Servant', circ: 1, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'servo' },
  'imagem-silenciosa': { rod: 100, nome: 'Imagem Silenciosa', en: 'Silent Image', circ: 1, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'imagem', conc: 1 },
  /* etapa 7, 12ª parte: Armadilha (1 minuto: só se arma na preparação, antes da luta; decisão do Gabriel, 15/12/2026) */
  'armadilha': { nome: 'Armadilha', en: 'Snare', circ: 1, tempo: 'minuto', alcance: 5, alvo: 'preparo' },
  /* ritual de 1 hora: a forma do familiar é escolhida na preparação (jogo.js, bloco Encontrar Familiar) */
  'encontrar-familiar': { nome: 'Encontrar Familiar', en: 'Find Familiar', circ: 1, tempo: 'hora', alcance: 10, alvo: 'preparo', ritual: true },
  /* etapa 8, 1ª parte: dano à distância e em área, Cegueira/Surdez; Raio Ardente (já existia) e Imobilizar Pessoa (agora com vários alvos) */
  'flecha-acida': { nome: 'Flecha Ácida de Melf', en: "Melf's Acid Arrow", ck: 'acid-arrow', circ: 2, tempo: 'acao', alcance: 90, alvo: 'inimigo', ataque: 'dist', dano: '4d4', tipo: 'ácido', tiro: 'acido', impacto: 'fogo_hit', impTinta: '#b8f060', erraMetade: 1, tardio: '2d4' },
  'despedacar': { nome: 'Despedaçar', en: 'Shatter', circ: 2, tempo: 'acao', alcance: 60, alvo: 'ponto', area: { forma: 'esfera', tam: 10, de: 'ponto' }, salv: 'con', metade: 1, dano: '3d8', tipo: 'trovejante', fx: 'choque', fxTinta: '#d8e4ff', inorganico: 1, quebraObjetos: 1 },
  'chamuscador': { nome: 'Chamuscador de Aganazzar', en: "Aganazzar's Scorcher", circ: 2, tempo: 'acao', alcance: 30, alvo: 'direcao', area: { forma: 'linha', tam: 30, larg: 5, de: 'si' }, salv: 'des', metade: 1, dano: '3d8', tipo: 'fogo', fx: 'fogo_hit' },
  'bolas-neve': { nome: 'Enxame de Bolas de Neve de Snilloc', en: "Snilloc's Snowball Swarm", circ: 2, tempo: 'acao', alcance: 90, alvo: 'ponto', area: { forma: 'esfera', tam: 5, de: 'ponto' }, salv: 'des', metade: 1, dano: '3d6', tipo: 'frio', fx: 'gelo_hit' },
  'cegueira-surdez': { nome: 'Cegueira/Surdez', en: 'Blindness/Deafness', ck: 'blindness-deafness', circ: 2, tempo: 'acao', alcance: 30, alvo: 'inimigo', alvos: 1, salv: 'con', condAlvo: { k: 'cego', opcoes: ['cego', 'surdo'], repete: 1, rod: 10, fx: 'nevoa', tinta: '#5a4a78' } },
  /* etapa 8, 2ª parte: apoio (jogo.js: APOIO, ca, bonusAtaque, ve, fimInvis) */
  'auxilio': { nome: 'Auxílio', en: 'Aid', circ: 2, tempo: 'acao', alcance: 30, alvo: 'aliados', max: 3, apoio: 'auxilio', pv: 5, rod: 4800 },
  'restauracao-menor': { nome: 'Restauração Menor', en: 'Lesser Restoration', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliado', apoio: 'restaura', restaura: ['cego', 'surdo', 'paralisado', 'envenenado', 'doente'] },
  'pele-arvore': { nome: 'Pele de Árvore', en: 'Barkskin', ck: 'barkskin', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliado', conc: 1, rod: 600, efeito: 'peleArvore' },
  'arma-magica': { nome: 'Arma Mágica', en: 'Magic Weapon', circ: 2, tempo: 'bonus', alcance: 5, alvo: 'aliado', conc: 1, rod: 600, apoio: 'armaMagica', mais: 1 },
  'invisibilidade': { nome: 'Invisibilidade', en: 'Invisibility', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliados', max: 1, conc: 1, rod: 600, efeito: 'invisivel', apoio: 'invisivel' },
  'ver-invisibilidade': { nome: 'Ver o Invisível', en: 'See Invisibility', circ: 2, tempo: 'acao', alcance: 0, alvo: 'si', rod: 600, efeito: 'verInv' },
  /* etapa 8, 3ª parte */
  'nublar': { rod: 10, nome: 'Nublar', en: 'Blur', circ: 2, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, efeito: 'nublar' },
  'visao-escuro': { nome: 'Visão no Escuro', en: 'Darkvision', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliado', rod: 4800, efeito: 'visaoEscuro' },
  'golpe-marcador': { rod: 10, nome: 'Destruição Marcante', en: 'Branding Smite', circ: 2, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, proxGolpe: { arma: 'qualquer', dano: '2d6', tipo: 'radiante', efeito: 'marca' } },
  'cravo-mental': { nome: 'Agulha Mental', en: 'Mind Spike', circ: 2, tempo: 'acao', alcance: 60, alvo: 'inimigo', salv: 'sab', metade: 1, conc: 1, rod: 600, rastreia: 1, dano: '3d8', tipo: 'psíquico', fxP: 'arcano_hit', fxTinta: '#ffb0e8' },
  'raio-enfraquecimento': { rod: 10, nome: 'Raio do Enfraquecimento', en: 'Ray of Enfeeblement', circ: 2, tempo: 'acao', alcance: 60, alvo: 'inimigo', ataque: 'dist', conc: 1, semDano: 1, tiro: 'magia', impacto: 'arcano_hit', enfraquece: 'con' },
  'teia': { rod: 600, nome: 'Teia', en: 'Web', circ: 2, tempo: 'acao', alcance: 60, alvo: 'ponto', area: { forma: 'cubo', tam: 20, de: 'ponto' }, salv: 'des', conc: 1, zona: 'teia' },
  /* etapa 8, 4ª parte */
  'aumentar-reduzir': { rod: 10, nome: 'Aumentar/Reduzir', en: 'Enlarge/Reduce', ck: 'enlarge-reduce', circ: 2, tempo: 'acao', alcance: 30, alvo: 'aliado', ambos: 1, conc: 1, efeito: 'aumentado', apoio: 'aumenta' },
  'protecao-veneno': { nome: 'Proteção contra Veneno', en: 'Protection from Poison', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliado', rod: 600, efeito: 'protVeneno', apoio: 'protVeneno' },
  'nuvem-adagas': { rod: 10, nome: 'Nuvem de Adagas', en: 'Cloud of Daggers', circ: 2, tempo: 'acao', alcance: 60, alvo: 'ponto', area: { forma: 'cubo', tam: 5, de: 'ponto' }, dano: '4d4', tipo: 'cortante', conc: 1, zona: 'adagas' },
  'raio-lua': { rod: 10, nome: 'Raio Lunar', en: 'Moonbeam', circ: 2, tempo: 'acao', alcance: 120, alvo: 'ponto', area: { forma: 'cilindro', tam: 5, de: 'ponto' }, salv: 'con', metade: 1, dano: '2d10', tipo: 'radiante', conc: 1, zona: 'lua' },
  'chicote-mental': { nome: 'Chicote Mental de Tasha', en: "Tasha's Mind Whip", circ: 2, tempo: 'acao', alcance: 90, alvo: 'inimigo', alvos: 1, perto: 30, salv: 'int', metade: 1, dano: '3d6', tipo: 'psíquico', falha: 'chicote', fxS: ['arcano_hit', '#ffb0e8'] },
  'arma-espiritual': { rod: 10, nome: 'Arma Espiritual', en: 'Spiritual Weapon', circ: 2, tempo: 'bonus', alcance: 60, alvo: 'lugar', lugar: 'armaesp', dano: '1d8', tipo: 'energia' },
  'lamina-flamejante': { rod: 100, nome: 'Lâmina Flamejante', en: 'Flame Blade', circ: 2, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, apoio: 'lamina', efeito: 'laminaFogo', dano: '3d6', tipo: 'fogo' },
  'esfera-flamejante': { rod: 10, nome: 'Esfera Flamejante', en: 'Flaming Sphere', circ: 2, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'esfera', conc: 1, salv: 'des', dano: '2d6', tipo: 'fogo' },
  'imagem-espelhada': { rod: 10, nome: 'Imagem Espelhada', en: 'Mirror Image', circ: 2, tempo: 'acao', alcance: 0, alvo: 'si', apoio: 'espelho', efeito: 'espelho' },
  'escuridao': { rod: 100, nome: 'Escuridão', en: 'Darkness', circ: 2, tempo: 'acao', alcance: 60, alvo: 'ponto', raio: 15, conc: 1, zona: 'treva' },
  'crescer-espinhos': { rod: 100, nome: 'Crescer Espinhos', en: 'Spike Growth', circ: 2, tempo: 'acao', alcance: 150, alvo: 'ponto', raio: 20, dano: '2d4', tipo: 'perfurante', conc: 1, zona: 'espinhos' },
  'silencio': { rod: 100, nome: 'Silêncio', en: 'Silence', circ: 2, tempo: 'acao', alcance: 120, alvo: 'ponto', raio: 20, conc: 1, zona: 'silencio' },
  'vinculo-protecao': { rod: 600, nome: 'Vínculo de Proteção', en: 'Warding Bond', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliado', efeito: 'vinculo', apoio: 'vinculo' },
  'sopro-dragao': { rod: 10, nome: 'Sopro do Dragão', en: "Dragon's Breath", circ: 2, tempo: 'bonus', alcance: 5, alvo: 'aliado', conc: 1, efeito: 'sopro', apoio: 'sopro', dano: '3d6' },
  'invocar-duplicata': { interna: 1, nome: 'Invocar Duplicata', en: 'Invoke Duplicity', circ: 0, tempo: 'especial', alcance: 30, alvo: 'si', rod: 10 },
  'inimigo-predileto': { interna: 1, nome: 'Inimigo Predileto', en: 'Favored Foe', circ: 0, tempo: 'especial', alcance: 0, alvo: 'si', rod: 10 },
  'sopro-raca-cone': { interna: 1, nome: 'Sopro (cone)', en: 'Breath Weapon', circ: 0, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'cone', tam: 15, de: 'si' }, salv: 'des', metade: 1, sopraRaca: 1 },
  'presenca-feerica': { interna: 1, nome: 'Presença Feérica', en: 'Fey Presence', circ: 0, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'cubo', tam: 10, de: 'si' }, salv: 'sab', poder: 'presenca' },
  'sopro-raca-linha': { interna: 1, nome: 'Sopro (linha)', en: 'Breath Weapon', circ: 0, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'linha', tam: 30, larg: 5, de: 'si' }, salv: 'des', metade: 1, sopraRaca: 1 },
  'sopro-exala': { interna: 1, nome: 'Sopro do Dragão (exalar)', en: 'Dragon Breath (exhale)', circ: 0, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'cone', tam: 15, de: 'si' }, salv: 'des', metade: 1, sopro: 1 },
  /* etapa 8, 7ª parte */
  'passos-sem-pegadas': { rod: 600, nome: 'Passos sem Pegadas', en: 'Pass without Trace', circ: 2, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, efeito: 'passosSP', apoio: 'passosSP' },
  'aprimorar-habilidade': { rod: 600, nome: 'Aprimorar Habilidade', en: 'Enhance Ability', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliados', max: 1, conc: 1, efeito: 'aprimorado', apoio: 'aprimora' },
  'levitacao': { rod: 100, nome: 'Levitação', en: 'Levitate', circ: 2, tempo: 'acao', alcance: 60, alvo: 'aliado', ambos: 1, maxTam: 'M', salv: 'con', conc: 1, efeito: 'levita', apoio: 'levita' },
  'espirito-curativo': { veja: 1, rod: 10, nome: 'Espírito Curativo', en: 'Healing Spirit', circ: 2, tempo: 'bonus', alcance: 60, alvo: 'lugar', lugar: 'espirito', conc: 1, dadoCura: '1d6' },
  'redemoinho-poeira': { veja: 1, rod: 10, nome: 'Redemoinho de Poeira', en: 'Dust Devil', circ: 2, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'redemoinho', conc: 1, salv: 'for', dano: '1d8', tipo: 'contundente' },
  'garra-terrena': { veja: 1, rod: 10, nome: 'Garra Terrena de Maximilian', en: "Maximilian's Earthen Grasp", circ: 2, tempo: 'acao', alcance: 30, alvo: 'lugar', lugar: 'garra', conc: 1, salv: 'for', dano: '2d6', tipo: 'contundente' },
  'lamina-sombria': { rod: 10, nome: 'Lâmina Sombria', en: 'Shadow Blade', circ: 2, tempo: 'bonus', alcance: 0, alvo: 'si', conc: 1, apoio: 'sombria', efeito: 'laminaSombria', dano: '2d8', tipo: 'psíquico' },
  'coroa-loucura': { rod: 10, nome: 'Coroa da Loucura', en: 'Crown of Madness', circ: 2, tempo: 'acao', alcance: 120, alvo: 'inimigo', alvos: 1, soHumanoide: 1, salv: 'sab', conc: 1, condAlvo: { k: 'enfeiticado', repete: 1, coroa: 1 } },
  'acalmar-emocoes': { rod: 10, nome: 'Acalmar Emoções', en: 'Calm Emotions', circ: 2, tempo: 'acao', alcance: 60, alvo: 'ponto', raio: 20, salv: 'car', conc: 1, zona: 'calmo' },
  'pirotecnia': { veja: 1, nome: 'Pirotecnia', en: 'Pyrotechnics', circ: 2, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'piro', salv: 'con' },
  'alterar-se': { rod: 600, nome: 'Alterar-se', en: 'Alter Self', circ: 2, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, apoio: 'alterar', efeito: 'alterar' },
  'chama-continua': { nome: 'Chama Contínua', en: 'Continual Flame', circ: 2, tempo: 'acao', alcance: 5, alvo: 'aliado', ambos: 1, apoio: 'chamaContinua' },
  'forca-fantasma': { rod: 10, nome: 'Força Fantasmagórica', en: 'Phantasmal Force', circ: 2, tempo: 'acao', alcance: 60, alvo: 'inimigo', alvos: 1, salv: 'int', conc: 1, condAlvo: { k: 'fantasma', fantasma: 1, imunes: ['mortoVivo', 'constructo'] } },
  'invocar-fada': { veja: 1, rod: 600, nome: 'Invocar Fada', en: 'Summon Fey', circ: 3, tempo: 'acao', alcance: 90, alvo: 'lugar', lugar: 'fada', conc: 1 },
  'invocar-morto-vivo': { veja: 1, rod: 600, nome: 'Invocar Morto-Vivo', en: 'Summon Undead', circ: 3, tempo: 'acao', alcance: 90, alvo: 'lugar', lugar: 'mortoVivo', conc: 1 },
  'invocar-cria-sombras': { veja: 1, rod: 600, nome: 'Invocar Cria das Sombras', en: 'Summon Shadowspawn', circ: 3, tempo: 'acao', alcance: 90, alvo: 'lugar', lugar: 'sombra', conc: 1 },
  'invocar-demonios': { veja: 1, rod: 600, nome: 'Invocar Demônios Menores', en: 'Summon Lesser Demons', circ: 3, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'demonios', conc: 1 },
  'circulo-magico': { nome: 'Círculo Mágico', en: 'Magic Circle', circ: 3, tempo: 'minuto', alcance: 10, alvo: 'preparo' },
  'glifo-protecao': { nome: 'Glifo de Proteção', en: 'Glyph of Warding', circ: 3, tempo: 'minuto', alcance: 5, alvo: 'preparo' },
  'fundir-rochas': { rod: 4800, nome: 'Fundir-se às Rochas', en: 'Meld into Stone', circ: 3, tempo: 'acao', alcance: 5, alvo: 'si', efeito: 'fundido', apoio: 'fundido' },
  'ampliar-plantas': { nome: 'Ampliar Plantas', en: 'Plant Growth', circ: 3, tempo: 'acao', alcance: 150, alvo: 'ponto', raio: 100, zona: 'mato' },
  'animar-mortos': { nome: 'Animar Mortos', en: 'Animate Dead', circ: 3, tempo: 'minuto', alcance: 10, alvo: 'preparo' },
  'conjurar-animais': { veja: 1, rod: 600, nome: 'Conjurar Animais', en: 'Conjure Animals', circ: 3, tempo: 'acao', alcance: 60, alvo: 'lugar', lugar: 'animais', conc: 1 },
  'invocar-fera': { veja: 1, rod: 600, nome: 'Invocar Fera', en: 'Summon Beast', circ: 2, tempo: 'acao', alcance: 90, alvo: 'lugar', lugar: 'fera', conc: 1 },
  'vento-protetor': { rod: 100, nome: 'Vento Protetor', en: 'Warding Wind', circ: 2, tempo: 'acao', alcance: 0, alvo: 'si', conc: 1, apoio: 'ventoProt', efeito: 'ventoProt' },
  'lufada-vento': { rod: 10, nome: 'Lufada de Vento', en: 'Gust of Wind', circ: 2, tempo: 'acao', alcance: 0, alvo: 'direcao', area: { forma: 'linha', tam: 60, larg: 15, de: 'si' }, salv: 'for', conc: 1, zona: 'vento' },
  'prender-terra': { rod: 10, nome: 'Prender à Terra', en: 'Earthbind', circ: 2, tempo: 'acao', alcance: 300, alvo: 'inimigo', salv: 'for', conc: 1, apoio: 'terra', efeito: 'terrenado' },
  'faca-gelo': { nome: 'Faca de Gelo', en: 'Ice Knife', circ: 1, tempo: 'acao', alcance: 60, alvo: 'inimigo', ataque: 'dist', dano: '1d10', tipo: 'perfurante', tiro: 'gelo', impacto: 'gelo_hit', explode: { dano: '2d6', tipo: 'frio', salv: 'des' } }
};
Object.keys(MAGIAS).forEach(function (k) { MAGIAS[k].id = k });

/* ------------------------------------------------------------- distância
   diagonais alternadas: a 1ª custa 1 casa, a 2ª custa 2, e assim por diante */
function dist(ax, az, bx, bz) { var dx = Math.abs(ax - bx), dz = Math.abs(az - bz); return Math.max(dx, dz) + Math.floor(Math.min(dx, dz) / 2) }
function distPes(a, b) { return dist(a.x, a.z, b.x, b.z) * PE_CASA }
/* alcance em 3D: a diferença de altura conta como distância também */
function distPes3(a, b, ha, hb) { var h = Math.abs(ha - hb) * PE_NIVEL, p = distPes(a, b); return Math.max(p, h) + Math.floor(Math.min(p, h) / 10) * 5 }
/* a névoa da Forma Gasosa pode ocupar a casa de outra criatura: na mesma casa, as duas estão lado a lado */
function comNevoa(a, b) { return a !== b && !!((a.ef && a.ef.gasosa) || (b.ef && b.ef.gasosa)) }
function adjacente(a, b, ha, hb) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) <= 1 && Math.abs(ha - hb) * PE_NIVEL <= 5 + 1e-6 && (!(a.x === b.x && a.z === b.z) || comNevoa(a, b)) }

/* ----------------------------------------------------------- escalada etc.
   subir 1 nível (0,75 m): passo normal; 2 ou mais: escalar (teste de Atletismo,
   custa 1 casa a mais a cada 1,5 m, menos com Patas de Aranha ou para a ladra);
   descer até 3 níveis: normal; 4 ou mais (3 m): queda, 1d6 a cada 3 m. */
function cdEscalada(niv) { return Math.min(20, 10 + 2 * Math.max(0, Math.ceil(niv - 1e-6) - 2)) }

/* caminhos a partir de (x, z): Dijkstra por (casa, paridade da diagonal), preferindo
   menos testes e depois menor custo. info(x, z) -> {h, andar, agua, dificil, obstaculo};
   ocup(x, z) -> unidade ou null; u: {x, z, time, mov, voa, aranha, ladra, nada}.
   Devolve { 'x,z': {custo, testes, queda, ant, passo} } */
function caminhos(u, info, ocup, W, H) {
  var best = {}, out = {}, outS = {}, fila = [];
  /* um rótulo por número de testes e de casas em chamas: não perde casas */
  function chave(x, z, p, t, f, r) { return x + ',' + z + ',' + p + ',' + Math.min(t, 4) + ',' + Math.min(f || 0, 3) + ',' + (r || 0) }
  /* Passagem Incorpórea (u.atravessa): "can move through other creatures and objects as if they were difficult terrain": árvore, barril e poço não o barram; a parede que segura até ele (`parede`, a Muralha de Vento), sim. Criatura: quem chama a devolve como aliada */
  function fecha(t) { return t.obstaculo && !(u.atravessa && !t.parede) }
  /* prefere menos testes, depois menos fogo (dá a volta se couber no deslocamento), depois o mais curto */
  /* no empate, menos diagonais: o caminho reto (inclusive por dentro de um aliado) ganha do desvio */
  function melhor(a, b) { return a.testes !== b.testes ? a.testes < b.testes : a.fogo !== b.fogo ? a.fogo < b.fogo : a.custo !== b.custo ? a.custo < b.custo : a.diag < b.diag }
  var ini = { x: u.x, z: u.z, p: 0, custo: 0, testes: 0, fogo: 0, queda: 0, diag: 0, run: 0, ant: null, passo: null };
  best[chave(u.x, u.z, 0, 0, 0)] = ini; fila.push(ini);
  while (fila.length) {
    var mi = 0; for (var i = 1; i < fila.length; i++) if (melhor(fila[i], fila[mi])) mi = i;
    var c = fila.splice(mi, 1)[0];
    if (best[chave(c.x, c.z, c.p, c.testes, c.fogo, c.run)] !== c) continue;
    var k2 = c.x + ',' + c.z; if (!out[k2] || melhor(c, out[k2])) out[k2] = c;
    if (c.passo && c.passo.salto && (!outS[k2] || melhor(c, outS[k2]))) outS[k2] = c;   /* só os pousos de salto (Saltar) */
    var ta = info(c.x, c.z);
    for (var dx = -1; dx <= 1; dx++) for (var dz = -1; dz <= 1; dz++) {
      if (!dx && !dz) continue;
      var nx = c.x + dx, nz = c.z + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
      var tb = info(nx, nz); if (fecha(tb) || (!tb.obstaculo && !tb.andar && !tb.agua && !u.voa)) continue;
      var diag = dx && dz;
      /* debaixo da terra (escavar): só por terra e grama, sem subir, cair, queimar nem esbarrar em ninguém */
      if (u.cava) { if (!tb.terra || tb.agua) continue; var cb = diag ? (c.p ? 2 : 1) : 1, cc = c.custo + cb; if (cc > u.mov || (u.lim && cc > u.lim.terra)) continue;
        var nc = { x: nx, z: nz, p: diag ? 1 - c.p : c.p, custo: cc, testes: 0, fogo: 0, queda: 0, diag: c.diag + (diag ? 1 : 0), run: 0, ant: c, passo: { teste: null, queda: 0, fogo: 0, custo: cb, aliado: false, cava: 1 } };
        var kc = chave(nx, nz, nc.p, 0, 0, 0), bc = best[kc]; if (!bc || cc < bc.custo) { best[kc] = nc; fila.push(nc) } continue }
      if (diag) {   /* não corta canto: as duas casas do lado precisam deixar passar */
        var s1 = info(c.x + dx, c.z), s2 = info(c.x, c.z + dz), top = Math.max(ta.h, tb.h) + 1;
        if (fecha(s1) || fecha(s2) || s1.h > top || s2.h > top) continue;
      }
      /* amedrontado: nenhum passo que chegue mais perto da fonte do medo */
      if (u.medo && dist(nx, nz, u.medo.x, u.medo.z) < dist(c.x, c.z, u.medo.x, u.medo.z)) continue;
      /* criatura na casa: inimigo bloqueia; aliado deixa passar (não parar), e a casa dele
         conta como terreno difícil (Livro do Jogador 2014; não soma com outro terreno difícil) */
      var o = ocup(nx, nz), ot = o ? (o.time || o.team) : null; if (o && ot !== u.time) continue;
      var aliado = !!o;
      var un = diag ? (c.p ? 2 : 1) : 1, base = un, np = diag ? 1 - c.p : c.p, teste = null, queda = 0, extra = 0;
      if (!u.voa && u.mato && u.mato(nx, nz)) base += 3 * un;   /* Ampliar Plantas: "must spend 4 feet of movement for every 1 foot it moves" */
      var dif = aliado || tb.obstaculo || !!(u.dificil && u.dificil(nx, nz));   /* u.dificil: terreno difícil que vale até para quem voa (Vento Protetor) */
      if (u.voa) { if (dif) base *= 2 }
      else {
        if (tb.agua && !u.nada) base *= 2;
        else if (!u.semDificil && ((tb.dificil && !(u.pedra && tb.soTerra)) || dif)) base *= 2;   /* semDificil: Móvel, depois da Disparada */
        if (u.rasteja) base += un;   /* caído: cada casa custa mais uma */
        var dh = tb.h - ta.h;
        if (dh > 1 + 1e-6) {
          if (!u.aranha && !u.ladra) extra = Math.ceil(dh * PE_NIVEL / PE_CASA - 1e-6);
          if (!u.aranha) teste = { per: 'atletismo', cd: cdEscalada(dh), niv: dh };
        } else if (dh < -3 - 1e-6) queda = Math.floor(-dh * PE_NIVEL / 10 + 1e-6);
      }
      if (u.vento && u.vento(c.x, c.z, nx, nz)) base += un;   /* Lufada de Vento: 2 pés para cada pé na direção de quem sopra; não é terreno difícil, então soma com ele (como rastejar) */
      if (u.triplo && u.triplo(nx, nz)) base += 2 * un;   /* Muralha de Areia: "must spend 3 feet of movement for every 1 foot it moves there"; também não é terreno difícil, então soma com ele e com rastejar (1 pé a mais cada) */
      var custo = c.custo + base + extra; if (custo > u.mov) continue;
      if (u.meio && u.meio.em(c.x, c.z) && custo > u.meio.lim) continue;   /* deslocamento pela metade só dentro de uma área (Espíritos Guardiões): quem dá o passo de dentro dela só vai até a metade */
      /* dois deslocamentos (a pé e nadando): na água vale o limite do nado, fora dela o da caminhada */
      if (u.lim && !u.voa && custo > (tb.agua ? u.lim.agua : u.lim.terra)) continue;
      var fogo = tb.fogo && !u.voa ? 1 : 0;   /* casa em chamas: dá para passar, mas queima (1d10) */
      /* corrida para o salto: casas andadas a pé logo antes (nadar, escalar e rastejar zeram) */
      var run = tb.agua || ta.agua || teste || u.rasteja || u.voa ? 0 : Math.min(2, c.run + (diag && c.p ? 2 : 1));
      var n = { x: nx, z: nz, p: np, custo: custo, testes: c.testes + (teste ? 1 : 0), fogo: c.fogo + fogo, queda: c.queda + queda, diag: c.diag + (diag ? 1 : 0), run: run, ant: c, passo: { teste: teste, queda: queda, fogo: fogo, custo: base + extra, aliado: aliado, d5: diag ? (c.p ? 2 : 1) : 1 } };
      var kk = chave(nx, nz, np, n.testes, n.fogo, n.run), b = best[kk];
      if (!b || n.custo < b.custo || (n.custo === b.custo && n.diag < b.diag)) { best[kk] = n; fila.push(n) }
    }
    /* salto em distância (Livro do Jogador): por cima de água ou de um vão mais baixo, até a Força em pés
       com 3 m de corrida logo antes, metade parado; cada pé do salto custa um pé de deslocamento.
       Cai em terreno difícil: Acrobacia CD 10 ou fica caído. u.salto = valor de Força. */
    if (u.salto && !u.voa && !u.rasteja && !u.semSalto && !u.cava && !ta.agua) {
      var alc = c.run >= (u.impulso || 2) ? u.salto : (u.saltoParado != null ? u.saltoParado : Math.floor(u.salto / 2));   /* Salto Parado do sapo: o mesmo com ou sem corrida */
      for (var sx = -1; sx <= 1; sx++) for (var sz = -1; sz <= 1; sz++) {
        if (!sx && !sz) continue;
        var dg = sx && sz;
        for (var k = 1; ; k++) {
          var vao = (dg ? k + Math.floor(k / 2) : k) * PE_CASA;   /* largura pulada, em pés */
          if (vao > alc) break;
          var gx = c.x + sx * k, gz = c.z + sz * k, lx = gx + sx, lz = gz + sz;
          if (lx < 0 || lz < 0 || lx >= W || lz >= H) break;
          var tg = info(gx, gz), og = ocup(gx, gz);
          if ((tg.obstaculo && !tg.agua) || !(tg.agua || tg.h <= ta.h - 1 + 1e-6)) break;   /* só por cima de um vão */
          if (og && (og.time || og.team) !== u.time) break;                                 /* não pula inimigo */
          if (dg) { var q1 = info(gx - sx, gz), q2 = info(gx, gz - sz), q3 = info(lx - sx, lz), q4 = info(lx, lz - sz), tp = ta.h + 1;
            if ([q1, q2, q3, q4].some(function (q) { return (q.obstaculo && !q.agua) || q.h > tp })) break }
          var tl = info(lx, lz);
          if (tl.obstaculo || tl.agua || !tl.andar || ocup(lx, lz)) continue;
          if (tl.h > ta.h + 1 + 1e-6 || tl.h < ta.h - 3 - 1e-6) continue;                   /* sem subir parede nem cair */
          var cs = 0, pp = c.p; for (var q = 0; q <= k; q++) { cs += (dg ? (pp ? 2 : 1) : 1) * (u.triplo && u.triplo(c.x + sx * (q + 1), c.z + sz * (q + 1)) ? 3 : 1); if (dg) pp = 1 - pp }   /* o salto por dentro da Muralha de Areia também custa o triplo */
          var custoS = c.custo + cs; if (custoS > u.mov || (u.meio && u.meio.em(c.x, c.z) && custoS > u.meio.lim)) break;
          if (u.lim && custoS > u.lim.terra) break;
          var tst = tl.dificil && !(u.pedra && tl.soTerra) ? { per: 'acrobacia', cd: 10, pouso: 1 } : null, fg = tl.fogo ? 1 : 0;
          var ns = { x: lx, z: lz, p: pp, custo: custoS, testes: c.testes + (tst ? 1 : 0), fogo: c.fogo + fg, queda: c.queda, diag: c.diag + (dg ? k + 1 : 0), run: 0, ant: c,
            passo: { teste: tst, queda: 0, fogo: fg, custo: cs, salto: { pes: vao, corrida: c.run >= (u.impulso || 2), casas: k + 1 } } };
          var ks = chave(lx, lz, pp, ns.testes, ns.fogo, 0), bs = best[ks];
          if (!bs || ns.custo < bs.custo || (ns.custo === bs.custo && ns.diag < bs.diag)) { best[ks] = ns; fila.push(ns) }
        }
      }
    }
  }
  if (u.soSalto) out = outS;
  delete out[u.x + ',' + u.z];
  if (u.atravessa) for (var kd in out) { var pd = kd.split(','); if (info(+pd[0], +pd[1]).obstaculo) delete out[kd] }   /* ninguém escolhe parar dentro de um objeto (parado lá à força, sai em saiDoEspaco) */
  if (!u.ocupa) for (var k in out) { var p = k.split(','), oc = ocup(+p[0], +p[1]); if (oc && oc !== u) delete out[k] }   /* não termina em casa ocupada; a névoa (Forma Gasosa) pode: "The target can enter and occupy the space of another creature" */
  return out;
}
/* etiquetas de material (decisão do Gabriel, 24/12/2026): cada arma e armadura diz de que é feita; as magias que afetam um material
   (Esquentar Metal) conferem sozinhas o que o alvo carrega. Só as armas de fabricação (as da lista do criador) têm material */
var ARMA_NAO_METAL = { 'bordão': 'madeira', 'clava': 'madeira', 'clava grande': 'madeira', 'arco curto': 'madeira', 'arco longo': 'madeira', 'besta': 'madeira', 'zarabatana': 'madeira', 'funda': 'couro', 'chicote': 'couro', 'rede': 'corda' };
function materialArma(nome) {
  var n = String(nome || '').toLowerCase();
  for (var k in ARMA_NAO_METAL) if (n === k || n.indexOf(k + ' ') === 0 || n.indexOf(k + ',') === 0) return ARMA_NAO_METAL[k];
  return 'metal';
}
function materialArmadura(nome) {
  var n = String(nome || '').toLowerCase();
  if (/acolchoada/.test(n)) return 'tecido';
  if (/couro|gibão|peles|espinhos/.test(n)) return 'couro';   /* com espinhos: casaco e calças de couro (decisão do Gabriel, 29/12/2026) */
  if (/madeira/.test(n)) return 'madeira';
  return 'metal';
}
function rota(no) { var r = []; while (no && no.ant) { r.unshift(no); no = no.ant } return r }

return API = { d: d, mod: mod, sinal: sinal, expr: expr, textoExpr: textoExpr, rolar: rolar, d20: d20, chance: chance, m: m,
  FICHAS: FICHAS, MAGIAS: MAGIAS, ATR: ATR, NOME_ATR: NOME_ATR, PE_CASA: PE_CASA, PE_NIVEL: PE_NIVEL,
  dist: dist, distPes: distPes, distPes3: distPes3, adjacente: adjacente, cdEscalada: cdEscalada, caminhos: caminhos, rota: rota, materialArma: materialArma, materialArmadura: materialArmadura };
})();
if (typeof module !== 'undefined') module.exports = R5;
