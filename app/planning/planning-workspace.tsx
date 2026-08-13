"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type DemandRow = { id: string; sourceType: string; itemCode: string; customer: string | null; project: string | null; quantity: number; needMonth: string; confidence: number; status: string };
type MonthlyDemand = { month: string; totalQty: number; olQty: number; sfdcQty: number; bulkDealQty: number };
type InventoryRow = { itemCode: string; itemName: string; itemType: string; modelName: string | null; unitPrice: number; normalQty: number; reservedQty: number; blockedQty: number; openPoQty: number; demandQty: number; availableQty: number; netRequirement: number; status: "충분" | "부족" };
type PlanningData = { cycle: { id: string; planMonth: string; status: string }; demandRows: DemandRow[]; monthlyDemand: MonthlyDemand[]; inventoryAsOf: string; inventoryRows: InventoryRow[] };

const initialForm = { sourceType: "OL", itemCode: "", quantity: "", needMonth: "2026-08", customer: "", project: "" };

export function PlanningWorkspace() {
  const [planMonth, setPlanMonth] = useState("2026-08");
  const [activeTab, setActiveTab] = useState<"demand" | "inventory">("demand");
  const [data, setData] = useState<PlanningData | null>(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/planning?planMonth=${planMonth}`, { cache: "no-store" });
      if (!response.ok) throw new Error("데이터를 불러오지 못했습니다.");
      setData(await response.json() as PlanningData);
    } catch (e) { setError(e instanceof Error ? e.message : "데이터를 불러오지 못했습니다."); } finally { setLoading(false); }
  }

  useEffect(() => { setForm((current) => ({ ...current, needMonth: planMonth })); void load(); }, [planMonth]);

  const totalDemand = useMemo(() => data?.demandRows.reduce((sum, row) => sum + row.quantity, 0) ?? 0, [data]);
  const shortageCount = useMemo(() => data?.inventoryRows.filter((row) => row.status === "부족").length ?? 0, [data]);

  async function submitDemand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/planning/demand", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, planMonth, quantity: Number(form.quantity) }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "수요 저장에 실패했습니다.");
      setMessage("수요가 저장되었습니다."); setForm({ ...initialForm, needMonth: planMonth }); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "수요 저장에 실패했습니다."); } finally { setSaving(false); }
  }

  return <section className="planning-workspace">
    <div className="planning-toolbar"><div><span className="category-eyebrow">CURRENT PLANNING CYCLE</span><strong>{data?.cycle.planMonth ?? planMonth} 구매계획</strong></div><label>계획월도<input type="month" value={planMonth} onChange={(e) => setPlanMonth(e.target.value)} /></label></div>
    <div className="planning-kpis"><div><span>확정 수요</span><strong>{totalDemand.toLocaleString()} 대</strong><small>{data?.demandRows.length ?? 0}건의 입력 수요</small></div><div><span>재고 품목</span><strong>{data?.inventoryRows.length ?? 0} 개</strong><small>전월 말 기준 {data?.inventoryAsOf ?? "-"}</small></div><div className={shortageCount ? "warning" : "ok"}><span>부족 품목</span><strong>{shortageCount} 개</strong><small>{shortageCount ? "발주 검토가 필요합니다." : "현재 부족 품목이 없습니다."}</small></div></div>
    <div className="planning-tabs"><button className={activeTab === "demand" ? "active" : ""} onClick={() => setActiveTab("demand")}>수요 확인</button><button className={activeTab === "inventory" ? "active" : ""} onClick={() => setActiveTab("inventory")}>재고 확인</button></div>
    {loading && <div className="workspace-empty">데이터를 불러오는 중입니다.</div>}
    {!loading && error && <div className="workspace-error">{error}</div>}
    {!loading && !error && activeTab === "demand" && <div className="planning-grid"><div className="workspace-panel"><div className="panel-title"><div><span className="section-kicker">DEMAND INPUT</span><h2>수요 입력</h2></div><small>OL · SFDC · Bulk-deal</small></div><form className="demand-form" onSubmit={submitDemand}><label>출처<select value={form.sourceType} onChange={(e) => setForm({ ...form, sourceType: e.target.value })}><option value="OL">OL</option><option value="SFDC">SFDC</option><option value="BULK_DEAL">Bulk-deal</option></select></label><label>품목코드<input required value={form.itemCode} onChange={(e) => setForm({ ...form, itemCode: e.target.value })} placeholder="예: MFP-01" /></label><label>수량<input required min="0.1" step="0.1" type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label><label>필요월도<input required type="month" value={form.needMonth} onChange={(e) => setForm({ ...form, needMonth: e.target.value })} /></label><label>고객/프로젝트<input value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="선택 입력" /></label><button className="primary-button" disabled={saving}>{saving ? "저장 중..." : "수요 저장 →"}</button></form>{message && <p className="success-message">{message}</p>}</div><div className="workspace-panel"><div className="panel-title"><div><span className="section-kicker">MONTHLY DEMAND</span><h2>월별 수요 Trend</h2></div><small>현재 계획 사이클</small></div>{data?.monthlyDemand.length ? <div className="trend-table"><div className="trend-head"><span>필요월도</span><span>전체</span><span>OL</span><span>SFDC</span><span>Bulk</span></div>{data.monthlyDemand.map((row) => <div className="trend-row" key={row.month}><span>{row.month}</span><strong>{row.totalQty.toLocaleString()}</strong><span>{row.olQty.toLocaleString()}</span><span>{row.sfdcQty.toLocaleString()}</span><span>{row.bulkDealQty.toLocaleString()}</span></div>)}</div> : <div className="workspace-empty compact">아직 입력된 수요가 없습니다.</div>}</div><div className="workspace-panel demand-list-panel"><div className="panel-title"><div><span className="section-kicker">SOURCE DETAIL</span><h2>수요 입력 내역</h2></div><small>{data?.demandRows.length ?? 0}건</small></div>{data?.demandRows.length ? <div className="data-table demand-table"><div className="data-head"><span>출처</span><span>품목코드</span><span>필요월도</span><span>수량</span><span>상태</span></div>{data.demandRows.map((row) => <div className="data-row" key={row.id}><span className={`source-badge ${row.sourceType.toLowerCase()}`}>{row.sourceType}</span><span>{row.itemCode}</span><span>{row.needMonth}</span><strong>{row.quantity.toLocaleString()}</strong><span className="status-text">{row.status}</span></div>)}</div> : <div className="workspace-empty compact">OL, SFDC 또는 Bulk-deal 수요를 입력하면 이곳에 표시됩니다.</div>}</div></div>}
    {!loading && !error && activeTab === "inventory" && <div className="workspace-panel inventory-panel"><div className="panel-title"><div><span className="section-kicker">INVENTORY POSITION</span><h2>재고 및 Open PO</h2></div><small>기준일 {data?.inventoryAsOf ?? "-"}</small></div>{data?.inventoryRows.length ? <div className="data-table inventory-table"><div className="data-head"><span>품목</span><span>구분</span><span>정상</span><span>예약</span><span>Blocked</span><span>Open PO</span><span>가용재고</span><span>수요</span><span>상태</span></div>{data.inventoryRows.map((row) => <div className="data-row" key={row.itemCode}><div><strong>{row.itemCode}</strong><small>{row.itemName}</small></div><span>{row.itemType}</span><span>{row.normalQty.toLocaleString()}</span><span>{row.reservedQty.toLocaleString()}</span><span>{row.blockedQty.toLocaleString()}</span><span>{row.openPoQty.toLocaleString()}</span><strong>{row.availableQty.toLocaleString()}</strong><span>{row.demandQty.toLocaleString()}</span><span className={`inventory-status ${row.status === "부족" ? "shortage" : "sufficient"}`}>{row.status === "부족" ? `부족 ${row.netRequirement.toLocaleString()}` : "충분"}</span></div>)}</div> : <div className="workspace-empty">등록된 품목/재고 데이터가 없습니다. 더미데이터 Excel의 품목·재고 시트를 기준으로 입력할 수 있습니다.</div>}</div>}
  </section>;
}
