import { applyMoq } from "./moq";
import type { OptionOrderInput, OptionOrderResult } from "./types";

export function calculateOptionOrder(input: OptionOrderInput): OptionOrderResult {
  const linkedDemand = input.deviceDemand * input.bomQuantity * input.attachmentRate;
  const totalRequirement = linkedDemand + input.averageUsage + input.safetyStock + input.bulkDealQuantity;
  const availableStock = Math.max(0, input.normalStock - input.reservedStock - input.blockedStock);
  const netRequirement = Math.max(0, totalRequirement - availableStock - input.openPoSupply);
  return { linkedDemand, totalRequirement, availableStock, netRequirement, finalOrderQty: applyMoq(netRequirement, input.moq) };
}
