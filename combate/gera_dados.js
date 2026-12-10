/* Gera dados5e.js (o catálogo e as contas do criador de personagens) a partir dos arquivos do app no main.
   Uso, na raiz do repositório:  git show origin/main:dnd5e-dados.js > /tmp/d.js; git show origin/main:criador.js > /tmp/c.js
                                 node combate/gera_dados.js /tmp/d.js /tmp/c.js combate/dados5e.js
   O combate usa AS MESMAS contas do criador (atributos, PV, CA, perícias, espaços, magias): elas são copiadas daqui,
   nunca reescritas à mão. Se o criador mudar no app, é só gerar de novo. */
'use strict';
var fs = require('fs'), a = process.argv;
var dados = fs.readFileSync(a[2], 'utf8'), cri = fs.readFileSync(a[3], 'utf8');
var w = {}; new Function('window', dados)(w);
var D = w.DND5;

/* ---- catálogo: só o que o combate usa até o nível 5 ---- */
var NV = 5, CIRC = 3;
function limpa(o, fora) { var t = {}; for (var k in o) if (fora.indexOf(k) < 0) t[k] = o[k]; return t }
var TEXTO = ['lore', 'rp', 'jogo', 'res', 'desc', 'fd', 'fn'];
var R = { v: D.v };
R.races = D.races.map(function (r) { var t = limpa(r, TEXTO); t.subs = r.subs.map(function (s) { return limpa(s, TEXTO) }); return t });
R.classes = D.classes.map(function (c) { var t = limpa(c, TEXTO.concat(['gold', 'prof']));
  t.f = c.f.filter(function (f) { return f[0] <= NV });
  t.subs = c.subs.map(function (s) { var u = limpa(s, TEXTO.concat(['tags'])); u.f = s.f.filter(function (f) { return f[0] <= NV }); return u });
  return t });
R.opts = D.opts; R.feats = D.feats;
R.bgs = D.bgs.map(function (b) { var t = limpa(b, TEXTO); t.fn = b.fn; t.fd = ''; return t });
R.spells = D.spells.filter(function (s) { return s[2] <= CIRC });
['schools', 'weapons', 'armors', 'gear', 'tools', 'packs', 'langs'].forEach(function (k) { R[k] = D[k] });

/* ---- as contas do criador, recortadas pelos títulos das seções ---- */
function corta(de, ate) { var i = cri.indexOf(de), j = cri.indexOf(ate, i); if (i < 0 || j < 0) throw new Error('não achei no criador.js: ' + (i < 0 ? de : ate)); return cri.slice(i, j) }
var nucleo = corta('  const AT = [', '  const ARTE =') + corta('  const esc = function', '  /* ---------- HTML') + corta('  /* ---------- aplicar', '  /* ---------- compêndio');
if (nucleo.split('function eqItems()').length !== 2) throw new Error('eqItems mudou no criador.js');
nucleo = nucleo.replace('function eqItems()', 'function eqItemsKit()');
fs.writeFileSync(a[4], '/* GERADO por gera_dados.js a partir do app (dnd5e-dados.js e criador.js, ramo main): não editar à mão.\n' +
'   Mecânicas do SRD 5.1 (CC-BY-4.0, Wizards of the Coast); resumos em português escritos para o Hollow Table. */\n' +
'var CRIADOR5=(function(){\n' +
'const window={HTCriador:{hasItems:false,_apply:null},DND5:' + JSON.stringify(R) + '};\n' +
'const localStorage={removeItem:function(){}};function close(){}\n' +
nucleo +
'\n/* equipamento escolhido à mão no lugar do kit inicial */\nfunction eqItems(){return S.itens||eqItemsKit()}\n' +
'index();\n' +
'function com(st,fn){const antes=S;S=Object.assign(fresh(),st);S.eq=Object.assign(fresh().eq,S.eq);S.sp=Object.assign(fresh().sp,S.sp);try{return fn(S)}finally{S=antes}}\n' +
'return{D:D,IX:IX,nova:fresh,com:com,\n' +
' contas:{AT:AT,PB:PB,md:md,raceSlots:raceSlots,raceFixed:raceFixed,raceBonus:raceBonus,rget:rget,asiLevels:asiLevels,featsTaken:featsTaken,scores:scores,baseScores:baseScores,cast:cast,slots:slots,maxSpLvl:maxSpLvl,spCounts:spCounts,freeSpells:freeSpells,raceSpells:raceSpells,spList:spList,choiceDefs:choiceDefs,optGet:optGet,reqOk:reqOk,skSources:skSources,skFixed:skFixed,skAll:skAll,expCount:expCount,langFixed:langFixed,langCount:langCount,toolDefs:toolDefs,toolOpts:toolOpts,eqItems:eqItems,wpnCat:wpnCat,profArmor:profArmor,acInfo:acInfo,speed:speed,hpMax:hpMax,pbSpent:pbSpent,stepIssues:stepIssues,stepsVisible:stepsVisible,SUB:SUB,SR:SR,SKL:SKL},\n' +
' /* a ficha do app (a mesma que o botão Aplicar do criador grava) */\n' +
' ficha:function(st){return com(st,function(){let r=null;window.HTCriador._apply=function(x){r=x};apply();return r})}};\n' +
'})();\nif(typeof module!=="undefined")module.exports=CRIADOR5;\n');
console.log(Math.round(fs.statSync(a[4]).size / 1024) + ' KB');
