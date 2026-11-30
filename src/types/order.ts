import type { Payment, PaymentMethod, PaymentStatus } from './payment';
import type { Template } from './template';
import type { UserProfile } from './user';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAYMENT_REVIEW'
  | 'PAID'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_CONTENT'
  | 'REVIEW'
  | 'READY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderAddon {
  id: string;
  addonSlug: string;
  titleSnapshot: string;
  priceSnapshot: number;
}

export interface OrderStatusHistoryItem {
  id: string;
  orderId: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string | null;
  changedById: string | null;
  createdAt: string;
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  userId: string;
  templateSlug: string;
  status: OrderStatus;
  businessName: string | null;
  customerNotes: string | null;
  basePrice: number;
  addonsTotal: number;
  totalPrice: number;
  estimatedDeliveryDays: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderDetails extends OrderSummary {
  template: Template;
  user: UserProfile;
  addons: OrderAddon[];
  payments: Payment[];
  statusHistory: Array<OrderStatusHistoryItem & { changedBy: UserProfile | null }>;
}

export interface CreateOrderInput {
  templateSlug: string;
  addonSlugs: string[];
  paymentMethod: PaymentMethod;
  businessName?: string;
  customerNotes?: string;
}

export interface CreateOrderResponse {
  orderId: string;
  orderNumber: string;
  paymentId: string;
  paymentStatus: PaymentStatus;
}

export interface UpdateOrderStatusInput {
  status: OrderStatus;
  note?: string;
}
