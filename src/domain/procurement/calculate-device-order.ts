import { applyMoq } from "./moq";
import type { DeviceOrderInput, DeviceOrderResult } from "./types";

export function calculateDeviceOrder(input: DeviceOrderInput): DeviceOrderResult {
  const availableStock = Math.max(0, input.normalStock - input.reservedStock - input.blockedStock);
  const netRequirement = Math.max(0, input.demand + input.safetyStock - availableStock - input.openPoSupply);
  return { availableStock, netRequirement, finalOrderQty: applyMoq(netRequirement, input.moq) };
}
