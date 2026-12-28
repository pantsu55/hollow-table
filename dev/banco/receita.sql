-- Receita do banco do Hollow Table (só a estrutura, nenhum dado).
-- Para montar um banco NOVO e VAZIO no Supabase. Leia o LEIA.md desta pasta antes.
-- Gerada em 28/12/2026 a partir do histórico e da estrutura do banco no ar.

begin;

do $$ begin
  if to_regclass('public.campaigns') is not null or to_regclass('public.docs') is not null then
    raise exception 'Este banco já tem as tabelas do Hollow Table. A receita é só para um banco novo.';
  end if;
end $$;

-- ===== Começo: o que foi criado à mão e não está no histórico =====
CREATE OR REPLACE FUNCTION public.touch_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$ begin new.updated_at = now(); return new; end $function$;

create table public.docs (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create unique index docs_owner_kind_uq on public.docs (owner, kind);
create trigger docs_touch before update on public.docs for each row execute function public.touch_updated_at();
alter table public.docs enable row level security;
create policy "dono" on public.docs for all using (owner = auth.uid()) with check (owner = auth.uid());
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, null, null) on conflict (id) do nothing;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('arte', 'arte', true, 3145728, array['image/jpeg', 'image/webp', 'image/png', 'application/json']) on conflict (id) do nothing;
create policy "dono media" on storage.objects for all
  using (bucket_id = 'media' and owner = auth.uid())
  with check (bucket_id = 'media' and owner = auth.uid());

-- ===== mesa_online_contas_e_lobby (20261028031127) =====
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  adv_id text not null,
  name text not null,
  system text not null default 'daggerheart' check (system in ('daggerheart','dnd5e','gurps')),
  created_at timestamptz not null default now(),
  unique (owner, adv_id)
);
create table public.members (
  campaign_id uuid not null references public.campaigns on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  joined_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);
create index members_user_idx on public.members (user_id);
create table public.pdocs (
  campaign_id uuid not null references public.campaigns on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (campaign_id, user_id, kind)
);
create table public.rolls (
  id bigint generated always as identity primary key,
  campaign_id uuid not null references public.campaigns on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  who text not null,
  label text not null default '',
  expr text not null,
  result jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);
create index rolls_camp_idx on public.rolls (campaign_id, id desc);

create function private.is_owner(cid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.campaigns where id = cid and owner = (select auth.uid()))
$$;
create function private.is_member(cid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where campaign_id = cid and user_id = (select auth.uid()))
$$;
revoke all on function private.is_owner(uuid), private.is_member(uuid) from public, anon;
grant execute on function private.is_owner(uuid), private.is_member(uuid) to authenticated;

alter table public.campaigns enable row level security;
alter table public.members enable row level security;
alter table public.pdocs enable row level security;
alter table public.rolls enable row level security;

create policy "ver mesa" on public.campaigns for select to authenticated using (owner = (select auth.uid()) or private.is_member(id));
create policy "criar mesa" on public.campaigns for insert to authenticated with check (owner = (select auth.uid()));
create policy "editar mesa" on public.campaigns for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "apagar mesa" on public.campaigns for delete to authenticated using (owner = (select auth.uid()));

create policy "ver membros" on public.members for select to authenticated using (user_id = (select auth.uid()) or private.is_owner(campaign_id) or private.is_member(campaign_id));
create policy "renomear membro" on public.members for update to authenticated using (private.is_owner(campaign_id)) with check (private.is_owner(campaign_id));
create policy "remover membro" on public.members for delete to authenticated using (private.is_owner(campaign_id));

create policy "ver docs" on public.pdocs for select to authenticated using ((user_id = (select auth.uid()) and private.is_member(campaign_id)) or private.is_owner(campaign_id));
create policy "criar doc" on public.pdocs for insert to authenticated with check (user_id = (select auth.uid()) and private.is_member(campaign_id));
create policy "editar doc" on public.pdocs for update to authenticated using (user_id = (select auth.uid()) and private.is_member(campaign_id)) with check (user_id = (select auth.uid()) and private.is_member(campaign_id));
create policy "apagar doc" on public.pdocs for delete to authenticated using (user_id = (select auth.uid()) and private.is_member(campaign_id));

create policy "ver rolagens" on public.rolls for select to authenticated using (private.is_member(campaign_id) or private.is_owner(campaign_id));
create policy "rolar" on public.rolls for insert to authenticated with check (user_id = (select auth.uid()) and (private.is_member(campaign_id) or private.is_owner(campaign_id)));
create policy "limpar rolagens" on public.rolls for delete to authenticated using (private.is_owner(campaign_id));

revoke all on public.campaigns, public.members, public.pdocs, public.rolls from anon;
grant select, insert, update, delete on public.campaigns to authenticated;
grant select, update, delete on public.members to authenticated;
grant select, insert, update, delete on public.pdocs to authenticated;
grant select, insert, delete on public.rolls to authenticated;

create trigger pdocs_touch before update on public.pdocs for each row execute function public.touch_updated_at();

create function public.add_member(cid uuid, em text, nm text) returns json
language plpgsql security definer set search_path = public, auth as $$
declare u uuid;
begin
  if not private.is_owner(cid) then raise exception 'Sem permissão.'; end if;
  select id into u from auth.users where lower(email) = lower(trim(em));
  if u is null then raise exception 'Nenhuma conta com este e-mail. Crie a conta antes, no painel do Supabase.'; end if;
  insert into public.members (campaign_id, user_id, name) values (cid, u, left(trim(nm), 40))
    on conflict (campaign_id, user_id) do update set name = excluded.name;
  return json_build_object('user_id', u);
end $$;
revoke execute on function public.add_member(uuid, text, text) from public, anon;
grant execute on function public.add_member(uuid, text, text) to authenticated;

-- ===== fotos_dos_personagens (20261028070032) =====
create or replace function private.uuid_or_null(x text) returns uuid language sql immutable as $$
  select case when x ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then x::uuid end
