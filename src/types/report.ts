import type { OrderStatus } from './order';
import type { PaymentMethod } from './payment';

export interface ReportBreakdownItem<TValue extends string> {
  value: TValue;
  count: number;
}

export interface RecentDayReport {
  date: string;
  orders: number;
  value: number;
}

export interface AdminReports {
  totalOrders: number;
  approvedRevenue: number;
  averageOrder: number;
  byStatus: ReportBreakdownItem<OrderStatus>[];
  byPaymentMethod: ReportBreakdownItem<PaymentMethod>[];
  recentDays: RecentDayReport[];
}
