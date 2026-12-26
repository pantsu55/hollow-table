# Mesa de som (teste)

Página para o Gabriel ouvir e escolher os sons do Hollow Table antes de irem para o app. Pedido de 26/12/2026: ele não
está satisfeito com o som do app, principalmente ambientes e efeitos, e quis testar os sons do Atlas VTT.

- Prévia: "Sons do Hollow Table", https://claude.ai/artifact/PgEhMqUmPpX3sAPxDAr5bw (atualize essa mesma, não crie outra).
- Nada daqui está no app. Só vai para o `main` com o ok dele.

## O que o Atlas tem de som

Seis ambientes (CC0) e umas 45 horas de música de Vindsvept e Scott Buckley (CC BY 4.0). Efeitos de cena, nenhum. A
licença dos sons é separada da do código dele (AGPL, que não usamos). O resto dos ambientes e todos os efeitos vêm de
gravações CC0 do Freesound. A lista com autor e página de cada som está em `creditos.json`.

## Como funciona

- **Clima** (`pagina/climas.js`): camadas. `s` é um laço contínuo; `d` é detalhe, um efeito tocado ao acaso a cada tantos
  segundos, com distância e lado sorteados. `vivo` marca bicho e gente. `dentro` diz se é ar livre, casa ou subterrâneo.
- **Motor** (`pagina/som.js`, objeto `Som`): troca de clima sem cortar o que os dois têm em comum; eco do lugar gerado por
  código; tempo lá fora (dentro de casa chega abafado); tensão (bichos e gente se calam e sobe um fundo grave); falando;
  silêncio que traz tudo de volta; trilha com emenda de uma música na outra.
- **Efeitos** (`pagina/efeitos.js`): cada um tem de uma a cinco variações no mesmo arquivo; o app sorteia sem repetir a última.
- **Laços sem emenda**: o arquivo tem 1 s a mais, igual ao começo, e o app repete de 0,5 s até 0,5 s + duração. Assim o
  atraso que o MP3 põe no começo não aparece.
- **Volumes**: ambientes em −24 LUFS (noites em −28), efeitos com auge em −17, músicas em −20.

## Votos dele

Ficam no banco da própria página. Leia com `db_list`: coleção `votos` (id `clima-…`, `amb-…`, `fx-<nome>-<variação>`, `mus-…`;
`v` 1 = gostei, −1 = trocar), `ajustes` (volume que ele mudou em cada clima, 50 = como veio) e `recados/geral` (texto livre).
Não mude os ids: os votos já dados precisam continuar valendo. Se trocar a gravação de um som reprovado, apague o voto antigo.

## Refazer ou trocar um som

1. Escolha a gravação (CC0) e anote o número dela em `ferramentas/receita.py`, com começo e fim. Ponha em `creditos.json`.
2. `python3 ferramentas/baixar.py BRUTOS` baixa as gravações de origem (com números no fim, só essas).
3. `python3 ferramentas/fazer.py BRUTOS/bruto PRONTA/sons nome` corta, nivela e grava; `python3 ferramentas/musicas.py BRUTOS
   PRONTA/sons/musica` faz as músicas. Copie antes o `medidas.json` daqui para `PRONTA/sons/`, e de volta no fim.
4. `python3 montar.py PRONTA` monta a página; `python3 teste.py PRONTA` testa (laços, efeitos, climas, votos, telas).

Precisa de ffmpeg, numpy, scipy, matplotlib e Playwright. O Claude não ouve: a escolha foi por nota e número de
downloads no Freesound, espectrograma, medida de volume e um classificador de sons (YAMNet) para achar carro, avião ou
música ao fundo. Quem decide se ficou bom é o Gabriel.

## Para levar ao app, depois do ok

- Os sons aprovados viram uma biblioteca pronta, igual para todas as aventuras, sem precisar subir arquivo.
- `som.js` entra no lugar do som atual do `index.html` e do `tv.html` (etapas A1, A3, A4 e A10 do plano saem juntas).
- Falta decidir onde guardar os arquivos: uns 55 MB de ambientes e efeitos, mais as músicas escolhidas.