$$;
grant execute on function private.uuid_or_null(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('players', 'players', false, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "jogador envia" on storage.objects;
drop policy if exists "jogador altera" on storage.objects;
drop policy if exists "jogador apaga" on storage.objects;
drop policy if exists "mesa ve fotos" on storage.objects;

create policy "jogador envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'players' and (storage.foldername(name))[2] = (select auth.uid())::text
    and private.is_member(private.uuid_or_null((storage.foldername(name))[1])));
create policy "jogador altera" on storage.objects for update to authenticated
  using (bucket_id = 'players' and (storage.foldername(name))[2] = (select auth.uid())::text)
  with check (bucket_id = 'players' and (storage.foldername(name))[2] = (select auth.uid())::text
    and private.is_member(private.uuid_or_null((storage.foldername(name))[1])));
create policy "jogador apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'players' and (storage.foldername(name))[2] = (select auth.uid())::text);
create policy "mesa ve fotos" on storage.objects for select to authenticated
  using (bucket_id = 'players' and (
    private.is_member(private.uuid_or_null((storage.foldername(name))[1]))
    or private.is_owner(private.uuid_or_null((storage.foldername(name))[1]))));

-- ===== mochila_items (20261028141243) =====
-- Mochila: itens de cada jogador e o baú do grupo (user_id nulo)
create table public.items (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id uuid,
  name text not null check (char_length(name) between 1 and 80),
  qty integer not null default 1 check (qty between 0 and 9999999),
  kind text not null default 'equipamento' check (kind in ('arma','armadura','consumivel','equipamento','tesouro','moeda','outro')),
  weight numeric(10,3) not null default 0 check (weight >= 0 and weight <= 100000),
  value text not null default '' check (char_length(value) <= 40),
  notes text not null default '' check (char_length(notes) <= 4000),
  equipped boolean not null default false,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 8000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- quem sai da mesa deixa os itens no baú
  constraint items_holder_fkey foreign key (campaign_id, user_id) references public.members (campaign_id, user_id) on delete set null (user_id)
);
create index items_campaign_user_idx on public.items (campaign_id, user_id);
create trigger items_touch before update on public.items for each row execute function public.touch_updated_at();
alter table public.items enable row level security;

create policy "ver itens" on public.items for select to authenticated
  using (private.is_owner(campaign_id) or (private.is_member(campaign_id) and (user_id is null or user_id = (select auth.uid()))));
create policy "criar itens" on public.items for insert to authenticated
  with check (private.is_owner(campaign_id) or (private.is_member(campaign_id) and (user_id is null or user_id = (select auth.uid()))));
create policy "editar itens" on public.items for update to authenticated
  using (private.is_owner(campaign_id) or (private.is_member(campaign_id) and (user_id is null or user_id = (select auth.uid()))))
  with check (private.is_owner(campaign_id) or (private.is_member(campaign_id) and (user_id is null or user_id = (select auth.uid()))));
create policy "apagar itens" on public.items for delete to authenticated
  using (private.is_owner(campaign_id) or (private.is_member(campaign_id) and (user_id is null or user_id = (select auth.uid()))));

-- o registro da mesa passa a ter rolagens e movimentações de itens
alter table public.rolls add column kind text not null default 'roll' check (kind in ('roll','item'));

-- passar itens: para outro jogador, para o baú ou do baú para alguém
create or replace function public.give_item(iid uuid, to_user uuid, n integer default null, what text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  it public.items;
  uid uuid := (select auth.uid());
  mestre boolean;
  moved integer;
  dest uuid;
  actor text;
  src_nm text;
  dst_nm text;
  w text;
  lbl text;
begin
  if uid is null then raise exception 'Entre na sua conta.'; end if;
  select * into it from public.items where id = iid for update;
  if not found then raise exception 'Este item não existe mais.'; end if;
  mestre := private.is_owner(it.campaign_id);
  if not mestre then
    if not private.is_member(it.campaign_id) then raise exception 'Sem permissão.'; end if;
    if it.user_id is not null and it.user_id <> uid then raise exception 'Este item não está com você.'; end if;
  end if;
  if to_user is not null and not exists (select 1 from public.members m where m.campaign_id = it.campaign_id and m.user_id = to_user) then
    raise exception 'Este jogador não está na mesa.';
  end if;
  if to_user is not distinct from it.user_id then raise exception 'O item já está aí.'; end if;
  if it.qty < 1 then raise exception 'Não há nada para passar.'; end if;
  moved := least(greatest(coalesce(n, it.qty), 1), it.qty);

  -- junta com uma pilha igual no destino
  select i.id into dest from public.items i
   where i.campaign_id = it.campaign_id and i.user_id is not distinct from to_user and i.id <> it.id
     and lower(i.name) = lower(it.name) and i.kind = it.kind and i.weight = it.weight and i.value = it.value
     and i.notes = it.notes and (i.data - 'attuned') = (it.data - 'attuned')
   order by i.created_at limit 1 for update;

  if dest is not null then
    update public.items set qty = qty + moved where id = dest;
    if moved = it.qty then delete from public.items where id = it.id;
    else update public.items set qty = qty - moved where id = it.id; end if;
  elsif moved = it.qty then
    update public.items set user_id = to_user, equipped = false, data = data - 'attuned' where id = it.id;
    dest := it.id;
  else
    insert into public.items (campaign_id, user_id, name, qty, kind, weight, value, notes, equipped, data)
    values (it.campaign_id, to_user, it.name, moved, it.kind, it.weight, it.value, it.notes, false, it.data - 'attuned')
    returning id into dest;
    update public.items set qty = qty - moved where id = it.id;
  end if;

  select m.name into actor from public.members m where m.campaign_id = it.campaign_id and m.user_id = uid;
  actor := coalesce(actor, case when mestre then 'Mestre' else 'Alguém' end);
  select m.name into src_nm from public.members m where m.campaign_id = it.campaign_id and m.user_id = it.user_id;
  select m.name into dst_nm from public.members m where m.campaign_id = it.campaign_id and m.user_id = to_user;
  w := coalesce(nullif(left(trim(what), 80), ''), case when moved > 1 then moved || '× ' else '' end || it.name);

  if it.user_id = uid then
    lbl := case when to_user is null then 'guardou ' || w || ' no baú do grupo' else 'deu ' || w || ' para ' || coalesce(dst_nm, '?') end;
  elsif it.user_id is null and to_user = uid then
    lbl := 'pegou ' || w || ' do baú do grupo';
  else
    lbl := 'passou ' || w || ' ' || case when it.user_id is null then 'do baú do grupo' else 'de ' || coalesce(src_nm, '?') end
        || ' ' || case when to_user is null then 'para o baú do grupo' else 'para ' || coalesce(dst_nm, '?') end;
  end if;

  insert into public.rolls (campaign_id, user_id, who, label, expr, result, kind)
  values (it.campaign_id, uid, actor, left(lbl, 200), '', jsonb_build_object('item', it.name, 'qty', moved, 'from', it.user_id, 'to', to_user), 'item');

  return jsonb_build_object('id', dest, 'moved', moved);
end $$;

revoke all on function public.give_item(uuid, uuid, integer, text) from public, anon;
grant execute on function public.give_item(uuid, uuid, integer, text) to authenticated;

-- ===== mochila_items_grants (20261028141321) =====
revoke all on table public.items from anon, authenticated;
grant select, insert, update, delete on table public.items to authenticated;

-- ===== give_item_texto_no_servidor (20261028144716) =====
-- o texto do registro passa a ser montado só no servidor (o registro é a prova das trocas)
drop function if exists public.give_item(uuid, uuid, integer, text);

create or replace function public.give_item(iid uuid, to_user uuid, n integer default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  it public.items;
  uid uuid := (select auth.uid());
  mestre boolean;
  moved integer;
  dest uuid;
  sys text;
  actor text;
  src_nm text;
  dst_nm text;
  w text;
  lbl text;
begin
  if uid is null then raise exception 'Entre na sua conta.'; end if;
  select * into it from public.items where id = iid for update;
  if not found then raise exception 'Este item não existe mais.'; end if;
  mestre := private.is_owner(it.campaign_id);
  if not mestre then
    if not private.is_member(it.campaign_id) then raise exception 'Sem permissão.'; end if;
    if it.user_id is not null and it.user_id <> uid then raise exception 'Este item não está com você.'; end if;
  end if;
  if to_user is not null and not exists (select 1 from public.members m where m.campaign_id = it.campaign_id and m.user_id = to_user) then
    raise exception 'Este jogador não está na mesa.';
  end if;
  if to_user is not distinct from it.user_id then raise exception 'O item já está aí.'; end if;
  if it.qty < 1 then raise exception 'Não há nada para passar.'; end if;
  moved := least(greatest(coalesce(n, it.qty), 1), it.qty);

  -- junta com uma pilha igual no destino
  select i.id into dest from public.items i
   where i.campaign_id = it.campaign_id and i.user_id is not distinct from to_user and i.id <> it.id
     and lower(i.name) = lower(it.name) and i.kind = it.kind and i.weight = it.weight and i.value = it.value
     and i.notes = it.notes and (i.data - 'attuned') = (it.data - 'attuned')
   order by i.created_at limit 1 for update;

  if dest is not null then
    update public.items set qty = qty + moved where id = dest;
    if moved = it.qty then delete from public.items where id = it.id;
    else update public.items set qty = qty - moved where id = it.id; end if;
  elsif moved = it.qty then
    update public.items set user_id = to_user, equipped = false, data = data - 'attuned' where id = it.id;
    dest := it.id;
  else
    insert into public.items (campaign_id, user_id, name, qty, kind, weight, value, notes, equipped, data)
    values (it.campaign_id, to_user, it.name, moved, it.kind, it.weight, it.value, it.notes, false, it.data - 'attuned')
    returning id into dest;
    update public.items set qty = qty - moved where id = it.id;
  end if;

  select c.system into sys from public.campaigns c where c.id = it.campaign_id;
  select m.name into actor from public.members m where m.campaign_id = it.campaign_id and m.user_id = uid;
  actor := coalesce(actor, case when mestre then 'Mestre' else 'Alguém' end);
  select m.name into src_nm from public.members m where m.campaign_id = it.campaign_id and m.user_id = it.user_id;
  select m.name into dst_nm from public.members m where m.campaign_id = it.campaign_id and m.user_id = to_user;

  if it.kind = 'moeda' then
    w := case
      when sys = 'gurps' then '$' || moved
      when sys = 'daggerheart' then moved || ' ' || case it.name
        when 'punhado' then case when moved = 1 then 'punhado de ouro' else 'punhados de ouro' end
        when 'bolsa' then case when moved = 1 then 'bolsa de ouro' else 'bolsas de ouro' end
        when 'bau' then case when moved = 1 then 'baú de ouro' else 'baús de ouro' end
        else it.name end
      else moved || ' ' || upper(it.name)
    end;
  else
    w := case when moved > 1 then moved || '× ' else '' end || it.name;
  end if;

  if it.user_id = uid then
    lbl := case when to_user is null then 'guardou ' || w || ' no baú do grupo' else 'deu ' || w || ' para ' || coalesce(dst_nm, '?') end;
  elsif it.user_id is null and to_user = uid then
    lbl := 'pegou ' || w || ' do baú do grupo';
  else
    lbl := 'passou ' || w || ' ' || case when it.user_id is null then 'do baú do grupo' else 'de ' || coalesce(src_nm, '?') end
        || ' ' || case when to_user is null then 'para o baú do grupo' else 'para ' || coalesce(dst_nm, '?') end;
  end if;

  insert into public.rolls (campaign_id, user_id, who, label, expr, result, kind)
  values (it.campaign_id, uid, actor, left(lbl, 200), '', jsonb_build_object('item', it.name, 'qty', moved, 'from', it.user_id, 'to', to_user), 'item');

  return jsonb_build_object('id', dest, 'moved', moved);
end $$;

revoke all on function public.give_item(uuid, uuid, integer) from public, anon;
grant execute on function public.give_item(uuid, uuid, integer) to authenticated;

-- ===== memoria_imagens (20261028145744) =====
-- Imagens que o Mestre revela para a mesa online (com conta)
create table public.shows (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  path text not null check (char_length(path) between 1 and 300),
  caption text not null default '' check (char_length(caption) <= 200),
  audience uuid[],              -- nulo: todos os jogadores
  live boolean not null default false,
  shown_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create unique index shows_one_live on public.shows (campaign_id) where live;
create index shows_campaign_idx on public.shows (campaign_id, shown_at desc);
alter table public.shows enable row level security;
revoke all on table public.shows from anon, authenticated;
grant select, insert, update, delete on table public.shows to authenticated;

create policy "ver mostradas" on public.shows for select to authenticated
  using (private.is_owner(campaign_id) or (private.is_member(campaign_id) and (audience is null or (select auth.uid()) = any(audience))));
create policy "mestre mostra" on public.shows for insert to authenticated with check (private.is_owner(campaign_id));
create policy "mestre ajusta" on public.shows for update to authenticated using (private.is_owner(campaign_id)) with check (private.is_owner(campaign_id));
create policy "mestre apaga" on public.shows for delete to authenticated using (private.is_owner(campaign_id));

-- quem pode ver um arquivo do balde da mesa: o Mestre, ou quem está no público daquela imagem
create or replace function private.can_see_show(obj text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.shows s
    where s.path = obj
      and (private.is_owner(s.campaign_id)
           or (private.is_member(s.campaign_id) and (s.audience is null or (select auth.uid()) = any(s.audience))))
  )
$$;
revoke all on function private.can_see_show(text) from public, anon;
grant execute on function private.can_see_show(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mesa', 'mesa', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "mesa: mestre envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'mesa' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])));
create policy "mesa: mestre troca" on storage.objects for update to authenticated
  using (bucket_id = 'mesa' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])))
  with check (bucket_id = 'mesa' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])));
