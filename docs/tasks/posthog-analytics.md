# PostHog usage analytics on the hosted prototype

## Intent

Product owner goal (2026-11-29): study product analytics with PostHog on the Netlify production URL while keeping the case's privacy rules and its fictional, synthetic nature. The PostHog setup wizard opened PR #3 (`posthog/wizard-01a228373174`); this change reworks it to that boundary. Autocapture stays on (product owner decision).

## Change

- `src/features/analytics/analytics.ts` is the only place that talks to `posthog-js`:
  - Initializes only when `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN` and `VITE_PUBLIC_POSTHOG_HOST` are present at build time. Otherwise every call is a no-op; `npm run dev` no longer throws without them (the wizard version rendered a blank page).
  - `persistence: "memory"`: no cookies or localStorage identifiers, so no consent banner is needed; a reload is a new anonymous visitor. `respect_dnt: true`.
  - No `identify()`. Everyone who picks Anna would have merged into one PostHog person; instead the synthetic `persona_id` and `persona_role` are registered as event properties (names are never sent). `app` and `data: "synthetic"` mark every event.
  - `capture_pageview: "history_change"` so HashRouter navigation produces pageviews; page leave on.
  - Autocapture on; session recording, surveys, product tours and web experiments off. Typed field values are not captured by autocapture.
  - Typed event names; properties are enums, booleans and the demo price only.
- The 12 wizard events stay at the same call sites through `track()`. PostHog Logs calls and per-file configuration checks were removed. The React error boundary is mounted only when analytics is enabled.
- Privacy page (`/#/polityka-prywatnosci`) discloses what the hosted copy collects. FEATURES.md: PUB-09, OPS-11, SYS-03, new SYS-12, limits.
- `package.json` adds only `posthog-js` and `@posthog/react` (the wizard's re-sorting was reverted).

## Deployment (Netlify UI, product owner)

Environment variables for the production context, not in `netlify.toml`:

- `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN`: the project's public `phc_…` key.
- `VITE_PUBLIC_POSTHOG_HOST`: `https://eu.i.posthog.com`.
- `SECRETS_SCAN_OMIT_KEYS`: `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN,VITE_PUBLIC_POSTHOG_HOST` (both are public by design and end up in the bundle; scope the omission to these keys only).

Recommended in PostHog project settings: discard client IP data.

## Acceptance

- Without the variables: `npm run dev` renders, `npm run check` passes and browser journeys make no external requests.
- With the variables on Netlify: the production URL sends `$pageview`, `$autocapture` and the product events to PostHog EU, with no cookies or `ph_` localStorage keys.

## Result

See the change's final report. Live event delivery is verified only after the Netlify variables are set and a new production deploy runs.
