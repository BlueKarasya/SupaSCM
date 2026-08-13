import { describe, expect, it } from "vitest";
import { aggregateDemandByMonth, calculateInventoryPosition } from "../../../src/domain/planning/demand-inventory";

describe("demand and inventory summaries", () => {
  it("aggregates demand by need month and source", () => {
    expect(aggregateDemandByMonth([
      { sourceType: "OL", itemCode: "MFP-01", quantity: 10, needMonth: "2026-08" },
      { sourceType: "SFDC", itemCode: "MFP-01", quantity: 5, needMonth: "2026-08" },
      { sourceType: "OL", itemCode: "MFP-01", quantity: 7, needMonth: "2026-09" },
    ])).toEqual([
      { month: "2026-08", totalQty: 15, olQty: 10, sfdcQty: 5, bulkDealQty: 0 },
      { month: "2026-09", totalQty: 7, olQty: 7, sfdcQty: 0, bulkDealQty: 0 },
    ]);
  });

  it("calculates available inventory after reservations, blocked stock, and open PO", () => {
    expect(calculateInventoryPosition({
      normalQty: 40,
      reservedQty: 5,
      blockedQty: 3,
      openPoQty: 20,
      demandQty: 45,
    })).toMatchObject({ availableQty: 52, netRequirement: 0, status: "충분" });
  });

  it("flags shortage when demand exceeds available inventory", () => {
    expect(calculateInventoryPosition({
      normalQty: 10,
      reservedQty: 2,
      blockedQty: 1,
      openPoQty: 0,
      demandQty: 20,
    })).toMatchObject({ availableQty: 7, netRequirement: 13, status: "부족" });
  });
});
