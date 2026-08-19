# Contributing to PaperShelf

Thanks for your interest in PaperShelf. This is a personal, open-source project in early development, maintained by a single person. Contributions are welcome, but please read this guide first so we both know what to expect.

---

## Welcome & Project State

PaperShelf is in **early development**. The core ASCII engine, auth, CRUD, and the first feature spec are functional, but the project is still finding its shape. Most active development is done by the maintainer, but fixes, docs, and well-scoped contributions are genuinely appreciated.

A few things to keep in mind:

- There is no formal roadmap. The project evolves based on the maintainer's interest and available time.
- There is no local development environment. The project runs entirely in the cloud (Cloudflare Pages + Supabase). There is no self-hosting option at this time.
- The project uses a spec-driven workflow internally (`.specify/`), but contributors are not required to follow it. More on that below.

---

## How This Project Works

PaperShelf uses a lightweight **spec-driven development workflow** defined in `.specify/`. Each feature starts as a spec, gets a technical plan, and is executed through discrete tasks. The rules for this workflow live in `.specify/CONSTITUTION.md`.

**You do not need to learn or follow this workflow to contribute.** It is the maintainer's internal process for planning features. What matters for contributors is:

- Your change should be small, focused, and reviewable.
- If your change affects documented behavior, update the relevant docs (`README.md`, `supabase/README.md`, `.specify/CONSTITUTION.md`, etc.) in the same PR.
- If your change touches the database schema, include a migration file in `supabase/migrations/`.

---

## What Kinds of Contributions I Accept

All types of contributions are welcome:

- **Bug fixes** — something is broken and you know how to fix it.
- **Documentation** — typos, clarifications, missing explanations.
- **Features** — new functionality, within the project's scope (see `PROJECT.md`).
- **Refactors** — code improvements that don't change behavior.
- **Specs** — if you want to propose a feature in the `.specify/` format, go ahead, but it's not required.

What I ask:

- Keep changes small. One concern per PR.
- Do not add new dependencies without a written justification in the PR description (what problem it solves, which alternatives were considered).
- Do not introduce state libraries, ORMs, or alternative UI frameworks.
- Do not modify the DB schema without a versioned migration.
- Do not change RLS policies without discussing the security impact first.

---

## Reporting Bugs / Security

**For bugs:** open a GitHub issue with a clear description of what happened, what you expected, and steps to reproduce. If it's a typo or a minor doc fix, you can skip the issue and go straight to a PR.

**For security vulnerabilities:** do NOT open a public issue. Use [GitHub Security Advisories](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability) to report privately. This includes:

- XSS via ASCII art rendering
- RLS misconfigurations
- Auth bypass
- Any issue that could expose user data

I will acknowledge reports as soon as I can and work on a fix before any public disclosure.

---

## Sending a PR

### Before you start

- For **trivial changes** (typos, doc fixes, obvious bugs): go ahead, no issue needed.
- For **non-trivial features or bugs**: please open an issue first so we can discuss scope and approach before you invest time in code that might not fit.

### Development setup

For local development instructions (installing dependencies, running the dev server, environment variables), see the [README.md](./README.md).

**Note:** There is currently no way to run PaperShelf fully locally. The backend (Supabase) and deployment (Cloudflare Pages) are cloud-only. You can run the frontend dev server (`pnpm dev`), but full functionality requires the cloud services configured in `.env`.

### Before opening the PR

Run these commands and make sure they pass:

```bash
pnpm check
pnpm lint
```

If your change touches security or validation logic, also run:

```bash
pnpm test:unit
```

### PR conventions

- **Title:** use Conventional Commits format: `feat(scope):`, `fix(scope):`, `docs(scope):`, `refactor(scope):`, `chore(scope):`.
- **Language:** English for all code, comments, commit messages, and PR descriptions.
- **Description:** explain what the PR does, why, and how to test it. If it closes an issue, reference it.
- **Size:** keep it small. If your PR is doing many unrelated things, split it.

### CI

Every PR must pass the CI pipeline (`build-check.yml`), which runs:

1. `pnpm install`
2. `pnpm check` (TypeScript + svelte-check)
3. `pnpm build`
4. `pnpm lint` (Prettier + ESLint)

If CI fails, I will not review the PR until it passes. Please fix CI issues before requesting review.

---

## Expectations & Reviews

- **Review timing:** I review PRs when I can, usually within a few days. If a week passes with no response, feel free to ping me in the PR.
- **CI is the first filter.** I will not review code that doesn't pass CI.
- **I reserve the right to close PRs** that don't align with the project's vision (see `PROJECT.md`), that are too large, or that have been abandoned. This isn't personal — it's about keeping a small project maintainable.
- **Feedback style:** I'll be direct but respectful. I expect the same in return.

### Ground rules

- Be respectful. Assume good faith.
- No harassment, personal attacks, or dismissive behavior.
- This is a personal project maintained in spare time. Patience is appreciated.

---

## License

By contributing to PaperShelf, you agree that your contributions will be licensed under the same license as the project. See [LICENSE](./LICENSE) for details.
