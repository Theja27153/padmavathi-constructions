# Padmavathi Constructions — Website & Worker Portal

A deployable portfolio demonstration combining a public multi-sector company website with an isolated worker portal for creating and tracking sample invoices.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
[![CI](https://github.com/Theja27153/padmavathi-constructions/actions/workflows/ci.yml/badge.svg)](https://github.com/Theja27153/padmavathi-constructions/actions/workflows/ci.yml)

**Live demo** · [Open the website](https://padmavathi-constructions.amplify.app/) · [Try the worker portal](https://padmavathi-constructions.amplify.app/login)

The hosted portfolio sandbox uses sample data and requires no registration.

| Public site | Worker portal login |
| --- | --- |
| ![Home page](docs/screenshots/home.png) | ![Login page](docs/screenshots/login.png) |

## Features

**Public website (illustrative data)**
- Home, About, Services, Careers, and Contact pages, rendered from typed data in `data/`
- Service enquiry form (`/api/enquiry`) and careers application form (`/api/careers/apply`)

**Worker portal** (`/portal/*`)
- One-click demo sign-in or example worker credentials with an encrypted HTTP-only session cookie; `proxy.ts` redirects signed-out visitors to `/login`
- Dashboard with invoice counts by status and recent invoices
- Invoice list, worker-scoped invoice detail view with browser Print / Save PDF, and a create form with line items and GST
- Editable profile

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Route Handlers, Proxy) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript (strict) |
| Data | Immutable fixtures and encrypted session-local state |
| Testing | Vitest |
| CI | GitHub Actions — lint, test, build on every push and PR |

## Project structure

```
app/
  (site)/        Public pages sharing the Navbar + Footer layout
  login/         Sign-in page
  portal/        Authenticated worker portal (own layout)
  api/           Route handlers: auth, invoices, profile, enquiry, careers
components/      layout/, ui/, forms/, portal/
data/            Seed data (services, jobs, invoices, users, company info)
lib/             auth.ts (cookies), session-token.ts (encryption), mock-db.ts (data + validation), utils.ts
types/           Shared TypeScript interfaces
tests/           Vitest unit tests
proxy.ts         Portal route protection
```

## Getting started

Requires Node.js 22.12+ (Node 22.x and 24.x are supported deployment targets).

```bash
npm ci
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests |

### Demo walkthrough

1. Browse the public site at `/`, then open **Worker Login**.
2. Choose **Try the demo** for a private sample worker session. Or sign in with either synthetic example account listed below.
3. From the dashboard, create an invoice at `/portal/invoices/new`, then open it from the invoice list.

### Example credentials

These are public credentials for isolated sample workspaces. They grant no access to real systems.

| Role | Email | Password |
| --- | --- | --- |
| Operations | operations@example.com | demo-operations |
| Finance | finance@example.com | demo-finance |

### Deploy on Vercel

1. Import this GitHub repository as a Next.js project on Vercel.
2. Select Node.js 22.x. Use the default install and build commands.
3. Generate a random 32-byte secret with `openssl rand -hex 32` and store the result as the server-only environment variable `DEMO_SESSION_SECRET` for Production and Preview.
4. Deploy. Visit `/login`, select **Try the demo**, and create a sample invoice.

There is no database or external application service. The deployment secret is required at runtime for production and must not be committed or prefixed with `NEXT_PUBLIC_`. A fresh local development server uses a development-only key. To run a local production build:

```bash
npm run build
DEMO_SESSION_SECRET="$(openssl rand -hex 32)" npm start
```

### Deploy on AWS Amplify Gen 3

This project uses the Amplify Basic plan and the Next.js adapter declared in `amplify.jsonc`. The cloud build and runtime use Node.js 24. The application requires no separate AWS backend, database, S3 bucket or paid integration.

1. Configure the AWS CLI for your own Amplify-enabled account and select the Basic plan.
2. Create or connect the app using `amplify.jsonc` and set `DEMO_SESSION_SECRET` as a sensitive server-only environment variable in each environment you deploy.
3. Generate a different random 32-byte secret for each environment. Never commit it or expose it to client code.
4. Deploy to preview and verify guest sign-in, invoice creation, reload, isolation, and logout. Push the reviewed changes to `main` to trigger the Amplify production deployment. After it finishes, repeat those checks on the live demo.

AWS Amplify is the only automatic deployment target for this repository. The previous Vercel deployment remains available as a snapshot.

### Session architecture

```text
Browser → Next.js route handlers / server components → immutable sample fixtures
   ↕                          ↓
Encrypted HttpOnly cookie ← session-local profile and created invoices
```

Every request reconstructs the workspace from a server-authenticated AES-256-GCM cookie. All instances configured with the same deployment secret can read it. The cookie expires in eight hours, uses SameSite=Lax, and is Secure in production. Signing out removes it. Opening a new session starts with clean sample data. Cookie storage is bounded to 3,800 characters. Each visitor can create up to two invoices of three line items. Oversized state is rejected without replacing the previous cookie.

The server recalculates invoice totals, enforces session-local invoice visibility, validates user input and rejects invalid or altered session tokens. Public forms transmit only a demo marker and service or role selection. Entered contact information stays in the page and no CV or attachment is uploaded.

This is a demonstration of session handling and invoice workflows. Session cookies can be replayed until expiry if copied, concurrent tabs can overwrite each other's local changes, and no server-side revocation or durable accounting ledger is provided. Use fictional information only.

## API notes

| Route | Method | Auth | Notes |
| --- | --- | --- | --- |
| `/api/auth/login` | POST | – | Starts an isolated demo session via example credentials or `{"demo":true}` |
| `/api/auth/logout` | POST | – | Clears the session |
| `/api/invoices` | GET, POST | Session | POST validates required fields, GST (0–100), and line items; line amounts and totals are recomputed on the server |
| `/api/profile` | POST | Session | Only `name`, `email`, `role`, `department` can be changed for the current session; the password is never returned |
| `/api/enquiry` | POST | – | Accepts only demo requests and returns success without storing data |
| `/api/careers/apply` | POST | – | Accepts only demo requests and returns success without storing data |

All POST routes return `400` for malformed JSON.

## Verification

`npm run lint`, `npm test`, and `npm run build` check code quality, invoice calculations and validation, session encryption/tampering/expiry, and state isolation. `npm audit` checks dependency advisories. CI runs lint, unit tests, the build, and the audit on Node.js 22 and 24. Dependabot proposes grouped dependency updates for review. Amplify runs on Node.js 24.

## Limitations

- No durable database, real authentication, payment flow, or delivery of contact and career submissions.
- Profile edits are temporary and do not change example login credentials.
- Invoice attachments, email, and file uploads are outside this demo.
- Company descriptions, operating metrics, and job listings are illustrative site content for evaluating the implementation.

## License

[MIT](LICENSE) © Sai Theja Thallam · [LinkedIn](https://www.linkedin.com/in/sai-theja-thallam/)
