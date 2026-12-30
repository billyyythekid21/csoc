# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

csoc is a social app for uni students: profiles, embedding-based match suggestions with like/pass, mutual matches with AI icebreakers, events and RSVPs, search, `.ics` timetable upload for free-time slots, and web push. It is in early development and not open source.

The repo holds two apps:
- **Web frontend** at the repo root (`src/`, `index.html`, Vite config): React 19, TypeScript, Vite, Tailwind v4, axios, react-router.
- **Backend** in `backend/`: FastAPI, SQLAlchemy 2, PostgreSQL with pgvector, sentence-transformers, scikit-learn, Google Gemini.

There is no test suite in either.

## Commands

### Frontend (repo root)
```bash
npm install
npm run dev        # Vite dev server on http://localhost:5173
npm run build      # tsc -b && vite build (this is also the type check)
npm run lint       # oxlint (config: .oxlintrc.json)
```

### Backend (run from `backend/`; imports are `app.*`)
```bash
pip install --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt   # CPU-only torch
../.venv/bin/uvicorn app.main:app --reload            # http://localhost:8000
../.venv/bin/python seed_test_users.py 20             # seed 20 users with embeddings, password TestPass123!
```
- The project venv is the root `.venv` (the seed script's docstring uses it). `backend/venv` also exists and has `ruff`. Neither is pinned in config.
- The backend needs PostgreSQL with the `vector` extension available. `DATABASE_URL` defaults to `postgresql://postgres:postgres@localhost:5432/csoc`.
- The first profile save or event create downloads the `all-MiniLM-L6-v2` model. It is loaded lazily via `lru_cache`.

## Environment

`backend/app/main.py` loads the root `.env` first, then `backend/.env`, so uvicorn works from either directory. Variables are listed in `.env.example`:
- `VITE_API_URL`: optional frontend API base override, baked in at build time. Without it, `npm run dev` uses `http://localhost:8000` and production builds use `/api` (`src/api/base.ts`).
- `DATABASE_URL`, `GOOGLE_API_KEY` (icebreakers), `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` (web push), `GITHUB_TOKEN` (optional, raises the GitHub API rate limit).
- `CORS_ORIGINS`: comma-separated origins added to the hard-coded `localhost:5173` / `127.0.0.1:5173`.

- `SECRET_KEY`: signs login JWTs (`backend/app/auth.py`); keep it in `backend/.env`. Locally, if unset, the backend makes a random key per start and prints a warning, so every restart (including `--reload`) logs everyone out. On Vercel (`VERCEL` set) the API refuses to start without it.

Tokens last one week.

## Backend architecture

- **All routes live in one file, `backend/app/main.py`**, along with the Pydantic request schemas and `send_push_notification`. Other modules: `auth.py` (bcrypt + JWT, `get_current_user` dependency), `db/session.py`, `models/`, `ml/`, `services/`.
- **There are no migrations.** `Base.metadata.create_all` runs when `main.py` is imported. It creates missing tables but never alters existing ones. Adding a column to a model therefore needs a manual `ALTER TABLE` on existing databases. A new model must be imported in `main.py` before `create_all` runs, or its table won't be created.
- **ID types are mixed.** `User.id` is a UUID column, but every foreign reference (`MatchRecord.from_user_id`/`to_user_id`, `RSVP.user_id`, `Event.organizer_id`, `Availability.user_id`, `PushSubscription.user_id`) is a plain `String` with no FK constraint. Compare with `str(current_user.id)`. `DELETE /me` removes related rows by hand.
- **Embeddings** (`ml/embeddings.py`): 384-dim vectors that must match `Vector(384)` in the models.
  - `PATCH /me` re-embeds the profile text (course + interests + bio). When `github_username` is set, it also fetches up to 30 non-fork repos (`services/github.py`), embeds them, and blends the result 75/25 into `User.embedding`.
  - Events are embedded on create, and on update when title, description or tags change.
- **Match pipeline** (`GET /matches`):
  1. pgvector cosine distance returns the top 100 candidates, excluding users already actioned.
  2. `ml/ranking.py` trains a per-request `LogisticRegression` on the user's own like/pass history, using cosine similarity as the single feature. It only trains with at least 5 likes and 5 passes; otherwise it falls back to raw similarity.
  3. The top 20 are returned.
  4. When the deck is exhausted, the user's "pass" records are deleted so candidates come back; likes are kept.
- **Mutual matches**: two "like" `MatchRecord`s in opposite directions. `POST /matches/action` sends a push only when the pair first becomes mutual. Icebreakers (`GET /matches/mutual/{id}/icebreaker`) call Gemini `gemini-flash-latest`; the README notes this may switch to Claude.
- **PATCH handlers** (`/me`, `/events/{id}`) apply only the keys the client sent (`model_dump(exclude_unset=True)`): a missing key is left alone, and `""` clears the field. Event title, location and time can't be cleared.
- **IDs from URLs or request bodies** go through `parse_id()` before being compared with a UUID column, so a malformed ID gives 404 instead of a Postgres error (500). Emails go through `normalize_email()` (strip + lowercase); lookups use `func.lower(User.email)` so older mixed-case rows still match.
- **Login is rate-limited** using failed attempts stored in the `login_attempts` table (`models/login_attempt.py`), not in memory, because Vercel runs several instances. Limits over 15 minutes: 5 failures per email+IP and 30 per IP, then `POST /login` returns 429. A successful login clears that email+IP's failures. `client_ip()` trusts `X-Forwarded-For` only when `VERCEL` is set.
- **Events are soft-deleted** (`is_deleted`). `GET /events` returns upcoming events only, ranked by embedding similarity to the user when they have an embedding.
- **Timetable** (`services/timetable.py`): parses an uploaded `.ics`, marks occupied (weekday, hour) blocks, and stores the complement as `Availability` rows. Existing rows are replaced on each upload.
- **Legacy, unused files**: `backend/database.py`, `models.py`, `news.py` and `scheduler.py` are a separate WhatsApp news bot (SQLite, Twilio, APScheduler). The app does not import them, their dependencies are not in `requirements.txt`, and `.dockerignore` excludes them.

## Frontend architecture

- **No shared API client or auth context.** `main.tsx` sets `axios.defaults.baseURL`. Each page in `src/pages/` reads `localStorage.getItem('token')`, passes `Authorization: Bearer …` on every axios call, and handles redirects itself: no token → `/login`, and a 401 removes the token and redirects. New pages should follow this pattern.
- **No route guards.** Routes are flat in `App.tsx`. Authenticated pages wrap their content in `components/AppShell.tsx` (nav + logout). Login and Signup use `components/AuthLayout.tsx`.
- **`/` serves two pages.** `Home.tsx` renders the public `Landing.tsx` when there is no token (the early return sits after all hooks), and the dashboard otherwise. A logged-out visit to `/` does not redirect to `/login`.
- **Styling**: Tailwind v4 through `@tailwindcss/postcss`. Everything lives in `src/index.css`: design tokens as CSS variables, and component classes (`.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ink`, `.btn-text`, `.input`, `.label`, `.hint`, `.card`, `.chip`, `.muted`, `.cursor`). Pages reference tokens as `text-[var(--muted)]` and so on.
- **Look: "navy HUD"**, a techy game-dashboard style. Dark mode is deep navy with signal yellow; light mode is pale blue-white with navy text. Each token uses `light-dark(light, dark)`, so one line covers both themes.
  - **Two accent tokens, on purpose.** `--accent` is for text, links and outlines (yellow in dark mode, deep gold `#7a5200` in light mode, because yellow text on white is unreadable). `--accent-fill` is for solid shapes (buttons, selected text, the match cell) and always carries navy `--on-accent` text. Don't put `--accent-fill` behind white text or use it as a text colour in light mode.
  - Two corner sizes: `--radius-panel` (16px, `.card`) and `--radius-control` (10px, buttons and inputs). `--glow` (hover glow) and `--scanline` (faint CRT lines on `body`) are transparent in light mode.
  - Fonts are Chakra Petch (headings and buttons, via `.font-display` / `--font-display`) and IBM Plex Sans (body), loaded from Google Fonts in `index.html`.
- **Landing extras**: `components/DigitalRain.tsx` is a canvas of falling timetable characters behind the landing hero. It's hidden below `md`, draws nothing under `prefers-reduced-motion`, and takes its colour from `--rain` via the canvas's computed CSS `color`. The hero timetable (`WeekPreview` in `Landing.tsx`) is static example data.
- **Leftover files**: `tailwind.config.js` is not loaded, because Tailwind v4 needs an `@config` directive, so its `brand` colors don't exist. `src/App.css` is unused Vite boilerplate.
- **Support page** (`/support`, `pages/Support.tsx`) is public and shows crisis lines. Contacts live in `src/data/supportResources.ts`, keyed by university (matched on email domain) and country (emergency number and national lines). The numbers are safety-critical: check each against its source page before changing it, and bump `LAST_CHECKED`.
- **Web push**: `public/sw.js` handles `push` events. `src/api/push.ts` fetches the VAPID key and posts the subscription to `/push/subscribe`.
- **Keep the Vite config's restrictions.** `vite.config.ts` limits `optimizeDeps.entries` to `index.html` and ignores the venvs in the watcher. Without that, Vite crawls the Python virtualenvs (PyTorch ships `.html` files) and hangs.

## Deployment

- `backend/Dockerfile` serves on port 8000.
- Both Dockerfiles install CPU-only torch and copy only `backend/app/`.
- **Vercel is one project using Vercel Services** (`vercel.json` at the repo root, project framework set to "Services"):
  - `api` service: container built from `backend/Dockerfile.vercel`, serving on `${PORT:-80}`. It runs `app.vercel_entry:app`, which mounts `app.main:app` under `/api`, because Vercel forwards `/api/*` without stripping the prefix. Local dev still uses `app.main:app` with routes at the root.
  - `web` service: the static Vite build (`dist`), with a service-level rewrite to `/index.html` for `BrowserRouter` deep links.
  - Top-level rewrites send `/api/*` to `api` and everything else to `web`; order matters.
  - Production builds call `/api` by default, so `VITE_API_URL` isn't needed on Vercel. Frontend and API share an origin, so `CORS_ORIGINS` isn't needed either.
- The database (e.g. Neon) needs `CREATE EXTENSION vector` run once by hand; the app does not create it.
