export function canHardDeleteService(orderItemCount: number): boolean {
  return Number.isInteger(orderItemCount) && orderItemCount === 0;
}