create policy "mesa: mestre apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'mesa' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])));
create policy "mesa: ver" on storage.objects for select to authenticated
  using (bucket_id = 'mesa' and (private.is_owner(private.uuid_or_null((storage.foldername(name))[1])) or private.can_see_show(name)));

-- ===== presenca_grupo (20261028185435) =====
create table public.presence (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  info jsonb not null default '{}'::jsonb,
  seen_at timestamptz not null default now(),
  primary key (campaign_id, user_id),
  constraint presence_info_ok check (jsonb_typeof(info) = 'object' and pg_column_size(info) < 4000)
);
create index presence_user_idx on public.presence (user_id);
alter table public.presence enable row level security;

create policy "ver presença" on public.presence for select to authenticated
  using (private.is_owner(campaign_id) or private.is_member(campaign_id));
create policy "marcar presença" on public.presence for insert to authenticated
  with check (user_id = (select auth.uid()) and (private.is_owner(campaign_id) or private.is_member(campaign_id)));
create policy "renovar presença" on public.presence for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and (private.is_owner(campaign_id) or private.is_member(campaign_id)));

revoke all on table public.presence from anon, authenticated;
grant select, insert, update on table public.presence to authenticated;

-- marca presença (e o resumo do personagem) e devolve o grupo da mesa.
-- inf nulo mantém o resumo anterior; bye marca a saída na hora.
create or replace function public.ping(cid uuid, inf jsonb default null, bye boolean default false)
returns table (user_id uuid, name text, mestre boolean, info jsonb, online boolean)
language sql
volatile
security invoker
set search_path = ''
as $$
  insert into public.presence as p (campaign_id, user_id, info, seen_at)
  values (cid, (select auth.uid()), coalesce(inf, '{}'::jsonb),
          case when bye then now() - interval '5 minutes' else now() end)
  on conflict (campaign_id, user_id) do update
    set info = coalesce(inf, p.info), seen_at = excluded.seen_at;

  with ppl as (
    select c.owner as uid, 'Mestre'::text as nm, true as ms, 0 as ord
      from public.campaigns c where c.id = cid
    union all
    select m.user_id, m.name, false, 1
      from public.members m where m.campaign_id = cid
  )
  select ppl.uid, ppl.nm, ppl.ms, coalesce(pr.info, '{}'::jsonb),
         coalesce(pr.seen_at > now() - interval '70 seconds', false)
    from ppl
    left join public.presence pr on pr.campaign_id = cid and pr.user_id = ppl.uid
   where not bye
   order by ppl.ord, ppl.nm;
