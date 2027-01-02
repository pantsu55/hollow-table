# Dados do SRD 5.1

`monstros_srd.json` é um recorte (feras até ND 2 e o esqueleto) do `monsters.json` do pacote npm `dnd5-srd` 1.0.0
(licença MIT, Adrian Padua), que reproduz o System Reference Document 5.1 da Wizards of the Coast (OGL 1.0a / CC-BY-4.0).
`gera_criaturas.py` traduz esse recorte para `criaturas.js`; não edite `criaturas.js` à mão.
As oito feras de ND 2 entraram em 01/01/2027, para o Conjurar Animais. O pacote traz CA 15 no alce gigante; o livro diz 14, e o recorte foi corrigido.
Em 02/01/2027, a revisão comparou as 79 fichas com o Livro dos Monstros e corrigiu no recorte: urso-negro (+4 nos ataques, Percepção +3) e urso-pardo
(+6 nos ataques), pela errata oficial; crocodilo (natação 9 m); vespa gigante (não nada); tubarão-caçador (percepção às cegas 9 m, sem visão no escuro);
esqueleto (imune a dano de veneno e à exaustão). Ao trocar o pacote por outra versão, refaça essas correções: o `t_fichas.js` as confere.
