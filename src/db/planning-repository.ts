import type { Database } from "sql.js";
import { calculateInventoryPosition } from "../domain/planning/demand-inventory";

type SqlRow = Record<string, unknown>;

function rows(db: Database, sql: string, params: any[] = []): SqlRow[] {
  const statement = db.prepare(sql);
  statement.bind(params);
  const result: SqlRow[] = [];
  while (statement.step()) result.push(statement.getAsObject() as SqlRow);
  statement.free();
  return result;
}

function value(row: SqlRow, key: string): string | number | null {
  return (row[key] as string | number | null | undefined) ?? null;
}

function id(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export type PlanningCycle = { id: string; planMonth: string; status: string; version: number };

export function getOrCreatePlanningCycle(db: Database, planMonth: string): PlanningCycle {
  const existing = rows(db, "SELECT id, plan_month, status, version FROM planning_cycles WHERE plan_month = ? ORDER BY version DESC LIMIT 1", [planMonth])[0];
  if (existing) return { id: String(value(existing, "id")), planMonth: String(value(existing, "plan_month")), status: String(value(existing, "status")), version: Number(value(existing, "version")) };
  const cycleId = id("cycle");
  const now = new Date().toISOString();
  db.run("INSERT INTO planning_cycles (id, plan_month, status, version, created_at, updated_at) VALUES (?, ?, 'DRAFT', 1, ?, ?)", [cycleId, planMonth, now, now]);
  return { id: cycleId, planMonth, status: "DRAFT", version: 1 };
}

export type DemandItemInput = {
  cycleId: string;
  sourceType: "OL" | "SFDC" | "BULK_DEAL";
  itemCode: string;
  customer?: string;
  project?: string;
  quantity: number;
  needMonth: string;
  confidence?: number;
};

export function createDemandItem(db: Database, input: DemandItemInput) {
  db.run("INSERT INTO demand_items (id, cycle_id, source_type, item_code, customer, project, quantity, need_month, confidence, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?)", [
    id("demand"), input.cycleId, input.sourceType, input.itemCode, input.customer ?? null, input.project ?? null, input.quantity, input.needMonth, input.confidence ?? 1, new Date().toISOString(),
  ]);
}

export function listDemandItems(db: Database, cycleId: string) {
  return rows(db, "SELECT id, source_type AS sourceType, item_code AS itemCode, customer, project, quantity, need_month AS needMonth, confidence, status FROM demand_items WHERE cycle_id = ? ORDER BY need_month, item_code, source_type", [cycleId]).map((row) => ({
    id: String(value(row, "id")), sourceType: String(value(row, "sourceType")), itemCode: String(value(row, "itemCode")), customer: value(row, "customer") as string | null, project: value(row, "project") as string | null, quantity: Number(value(row, "quantity")), needMonth: String(value(row, "needMonth")), confidence: Number(value(row, "confidence")), status: String(value(row, "status")),
  }));
}

export function listInventoryPositions(db: Database, asOfDate: string, needMonth: string) {
  const result = rows(db, `
    SELECT i.item_code AS itemCode, i.item_name AS itemName, i.item_type AS itemType, i.model_name AS modelName, i.unit_price AS unitPrice,
      COALESCE(inv.normal_qty, 0) AS normalQty, COALESCE(inv.reserved_qty, 0) AS reservedQty, COALESCE(inv.blocked_qty, 0) AS blockedQty,
      COALESCE(po.open_po_qty, 0) AS openPoQty, COALESCE(d.demand_qty, 0) AS demandQty
    FROM items i
    LEFT JOIN (
      SELECT item_code, SUM(normal_qty) normal_qty, SUM(reserved_qty) reserved_qty, SUM(blocked_qty) blocked_qty
      FROM inventories WHERE as_of_date = ? GROUP BY item_code
    ) inv ON inv.item_code = i.item_code
    LEFT JOIN (
      SELECT item_code, SUM(open_qty) open_po_qty FROM open_pos WHERE status NOT IN ('CANCELLED', 'CLOSED') GROUP BY item_code
    ) po ON po.item_code = i.item_code
    LEFT JOIN (
      SELECT item_code, SUM(quantity) demand_qty FROM demand_items WHERE need_month = ? GROUP BY item_code
    ) d ON d.item_code = i.item_code
    WHERE i.active = 1 ORDER BY i.item_type, i.item_code
  `, [asOfDate, needMonth]);
  return result.map((row) => {
    const normalQty = Number(value(row, "normalQty"));
    const reservedQty = Number(value(row, "reservedQty"));
    const blockedQty = Number(value(row, "blockedQty"));
    const openPoQty = Number(value(row, "openPoQty"));
    const demandQty = Number(value(row, "demandQty"));
    return { itemCode: String(value(row, "itemCode")), itemName: String(value(row, "itemName")), itemType: String(value(row, "itemType")), modelName: value(row, "modelName") as string | null, unitPrice: Number(value(row, "unitPrice")), normalQty, reservedQty, blockedQty, openPoQty, demandQty, ...calculateInventoryPosition({ normalQty, reservedQty, blockedQty, openPoQty, demandQty }) };
  });
}

export function getLatestInventoryDate(db: Database): string | null {
  const row = rows(db, "SELECT MAX(as_of_date) AS asOfDate FROM inventories")[0];
  return value(row ?? {}, "asOfDate") as string | null;
}
