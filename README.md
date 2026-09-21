# HomeFit Hyderabad

HomeFit Hyderabad is a property-discovery marketplace designed around the practical questions that shape a home purchase: affordability, daily commute, nearby essentials, and fit for a buyer's lifestyle.

The app combines curated and community-submitted listings with comparison, saved-home, visit-request, seller, and affordability workflows. It is built as a React application for OpenAI Sites and Cloudflare Workers.

## Features

- Search and filter Hyderabad properties by locality, type, budget, and bedrooms
- Compare homes side by side
- Save favorite properties for signed-in users
- Estimate EMI, borrowing capacity, and stressed affordability
- Explore commute information and nearby schools, hospitals, transit, shopping, and parks
- Submit property listings with map-based location validation and photo uploads
- Request property visits and manage seller listings from the dashboard
- Use the registered `search_hyderabad_properties` model-context tool in supported ChatGPT experiences

## Tech stack

- React 19 and TypeScript
- vinext and Vite 8
- Tailwind CSS 4, Base UI, and shadcn components
- Cloudflare Workers, D1, and R2
- Drizzle ORM
- Node's test runner through `tsx`
- Oxlint and Oxfmt

## Getting started

### Prerequisites

- Node.js 22.13 or newer
- npm

### Install and run

```bash
git clone https://github.com/nikhilt1728/HomeFit-Hyderabad.git
cd HomeFit-Hyderabad
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The local development configuration provides project-local Cloudflare D1 and R2 bindings. Features that write listings, favorites, visits, or uploads also require the database migrations and authenticated user context described below.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm run start` | Run the built Cloudflare Worker locally |
| `npm test` | Run the automated tests |
| `npm run lint` | Run Oxlint |
| `npm run format` | Format the project with Oxfmt |
| `npm run db:generate` | Generate Drizzle migrations from schema changes |

## Application routes

| Route | Description |
| --- | --- |
| `/` | Property search, filters, results, and map |
| `/property/[id]` | Curated property details |
| `/listing/[id]` | Community listing details |
| `/compare` | Side-by-side property comparison |
| `/saved` | Saved homes |
| `/affordability` | EMI and affordability calculator |
| `/sell` | Seller listing form |
| `/dashboard` | Seller listings and visit activity |

API handlers live under `app/api` and cover listings, favorites, visits, location resolution, file uploads, and uploaded-file delivery.

## Data and storage

The deployment expects these Cloudflare bindings:

- `DB`: D1 database used for listings, favorites, and visit requests
- `FILES`: R2 bucket used for property images

The binding names are declared in [`.openai/hosting.json`](.openai/hosting.json), the Drizzle schema is in [`db/schema.ts`](db/schema.ts), and SQL migrations are stored in [`drizzle/`](drizzle/). Apply the migrations in order when provisioning a new database.

Authenticated write operations use the ChatGPT user context. Read-only pages and the built-in sample properties remain available without authentication.

## Quality checks

Before opening a pull request or deploying, run:

```bash
npm test
npm run lint
npm run build
```

The current test suite covers finance calculations and Hyderabad location utilities.

## Deployment

Build the project with:

```bash
npm run build
```

The production output is written to `dist/`. OpenAI Sites uses [`.openai/hosting.json`](.openai/hosting.json) to inject the configured D1 and R2 resources. For another Cloudflare deployment, provide equivalent `DB` and `FILES` bindings and apply the migrations before enabling write workflows.
