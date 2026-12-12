"""Gera criaturas.js a partir do recorte do SRD 5.1 (srd/monstros_srd.json): feras até ND 1 e o esqueleto.
Uso: python3 /tmp/vila/gera_criaturas.py   (não edite criaturas.js à mão)
Cada criatura vira uma ficha no formato de R5.FICHAS. O que o texto do SRD traz e o motor ainda não sabe fazer
fica em `faltam`; criatura com `faltam` não entra no combate (sem soluções provisórias)."""
import json, re

SRD = json.load(open('/tmp/vila/srd/monstros_srd.json'))

NOMES = {'Ape': ('Macaco', 'M'), 'Axe Beak': ('Bico-de-Machado', 'M'), 'Baboon': ('Babuíno', 'M'), 'Badger': ('Texugo', 'M'),
 'Bat': ('Morcego', 'M'), 'Black Bear': ('Urso-Negro', 'M'), 'Blood Hawk': ('Falcão Sangrento', 'M'), 'Boar': ('Javali', 'M'),
 'Brown Bear': ('Urso-Pardo', 'M'), 'Camel': ('Camelo', 'M'), 'Cat': ('Gato', 'M'), 'Constrictor Snake': ('Cobra Constritora', 'F'),
 'Crab': ('Caranguejo', 'M'), 'Crocodile': ('Crocodilo', 'M'), 'Deer': ('Cervo', 'M'), 'Dire Wolf': ('Lobo Atroz', 'M'),
 'Draft Horse': ('Cavalo de Tração', 'M'), 'Eagle': ('Águia', 'F'), 'Elk': ('Alce', 'M'), 'Flying Snake': ('Cobra Voadora', 'F'),
 'Frog': ('Sapo', 'M'), 'Giant Badger': ('Texugo Gigante', 'M'), 'Giant Bat': ('Morcego Gigante', 'M'),
 'Giant Centipede': ('Centopeia Gigante', 'F'), 'Giant Crab': ('Caranguejo Gigante', 'M'), 'Giant Eagle': ('Águia Gigante', 'F'),
 'Giant Fire Beetle': ('Besouro de Fogo Gigante', 'M'), 'Giant Frog': ('Sapo Gigante', 'M'), 'Giant Goat': ('Bode Gigante', 'M'),
 'Giant Hyena': ('Hiena Gigante', 'F'), 'Giant Lizard': ('Lagarto Gigante', 'M'), 'Giant Octopus': ('Polvo Gigante', 'M'),
 'Giant Owl': ('Coruja Gigante', 'F'), 'Giant Poisonous Snake': ('Cobra Venenosa Gigante', 'F'), 'Giant Rat': ('Rato Gigante', 'M'),
 'Giant Rat (Diseased)': ('Rato Gigante (doente)', 'M'), 'Giant Sea Horse': ('Cavalo-Marinho Gigante', 'M'),
 'Giant Spider': ('Aranha Gigante', 'F'), 'Giant Toad': ('Sapo-Boi Gigante', 'M'), 'Giant Vulture': ('Abutre Gigante', 'M'),
 'Giant Wasp': ('Vespa Gigante', 'F'), 'Giant Weasel': ('Doninha Gigante', 'F'), 'Giant Wolf Spider': ('Aranha-Lobo Gigante', 'F'),
 'Goat': ('Bode', 'M'), 'Hawk': ('Falcão', 'M'), 'Hyena': ('Hiena', 'F'), 'Jackal': ('Chacal', 'M'), 'Lion': ('Leão', 'M'),
 'Lizard': ('Lagarto', 'M'), 'Mastiff': ('Mastim', 'M'), 'Mule': ('Mula', 'F'), 'Octopus': ('Polvo', 'M'), 'Owl': ('Coruja', 'F'),
 'Panther': ('Pantera', 'F'), 'Poisonous Snake': ('Cobra Venenosa', 'F'), 'Pony': ('Pônei', 'M'), 'Quipper': ('Piranha', 'F'),
 'Rat': ('Rato', 'M'), 'Raven': ('Corvo', 'M'), 'Reef Shark': ('Tubarão-de-Recife', 'M'), 'Riding Horse': ('Cavalo de Montaria', 'M'),
 'Scorpion': ('Escorpião', 'M'), 'Sea Horse': ('Cavalo-Marinho', 'M'), 'Spider': ('Aranha', 'F'), 'Stirge': ('Estirge', 'F'),
 'Tiger': ('Tigre', 'M'), 'Vulture': ('Abutre', 'M'), 'Warhorse': ('Cavalo de Guerra', 'M'), 'Weasel': ('Doninha', 'F'),
 'Wolf': ('Lobo', 'M'), 'Skeleton': ('Esqueleto', 'M')}