$$;

revoke all on function public.ping(uuid, jsonb, boolean) from public, anon;
grant execute on function public.ping(uuid, jsonb, boolean) to authenticated;

-- ===== mestre_edita_ficha (20261029025544) =====
-- O Mestre pode editar (e começar) a ficha dos jogadores da mesa dele.
-- Cada gravação de um documento soma 1 na versão (rev) e anota quem gravou (edited_by).
-- A ficha é gravada pela função save_sheet: só grava se a versão não mudou desde que o app leu;
-- se mudou, devolve a versão atual para o app juntar as mudanças e tentar de novo.

alter table public.pdocs add column if not exists rev integer not null default 0;
alter table public.pdocs add column if not exists edited_by uuid;

create or replace function private.pdocs_rev() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.rev := 0; else new.rev := old.rev + 1; end if;
  new.edited_by := (select auth.uid());
  return new;
end $$;

drop trigger if exists pdocs_rev on public.pdocs;
create trigger pdocs_rev before insert or update on public.pdocs
for each row execute function private.pdocs_rev();

-- este usuário é jogador desta mesa?
create or replace function private.has_member(cid uuid, uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m where m.campaign_id = cid and m.user_id = uid)
$$;
revoke all on function private.has_member(uuid, uuid) from public, anon;
grant execute on function private.has_member(uuid, uuid) to authenticated;

create policy "mestre cria ficha" on public.pdocs for insert to authenticated
  with check (kind = 'sheet' and private.is_owner(campaign_id) and private.has_member(campaign_id, user_id));
create policy "mestre edita ficha" on public.pdocs for update to authenticated
  using (kind = 'sheet' and private.is_owner(campaign_id))
  with check (kind = 'sheet' and private.is_owner(campaign_id) and private.has_member(campaign_id, user_id));

create or replace function public.save_sheet(cid uuid, uid uuid, doc jsonb, base integer)
returns table (ok boolean, rev integer, data jsonb, edited_by uuid)
language plpgsql security invoker set search_path = '' as $$
#variable_conflict use_column
declare r integer; cr integer; cd jsonb; cb uuid;
begin
  if doc is null or jsonb_typeof(doc) <> 'object' then
    raise exception 'ficha inválida' using errcode = '22023';
  end if;
  update public.pdocs as p set data = doc
   where p.campaign_id = cid and p.user_id = uid and p.kind = 'sheet' and p.rev = base
  returning p.rev into r;
  if found then return query select true, r, null::jsonb, null::uuid; return; end if;
  select p.rev, p.data, p.edited_by into cr, cd, cb
    from public.pdocs as p where p.campaign_id = cid and p.user_id = uid and p.kind = 'sheet';
  if not found then
    insert into public.pdocs as p (campaign_id, user_id, kind, data) values (cid, uid, 'sheet', doc)
    returning p.rev into r;
    return query select true, r, null::jsonb, null::uuid; return;
  end if;
  if cr = base then
    -- a ficha existe na versão certa e mesmo assim não gravou: falta permissão
    raise exception 'sem permissão para editar esta ficha' using errcode = '42501';
  end if;
  return query select false, cr, cd, cb;
end $$;
revoke all on function public.save_sheet(uuid, uuid, jsonb, integer) from public, anon;
grant execute on function public.save_sheet(uuid, uuid, jsonb, integer) to authenticated;

-- depois de mexer na ficha de alguém, o Mestre atualiza o resumo daquele jogador no grupo
create policy "mestre atualiza resumo" on public.presence for update to authenticated
  using (private.is_owner(campaign_id)) with check (private.is_owner(campaign_id));

-- e pode trocar o retrato dos jogadores da mesa dele
create policy "mestre envia retrato" on storage.objects for insert to authenticated
  with check (bucket_id = 'players'
    and private.is_owner(private.uuid_or_null((storage.foldername(name))[1]))
    and private.has_member(private.uuid_or_null((storage.foldername(name))[1]), private.uuid_or_null((storage.foldername(name))[2])));
