import { getSupabaseClient } from "./supabase-client";
import type { DemandItemInput, PlanningCycle } from "./planning-repository";

function id(prefix: string) { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }

export async function getOrCreateSupabasePlanningCycle(planMonth: string): Promise<PlanningCycle> {
  const supabase = getSupabaseClient();
  const existing = await supabase.from("planning_cycles").select("id,plan_month,status,version").eq("plan_month", planMonth).order("version", { ascending: false }).limit(1).maybeSingle();
  if (existing.error) throw existing.error;
  if (existing.data) return { id: existing.data.id, planMonth: existing.data.plan_month, status: existing.data.status, version: existing.data.version };
  const created = await supabase.from("planning_cycles").insert({ id: id("cycle"), plan_month: planMonth, status: "DRAFT", version: 1 }).select("id,plan_month,status,version").single();
  if (created.error) throw created.error;
  return { id: created.data.id, planMonth: created.data.plan_month, status: created.data.status, version: created.data.version };
}

export async function createSupabaseDemandItem(input: DemandItemInput) {
  const supabase = getSupabaseClient();
  const result = await supabase.from("demand_items").insert({ id: id("demand"), cycle_id: input.cycleId, source_type: input.sourceType, item_code: input.itemCode, customer: input.customer ?? null, project: input.project ?? null, quantity: input.quantity, need_month: input.needMonth, confidence: input.confidence ?? 1, status: "CONFIRMED" });
  if (result.error) throw result.error;
}

export async function listSupabaseDemandItems(cycleId: string) {
  const result = await getSupabaseClient().from("demand_items").select("id,source_type,item_code,customer,project,quantity,need_month,confidence,status").eq("cycle_id", cycleId).order("need_month").order("item_code");
  if (result.error) throw result.error;
  return (result.data ?? []).map((row: any) => ({ id: row.id, sourceType: row.source_type, itemCode: row.item_code, customer: row.customer, project: row.project, quantity: Number(row.quantity), needMonth: row.need_month, confidence: Number(row.confidence), status: row.status }));
}

export async function getLatestSupabaseInventoryDate() {
  const result = await getSupabaseClient().from("inventories").select("as_of_date").order("as_of_date", { ascending: false }).limit(1).maybeSingle();
  if (result.error) throw result.error;
  return result.data?.as_of_date ?? null;
}

export async function listSupabaseInventoryPositions(asOfDate: string, needMonth: string) {
  const result = await getSupabaseClient().rpc("get_inventory_positions", { p_as_of_date: asOfDate, p_need_month: needMonth });
  if (result.error) throw result.error;
  return (result.data ?? []).map((row: any) => ({ itemCode: row.item_code, itemName: row.item_name, itemType: row.item_type, modelName: row.model_name, unitPrice: Number(row.unit_price), normalQty: Number(row.normal_qty), reservedQty: Number(row.reserved_qty), blockedQty: Number(row.blocked_qty), openPoQty: Number(row.open_po_qty), demandQty: Number(row.demand_qty), availableQty: Number(row.available_qty), netRequirement: Number(row.net_requirement), status: row.status as "충분" | "부족" }));
}
