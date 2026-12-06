export type OrderServicePrice = {
  id: string;
  basePrice: number;
};

export type RequestedOrderItem = {
  serviceId: string;
  quantity: number;
};

export function buildOrderItems(
  requestedItems: RequestedOrderItem[],
  services: OrderServicePrice[],
) {
  const items = requestedItems.map((item) => {
    const service = services.find((candidate) => candidate.id === item.serviceId);
    if (!service) throw new Error('Selected service is unavailable.');
    if (!Number.isSafeInteger(service.basePrice) || service.basePrice < 0) {
      throw new Error('Invalid service price.');
    }
    if (!Number.isSafeInteger(item.quantity) || item.quantity < 1) {
      throw new Error('Invalid item quantity.');
    }

    const requiresQuote = service.basePrice === 0;
    const unitPrice = requiresQuote ? 0 : service.basePrice;
    const total = unitPrice * item.quantity;
    if (!Number.isSafeInteger(total)) throw new Error('Order item total is too large.');

    return { serviceId: service.id, quantity: item.quantity, unitPrice, total, requiresQuote };
  });

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  if (!Number.isSafeInteger(subtotal)) throw new Error('Order subtotal is too large.');
  return { items, subtotal, hasQuoteItems: items.some((item) => item.requiresQuote) };
}

export function calculateOrderTotals(subtotal: number, deliveryFee = 0) {
  if (!Number.isSafeInteger(subtotal) || subtotal < 0) {
    throw new Error('Invalid subtotal: expected a non-negative safe integer.');
  }
  if (!Number.isSafeInteger(deliveryFee) || deliveryFee < 0) {
    throw new Error('Invalid delivery fee: expected a non-negative safe integer.');
  }
  const total = subtotal + deliveryFee;
  if (!Number.isSafeInteger(total)) throw new Error('Invalid total: value exceeds the safe integer range.');
  return { subtotal, deliveryFee, total };
}
