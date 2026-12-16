# Arte ainda não ligada ao jogo

- `corvo_folha.png` + `corvo_meta.json`: o corvo (familiar e Corvo do SRD), feito no PixelLab em 16/12/2026 com o ok do Gabriel
  (personagem 9ff84b1f-473f-44ab-ba75-0d8cf6a91741, estilo do Goblin pequeno, 36x36, vista de cima).
  Folha no formato de `sheets.json` (quadros de 64x64, pés na linha 49; linhas parado, andando/voando, ataque (bicada), dano, caído; DL e UL).
  Para ligar depois da aprovação: entrada `cr_raven` em `sheets.json` com `src` = a PNG em data URL e o resto do `corvo_meta.json`
  (`poeCriatura` usa `FOLHAS[id]` quando existe, no lugar do marcador provisório).
