# Hearth

A private household bookkeeping app for two users. Track expenses, manage budgets, monitor cash flow, and plan savings together with real-time sync.

Built with Next.js 15, TypeScript, Supabase, and Tailwind CSS.

## Features

- **Dashboard** — Monthly overview with income/expense cards, spending chart, budget progress, top categories, and upcoming bills
- **Transactions** — Full CRUD with type (income/expense/transfer), categories, accounts, payment methods, tags, and notes
- **Accounts** — Multiple account types (checking, savings, cash, credit card, wallet, investment) with live balances
- **Budgets & Goals** — Monthly category budgets with progress tracking; savings goals with percentage funded
- **Analytics** — 6-month trend charts, category breakdown (donut), account spend comparison, month-over-month table
- **Real-time Sync** — Supabase Realtime subscriptions keep both users in sync
- **Row Level Security** — All data isolated to a single household via RLS policies

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict mode) |
| Database | Supabase (Postgres) |
| Auth | Supabase Auth (email/password) |
| Styling | Tailwind CSS v4 |
| Components | Custom (shadcn/ui patterns) |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Data | TanStack Query + Supabase Realtime |
| Mutations | Server Actions |

## Setup

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your **Project URL** and **anon public key** from Settings → API

### 2. Run the Database Schema

1. Open your Supabase Dashboard → SQL Editor
2. Paste and run `supabase/schema.sql` — this creates all tables, indexes, RLS policies, realtime subscriptions, and the receipts storage bucket
3. Verify the tables exist in Table Editor

### 3. Create Your Two Users

1. Go to Authentication → Users → Add User
2. Create two users with email/password (one for you, one for your partner)
3. Copy both user UUIDs

### 4. Seed the Database

1. Open `supabase/seed.sql`
2. Replace the placeholder UUIDs:
   - `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa` → your user ID
   - `bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb` → your partner's user ID
3. Run the seed script in the SQL Editor

### 5. Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 6. Install and Run

```bash
cd hearth
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with one of your created users.

## Project Structure

```
hearth/
├── supabase/
│   ├── schema.sql          # Full database schema + RLS + realtime
│   └── seed.sql            # Sample data (customize UUIDs)
├── middleware.ts            # Auth session refresh + route protection
├── src/
│   ├── app/
│   │   ├── layout.tsx      # Root layout (fonts, providers)
│   │   ├── page.tsx        # Redirect to dashboard or login
│   │   ├── globals.css     # Design system tokens + base styles
│   │   ├── (auth)/login/   # Login page
│   │   ├── (app)/          # Protected app shell
│   │   │   ├── layout.tsx  # Sidebar + header + realtime provider
│   │   │   ├── dashboard/  # Dashboard with overview + charts
│   │   │   ├── transactions/ # Transaction list + create form
│   │   │   ├── accounts/   # Account cards + create dialog
│   │   │   ├── budgets/    # Monthly budgets + savings goals
│   │   │   ├── analytics/  # Trend, category, account charts
│   │   │   └── settings/   # Profile + household info
│   │   └── auth/callback/  # Supabase auth callback handler
│   ├── actions/            # Server Actions (transactions, accounts, budgets)
│   ├── components/
│   │   ├── ui/             # Base UI (button, card, input, dialog, etc.)
│   │   ├── layout/         # Sidebar, header, mobile nav, realtime provider
│   │   ├── dashboard/      # Overview cards, charts, recent transactions
│   │   ├── transactions/   # Form, list components
│   │   ├── accounts/       # Account actions dialog
│   │   ├── budgets/        # Budget form, savings goal card
│   │   └── analytics/      # Trend, category, account charts
│   ├── hooks/
│   │   └── use-realtime.ts # Supabase Realtime subscription hook
│   ├── lib/
│   │   ├── supabase/       # Client (browser), server, middleware helpers
│   │   ├── utils.ts        # cn(), formatCurrency, formatPercent
│   │   ├── validations.ts  # Zod schemas for all forms
│   │   └── constants.ts    # Payment methods, labels, chart colors
│   └── types/
│       ├── database.ts     # Supabase Database types
│       └── queries.ts      # Query result types with relations
```

## Security Model

- **RLS is the primary security layer** — every table has policies that filter by `household_id`
- `get_user_household_id()` function resolves the current user's household from their profile
- **Only the anon key** is used in browser/server code (never `service_role`)
- Auth middleware refreshes sessions and redirects unauthenticated users to `/login`
- Storage bucket for receipts uses RLS with household-scoped folder paths

## Real-time Sync

When either user adds, edits, or deletes a transaction (or other data), Supabase Realtime pushes the change. The `RealtimeProvider` in the app layout listens for changes on `transactions`, `accounts`, `budgets`, and `savings_goals` tables, then triggers a `router.refresh()` so Server Components re-fetch fresh data.

## Deployment (Vercel)

1. Push the project to a GitHub repository
2. Import the repo in [Vercel](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` (your Vercel deployment URL)
4. Deploy — Vercel auto-detects Next.js and builds

### Supabase Auth Redirect

After deploying, add your Vercel URL to Supabase:
- Dashboard → Authentication → URL Configuration
- Add `https://your-app.vercel.app/auth/callback` to Redirect URLs

## Design

- **Typography**: Newsreader (serif headings), Manrope (body), JetBrains Mono (financial figures)
- **Colors**: Deep forest green primary, warm gold accent, warm stone backgrounds
- **Components**: Custom-built following Radix/shadcn patterns with CVA variants
- **Responsive**: Mobile-first with sidebar → bottom nav on mobile

## License

Private household use.
