# Guia do app para as rodadas (ramo `app`)

Este ramo guarda as **melhorias do app** do plano "Combate tático — plano até o nível 5", aba **Melhorias do app**
(Claude Docs: https://claude.ai/artifact/Fv1yYkvF1Gh1ti7GYfG5U2). O app no ar é o ramo `main` (GitHub Pages).
Nada daqui vai ao ar sem o Gabriel aprovar.

## Ramos

- `app`: o `main` mais esta pasta `dev/` (guia e testes). Ao começar uma rodada do app:
  `git fetch && git checkout app && git merge origin/main && git push`. Conflito: não force; descreva no Andamento.
- Cada etapa num ramo próprio, `app-a1`, `app-a2`…, criado a partir do `app`. Se a etapa depende de outra que ainda
  não foi publicada (coluna "Depende de" na tabela), crie a partir do ramo dela e diga isso no Andamento.
- Desde 26/12/2026 as melhorias do app são feitas com o Gabriel, na conversa do projeto, nunca por rodada automática.
  Publicação e migração no banco, só com o ok dele (abaixo).
- `sons`: o teste da nova mesa de som (pasta `mesa-de-som/`, guia em `mesa-de-som/LEIA.md`). `mapas`: o construtor de mapas.

## Mapa do código

- `index.html` (app do Mestre: Preparar, Mesa, Jogo). Um script só, dentro de `(function () { … })()`; seções marcadas
  com `/* ---------- nome ---------- */`.
  - Aventura e cena: `blankScene` (campos da cena: notes, tracks, combos, cues, images, countdown, foes, fear, vol),
    `sceneFrom`/`sceneSnap`, `save`/`saveLocal` (localStorage e depois a nuvem por `sbDirty`).
    Campo novo na cena: inclua em `blankScene`, `sceneFrom` e `sceneSnap`, com valor padrão para cenas antigas.
  - Biblioteca (`LIBR`): `libAdd`, `libDecode`, créditos em `cred` (Tabletop Audio, Freesound). Arquivos vão para o
    Supabase Storage; a lista vai junto com os dados do Mestre.
  - Som: `ensure()` monta o grafo (`ctx`, `master`, `ambBus`, `fxBus`); sons sintetizados da aventura de exemplo
    (`buildRain`, `buildWind`…); `playFx`, `startAmb`/`stopAmb`/`toggleAmb`; `normGain` (nivelamento atual, por RMS);
    `setTalking` (botão Falando: abaixa ambientes e o Spotify); `stopAll` (chamado ao trocar de cena);
    `fadeSec` (Transição dos ambientes, em Configurações).
  - Combos (`S.combos`): ligam e desligam vários sons de uma vez. Sons dentro das notas: `[[Nome]]` (`CUE_RE`,
    `cueRef`, `notesHtml`). O texto das notas passa por `rich()` (parágrafos, listas com "- ", **negrito**, *itálico*).
  - TV: `tvUp`, `tvSound`, `tvSend`; `tvGive`/`tvTake` passam os ambientes de um aparelho para o outro sem parar a cena.
  - Rolagens do Mestre: `rollX(txt)` entende `2d6+3`, `d20`, `4d6kh3`; `foeRoll`; histórico da mesa (tabela `rolls`).
  - Medo (`fearOn`) e contagem (`S.countdown`) no rodapé (`renderDock`). Spotify (PKCE + Web API) e links do YouTube.
- `tv.html` (tela da mesa). Toca efeitos pelo Web Audio (plano B por `<audio>`) e ambientes por streaming em pedaços,
  com nivelamento próprio igual ao do Mestre. Recebe do Mestre as mensagens `amb`, `fx`, `stop`, `talk`, `lvl`, `vol`,
  `show`, `view`, `mv`, `party`, `sptok`, `sync`, `test`, `tv`, `who`, `bye`, `mpk`, `mpt`. Exige login.
- `canal.js`: canal ao vivo Mestre ↔ TV (Supabase Realtime, broadcast).
- `jogar.html` (app do jogador): abas Ficha, Mochila, Memória, Jogo, Anotações e Dados (o Mestre vê Fichas e Mochilas).
  As rolagens vão para a tabela `rolls`; o Mestre as recebe como aviso e em Rolagens.
- `mapa.js`: mapa da mesa (grade, miniaturas, objetos, régua, névoa e combate com iniciativa). Usado pelo Mestre e pelos
  jogadores. O combate fica em `fight` (`on`, `phase`, `list`, `turn`, `round`); `fightSnd` toca o som de início.
- `sons/`: sons gravados do mapa (créditos em `sons/CREDITOS.txt`).
- `supabase/migrations`: SQL das tabelas (campaigns, docs, pdocs, items, maps, map_objs, combats, rolls, shows,
  presence, members…), todas com RLS. `dev/banco/` (só no ramo app) tem a receita para montar a estrutura num banco novo;
  veja o LEIA.md de lá.

## Desenho (redesenho de 12/2026, no ar desde a 0.99.26)

- `estilo.css` é a base das três páginas: fontes (em `fontes/`, sem Google Fonts), paletas, avisos, barras de vida. O `?v=` é o número da versão, igual nas quatro páginas.
- Regra da cor: `--active` cheia só no que está ligado ou na mesa agora e no botão principal. Seleção é neutra (`--fg` ou `--surface-3`).
- Títulos em Cinzel (`--font-display`), resto em Atkinson Next. Brilho só no que está ligado ou é o momento atual. Texto a partir de 13 px, toque de 44 px.
- A cena é uma página de momentos (`S.notes`); Preparar e Narrar mostram a mesma página. No texto: `[[Nome do som, clima ou música]]`, `[[Imagem: legenda]]`, `[[Adversário: nome]]`, `[[Mapa]]`, e `> ` para ler em voz alta. Linha só com `[[…]]` vira cartão.
- À direita: a mesa agora (Narrar) ou a estante (Preparar). O que não está em nenhum momento aparece no fim da página, então aventura antiga abre sem conversão.
- Mestre: `renderPrep`, `renderMesa` (Narrar) e `renderJogo` (Mapa, `mesaView === 'jogo'`).
- Jogador: a ficha tem o modo de jogo (`playDH`, `play5e`, `playG`) e o de edição (`shEdit`).
- `dev/falso.js` + `dev/falso-dados.js` são um banco falso dentro do navegador (login, tabelas, arquivos, TV).
  `python3 dev/telas.py . pasta` fotografa todas as telas; `python3 dev/t_visual.py .` testa o que mudou de comportamento.
  `python3 dev/previa.py pasta raiz-antiga` monta a prévia com o antes e o depois (raiz-antiga = uma cópia do ramo `app`).

## Armadilhas conhecidas

- **Som em dois lugares.** Tudo que mexe em som precisa funcionar no aparelho do Mestre e na TV (com "Som na TV" ligado):
  mesmo volume, mesmas transições, mesmo eco. Mensagem nova para a TV: a TV antiga ignora tipo que não conhece.
- **iPad.** Ambientes longos tocam direto do arquivo, sem decodificar tudo na memória (decodificar trava o iPad). Medir o
  volume de arquivo grande: no envio pelo PC, ou só um trecho. Áudio só começa depois de um toque.
- **Spotify não passa pelo Web Audio**: não ganha eco nem transição; o Falando abaixa pelo volume da API, e o iPad às
  vezes recusa.
- **`[[Nome]]` já é botão de som** nas notas. Sintaxe nova precisa ser diferente.
- **Cache.** Mudou `mapa.js`, `canal.js` ou `lembrancas.js`: suba o `?v=` deles nas páginas que os usam (`index.html`, `tv.html`, `jogar.html`).
- **`lembrancas.js`** só aparece se o banco tiver o histórico das memórias (tabela `mem_versoes`). Sem a migração, o app funciona como antes.
- **Excluir a mesa** passa pela função `memoria_excluir_mesa` do banco (mesa e histórico numa transação só); as imagens saem depois, pela lista de `memoria_limpeza`. Nunca apague imagem antes de o banco confirmar.
- **Versão** (`APP_VER` em `index.html`, `tactics.js?v=` em `jogar.html` e `estilo.css?v=` nas quatro páginas) só muda na publicação. Nunca 1.00.
- **Banco de produção.** Os dados do Gabriel e dos jogadores estão no Supabase de verdade. Migração só aditiva (tabela ou
  coluna nova), com RLS, escrita em `supabase/migrations` no ramo da etapa e aplicada só na publicação aprovada.
  Nunca apague dados. Nunca use a chave service_role nem a senha do banco.
- **O que já existe continua igual.** Tudo novo começa desligado ou opcional; o jeito atual de usar não muda sem o ok do
  Gabriel. Nada de redesenhar telas: reaproveite as classes e componentes que já existem (tema escuro arcano).
- Na Mesa do iPad (1180 px), nomes longos de efeito espremem a duração ("Porta rangendo 1,8 s" corta). Se mexer
  nesses cartões, conserte.

## Testes

- Daqui não se alcança o Supabase nem sites de fora (só GitHub e pacotes). O app do Mestre abre no **modo local**:
  "Continuar sem entrar" → "Continuar em Os Sinos de Sinoeira" → Mesa. A aventura de exemplo tem sons sintetizados.
  `dev/local.py` faz isso (`servidor`, `abrir_mesa`).
- Sempre: `python3 dev/fumaca.py .` tem que terminar com **fumaça ok** (Mesa, TV e jogador nos tamanhos de uso).
- Cada item novo ganha um cenário `dev/t_<nome>.py` (modelo: `dev/t_exemplo.py`) que exercita o item e falha quando
  algo dá errado. Confira as fotos em 1200×900, 1180×820 e 390×844, e a TV em 1920×1080.
- Para testar por dentro, exponha o necessário em `window.__HT` (Mestre) ou `window.__TV` (TV) **só** quando a página
  abre em `127.0.0.1`/`localhost` com `?teste=1`. A TV exige login: o gancho de teste pode pular o login e receber
  mensagens falsas, nunca fora de `localhost`.
- O que não dá para testar daqui (Supabase, TV de verdade, iPad, Spotify): escreva no resumo o que o Gabriel confere.

## Publicação (só com aprovação, na conversa do projeto)

1. A rodada termina a etapa no ramo dela, marca **Pronta para aprovar** e escreve no Andamento o que mudou e o que testar.
   Aqui a rodada para: ela não publica nada.
2. O Gabriel aprova na conversa do projeto (ou marca **Aprovada** no plano e avisa lá). Nenhuma rodada marca Aprovada.
3. Na conversa do projeto, com o ok dele: merge do ramo da etapa no `main`; `APP_VER` +0.00.01 e o mesmo número no
   `tactics.js?v=` do `jogar.html` e no `estilo.css?v=` das quatro páginas; `?v=` de `mapa.js`/`canal.js` e `CR_VER` (em
   `jogar.html`, para `criador*.js`) se mudaram; a pasta `dev/` não vai para o `main`; migrações da etapa aplicadas no
   Supabase; `python3 dev/fumaca.py .` ok; push no `main`. Depois: merge do `main` no `app` (confira que `git diff --stat main app -- . ':!dev'`
   sai vazio), Situação **Publicada**, uma linha no Andamento com a versão.
4. Etapa que depende de outra não publicada só sai junto com ela, e as duas precisam estar aprovadas.

## Músicas (etapa A10)

- A rodada baixa as faixas sozinha; o Gabriel não envia nada à mão. Ele liberou `www.scottbuckley.com.au`,
  `scottbuckley.com.au` e `vindsvept.se` nos Sites permitidos do claude.ai em 11/12/2026. Se mesmo assim vierem
  bloqueados, faça o resto da A10 (listas, transição, climas, TV) com arquivos de teste e avise no Andamento.
- **Scott Buckley** (licença CC BY 4.0): cada faixa tem uma página em `https://www.scottbuckley.com.au/library/<nome>/`
  com link direto para o MP3 (`/library/wp-content/uploads/…`). Crédito pedido:
  `'<Título>' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au`.
- **Vindsvept** (licença CC BY 4.0; crédito `<Título> by Vindsvept – released under CC-BY 4.0`): só algumas faixas têm
  MP3 direto em `vindsvept.se`. O resto está no Bandcamp, que não dá para baixar sozinho; essas seguem pelo Spotify e
  pelo YouTube, como hoje.
- Escolha uma seleção por clima (taverna, viagem, combate, mistério, terror), não a biblioteca inteira, e guarde onde o
  app toque pelo Web Audio sem bloqueio (mesma origem do app ou o Storage do Supabase), em MP3 ou AAC.

## Referências do Atlas VTT (só ideias)

As melhorias vieram do Atlas VTT (plugin do Obsidian). O código dele é AGPL-3.0: **não copie código nem arquivos**,
escreva do jeito do Hollow Table. Exceção pedida pelo Gabriel em 26/12/2026: os sons que ele oferece têm licença própria e
podem ser usados, com crédito: seis ambientes (CC0) e as músicas de Vindsvept e Scott Buckley (CC BY 4.0). O som do
cronômetro dele é AGPL e não entra. Documentação: https://atlas-vtt.dev/docs. O que vale saber:

- **Clima (mood)**: mistura salva com nome, cor, música e até oito ambientes, cada um com volume e eco. Ao trocar, o que
  os dois climas têm em comum continua sem corte; transição de 4 s entre faixas de música. "Parar tudo" vira
  "Trazer de volta". Clima pode tocar ao abrir a cena ou ao começar o combate; no fim da luta volta o som de antes;
  clima tocado à mão vale até a próxima cena ou luta.
- **Eco**: espaços Sala, Salão, Caverna e Catedral, gerados por código (ruído com decaimento, sem arquivo). Referência
  de cauda (RT60): 0,7 s, 2,1 s, 3 s e 4,5 s; a cauda escurece ao morrer. O eco só existe enquanto algum som usa.
- **Volume igualado**: altura percebida medida pela norma ITU-R BS.1770 (LUFS), alvo perto de −20 LUFS sem deixar o pico
  passar de −1 dB, com ajuste fino por som.
- **Clima visual**: chuva, neve, brasas, tempestade de areia, nuvens e névoa; vento com direção e força; densidade; salvo
  na cena; aparece para os jogadores.
- **Tabelas aleatórias**: primeira coluna com os números (d6, d20, d100, faixas como 1–2 ou 01–05, 00 = 100) ou coluna de
  peso; célula que aponta para outra tabela rola ela também; geradores com partes travadas; item sorteado aparece para
  os jogadores ou vai para o inventário de um deles.
- **Missões**: Oculta, Conhecida, Ativa, Concluída, Falhou; principal ou secundária; os jogadores veem as não ocultas.
