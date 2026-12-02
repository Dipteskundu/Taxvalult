# TaxVault Web (`taxvault-web`)

Frontend for **TaxVault**, a multi-tenant tax audit evidence vault. Next.js app
covering the public website (FR-WEB-*), authentication, and the signed-in app
shell. Vault features (documents, cases, search, RAG Q&A, gap analysis,
notices) are present as clearly-labelled Phase 2/3 placeholders.

## Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS 4 (CSS-first `@theme` design tokens) |
| Fonts | Geist Sans + Geist Mono (self-hosted via `geist` package) |
| Icons | lucide-react |
| Validation | Zod-ready forms (client-side rules mirror the API schemas) |

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (optional for dev — defaults work)
cp .env.example .env.local

# 3. Run the backend first (in ../server): npm run dev  ->  http://localhost:4000

# 4. Develop
npm run dev            # http://localhost:3000 (proxies /api/* to :4000)
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | TypeScript check (no emit) |
| `npm run lint` | ESLint (flat config, next/core-web-vitals) |
| `npm run format` | Prettier |

## Environment

See `.env.example`:

- `NEXT_PUBLIC_SITE_URL` — canonical site address for metadata/sitemap
- `API_PROXY_TARGET` — backend address for the `/api/*` rewrite (default `http://localhost:4000`)

## Architecture

```
src/
├── app/
│   ├── (public)/      # Home, About, Contact, Privacy, Terms (+ navbar/footer layout)
│   ├── (auth)/        # Login, Register, Forgot/Reset password, Verify email, Accept invite
│   ├── app/           # Signed-in shell: dashboard, placeholders, admin, audit log, profile
│   ├── layout.tsx     # Root: Geist fonts, AuthProvider, global metadata
│   ├── not-found.tsx  # 404 (FR-WEB-16)
│   ├── sitemap.ts     # Public routes only
│   └── robots.ts      # Disallows /app and /api
├── components/
│   ├── layout/        # Logo, sticky hamburger navbar (FR-WEB-02), footer (FR-WEB-04)
│   ├── home/          # Hero, problem, features, how-it-works, ai-citations, security, faq, cta
│   ├── contact/       # Contact form with honeypot (FR-WEB-08)
│   ├── app/           # AppNav (role-based, FR-WEB-03), page headers, placeholder pages
│   └── ui/            # Design-system primitives (Button, Input, Card, Badge, Alert…)
├── hooks/use-auth.tsx # AuthProvider: session bootstrap via refresh cookie, login/register/logout
├── lib/api-client.ts  # Typed fetch: in-memory access token, silent refresh + retry on 401
├── config/site.ts     # Nav links, footer columns, metadata
├── styles/globals.css # SRS 4.15 tokens: accent #2D4BDB, ink #0A0A0A, border #E4E4E7, …
└── types/             # Shared API types
```

### Key behaviours

- **Session (DEP-05):** access token lives *in memory only*; the httpOnly
  `taxvault_refresh` cookie (scoped to `/api/v1/auth`) restores the session on
  load and rotates on 401. Nothing is written to localStorage.
- **Route guard:** `/app/*` renders a loading state while the session is
  restored, then redirects anonymous visitors to `/login?next=…`.
- **Role-aware nav:** People and Audit log appear only for `org_admin` /
  `system_admin`; pages also render their own "admins only" state.
- **FR-WEB-09 login:** generic "Incorrect email or password." regardless of
  whether the account exists; show/hide password; remember me.
- **FR-WEB-10 register:** org name, live password strength meter with rule
  checklist, required Terms/Privacy checkbox.
- **FR-WEB-08 contact:** honeypot field (bots get a fake success), client-side
  30 s spacing, server-side 5/h rate limit.
- **FR-WEB-17 metadata:** unique title/description/canonical per public page;
  auth pages use server-component wrappers around client forms.
- **Cold start (NFR-F-02):** first slow request flips a "waking up" state via
  `onWakeStateChange` for future UI use.

## Design system (SRS 4.15)

Tokens live in `src/styles/globals.css` under `@theme` — exact SRS hex values,
8px spacing grid, 1px borders, 150ms transitions, focus-visible rings,
`prefers-reduced-motion` support, WCAG AA contrast. Reuse `src/components/ui/primitives`
rather than hand-rolling buttons/inputs.

## Standing disclaimers

Shown in the footer, auth footer and AI screens: *TaxVault is not legal or tax
advice; the demo uses synthetic data.* Keep these on any new screen that
renders AI output.
