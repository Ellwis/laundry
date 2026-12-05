const laundryOrderStatuses = [
  'PENDING',
  'CONFIRMED',
  'PICKED_UP',
  'PROCESSING',
  'READY_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;

export type LaundryOrderStatus = (typeof laundryOrderStatuses)[number];

export function isLaundryOrderStatus(status: string): status is LaundryOrderStatus {
  return laundryOrderStatuses.some((allowedStatus) => allowedStatus === status);
}

const transitions: Record<LaundryOrderStatus, LaundryOrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PICKED_UP', 'CANCELLED'],
  PICKED_UP: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['READY_FOR_DELIVERY', 'CANCELLED'],
  READY_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransitionOrderStatus(from: LaundryOrderStatus, to: LaundryOrderStatus): boolean {
  return transitions[from].includes(to);
}
