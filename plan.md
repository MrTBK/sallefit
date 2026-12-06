# SalleFit — Technical Plan

## Stack

| Layer | Choice | Reason |
| --- | --- | --- |
| Build | Vite 7 | Zero-config TS/React, fast dev server, static build |
| UI | React 19 + TypeScript | Typed models, component reuse |
| Routing | react-router-dom (HashRouter) | Static hosting needs no rewrite rules |
| Icons | lucide-react | One consistent drawn icon set |
| Fonts | Fontsource: Sora (display), Inter (text) | Self-hosted, no runtime network |
| State | React context + reducer-style setters | Small enough for one store |
| Persistence | localStorage adapter behind a repository module | Swappable for a real API |
| Tests | Vitest | Fast unit tests for domain rules |
| E2E | Playwright | Proves the demo journey in a real browser |

## Structure

```
src/
  types.ts              Domain models
  data/seed.ts          Deterministic demo seed (dates relative to today)
  lib/domain.ts         Pure business rules (tested)
  lib/format.ts         Dates, money, occupancy labels
  store/AppStore.tsx    State, persistence, actions, selectors
  components/           Logo, AppShell, ui primitives, icons
  pages/                Public, member, staff screens
  styles.css            Tokens + all styling
tests/domain.test.ts    Unit tests
```

## Data model

- `User`: id, name, email, password, role, joinedAt, activePlanId?
- `Plan`: id, name, price, billing, durationMonths, tagline, benefits[], available
- `SubscriptionRequest`: id, memberId, planId, status, requestedAt, decidedAt?
- `ClassSession`: id, name, discipline, instructor, date, startTime, durationMin, capacity, booked, room, intensity, description
- `Reservation`: id, classId, memberId, createdAt
- `Payment`: id, memberId, planName, amount, date, status
- `Occupancy`: count, capacity, updatedAt, updatedBy
- `AppState`: users, plans, requests, classes, reservations, payments, occupancy, session, seededAt

## Business logic (pure, tested)

- `validateRegistration(state, input)` → field errors, duplicate detection.
- `authenticate(state, email, password)`.
- `bookClass(state, classId, userId)` → success/`full`/`already-booked`.
- `updateOccupancy(state, rawCount, staffName)` → bounds + integer validation, new timestamp.
- `filterPayments(payments, filter)`.
- `occupancyLevel(count, capacity)`.
- `validateSubscription(state, memberId, planId)`.

## Flows

1. Landing → Register (auto sign-in) → Plans → Plan detail → Confirm request → Request status.
2. Landing → Login (demo member) → Member dashboard → Classes → Class detail → Reserve → Reservations.
3. Login (demo staff) → Staff dashboard → Payments (filter) → Occupancy → update → member view reflects it.
4. Reset demo data → seeded state restored, signed out.

## Design direction

- Mode: Operate for the app, Persuade for the landing page.
- Light theme, warm off-white surface, charcoal-teal ink, single teal accent, amber for pending, red for destructive.
- Sora display + Inter text, both self-hosted.
- Desktop: fixed sidebar shell. Mobile: top bar + drawer.
- No decorative charts, no gradient text, no icon-card page scaffolds.
