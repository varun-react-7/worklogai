<div align="center">
  <img src="public/WorklogAI.png" alt="WorkLogAI Logo" width="88" />
  <h1>WorkLogAI</h1>
  <p><strong>AI-powered End-of-Day (EOD) & Plan of Action (POA) report generator with direct Slack delivery, history tracking, and a role-based admin console.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Supabase-Auth_&_DB-3FCF8E?logo=supabase&logoColor=white" alt="Supabase" />
  </p>
</div>

---

## Overview

**WorkLogAI** turns rough daily task notes into clean, structured, emoji-formatted **End of Day (EOD)** updates and **Plan of Action (POA)** reports using any OpenAI-compatible AI provider (OpenRouter, Groq, DeepSeek, OpenAI, etc.). Review and edit the generated output in-place, send it directly to one of your configured Slack channels, and browse past updates anytime.

---

## Features

- **Flexible Report Modes** — Switch smoothly between **Both (EOD + POA)**, **EOD Only**, or **POA Only** tabs on the dashboard.
- **Provider-Agnostic AI Formatting** — Works with any OpenAI-compatible `/chat/completions` endpoint configured via environment variables.
- **Editable Report Preview** — Review, tweak, or discard the AI-generated report before sending.
- **Multi-Channel Slack Integration** — Save multiple Slack Incoming Webhook channels in Settings (with inline setup instructions) and pick the destination channel right before posting.
- **Report History** — Browse past reports with **From / To** date filters (persisted in `sessionStorage`), target channel badges, and Slack delivery status (`Sent to Slack` / `Draft`).
- **Role-Based Admin Console** — Accessible to `admin` and `manager` roles:
  - Live stats cards for Total EOD Reports, Total POAs, and Registered Users (auto-refreshes every 30s)
  - Searchable user directory
  - Create new user accounts without logging out the admin session
  - View individual user report histories in a modal
- **Authentication** — Email/password Sign Up and Sign In powered by Supabase Auth with protected routes.
- **Polished UI/UX** — Dark/light theme toggle (defaults to dark), animated page transitions (Framer Motion), particle background, responsive navigation bar, and toast notifications (Sonner).

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS 3 + `lucide-react` icons |
| Routing | React Router v7 |
| Server State | TanStack React Query v5 |
| Animations & Feedback | Framer Motion, Sonner |
| Backend & Auth | Supabase (`@supabase/supabase-js`) |
| AI Integration | Any OpenAI-compatible Chat Completions API (via `fetch`) |
| Notifications | Slack Incoming Webhooks |
| Deployment | Vercel (SPA rewrite pre-configured in `vercel.json`) |

---

## Project Structure

```text
worklogai/
├── public/
│   └── WorklogAI.png            # App logo / favicon
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx       # Responsive navigation bar
│   │   │   └── PageTransition.tsx
│   │   ├── ui/                  # Reusable UI primitives (Button, Input, Textarea, TooltipInfo)
│   │   ├── ParticlesBackground.tsx
│   │   ├── mode-toggle.tsx      # Dark / light theme toggle
│   │   ├── theme-provider.tsx
│   │   └── webhook-alert.tsx    # Prompts users to add a Slack webhook before generating
│   ├── contexts/
│   │   └── AuthContext.tsx      # Supabase auth session context
│   ├── hooks/
│   │   ├── useProfile.ts        # Fetches user profile & resolved role
│   │   └── useSlackChannels.ts  # CRUD hooks for Slack webhook channels
│   ├── lib/
│   │   ├── supabase.ts          # Supabase client initialization
│   │   └── utils.ts
│   ├── pages/
│   │   ├── Login.tsx            # /login - Sign in / Sign up
│   │   ├── Dashboard.tsx        # / - Create, generate & send EOD/POA reports
│   │   ├── History.tsx          # /history - Filterable personal report archive
│   │   ├── Admin.tsx            # /admin - Team stats, users & report histories
│   │   └── Settings.tsx         # /settings - Display name & Slack channel management
│   ├── services/
│   │   ├── ai.ts                # OpenAI-compatible report generator
│   │   └── slack.ts             # Slack webhook sender
│   ├── App.tsx                  # Routes & protected layout
│   └── main.tsx                 # React Query & Theme providers
├── BEST_PRACTICES.md            # Security, scalability & maintainability notes
├── GUIDE.md                     # Additional implementation notes
├── vercel.json                  # SPA routing rewrite for Vercel
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** v18+ and **npm**
- A [Supabase](https://supabase.com/) project
- An API key from an OpenAI-compatible provider (e.g., [OpenRouter](https://openrouter.ai/) or [Groq](https://console.groq.com/))
- At least one [Slack Incoming Webhook URL](https://api.slack.com/apps)

### 1. Clone the repository

```bash
git clone https://github.com/varun-react-7/worklogai.git
cd worklogai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root with the following variables:

