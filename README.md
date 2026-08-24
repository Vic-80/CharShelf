# 📚 PaperShelf

**PaperShelf** is a minimalist personal library for movies, series, anime, games, and books with full-color ASCII art covers.

> **Live:** [https://papershelf-bd5.pages.dev/](https://papershelf-bd5.pages.dev/)

## 🚀 Quick Start (run locally)

Get PaperShelf running on your machine in a few minutes using a local
Supabase instance. No Supabase cloud account or production credentials
required.

### Prerequisites

- Git
- Node.js >= 22
- pnpm
- Docker (with the Docker daemon running)

### 1. Clone and install

```bash
git clone git@github.com:Vic-80/PaperShelf.git
cd PaperShelf
pnpm install
```

If pnpm blocks build scripts, approve `esbuild` and `workerd`:

```bash
pnpm approve-builds
# Select esbuild and workerd (Space to toggle, Enter to confirm)
pnpm install
```

### 2. Start local Supabase

```bash
npx supabase start
```

The first run downloads the Docker images and can take a few minutes.

### 3. Apply migrations and local grants

```bash
npx supabase db reset
```

This applies the migrations in `supabase/migrations/` and the local-only
`supabase/seed.sql` (table privileges for local development).

### 4. Configure `.env`

Copy the example and fill it with the local values from
`npx supabase status`:

```bash
cp .env.example .env
npx supabase status
```

Set in `.env`:

```
PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
```

### 5. Run the app

```bash
pnpm dev
```

Open http://localhost:5173, sign up, choose a username, and add works.
Local Supabase runs in Docker and is completely isolated from production.

### Useful commands

| Command                  | What it does                          |
| ------------------------ | ------------------------------------- |
| `npx supabase start`     | Start the local Supabase stack        |
| `npx supabase db reset`  | Apply migrations + local seed         |
| `npx supabase status`    | Show local URLs and keys              |
| `npx supabase stop`      | Stop the local Supabase stack         |
| `pnpm dev`               | Start the SvelteKit dev server        |

> Prefer your own Supabase Cloud project instead of Docker? Create a free
> project at <https://supabase.com>, run the migrations in
> `supabase/migrations/` via the SQL Editor, then put its URL and keys in
> `.env`.

## 🚀 Tech Stack

- **Frontend:** SvelteKit + TypeScript
- **Backend:** Supabase (Auth + PostgreSQL)
- **Deployment:** Cloudflare Pages

## 🛠️ Development

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm dev

# Build for production
pnpm build
```

### ⚠️ Important: Build Scripts Approval

When running `pnpm dev` for the first time, you might encounter this error:

```
[ERR_PNPM_IGNORED_BUILDS] Ignored build scripts: esbuild@0.28.1, workerd@1.20260801.1
```

This happens because `pnpm` blocks potentially unsafe install scripts by default. However, **both `esbuild` and `workerd` are essential** for this project:

- **`esbuild`** – The ultra-fast bundler used by Vite to transform and optimize your Svelte/TypeScript code. Without it, the development server and production builds won't work.
- **`workerd`** – Cloudflare's JavaScript/Wasm runtime, used by `@sveltejs/adapter-cloudflare` to emulate the Cloudflare Pages environment locally. Without it, you can't properly test Cloudflare-specific APIs or run the dev server with the Cloudflare adapter.

To resolve the error, simply approve the build scripts:

```bash
pnpm approve-builds
# Select both esbuild and workerd (press Space to toggle, Enter to confirm)
pnpm install
pnpm dev
```

After this, the development server will start normally.

## ⚙️ Configuration

### Environment Variables

1. Copy the example file and fill in your Supabase credentials:

```
cp .env.example .env
```

2. Then edit `.env` with the following values:

```
# Your Supabase project URL (Settings → API Keys)
PUBLIC_SUPABASE_URL=https://your-project.supabase.co

# Public anon key (Settings → API Keys)
PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Server-only service_role key (Settings → API Keys → service_role)
# Required only for account deletion
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

## 🗄️ Database Schema

The SQL schema lives in [`supabase/migrations/`](./supabase/).

### Tables

| Table      | Description                                         |
| ---------- | --------------------------------------------------- |
| `profiles` | Public user profiles (linked to Supabase Auth)      |
| `works`    | Library works (movies, series, anime, games, books) |

### Content types

| Type       | DB value |
| ---------- | -------- |
| Movie      | `movie`  |
| Series     | `series` |
| Anime      | `anime`  |
| Game       | `game`   |
| Book/Manga | `book`   |

For more details, see [supabase/README.md](./supabase/README.md).

## 🔐 Security

PaperShelf uses Supabase **Row Level Security (RLS)**:

- Libraries are **public** (anyone can view them at `/@username`)
- Only the **owner** can add, edit, or delete their works
- RLS policies apply automatically on every query
- More details in [supabase/README.md](./supabase/README.md)

## 🚀 Deploy

PaperShelf deploys automatically to [Cloudflare Pages](https://pages.cloudflare.com/).

- **Every push to `main`** → production deploy
- **Every push to another branch** → temporary preview deployment
- **Production URL:** [https://papershelf-bd5.pages.dev/](https://papershelf-bd5.pages.dev/)

### Build Configuration

| Setting          | Value                    |
| ---------------- | ------------------------ |
| Framework        | SvelteKit                |
| Build command    | `pnpm run build`         |
| Output directory | `.svelte-kit/cloudflare` |
| Node version     | 22                       |

### Environment Variables in Cloudflare

The following variables must be configured in Cloudflare Pages → Settings → Environment variables:

- `PUBLIC_SUPABASE_URL` — Supabase project URL
- `PUBLIC_SUPABASE_ANON_KEY` — Supabase public key
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service_role key (server-only)

> ⚠️ These variables must match the ones in your local `.env` file.
>
> 🔒 `SUPABASE_SERVICE_ROLE_KEY` is only used for account deletion (`admin.deleteUser`).
> It must remain server-side and never be exposed to the client.

## 🔐 Authentication

PaperShelf uses Supabase Auth with email and password.

### Signup flow:

1. The user fills out the form at `/auth/signup`
2. Supabase creates the user and sends a confirmation email
3. The user confirms their email by clicking the link
4. Supabase redirects to `/auth/callback` → `/auth/login`
5. The user signs in

### App routes:

| Route              | Description      | Access             |
| ------------------ | ---------------- | ------------------ |
| `/`                | Landing page     | Public             |
| `/auth/signup`     | Create account   | Public             |
| `/auth/login`      | Sign in          | Public             |
| `/auth/username`   | Choose username  | Authenticated only |
| `/settings`        | Account settings | Authenticated only |
| `/add`             | Add a work       | Authenticated only |
| `/works/[id]`      | Work detail      | Public             |
| `/works/[id]/edit` | Edit a work      | Owner only         |

## 🔄 Full CRUD Cycle

PaperShelf implements complete operations on works:

| Operation  | Route              | Access             | Description                    |
| ---------- | ------------------ | ------------------ | ------------------------------ |
| **Create** | `/add`             | Authenticated only | Form to add a new work         |
| **Read**   | `/works/[id]`      | Public             | Detail page (public read)      |
| **Update** | `/works/[id]/edit` | Owner only         | Prefilled form for editing     |
| **Delete** | `/works/[id]/edit` | Owner only         | Button with confirmation modal |

### Security

- **RLS (Row Level Security):** Database-level policies ensure only the owner can modify/delete their works
- **Ownership checks:** Server-side guards prevent unauthorized access
- **Delete confirmation:** Inline modal prevents accidental deletions
- **404 vs 403:** Non-owners receive a 404 (it does not reveal the work's existence)

## 🎨 ASCII Art Engine

PaperShelf converts cover images into full-color ASCII art, **100% in the browser**.

### Principles:

- **Privacy:** Images are never uploaded to the server; only the ASCII text is stored
- **Local processing:** The Canvas API reads pixels on the client
- **Lightweight:** ASCII is stored as text (HTML with colors)

### Pipeline:

1. **Upload** (`ImageUploader`): HTML5 input with type/size validation
2. **Canvas**: draw the image and read RGB pixels
3. **Mapping**: luminance → ASCII character
4. **Color**: preserve RGB in `<span style="color:rgb()">`
5. **Controls**: columns, contrast, charset, invert
6. **Preview**: real-time preview
7. **Serialization**: save the HTML in `works.ascii_art`

### Supported formats:

JPG, PNG, WEBP, GIF · Maximum 5MB
