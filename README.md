# Production Board — Next Play Games Task Board

A polished, Linear/Asana-inspired Kanban board built with **React + TypeScript + Vite + Tailwind
CSS v4**, backed by **Supabase** (Postgres, Auth, RLS). Built for the Next Play Games Software
Development internship assessment.

## Features

- **Kanban board** with four columns (To Do, In Progress, In Review, Done) and smooth drag-and-drop
  (via `@dnd-kit`) that updates task status on drop.
- **Guest accounts** — an anonymous Supabase Auth session is created automatically on first load;
  each guest only ever sees their own tasks, team members, and comments (enforced by Postgres RLS,
  not just client-side filtering).
- **Task fields**: title (required), description, priority (low / normal / high), due date, and
  assignee (references a lightweight `team_members` table you can add to inline).
- **Task Comments (advanced feature)** — open any card to get a detail panel where you can read a
  chronological comment thread and post new comments, each with an author + timestamp, stored in
  their own `comments` table.
- **Search & priority filtering**, a live stats strip (total / done / overdue), due-date urgency
  badges (overdue vs. due-soon vs. normal), loading and error states, and empty states per column.
- Responsive layout (columns scroll horizontally on narrow screens) and visible keyboard focus
  states throughout.

## Tech stack

| Layer      | Choice                                   |
|------------|-------------------------------------------|
| Frontend   | React 19, TypeScript, Vite                |
| Styling    | Tailwind CSS v4 (custom design tokens)    |
| Drag/drop  | `@dnd-kit/core`                           |
| Data/auth  | Supabase (Postgres + Auth + RLS)          |
| Hosting    | Cloudflare Pages                          |

No custom backend API was built — the frontend talks to Supabase directly using the public **anon**
key, with all access control enforced by Row Level Security policies (see `supabase/schema.sql`).

## Project structure

```
kanban-app/
├─ src/
│  ├─ components/       # TopBar, Column, TaskCard, NewTaskModal, TaskDetailPanel, Avatar
│  ├─ lib/
│  │  ├─ supabase.ts    # Supabase client (reads env vars)
│  │  └─ api.ts         # All Supabase queries (tasks, team_members, comments, guest auth)
│  ├─ types.ts           # Shared TypeScript types
│  ├─ App.tsx             # Board state, drag-and-drop handling, data loading
│  └─ index.css           # Tailwind v4 theme tokens (colors, type, motion)
├─ supabase/
│  └─ schema.sql          # Full SQL schema + RLS policies
├─ .env.example
└─ package.json
```

## Run it locally

**Prerequisites:** Node.js 18+, a free [Supabase](https://supabase.com) project.

1. **Clone and install**
   ```bash
   git clone <your-repo-url>
   cd kanban-app
   npm install
   ```

2. **Create a Supabase project**, then in the SQL editor run the contents of
   [`supabase/schema.sql`](./supabase/schema.sql). This creates the `tasks`, `team_members`, and
   `comments` tables with RLS enabled and locked-down policies.

3. **Enable anonymous sign-in**: Supabase Dashboard → **Authentication → Sign In / Providers →
   Anonymous Sign-Ins** → toggle on.

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from **Project Settings → API** in the
   Supabase dashboard. Only the public anon key is ever used — never the service role key.

5. **Run the dev server**
   ```bash
   npm run dev
   ```
   Open the printed local URL. A guest session is created automatically on first load.

6. **Build for production**
   ```bash
   npm run build
   ```
   Output is written to `dist/`.

## Deploying to Cloudflare Pages

1. Push this repo to GitHub.
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**, select the
   repo.
3. Build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add environment variables in **Settings → Environment variables** (both Production and
   Preview): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
5. Deploy. Cloudflare Pages will rebuild automatically on every push to your default branch.

## Security notes

- Row Level Security is enabled on every table; every policy checks `auth.uid() = user_id`, so one
  guest's tasks, team members, and comments are never visible to another guest at the database
  level (not just hidden in the UI).
- Only the Supabase **anon** public key is used in the frontend and is safe to expose in a
  client-side bundle; it has no power beyond what RLS policies allow. The service role key is never
  used or committed.
- `.env` is gitignored so local credentials never reach GitHub.

## Tradeoffs & what I'd improve with more time

- **Task ordering within a column** isn't persisted — cards are ordered by `created_at`. I'd add a
  float `position` column and update it on drop (à la Linear) to support manual reordering.
- **Assignee management is intentionally minimal** — a quick inline "add member" flow rather than a
  full team-management surface, since the assessment's chosen advanced feature was comments, not
  team management. I'd build a proper team settings panel next.
- **Only one advanced feature (comments) was implemented** by design for this submission. Labels,
  an activity log, and richer board stats would be the next features I'd add — the schema (separate
  tables, FKs to `tasks`) is already set up in a way that makes those straightforward additions.
- **No realtime subscriptions** — the board updates on drop/create via direct Supabase calls rather
  than `supabase.channel()` realtime listeners, so a second browser tab won't see another tab's
  changes without a refresh. Given more time I'd add a realtime subscription on `tasks` and
  `comments` so multiplayer editing feels live.
- **No automated tests** — given the time box, I prioritized a working, polished vertical slice.
  I'd add component tests (Vitest + Testing Library) for drag-and-drop status transitions and RLS
  smoke tests next.
- **Comment authorship** is currently just labeled "Guest" since there's no display-name concept for
  anonymous users yet — I'd let guests set a nickname stored in `user_metadata` and show it in the
  comment thread.
