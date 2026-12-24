# Commit Reel

Your year in code, as a story. Connect GitHub and tap through your biggest day, top project, streak and developer type, then save the card.

Static pages plus five small Cloudflare Pages Functions. No database, no build step.

## How it works
- `/auth/login` and `/auth/callback` sign in with GitHub (`read:user`, state and PKCE). `?private` also asks for `repo`, the only permission that shows private repositories. The token lives in an encrypted, HttpOnly cookie, for an hour at most.
- `/api/year` asks GitHub for the year and returns only the numbers the story needs.
- `/api/logo` finds a project's own icon in its repository.
- `/auth/disconnect` removes the app's access on GitHub. The reel calls it as soon as everything is read.
- `public/js/story.js` turns data into facts and picks the slides that fit. `public/js/reel.js` draws them.

`public/usage.mjs` counts Claude Code and Codex tokens from local logs and prints a link that adds an AI slide. The totals travel after the `#`, so they never reach the server.

`read:user` never reveals private repositories. Private work counts toward the total, months, streak and biggest day (when the person shares private contributions on their profile), and everything about projects is labelled public.

The reel covers the current year. In January and February it covers the year before.

## Run it locally
```sh
npm install
node scripts/fake-github.mjs   # stands in for GitHub sign-in, using your own `gh` login
npm run dev                    # http://localhost:8799
npm test
```
`.dev.vars` needs `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `SESSION_SECRET` (32+ random characters). For the stand-in, also set `GITHUB_WEB` and `GITHUB_API` to `http://127.0.0.1:8798`.

`node scripts/check.mjs <chromium> [webkit]` walks the whole flow in real browsers.

## Deploy
Create a GitHub OAuth app with the callback `https://commitreel.pages.dev/auth/callback`, store the three secrets with `wrangler pages secret put`, then run `npm run deploy`.