ACOES = {'Bite': 'Mordida', 'Claws': 'Garras', 'Claw': 'Garra', 'Beak': 'Bico', 'Hooves': 'Cascos', 'Talons': 'Garras',
 'Ram': 'Marrada', 'Tusk': 'Presa', 'Sting': 'Ferrão', 'Fist': 'Soco', 'Rock': 'Pedra', 'Tentacles': 'Tentáculos',
 'Constrict': 'Constrição', 'Shortsword': 'Espada Curta', 'Shortbow': 'Arco Curto'}
TIPOS = {'piercing': 'perfurante', 'slashing': 'cortante', 'bludgeoning': 'contundente', 'poison': 'veneno', 'fire': 'fogo',
 'cold': 'frio', 'acid': 'ácido', 'lightning': 'elétrico', 'thunder': 'trovejante', 'necrotic': 'necrótico',
 'radiant': 'radiante', 'psychic': 'psíquico', 'force': 'energia'}
TAM = {'Tiny': ('MI', 'minúscul%'), 'Small': ('P', 'pequen%'), 'Medium': ('M', 'médi%'), 'Large': ('G', 'grande'), 'Huge': ('E', 'enorme')}
TIPO_CR = {'beast': ('Fera', 'F'), 'undead': ('Morto-vivo', 'M')}
ATR = {'Strength': 'for', 'Dexterity': 'des', 'Constitution': 'con', 'Intelligence': 'int', 'Wisdom': 'sab', 'Charisma': 'car'}
PER = {'Perception': 'percepcao', 'Stealth': 'furtividade', 'Athletics': 'atletismo', 'Acrobatics': 'acrobacia'}
COND = {'Poisoned': 'envenenado', 'Exhaustion': 'exaustao'}
NUM = {'one': 1, 'two': 2, 'three': 3, 'four': 4}

# traços: chave do motor, ou None quando não muda nada no mapa de hoje (fica só no texto da ficha)
TRACOS = {'Pack Tactics': 'matilha', 'Keen Smell': 'agucado', 'Keen Hearing and Smell': 'agucado', 'Keen Sight': 'agucado',
 'Keen Hearing': 'agucado', 'Keen Hearing and Sight': 'agucado', 'Keen Sight and Smell': 'agucado',
 'Sure-Footed': 'firme', 'Spider Climb': 'escala', 'Variant: Spider Climb': 'escala', 'Flyby': 'rasante',
 'Blood Frenzy': 'frenesi', 'Standing Leap': 'salto_parado', 'Running Leap': 'salto_corrida',
 'Water Breathing': None, 'Amphibious': None, 'Hold Breath': None, 'Variant: Hold Breath': None, 'Underwater Camouflage': None,
 'Beast of Burden': None, 'Mimicry': None, 'Web Walker': None}
# o que o motor ainda não sabe: a criatura fica de fora até a regra entrar
TRACOS_FALTA = {'Charge': 'Investida', 'Pounce': 'Bote', 'Trampling Charge': 'Investida Atropelante', 'Rampage': 'Fúria Sanguinária',
 'Relentless (Recharges after a Short or Long Rest)': 'Implacável', 'Echolocation': 'Ecolocalização (precisa da etapa 5c)',
 'Web Sense': 'Sentir pela Teia', 'Illumination': 'Iluminação (precisa da etapa 5c)'}
TXT_TRACO = {'matilha': 'Táticas de Matilha: vantagem no ataque se um aliado capaz de agir está a 1,5 m do alvo.',
 'agucado': 'Sentidos aguçados: vantagem em Percepção (Procurar) e +5 na Percepção passiva contra quem se esconde.',
 'firme': 'Pés Firmes: vantagem nas salvaguardas de Força e Destreza contra ser derrubado.',
 'escala': 'Patas de Aranha: escala paredes sem teste.', 'rasante': 'Voo Rasante: voando, sair do alcance de um inimigo não provoca ataque de oportunidade.',
 'frenesi': 'Frenesi de Sangue: vantagem no ataque corpo a corpo contra quem não está com os PV cheios.'}