```env
# Supabase
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# AI Provider (any OpenAI-compatible /chat/completions endpoint)
VITE_AI_API_KEY=your_ai_api_key
VITE_AI_BASE_URL=https://openrouter.ai/api/v1
VITE_AI_MODEL=openai/gpt-4o-mini
```

**Example AI provider configurations:**

| Provider | `VITE_AI_BASE_URL` | Example `VITE_AI_MODEL` |
| --- | --- | --- |
| OpenRouter | `https://openrouter.ai/api/v1` | `openai/gpt-4o-mini` |
| Groq | `https://api.groq.com/openai/v1` | `llama-3.3-70b-versatile` |
| DeepSeek | `https://api.deepseek.com/v1` | `deepseek-chat` |
| OpenAI | `https://api.openai.com/v1` | `gpt-4o-mini` |

> **Note:** `src/services/ai.ts` automatically appends `/chat/completions` to `VITE_AI_BASE_URL` and includes `HTTP-Referer` and `X-Title` headers when the base URL contains `openrouter`.

### 4. Set up Supabase tables

The frontend expects the following tables in your Supabase database:

- **`roles`** — `id`, `name` (`employee`, `manager`, `admin`)
- **`users`** — `id` (references `auth.users`), `name`, `email`, `role`, `role_id` (optional FK to `roles.id`), `slack_webhook_url` (legacy fallback), `created_at`
- **`eod_reports`** — `id`, `user_id`, `today_tasks`, `tomorrow_tasks`, `ai_generated_report`, `sent_to_slack`, `channel_name`, `created_at`
- **`slack_channels`** — `id`, `user_id`, `channel_name`, `webhook_url`, `created_at`

<details>
<summary>Starter SQL schema (click to expand)</summary>

Run this in the Supabase **SQL Editor** to create the required tables, signup trigger, and basic Row Level Security (RLS) policies:

