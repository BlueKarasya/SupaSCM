import { describe, expect, it } from "vitest";
import { migrateDatabase } from "../../src/db/client";
import { createDemandItem, getOrCreatePlanningCycle, listDemandItems, listInventoryPositions } from "../../src/db/planning-repository";
import { openMemoryDatabase } from "../../src/db/client";

describe("planning repository", () => {
  it("creates a planning cycle and persists demand rows", async () => {
    const db = await openMemoryDatabase();
    migrateDatabase(db);
    const cycle = getOrCreatePlanningCycle(db, "2026-08");
    createDemandItem(db, { cycleId: cycle.id, sourceType: "OL", itemCode: "MFP-01", quantity: 12, needMonth: "2026-08", confidence: 0.9 });
    expect(listDemandItems(db, cycle.id)).toMatchObject([{ itemCode: "MFP-01", quantity: 12, sourceType: "OL" }]);
    db.close();
  });

  it("returns inventory positions with open PO supply", async () => {
    const db = await openMemoryDatabase();
    migrateDatabase(db);
    db.run("INSERT INTO items (id,item_code,item_type,item_name,unit_price,created_at,updated_at) VALUES ('i1','MFP-01','PRT','Demo Printer',100000,datetime('now'),datetime('now'))");
    db.run("INSERT INTO inventories (id,as_of_date,item_code,normal_qty,reserved_qty,blocked_qty,created_at) VALUES ('inv1','2026-07-31','MFP-01',10,2,1,datetime('now'))");
    db.run("INSERT INTO open_pos (id,po_no,item_code,ordered_qty,open_qty,eta,created_at) VALUES ('po1','PO-001','MFP-01',20,15,'2026-08-20',datetime('now'))");
    expect(listInventoryPositions(db, "2026-07-31", "2026-08")).toMatchObject([{ itemCode: "MFP-01", normalQty: 10, openPoQty: 15, availableQty: 22 }]);
    db.close();
  });
});
