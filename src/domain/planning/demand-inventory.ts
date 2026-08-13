export type DemandSummaryInput = {
  sourceType: string;
  itemCode: string;
  quantity: number;
  needMonth: string;
};

export type MonthlyDemandSummary = {
  month: string;
  totalQty: number;
  olQty: number;
  sfdcQty: number;
  bulkDealQty: number;
};

export function aggregateDemandByMonth(rows: DemandSummaryInput[]): MonthlyDemandSummary[] {
  const byMonth = new Map<string, MonthlyDemandSummary>();
  for (const row of rows) {
    const current = byMonth.get(row.needMonth) ?? { month: row.needMonth, totalQty: 0, olQty: 0, sfdcQty: 0, bulkDealQty: 0 };
    const quantity = Number.isFinite(row.quantity) ? row.quantity : 0;
    current.totalQty += quantity;
    if (row.sourceType === "OL") current.olQty += quantity;
    if (row.sourceType === "SFDC") current.sfdcQty += quantity;
    if (row.sourceType === "BULK_DEAL") current.bulkDealQty += quantity;
    byMonth.set(row.needMonth, current);
  }
  return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));
}

export type InventoryPositionInput = {
  normalQty: number;
  reservedQty: number;
  blockedQty: number;
  openPoQty: number;
  demandQty: number;
};

export type InventoryPosition = {
  availableQty: number;
  netRequirement: number;
  status: "충분" | "부족";
};

export function calculateInventoryPosition(input: InventoryPositionInput): InventoryPosition {
  const availableQty = Math.max(0, input.normalQty - input.reservedQty - input.blockedQty + input.openPoQty);
  const netRequirement = Math.max(0, input.demandQty - availableQty);
  return { availableQty, netRequirement, status: netRequirement > 0 ? "부족" : "충분" };
}
