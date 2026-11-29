# Netlify continuous deployment from GitHub

## Intent

Product owner decision (2026-11-29): publish the static prototype on a new Netlify project connected to the GitHub repository, with production deploys from `main`. Build settings live in the repository instead of only in the Netlify UI.

## Change

- `netlify.toml`: build command `npm run build`, publish directory `dist`; Node.js 24 is taken from `.nvmrc`. No redirects, because HashRouter needs no rewrites (SYS-11). An `X-Robots-Tag: noindex, nofollow` header on all paths matches the noindex meta tag (PUB-11) on every deploy context, including the latest branch deploy that Netlify would otherwise leave indexable.
- `.gitignore`: `.netlify/` (local CLI link state).
- `netlify.toml` is not part of the participant package (allowlist in `scripts/package-participant.mjs`); hosting stays optional and provider-independent for participants (BRIEF.md).

## Acceptance

- Local `npm run build` writes `dist/` with `index.html`, assets, `case/`, `cv/` and `company-logos/`.
- The Netlify project builds `main` with the same command and serves the app; hash deep links (`/#/…`) load after refresh.
- Responses carry `X-Robots-Tag: noindex, nofollow`.

## Not covered

- The product owner created the Netlify project and connected it to the GitHub repository in the Netlify UI (2026-11-29). Its build result and live URL are not verified from this repository.
- Course release approval for sharing the URL with participants is a separate human decision (TODO.md). Consider Password Protection until then.

## Result

FEATURES.md reviewed: no product behavior change (hosting configuration only).
