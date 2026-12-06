import { mockOrders } from '@/mocks/orders.mock';
import { mockCardToCardInstructions } from '@/mocks/payments.mock';
import { mockAddons, mockTemplates } from '@/mocks/templates.mock';
import { mockUsers } from '@/mocks/users.mock';
import type { AuthUser } from '@/types/auth';
import type { OrderDetails, OrderStatus, UpdateOrderStatusInput } from '@/types/order';
import type { AdminPaymentReviewItem, Payment, PaymentMethod, PaymentStatus, ReviewPaymentInput, SubmitCardReceiptInput } from '@/types/payment';
import type { AdminReports } from '@/types/report';
import type { Addon, Template } from '@/types/template';
import type { AdminUserSummary, UpdateProfileInput, UserProfile } from '@/types/user';
import { createOrderSchema, requestOtpSchema, reviewPaymentSchema, submitCardReceiptSchema, updateOrderStatusSchema, updateProfileSchema, verifyOtpSchema } from '@/lib/validators';

interface MockDatabase {
  users: UserProfile[];
  orders: OrderDetails[];
  currentUserId: string | null;
  pendingOtp: {
    phone: string;
    code: string;
    expiresAt: string;
  } | null;
}

const STORAGE_KEY = 'ready-site-front-mock-db';
const DEFAULT_OTP = '11111';
const DEFAULT_USER_ID = 'user-demo';

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const createInitialDatabase = (): MockDatabase => ({
  users: clone(mockUsers),
  orders: clone(mockOrders),
  currentUserId: null,
  pendingOtp: null,
});

const isBrowser = (): boolean => typeof window !== 'undefined';

const readDatabase = (): MockDatabase => {
  if (!isBrowser()) {
    return createInitialDatabase();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = createInitialDatabase();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    const database = JSON.parse(raw) as MockDatabase;
    // Remove the old automatically signed-in demo account from existing browsers.
    if (database.currentUserId === DEFAULT_USER_ID) {
      database.currentUserId = null;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
    }
    return database;
  } catch {
    const reset = createInitialDatabase();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reset));
    return reset;
  }
};

const writeDatabase = (database: MockDatabase): void => {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
};

const mutateDatabase = <T>(mutator: (database: MockDatabase) => T): T => {
  const database = readDatabase();
  const result = mutator(database);
  writeDatabase(database);
  return result;
};

const getCurrentUserRecord = (database: MockDatabase): UserProfile | null =>
  database.currentUserId
    ? database.users.find((user) => user.id === database.currentUserId) ?? null
    : null;

const requireCurrentUser = (database: MockDatabase): UserProfile => {
  const user = getCurrentUserRecord(database);
  if (!user) {
    throw new Error('ابتدا وارد حساب شوید.');
  }
  return user;
};

const requireAdminUser = (database: MockDatabase): UserProfile => {
  return database.users.find((user) => user.role === 'ADMIN') ?? requireCurrentUser(database);
};

const formatOrderNumber = (): string => {
  const date = new Date();
  const yy = date.getUTCFullYear().toString().slice(-2);
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `RS-${yy}${mm}${dd}-${suffix}`;
};

const resolveTemplate = (slug: string): Template => {
  const template = mockTemplates.find((item) => item.slug === slug);
  if (!template) {
    throw new Error('قالب انتخاب‌شده در دسترس نیست.');
  }
  return clone(template);
};

const resolveAddons = (slugs: string[]): Addon[] => {
  const addons = mockAddons.filter((item) => slugs.includes(item.slug));
  if (addons.length !== slugs.length) {
    throw new Error('یکی از امکانات انتخاب‌شده در دسترس نیست.');
  }
  return clone(addons.sort((a, b) => a.sortOrder - b.sortOrder));
};

const buildPaymentDraft = (orderId: string, amount: number, method: PaymentMethod): Payment => {
  const now = new Date().toISOString();
  const status: PaymentStatus = method === 'CARD_TO_CARD' ? 'AWAITING_RECEIPT' : 'PENDING';
  return {
    id: `payment-${crypto.randomUUID()}`,
    orderId,
    method,
    status,
    amount,
    transactionReference: null,
    receiptUrl: null,
    payerName: null,
    reviewedById: null,
    reviewedAt: null,
    adminNote: null,
    providerReference: null,
    createdAt: now,
    updatedAt: now,
  };
};

const appendHistory = (
  order: OrderDetails,
  input: { fromStatus: OrderStatus | null; toStatus: OrderStatus; note: string | null; changedBy: UserProfile | null },
): void => {
  order.statusHistory.push({
    id: `history-${crypto.randomUUID()}`,
    orderId: order.id,
    fromStatus: input.fromStatus,
    toStatus: input.toStatus,
    note: input.note,
    changedById: input.changedBy?.id ?? null,
    createdAt: new Date().toISOString(),
    changedBy: input.changedBy,
  });
};

