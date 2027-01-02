"""Bateria de regressão do combate: roda todos os cenários e diz se pode publicar.
Uso: python3 /tmp/vila/bateria.py   (monte antes com python3 /tmp/vila/montar_pagina.py)
Termina com 'bateria ok' ou 'bateria FALHOU: ...'. Nada é publicado nem marcado Feita com falha."""
import subprocess, sys
TESTES = ['c_toque', 'c_bg3a', 'c_bg3b', 'c_bg3c', 'c_bg3d', 'c_fogo', 'c_fogopassa', 'c_bencao', 'c_final',
          'c_ui', 'c_ui2', 'c_giro', 'c_zoom', 'c_arvore', 'c_esc1', 'c_esc2', 'c_esc3', 'c_esc7', 'c_esc9',
          'c_batalha', 'c_esc_stress']
TESTES += ['c_trocar', 'c_fichas', 'c_fichas_batalha', 'c_alcance', 'c_condicoes', 'c_efeitos', 'c_areas', 'c_mesa']
TESTES += ['c_agarrar', 'c_empurrar', 'c_saltar', 'c_ajudar', 'c_preparar', 'c_duasarmas', 'c_arremesso', 'c_desarmado',
           'c_objeto', 'c_cobertura', 'c_queda']
TESTES += ['c_reacoes', 'c_momentos', 'c_preparar_area', 'c_criaturas', 'c_criaturas_regras', 'c_maos', 'c_investida']
TESTES += ['c_formacao', 'c_formacao_tela', 'c_miniatura']   # etapa 5b: preparação e bonecos montados com as peças do app
TESTES += ['c_surpresa', 'c_formacao_surpresa']   # etapa 17: Surpresa marcada na preparação
TESTES += ['c_luz', 'c_tempo']   # etapa 5c: luz e escuridão, tempo
TESTES += ['c_truques1', 'c_truques2', 'c_truques3', 'c_truques4', 'c_truques5']   # etapa 6: truques
TESTES += ['c_inicio_tela', 'c_mapa_etapa6']   # tela inicial e mapas de teste (um por etapa)
TESTES += ['c_magias1', 'c_magias2', 'c_mapa_etapa7', 'c_mapa_etapa7_tela']   # etapa 7: magias de 1º círculo e espaço maior
TESTES += ['c_ajustes1', 'c_jogada', 'c_magias3', 'c_magias4', 'c_magias5', 'c_reacao_circulo_tela', 'c_magias6', 'c_caos_tela', 'c_catapulta', 'c_magias7']   # ajustes pedidos pelo Gabriel em 14/12/2026 (registro, card da magia, confirmação, efeitos)
TESTES += ['c_magias8', 'c_magias8_tela', 'c_magias9', 'c_magias9_tela', 'c_magias10', 'c_magias11', 'c_magias11_tela']   # etapa 7, 7ª e 8ª partes: Comando, Santuário, Spray de Cores, Amizade Animal, Salto, Proteção, Duelo Compelido, Bom Fruto, Elo Bestial, Detectar Magia, Detectar o Bem e o Mal, Criar ou Destruir Água
TESTES += ['c_magias12', 'c_magias13', 'c_mapa_etapa7_imagem', 'c_mapa_etapa7_corvo']   # etapa 7, 10ª e 11ª partes: Imagem Silenciosa e Servo Invisível; arte do corvo
TESTES += ['c_mapa_etapa7f_formacao']   # etapa 7, 12ª parte: Armadilha (preparação com pergunta ao mestre, gatilho, Arcanismo)
TESTES += ['c_mapa_etapa7g_formacao']   # etapa 7, 13ª parte: Encontrar Familiar (forma na preparação, turno próprio, toque pelo familiar)
TESTES += ['c_mapa_etapa8a', 'c_mapa_etapa8a_tela']   # etapa 8, 1ª parte: Raio Ardente, Flecha Ácida, Despedaçar, Chamuscador, Bolas de Neve, Cegueira/Surdez, Imobilizar Pessoa
TESTES += ['c_mapa_etapa8b', 'c_mapa_etapa8b_tela', 'c_invisiveis', 'c_invisiveis_tela', 'c_mapa_etapa8c', 'c_mapa_etapa8c_tela', 'c_mapa_etapa8d', 'c_mapa_etapa8d_tela', 'c_mapa_etapa8e', 'c_mapa_etapa8e_tela', 'c_mapa_etapa8f', 'c_mapa_etapa8f_tela', 'c_mapa_etapa8f_revisao', 'c_mapa_etapa8g', 'c_mapa_etapa8g_tela', 'c_mapa_etapa8g_revisao', 'c_mapa_etapa8h', 'c_mapa_etapa8h_tela', 'c_mapa_etapa8h_revisao', 'c_mapa_etapa8i', 'c_mapa_etapa8i_tela', 'c_mapa_etapa8i_revisao', 'c_mapa_etapa8j', 'c_mapa_etapa8j_tela', 'c_mapa_etapa8k', 'c_mapa_etapa8k_tela', 'c_mapa_etapa8k_revisao', 'c_mapa_etapa8l', 'c_mapa_etapa8l_tela', 'c_mapa_etapa8m', 'c_mapa_etapa8m_tela', 'c_mapa_etapa8n', 'c_mapa_etapa8n_tela', 'c_mapa_etapa8o', 'c_mapa_etapa8o_tela', 'c_mapa_etapa8o_revisao']   # etapa 8, da 2ª parte em diante (um mapa por parte; os _revisao são os achados da revisão do Opus)
TESTES += ['c_mapa_etapa9a', 'c_mapa_etapa9a_tela', 'c_mapa_etapa9b', 'c_mapa_etapa9b_tela', 'c_mapa_etapa9b_revisao', 'c_mapa_etapa9c', 'c_mapa_etapa9c_tela', 'c_mapa_etapa9d', 'c_mapa_etapa9d_tela', 'c_mapa_etapa9e', 'c_mapa_etapa9e_tela', 'c_mapa_etapa9f', 'c_mapa_etapa9f_tela', 'c_mapa_etapa9g', 'c_mapa_etapa9g_tela', 'c_mapa_etapa9h', 'c_mapa_etapa9h_tela', 'c_mapa_etapa9i', 'c_mapa_etapa9i_tela', 'c_mapa_etapa9g_raio']   # etapa 9: magias de 3º círculo
TESTES += ['c_mapa_etapa10a', 'c_mapa_etapa10a_tela', 'c_mapa_etapa10b', 'c_mapa_etapa10b_tela']   # etapa 10: Guerreiro e Bárbaro
TESTES += ['c_mapa_etapa10c', 'c_mapa_etapa10c_tela']
TESTES += ['c_mapa_etapa10d', 'c_mapa_etapa10d_tela', 'c_mapa_etapa10d_revisao']
TESTES += ['c_mapa_etapa10e', 'c_mapa_etapa10e_tela', 'c_mapa_etapa10e_revisao']
TESTES += ['c_mapa_etapa10f', 'c_mapa_etapa10f_tela', 'c_mapa_etapa10f_revisao']
TESTES += ['c_mapa_etapa10g', 'c_mapa_etapa10g_tela', 'c_mapa_etapa10g_revisao']
TESTES += ['c_mapa_etapa11a', 'c_mapa_etapa11a_tela', 'c_mapa_etapa11a_revisao']
TESTES += ['c_mapa_etapa11b', 'c_mapa_etapa11b_tela', 'c_mapa_etapa11b_revisao']
TESTES += ['c_mapa_etapa11c', 'c_mapa_etapa11c_tela', 'c_mapa_etapa11c_revisao']
TESTES += ['c_mapa_etapa12a', 'c_mapa_etapa12a_tela', 'c_mapa_etapa12a_revisao']
TESTES += ['c_mapa_etapa12b', 'c_mapa_etapa12b_tela', 'c_mapa_etapa12b_revisao']
TESTES += ['c_mapa_etapa12c', 'c_mapa_etapa12c_tela', 'c_mapa_etapa12c_revisao']
TESTES += ['c_mapa_etapa12d', 'c_mapa_etapa12d_tela', 'c_mapa_etapa12d_revisao']
TESTES += ['c_mapa_etapa8f_decisoes', 'c_mapa_etapa8f_decisoes_tela']
TESTES += ['c_mapa_etapa13a', 'c_mapa_etapa13a_tela', 'c_mapa_etapa13a_revisao']
TESTES += ['c_mapa_etapa14a', 'c_mapa_etapa14a_tela', 'c_mapa_etapa14a_revisao']
TESTES += ['c_mapa_etapa15a', 'c_mapa_etapa15a_tela', 'c_mapa_etapa15a_revisao']
TESTES += ['c_mapa_etapa15b', 'c_mapa_etapa15b_formacao', 'c_mapa_etapa15b_tela', 'c_mapa_etapa15b_revisao']
TESTES += ['c_mapa_etapa16a', 'c_mapa_etapa16a_tela', 'c_mapa_etapa16a_revisao','c_mapa_etapa17a_revisao','c_mapa_etapa17b_revisao','c_mapa_etapa17c_revisao','c_mapa_etapa17d','c_mapa_etapa17d_tela','c_mapa_etapa17e','c_mapa_etapa17e_tela','c_mapa_etapa17e_revisao']
TESTES += ['c_mapa_etapa17a', 'c_mapa_etapa17a_tela']
TESTES += ['c_mapa_etapa17b', 'c_mapa_etapa17b_tela']
TESTES += ['c_mapa_etapa17c', 'c_mapa_etapa17c_tela']
TESTES += ['c_mapa_etapa17g_formacao', 'c_mapa_etapa17g_formacao_revisao', 'c_formacao_drake', 'c_trocar_revisao', 'c_previa_magia', 'c_mapa_etapa17f_formacao', 'c_mapa_etapa7f_formacao_talento', 'c_herois']   # etapa 17b (decisões de dezembro), a troca no meio da batalha e a chance das magias de ataque; Surpresa no mapa próprio, Armadilha pelo talento, heróis de exemplo
TESTES += ['c_mapa_etapa17h', 'c_mapa_etapa17h_tela', 'c_mapa_etapa17h_revisao', 'c_piscar']   # etapa 17b, magias (2ª parte): Revivificar, Piscar, Forma Gasosa, Inimigos por Todos os Lados
TESTES += ['c_mapa_etapa17i', 'c_mapa_etapa17i_tela', 'c_mapa_etapa17i_revisao', 'c_muralhas']   # etapa 17b, magias (3ª parte): Muralhas de Vento, Água (e o gelo dela) e Areia; c_muralhas roda na vila (barris, casas, rio)
TESTES += ['c_mapa_etapa17j', 'c_mapa_etapa17j_tela', 'c_mapa_etapa17j_revisao']   # etapa 17b, invocações (1ª parte): Invocar Fada, Morto-Vivo e Cria das Sombras
TESTES += ['c_mapa_etapa17k', 'c_mapa_etapa17k_tela', 'c_mapa_etapa17k_revisao']   # etapa 17b, invocações (2ª parte): Conjurar Animais; a Muralha de Água molha e conduz
TESTES += ['c_mapa_etapa17l', 'c_mapa_etapa17l_formacao', 'c_mapa_etapa17l_formacao_tela']   # etapa 17b, invocações (3ª parte): Invocar Demônios Menores e Animar Mortos
TESTES += ['c_criaturas3', 'c_engolir', 'c_natacao', 'c_escavar']   # etapa 5 (criaturas): Fúria Sanguinária, doença, a teia da aranha, estirge, Engolir, natação e escavar. Tinham ficado fora da lista (31/12/2026)
TESTES += ['c_objetos', 'c_muros_forma', 'c_mapa_etapa17l_formacao_selos', 'c_rochas', 'c_mato']   # etapa 17b: objetos, formas das muralhas, glifo e círculo, fundir-se às rochas, ampliar plantas
extra = [t for t in sys.argv[1:] if t not in TESTES]  # cenários novos da etapa (nomes sem .py)
falhas = []
# contas das fichas, sem navegador: os 5 heróis e todas as combinações de raça, classe, subclasse e nível
for nd in ('t_fichas', 't_blocos'):
    p = subprocess.run(['node', '/tmp/vila/%s.js' % nd], capture_output=True, text=True)
    print(('OK      ' if p.returncode == 0 else 'FALHOU  ') + nd + ' (node)')
    if p.returncode:
        falhas.append(nd); print((p.stdout + p.stderr)[:1500])
for t in TESTES + extra:
    try:
        p = subprocess.run(['python3', '/tmp/vila/teste.py', '/tmp/vila/teste.html', '/tmp/vila/ui/b_%s.png' % t,
                            '/tmp/vila/%s.py' % t], capture_output=True, text=True, timeout=1200)
        out, rc = p.stdout + p.stderr, p.returncode
    except subprocess.TimeoutExpired:
        out, rc = 'travou (tempo esgotado)', 1
    ruins = [l for l in out.splitlines() if 'GPU stall' not in l and
             (l.startswith('ERR ') or l.startswith('error ') or 'Traceback' in l or 'travou' in l)]
    ok = not ruins and rc == 0
    print(('OK      ' if ok else 'FALHOU  ') + t)
    if not ok:
        falhas.append(t)
        for l in ruins[:6]: print('        ' + l[:200])
print('bateria ok' if not falhas else 'bateria FALHOU: ' + ', '.join(falhas))
sys.exit(1 if falhas else 0)
