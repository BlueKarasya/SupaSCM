export function applyMoq(quantity: number, moq: number): number {
  if (quantity <= 0) return 0;
  if (moq <= 0) return quantity;
  return Math.ceil(quantity / moq) * moq;
}
