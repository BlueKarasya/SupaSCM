import { aggregateDemandByMonth } from "../domain/planning/demand-inventory";
import { getDatabaseProvider } from "./provider";
import { getLatestInventoryDate, getOrCreatePlanningCycle, listDemandItems, listInventoryPositions, type DemandItemInput } from "./planning-repository";
import { createSupabaseDemandItem, getLatestSupabaseInventoryDate, getOrCreateSupabasePlanningCycle, listSupabaseDemandItems, listSupabaseInventoryPositions } from "./supabase-repository";

function previousMonthEnd(planMonth: string) { const [year, month] = planMonth.split("-").map(Number); return new Date(Date.UTC(year, month - 1, 0)).toISOString().slice(0, 10); }

export async function getPlanningSnapshot(planMonth: string) {
  if (getDatabaseProvider() === "supabase") {
    const cycle = await getOrCreateSupabasePlanningCycle(planMonth);
    const demandRows = await listSupabaseDemandItems(cycle.id);
    const inventoryAsOf = (await getLatestSupabaseInventoryDate()) || previousMonthEnd(planMonth);
    return { cycle, demandRows, monthlyDemand: aggregateDemandByMonth(demandRows), inventoryAsOf, inventoryRows: await listSupabaseInventoryPositions(inventoryAsOf, planMonth) };
  }
  const { db, close } = await openLocal();
  try {
    const cycle = getOrCreatePlanningCycle(db, planMonth);
    const demandRows = listDemandItems(db, cycle.id);
    const inventoryAsOf = getLatestInventoryDate(db) || previousMonthEnd(planMonth);
    return { cycle, demandRows, monthlyDemand: aggregateDemandByMonth(demandRows), inventoryAsOf, inventoryRows: listInventoryPositions(db, inventoryAsOf, planMonth) };
  } finally { await close(); }
}

export async function saveDemandItem(input: DemandItemInput, planMonth: string) {
  if (getDatabaseProvider() === "supabase") return createSupabaseDemandItem(input);
  const { db, close, persist } = await openLocal();
  try { createLocalDemand(db, input, planMonth); await persist(); } finally { await close(); }
}

async function openLocal() {
  const { openDatabase, persistDatabase } = await import("./client");
  const db = await openDatabase();
  return { db, persist: () => persistDatabase(db), close: async () => db.close() };
}

async function createLocalDemand(db: import("sql.js").Database, input: DemandItemInput, planMonth: string) {
  const { createDemandItem } = await import("./planning-repository");
  const cycle = getOrCreatePlanningCycle(db, planMonth);
  createDemandItem(db, { ...input, cycleId: cycle.id });
}