create policy "mestre troca retrato" on storage.objects for update to authenticated
  using (bucket_id = 'players' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])))
  with check (bucket_id = 'players'
    and private.is_owner(private.uuid_or_null((storage.foldername(name))[1]))
    and private.has_member(private.uuid_or_null((storage.foldername(name))[1]), private.uuid_or_null((storage.foldername(name))[2])));
create policy "mestre apaga retrato" on storage.objects for delete to authenticated
  using (bucket_id = 'players' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])));

-- ===== mestre_cria_resumo (20261029033947) =====
-- O Mestre também cria o resumo do grupo para quem ainda não abriu o app
-- (a linha nasce "fora da mesa": visto em -infinity), e atualiza o de quem já tem.
create policy "mestre cria resumo" on public.presence for insert to authenticated
  with check (private.is_owner(campaign_id) and private.has_member(campaign_id, user_id));

create or replace function public.put_summary(cid uuid, uid uuid, inf jsonb) returns void
language sql security invoker set search_path = '' as $$
  insert into public.presence as pr (campaign_id, user_id, info, seen_at)
  values (cid, uid, coalesce(inf, '{}'::jsonb), '-infinity')
  on conflict (campaign_id, user_id) do update set info = excluded.info;
$$;
revoke all on function public.put_summary(uuid, uuid, jsonb) from public, anon;
grant execute on function public.put_summary(uuid, uuid, jsonb) to authenticated;

-- ===== mapa_compartilhado (20261029044419) =====
-- Mapas da mesa: imagem + grade, com tokens e objetos. O Mestre edita; jogadores só movem o próprio token.
create sequence if not exists private.map_seq;

create table public.maps (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  name text not null default 'Mapa' check (char_length(name) between 1 and 80),
  img text check (img is null or char_length(img) <= 300),
  cfg jsonb not null default '{}'::jsonb check (jsonb_typeof(cfg) = 'object' and pg_column_size(cfg) < 8000),
  shown boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index maps_one_shown on public.maps (campaign_id) where shown;
create index maps_campaign on public.maps (campaign_id);

create table public.map_objs (
  id uuid primary key default gen_random_uuid(),
  map_id uuid not null references public.maps(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  kind text not null check (kind in ('tok','obj')),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 4000),
  owner uuid references auth.users(id) on delete set null,
  hidden boolean not null default false,
  gone boolean not null default false,
  seq bigint not null default 0,
  updated_at timestamptz not null default now()
);
create index map_objs_map_seq on public.map_objs (map_id, seq);
create index map_objs_campaign on public.map_objs (campaign_id);

create function private.map_touch() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_table_name = 'map_objs' then new.seq := nextval('private.map_seq'); end if;
  return new;
end $$;
create trigger map_objs_touch before insert or update on public.map_objs for each row execute function private.map_touch();
create trigger maps_touch before insert or update on public.maps for each row execute function private.map_touch();

create function private.map_shown(mid uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.maps m where m.id = mid and m.shown)
$$;
create function private.can_see_map(obj text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.maps m where m.img = obj and m.shown and (private.is_member(m.campaign_id) or private.is_owner(m.campaign_id)))
$$;

alter table public.maps enable row level security;
alter table public.map_objs enable row level security;

create policy "mapas: mestre" on public.maps for all to authenticated
  using (private.is_owner(campaign_id)) with check (private.is_owner(campaign_id));
create policy "mapas: jogador ve o da mesa" on public.maps for select to authenticated
  using (shown and private.is_member(campaign_id));

create policy "objetos: mestre" on public.map_objs for all to authenticated
  using (private.is_owner(campaign_id)) with check (private.is_owner(campaign_id) and exists (select 1 from public.maps m where m.id = map_id and m.campaign_id = map_objs.campaign_id));
create policy "objetos: jogador ve" on public.map_objs for select to authenticated
  using (not hidden and private.is_member(campaign_id) and private.map_shown(map_id));

grant select, insert, update, delete on public.maps, public.map_objs to authenticated;

-- jogador move só o próprio token; o Mestre move qualquer um
create function public.move_obj(oid uuid, nx numeric, ny numeric) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o public.map_objs;
begin
  select * into o from public.map_objs where id = oid;
  if not found or o.gone then return false; end if;
  if not (private.is_owner(o.campaign_id) or (o.kind = 'tok' and o.owner = (select auth.uid()) and private.is_member(o.campaign_id) and not o.hidden and private.map_shown(o.map_id))) then
    raise exception 'sem permissão' using errcode = '42501';
  end if;
  update public.map_objs set data = data || jsonb_build_object('x', nx, 'y', ny) where id = oid;
  return true;
end $$;

-- o Mestre muda campos do objeto sem apagar o que os jogadores mexeram (posição)
create function public.patch_obj(oid uuid, p jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o public.map_objs;
begin
  select * into o from public.map_objs where id = oid;
  if not found then return false; end if;
  if not private.is_owner(o.campaign_id) then raise exception 'sem permissão' using errcode = '42501'; end if;
  if jsonb_typeof(p) <> 'object' then raise exception 'formato inválido'; end if;
  update public.map_objs set data = data || p where id = oid;
  return true;
end $$;

-- escolhe qual mapa aparece para os jogadores (null esconde todos)
create function public.set_map(cid uuid, mid uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_owner(cid) then raise exception 'sem permissão' using errcode = '42501'; end if;
  update public.maps set shown = false where campaign_id = cid and shown;
  if mid is not null then update public.maps set shown = true where id = mid and campaign_id = cid; end if;
  return true;
end $$;

revoke execute on function public.move_obj(uuid, numeric, numeric), public.patch_obj(uuid, jsonb), public.set_map(uuid, uuid) from public, anon;
grant execute on function public.move_obj(uuid, numeric, numeric), public.patch_obj(uuid, jsonb), public.set_map(uuid, uuid) to authenticated;
revoke execute on function private.map_touch(), private.map_shown(uuid), private.can_see_map(text) from public, anon;
grant execute on function private.map_shown(uuid), private.can_see_map(text) to authenticated;

-- arquivos: mapas e miniaturas
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mapas', 'mapas', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "mapas: mestre envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'mapas' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])));
create policy "mapas: mestre troca" on storage.objects for update to authenticated
  using (bucket_id = 'mapas' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])))
  with check (bucket_id = 'mapas' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])));
create policy "mapas: mestre apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'mapas' and private.is_owner(private.uuid_or_null((storage.foldername(name))[1])));
create policy "mapas: ver" on storage.objects for select to authenticated
  using (bucket_id = 'mapas' and (
    private.is_owner(private.uuid_or_null((storage.foldername(name))[1]))
    or (private.is_member(private.uuid_or_null((storage.foldername(name))[1])) and (storage.filename(name) like 't-%' or private.can_see_map(name)))
  ));