# ações que o motor ainda não sabe fazer: a criatura fica de fora até a regra entrar
ACOES_FALTA = {'Swallow': 'Engolir', 'Ink Cloud (Recharges after a Short or Long Rest)': 'Nuvem de Tinta', 'Web (Recharge 5-6)': 'Teia',
 'Blood Drain': 'Drenar Sangue'}
def num(s): return int(s)

def ataque(a, nome_cr):
    d = a['desc']
    m = re.search(r'(?:(Melee|Ranged|Melee or Ranged) )?Weapon Attack: \+(\d+) to hit, (?:reach (\d+) ft\.)?(?:,? ?(?:or )?range (\d+)/(\d+) ft\.)?, (one [a-z ]+)\.', d)
    if not m: return None, 'ataque não reconhecido: ' + a['name']
    tipo_at, bonus, reach, r1, r2, alvo = m.groups()
    nome = ACOES.get(a['name'])
    if not nome: return None, 'ação sem tradução: ' + a['name']
    w = {'id': re.sub(r'[^a-z]', '', a['name'].lower()), 'nome': nome, 'ataque': num(bonus), 'anim': 'corpo'}
    if tipo_at == 'Ranged': w['distancia'] = [num(r1), num(r2)]; w['anim'] = 'tiro'
    else: w['alcance'] = num(reach or 5)
    if 'prone creature' in alvo: w['soCaido'] = 1
    if 'creature' in alvo: w['soCriatura'] = 1
    h = d[d.index('Hit:'):]
    dm = re.match(r'Hit: (\d+)(?: \((\d+d\d+)(?: ([+-]) (\d+))?\))? ([a-z]+) damage', h)
    if not dm: return None, 'dano não reconhecido: ' + a['name']
    fixo, dado, sg, b, tp = dm.groups()
    w['dano'] = (dado + (sg + b if sg else '')) if dado else fixo
    if tp not in TIPOS: return None, 'tipo de dano: ' + tp
    w['tipo'] = TIPOS[tp]
    resto = h[dm.end():]
    p = re.match(r' plus (\d+) \((\d+d\d+)\) ([a-z]+) damage', resto)
    if p: w['dano2'] = p.group(2); w['tipo2'] = TIPOS[p.group(3)]; resto = resto[p.end():]
    falta = None
    g = re.search(r'grappled \(escape DC (\d+)\)', resto)
    if g:
        w['agarra'] = {'cd': num(g.group(1))}
        if re.search(r'Until this grapple ends, the (?:target|creature) is restrained', resto): w['agarra']['contido'] = 1
    pr = re.search(r'DC (\d+) Strength saving throw or be knocked prone', resto)
    if pr: w['derruba'] = {'cd': num(pr.group(1))}
    vn = re.search(r'DC (\d+) Constitution saving throw, taking (\d+) \((\d+d\d+)\) ([a-z]+) damage on a failed save, or half as much damage on a successful one', resto)
    if vn: w['veneno'] = {'cd': num(vn.group(1)), 'dano': vn.group(3), 'tipo': TIPOS[vn.group(4)], 'metade': 1}
    vn2 = re.search(r'DC (\d+) Constitution saving throw or take (\d+) \((\d+d\d+)\) ([a-z]+) damage', resto)
    if vn2: w['veneno'] = {'cd': num(vn2.group(1)), 'dano': vn2.group(3), 'tipo': TIPOS[vn2.group(4)]}
    if 'If the poison damage reduces the target to 0 hit points' in resto:
        if 'stable but poisoned for 1 hour' in resto and 'paralyzed while poisoned in this way' in resto: w['veneno']['paralisa'] = 1
        else: falta = 'veneno especial: ' + a['name']
    if 'contract a disease' in resto: falta = 'doença'
    if 'swallow' in resto.lower(): falta = 'engolir'
    if 'can\'t bite another target' in resto or 'can\'t constrict another target' in resto or "can't use its tentacles on another target" in resto:
        w['agarra']['umSo'] = 1
    if 'each of which can grapple only one target' in resto: w['agarra']['duas'] = 1
    # texto que sobrou e não foi entendido
    sobra = re.sub(r'\s+', ' ', resto).strip(' .')
    conhecido = ['grappled', 'knocked prone', 'saving throw', 'restrained', 'can\'t bite', 'can\'t constrict', 'tentacles on another', 'each of which', 'If the target is a creature', 'poison damage reduces']
    if sobra and not any(k in sobra for k in conhecido) and not falta: falta = 'efeito não reconhecido: ' + a['name'] + ' (' + sobra[:60] + ')'
    return w, falta

