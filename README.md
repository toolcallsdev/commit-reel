# Commit Reel

Your year in code, as a story. Connect GitHub and tap through your biggest day, top project, streak and developer type, then save the card.

Static pages plus four small Cloudflare Pages Functions. No database, no build step.

## How it works
- `/auth/login` and `/auth/callback` sign in with GitHub (`read:user`, state and PKCE). The token lives in an encrypted, HttpOnly cookie for one hour.
- `/api/year` asks GitHub for the year and returns only the numbers the story needs.
- `/auth/disconnect` removes the app's access on GitHub.
- `public/js/story.js` turns data into facts and picks the slides that fit. `public/js/reel.js` draws them.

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
