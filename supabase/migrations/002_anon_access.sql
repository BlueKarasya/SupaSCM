-- The current MVP has no login/session context, so its server API uses the public anon key.
-- Replace these open MVP policies with auth.uid()-based workspace policies before production data is sensitive.
grant select, insert, update on all tables in schema public to anon, authenticated;
grant execute on function public.get_inventory_positions(date,text) to anon, authenticated;

do $$ declare table_name text; begin
  foreach table_name in array array['planning_cycles','items','purchasing_rules','demand_items','inventories','open_pos','bom_items','attachment_rates','usage_averages','purchase_plans','approval_requests','audit_logs'] loop
    execute format('drop policy if exists %I_anon_read on public.%I', table_name, table_name);
    execute format('drop policy if exists %I_anon_write on public.%I', table_name, table_name);
    execute format('drop policy if exists %I_anon_update on public.%I', table_name, table_name);
    execute format('create policy %I_anon_read on public.%I for select to anon, authenticated using (true)', table_name, table_name);
    execute format('create policy %I_anon_write on public.%I for insert to anon, authenticated with check (true)', table_name, table_name);
    execute format('create policy %I_anon_update on public.%I for update to anon, authenticated using (true) with check (true)', table_name, table_name);
  end loop;
end $$;
