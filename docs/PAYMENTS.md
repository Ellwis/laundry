# Payment Flow

## Card to Card

```text
Checkout
  → Order + Payment(AWAITING_RECEIPT)
  → User dashboard
  → Bank/card instructions
  → User submits tracking reference + payer name + optional receipt URL
  → Payment(AWAITING_REVIEW)
  → Order(PAYMENT_REVIEW)
  → Admin review
       ├─ Approve → Payment(APPROVED) → Order(PAID)
       └─ Reject  → Payment(REJECTED) → Order(PENDING_PAYMENT)
```

تمام تغییرات مهم وضعیت سفارش در `OrderStatusHistory` ثبت می‌شوند.

## External providers

سه روش در domain وجود دارند:

- `ONLINE`
- `SNAPP_PAY`
- `DIGI_PAY`

این روش‌ها به‌صورت پیش‌فرض disabled هستند، چون API key، callback contract و credential واقعی ارائه نشده است. فعال‌کردن flag بدون پیاده‌سازی adapter واقعی توصیه نمی‌شود.

برای هر provider باید این مراحل اضافه شود:

1. create payment/request token
2. redirect/deeplink creation
3. callback verification
4. server-to-server verify
5. idempotency handling
6. update `providerReference`
7. set Payment to APPROVED/FAILED
8. transition Order only after verified payment

هیچ callback نباید فقط بر اساس query string مرورگر پرداخت را موفق اعلام کند.
