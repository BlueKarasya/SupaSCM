import { describe, expect, it } from "vitest";
import { openMemoryDatabase, migrateDatabase } from "../../src/db/client";

describe("SQLite schema", () => {
  it("creates the core planning tables without seed business rows", async () => {
    const db = await openMemoryDatabase();
    migrateDatabase(db);
    const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")[0].values.flat();
    expect(tables).toEqual(expect.arrayContaining(["planning_cycles", "items", "purchase_plans"]));
    const count = db.exec("SELECT COUNT(*) FROM planning_cycles")[0].values[0][0];
    expect(count).toBe(0);
  });
});
