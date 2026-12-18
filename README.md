# haniahammoud.com

Trilingual (English, Arabic with full right-to-left layout, French) professional website of **Dr. Hania M. Hammoud, LL.D.**

Built with Next.js 16 (App Router, TypeScript), hosted on Vercel. Content is in `content/` and moves to Sanity CMS in the next phase.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in what you have; everything is optional for local work
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
```

## Structure

| Path | What it is |
|---|---|
| `app/[lang]/` | Pages: home, `[slug]` (about, family, legal, mediation, academia, research, speaking, initiatives, insights, contact, cv, board, ecosystem, diagnostic, services, privacy, accessibility), `services/[svc]`, `insights/[id]` |
| `app/api/contact` | Inquiry form: validation, honeypot, optional Turnstile, routing by pathway, email via Resend, acknowledgement to sender |
| `app/api/newsletter` | Newsletter sign-up via Buttondown (double opt-in) |
| `app/api/assistant` | Knowledge assistant: retrieval over the site's own published content; with `ANTHROPIC_API_KEY`, Claude writes a short cited answer from those passages only; without it, quoted passages are returned |
| `content/en.json`, `ar.json`, `fr.json` | All page text per language (missing keys fall back to English) |
| `content/cv.json`, `data.json` | CV records and research library, from Dr. Hammoud's own CV |
| `content/published.json` | Article ids approved for publication. Drafts appear only when `SHOW_DRAFTS=1` |
| `public/brand/`, `public/favicon*` | Approved Interwoven HH logo files (EN and AR; French pages use EN) |
| `public/cv/` | Downloadable CV PDFs (EN, AR, FR) |
| `proxy.ts` | Sends `/` to `/en`, `/ar` or `/fr` (saved choice, then browser language) |
| `next.config.ts` | Security headers (CSP, HSTS, frame, referrer, permissions) |

## Rules for content

- Do not add credentials, clients, publications, awards or appointments that are not in Dr. Hammoud's CV or confirmed by her.
- Never describe her as a financial planner, investment manager or investment adviser.
- Hammoud Law Firm, Usuluna and Tasweya are separate identities; Ardi Ardak and NCLW are roles held, not initiatives.
- Her Arabic name is written exactly هانية حمود.
- No phone number on the site. No confidential client information anywhere, including in the assistant.
- Articles go live only after her approval: add the id to `content/published.json`.

## Deploy

Import this repository in Vercel, set the environment variables from `.env.example`, deploy, then connect haniahammoud.com (registered at GoDaddy) by setting the A record for `@` and the CNAME for `www` to the values Vercel shows. Full steps: the strategy document, section "Deployment".

## Editing content (Sanity)

The editing studio lives at `/studio` on the site itself.

1. Create a free project at sanity.io (dataset `production`) and add `https://haniahammoud.com` and the Vercel preview address under API > CORS origins (with credentials).
2. In Vercel, set `NEXT_PUBLIC_SANITY_PROJECT_ID` (and `NEXT_PUBLIC_SANITY_DATASET` if not `production`), then redeploy.
3. Invite editors in Sanity (roles: Administrator, Editor).

Schemas in `sanity/schemas/`: every text field has English (required), Arabic and French. Articles carry a status; only **Approved** articles are published.

Status: the studio and schemas (articles, research library) are in place. Pages still read from `content/*.json`; moving each content type to Sanity (`lib/sanity.ts` already reads approved articles) is the next step, with a one-time import of the current texts.