-- ===== mapa_nevoa_combate (20261029061733) =====
-- v2 do mapa: névoa de guerra, o que cada jogador recebe (map_views), objetos escondidos pela névoa e combate.

-- névoa: bitset (base64, bit c = célula c, do bit menos significativo) sobre a grade inteira; null = sem névoa
alter table public.maps add column fog text check (fog is null or char_length(fog) <= 60000);
alter table public.maps add column fog_cols int check (fog_cols is null or fog_cols between 1 and 2000);
alter table public.maps add column fog_rows int check (fog_rows is null or fog_rows between 1 and 2000);
-- célula onde o objeto está (para a névoa)
alter table public.map_objs add column cell int;

-- o que os jogadores recebem: só o recorte revelado, sem o tamanho da imagem original
create table public.map_views (
  map_id uuid primary key references public.maps(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  name text not null default 'Mapa' check (char_length(name) between 1 and 80),
  view jsonb not null default '{}'::jsonb check (jsonb_typeof(view) = 'object' and pg_column_size(view) < 16000),
  pimg text check (pimg is null or char_length(pimg) <= 300),
  shown boolean not null default false,
  rev int not null default 0,
  updated_at timestamptz not null default now()
);
create unique index map_views_one_shown on public.map_views (campaign_id) where shown;
create index map_views_campaign on public.map_views (campaign_id);

create function private.bump_rev() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.rev := 0; else new.rev := old.rev + 1; end if;
  new.updated_at := now();
  return new;
end $$;
create trigger map_views_rev before insert or update on public.map_views for each row execute function private.bump_rev();

insert into public.map_views (map_id, campaign_id, name, shown)
select id, campaign_id, name, shown from public.maps;

alter table public.map_views enable row level security;
create policy "visao: mestre" on public.map_views for all to authenticated
  using (private.is_owner(campaign_id))
  with check (private.is_owner(campaign_id) and exists (select 1 from public.maps m where m.id = map_id and m.campaign_id = map_views.campaign_id));
create policy "visao: jogador ve a da mesa" on public.map_views for select to authenticated
  using (shown and private.is_member(campaign_id));
grant select, insert, update, delete on public.map_views to authenticated;

-- jogadores não leem mais a tabela maps (ela tem o tamanho da imagem original)
drop policy "mapas: jogador ve o da mesa" on public.maps;

create or replace function private.map_shown(mid uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.map_views v where v.map_id = mid and v.shown)
$$;
create or replace function private.can_see_map(obj text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.map_views v where v.pimg = obj and v.shown and private.is_member(v.campaign_id))
$$;
create function private.fog_ok(mid uuid, c int) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case
      when m.fog is null then true
      when c is null then true
      when c < 0 or c >= coalesce(m.fog_cols, 0) * coalesce(m.fog_rows, 0) then false
      when c >= length(decode(m.fog, 'base64')) * 8 then false
      else get_bit(decode(m.fog, 'base64'), c) = 1
    end
    from public.maps m where m.id = mid), false)
$$;
revoke execute on function private.fog_ok(uuid, int), private.bump_rev() from public, anon;
grant execute on function private.fog_ok(uuid, int) to authenticated;

drop policy "objetos: jogador ve" on public.map_objs;
create policy "objetos: jogador ve" on public.map_objs for select to authenticated
  using (not hidden and private.is_member(campaign_id) and private.map_shown(map_id)
         and (owner = (select auth.uid()) or private.fog_ok(map_id, cell)));

-- mover: agora guarda também a célula
drop function public.move_obj(uuid, numeric, numeric);
create function public.move_obj(oid uuid, nx numeric, ny numeric, nc int default null) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o public.map_objs;
begin
  select * into o from public.map_objs where id = oid;
  if not found or o.gone then return false; end if;
  if not (private.is_owner(o.campaign_id) or (o.kind = 'tok' and o.owner = (select auth.uid()) and private.is_member(o.campaign_id) and not o.hidden and private.map_shown(o.map_id))) then
    raise exception 'sem permissão' using errcode = '42501';
  end if;
  update public.map_objs set data = data || jsonb_build_object('x', nx, 'y', ny), cell = coalesce(nc, cell) where id = oid;
  return true;
end $$;
revoke execute on function public.move_obj(uuid, numeric, numeric, int) from public, anon;
grant execute on function public.move_obj(uuid, numeric, numeric, int) to authenticated;