def multi(a, armas_en):
    d = a['desc'].lower()
    m = re.search(r'makes (\w+) attacks?: (.*)', d)
    out = []
    if m and ':' in d:
        for parte in re.split(r',? and |, ', m.group(2).rstrip('.')):
            q = re.match(r'(one|two|three) with its (\w+)', parte.strip())
            if not q: return None
            out += [q.group(2)] * NUM[q.group(1)]
    else:
        q = re.search(r'makes (\w+) (\w+) attacks', d) or re.search(r'makes (\w+) attacks with its (\w+)', d)
        if not q: return None
        out = [q.group(2)] * NUM[q.group(1)]
    ids = []
    for x in out:
        cands = [k for k in armas_en if k.startswith(x.rstrip('s')) or x.startswith(k.rstrip('s'))]
        if not cands: return None
        ids.append(cands[0])
    return ids

def nd_txt(c):
    c = float(c)
    return {0.125: '1/8', 0.25: '1/4', 0.5: '1/2'}.get(c, str(int(c)))

def chave(nome): return re.sub(r'[^a-z0-9]+', '_', nome.lower().replace('(', '').replace(')', '')).strip('_')

OUT = {}
for x in SRD:
    nome, gen = NOMES[x['name']]
    k = 'cr_' + chave(x['name'])
    tam, tamtxt = TAM[x['size']]
    tp, tpg = TIPO_CR[x['type']]
    atr = {ATR[n]: x[n.lower()] for n in ATR}
    md = lambda a: (atr[a] - 10) // 2
    per = {'atletismo': md('for'), 'acrobacia': md('des'), 'furtividade': md('des'), 'percepcao': md('sab')}
    salv = []
    for p in x['proficiencies']:
        n = p['name']
        if n.startswith('Skill: '):
            s = PER.get(n[7:])
            if s: per[s] = p['value']
        elif n.startswith('Saving Throw: '): salv.append(ATR[{'STR': 'Strength', 'DEX': 'Dexterity', 'CON': 'Constitution', 'INT': 'Intelligence', 'WIS': 'Wisdom', 'CHA': 'Charisma'}[n[14:]]])
    sp = {kk: int(re.match(r'\d+', v).group()) for kk, v in x['speed'].items() if re.match(r'\d+', str(v))}
    faltam, tracos, texto = [], [], []
    if 'burrow' in sp: faltam.append('escavar (deslocamento de escavação)')
    if sp.get('swim', 0) > max(sp.get('walk', 0), sp.get('fly', 0)): faltam.append('nadar mais rápido do que anda (trocar de deslocamento na água)')
    for s in x.get('special_abilities') or []:
        n = s['name']
        if n in TRACOS:
            if TRACOS[n]: tracos.append(TRACOS[n]); texto.append(TXT_TRACO.get(TRACOS[n], ''))
            continue
        if n in ('Standing Leap', 'Running Leap'): continue
        if n in ('Charge', 'Pounce', 'Trampling Charge') or n.startswith('Relentless'): continue   # lidos depois dos ataques
        faltam.append(TRACOS_FALTA.get(n, n))
    armas, armas_en, mult, extras, texto_extra = [], {}, None, {}, []
    for a in x.get('actions') or []:
        if a['name'] == 'Multiattack': continue
        if a['name'] in ACOES_FALTA: faltam.append(ACOES_FALTA[a['name']]); continue
        w, f = ataque(a, nome)
        if f: faltam.append(f)
        if w:
            if w['id'] in [z['id'] for z in armas]: w['id'] += '2'
            armas.append(w); armas_en[a['name'].lower()] = w['id']
        elif not f: faltam.append(a['name'])
    # Investida, Bote e Investida Atropelante: andar 6 m em linha reta na direção do alvo e acertar com a arma certa
    for s_ in x.get('special_abilities') or []:
        n, d = s_['name'], s_['desc']
        m = re.search(r'moves at least (\d+) ft\. straight toward a (?:target|creature) and then hits it with an? (\w+) attack on the same turn, the target takes an extra \d+ \((\d+d\d+)\)(?: (\w+))? damage\. If the target is a creature, it must succeed on a DC (\d+) Strength saving throw or be knocked prone\.', d)
        if n == 'Charge':
            ar = armas_en.get(m.group(2)) if m else None
            if ar:
                w0 = next(w for w in armas if w['id'] == ar)
                fi_inv = {'arma': ar, 'pes': int(m.group(1)), 'dano': m.group(3), 'tipo': TIPOS.get(m.group(4), w0['tipo']) if m.group(4) else w0['tipo'], 'cd': int(m.group(5))}
                extras['investida'] = fi_inv
                texto_extra.append('Investida: andando ' + str(round(fi_inv['pes'] * .3)) + ' m em linha reta até o alvo e acertando com ' + w0['nome'].lower() + ', +' + fi_inv['dano'] + ' de dano e salvaguarda de Força CD ' + str(fi_inv['cd']) + ' ou cai.')
            else: faltam.append('Investida')
        if n in ('Pounce', 'Trampling Charge'):
            m2 = re.search(r'moves at least (\d+) ft\. straight toward a creature and then hits it with an? (\w+) attack on the same turn, that target must succeed on a DC (\d+) Strength saving throw or be knocked prone\. If the target is prone, the \w+ can make (?:one (\w+) attack|another attack with its (\w+)) against it as a bonus action\.', d)
            if m2 and armas_en.get(m2.group(2)) and armas_en.get(m2.group(4) or m2.group(5)):
                fi_b = {'arma': armas_en[m2.group(2)], 'pes': int(m2.group(1)), 'cd': int(m2.group(3)), 'bonus': armas_en[m2.group(4) or m2.group(5)]}
                extras['bote'] = fi_b; nm_ = 'Bote' if n == 'Pounce' else 'Investida Atropelante'; fi_b['nome'] = nm_
                w1 = next(w for w in armas if w['id'] == fi_b['arma']); w2 = next(w for w in armas if w['id'] == fi_b['bonus'])
                texto_extra.append(nm_ + ': andando ' + str(round(fi_b['pes'] * .3)) + ' m em linha reta até o alvo e acertando com ' + w1['nome'].lower() + ', salvaguarda de Força CD ' + str(fi_b['cd']) + ' ou cai; caído, ' + w2['nome'].lower() + ' como ação bônus.')
            else: faltam.append(TRACOS_FALTA[n])
        if n.startswith('Relentless'):
            m3 = re.search(r'takes (\d+) damage or less that would reduce it to 0 hit points, it is reduced to 1 hit point instead', d)
            if m3: extras['implacavel'] = int(m3.group(1)); texto_extra.append('Implacável (uma vez por descanso): se ' + str(m3.group(1)) + ' de dano ou menos o deixariam com 0 PV, fica com 1.')
            else: faltam.append('Implacável')
    for a in x.get('actions') or []:
        if a['name'] == 'Multiattack':
            mult = multi(a, armas_en)
            if not mult: faltam.append('Ataques Múltiplos não reconhecidos')
    fi = {'nome': nome, 'classe': tp + ' ' + tamtxt.replace('%', 'a' if tpg == 'F' else 'o') + ' · ND ' + nd_txt(x['challenge_rating']), 'time': 'b',
          'tam': tam, 'pv': x['hit_points'], 'dv': x['hit_dice'], 'ca': x['armor_class'], 'desloc': sp.get('walk', 0), 'atr': atr,
          'prof': 2, 'salv': salv, 'per': per, 'armas': armas, 'nd': float(x['challenge_rating']), 'srd': x['name'], 'fem': 1 if gen == 'F' else 0}
    if sp.get('fly'): fi['voo'] = sp['fly']
    if sp.get('swim'): fi['nado'] = sp['swim']
    if sp.get('climb'): fi['escalada'] = sp['climb']
    if x['type'] == 'beast': fi['fera'] = 1
    if x['type'] == 'undead': fi['mortoVivo'] = 1
    if mult: fi['multi'] = mult; fi['extra'] = len(mult)
    fi.update(extras)
    if tracos: fi['tracos'] = sorted(set(tracos))
    sent = {kk: int(re.match(r'\d+', v).group()) for kk, v in x['senses'].items() if kk != 'passive_perception'}
    if sent: fi['sentidos'] = sent
    fi['ppSrd'] = x['senses']['passive_perception']
    for campo, srdk in (('vuln', 'damage_vulnerabilities'), ('resist', 'damage_resistances'), ('imune', 'damage_immunities')):
        v = [TIPOS[t] for t in x[srdk] if t in TIPOS]
        if v: fi[campo] = v
    ic = [COND[c['name']] for c in x['condition_immunities'] if c['name'] in COND]
    if ic: fi['imuneCond'] = ic
    for s in x.get('special_abilities') or []:
        if s['name'] == 'Standing Leap':
            m = re.search(r'long jump is up to (\d+) ft', s['desc']); fi['saltoFixo'] = int(m.group(1)); fi.setdefault('tracos', []).append('salto_parado')
            texto.append('Salto Parado: salta até ' + str(round(int(m.group(1)) * .3, 1)).replace('.', ',').replace(',0', '') + ' m em distância, com ou sem corrida.')
        if s['name'] == 'Running Leap':
            m = re.search(r'long jump up to (\d+) ft', s['desc']); fi['saltoCorrida'] = int(m.group(1)); fi.setdefault('tracos', []).append('salto_corrida')
            texto.append('Salto com Corrida: com 3 m de corrida, salta até ' + str(round(int(m.group(1)) * .3, 1)).replace('.', ',') + ' m.')
    if 'tracos' in fi: fi['tracos'] = sorted(set(fi['tracos']))
    m_ = lambda pes: (str(round(pes * .3, 1)).replace('.', ',').replace(',0', '')) + ' m'
    pre = []
    if mult:
        nm = [next(w['nome'] for w in armas if w['id'] == i).lower() for i in mult]
        pre.append('Ataques Múltiplos: ' + (', '.join(nm[:-1]) + ' e ' + nm[-1] if len(nm) > 1 else nm[0]) + '.')
    dl = [m_(sp.get('walk', 0))] + [nome_sp + ' ' + m_(sp[kk]) for kk, nome_sp in (('fly', 'voo'), ('swim', 'natação'), ('climb', 'escalada')) if sp.get(kk)]
    pre.append('Deslocamento: ' + ', '.join(dl) + '.')
    SEN = {'darkvision': 'visão no escuro', 'blindsight': 'percepção às cegas', 'tremorsense': 'sentido sísmico', 'truesight': 'visão verdadeira'}
    if sent: pre.append('Sentidos: ' + ', '.join(SEN.get(kk, kk) + ' ' + m_(v) for kk, v in sent.items()) + ' (valem com a luz da etapa 5c).')
    texto = pre + texto + texto_extra
    fi['texto'] = ' '.join(t for t in texto if t)
    if faltam: fi['faltam'] = faltam
    OUT[k] = fi

