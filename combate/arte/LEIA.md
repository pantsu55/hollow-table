# Arte das criaturas (fontes)

- `corvo_folha.png` + `corvo_meta.json`: o corvo como saiu do PixelLab em 16/12/2026 (personagem 9ff84b1f-473f-44ab-ba75-0d8cf6a91741, estilo do Goblin pequeno, 36x36, vista de cima), no formato de `sheets.json`: quadros de 64x64, pés na linha 49; linhas parado, voando, bicada, dano e caído, de frente (DL) e de costas (UL).
- `corvo_folha_p.png` + `corvo_meta_p.json`: a mesma folha reduzida a 2/3 por `reduz.py`, que é a que está no jogo (`cr_raven` em `sheets.json`). O Gabriel aprovou a arte e pediu o corvo menor.

## Familiares (etapa 7, Encontrar Familiar)
- `familiares.py`: monta as folhas dos familiares (gato, coruja, morcego, sapo, rato, aranha, lagarto, polvo e cavalo-marinho) para `sheets.json`, a partir das animações do PixelLab (personagens 36x36, vista de cima, estilo do corvo; ids no plano do projeto). O método de extração e os fatores de redução estão no README.
- `familiares_montagem.py`: o roteiro usado em 20/12/2026 (blobs do workbench, alvo em px por criatura).
- `folhas/*.png`: as folhas montadas (64x64 por quadro, pés na linha 49), como estão no jogo.
