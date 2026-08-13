export type DeviceOrderInput = {
  demand: number;
  safetyStock: number;
  normalStock: number;
  reservedStock: number;
  blockedStock: number;
  openPoSupply: number;
  moq: number;
};

export type DeviceOrderResult = { availableStock: number; netRequirement: number; finalOrderQty: number };

export type OptionOrderInput = {
  deviceDemand: number;
  bomQuantity: number;
  attachmentRate: number;
  averageUsage: number;
  safetyStock: number;
  bulkDealQuantity: number;
  normalStock: number;
  reservedStock: number;
  blockedStock: number;
  openPoSupply: number;
  moq: number;
};

export type OptionOrderResult = { linkedDemand: number; totalRequirement: number; availableStock: number; netRequirement: number; finalOrderQty: number };

export type FlexInput = { orderQty: number; previousOl: number; previousPreviousOl: number; previousLimit: number; previousPreviousLimit: number };
export type FlexResult = { status: "정상" | "전전월 기준 확인" | "Flex 초과" | "비교불가"; changeRate: number | null; baseline: "전월" | "전전월" | "없음" };
