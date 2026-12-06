# SalleFit — Specification

Source: `SalleFit_Prototype_Prompt.txt` and `SalleFit_Project_Presentation.pptx` (SALLEFIT Jira backlog).
Everything below is traceable to those two files. Items not in them are marked as prototype decisions.

## Product

SalleFit is a gym member-service and operations platform with three modules:

1. Memberships and payments (E1)
2. Group classes and reservations (E2)
3. Gym occupancy (E3)

## Roles and permissions

- Member: register, sign in, browse plans, request a subscription, view request status, browse classes, reserve a place, view reservations, view occupancy.
- Manager/staff: sign in, review recorded payments, update occupancy manually, view class reservations (secondary, Should-have).
- Members cannot reach staff routes. Staff cannot use member-only booking routes.

## Functional requirements

| ID | Requirement | Acceptance |
| --- | --- | --- |
| R1 | Registration with name, email, password | Missing fields, invalid email, short password, duplicate email each produce an inline error |
| R2 | Unique email | Second registration with same email is rejected, case-insensitive |
| R3 | Login | Valid credentials create a session; invalid credentials show an error |
| R4 | Plan catalogue | Available plans show name, price, duration and benefits |
| R5 | Subscription request | Request stores member, plan and status; member can view status |
| R6 | Class listing | Shows name, date, time, availability |
| R7 | Class detail | Shows capacity, booked count, remaining places, instructor, description |
| R8 | Booking succeeds | Booking increments booked count and creates a reservation when a place remains |
| R9 | Booking rejected | Full class disables the Reserve action and explains why; server-side guard rejects anyway |
| R10 | Member occupancy | Shows headcount, capacity, crowd level, last update timestamp |
| R11 | Staff occupancy | Numeric input, 0..capacity validation, save updates value and timestamp |
| R12 | Occupancy propagation | Member view reflects the staff update immediately |
| R13 | Payment monitoring | Staff see member, amount, date, plan and status; pending rows are identifiable |
| R14 | Payment filters | All / Pending / Paid change the rows |
| R15 | Reservations overview | Staff see class reservations, visibly marked as secondary/Should-have |
| R16 | Persistence | Demo state persists in localStorage; Reset demo data restores the seed |
| R17 | Responsive | Works at 360px, 768px, 1280px |

## Business rules

- Email uniqueness is global and case-insensitive.
- Only available plans are listed.
- A subscription request references one member and one plan.
- A reservation is confirmed only when `booked < capacity`.
- One reservation per member per class.
- Occupancy is entered manually by staff. No sensors, cameras or automatic detection.
- Every occupancy change records value, timestamp and staff name.
- Payments are recorded/monitored only. No gateway, no card processing.

## Explicitly out of scope

Payment gateway, automatic occupancy detection, trainer payroll, inventory, native mobile app, backend/database/hosting architecture, member cancellation of bookings, subscription approval workflow.

## Prototype choices (not Jira requirements)

- Vite + React + TypeScript, localStorage repository, seeded demo data.
- One active membership per member; a member may hold one pending request.
- Passwords stored in plain text in localStorage. Demo only, never production.
- Classes are generated relative to the current date so the demo never goes stale.

## Edge cases

- Booking the last remaining place succeeds; the class then shows Full.
- Booking a class twice is rejected.
- Occupancy accepts whole numbers only, 0 to 60.
- Empty reservation list, empty filter result, and no-subscription states have dedicated copy.
- Duplicate email differing only by case is rejected.
- Unknown route shows a 404 with a way back.