prontas = [k for k in OUT if 'faltam' not in OUT[k]]
js = ('/* GERADO por gera_criaturas.py a partir do SRD 5.1 (srd/monstros_srd.json): não edite à mão.\n'
      '   Fichas das feras até ND 1 e do esqueleto; as que têm `faltam` ainda não entram no combate. */\n'
      'var CRIATURAS = ' + json.dumps(OUT, ensure_ascii=False, separators=(',', ':')) + ';\n'
      "(function () { var R = typeof R5 !== 'undefined' ? R5 : require('./regras.js');\n"
      ' Object.keys(CRIATURAS).forEach(function (k) { var f = CRIATURAS[k]; f.id = k; f.salvBonus = {}; R.ATR.forEach(function (a) { f.salvBonus[a] = R.mod(f.atr[a]) + (f.salv.indexOf(a) >= 0 ? f.prof : 0) });\n'
      "  f.ini = R.mod(f.atr.des); f.pp = 10 + (f.per.percepcao || 0) }); R.CRIATURAS = CRIATURAS })();\n"
      "if (typeof module !== 'undefined') module.exports = CRIATURAS;\n")
open('/tmp/vila/criaturas.js', 'w').write(js)
print(len(OUT), 'criaturas,', len(prontas), 'prontas para o combate')
for k in OUT:
    if 'faltam' in OUT[k]: print('  falta', OUT[k]['nome'], ':', '; '.join(OUT[k]['faltam']))
