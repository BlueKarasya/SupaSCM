import { NextResponse } from "next/server";
import { openDatabase, persistDatabase } from "../../../src/db/client";
import { aggregateDemandByMonth } from "../../../src/domain/planning/demand-inventory";
import { getLatestInventoryDate, getOrCreatePlanningCycle, listDemandItems, listInventoryPositions } from "../../../src/db/planning-repository";

export const runtime = "nodejs";

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function previousMonthEnd(planMonth: string) {
  const [year, month] = planMonth.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 0)).toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  const planMonth = new URL(request.url).searchParams.get("planMonth") || currentMonth();
  const db = await openDatabase();
  try {
    const cycle = getOrCreatePlanningCycle(db, planMonth);
    const demandRows = listDemandItems(db, cycle.id);
    const inventoryAsOf = getLatestInventoryDate(db) || previousMonthEnd(planMonth);
    return NextResponse.json({ cycle, demandRows, monthlyDemand: aggregateDemandByMonth(demandRows), inventoryAsOf, inventoryRows: listInventoryPositions(db, inventoryAsOf, planMonth) });
  } finally {
    await persistDatabase(db);
    db.close();
  }
}
