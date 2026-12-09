# Combate tático (prévia "Batalha na Vila")

Fontes da prévia do combate tático do Hollow Table. Este ramo (`combate`) é separado do app: o GitHub Pages publica só o `main`, então nada daqui vai ao ar sem um merge aprovado pelo Gabriel.

- Plano, etapas e andamento: documento "Combate tático — plano até o nível 5" (Claude Docs).
- Prévia publicada: artefato "Batalha na Vila".

## Montar e testar

Os scripts esperam as fontes em `/tmp/vila`:

```
mkdir -p /tmp/vila && cp -r combate/. /tmp/vila/
python3 /tmp/vila/montar_pagina.py          # gera /tmp/vila/index.html (e teste.html)
python3 /tmp/vila/teste.py /tmp/vila/teste.html /tmp/vila/ui/x.png /tmp/vila/c_batalha.py
```

`teste.py` usa Playwright com SwiftShader (tela 1200x900); `foto.py` aceita largura, altura e modo de toque.

## Arquivos

- `casca.html`: a página (estilos, painéis, menu, opções); `montar_pagina.py` embute fontes, sprites, efeitos e scripts.
- `regras.js`: regras de D&D 5e (2014) e as fichas de exemplo; `jogo.js`: o jogo (turnos, menu, mapa, IA, câmera).
- `original.html`: o motor do mapa (three.js r128); `folhas.js` + `sheets.json`: sprites; `fx/`: efeitos; `icones.js`: ícones.
- `c_*.py`: cenários de teste.