```sql
create table if not exists public.roles (
  id serial primary key,
  name text unique not null
);

insert into public.roles (name) values ('employee'), ('manager'), ('admin')
on conflict (name) do nothing;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text,
  role text default 'employee',
  role_id integer references public.roles(id),
  slack_webhook_url text,
  created_at timestamptz default now()
);

create table if not exists public.slack_channels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  channel_name text not null,
  webhook_url text not null,
  created_at timestamptz default now()
);

create table if not exists public.eod_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  today_tasks text default '',
  tomorrow_tasks text default '',
  ai_generated_report text not null,
  sent_to_slack boolean default false,
  channel_name text,
  created_at timestamptz default now()
);

-- Automatically create a public.users row when a user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, role, role_id)
  values (
    new.id,
    new.email,
    'employee',
    (select id from public.roles where name = 'employee' limit 1)
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable RLS
alter table public.users enable row level security;
alter table public.slack_channels enable row level security;
alter table public.eod_reports enable row level security;
alter table public.roles enable row level security;

-- Helper function to check admin/manager role without RLS recursion
create or replace function public.is_admin_or_manager()
returns boolean as $$
  select exists (
    select 1 from public.users u
    left join public.roles r on r.id = u.role_id
    where u.id = auth.uid()
      and coalesce(r.name, u.role) in ('admin', 'manager')
  );
$$ language sql security definer stable;

-- Policies
create policy "Roles readable by authenticated users"
  on public.roles for select to authenticated using (true);

create policy "Users can view own profile or admins view all"
  on public.users for select to authenticated
  using (auth.uid() = id or public.is_admin_or_manager());

create policy "Users can update own profile"
  on public.users for update to authenticated
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.users for insert to authenticated
  with check (auth.uid() = id);

create policy "Users manage own slack channels"
  on public.slack_channels for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own reports or admins view all"
  on public.eod_reports for select to authenticated
  using (auth.uid() = user_id or public.is_admin_or_manager());

create policy "Users insert own reports"
  on public.eod_reports for insert to authenticated
  with check (auth.uid() = user_id);
```

To promote your account to admin:

```sql
update public.users
set role = 'admin',
    role_id = (select id from public.roles where name = 'admin')
where email = 'your_email@example.com';
```

</details>

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Usage

1. **Sign Up / Sign In** at `/login`.
2. **Add a Slack Channel** in **Settings** (`/settings`):
   - Set your **Display Name** and click **Save Changes**.
   - Create an Incoming Webhook in your [Slack App settings](https://api.slack.com/apps), then add the channel name (e.g., `#daily-updates`) and Webhook URL.
3. **Generate a Report** on the **Dashboard** (`/`):
   - Choose **Both**, **EOD Only**, or **POA Only**.
   - Enter your raw bullet points and click **Generate AI Report**.
   - Edit the formatted preview if needed.
4. **Send to Slack**:
   - Pick the target Slack channel from the dropdown and click **Send to Slack**.
   - The report is posted to Slack and saved to your Supabase `eod_reports` history.
5. **Review Past Reports** in **History** (`/history`) with optional date filters.
6. **Team Management** *(admin/manager only)* in **Team Reports** (`/admin`) to view stats, add users, and inspect each user's report history.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server (`http://localhost:5173`) |
| `npm run build` | Type-check with TypeScript and build for production into `dist/` |
| `npm run lint` | Run ESLint across `.ts` and `.tsx` files |
| `npm run preview` | Preview the production build locally |

---

## Deployment (Vercel)

This project includes a [`vercel.json`](./vercel.json) rewrite rule for client-side routing.

1. Push the repository to GitHub and import it in [Vercel](https://vercel.com/).
2. Add the environment variables from step 3 (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_AI_API_KEY`, `VITE_AI_BASE_URL`, `VITE_AI_MODEL`) in **Project Settings → Environment Variables**.
3. Deploy — Vercel will run `npm run build` and serve `dist/`.

---

## Security & Production Notes

- **Never commit `.env`** — Add `.env` to `.gitignore` and rotate any API keys that may have been pushed to a public repository.
- **Client-Side API Keys & Webhooks** — Currently, both AI requests (`src/services/ai.ts`) and Slack webhook POSTs (`src/services/slack.ts`, using `mode: 'no-cors'`) run directly from the browser. Because `no-cors` returns an opaque response, Slack delivery errors from invalid webhooks or HTTP failures cannot be read client-side. For shared or production deployments, move AI calls and Slack posting to **Supabase Edge Functions**.
- **Row Level Security (RLS)** — Always keep RLS enabled on `users`, `slack_channels`, and `eod_reports` so users can only access their own records unless they hold the `admin` or `manager` role.
- See [`BEST_PRACTICES.md`](./BEST_PRACTICES.md) for more security, scalability, and maintainability recommendations.

---

## Author

Built by [@varun-react-7](https://github.com/varun-react-7)
