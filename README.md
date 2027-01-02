# Muhammad Siddiq Shah · engineering portfolio

Next.js App Router, React, strict TypeScript, Tailwind and CSS. The public site builds from the existing profile without credentials. The home, project and notes routes use static generation with five-minute revalidation. Private routes are dynamic.

## Local development

Use Node 24.4+ and npm. No environment variables are required for the public portfolio. From the repository root, run `npm ci` once on a fresh checkout. Skip installation in the existing workspace.

For development with hot reload, run `npm run dev`. For a local production preview, stop the development server and run

```sh
npm run build
npm start -- --hostname 127.0.0.1 --port 3000
```

Open http://localhost:3000. Stop the server with Ctrl+C. If you set `SITE_URL`, use that same origin in the browser. Keep `.env.local` private. Transfer individual keys from `.env.example` as needed. Never replace a Vercel-generated environment file wholesale.

The seed is in src/data/profile.ts and src/data/content.ts. The seed has the existing portrait, resume, screenshots, project links, work history and training. No articles are seeded. Once a content revision is saved in PostgreSQL it takes precedence over the seed. Edit public copy using /admin.

## Explore the portfolio

Use Ctrl/Cmd + K or the mobile menu to search pages, projects, resume, contact, theme and the configured assistant. Arrow keys move focus, Enter opens an item and Escape closes the dialog.

- `/lab` includes six browser simulations with adjustable inputs. All measurements are illustrative. `/lab#demo-6` inspects a local word-vector retrieval pipeline without sending text to a model.
- `/recruiter` presents the public profile, projects, training and download links in a compact format.
- `/terminal` supports help, history with ↑/↓, Tab completion for a unique prefix and clear. It only displays public data.
- On the homepage, expand technology connections or inspect public GitHub activity. Project pages separate documented implementation from proposals and show conceptual relationships.
- Ask Siddiq AI remembers the previous verified topic for follow-ups. Choose EN or Urdu. Some technical excerpts remain in English. Optional browser dictation asks for consent before recording and leaves the text editable.

## Database and admin

Use a separate empty PostgreSQL database per environment. Set DATABASE_URL to a TLS-enabled pooled URL and MIGRATION_URL to a direct connection with DDL rights in a trusted migration job. Run `npm run migrate` with those variables exported, or `node --env-file=.env.local scripts/migrate.mjs` locally. The script uses a transaction, advisory lock and ordered SQL ledger. Never expose the migration credential to the web service. Grant runtime schema usage and only the needed rights described in docs/architecture.md.

Run `node scripts/admin-secret.mjs` on a trusted local machine. It creates a private, ignored setup file and refuses to overwrite it. Save the random password in a password manager. Enroll the Base32 secret manually in an authenticator (SHA1, 6 digits, 30 seconds). Set ADMIN_PASSWORD_HASH and ADMIN_TOTP_SECRET in the secret store, then remove the local setup file. Use HTTPS in production. The admin session expires after four hours. To revoke access rotate both credentials and have the database administrator revoke existing session rows. Admin is offline without configuration.

## Optional features

- Set SITE_URL to the exact public origin without trailing slash. Defaults to the supplied Vercel domain for metadata. Local example uses localhost. The request origin must match SITE_URL when set.
- Direct contact requires NEXT_PUBLIC_CONTACT=true, NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET and the database. Configure Turnstile for the hostname. For email notifications set RESEND_API_KEY, MAIL_FROM (verified sender) and MAIL_TO. Saved messages remain in the inbox even when mail fails. The default contact button composes an email locally.
- Enable aggregate counts with NEXT_PUBLIC_ANALYTICS=true and PostgreSQL. Do Not Track suppresses the client beacon. No cookies for analytics. Self-hosters may enable TRUST_PROXY only behind a trusted proxy that overwrites X-Real-IP. Otherwise the self-hosted rate limit bucket is shared.
- Ask Siddiq AI is disabled by default. With PostgreSQL configured (`DATABASE_URL` and migrations), set `AI_ENABLED=true`, `AI_PROVIDER=gemini` and `GEMINI_API_KEY` in .env.local or server environment variables. A blank `GEMINI_MODEL` selects `gemini-3.1-flash-lite`. Use a free-tier Google project with billing disabled. Restart development or rebuild for production after enabling.
- For optional OpenAI access, set `AI_PROVIDER=openai` and `OPENAI_API_KEY`. `OPENAI_MODEL` defaults to `gpt-4.1-mini`. Existing setups without `AI_PROVIDER` retain OpenAI. Only the selected provider receives the question and short approved passages. There is no automatic provider switch. Keep keys server-side and out of Git. See docs/architecture.md for boundaries.
- Upload public images or PDFs up to 4,000,000 bytes. Images are decoded and re-encoded as WebP. PDFs are screened and served as downloads. Upload only trusted, reviewed PDFs. Uploads are immediately addressable by random URL even before a revision is saved.

## Vercel and containers

Keep the current Vercel project, Next.js framework, repository root and default output. Use Node 24, npm ci and npm run build. Set environment values separately for preview and production. Apply migrations before activating database-backed builds. Rebuild for public flags, URL or assistant changes. Confirm /api/health, /, /projects/flynget, /admin and the resume in preview. Promote through the existing deployment workflow. Roll back application changes using the previous compatible deployment. No automatic database downgrade.

Docker Compose is for isolated local evaluation. Create .env with a random URL-safe POSTGRES_PASSWORD, SITE_URL=http://localhost:3000 and any optional keys. Leave MIGRATION_URL empty. Run `docker compose up --build`. Its local PostgreSQL volume persists. Do not use this single-role development setup in production. Public pages built without database access use the seed until revalidation or the first admin save.

## Verification

Run npm run lint, npm run typecheck, npm test and npm run build sequentially. Then run node scripts/integration.mjs with local loopback access. The test owns a disposable database and picks free ports. Run it separately from other Next.js instances sharing the build cache. With the built site running on 127.0.0.1:3000, run npm run qa:browser, node scripts/qa-project-carousel.mjs, node scripts/scroll.mjs and node scripts/lab.mjs. Add --desktop to the last command for desktop Lighthouse. Install Playwright Chromium on Linux. Windows browser checks use installed Chrome. Artifacts go to artifacts/ and screenshots/after/projects. Earlier capture and profiling scripts are historical. CI checks builds and tests. Production release remains with the existing Vercel integration.

See [architecture](docs/architecture.md) and [implementation checklist](docs/roadmap.md).
