"""Gera criaturas.js a partir do recorte do SRD 5.1 (srd/monstros_srd.json): feras até ND 2 e o esqueleto.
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
 'Wolf': ('Lobo', 'M'),
 'Giant Boar': ('Javali Gigante', 'M'), 'Giant Constrictor Snake': ('Cobra Constritora Gigante', 'F'), 'Giant Elk': ('Alce Gigante', 'M'),
 'Hunter Shark': ('Tubarão-Caçador', 'M'), 'Plesiosaurus': ('Plesiossauro', 'M'), 'Polar Bear': ('Urso-Polar', 'M'), 'Rhinoceros': ('Rinoceronte', 'M'),
 'Saber-Toothed Tiger': ('Tigre-Dentes-de-Sabre', 'M'), 'Skeleton': ('Esqueleto', 'M')}
ACOES = {'Bite': 'Mordida', 'Claws': 'Garras', 'Claw': 'Garra', 'Beak': 'Bico', 'Hooves': 'Cascos', 'Talons': 'Garras',
 'Ram': 'Marrada', 'Gore': 'Chifrada', 'Tusk': 'Presa', 'Sting': 'Ferrão', 'Fist': 'Soco', 'Rock': 'Pedra', 'Tentacles': 'Tentáculos',
 'Constrict': 'Constrição', 'Shortsword': 'Espada Curta', 'Shortbow': 'Arco Curto', 'Blood Drain': 'Drenar Sangue'}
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
 'Beast of Burden': None, 'Mimicry': None, 'Web Walker': None, 'Web Sense': None,
 'Echolocation': 'ecolocal', 'Illumination': 'ilumina'}
# traços que só valem com teia no chão (a magia Teia, etapa 8, cria a teia no mapa e lê fi.tracosTexto): ficam no texto
TXT_SO = {'Web Walker': 'Andar na Teia: ignora as restrições de movimento causadas por teias.',
 'Web Sense': 'Sentir pela Teia: em contato com uma teia, sabe onde está qualquer criatura em contato com a mesma teia.'}
# o que o motor ainda não sabe: a criatura fica de fora até a regra entrar
TRACOS_FALTA = {'Charge': 'Investida', 'Pounce': 'Bote', 'Trampling Charge': 'Investida Atropelante', 'Rampage': 'Fúria Sanguinária',
 'Relentless (Recharges after a Short or Long Rest)': 'Implacável'}
TXT_TRACO = {'matilha': 'Táticas de Matilha: vantagem no ataque se um aliado capaz de agir está a 1,5 m do alvo.',
 'agucado': 'Sentidos aguçados: vantagem em Percepção (Procurar) e +5 na Percepção passiva contra quem se esconde.',
 'firme': 'Pés Firmes: vantagem nas salvaguardas de Força e Destreza contra ser derrubado.',
 'escala': 'Patas de Aranha: escala paredes sem teste.', 'rasante': 'Voo Rasante: voando, sair do alcance de um inimigo não provoca ataque de oportunidade.',
 'frenesi': 'Frenesi de Sangue: vantagem no ataque corpo a corpo contra quem não está com os PV cheios.',
 'ecolocal': 'Ecolocalização: a percepção às cegas não funciona enquanto estiver surdo.',
 'ilumina': 'Iluminação: emite luz plena num raio de 3 m e penumbra por mais 3 m.'}

# ações que o motor ainda não sabe fazer: a criatura fica de fora até a regra entrar
ACOES_FALTA = {}
def num(s): return int(s)

def teia(a):
    d = a['desc']
    m = re.match(r'Web \(Recharge (\d)-6\)', a['name'])
    t = re.search(r'Ranged Weapon Attack: \+(\d+) to hit, range (\d+)/(\d+) ft\., one creature\. Hit: The target is restrained by webbing\. As an action, the restrained target can make a DC (\d+) Strength check, bursting the webbing on a success\. The webbing can also be attacked and destroyed \(AC (\d+); hp (\d+); vulnerability to ([a-z]+) damage; immunity to ([a-z]+), ([a-z]+), and ([a-z]+) damage\)\.', d)
    if not (m and t): return None, 'Teia não reconhecida'
    g = t.groups()
    return {'id': 'teia', 'nome': 'Teia', 'ataque': num(g[0]), 'distancia': [num(g[1]), num(g[2])], 'anim': 'tiro', 'tiro': 'teia', 'semDano': 1, 'soCriatura': 1,
            'dano': '0', 'tipo': 'teia', 'volta': num(m.group(1)),
            'teia': {'cd': num(g[3]), 'ca': num(g[4]), 'pv': num(g[5]), 'vuln': [TIPOS[g[6]]], 'imune': [TIPOS[g[7]], TIPOS[g[8]], TIPOS[g[9]]]}}, None

def ataque(a, nome_cr):
    d = a['desc']
    if a['name'].startswith('Web ('): return teia(a)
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
    dz = re.search(r'DC (\d+) Constitution saving throw or contract a disease\. Until the disease is cured, the target can\'t regain hit points except by magical means, and the target\'s hit point maximum decreases by (\d+) \((\d+d\d+)\) every 24 hours', resto)
    if dz: w['doenca'] = {'cd': num(dz.group(1)), 'max': dz.group(3)}
    elif 'contract a disease' in resto: falta = 'doença'
    gr = re.search(r'attaches to the target\. While attached, the \w+ doesn\'t attack\. Instead, at the start of each of the \w+\'s turns, the target loses \d+ \((\d+d\d+(?: \+ \d+)?)\) hit points due to blood loss\..*?drains (\d+) hit points', resto, re.S)
    if gr: w['gruda'] = {'perde': gr.group(1).replace(' ', ''), 'max': num(gr.group(2))}
    elif 'attaches' in resto: falta = 'Drenar Sangue não reconhecido'
    if 'swallow' in resto.lower(): falta = 'engolir'
    if 'can\'t bite another target' in resto or 'can\'t constrict another target' in resto or "can't use its tentacles on another target" in resto:
        w['agarra']['umSo'] = 1
    if 'each of which can grapple only one target' in resto: w['agarra']['duas'] = 1
    # texto que sobrou e não foi entendido
    sobra = re.sub(r'\s+', ' ', resto).strip(' .')
    conhecido = ['grappled', 'knocked prone', 'saving throw', 'restrained', 'can\'t bite', 'can\'t constrict', 'tentacles on another', 'each of which', 'If the target is a creature', 'poison damage reduces', 'contract a disease', 'attaches to the target']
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

def m_txt(pes): return (str(round(pes * .3, 1)).replace('.', ',').replace(',0', '')) + ' m'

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
    for s in x.get('special_abilities') or []:
        n = s['name']
        if n in TRACOS:
            if TRACOS[n]: tracos.append(TRACOS[n]); texto.append(TXT_TRACO.get(TRACOS[n], ''))
            elif n in TXT_SO: texto.append(TXT_SO[n])
            continue
        if n in ('Standing Leap', 'Running Leap'): continue
        if n in ('Charge', 'Pounce', 'Trampling Charge', 'Rampage') or n.startswith('Relentless'): continue   # lidos depois dos ataques
        faltam.append(TRACOS_FALTA.get(n, n))
    armas, armas_en, mult, extras, texto_extra = [], {}, None, {}, []
    for a in x.get('actions') or []:
        if a['name'] == 'Multiattack': continue
        if a['name'] == 'Swallow': continue   # lido depois dos ataques
        if a['name'].startswith('Ink Cloud'):   # Nuvem de Tinta (etapa 5c): escuridão densa em volta, debaixo d'água; depois, Disparada como ação bônus
            mt = re.search(r'A (\d+)-foot-radius cloud of ink', a['desc'])
            extras['tinta'] = {'raio': int(mt.group(1))}
            texto_extra.append('Nuvem de Tinta (uma vez por descanso): debaixo d\'água, como ação, solta uma nuvem de tinta de ' + m_txt(extras['tinta']['raio']) + ' de raio em volta; a área fica densamente obscurecida (ninguém enxerga dentro nem através dela, nem com visão no escuro) por 1 minuto. Depois, pode usar Disparada como ação bônus.')
            continue
        if a['name'] in ACOES_FALTA: faltam.append(ACOES_FALTA[a['name']]); continue
        w, f = ataque(a, nome)
        if f: faltam.append(f)
        if w:
            if w['id'] in [z['id'] for z in armas]: w['id'] += '2'
            armas.append(w); armas_en[a['name'].lower()] = w['id']
            if w.get('teia'): t_ = w['teia']; texto_extra.append('Teia (recarga ' + str(w['volta']) + '–6): ataque à distância (' + m_txt(w['distancia'][0]) + '/' + m_txt(w['distancia'][1]) + '); quem é atingido fica impedido pela teia. Como ação, o preso rompe a teia com um teste de Força CD ' + str(t_['cd']) + '; a teia também pode ser atacada (CA ' + str(t_['ca']) + ', ' + str(t_['pv']) + ' PV, vulnerável a fogo, imune a contundente, veneno e psíquico).')
            if w.get('gruda'): texto_extra.append('Drenar Sangue: ao acertar, gruda no alvo e não ataca mais; no começo de cada turno dela, o alvo perde ' + w['gruda']['perde'] + ' PV. Solta sozinha (gastando 1,5 m) depois de drenar ' + str(w['gruda']['max']) + ' PV ou se o alvo morrer; qualquer criatura, inclusive o alvo, pode arrancá-la com uma ação.')
            if w.get('doenca'): texto_extra.append('Doença: quem é mordido faz salvaguarda de Constituição CD ' + str(w['doenca']['cd']) + ' ou fica doente: até ser curado, só recupera PV por magia, e o máximo de PV cai ' + w['doenca']['max'] + ' a cada 24 horas (chegando a 0, morre).')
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
        if n == 'Rampage':
            m4 = re.search(r'reduces a creature to 0 hit points with a melee attack on its turn, the \w+ can take a bonus action to move up to half its speed and make an? (\w+) attack', d)
            if m4 and armas_en.get(m4.group(1)):
                extras['furia'] = {'arma': armas_en[m4.group(1)]}; w4 = next(w for w in armas if w['id'] == extras['furia']['arma'])
                texto_extra.append('Fúria Sanguinária: quando deixa uma criatura com 0 PV com um ataque corpo a corpo no próprio turno, pode, como ação bônus, andar até metade do deslocamento e atacar com ' + w4['nome'].lower() + '.')
            else: faltam.append('Fúria Sanguinária')
        if n.startswith('Relentless'):
            m3 = re.search(r'takes (\d+) damage or less that would reduce it to 0 hit points, it is reduced to 1 hit point instead', d)
            if m3: extras['implacavel'] = int(m3.group(1)); texto_extra.append('Implacável (uma vez por descanso): se ' + str(m3.group(1)) + ' de dano ou menos o deixariam com 0 PV, fica com 1.')
            else: faltam.append('Implacável')
    # Engolir (sapos): mordida contra quem ela agarra, até um tamanho; engolido fica cego e impedido, com cobertura total, e sofre ácido no começo do turno dela
    for a in x.get('actions') or []:
        if a['name'] != 'Swallow': continue
        m5 = re.search(r'makes one (\w+) attack against a (Small|Medium) or smaller target it is grappling\. If the attack hits, the target is swallowed, and the grapple ends\. The swallowed target is blinded and restrained, it has total cover against attacks and other effects outside the \w+, and it takes \d+ \((\d+d\d+)\) ([a-z]+) damage at the start of each of the \w+\'s turns\. The \w+ can have only one target swallowed at a time\.\s*If the \w+ dies, a swallowed creature is no longer restrained by it and can escape from the corpse using 5 (?:ft\.|feet) of movement, exiting prone\.', a['desc'])
        if m5 and armas_en.get(m5.group(1)):
            extras['engolir'] = {'arma': armas_en[m5.group(1)], 'tam': TAM[m5.group(2)][0], 'dano': m5.group(3), 'tipo': TIPOS[m5.group(4)]}
            texto_extra.append('Engolir (ação): mordida em quem está agarrado por ela e é ' + ('pequeno' if m5.group(2) == 'Small' else 'médio') + ' ou menor; acertando, engole: o engolido fica cego e impedido, com cobertura total contra o que vem de fora, e sofre ' + m5.group(3) + ' de ácido no começo de cada turno dela. Uma criatura engolida por vez; se ela morrer, quem foi engolido sai do corpo gastando 1,5 m e fica caído.')
        else: faltam.append('Engolir')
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
    if sp.get('burrow'): fi['escava'] = sp['burrow']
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
    dl = [m_(sp.get('walk', 0))] + [nome_sp + ' ' + m_(sp[kk]) for kk, nome_sp in (('fly', 'voo'), ('swim', 'natação'), ('climb', 'escalada'), ('burrow', 'escavação')) if sp.get(kk)]
    pre.append('Deslocamento: ' + ', '.join(dl) + '.')
    SEN = {'darkvision': 'visão no escuro', 'blindsight': 'percepção às cegas', 'tremorsense': 'sentido sísmico', 'truesight': 'visão verdadeira'}
    if sent: pre.append('Sentidos: ' + ', '.join(SEN.get(kk, kk) + ' ' + m_(v) for kk, v in sent.items()) + '.')
    if sp.get('burrow'): texto_extra.append('Escavar: cava em terra ou grama (não em calçamento, pedra, madeira ou água); debaixo da terra some do mapa, não é alvo e não faz nem sofre ataque de oportunidade; para atacar, sai numa casa livre.')
    texto = pre + texto + texto_extra
    fi['texto'] = ' '.join(t for t in texto if t)
    if faltam: fi['faltam'] = faltam
    OUT[k] = fi

# Formas do Pacto da Corrente (etapa 15): diabrete, pseudodragão, quasit e sprite, do Livro dos Monstros (também no SRD 5.1). Escritas à mão porque o recorte do
# SRD acima só tem as feras e o esqueleto. `soFamiliar`: não aparecem em "Pôr criatura"; o desenho é o marcador (a arte fica para a conversa dos sprites, decisão de 26/12)
def atrs(f, d, c, i, s, ca): return {'for': f, 'des': d, 'con': c, 'int': i, 'sab': s, 'car': ca}
def arma(i, nome, atq, dano, tipo, dist=None, **mais):
    w = {'id': i, 'nome': nome, 'ataque': atq, 'anim': 'tiro' if dist else 'corpo', 'dano': dano, 'tipo': tipo}
    if dist: w['distancia'] = dist; w['tiro'] = 'flecha'
    else: w['alcance'] = 5
    w.update(mais); return w
def pacto(k, nome, gen, classe, pv, dv, ca, desloc, voo, atr, per, armas, pp, sent, texto, **mais):
    md = lambda a: (atr[a] - 10) // 2
    p = {'atletismo': md('for'), 'acrobacia': md('des'), 'furtividade': md('des'), 'percepcao': md('sab')}; p.update(per)
    fi = {'nome': nome, 'classe': classe, 'time': 'b', 'tam': 'MI', 'pv': pv, 'dv': dv, 'ca': ca, 'desloc': desloc, 'voo': voo, 'atr': atr, 'prof': 2, 'salv': [], 'per': p,
          'armas': armas, 'sentidos': sent, 'ppSrd': pp, 'fem': gen, 'soFamiliar': 1, 'texto': texto}
    fi.update(mais); OUT[k] = fi
MAGIA_RES = 'Resistência à Magia: vantagem nas salvaguardas contra magias e efeitos mágicos.'
pacto('cr_imp', 'Diabrete', 0, 'Corruptor minúsculo (diabo) · ND 1', 10, '3d4', 13, 20, 40, atrs(6, 17, 13, 11, 12, 14), {'furtividade': 5},
      [arma('sting', 'Ferrão', 5, '1d4+3', 'perfurante', veneno={'cd': 11, 'dano': '3d6', 'tipo': 'veneno', 'metade': 1})], 11, {'darkvision': 120},
      'Deslocamento: 6 m, voo 12 m. Visão no escuro 36 m, também na escuridão mágica (Visão do Diabo). ' + MAGIA_RES + ' Resiste a frio e a ataques não mágicos de dano físico; imune a fogo, veneno e à condição envenenado. Invisibilidade (ação): até atacar ou perder a concentração. Metamorfo (rato, corvo ou aranha): o mestre narra.',
      resist=['frio'], resistNaoMagico=1, imune=['fogo', 'veneno'], imuneCond=['envenenado'], tracosR=['Resistência à Magia'], invisivelAcao=1, visaoTreva=1)
pacto('cr_pseudodragon', 'Pseudodragão', 0, 'Dragão minúsculo · ND 1/4', 7, '2d4', 13, 15, 60, atrs(6, 15, 13, 10, 12, 10), {'percepcao': 3, 'furtividade': 4},
      [arma('bite', 'Mordida', 4, '1d4+2', 'perfurante'), arma('sting', 'Ferrão', 4, '1d4+2', 'perfurante', envenena={'cd': 11, 'rod': 600, 'dormeMargem': 5})], 13, {'blindsight': 10, 'darkvision': 60},
      'Deslocamento: 4,5 m, voo 18 m. Percepção às cegas 3 m, visão no escuro 18 m. Sentidos aguçados. ' + MAGIA_RES + ' Ferrão: Constituição CD 11 ou envenenado por 1 hora; falhando por 5 ou mais, também desacordado (acorda com dano ou sacudido).',
      tracos=['agucado'], tracosR=['Resistência à Magia'])
pacto('cr_quasit', 'Quasit', 0, 'Corruptor minúsculo (demônio) · ND 1', 7, '3d4', 13, 40, 0, atrs(5, 17, 10, 7, 10, 10), {'furtividade': 5},
      [arma('claw', 'Garras', 4, '1d4+3', 'perfurante', envenena={'cd': 10, 'rod': 10, 'dano': '2d4', 'repete': 1})], 10, {'darkvision': 120},
      'Deslocamento: 12 m. Visão no escuro 36 m. ' + MAGIA_RES + ' Resiste a frio, fogo, elétrico e a ataques não mágicos de dano físico; imune a veneno e à condição envenenado. Garras: Constituição CD 10 ou 2d4 de veneno e envenenado por 1 minuto (repete no fim do turno). Susto (1/dia) e Invisibilidade (ação). Metamorfo (morcego, centopeia ou sapo): o mestre narra.',
      resist=['frio', 'fogo', 'elétrico'], resistNaoMagico=1, imune=['veneno'], imuneCond=['envenenado'], tracosR=['Resistência à Magia'], invisivelAcao=1, susto={'cd': 10}, recursos={'susto': 1}, demonio=1, nd=1)
del OUT['cr_quasit']['voo']
pacto('cr_sprite', 'Sprite', 0, 'Fada minúscula · ND 1/4', 2, '1d4', 15, 10, 40, atrs(3, 18, 10, 14, 13, 11), {'percepcao': 3, 'furtividade': 8},
      [arma('longsword', 'Espada', 2, '1', 'cortante'), arma('shortbow', 'Arco Curto', 6, '1', 'perfurante', dist=[40, 160], envenena={'cd': 10, 'rod': 10, 'dormeAte': 5})], 13, {},
      'Deslocamento: 3 m, voo 12 m. Arco Curto: Constituição CD 10 ou envenenado por 1 minuto; com 5 ou menos na salvaguarda, também desacordado (acorda com dano ou sacudido). Invisibilidade (ação): até atacar ou conjurar. Visão do Coração: o mestre narra.',
      invisivelAcao='magia')   # até atacar ou conjurar; a do diabrete e a do quasit, só até atacar
# Demônios de Invocar Demônios Menores e o zumbi de Animar Mortos (etapa 17b). Fora do SRD: Livro dos Monstros (dretch, manes, zumbi), Tomo de Mordenkainen
# (miserável abissal) e Mordenkainen Presents (demônio bocarra), conferidos no 5etools (decisão do Gabriel, 01/01/2027). Desenho: o marcador, até a arte existir
_DEM = {'resist': ['frio', 'fogo', 'elétrico'], 'imune': ['veneno'], 'demonio': 1, 'soFamiliar': 0}
pacto('cr_dretch', 'Dretch', 0, 'Corruptor pequeno (demônio) · ND 1/4', 18, '4d6', 11, 20, 0, atrs(11, 11, 12, 5, 8, 3), {},
      [arma('bite', 'Mordida', 2, '1d6', 'perfurante'), arma('claws', 'Garras', 2, '2d4', 'cortante')], 9, {'darkvision': 60},
      'Ataques Múltiplos: mordida e garras. Deslocamento: 6 m. Visão no escuro 18 m. Resiste a frio, fogo e elétrico; imune a veneno e à condição envenenado. Nuvem Fétida (1 por dia): 3 m de raio, contorna cantos, 1 minuto ou até um vento forte; quem começa o turno nela faz Constituição CD 11 ou fica envenenado até o começo do próximo turno (só uma ação ou uma ação bônus, e sem reação).',
      tam='P', multi=['bite', 'claws'], extra=2, imuneCond=['envenenado'], nuvemFetida={'cd': 11, 'raio': 10}, recursos={'nuvem': 1}, nd=0.25, **_DEM)
pacto('cr_manes', 'Manes', 0, 'Corruptor pequeno (demônio) · ND 1/8', 9, '2d6', 9, 20, 0, atrs(10, 9, 13, 3, 8, 4), {},
      [arma('claws', 'Garras', 2, '2d4', 'cortante')], 9, {'darkvision': 60},
      'Deslocamento: 6 m. Visão no escuro 18 m. Resiste a frio, fogo e elétrico; imune a veneno e às condições enfeitiçado, amedrontado e envenenado.',
      tam='P', imuneCond=['enfeitiçado', 'amedrontado', 'envenenado'], nd=0.125, **_DEM)
pacto('cr_abyssal_wretch', 'Miserável Abissal', 0, 'Corruptor médio (demônio) · ND 1/4', 18, '4d8', 11, 20, 0, atrs(9, 12, 11, 5, 8, 5), {},
      [arma('bite', 'Mordida', 3, '1d8+1', 'cortante')], 9, {'darkvision': 120},
      'Deslocamento: 6 m. Visão no escuro 36 m. Resiste a frio, fogo e elétrico; imune a veneno e às condições enfeitiçado, amedrontado e envenenado.',
      tam='M', imuneCond=['enfeitiçado', 'amedrontado', 'envenenado'], nd=0.25, **_DEM)
pacto('cr_maw_demon', 'Demônio Bocarra', 0, 'Corruptor médio (demônio) · ND 1', 33, '6d8', 13, 30, 0, atrs(14, 8, 13, 5, 8, 5), {},
      [arma('bite', 'Mordida', 4, '2d8+2', 'perfurante')], 9, {'darkvision': 60},
      'Deslocamento: 9 m. Visão no escuro 18 m. Resiste a frio, fogo e elétrico; imune a veneno e às condições enfeitiçado, amedrontado e envenenado. Vômito (volta com 6 no d6 do começo do turno): cubo de 4,5 m, Destreza CD 11 ou 2d10 de ácido e caído.',
      tam='M', imuneCond=['enfeitiçado', 'amedrontado', 'envenenado'], vomito={'cd': 11, 'dano': '2d10'}, recursos={'vomito': 1}, recargaRec={'vomito': 6}, nd=1, **_DEM)
pacto('cr_zombie', 'Zumbi', 0, 'Morto-vivo médio · ND 1/4', 22, '3d8', 8, 20, 0, atrs(13, 6, 16, 3, 6, 5), {},
      [arma('slam', 'Pancada', 3, '1d6+1', 'contundente')], 8, {'darkvision': 60},
      'Deslocamento: 6 m. Visão no escuro 18 m. Imune a veneno e à condição envenenado. Fortitude de Morto-Vivo: caindo a 0 PV (sem ser por dano radiante ou acerto crítico), faz Constituição (CD 5 + o dano) e, passando, fica com 1 PV.',
      tam='M', mortoVivo=1, fortitude=1, salv=['sab'], imune=['veneno'], imuneCond=['envenenado'], soFamiliar=0, nd=0.25)
prontas = [k for k in OUT if 'faltam' not in OUT[k]]
js = ('/* GERADO por gera_criaturas.py a partir do SRD 5.1 (srd/monstros_srd.json): não edite à mão.\n'
      '   Fichas das feras até ND 2 e do esqueleto; as que têm `faltam` ainda não entram no combate. */\n'
      'var CRIATURAS = ' + json.dumps(OUT, ensure_ascii=False, separators=(',', ':')) + ';\n'
      "(function () { var R = typeof R5 !== 'undefined' ? R5 : require('./regras.js');\n"
      ' Object.keys(CRIATURAS).forEach(function (k) { var f = CRIATURAS[k]; f.id = k; f.salvBonus = {}; R.ATR.forEach(function (a) { f.salvBonus[a] = R.mod(f.atr[a]) + (f.salv.indexOf(a) >= 0 ? f.prof : 0) });\n'
      "  f.ini = R.mod(f.atr.des); f.pp = 10 + (f.per.percepcao || 0) }); R.CRIATURAS = CRIATURAS })();\n"
      "if (typeof module !== 'undefined') module.exports = CRIATURAS;\n")
open('/tmp/vila/criaturas.js', 'w').write(js)
print(len(OUT), 'criaturas,', len(prontas), 'prontas para o combate')
for k in OUT:
    if 'faltam' in OUT[k]: print('  falta', OUT[k]['nome'], ':', '; '.join(OUT[k]['faltam']))
