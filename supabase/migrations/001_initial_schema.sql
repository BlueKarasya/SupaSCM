create extension if not exists pgcrypto;

create table if not exists public.planning_cycles (id text primary key, plan_month text not null, status text not null default 'DRAFT', version integer not null default 1, due_date date, created_by text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.items (id text primary key, item_code text not null unique, item_type text not null, model_name text, item_name text not null, supplier_name text, origin text, currency text not null default 'KRW', unit_price numeric(18,2) not null default 0, active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.purchasing_rules (id text primary key, item_id text not null references public.items(id), moq numeric(18,3) not null default 1, pack_size numeric(18,3) not null default 1, lead_time_days integer not null default 0, flex_prev_month numeric(8,4) not null default 0.2, flex_prev_prev_month numeric(8,4) not null default 0.3, valid_from date, valid_to date);
create table if not exists public.demand_items (id text primary key, cycle_id text not null references public.planning_cycles(id), source_type text not null check (source_type in ('OL','SFDC','BULK_DEAL')), item_code text not null, customer text, project text, quantity numeric(18,3) not null default 0 check (quantity >= 0), need_month text not null, confidence numeric(5,4) not null default 1 check (confidence between 0 and 1), status text not null default 'CONFIRMED', created_at timestamptz not null default now());
create table if not exists public.inventories (id text primary key, as_of_date date not null, item_code text not null, normal_qty numeric(18,3) not null default 0, reserved_qty numeric(18,3) not null default 0, blocked_qty numeric(18,3) not null default 0, created_at timestamptz not null default now());
create table if not exists public.open_pos (id text primary key, po_no text not null, item_code text not null, supplier_name text, ordered_qty numeric(18,3) not null default 0, open_qty numeric(18,3) not null default 0, eta date, status text not null default 'CONFIRMED', receivable_rate numeric(8,4) not null default 1, created_at timestamptz not null default now());
create table if not exists public.bom_items (id text primary key, parent_model text not null, child_item_code text not null, bom_qty numeric(18,3) not null default 1, required_yn boolean not null default false, common_yn boolean not null default false, valid_from date, valid_to date);
create table if not exists public.attachment_rates (id text primary key, model_code text not null, option_code text not null, rate_3m numeric(8,4) not null default 0, rate_6m numeric(8,4) not null default 0, rate_12m numeric(8,4) not null default 0, selected_period text not null default '6M');
create table if not exists public.usage_averages (id text primary key, item_code text not null, avg_3m numeric(18,3) not null default 0, avg_6m numeric(18,3) not null default 0, avg_12m numeric(18,3) not null default 0, selected_period text not null default '6M');
create table if not exists public.purchase_plans (id text primary key, cycle_id text not null references public.planning_cycles(id), item_code text not null, demand_qty numeric(18,3) not null default 0, safety_stock numeric(18,3) not null default 0, available_qty numeric(18,3) not null default 0, open_po_qty numeric(18,3) not null default 0, net_requirement numeric(18,3) not null default 0, final_order_qty numeric(18,3) not null default 0, unit_price numeric(18,2) not null default 0, amount numeric(18,2) not null default 0, flex_status text not null default 'REVIEW', lead_time_status text not null default 'CHECK', manual_adjustment_reason text, created_at timestamptz not null default now());
create table if not exists public.approval_requests (id text primary key, cycle_id text not null references public.planning_cycles(id), status text not null default 'PENDING', approver text, comment text, created_at timestamptz not null default now(), decided_at timestamptz);
create table if not exists public.audit_logs (id text primary key, entity_type text not null, entity_id text not null, action text not null, before_json jsonb, after_json jsonb, actor_id text, created_at timestamptz not null default now());

create index if not exists demand_items_cycle_month_idx on public.demand_items(cycle_id, need_month);
create index if not exists demand_items_item_month_idx on public.demand_items(item_code, need_month);
create index if not exists inventories_date_item_idx on public.inventories(as_of_date, item_code);
create index if not exists open_pos_item_status_idx on public.open_pos(item_code, status);
create index if not exists purchase_plans_cycle_item_idx on public.purchase_plans(cycle_id, item_code);

alter table public.planning_cycles enable row level security;
alter table public.items enable row level security;
alter table public.purchasing_rules enable row level security;
alter table public.demand_items enable row level security;
alter table public.inventories enable row level security;
alter table public.open_pos enable row level security;
alter table public.bom_items enable row level security;
alter table public.attachment_rates enable row level security;
alter table public.usage_averages enable row level security;
alter table public.purchase_plans enable row level security;
alter table public.approval_requests enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.get_inventory_positions(p_as_of_date date, p_need_month text)
returns table (item_code text, item_name text, item_type text, model_name text, unit_price numeric, normal_qty numeric, reserved_qty numeric, blocked_qty numeric, open_po_qty numeric, demand_qty numeric, available_qty numeric, net_requirement numeric, status text)
language sql security definer set search_path = public
as $$
with inv as (select item_code, sum(normal_qty) normal_qty, sum(reserved_qty) reserved_qty, sum(blocked_qty) blocked_qty from public.inventories where as_of_date = p_as_of_date group by item_code),
po as (select item_code, sum(open_qty * receivable_rate) open_po_qty from public.open_pos where status not in ('CANCELLED','CLOSED') group by item_code),
dem as (select item_code, sum(quantity) demand_qty from public.demand_items where need_month = p_need_month group by item_code),
base as (select i.item_code, i.item_name, i.item_type, i.model_name, i.unit_price, coalesce(inv.normal_qty,0) normal_qty, coalesce(inv.reserved_qty,0) reserved_qty, coalesce(inv.blocked_qty,0) blocked_qty, coalesce(po.open_po_qty,0) open_po_qty, coalesce(dem.demand_qty,0) demand_qty from public.items i left join inv on inv.item_code=i.item_code left join po on po.item_code=i.item_code left join dem on dem.item_code=i.item_code where i.active=true)
select *, greatest(0,normal_qty-reserved_qty-blocked_qty+open_po_qty) available_qty, greatest(0,demand_qty-greatest(0,normal_qty-reserved_qty-blocked_qty+open_po_qty)) net_requirement, case when demand_qty>greatest(0,normal_qty-reserved_qty-blocked_qty+open_po_qty) then '부족' else '충분' end status from base order by item_type,item_code;
$$;

grant select, insert, update on all tables in schema public to anon, authenticated;
grant execute on function public.get_inventory_positions(date,text) to anon, authenticated;

do $$ declare table_name text; begin
  foreach table_name in array array['planning_cycles','items','purchasing_rules','demand_items','inventories','open_pos','bom_items','attachment_rates','usage_averages','purchase_plans','approval_requests','audit_logs'] loop
    execute format('create policy %I_anon_read on public.%I for select to anon, authenticated using (true)', table_name, table_name);
    execute format('create policy %I_anon_write on public.%I for insert to anon, authenticated with check (true)', table_name, table_name);
    execute format('create policy %I_anon_update on public.%I for update to anon, authenticated using (true) with check (true)', table_name, table_name);
  end loop;
end $$;
