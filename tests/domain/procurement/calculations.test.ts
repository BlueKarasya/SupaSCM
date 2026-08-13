import { describe, expect, it } from "vitest";
import { calculateDeviceOrder } from "../../../src/domain/procurement/calculate-device-order";
import { calculateOptionOrder } from "../../../src/domain/procurement/calculate-option-order";
import { evaluateFlex } from "../../../src/domain/procurement/flex";
import { applyMoq } from "../../../src/domain/procurement/moq";

describe("procurement calculations", () => {
  it("calculates device net requirement from demand, stock, safety stock, and open PO", () => {
    expect(calculateDeviceOrder({ demand: 100, safetyStock: 10, normalStock: 40, reservedStock: 5, blockedStock: 0, openPoSupply: 20, moq: 1 })).toMatchObject({ netRequirement: 55, finalOrderQty: 55 });
  });

  it("clamps negative device requirements to zero", () => {
    expect(calculateDeviceOrder({ demand: 10, safetyStock: 0, normalStock: 40, reservedStock: 0, blockedStock: 0, openPoSupply: 0, moq: 1 }).finalOrderQty).toBe(0);
  });

  it("rounds PRT order quantity up to MOQ", () => {
    expect(applyMoq(135, 50)).toBe(150);
  });

  it("calculates option demand from BOM and attachment rate", () => {
    expect(calculateOptionOrder({ deviceDemand: 100, bomQuantity: 1, attachmentRate: 0.6, averageUsage: 5, safetyStock: 10, bulkDealQuantity: 0, normalStock: 30, reservedStock: 0, blockedStock: 0, openPoSupply: 20, moq: 50 })).toMatchObject({ linkedDemand: 60, totalRequirement: 75, netRequirement: 25, finalOrderQty: 50 });
  });

  it("flags flexibility against previous and previous-previous OL", () => {
    expect(evaluateFlex({ orderQty: 115, previousOl: 100, previousPreviousOl: 90, previousLimit: 0.2, previousPreviousLimit: 0.3 }).status).toBe("정상");
    expect(evaluateFlex({ orderQty: 140, previousOl: 100, previousPreviousOl: 90, previousLimit: 0.2, previousPreviousLimit: 0.3 }).status).toBe("Flex 초과");
  });
});
