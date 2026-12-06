# SalleFit — Tasks

- [x] 1. Write spec and plan from the source documents.
- [x] 2. Scaffold Vite + React + TypeScript, install deps and fonts.
- [x] 3. Write failing domain tests (registration, booking capacity, occupancy bounds, payment filter).
- [x] 4. Implement types, seed data and pure domain rules until tests pass.
- [x] 5. Implement store, persistence and reset.
- [x] 6. Build public screens: landing, register, login, 404.
- [x] 7. Build member screens: dashboard, plans, plan detail/confirm, request status, classes, class detail, reservations, occupancy.
- [x] 8. Build staff screens: dashboard, payments + filters, occupancy management, reservations overview.
- [x] 9. Style: tokens, responsive shell, states, accessibility, motion.
- [x] 10. Build, run browser E2E for both roles, capture screenshots, fix defects.
- [x] 11. Write README with demo credentials, assumptions, requirement checklist.

## Verification

- `npm test` — 28/28 domain tests pass.
- `npm run build` — `tsc --noEmit` clean, Vite build succeeds.
- `node tests/e2e.mjs` — member and staff journeys pass: booking, full-class rejection, payment filters, occupancy propagation, duplicate email, registration, subscription request, mobile layouts at 390 px, reset.
- Screenshots checked at desktop, tablet and mobile widths.
