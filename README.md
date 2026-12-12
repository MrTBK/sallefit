# SalleFit

Gym member portal and front-desk operations web application built with React, TypeScript, and Vite. A slide deck for the project is included in `SalleFit_Presentation_v2.html` and opens directly in any browser.

## Prerequisites

- Node.js 20 LTS or newer (includes `npm`), available from https://nodejs.org/
- Git, or download the repository as a ZIP archive from GitHub and extract it

Verify Node.js is installed in a terminal:

```text
node -v
npm -v
```

## Running on Windows

### Option 1: Double-click the Windows launcher

1. Extract or clone the repository into a folder.
2. Double-click `run.bat` in File Explorer (or run `.\run.bat` from Command Prompt or PowerShell).
3. Wait for dependencies to install and the production bundle to build.
4. Open `http://localhost:4173` in a browser.
5. Press `Ctrl+C` in the terminal window to stop the server.

To use a different port in Command Prompt:

```bat
set PORT=8080
run.bat
```

To use a different port in PowerShell:

```powershell
$env:PORT = "8080"
.\run.bat
```

### Option 2: Run the development server in PowerShell or Command Prompt

Open PowerShell or Command Prompt inside the project folder and run each line:

```powershell
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`. Open that URL in a browser.

To build and preview the production bundle manually:

```powershell
npm install
npm run build
npm run preview
```

Then open `http://localhost:4173`.

### Windows troubleshooting

- If `node` or `npm` is not recognized after installing Node.js, close and reopen PowerShell or Command Prompt so `PATH` refreshes.
- Windows PowerShell 5.1 does not support `&&` between commands. Run commands on separate lines as shown above.
- If `vite` reports that port 4173 is already in use, stop the previous terminal or pass a different port with `npx vite preview --port 8080`.
- `run.sh` is for Linux and macOS shells only. On Windows, use `run.bat` or the `npm` commands above unless you are running inside Git Bash or WSL.

## Running on Linux or macOS

Build and serve the production bundle on port 4173:

```bash
./run.sh
```

Or pass a custom port:

```bash
PORT=8080 ./run.sh
```

For hot-reloading development mode:

```bash
npm install
npm run dev
```

## Sample accounts

Sign in at `/#/login` with either account below, or expand the Sample accounts panel on the sign-in form:

| Role | Email | Password | Profile |
| --- | --- | --- | --- |
| Member | `member@sallefit.app` | `sallefit2026` | Camille Martin, active Premium plan, Yoga Flow booked |
| Staff | `staff@sallefit.app` | `sallefit2026` | Thomas Bernard, club manager |

You can restore the initial club data at any time from Account settings in the sidebar footer.

## Implemented modules

- Public club landing page (`/`): live floor headcount, upcoming studio schedule, membership pricing tiers, and club hours.
- Member portal (`/#/member`): registration with inline validation and case-insensitive email uniqueness, plan browsing and subscription requests, class schedule filtering by discipline (Yoga, Spinning, HIIT, Pilates), capacity-checked spot reservation and cancellation, and live floor occupancy.
- Staff workspace (`/#/staff`): pending membership request queue with Approve and Decline actions, payment ledger with All, Pending, and Paid filters plus Mark paid settlement, manual floor occupancy updates with timestamp and staff attribution, and class reservation rosters.

## Tech stack

| Layer | Technologies |
| --- | --- |
| UI and routing | React 19, TypeScript 7, React Router 7 |
| Build and bundling | Vite 8 |
| Motion and scroll | GSAP, Lenis |
| Typography and icons | Fontsource (`Plus Jakarta Sans`, `Sora`, `JetBrains Mono`), Lucide React |
| State persistence | Pure domain functions (`src/lib/domain.ts`), React Context, `localStorage` |
| Testing | Vitest (unit), Playwright Chromium (end-to-end) |

## Project structure

- `src/lib/domain.ts`: pure state transitions and business rules (registration validation, authentication, subscription approval, class booking, reservation cancellation, occupancy updates).
- `src/data/seed.ts`: initial members, plans, group classes, payments, and occupancy seed data.
- `src/store/AppStore.tsx`: React context provider backed by `localStorage` (`sallefit.state.v3`).
- `src/pages/`: public, member, and staff routes isolated by `RequireRole` in `src/App.tsx`.
- `src/components/`: shared layout shell, navigation header, confirmation dialogs, and spotlight cards.
- `tests/`: Vitest unit tests (`domain.test.ts`) and Playwright end-to-end tests (`e2e.mjs`).
- `run.bat` and `run.sh`: single-command build and preview launchers for Windows and Unix shells.
- `SalleFit_Presentation_v2.html`: standalone HTML project presentation.

## Verification

Run the unit test suite and TypeScript plus Vite production build:

```text
npm test
npm run build
```

To run the Playwright browser end-to-end suite (`tests/e2e.mjs`), install Chromium once, start the preview server on port 4173 in one terminal, and run the test script in a second terminal:

```text
npx playwright install chromium
npm run preview
```

In a second terminal:

```text
node tests/e2e.mjs
```

Screenshots generated during the E2E run are saved to your system temporary directory (`sallefit-e2e-shots`).

## Scope and limitations

All application state is stored in browser `localStorage` (`sallefit.state.v3`) with no backend API or database. Changes persist per browser profile and reset when you select Restore initial club data or clear site storage.
