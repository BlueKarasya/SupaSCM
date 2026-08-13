import { NextResponse } from "next/server";
import { saveDemandItem } from "../../../../src/db/planning-service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json() as Record<string, unknown>;
  const planMonth = typeof body.planMonth === "string" ? body.planMonth : "";
  const sourceType = body.sourceType;
  const itemCode = typeof body.itemCode === "string" ? body.itemCode.trim() : "";
  const quantity = Number(body.quantity);
  const needMonth = typeof body.needMonth === "string" ? body.needMonth : "";
  if (!/^\d{4}-\d{2}$/.test(planMonth) || !["OL", "SFDC", "BULK_DEAL"].includes(String(sourceType)) || !itemCode || !Number.isFinite(quantity) || quantity <= 0 || !/^\d{4}-\d{2}$/.test(needMonth)) {
    return NextResponse.json({ error: "계획월도, 출처, 품목코드, 수량, 필요월도를 올바르게 입력해 주세요." }, { status: 400 });
  }
  try { await saveDemandItem({ cycleId: "", sourceType: sourceType as "OL" | "SFDC" | "BULK_DEAL", itemCode, quantity, needMonth, customer: typeof body.customer === "string" ? body.customer : undefined, project: typeof body.project === "string" ? body.project : undefined, confidence: Number.isFinite(Number(body.confidence)) ? Number(body.confidence) : 1 }, planMonth); return NextResponse.json({ ok: true }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "수요 저장에 실패했습니다." }, { status: 500 }); }
}
