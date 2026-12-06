# SalleFit

Interactive prototype of a gym member-service and operations platform. Three modules: memberships and payments, group classes and reservations, gym occupancy. Two roles: member and manager/staff.

Built from `SalleFit_Prototype_Prompt.txt` and the SALLEFIT Jira backlog in `SalleFit_Project_Presentation.pptx`. Nothing beyond that scope is presented as a working feature.

## Run it

Requires Node 20 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

Production check:

```bash
npm run build        # type check + static build into dist/
npm run preview -- --port 4173
```

Tests:

```bash
npm test             # 28 domain unit tests
node tests/e2e.mjs   # browser journey; needs the preview server on :4173
```

The E2E script needs Playwright's Chromium once: `npx playwright install chromium`.

## Demo accounts

| Role | Email | Password | Seeded state |
| --- | --- | --- | --- |
| Member | `member@sallefit.app` | `demo1234` | Camille Martin, Premium active, one existing reservation |
| Staff | `staff@sallefit.app` | `demo1234` | Thomas Bernard, manager |

Both cards on the sign-in page fill the form in one click. Registration is open and creates member accounts only; staff accounts are provisioned.

`Reset demo data` in the sidebar of the signed-in app restores the seed and signs out. All state lives in `localStorage` under `sallefit.state.v3`.

## What each role can do

Member:

1. Register with name, email and password, then land on the plan catalogue.
2. Browse plans and open a plan detail page with price, duration and benefits.
3. Send a subscription request and follow its status on the subscription page.
4. Browse group classes grouped by day, filter by discipline.
5. Open a class, see capacity and remaining places, reserve a place, see the confirmed state.
6. View their reservations. Cancellation is out of scope and not shown.
7. View live gym occupancy, crowd level and last update time.

Manager/staff:

1. Staff dashboard with pending payments, current occupancy, today's classes and the secondary reservations panel.
2. Payments table with All / Pending / Paid filters and a pending total.
3. Occupancy management: whole-number input validated from 0 to the room capacity, saved with staff name and timestamp.
4. Reservations overview, explicitly labelled Should-have / secondary.

Role guards sit in `src/App.tsx`. A member hitting a staff URL is redirected to the member home, and the reverse. The signed-out state redirects to sign-in.

## Requirement checklist

| ID | Requirement | State |
| --- | --- | --- |
| R1 | Registration with name, email, password and inline validation | Done |
| R2 | Case-insensitive unique email | Done |
| R3 | Login with invalid-credential error | Done |
| R4 | Plan catalogue with name, price, duration, benefits | Done |
| R5 | Subscription request stored with status, visible to the member | Done |
| R6 | Class listing with date, time, availability | Done |
| R7 | Class detail with capacity, booked, remaining, instructor, description | Done |
| R8 | Booking increments booked count and creates a reservation | Done |
| R9 | Full class disables the action and explains why; domain guard rejects anyway | Done |
| R10 | Member occupancy view with headcount, capacity, crowd level, timestamp | Done |
| R11 | Staff occupancy input with 0..capacity integer validation | Done |
| R12 | Occupancy update appears immediately in the member view | Done |
| R13 | Payment monitoring with member, amount, date, plan, status | Done |
| R14 | All / Pending / Paid filters | Done |
| R15 | Staff reservations overview marked secondary / Should-have | Done |
| R16 | localStorage persistence and Reset demo data | Done |
| R17 | Responsive at 360, 768 and 1280 px | Done |

## Assumptions

- Demo only. Passwords are stored in plain text in `localStorage`; a real build would use a backend and hashed credentials.
- One active plan per member, and at most one pending subscription request at a time. Sending a second request while one is pending is blocked with an explanation.
- New registrations are members. Staff accounts are seeded, not self-service.
- Subscription requests stay `pending`. There is no staff approval screen because the backlog does not define one; the member-facing status view is the deliverable.
- Classes are generated relative to the current date so the demo does not go stale after a few days.
- Staff reservation counts on the dashboard include front-desk sign-ups that are not individual app reservations; the reservations page says so.
- Payments are records to monitor. No card entry, no gateway, no refunds.

## Limitations and out of scope

- No payment gateway or card processing.
- No automatic occupancy detection. Headcount is entered by staff; no sensors or cameras.
- No backend, database, hosting or API design. Persistence is browser-local and per-browser.
- No member cancellation of a booking, no waitlist, no recurring class series.
- No subscription approval or rejection workflow for staff.
- No trainer payroll, inventory, or native mobile app.
- Accessibility is handled at the component level (labels, focus rings, roles, reduced-motion support) but has not been through a formal audit.
- Seeded dates are relative to first load. If the stored state is old, use Reset demo data.

## Structure

```
src/
  App.tsx               Routes and role guards
  types.ts              Domain models
  data/seed.ts          Seeded users, plans, classes, payments, occupancy
  lib/domain.ts         Pure rules: registration, booking, subscription, occupancy, filters
  lib/format.ts         Money, date and occupancy formatting
  store/AppStore.tsx    State, persistence, actions, toasts
  components/           App shell, brand, UI primitives, dialogs
  pages/                Public, member and staff screens
  styles/               Tokens, layout and responsive CSS
tests/domain.test.ts    Unit tests
tests/e2e.mjs           Browser journey for both roles
```

## Design notes

Light theme on a warm off-white surface, charcoal-teal ink, one teal accent, amber for pending and red for danger. Sora for display type, Inter for text, both self-hosted through Fontsource. Desktop uses a fixed dark sidebar; below 980 px it becomes a top bar and drawer. The occupied state, empty state and error state each have their own copy rather than a generic placeholder.
