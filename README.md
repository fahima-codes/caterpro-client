# CaterPro — Catering Service Management Platform

**CaterPro** is an online catering service management platform connecting event
hosts (Customers) with verified catering studios (Catering Managers) under
centralized platform governance (Admin). It eliminates fragmented quotation
negotiations by offering transparent per-person package pricing, embedded
course-by-course menus, live event progression tracking,
**Pay-After-Service-Completion** via Stripe, and an AI-powered **CaterPro
Assistant**.

- **Live URL**: _Pending deployment — deploy this application on Vercel and
  replace this value_
- **Backend API**: Paired with `caterpro-server` (Express.js + TypeScript +
  MongoDB)

## Key Features

- **Role-Based Dashboards (BetterAuth + MongoDB Adapter + JWT)**:
  - **Customer**: Explore packages, manage saved wishlist, submit booking
    requests with server-calculated pricing, track live progress, download PDF
    quotations, pay via Stripe only after completion, and leave verified
    reviews.
  - **Catering Manager**: Create/edit/delete packages with inline menu item
    builders, accept or reject incoming booking requests, manage confirmed
    events (`Confirmed → Preparation → In Progress → Completed`) via list and
    Event Calendar views, and track revenue vs awaiting-payment balances.
  - **Admin**: View platform-wide MongoDB aggregation analytics,
    authorize/deactivate Catering Managers, search customers & manage roles,
    moderate packages, manage categories CRUD, audit all bookings, and monitor
    Stripe transactions.
- **Advanced Search, Filtering & Pagination**: Backend-driven package search by
  name, category filter, price range filter, price sorting (Low–High /
  High–Low), and pagination.
- **CaterPro AI Assistant**: Gemini-powered concierge grounded strictly on live
  active catering packages in MongoDB.
- **Pay-After-Service-Completion (Stripe)**: Payments unlock exclusively once a
  booking reaches `Completed`, with strict server-side verification and
  duplicate-payment prevention.

## NPM Packages Used

- `next`, `react`, `react-dom` — Next.js App Router framework
- `better-auth`, `mongodb` — Authentication, MongoDB adapter, Google OAuth, and
  JWT issuance
- `framer-motion` — Smooth UI transitions and scroll animations
- `lucide-react` — Crisp iconography
- `recharts` — Dashboard analytics charts (Monthly Revenue & Status
  Distribution)
- `sonner` — Toast notifications
- `jspdf` — Client-side PDF quotation generation
- `zod` — Schema validation
- `clsx`, `tailwind-merge`, `tailwindcss` — Styling utilities & Tailwind CSS v4

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_random_32_char_secret
MONGODB_URI=mongodb+srv://...
MONGODB_DB_NAME=caterpro
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build production bundle
- `npm start` — Run production server
- `npm run lint` — Run ESLint

## Create the Admin Seed User

Start the client, configure `MONGODB_URI` and `BETTER_AUTH_URL` in `.env.local`,
then run:

```bash
npm run seed:admin
```

Defaults used by the seed script:

- **Admin Email:** `admin@caterpro.com`
- **Admin Password:** `Admin12345`

Override either value with `SEED_ADMIN_EMAIL` or `SEED_ADMIN_PASSWORD` before
running the script.