const getAllOrders = (database: MockDatabase): OrderDetails[] =>
  clone(database.orders).sort((left, right) => right.createdAt.localeCompare(left.createdAt));

export const mockStore = {
  reset(): void {
    writeDatabase(createInitialDatabase());
  },

  getCatalog(): { templates: Template[]; addons: Addon[] } {
    return {
      templates: clone(mockTemplates).sort((left, right) => left.sortOrder - right.sortOrder),
      addons: clone(mockAddons).sort((left, right) => left.sortOrder - right.sortOrder),
    };
  },

  requestOtp(phone: string): { success: true; expiresIn: number; devCode: string } {
    const parsed = requestOtpSchema.parse({ phone });
    return mutateDatabase((database) => {
      database.pendingOtp = {
        phone: parsed.phone,
        code: DEFAULT_OTP,
        expiresAt: new Date(Date.now() + 2 * 60 * 1000).toISOString(),
      };
      return { success: true as const, expiresIn: 120, devCode: DEFAULT_OTP };
    });
  },

  verifyOtp(phone: string, code: string): { user: AuthUser } {
    const parsed = verifyOtpSchema.parse({ phone, code });
    return mutateDatabase((database) => {
      if (!database.pendingOtp || database.pendingOtp.phone !== parsed.phone || database.pendingOtp.code !== parsed.code) {
        throw new Error('کد واردشده صحیح نیست.');
      }

      if (new Date(database.pendingOtp.expiresAt).getTime() < Date.now()) {
        throw new Error('کد ورود منقضی شده است.');
      }

      let user = database.users.find((item) => item.phone === parsed.phone) ?? null;
      if (!user) {
        user = {
          id: `user-${crypto.randomUUID()}`,
          phone: parsed.phone,
          role: 'USER',
          firstName: null,
          lastName: null,
          email: null,
          businessName: null,
          createdAt: new Date().toISOString(),
        };
        database.users.unshift(user);
      }

      database.currentUserId = user.id;
      database.pendingOtp = null;
      return { user };
    });
  },

  logout(): void {
    mutateDatabase((database) => {
      database.currentUserId = null;
      database.pendingOtp = null;
    });
  },

  getCurrentUser(): AuthUser | null {
    const database = readDatabase();
    return database.currentUserId
      ? database.users.find((user) => user.id === database.currentUserId) ?? null
      : null;
  },

  getUserDashboardSummary(): { orders: OrderDetails[]; approvedRevenue: number } {
    const database = readDatabase();
    const currentUser = requireCurrentUser(database);
    const orders = getAllOrders(database).filter((order) => order.userId === currentUser.id);
    const approvedRevenue = orders
      .flatMap((order) => order.payments)
      .filter((payment) => payment.status === 'APPROVED')
      .reduce((sum, payment) => sum + payment.amount, 0);

    return { orders, approvedRevenue };
  },

  getCurrentUserOrders(): OrderDetails[] {
    const database = readDatabase();
    const currentUser = requireCurrentUser(database);
    return getAllOrders(database).filter((order) => order.userId === currentUser.id);
  },

  getCurrentUserOrder(orderId: string): OrderDetails {
    const database = readDatabase();
    const currentUser = requireCurrentUser(database);
    const order = database.orders.find((item) => item.id === orderId && item.userId === currentUser.id);
    if (!order) {
      throw new Error('سفارش پیدا نشد.');
    }
    return clone(order);
  },

  getCurrentUserProfile(): UserProfile {
    const database = readDatabase();
    return clone(requireCurrentUser(database));
  },

  updateCurrentUserProfile(input: UpdateProfileInput): UserProfile {
    const parsed = updateProfileSchema.parse(input);
    return mutateDatabase((database) => {
      const currentUser = requireCurrentUser(database);
      currentUser.firstName = parsed.firstName || null;
      currentUser.lastName = parsed.lastName || null;
      currentUser.email = parsed.email || null;
      currentUser.businessName = parsed.businessName || null;

      database.orders.forEach((order) => {
        if (order.userId === currentUser.id) {
          order.user = clone(currentUser);
          order.statusHistory = order.statusHistory.map((item) => ({
            ...item,
            changedBy: item.changedById === currentUser.id ? clone(currentUser) : item.changedBy,
          }));
        }
      });

      return clone(currentUser);
    });
  },

  createOrder(input: { templateSlug: string; addonSlugs: string[]; paymentMethod: PaymentMethod; businessName?: string; customerNotes?: string }) {
    const parsed = createOrderSchema.parse(input);
    return mutateDatabase((database) => {
      const currentUser = requireCurrentUser(database);
      const template = resolveTemplate(parsed.templateSlug);
      const addons = resolveAddons([...new Set(parsed.addonSlugs)]);
      const now = new Date().toISOString();
      const orderId = `order-${crypto.randomUUID()}`;
      const addonsTotal = addons.reduce((sum, addon) => sum + addon.price, 0);
      const totalPrice = template.basePrice + addonsTotal;
      const payment = buildPaymentDraft(orderId, totalPrice, parsed.paymentMethod);

      const order: OrderDetails = {
        id: orderId,
        orderNumber: formatOrderNumber(),
        userId: currentUser.id,
        templateSlug: template.slug,
        status: 'PENDING_PAYMENT',
        businessName: parsed.businessName || currentUser.businessName,
        customerNotes: parsed.customerNotes || null,
        basePrice: template.basePrice,
        addonsTotal,
        totalPrice,
        estimatedDeliveryDays: template.deliveryDays,
        createdAt: now,
        updatedAt: now,
        template,
        user: clone(currentUser),
        addons: addons.map((addon) => ({
          id: `order-addon-${crypto.randomUUID()}`,
          addonSlug: addon.slug,
          titleSnapshot: addon.title,
          priceSnapshot: addon.price,
        })),
        payments: [payment],
        statusHistory: [],
      };

      appendHistory(order, {
        fromStatus: null,
        toStatus: 'PENDING_PAYMENT',
        note: 'ثبت سفارش',
        changedBy: currentUser,
      });

      database.orders.unshift(order);

      return {
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentId: payment.id,
        paymentStatus: payment.status,
      };
    });
  },

  submitCardReceipt(paymentId: string, input: SubmitCardReceiptInput): Payment {
    const parsed = submitCardReceiptSchema.parse(input);
    return mutateDatabase((database) => {
      const currentUser = requireCurrentUser(database);
      const order = database.orders.find((item) => item.userId === currentUser.id && item.payments.some((payment) => payment.id === paymentId));
      const payment = order?.payments.find((item) => item.id === paymentId && item.method === 'CARD_TO_CARD');

      if (!order || !payment) {
        throw new Error('پرداخت پیدا نشد.');
      }

      payment.transactionReference = parsed.transactionReference;
      payment.payerName = parsed.payerName;
      payment.receiptUrl = parsed.receiptUrl || null;
      payment.status = 'AWAITING_REVIEW';
      payment.updatedAt = new Date().toISOString();
      payment.adminNote = null;

      if (order.status === 'PENDING_PAYMENT') {
        const fromStatus = order.status;
        order.status = 'PAYMENT_REVIEW';
        order.updatedAt = payment.updatedAt;
        appendHistory(order, {
          fromStatus,
          toStatus: 'PAYMENT_REVIEW',
          note: 'رسید کارت به کارت توسط مشتری ثبت شد.',
          changedBy: currentUser,
        });
      }

      return clone(payment);
    });
  },

  getCardToCardInstructions() {
    return clone(mockCardToCardInstructions);
  },

  getAdminDashboardSummary() {
    const database = readDatabase();
    requireAdminUser(database);
    const orders = getAllOrders(database);
    const usersCount = database.users.filter((user) => user.role === 'USER').length;
    const revenue = orders
      .flatMap((order) => order.payments)
      .filter((payment) => payment.status === 'APPROVED')
      .reduce((sum, payment) => sum + payment.amount, 0);
    const pendingPayments = orders.flatMap((order) => order.payments).filter((payment) => payment.status === 'AWAITING_REVIEW').length;

    return {
      ordersCount: orders.length,
      usersCount,
      revenue,
      pendingPayments,
      recentOrders: orders.slice(0, 8),
    };
  },

  getAdminOrders(): OrderDetails[] {
    const database = readDatabase();
    requireAdminUser(database);
    return getAllOrders(database);
  },

  getAdminOrder(orderId: string): OrderDetails {
    const database = readDatabase();
    requireAdminUser(database);
    const order = database.orders.find((item) => item.id === orderId);
    if (!order) {
      throw new Error('سفارش پیدا نشد.');
    }
    return clone(order);
  },

  updateOrderStatus(orderId: string, input: UpdateOrderStatusInput): OrderDetails {
    const parsed = updateOrderStatusSchema.parse(input);
    return mutateDatabase((database) => {
      const admin = requireAdminUser(database);
      const order = database.orders.find((item) => item.id === orderId);
      if (!order) {
        throw new Error('سفارش پیدا نشد.');
      }

      if (order.status !== parsed.status) {
        const fromStatus = order.status;
        order.status = parsed.status;
        order.updatedAt = new Date().toISOString();
        appendHistory(order, {
          fromStatus,
          toStatus: parsed.status,
          note: parsed.note || null,
          changedBy: admin,
        });
      }

      return clone(order);
    });
  },

  getAdminPayments(): AdminPaymentReviewItem[] {
    const database = readDatabase();
    requireAdminUser(database);
    return clone(
      database.orders
        .flatMap((order) =>
          order.payments.map((payment) => ({
            ...payment,
            order: {
              id: order.id,
              orderNumber: order.orderNumber,
              templateTitle: order.template.title,
              customerName: [order.user.firstName, order.user.lastName].filter(Boolean).join(' ') || order.user.phone,
              customerPhone: order.user.phone,
            },
          })),
        )
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    );
  },

  reviewPayment(paymentId: string, input: ReviewPaymentInput): Payment {
    const parsed = reviewPaymentSchema.parse(input);
    return mutateDatabase((database) => {
      const admin = requireAdminUser(database);
      const order = database.orders.find((item) => item.payments.some((payment) => payment.id === paymentId));
      const payment = order?.payments.find((item) => item.id === paymentId);

      if (!order || !payment) {
        throw new Error('پرداخت پیدا نشد.');
      }

      if (payment.status !== 'AWAITING_REVIEW') {
        throw new Error('این پرداخت در صف بررسی نیست.');
      }

      payment.status = parsed.decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
      payment.adminNote = parsed.adminNote || null;
      payment.reviewedAt = new Date().toISOString();
      payment.reviewedById = admin.id;
      payment.updatedAt = payment.reviewedAt;

      const fromStatus = order.status;
      const nextStatus = parsed.decision === 'APPROVE' ? 'PAID' : 'PENDING_PAYMENT';
      order.status = nextStatus;
      order.updatedAt = payment.updatedAt;
      appendHistory(order, {
        fromStatus,
        toStatus: nextStatus,
        note: parsed.decision === 'APPROVE' ? 'پرداخت توسط ادمین تأیید شد.' : 'رسید پرداخت رد شد.',
        changedBy: admin,
      });

      return clone(payment);
    });
  },

  getAdminUsers(): AdminUserSummary[] {
    const database = readDatabase();
    requireAdminUser(database);
    return clone(
      database.users
        .filter((user) => user.role === 'USER')
        .map((user) => ({
          ...user,
          orderCount: database.orders.filter((order) => order.userId === user.id).length,
        }))
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt)),
    );
  },

  getAdminReports(): AdminReports {
    const database = readDatabase();
    requireAdminUser(database);
    const orders = database.orders;
    const payments = orders.flatMap((order) => order.payments);

    const byStatus = Object.entries(
      orders.reduce<Record<OrderStatus, number>>((accumulator, order) => {
        accumulator[order.status] = (accumulator[order.status] ?? 0) + 1;
        return accumulator;
      }, {
        PENDING_PAYMENT: 0,
        PAYMENT_REVIEW: 0,
        PAID: 0,
        IN_PROGRESS: 0,
        WAITING_FOR_CONTENT: 0,
        REVIEW: 0,
        READY: 0,
        DELIVERED: 0,
        CANCELLED: 0,
      }),
    )
      .filter(([, count]) => count > 0)
      .map(([value, count]) => ({ value: value as OrderStatus, count }));

    const byPaymentMethod = Object.entries(
      payments.reduce<Record<PaymentMethod, number>>((accumulator, payment) => {
        accumulator[payment.method] = (accumulator[payment.method] ?? 0) + 1;
        return accumulator;
      }, {
        ONLINE: 0,
        ZARINPAL: 0,
        CARD_TO_CARD: 0,
        SNAPP_PAY: 0,
        DIGI_PAY: 0,
      }),
    )
      .filter(([, count]) => count > 0)
      .map(([value, count]) => ({ value: value as PaymentMethod, count }));

    const approvedRevenue = payments
      .filter((payment) => payment.status === 'APPROVED')
      .reduce((sum, payment) => sum + payment.amount, 0);

    const averageOrder = orders.length ? Math.round(orders.reduce((sum, order) => sum + order.totalPrice, 0) / orders.length) : 0;

    const recentDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayOrders = orders.filter((order) => {
        const orderDate = new Date(order.createdAt).getTime();
        return orderDate >= date.getTime() && orderDate < nextDate.getTime();
      });

      return {
        date: date.toISOString(),
        orders: dayOrders.length,
        value: dayOrders.reduce((sum, order) => sum + order.totalPrice, 0),
      };
    });

    return {
      totalOrders: orders.length,
      approvedRevenue,
      averageOrder,
      byStatus,
      byPaymentMethod,
      recentDays,
    };
  },
};
