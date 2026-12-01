# Shilakshya Griha Nirman

Website and admin panel for Shilakshya Griha Nirman, a construction company in Kathmandu, Nepal.

- **`client/`** – Next.js 16 (App Router), React 19, Tailwind CSS v4. Public website and the admin panel at `/admin`.
- **`server/`** – Node.js (ESM), Express 5, Prisma 6, PostgreSQL. REST API under `/api`.

## Features

**Public website**
- Home, About us, Services (+ detail), Projects, Gallery, Blog (+ post), Media coverage, Contact, EMI and cost calculators, Privacy policy.
- Content comes from the API. If a section has too little data, built-in defaults are shown so the page never looks empty.
- Page headings and copy, titles and descriptions are editable from the admin.
- Visit and click tracking, `sitemap.xml`, per-page SEO metadata.

**Admin panel (`/admin`)**
- Dashboard and Analytics (visitors, page views, time on page, scroll depth, phone/email clicks, form starts/submits).
- Leads (contact inquiries).
- Content: projects, gallery, services, blog posts, media coverage, team, testimonials, why choose us, process steps, statistics, categories and tags.
- Website: Page text, Site & SEO (with search preview), Media library, SEO approvals (agent token + approval queue), Backlinks tracker.
- Account: users, settings, light / auto / dark theme.

## Requirements

- Node.js 20+
- PostgreSQL 14+

## Getting started

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # then fill in the values
npx prisma migrate deploy
npx prisma generate
node prisma/seed-admin.js   # creates the admin user from ADMIN_* in .env
npm run dev                 # http://localhost:5000
```

Environment variables (`server/.env`):

| Variable | Purpose |
| --- | --- |
| `PORT`, `NODE_ENV` | Server port and mode |
| `CLIENT_URL` | Frontend URL allowed by CORS |
| `TRUST_PROXY` | Set to `1` behind a reverse proxy |
| `DATABASE_URL` | PostgreSQL connection string |
| `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET` | JWT secrets |
| `ACCESS_TOKEN_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_IN` | Token lifetimes |
| `BREVO_SMTP_*`, `EMAIL_FROM_*`, `CONTACT_NOTIFICATION_EMAIL` | Email sending and contact notifications |
| `ADMIN_FULL_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin account (password 12+ characters) |

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env.local
npm run dev                 # http://localhost:3000
```

Environment variables (`client/.env.local`):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API base, e.g. `http://localhost:5000/api` |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (sitemap, metadata) |

Then open `http://localhost:3000/admin` and sign in with the seeded admin account.

## Scripts

| Where | Command | What it does |
| --- | --- | --- |
| `client` | `npm run dev` / `build` / `start` / `lint` | Next.js dev, production build, serve, lint |
| `server` | `npm run dev` | Start with nodemon |
| `server` | `npm start` | Start for production |

## API overview

Responses use the envelope `{ success, message, data }`. Admin routes need a JWT with the `ADMIN` role.

| Route | Notes |
| --- | --- |
| `/api/auth` | Register, login, refresh (httpOnly cookie), password reset |
| `/api/contact` | Public contact form, admin inbox |
| `/api/analytics` | `POST /collect` (public), `GET /admin/summary` |
| `/api/media-library/admin` | Upload, list, edit alt text, delete |
| `/api/site` | Public site, SEO and page text; admin `PUT /admin/:section` |
| `/api/seo` | Agent submit/queue (bearer token), admin approvals and backlinks |
| Content modules | Services, blogs, gallery, projects, team, testimonials, statistics, why-choose-us, process steps, media coverage |

Uploaded files are served from `/uploads`.

## Notes

- Rate limiting is currently **switched off** in `server/src/middlewares/rate-limit.middleware.js`. Turn it back on before deploying (see the comment at the top of that file).
- After changing `schema.prisma`, run `npx prisma migrate dev` and `npx prisma generate`. Stop the server first on Windows, or generate fails with `EPERM`.
- Never commit `.env` files. Only the `.env.example` files are tracked.
