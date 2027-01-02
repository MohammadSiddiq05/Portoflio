# Architecture decisions and operations

## Rendering

Server Components render public content. React request caching deduplicates reads within one render. The validated JSON document is small and edited by one owner. A versioned compare-and-swap update and an audit entry share a transaction. Conflicts return 409. Drafts are removed before public rendering and retrieval. A failed public database read falls back to the bundled profile. This may temporarily show older content or make new slugs unavailable. Admin never falls back on database errors. A live deployment should alert on content_fallback.

GSAP owns section transforms and ScrollTrigger pinning. Lenis uses the same clock. Motion handles diagram changes. Three.js loads asynchronously with an orthographic camera and a single shaded torus. The CSS scene supports mobile, reduced motion and unsupported graphics. Existing unused legacy components are outside the page import graph.

## Boundaries

The admin is a single owner. Password verification uses salted scrypt and time-safe comparison, plus mandatory TOTP. Sessions are random, hashed at rest, HttpOnly, SameSite Strict and Secure in production. A unique timestep rejects code replay. Origin checks cover writes. Use the exact deployment URL and configure no wildcard origins. No user HTML or executable MDX. Render article text through React and escape JSON-LD. CSP currently permits inline scripts and styles for static Next hydration and theme startup. A nonce-only policy would require dynamic rendering or build-time hash handling.

Use a dedicated runtime database role with CONNECT, schema USAGE, SELECT and UPDATE on portfolio, SELECT and INSERT on audit and media, SELECT/INSERT/UPDATE on messages and traffic, SELECT/INSERT/DELETE on admin_session and SELECT/INSERT/UPDATE/DELETE on quota. Grant required sequence usage. No runtime schema changes. Use separate migration credentials and separate preview databases. Limit outgoing requests to configured provider endpoints. Credentials stay on the server. Traffic rows aggregate daily page views and the short-lived quota table stores hashes, not addresses. Review inbox retention and outstanding undelivered messages periodically.

The assistant retrieves by lexical relevance from approved profile fields only. It includes the resume facts mirrored in that profile. Changing a PDF does not re-index it. No arbitrary file parsing, dashboard access, tool calling or generated markup. The model streams indices, the server emits at most three validated excerpts and local links. Input is capped at 320 characters, eight passages at 550 characters each, completion at 32 tokens and rate at six requests per minute per bucket. A timeout falls back to a labelled local match. Logs contain timing and counts, not raw conversations. Confirm grounding with representative queries before enabling.

## Interactive routes and boundaries

The lab and terminal ship with their routes. Simulators use local state, timers and bounded inputs. The retrieval experiment ranks sentence chunks with cosine similarity on normalized word counts and selects an excerpt for a simulated generation step. The terminal checks own properties of a predefined public command map. It never runs programs.

The GitHub section requests two bounded public lists with four-second timeouts and 30-minute server caching. When events are unavailable, repository push timestamps provide context. Language counts reflect primary languages of recent non-fork repositories. No GitHub credential is required.

Assistant follow-ups can include a public source path. The server resolves only known projects and allowed sections before ranking. Conversation turns stay in page memory. Urdu uses curated summaries and field templates, retaining original technical text where needed. Voice input is opt-in and may use the browser vendor's speech service. The assistant receives text only.

## Backups and recovery

Before live writes, enable managed automated snapshots or point-in-time recovery, with retention appropriate to the message privacy policy. For self-hosting schedule encrypted nightly pg_dump custom-format exports in a restricted backup job outside the web service. Include the media table. Keep recovery keys separate. Test restoration into an isolated database monthly. Compare migration ledger, revision, message counts and sample media. Revoke restored sessions, check private access and public drafts, apply compatible forward migrations, then switch the pooled URL and revalidate. Retain the previous database until verification. No backup schedule is active in this repository.

Monitor /api/health as a liveness probe. It deliberately does not call paid providers. Alert on 5xx, request_failed, content_fallback and mail or assistant failure events. Restrict log access. Configure external uptime alerts only with the owner's account. No third-party telemetry runs by default.
