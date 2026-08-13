import type { FlexInput, FlexResult } from "./types";

export function evaluateFlex(input: FlexInput): FlexResult {
  if (input.previousOl > 0) {
    const changeRate = (input.orderQty - input.previousOl) / input.previousOl;
    if (Math.abs(changeRate) <= input.previousLimit) return { status: "정상", changeRate, baseline: "전월" };
    if (input.previousPreviousOl > 0) {
      const previousPreviousRate = (input.orderQty - input.previousPreviousOl) / input.previousPreviousOl;
      if (Math.abs(previousPreviousRate) <= input.previousPreviousLimit) return { status: "전전월 기준 확인", changeRate, baseline: "전전월" };
    }
    return { status: "Flex 초과", changeRate, baseline: "전월" };
  }
  if (input.previousPreviousOl > 0) {
    const changeRate = (input.orderQty - input.previousPreviousOl) / input.previousPreviousOl;
    return Math.abs(changeRate) <= input.previousPreviousLimit ? { status: "전전월 기준 확인", changeRate, baseline: "전전월" } : { status: "Flex 초과", changeRate, baseline: "전전월" };
  }
  return { status: "비교불가", changeRate: null, baseline: "없음" };
}
