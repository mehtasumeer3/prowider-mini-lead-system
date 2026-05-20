# Prowider Mini Lead Distribution System

This project implements the backend-heavy assignment feature by feature, with simple Next.js pages only for testing.

## Stack

- Next.js App Router
- TypeScript
- PostgreSQL
- Prisma ORM

## Setup

```bash
npm install
cp .env.example .env
```

Update `.env`:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

Push schema and seed required data:

```bash
npx prisma db push
npm run seed
npm run dev
```

Open:

```txt
http://localhost:3000
```

## Required pages

- `/request-service` - public customer form
- `/dashboard` - provider dashboard
- `/test-tools` - webhook and concurrency testing panel

## Backend feature map

### Feature 1: Public customer form

Endpoint:

```txt
POST /api/leads
```

Creates a lead and automatically triggers assignment in the same backend flow.

Database-level duplicate rule:

```prisma
@@unique([phone, serviceType])
```

This means the same phone cannot create another lead for the same service.

### Feature 2: Lead distribution core logic

File:

```txt
lib/allocation.ts
```

Rules implemented:

- Every lead must be assigned to exactly 3 providers.
- Mandatory provider rules are applied first.
- Remaining providers are selected from the service pool.
- Pool selection uses persisted round-robin cursor from `AllocationState`.
- Providers cannot exceed monthly quota.
- Same provider cannot receive the same lead twice due to DB constraint.

Mandatory rules:

```txt
Service 1 -> Provider 1
Service 2 -> Provider 5
Service 3 -> Provider 1 and Provider 4
```

Fair pools:

```txt
Service 1 -> Providers 2, 3, 4
Service 2 -> Providers 6, 7, 8
Service 3 -> Providers 2, 3, 5, 6, 7, 8
```

### Feature 3: Provider dashboard

Endpoint:

```txt
GET /api/dashboard
```

Returns:

- Remaining quota
- Used quota
- Leads received count
- Assigned leads list

### Feature 4: Real-time dashboard update

The dashboard polls the backend every 3 seconds.

This satisfies the assignment because polling is explicitly allowed.

### Feature 5: Webhook simulation

Endpoint:

```txt
POST /api/webhooks/subscription
```

Expected body:

```json
{
  "eventId": "unique-payment-event-id",
  "eventType": "subscription.payment_succeeded"
}
```

The webhook resets provider quota to 10.

Idempotency is handled using `WebhookEvent` table. If the same `eventId` is sent again, the reset is not applied again.

### Test tools backend endpoints

```txt
POST /api/test-tools/generate-leads
```

Generates 10 leads at the same time using `Promise.all` to test concurrency.

```txt
POST /api/test-tools/call-webhook-many
```

Calls the same webhook event multiple times to prove idempotency.

## Concurrency handling

Lead creation and assignment run inside a serializable database transaction.

The allocation function also uses PostgreSQL advisory transaction lock:

```sql
SELECT pg_advisory_xact_lock(namespace, serviceType)
```

This serializes lead allocation per service and protects:

- Round-robin cursor updates
- Quota updates
- Simultaneous lead creation

Quota is incremented atomically:

```sql
UPDATE "Provider"
SET "usedQuota" = "usedQuota" + 1
WHERE "id" = providerId AND "usedQuota" < "monthlyQuota"
```

So a provider cannot exceed quota even under concurrent requests.

## Submission checklist

- GitHub repository
- Live demo URL
- Setup instructions
- Explanation of allocation algorithm
- Explanation of concurrency handling
- Explanation of webhook idempotency
