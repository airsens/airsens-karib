# AirSENS — Developer Guide (Novice Edition)

Dec 7, 2026Created by Rilwan Olowu@Rukayat

This guide explains AirSENS  — no technical background needed. It covers what the app is, why it exists, how it was built, what every code folder does, and how the whole thing works from start to finish.

## What Is AirSENS?

AirSENS is a website that helps airlines and charter companies manage the safety and maintenance of their aircraft — all in one place, from any device in the world.

Imagine you run a small airline with 10 aircraft flying around the Caribbean. Every single day you need to know: Which aircraft can fly today? Which ones need a service? Did a pilot report a problem during last night's flight? Do you have the spare parts to fix it? Are your engineers' licences still valid? Is the aircraft structure getting worn from heavy use?

Right now, most small airlines manage all of this with spreadsheets, paper forms, phone calls, and expensive old software. It's slow, error-prone, and costly.

AirSENS replaces all of that with one modern system.

### The Problem It Solves

Every competitor in this market — companies like SAM, OASES, Traxxall and Aerotrac — has the same problems:

| What's wrong with competitors | What AirSENS does instead |
| --- | --- |
| Outdated look, like software from 2008 | Modern cockpit-style interface |
| Takes months to set up, huge costs | Self-setup in under one hour |
| Doesn't work on phones or tablets | Works on any device |
| No AI assistant | SENS reads your live fleet and answers questions |
| No structural fatigue modelling | SFI engine (Promise Benebo's model) |
| No link between operations and costs | Amplification Factor engine |
| Ignores Caribbean, African and Middle East operators | Built specifically for this market |
| £500–£2,000 per aircraft per month | Flat-rate pricing for the whole fleet |

### Three Things Nobody Else Has

**Amplification Factor (AF) Engine** — This is Promise Benebo's idea. It calculates how the way you operate your aircraft (heavy loads, many flights per day, harsh environments) makes your maintenance costs go up or down. No competitor has this concept at all.

**Structural Fatigue Index (SFI)** — Also Promise Benebo's engineering model. It measures how 'tired' an aircraft's structure is, based on repairs, pressurisation cycles, hard landings, and the environment. This tells you when to inspect more frequently before a problem develops.

**SENS AI Assistant** — A chat assistant built into the app that reads your actual live fleet data and answers questions . Not just a search box — it knows your fleet.

### Who Built It

AirSENS is built by **Karib Aerospace Ltd** (Company No. 14231476), based in Brighton, England.

- **Promise Benebo** — Founder & CEO. The aviation engineering brain behind the SFI and AF engines.
- **Rilwan Olowu** — Co-Founder & COO. Runs the build, the product, and the business operations.

The target is to reach 1,000 to 3,000 aviation operator customers worldwide.

## Who Uses AirSENS

AirSENS has five types of users. Each type sees a different set of screens and can do different things.

| User type | Who they are | What they can do |
| --- | --- | --- |
| **Super Admin** | Rilwan & Promise only | See and control everything across all client companies. This is the Control Tower level. |
| **Org Admin** | 1–3 senior staff per client company | Manage their own engineers and decide which screens each person can access. Cannot see any other company's data. |
| **Engineer** | Licensed maintenance engineers (B1, B2, C) | Log flights, raise defects, manage work orders. Only see the screens their admin has given them. |
| **Pilot** | Aircraft pilots (Phase 1 — coming soon) | A simple mobile view: see their aircraft, the current list of known defects, raise a defect, sign off a flight sector. |
| **Viewer** | Quality auditors, accountants, management | Read-only access. Can see reports and data but cannot change anything. |

### How Access Works

Think of it like a building with different floors. Super Admins have a master key to every floor of every building. Org Admins have full access to their own building but cannot enter any other. Engineers and Viewers can only enter the specific rooms their Org Admin has unlocked for them.

This means: if you are a client engineer at a Caribbean airline using AirSENS, you cannot see the data of any other airline on the system — even if they are on the same platform. It is completely separated.

### Permission Levels

Within each screen, there are four levels of permission:

- **View** — Can open the screen and read the information
- **Read** — Can access full detail
- **Write** — Can add new records
- **Edit** — Can change existing records

Each higher level includes everything below it. An Org Admin sets these individually for each engineer, on each screen.

## How AirSENS Was Built

AirSENS is a **website** — not a desktop app, not a phone app, just a website that you open in any browser. Here is what it is built from, :

| Technology |  |
| --- | --- |
| **React** | The core building block system. Think of it like LEGO — the app is made of hundreds of small reusable pieces called components (a button, a table, a card). React puts them together into screens. |
| **TypeScript** | The language the code is written in. It is JavaScript (the standard web language) but with extra rules that catch mistakes before they cause bugs. |
| **Vite** | The tool that takes all the code and packages it into a fast website. It also runs the local development version on your laptop. |
| **React Router** | Controls which screen you see when you go to a URL like /aircraft or /work-orders. |
| **Recharts** | Draws all the charts and graphs you see in the app. |
| **Framer Motion** | Handles smooth animations when screens transition or panels slide in. |
| **Vercel** | The service that hosts the live website. Every time code is pushed to GitHub, Vercel automatically publishes the update in about 45 seconds. |
| **GitHub** | Where all the code is stored and version-controlled. Every change is tracked. |

### Where Data Is Stored Right Now

Currently (Phase 0 / Phase 1), all data is stored in your **browser's localStorage**. This means the data lives on the device you are using in your browser's local memory — it is demo data that resets if you clear your browser.

This is intentional for the development phase. When Phase 2 launches, the data will move to a real database (Supabase / PostgreSQL), which means it will be permanent, backed up, and accessible from any device.

### How the Code Gets to the Live Website

1. Code is written on the laptop at `C:\Users\test\Documents\airsens_karib_pkg`
2. Code is saved and committed using Git: `git add .` then `git commit`
3. Code is pushed to GitHub: `git push`
4. Vercel detects the push automatically
5. Vercel rebuilds and publishes the site in \~45 seconds
6. The live URL <https://airsens-karib-l8n2.vercel.app> is updated

No manual uploading. No server management. The whole publish process is one command: `git push`.

## The Code Folders — What Goes Where

All the code lives on the laptop at: `C:\Users\test\Documents\airsens_karib_pkg`

Here is every folder and file, explained , with guidance on what kind of changes belong in each.

### Top-Level Files

| File | What it does | When you change it |
| --- | --- | --- |
| `package.json` | The app's shopping list — lists every library the app depends on. Also defines the commands like `npm run dev`. | When adding a new library. |
| `vite.config.ts` | Settings for the build tool. Tells Vite which URLs are allowed to run the app. | Rarely — only for infrastructure changes. |
| `vercel.json` | Tells Vercel how to serve the website. Currently just one rule: send all URLs to the main page so React can handle the routing. | Rarely — only for hosting changes. |
| `AIRSENS_DOCUMENTATION.md` | The full technical documentation file (the source of this guide). | When technical specs change. |

### src/ — The Heart of the App

Everything that makes AirSENS work lives inside the `src/` folder.

#### src/App.tsx — The Front Door

This is the first file React loads. It does three things:

1. Shows the login screen if you are not logged in
2. Sets up all the URL routes (which URL shows which screen)
3. Enforces access control (guards that block you from screens you don't have permission for)

**Change this when:** adding a new screen to the app, or changing which users can access a screen.

#### src/main.tsx — The On Switch

The very first file that runs when the app starts. It wraps the whole app in two providers: one that holds all the data (StoreProvider) and one that handles pop-up notifications (ToastProvider).

**Change this when:** adding a new global system that the whole app needs to know about.

---

#### src/components/ — Shared Building Blocks

These are pieces used across many different screens.

| File | What it does | When you change it |
| --- | --- | --- |
| `Layout.tsx` | The outer shell of every screen: the left sidebar with navigation, the top bar with search and notification bell, and the user widget. | When changing the sidebar menu, adding search results, or modifying the notification system. |
| `Toast.tsx` | The small pop-up messages that appear at the bottom of the screen (e.g. 'Flight logged successfully'). | When changing how notifications look or behave. |
| `ui.tsx` | Shared visual components: page headers, KPI cards (the big number tiles), status badges, bars, and panel headings. | When changing the look of these shared elements. |

---

#### src/context/store.tsx — The Brain (Most Important File)

This is the most important file in the whole app. It holds **all the data** and **all the actions** that change data.

Think of it like a central database that lives in the browser. When you log a flight, raise a defect, or move a work order, this file is what makes that change happen and saves it.

**Change this when:** adding a new type of data, adding a new action (something that changes data), or when swapping from localStorage to a real database (Phase 2).

---

#### src/data/ — Data Definitions and Demo Data

| File | What it does | When you change it |
| --- | --- | --- |
| `types.ts` | Defines the shape of every data object. What fields does an Aircraft have? What fields does a Defect have? This file defines those rules. | When adding new fields to an existing data type, or defining a new data type. |
| `seed.ts` | Generates the demo data you see when you first log in: 14 aircraft, 500 flights, 26 defects, 5 users. It is deterministic (always produces the same data). | When adding new demo data, changing the demo fleet, or bumping the SEED\_VERSION when data structure changes. |

---

#### src/lib/ — The Engineering Engines

These are the unique technical calculations that make AirSENS different from every competitor.

| File | What it does | When you change it |
| --- | --- | --- |
| `amplification.ts` | The Amplification Factor (AF) engine. Takes five inputs (payload ratio, cycles per day, load factor, environment, sector hours) and calculates how operations amplify maintenance costs. | When refining the AF formula or adding new inputs. |
| `structural.ts` | Promise Benebo's Structural Fatigue Index (SFI) engine. Takes repair history, cycles, pressurisation, hard landings, and environment to calculate structural fatigue. | When refining the SFI formula or adding new structural factors. |
| `exports.ts` | The CSV download and PDF print functions used across multiple screens. | When changing how exports look, adding new export formats, or updating the Karib letterhead. |

---

#### src/modules/ — Every Screen in the App

Each file here is one screen (or a group of related screens). This is where the vast majority of feature development happens.

| File | The screen it creates | Change it when |
| --- | --- | --- |
| `Login.tsx` | The login page | Changing the login design or adding new login methods |
| `Dashboard.tsx` | The Command Deck (home screen) | Changing KPIs, charts, or the main dashboard layout |
| `AircraftModule.tsx` | The fleet register and aircraft detail drawer | Adding new aircraft fields or profile drawer features |
| `LogFlight.tsx` | The Log Flight panel | Changing what gets recorded per flight |
| `RaiseDefect.tsx` | The Raise Defect panel | Changing defect fields or MEL classification logic |
| `ComponentsModule.tsx` | Component life tracking | Adding component types or life tracking changes |
| `FleetPlanningModule.tsx` | The Gantt maintenance forecast | Changing the planning view or forecast logic |
| `ReliabilityModule.tsx` | Reliability analytics | Adding new reliability metrics or changing charts |
| `WorkOrdersModule.tsx` | The Kanban work orders board | Adding WO fields, changing board columns, or export changes |
| `AmplificationModule.tsx` | The Amplification Factor interactive screen | Changing the AF engine UI or adding new AF outputs |
| `EngineeringModules.tsx` | Configuration, Structural SFI, and Ageing Aircraft screens | Changing engineering compliance screens |
| `TableModules.tsx` | AD/SB tracking, MEL, Inventory, Logbook, AMP, Tools, Sales | Changing any of these table-based screens |
| `AIAssistant.tsx` | The SENS AI chat button | Changing what questions SENS answers or how it responds |
| `AdminPanel.tsx` | The admin user and permission management screen | Changing user management, permission matrix, or quota display |
| `ControlTower.tsx` | The platform owner panel (Rilwan & Promise only) | Adding new platform-level controls or analytics |

---

#### src/styles/global.css — The Look and Feel

This file defines the visual design of the entire app: colours, fonts, spacing, and responsive layout rules.

The app uses a dark cockpit theme with these core colours: deep black backgrounds, cyan accent (#2fe6e0), amber for warnings (#ffb02e), red for alerts (#ff4d5e), and green for airworthy (#3ad27a).

**Change this when:** updating the colour scheme, fonts, or how the app looks on small screens.

---

### Quick Guide: What Change Goes Where?

| I want to... | Change this file |
| --- | --- |
| Add a new screen | `App.tsx` (add route) + new file in `src/modules/` |
| Change what data is tracked | `src/data/types.ts` + `src/context/store.tsx` |
| Change the demo fleet data | `src/data/seed.ts` |
| Add a new action (button that does something) | `src/context/store.tsx` |
| Change how a screen looks | The matching file in `src/modules/` |
| Change the navigation sidebar | `src/components/Layout.tsx` |
| Change the app colours | `src/styles/global.css` |
| Change the AF engine formula | `src/lib/amplification.ts` |
| Change the SFI formula | `src/lib/structural.ts` |
| Change how exports/PDFs look | `src/lib/exports.ts` |

## The 19 Screens — What Each One Does

AirSENS currently has 19 screens. Here is each one explained .

### 1. Command Deck (Home Dashboard)

The first screen you see after logging in. Shows the big picture at a glance: how many aircraft you have, how many work orders are open, how many defects are open, and overall fleet reliability. Has charts showing 30 days of fleet activity and a list of aircraft that need immediate attention (AOG aircraft appear at the top).

### 2. Aircraft

The fleet register — a table of all your aircraft with their current status (Airworthy, Due Soon, Overdue, or AOG). Click any aircraft to open its full profile, which shows:

- Engine hours and cycles
- Maintenance program countdown (how much life is left before each scheduled service)
- Open work orders and defects
- All installed components
- Buttons to log a flight or raise a defect

### 3. Log Flight (drawer from Aircraft)

Not a full screen — a panel that slides in from the aircraft page. You enter the flight details: date, departure and arrival airports (using ICAO codes), block hours, cycles, payload weight, and load factor. When you save, the app automatically:

- Adds the hours to the aircraft total
- Adds hours to each engine
- Advances the life of every installed component
- Recalculates the aircraft's maintenance status
- Creates an audit trail entry

### 4. Raise Defect (drawer from Aircraft)

Another sliding panel from the aircraft page. You describe a defect found on the aircraft: which ATA chapter (the standard technical section), what the problem is, how severe it is, and whether it is safety-critical. The app automatically classifies the defect against the MEL (Minimum Equipment List):

- **Category A** — Must be fixed immediately. Aircraft is grounded (AOG).
- **Category B** — Must be fixed within 3 days
- **Category C** — Must be fixed within 10 days
- **Category D** — Can be deferred up to 120 days

### 5. Components

Shows the component tree for each aircraft — every tracked part with its part number, serial number, remaining life, and status. Component hours advance automatically when a flight is logged on the parent aircraft.

### 6. Fleet Planning

A Gantt chart showing all scheduled maintenance across the fleet for the next 30, 60, and 90 days. Colour coded: green means plenty of time, amber means coming up soon, red means overdue. Helps plan when aircraft will be in for maintenance and avoid having too many out of service at the same time.

### 7. Logbook & Ops

The digital flight logbook — every flight ever logged in the system. Shows a 30-day trend chart and a full searchable table of all flight records. Can be downloaded as a CSV or printed as a PDF.

### 8. Maintenance Programme (AMP)

Shows the Aircraft Maintenance Programme — the full schedule of mandatory maintenance tasks for each aircraft (daily checks, 100-hour checks, 500-hour checks, annual checks, etc.) and their current compliance status.

### 9. AD / SB Tracking

Airworthiness Directives (ADs) are mandatory safety instructions issued by aviation authorities. Service Bulletins (SBs) are manufacturer recommendations. This screen tracks all ADs and SBs applicable to your fleet, shows the compliance percentage for each, and flags mandatory ADs that are outstanding.

### 10. MEL (Minimum Equipment List)

Shows all currently open defects that have been deferred under the MEL. The app shows live counts of how many items are in each category (A/B/C/D). Has a 'Rectify' button that closes a defect and automatically clears the aircraft's AOG status if the last Category A item is closed.

### 11. Reliability

Analytics on fleet reliability: dispatch reliability percentage, most common defects by technical chapter, defect trend over time, and mean time between unscheduled removals (MTBUR) by component type. This is what airlines use to track whether the fleet is getting more or less reliable over time. Can be exported as a CSV or printed as a full report with the Karib Aerospace letterhead.

### 12. Configuration

Tracks the configuration lifecycle of each aircraft: what it was designed as, what it was built as, and how it has changed over its maintenance life (modifications, retrofits, STCs). Shows a timeline of all configuration changes.

### 13. Work Orders

A Kanban board (like Trello for maintenance jobs). Work orders move through five stages: Backlog → Planned → In Progress → QA → Closed. You can drag and drop work orders between stages. Create a new work order by clicking the button — specify aircraft, task, priority, estimated hours, assignee, and due date.

### 14. Inventory

The parts stock room. Shows all spare parts with their quantities, minimum stock levels, and unit costs. Low-stock parts are highlighted. Calculates total stock value. Can be exported as a CSV or printed.

### 15. Tools & Manuals

A reference library for documents, manuals, and tools. Full document management (upload AMMs, CMMs, job cards, STCs) is coming in Phase 2.

### 16. Sales & Invoice

Quotation management. A full invoice builder for MRO billing is coming in Phase 3.

### 17. Amplification Factor (AF Engine)

Promise Benebo's unique concept. Five sliders let you model how your operations affect maintenance costs: how heavily loaded the aircraft are, how many flights per day, the load factor, environmental severity, and average sector length. The app outputs:

- An Amplification Factor number (how much your operations multiply your base maintenance cost)
- A 10-year cost projection chart showing baseline vs projected costs
- Recommendations to reduce the factor

No competitor has this concept.

### 18. Structural (SFI Engine)

Promise Benebo's Structural Fatigue Index engine. You input the aircraft, its environment severity, and any hard landing events. You can log individual structural repairs with their location, type, and load path classification (Primary, Secondary, or Tertiary). The engine outputs:

- An SFI score from 0 to 100 showing structural fatigue
- Widespread Fatigue Damage (WFD) risk level
- Recommended inspection intervals per repair
- A breakdown of what is driving the fatigue

This connects to the AF engine — a high SFI score increases the Amplification Factor.

### 19. Ageing Aircraft

Compliance tracking for four ageing aircraft regulatory programmes:

- **SSID** — Supplemental Structural Inspection Document
- **ASIP** — Aircraft Structural Integrity Programme
- **CPCP** — Corrosion Prevention and Control Programme
- **FAR 26 / EASA Part-26** — Continued Airworthiness requirements

Shows which aircraft trigger which programme based on their age (8, 10, 12, 15, 20 year thresholds) and their current compliance status.

---

### Admin-Only Screens

**Admin Panel** (Org Admins and Super Admins) — Manage users: create new user accounts, set which screens each user can access, see quota usage (how many users and aircraft the organisation is allowed). Also contains the audit log and a demo data reset button.

**Control Tower** (Rilwan & Promise only — invisible to everyone else) — The platform management panel. See all client organisations, their usage, their plan, and their quotas. Activate or suspend organisations. See every user across the entire platform. View platform-wide analytics and audit trail.

## How AirSENS Works End to End

Here is a walkthrough of a typical working day at an airline using AirSENS.

### Morning Briefing (7:00 AM)

The Maintenance Manager opens AirSENS on their laptop. The **Command Deck** loads immediately and shows:

- 11 aircraft ready, 1 aircraft due for a 500-hour check in 3 days, 1 aircraft AOG (grounded)
- 3 open work orders
- 5 open defects
- A notification bell showing 4 alerts

They click the notification bell and see: one aircraft is AOG due to a Category A defect raised last night, one MEL item is approaching its deadline, and one aircraft's check is due in 7 days.

### Engineer Logs the Morning Flights (8:00 AM)

An engineer goes to the **Aircraft** screen and clicks on the aircraft that flew last night. The Aircraft Profile opens. They click **Log Flight**, enter the details (departure IKEA, arrival TKPK, 1.4 block hours, 1 cycle, 85% load factor), and click Save.

In the background, the app automatically:

1. Adds 1.4 hours to the aircraft's total hours
2. Adds 1.4 hours to both engines
3. Advances the life of every installed component by 1.4 hours
4. Checks whether any maintenance task has now gone below its threshold
5. Updates the aircraft's maintenance status
6. Records the action in the audit trail

All of this happens instantly. The dashboard updates to reflect the new hours.

### Pilot Reports a Defect (9:30 AM)

A pilot calls in to report a hydraulic pressure warning light that came on during the flight. The engineer goes to the aircraft page and clicks **Raise Defect**. They fill in:

- ATA Chapter: 29 (Hydraulic Power)
- Description: 'Hydraulic pressure warning indication in flight, returned to normal after 2 minutes'
- Severity: Medium
- Safety-critical: No

The app automatically classifies this as a **Category C MEL item** (must be rectified within 10 days). The defect counter on the aircraft goes up by 1. The notification system flags it.

### Maintenance Manager Assigns Work (10:00 AM)

The Maintenance Manager goes to the **Work Orders** screen. They click 'New Work Order' and create one for the hydraulic inspection: assign it to Engineer Okafor, priority Medium, 4 estimated hours, due in 3 days. The work order appears in the **Backlog** column of the Kanban board.

Engineer Okafor sees the new WO when they next open the app. They drag it to **In Progress** when they start, and to **QA** when the job is done. The QA engineer moves it to **Closed** after sign-off.

### Fleet Planning Review (3:00 PM)

The CAMO Manager opens the **Fleet Planning** screen to see the 90-day maintenance picture. They can see which aircraft are due for 500-hour checks in the next month and plan which hangar slots to book. The colour coding makes it instantly clear: red means overdue, amber means coming up, green means fine.

### End of Day — What Got Recorded

By end of day, the system automatically has:

- An accurate hour count for every aircraft and engine
- All component life advanced correctly
- A new defect with its MEL classification
- A new work order assigned to the right engineer
- A full audit trail of every action, with timestamps and who did what
- An updated maintenance forecast

Nothing was lost. No spreadsheet to update manually. No paper form to file.

---

### How a Code Change Gets to the Live Website

When Rilwan or Promise want to add a new feature or fix something:

1. Open VS Code (or any code editor) on the laptop
2. Open the project folder: `C:\Users\test\Documents\airsens_karib_pkg`
3. Run `npm run dev` in the terminal to see the app live at `http://localhost:5173`
4. Make changes to the relevant file (e.g. add a new field to a screen)
5. See the change instantly in the browser (Vite hot-reloads automatically)
6. When satisfied, run in terminal:
   - `git add .`
   - `git commit -m "describe what changed"`
   - `git push`
7. Vercel picks up the push and publishes the update in \~45 seconds
8. The live website is updated for all users worldwide

## Demo Accounts and Useful Sites

### Demo Login Accounts

The app comes pre-loaded with demo data and five test accounts. Use these to explore the app. The password for all admin accounts is `admin` and for all engineer accounts is `engineer`.

| Name | Email | Password | Role | What they can see |
| --- | --- | --- | --- | --- |
| Rilwan Olowu | rilwan.olowu@karib-aerospace.com | admin | Super Admin | Everything, including the Control Tower |
| Promise Benebo | promise.benebo@karib-aerospace.com | admin | Org Admin | Everything within Karib org |
| M. Okafor | m.okafor@karib-aerospace.com | engineer | Engineer (B1) | Modules assigned by admin |
| S. Rampersad | s.rampersad@karib-aerospace.com | engineer | Engineer (B2) | Modules assigned by admin |
| L. Persaud | l.persaud@karib-aerospace.com | viewer | Quality Auditor | Read-only view of assigned modules |

---

### Important Sites — All URLs You Need

| Site | URL | Why You Need It |
| --- | --- | --- |
| **Live App** | <https://airsens-karib-l8n2.vercel.app> | The public URL for AirSENS. Share this with Promise, clients, or anyone who wants to see the app. |
| **GitHub — Code Repo** | <https://github.com/airsens/airsens-karib> | Where all the code lives. Every change pushed here automatically updates the live app. This is the source of truth for the codebase. |
| **Vercel — Hosting Dashboard** | <https://vercel.com/dashboard> | Where you can see deployment history, check if a deployment succeeded, see build logs if something goes wrong, and manage the hosting settings. |
| **GitHub Tokens** | <https://github.com/settings/tokens> | Where you create or regenerate the Personal Access Token (PAT) that gives Claude and Git permission to push code changes to GitHub. |
| **Supabase (Future — Phase 2)** | <https://supabase.com> | The database that will replace localStorage in Phase 2. This is where all real user data will be stored permanently once the app is production-ready. |
| **Stripe (Future — Phase 2)** | <https://stripe.com> | The payment system for when AirSENS starts charging clients (Phase 2 onwards). Handles subscriptions, billing, and invoices automatically. |

---

### Local Development URL

When running the app on the laptop for development:

`http://localhost:5173`

This only works while `npm run dev` is running in the terminal. This is your private preview — nobody else can see it.

### Sharing a Local Version for Demos (Cloudflare Tunnel)

If you want to show someone the app from your laptop before pushing to the live site (e.g. a development version with new features):

1. Run `npm run dev` in one terminal window
2. Run `cloudflared tunnel --url http://localhost:5173` in a second terminal window
3. Cloudflare gives you a temporary public URL like `https://xxxx.trycloudflare.com`
4. Share that URL — anyone with it can see your local version for as long as the tunnel is running

## The Roadmap — What's Built and What Comes Next

AirSENS is built in 5 phases. Here is what each phase means .

### Phase 0 — Done ✔

The full app as it stands today. All 19 screens. All the data tracking. All the engineering engines (AF + SFI). All the exports. The admin system. The Control Tower. Fully working, deployed live.

This was built entirely in React/TypeScript with no backend — data lives in the browser. It is a fully functional prototype that looks and works like a real product.

### Phase 1 — Frontend Upgrades (This Week)

*Still no backend. Pure code changes. Each feature deploys in minutes.*

- **Auto Work Order Generation** — When a maintenance task drops below 15% remaining, the app automatically creates a work order in the Backlog. The engineer opens the app and the job is already waiting for them.
- **Engineer Licence Tracking** — Add licence numbers, aircraft type ratings, medical and licence expiry dates to user profiles. Expired licences trigger alerts and block work order assignment.
- **Electronic Tech Log (Basic)** — The Log Flight panel becomes a proper tech log entry with captain and engineer countersignatures (stored as drawn signatures). Signed entries are locked — cannot be changed.
- **Auto-MEL Escalation** — MEL items within 24 hours of their deadline automatically escalate to red in the notification system. Category A items open more than 2 hours trigger a persistent banner.
- **Pilot App View** — A simplified mobile screen for pilots: only their aircraft, the current MEL, ability to raise a defect, and sector sign-off.
- **Bulk Flight Import** — Upload a CSV or Excel file to log multiple flights at once instead of one by one.

### Phase 2 — Real Backend (Weeks 2–4)

*This is when AirSENS becomes a real product. Data moves from the browser to a real database.*

- **Real Database (Supabase / PostgreSQL)** — All data permanently stored in the cloud. Accessible from any device. Automatic daily backups. Multiple users see changes live at the same time.
- **Real Authentication** — Proper passwords (encrypted), login sessions, password reset by email, two-factor authentication for admins.
- **Email Alerts (Resend)** — The app automatically sends emails for: AOG events, MEL deadlines approaching, check due in 7 days, new defect raised, work order assigned, licence expiring.
- **SMS Alerts (Twilio)** — For critical events only: AOG and Category A MEL overdue send a text message directly to the CAMO manager.
- **Digital Signatures (Full Legal)** — Cryptographically secure signatures tied to user identity, timestamp, and IP address. Exportable for authority audits.
- **Document Management** — Upload maintenance manuals, job cards, STCs, and repair schemes. Documents link automatically to relevant aircraft types and work orders.
- **Transparent Pricing & Self-Onboarding** — Operators sign up online, pick a plan, enter payment card, and get access immediately. No sales call needed.

### Phase 3 — Automation (Month 2)

*The system starts doing work by itself.*

- **Intelligent Maintenance Scheduler** — Automatically generates work orders at configurable lead times. Chains dependent tasks. Suggests staggered schedules to avoid hangar conflicts.
- **Predictive Maintenance AI** — Using flight history, component data, and the AF engine, the app predicts when each component will likely need replacement and shows a health score (0–100).
- **Regulatory Compliance Engine** — Automatically checks every work order against regulatory requirements. Flags if the assigned engineer lacks the required rating. Generates EASA and FAA compliance reports.
- **Inventory Automation** — Auto-raises purchase requests when stock hits the reorder point. Shelf life alerts 30 days before expiry.

### Phase 4 — Market Leadership (Months 3–4)

*Features that no competitor has at all.*

- **SENS AI — Full Claude Integration** — SENS becomes genuinely intelligent using Claude's API. It reads your entire organisation's data and answers complex questions like 'Which aircraft has the highest cost per flight hour this quarter?' It proactively alerts you to trends before they become problems. Multi-language support. Voice input on mobile.
- **Dispatch Risk Score** — A single number per aircraft per day (0–100) combining maintenance status, open defects, structural fatigue, amplification factor, crew licence currency, and weather. Green = clear to fly. Amber = fly with caution. Red = ground. Nobody in the world offers this for small operators.
- **AD/SB Regulatory Feed** — Direct connection to EASA, FAA, Boeing, Airbus, and ATR databases. New airworthiness directives applicable to your fleet appear automatically. Zero manual entry.
- **ACARS / QAR Auto-Flight-Logging** — Flights logged automatically when the aircraft lands from datalink. Zero manual data entry for routine operations.
- **MRO Marketplace** — Request quotes from MRO providers, find spare parts across multiple suppliers, and find licensed engineers for AOG support — all inside AirSENS.

### Phase 5 — Enterprise Scale (Month 5+)

- **iOS & Android Apps** — Native apps built from the existing React code (using Capacitor). Adds push notifications, offline mode, barcode scanning for parts, and camera for defect photos.
- **Regulator Portal** — Civil aviation authorities get a secure read-only view of operator data for digital oversight. The first platform in the world to offer this for small operators.
- **Damage Tolerance Calculations** — Promise Benebo's model for crack growth prediction, inspection intervals, and critical crack size calculations.

---

### Pricing Plans (Phase 2 Launch)

| Plan | Price | Aircraft | Users | Key Features |
| --- | --- | --- | --- | --- |
| **Starter** | £199/month | Up to 5 | Up to 10 | All CAMO modules, basic MRO, email alerts, exports |
| **Professional** | £499/month | Up to 20 | Up to 30 | Everything in Starter + full MRO, Tech Log, Document management, SMS alerts |
| **Enterprise** | Custom | Unlimited | Unlimited | Everything + White label, API access, dedicated onboarding, SLA guarantee |

All plans include a 30-day free trial.

---

*AirSENS — Built by Karib Aerospace Ltd, Brighton, England* *Promise Benebo (CEO) · Rilwan Olowu (COO)* *Contact: karib.aerospace@outlook.com*
