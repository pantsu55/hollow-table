# Receita do banco

`receita.sql` monta a **estrutura** do banco do Hollow Table num projeto Supabase novo e vazio: tabelas, funções,
regras de acesso, permissões e pastas de arquivos. **Não é cópia dos dados.**

## O que não está na receita
- Contas, mesas, aventuras, fichas, mochilas, mapas, imagens e sons guardados.
- As ilustrações do criador de personagens e o `creditos.json`, que ficam na pasta de arquivos `arte` do Supabase.
- A função `jogadores` (está em `supabase/functions/jogadores`; publique no projeto novo).
- Os ajustes de login do painel do Supabase.
- As tabelas do outro app que usa o mesmo banco (`party_*`).

## Como usar (só se o banco se perder)
1. Criar um projeto novo no Supabase.
2. No editor de SQL do painel, rodar `receita.sql` inteiro. Ela recusa um banco que já tenha as tabelas.
3. Rodar, em ordem, as migrações de `supabase/migrations` criadas **depois de 28/12/2026**.
4. Publicar a função `jogadores` e conferir os ajustes de login.
5. Trocar a URL e a chave pública no app (procure por `supabase.co` em `index.html`, `jogar.html`, `tv.html`,
   `criador.js` e `criador-dh.js`) e enviar as ilustrações para a pasta `arte`.

## Como foi feita e testada
Em 28/12/2026, a partir do histórico de migrações e da estrutura do banco no ar (só leitura). Testada num PostgreSQL 16
local, com uma imitação mínima das partes do Supabase (`auth`, `storage`, `realtime`): tabelas, colunas, índices,
funções, regras, permissões e pastas saíram iguais às do banco no ar (419 itens comparados). O banco no ar usa o
PostgreSQL 17. Ainda não foi rodada num projeto Supabase de verdade.
