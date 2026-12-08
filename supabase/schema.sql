-- Café Di Paola: execute uma vez no SQL Editor do Supabase.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(btrim(name)) between 2 and 60),
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  description text not null default '' check (char_length(description) <= 1000),
  price numeric(10,2) check (price > 0),
  weight text not null default '' check (char_length(weight) <= 40),
  category_id uuid references public.categories (id) on delete set null,
  main_image text,
  extra_images text[] not null default '{}' check (cardinality(extra_images) <= 6),
  active boolean not null default true,
  available boolean not null default true,
  color text not null default '#a8432f' check (color ~ '^#[0-9a-fA-F]{6}$'),
  highlight_time text not null default '' check (highlight_time = '' or highlight_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  highlight_label text not null default '' check (char_length(highlight_label) <= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 50000),
  updated_at timestamptz not null default now()
);

-- Estrutura para registro futuro de pedidos. O site ainda NÃO grava pedidos.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity unique,
  customer_name text not null check (char_length(customer_name) between 3 and 120),
  customer_phone text not null check (char_length(customer_phone) between 10 and 20),
  fulfillment text not null check (fulfillment in ('entrega', 'retirada')),
  address text check (char_length(address) <= 400),
  notes text check (char_length(notes) <= 500),
  total numeric(10,2) not null check (total >= 0),
  status text not null default 'novo' check (status in ('novo', 'confirmado', 'em_preparo', 'concluido', 'cancelado')),
  created_at timestamptz not null default now(),
  check (fulfillment <> 'entrega' or btrim(coalesce(address, '')) <> '')
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  quantity int not null check (quantity between 1 and 99),
  unit_price numeric(10,2) not null check (unit_price >= 0)
);

-- Datas de atualização
create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
create trigger settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();

-- Todo novo usuário entra SEM acesso administrativo
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
insert into public.profiles (id, email) select id, email from auth.users on conflict do nothing;

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

-- Segurança por linha
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Ninguém altera perfis pelo site: o papel de admin só é dado pelo SQL Editor
create policy "ver o proprio perfil" on public.profiles for select to authenticated using (id = auth.uid());

create policy "categorias publicas" on public.categories for select using (true);
create policy "admin gerencia categorias" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "visitante ve produtos ativos" on public.products for select using (active);
create policy "admin gerencia produtos" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "configuracoes publicas" on public.site_settings for select using (true);
create policy "admin gerencia configuracoes" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "admin gerencia pedidos" on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin gerencia itens" on public.order_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.site_settings to anon;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.categories, public.products, public.site_settings, public.orders, public.order_items to authenticated;

-- Storage: leitura pública, escrita só de administradores
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site', 'site', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "admin lista imagens" on storage.objects for select to authenticated using (bucket_id = 'site' and public.is_admin());
create policy "admin envia imagens" on storage.objects for insert to authenticated with check (bucket_id = 'site' and public.is_admin());
create policy "admin substitui imagens" on storage.objects for update to authenticated using (bucket_id = 'site' and public.is_admin()) with check (bucket_id = 'site' and public.is_admin());
create policy "admin apaga imagens" on storage.objects for delete to authenticated using (bucket_id = 'site' and public.is_admin());

-- Dados iniciais (editáveis depois no painel). Preços ficam em branco de propósito.
insert into public.site_settings (id, data) values (1, '{
  "whatsapp": "5532999364118",
  "heroOriginTitle": "Cinco gerações produzindo café em Minas.",
  "heroOriginText": "Café especial 100% arábica, de agricultura familiar, na Zona da Mata Mineira.",
  "heroMomentsTitle": "Um café para cada hora do dia.",
  "heroMomentsText": "Premium pela manhã, Gourmet à tarde, Expresso para fechar o dia.",
  "heroCompareTitle": "Seu café precisa de açúcar para descer?",
  "heroCompareText": "O café especial tem cor natural, sabor equilibrado e grãos puros e selecionados.",
  "heroBrewTitle": "Mude uma coisa por vez e prove a diferença.",
  "heroBrewText": "Moagem, proporção ou tempo: altere só um deles e continue provando enquanto o café esfria.",
  "catalogTitle": "Escolha o seu café",
  "catalogText": "O pagamento e a entrega são combinados direto pelo WhatsApp.",
  "storyTitle": "Feito na Zona da Mata Mineira para o mundo.",
  "storyText": "São cinco gerações produzindo café. Um produto artesanal, de agricultura familiar e sem agrotóxicos.",
  "commercialInfo": "",
  "email": "",
  "instagram": "cafedipaola",
  "address": "",
  "logoImage": "/logo.webp",
  "storyImage": ""
}'::jsonb);

insert into public.categories (name) values ('Café especial');

insert into public.products (name, description, weight, main_image, color, highlight_time, highlight_label, category_id, created_at) values
  ('Arábica Premium Equilibrado', 'Torra intermediária, para acompanhar a rotina sem complicar.', '250 g', '/produtos/premium.webp', '#1f6b45', '08:00', 'Para começar o dia', (select id from public.categories where name = 'Café especial'), now() + interval '0 seconds'),
  ('Arábica Gourmet', 'Café acima de 80 pontos, feito para uma pausa sem correria.', '250 g', '/produtos/gourmet.webp', '#b3141c', '14:00', 'Para a pausa da tarde', (select id from public.categories where name = 'Café especial'), now() + interval '1 seconds'),
  ('Expresso Italiano Intenso', 'Torra mais potente e personalidade na xícara. Moagem média.', '250 g', '/produtos/expresso.webp', '#a8432f', '19:00', 'Para fechar o dia', (select id from public.categories where name = 'Café especial'), now() + interval '2 seconds');
