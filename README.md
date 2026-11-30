# Love N Laundry — Full-stack laundry platform

پلتفرم خشکشویی آنلاین مبتنی بر زیرساخت اولیه Next.js پروژه Ready Site. ساختار اصلی `src/app`، `src/components`، `src/services`، `src/lib` و `src/types` حفظ شده و قابلیت‌های سایت قبلی با دامنه لاندری جایگزین شده‌اند.

## Technology

- Next.js 16 App Router
- React 19 + TypeScript strict
- SQLite + Prisma ORM (no database server or Docker required)
- Zod validation at API boundaries
- bcryptjs password hashing
- Opaque server sessions stored as SHA-256 token hashes
- HttpOnly, SameSite=Lax session cookie
- IranYekan local fonts, RTL responsive UI

## Features in this MVP

- Persian RTL landing page and service pages
- Laundry services and reference price catalog
- Phone + password registration and login (no OTP)
- Server-side session creation, lookup and logout
- Customer dashboard and order history
- Address creation during checkout
- Order creation with server-calculated prices and delivery fee
- Admin-only order list and validated order status transitions
- SQLite schema for users, sessions, addresses, services, orders, items and status history

## Local setup

Requirements: Node.js 20.9+ and npm. SQLite runs as a local file; Docker is not required.

1. Install packages:

   ```bash
   npm install
   ```

2. Configure environment:

   ```bash
   cp .env.example .env
   ```

   SQLite uses the local file `prisma/dev.db`. No username, password, server, or Docker setup is needed.

3. (Optional) Configure admin bootstrap credentials in `.env` before seeding:

   ```bash
   ADMIN_PHONE=09xxxxxxxxx
   ADMIN_PASSWORD="a-long-unique-password"
   ADMIN_FIRST_NAME="مدیر"
   ```

   Keep these credentials private. The seed script creates or promotes this account to ADMIN only when both `ADMIN_PHONE` and `ADMIN_PASSWORD` are set.

4. Generate Prisma Client and create the SQLite database schema:

   ```bash
   npm run db:generate
   npm run db:push
   ```

5. Seed the service catalog and optional admin account:

   ```bash
   npm run db:seed
   ```

6. Start the application:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

## Commands

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
npm run db:studio
```

## Main API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register with phone and password |
| POST | `/api/auth/login` | Create authenticated session |
| POST | `/api/auth/logout` | Revoke session and clear cookie |
| GET | `/api/auth/me` | Current session user |
| GET | `/api/services` | Active service catalog |
| GET / POST | `/api/addresses` | List or create customer addresses |
| GET / POST | `/api/orders` | List permitted orders or create an order |
| PATCH | `/api/admin/orders/:id/status` | Admin-only order status transition |

## Price catalog source

The initial garment prices were transcribed from the supplied Love N Laundry `prices` page archive. They are stored in the seed file as Toman amounts. Services without a confirmed amount (stain removal, ironing, tailoring, dyeing and home textiles) are marked as quote-required and cannot be priced by the checkout yet. Delivery cost is not charged in the starter calculation; configure it only after the business confirms the rule.

## Important production tasks

- Confirm quote-required service prices and the delivery-fee policy.
- Define delivery coverage zones and time-slot capacity.
- Configure a real admin account using a secure operational process; do not promote a customer account through public UI.
- Add password reset, email/SMS notifications and rate limiting.
- Add payment gateway integration only after provider credentials and callback contract are available.
- Add address editing/deletion and customer cancellation policy.
- Run migrations and tests against a staging PostgreSQL database before deployment.
