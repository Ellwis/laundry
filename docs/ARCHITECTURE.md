# Architecture

## Application layers

```text
Browser (RTL Next.js UI)
  ├─ Marketing pages / service catalog
  ├─ Customer dashboard / order builder
  └─ Admin order management
          │ fetch / Server Components
          ▼
Next.js Route Handlers + Server Components
  ├─ Zod boundary validation
  ├─ Session and role authorization
  ├─ Order pricing and status transition rules
  ▼
Service / domain helpers
  ▼
Prisma ORM
  ▼
PostgreSQL
```

## Authentication

- The user registers and logs in using phone number + password; OTP is not part of this flow.
- Passwords are hashed with bcryptjs (12 rounds).
- A cryptographically random session token is placed in an HttpOnly, SameSite=Lax cookie.
- Only the SHA-256 hash of the token is stored in PostgreSQL.
- Session expiry is enforced server-side and expired sessions are removed on lookup.
- Admin endpoints check `role === ADMIN` on the server; hiding UI is not treated as authorization.

## Order lifecycle

`PENDING → CONFIRMED → PICKED_UP → PROCESSING → READY_FOR_DELIVERY → DELIVERED`

Orders may be cancelled from the early operational states. Each valid transition is recorded in `OrderStatusHistory`. The API rejects invalid transitions with HTTP 409.

## Price calculation

The client sends service IDs and quantities only. The server loads active service prices from PostgreSQL, calculates the subtotal, and applies delivery rules. Client-submitted prices are never trusted.

Delivery fee is currently excluded from the calculated total until the business confirms its amount and service-area rules. Quote-required services are not accepted in checkout until their price is set.

## Data ownership

- `User` owns `Address`, `Order` and `Session` records.
- `Order` owns `OrderItem` and `OrderStatusHistory` records.
- `OrderItem` references a service but stores a price snapshot (`unitPrice`) so later catalog changes do not rewrite historical orders.
- Service prices are managed in the database and seeded from the provided reference archive.
