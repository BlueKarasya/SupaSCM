import { NextResponse } from "next/server";
import { getDatabaseProvider, hasSupabaseConfig } from "../../../src/db/provider";
import { getPlanningSnapshot } from "../../../src/db/planning-service";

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
  try { return NextResponse.json(await getPlanningSnapshot(planMonth)); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "계획 데이터를 조회하지 못했습니다.", provider: getDatabaseProvider(), supabaseConfigured: hasSupabaseConfig() }, { status: 500 }); }
}
