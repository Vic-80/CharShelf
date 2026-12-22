# 📚 CharShelf

**CharShelf** is a minimalist personal library for movies, series, anime, games, and books with full-color ASCII art covers.

All covers are generated locally in the browser via the HTML5 Canvas API and stored as colored text. Data and sessions are persisted locally using SQLite and Drizzle ORM.

## 🚀 Quick Start

### Prerequisites

- Node.js >= 22
- pnpm

### 1. Clone and install

```bash
git clone git@github.com:Vic-80/CharShelf.git
cd CharShelf
pnpm install
```

### 2. Prepare database and seed demo data

```bash
pnpm db:migrate
pnpm db:seed
```

### 3. Run development server

```bash
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173). You can sign in with the pre-seeded account:

- **Username:** `demo`
- **Email:** `demo@charshelf.local`
- **Password:** `demo1234`

Or browse the public demo shelf directly at `/@demo`.

## 🛠️ Tech Stack

- **Frontend:** SvelteKit 2 + Svelte 5 (Runes) + TypeScript
- **Database & ORM:** SQLite (`@libsql/client`) + Drizzle ORM
- **Runtime:** Node.js (`@sveltejs/adapter-node`)
- **Testing:** Vitest

## 🗄️ Database Commands

| Command            | Description                                    |
| ------------------ | ---------------------------------------------- |
| `pnpm db:generate` | Generate SQL migrations from `schema.ts`       |
| `pnpm db:migrate`  | Apply pending migrations to `charshelf.db`     |
| `pnpm db:seed`     | Reset and load sample `@demo` user and library |
| `pnpm db:studio`   | Open Drizzle Studio visual database inspector  |

## 🔐 Architecture & Security

- **Client-Side Processing:** Images are decoded and converted to colored ASCII art strictly inside the browser via the Canvas API. Binary image files are never stored or uploaded.
- **XSS Defense-in-Depth:** HTML ASCII strings are validated on submission and sanitized through an allowlist parser before rendering (`{@html safeHtml}`).
- **Custom Session Auth:** Session tokens are securely hashed with SHA-256 before database insertion. Passwords are salted and hashed using Node's native `scrypt` and compared in constant time (`timingSafeEqual`).
- **Cascade Isolation:** All session and library records cascade cleanly upon account deletion.