-- mostrar um mapa: atualiza as duas tabelas
create or replace function public.set_map(cid uuid, mid uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_owner(cid) then raise exception 'sem permissão' using errcode = '42501'; end if;
  update public.maps set shown = false where campaign_id = cid and shown;
  update public.map_views set shown = false where campaign_id = cid and shown;
  if mid is not null then
    update public.maps set shown = true where id = mid and campaign_id = cid;
    insert into public.map_views (map_id, campaign_id, name, shown)
      select m.id, m.campaign_id, m.name, true from public.maps m where m.id = mid and m.campaign_id = cid
      on conflict (map_id) do update set shown = true;
  end if;
  return true;
end $$;

-- combate: ordem, rodada e vez
create table public.combats (
  campaign_id uuid primary key references public.campaigns(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 16000),
  rev int not null default 0,
  updated_at timestamptz not null default now()
);
create trigger combats_rev before insert or update on public.combats for each row execute function private.bump_rev();
alter table public.combats enable row level security;
create policy "combate: mestre" on public.combats for all to authenticated
  using (private.is_owner(campaign_id)) with check (private.is_owner(campaign_id));
create policy "combate: jogador ve" on public.combats for select to authenticated
  using (private.is_member(campaign_id));
grant select, insert, update, delete on public.combats to authenticated;

-- o jogador anota a própria iniciativa (só do token dele)
create function public.set_init(cid uuid, k text, v numeric) returns boolean
language plpgsql security definer set search_path = '' as $$
declare d jsonb; i int; e jsonb; ok boolean := false;
begin
  if not private.is_member(cid) and not private.is_owner(cid) then raise exception 'sem permissão' using errcode = '42501'; end if;
  if v is null or v < -99 or v > 999 then raise exception 'valor inválido'; end if;
  select data into d from public.combats where campaign_id = cid for update;
  if d is null or jsonb_typeof(d->'list') <> 'array' then return false; end if;
  for i in 0 .. jsonb_array_length(d->'list') - 1 loop
    e := d->'list'->i;
    if e->>'k' = k and (private.is_owner(cid) or exists (select 1 from public.map_objs o where o.id::text = k and o.owner = (select auth.uid()) and o.campaign_id = cid)) then
      d := jsonb_set(d, array['list', i::text, 'ini'], to_jsonb(v));
      ok := true;
    end if;
  end loop;
  if ok then update public.combats set data = d where campaign_id = cid; end if;
  return ok;
end $$;
revoke execute on function public.set_init(uuid, text, numeric) from public, anon;
grant execute on function public.set_init(uuid, text, numeric) to authenticated;

-- histórico do combate entra junto com as rolagens
alter table public.rolls drop constraint rolls_kind_check;
alter table public.rolls add constraint rolls_kind_check check (kind = any (array['roll','item','luta']));

-- imagens: jogadores só leem a imagem recortada (map_views.pimg) e as miniaturas; o original é só do Mestre
drop policy "mapas: ver" on storage.objects;
create policy "mapas: ver" on storage.objects for select to authenticated
  using (bucket_id = 'mapas' and (
    private.is_owner(private.uuid_or_null((storage.foldername(name))[1]))
    or (private.is_member(private.uuid_or_null((storage.foldername(name))[1])) and (storage.filename(name) like 't-%' or private.can_see_map(name)))
  ));

-- ===== mover_calcula_celula (20261029063817) =====
-- ao mover um token, o banco calcula a célula (para a névoa) sozinho; o jogador não precisa saber o tamanho da grade
create or replace function public.move_obj(oid uuid, nx numeric, ny numeric, nc int default null) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o public.map_objs; m public.maps; c int; cx int; cy int; sz numeric;
begin
  select * into o from public.map_objs where id = oid;
  if not found or o.gone then return false; end if;
  if not (private.is_owner(o.campaign_id) or (o.kind = 'tok' and o.owner = (select auth.uid()) and private.is_member(o.campaign_id) and not o.hidden and private.map_shown(o.map_id))) then
    raise exception 'sem permissão' using errcode = '42501';
  end if;
  if o.kind = 'tok' then
    select * into m from public.maps where id = o.map_id;
    if m.fog_cols is not null and m.fog_rows is not null and jsonb_typeof(m.cfg->'f0') = 'array' then
      sz := greatest(coalesce((o.data->>'s')::numeric, 1), 0.5);
      if coalesce(m.cfg->>'gt', 'sq') = 'hx' then cx := round(nx); cy := round(ny);
      else cx := round(nx) + floor(sz / 2); cy := round(ny) + floor(sz / 2); end if;
      cx := cx - (m.cfg->'f0'->>0)::int; cy := cy - (m.cfg->'f0'->>1)::int;
      if cx < 0 or cy < 0 or cx >= m.fog_cols or cy >= m.fog_rows then c := -1; else c := cy * m.fog_cols + cx; end if;
    else c := o.cell; end if;
  else
    c := coalesce(nc, o.cell);
  end if;
  update public.map_objs set data = data || jsonb_build_object('x', nx, 'y', ny), cell = c where id = oid;
  return true;
end $$;
revoke execute on function public.move_obj(uuid, numeric, numeric, int) from public, anon;
grant execute on function public.move_obj(uuid, numeric, numeric, int) to authenticated;

-- ===== nevoa_rascunho (20261029153511) =====
-- rascunho da névoa: o Mestre revela/esconde à vontade e só publica quando salvar (a tabela maps é só do Mestre)
alter table public.maps add column fog_draft text check (fog_draft is null or char_length(fog_draft) <= 60000);

-- ===== pings_e_seguranca (20261030005016) =====
-- apontar no mapa: sinais rápidos que todos da mesa veem por alguns segundos
create table public.map_pings (
  id bigint generated always as identity primary key,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  map_id uuid not null references public.maps(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  x numeric not null check (x between -100000 and 100000),
  y numeric not null check (y between -100000 and 100000),
  who text not null default '' check (char_length(who) <= 60),
  col text not null default '' check (char_length(col) <= 16),
  at timestamptz not null default now()
);
create index map_pings_campaign on public.map_pings (campaign_id, id);
alter table public.map_pings enable row level security;
create policy "sinais: ver" on public.map_pings for select to authenticated
  using (private.is_owner(campaign_id) or (private.is_member(campaign_id) and private.map_shown(map_id)));
create policy "sinais: apontar" on public.map_pings for insert to authenticated
  with check (user_id = (select auth.uid()) and (private.is_owner(campaign_id) or (private.is_member(campaign_id) and private.map_shown(map_id)))
              and exists (select 1 from public.maps m where m.id = map_id and m.campaign_id = map_pings.campaign_id));
create policy "sinais: mestre limpa" on public.map_pings for delete to authenticated using (private.is_owner(campaign_id));
grant select, insert, delete on public.map_pings to authenticated;

-- aviso antigo do painel: função sem search_path fixo
create or replace function private.uuid_or_null(x text) returns uuid language sql immutable set search_path = '' as $$
  select case when x ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then x::uuid end
$$;

-- ===== ping_manter_ativo (20261103024801) =====
-- Função mínima para manter o projeto ativo: não lê nenhuma tabela, só devolve a hora.
create or replace function public.ping()
returns timestamptz
language sql
stable
security invoker
set search_path = ''
as $$ select now() $$;
revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;

-- ===== mesa_cfg_links (20261114162916) =====
-- Ajustes da mesa que os jogadores podem ler (ex.: links do Mestre no compêndio). Só o dono edita (regra "editar mesa").
alter table public.campaigns add column if not exists cfg jsonb not null default '{}'::jsonb;
alter table public.campaigns add constraint campaigns_cfg_size check (pg_column_size(cfg) < 200000);

-- ===== tv_canal_privado (20261114204845) =====
-- Canal privado entre o app do Mestre e a página da TV (a mesma conta nos dois aparelhos).
-- Só a própria pessoa entra no canal "tv:<id dela>": ninguém mais ouve nem envia comandos.
create policy "tv: dono ouve" on realtime.messages for select to authenticated
  using (realtime.topic() = 'tv:' || (select auth.uid())::text);
create policy "tv: dono fala" on realtime.messages for insert to authenticated
  with check (realtime.topic() = 'tv:' || (select auth.uid())::text);

-- ===== map_objs_desenhos (20261116205750) =====
-- desenhos à mão livre guardam os pontos do traço: o limite por objeto sobe de 4 KB para 12 KB
alter table public.map_objs drop constraint map_objs_data_check;
alter table public.map_objs add constraint map_objs_data_check check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 12000);

-- ===== Permissões finais, iguais às do banco no ar =====
revoke all on function private.bump_rev() from public, anon, authenticated, service_role;
revoke all on function private.can_see_map(obj text) from public, anon, authenticated, service_role;
grant execute on function private.can_see_map(obj text) to authenticated;
revoke all on function private.can_see_show(obj text) from public, anon, authenticated, service_role;
grant execute on function private.can_see_show(obj text) to authenticated;
revoke all on function private.fog_ok(mid uuid, c integer) from public, anon, authenticated, service_role;
grant execute on function private.fog_ok(mid uuid, c integer) to authenticated;
revoke all on function private.has_member(cid uuid, uid uuid) from public, anon, authenticated, service_role;
grant execute on function private.has_member(cid uuid, uid uuid) to authenticated;
revoke all on function private.is_member(cid uuid) from public, anon, authenticated, service_role;
grant execute on function private.is_member(cid uuid) to authenticated;
revoke all on function private.is_owner(cid uuid) from public, anon, authenticated, service_role;
grant execute on function private.is_owner(cid uuid) to authenticated;
revoke all on function private.map_shown(mid uuid) from public, anon, authenticated, service_role;
grant execute on function private.map_shown(mid uuid) to authenticated;
revoke all on function private.map_touch() from public, anon, authenticated, service_role;
revoke all on function private.pdocs_rev() from public, anon, authenticated, service_role;
grant execute on function private.pdocs_rev() to anon, authenticated, service_role;
revoke all on function private.uuid_or_null(x text) from public, anon, authenticated, service_role;
grant execute on function private.uuid_or_null(x text) to anon, authenticated, service_role;
revoke all on function public.add_member(cid uuid, em text, nm text) from public, anon, authenticated, service_role;
grant execute on function public.add_member(cid uuid, em text, nm text) to authenticated;
revoke all on function public.give_item(iid uuid, to_user uuid, n integer) from public, anon, authenticated, service_role;
grant execute on function public.give_item(iid uuid, to_user uuid, n integer) to authenticated;
revoke all on function public.move_obj(oid uuid, nx numeric, ny numeric, nc integer) from public, anon, authenticated, service_role;
grant execute on function public.move_obj(oid uuid, nx numeric, ny numeric, nc integer) to authenticated;
revoke all on function public.patch_obj(oid uuid, p jsonb) from public, anon, authenticated, service_role;
grant execute on function public.patch_obj(oid uuid, p jsonb) to authenticated;
revoke all on function public.ping() from public, anon, authenticated, service_role;
grant execute on function public.ping() to anon, authenticated;
revoke all on function public.ping(cid uuid, inf jsonb, bye boolean) from public, anon, authenticated, service_role;
grant execute on function public.ping(cid uuid, inf jsonb, bye boolean) to authenticated;
revoke all on function public.put_summary(cid uuid, uid uuid, inf jsonb) from public, anon, authenticated, service_role;
grant execute on function public.put_summary(cid uuid, uid uuid, inf jsonb) to authenticated;
revoke all on function public.save_sheet(cid uuid, uid uuid, doc jsonb, base integer) from public, anon, authenticated, service_role;
grant execute on function public.save_sheet(cid uuid, uid uuid, doc jsonb, base integer) to authenticated;
revoke all on function public.set_init(cid uuid, k text, v numeric) from public, anon, authenticated, service_role;
grant execute on function public.set_init(cid uuid, k text, v numeric) to authenticated;
revoke all on function public.set_map(cid uuid, mid uuid) from public, anon, authenticated, service_role;
grant execute on function public.set_map(cid uuid, mid uuid) to authenticated;
revoke all on function public.touch_updated_at() from public, anon, authenticated, service_role;
grant execute on function public.touch_updated_at() to anon, authenticated, service_role;
revoke all on table public.campaigns from anon, authenticated, service_role;
grant delete, insert, references, select, trigger, truncate, update on table public.campaigns to authenticated;
grant references, trigger, truncate on table public.campaigns to service_role;
revoke all on table public.combats from anon, authenticated, service_role;
grant references, trigger, truncate on table public.combats to anon;
grant delete, insert, references, select, trigger, truncate, update on table public.combats to authenticated;
grant references, trigger, truncate on table public.combats to service_role;
revoke all on table public.docs from anon, authenticated, service_role;
grant references, trigger, truncate on table public.docs to anon;
grant delete, insert, references, select, trigger, truncate, update on table public.docs to authenticated;
grant references, trigger, truncate on table public.docs to service_role;
revoke all on table public.items from anon, authenticated, service_role;
grant delete, insert, select, update on table public.items to authenticated;
grant references, trigger, truncate on table public.items to service_role;
revoke all on table public.map_objs from anon, authenticated, service_role;
grant references, trigger, truncate on table public.map_objs to anon;
grant delete, insert, references, select, trigger, truncate, update on table public.map_objs to authenticated;
grant references, trigger, truncate on table public.map_objs to service_role;
revoke all on table public.map_pings from anon, authenticated, service_role;
grant references, trigger, truncate on table public.map_pings to anon;
grant delete, insert, references, select, trigger, truncate on table public.map_pings to authenticated;
grant references, trigger, truncate on table public.map_pings to service_role;
revoke all on sequence public.map_pings_id_seq from anon, authenticated, service_role;
revoke all on table public.map_views from anon, authenticated, service_role;
grant references, trigger, truncate on table public.map_views to anon;
grant delete, insert, references, select, trigger, truncate, update on table public.map_views to authenticated;
grant references, trigger, truncate on table public.map_views to service_role;
revoke all on table public.maps from anon, authenticated, service_role;
grant references, trigger, truncate on table public.maps to anon;
grant delete, insert, references, select, trigger, truncate, update on table public.maps to authenticated;
grant references, trigger, truncate on table public.maps to service_role;
revoke all on table public.members from anon, authenticated, service_role;
grant delete, references, select, trigger, truncate, update on table public.members to authenticated;
grant references, trigger, truncate on table public.members to service_role;
revoke all on table public.pdocs from anon, authenticated, service_role;
grant delete, insert, references, select, trigger, truncate, update on table public.pdocs to authenticated;
grant references, trigger, truncate on table public.pdocs to service_role;
revoke all on table public.presence from anon, authenticated, service_role;
grant insert, select, update on table public.presence to authenticated;
grant references, trigger, truncate on table public.presence to service_role;
revoke all on table public.rolls from anon, authenticated, service_role;
grant delete, insert, references, select, trigger, truncate on table public.rolls to authenticated;
grant references, trigger, truncate on table public.rolls to service_role;
revoke all on sequence public.rolls_id_seq from anon, authenticated, service_role;
revoke all on table public.shows from anon, authenticated, service_role;
grant delete, insert, select, update on table public.shows to authenticated;
grant references, trigger, truncate on table public.shows to service_role;

commit;
