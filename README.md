<a href="https://commitreel.pages.dev"><img src="public/og.png" alt="Commit Reel: your year in code, as a story"></a>

<h1 align="center">Commit Reel</h1>

<p align="center">
Connect GitHub and watch your year play back as a story.<br>
<a href="https://commitreel.pages.dev"><b>Make yours</b></a> or <a href="https://commitreel.pages.dev/reel?example"><b>watch an example</b></a>
</p>

<img src="docs/slides.webp" alt="Five slides from the example reel: total contributions, biggest day, top projects, languages and developer type">

## What you get

- Your total, biggest day, best month and longest streak
- A guess-your-top-project quiz, then your top projects with their real icons
- The hour you commit most, your languages and your pull requests
- One of nine developer types, from The Night Shift to The Serial Starter
- A share card in four colors

Slides adapt to your year. If you have three commits, you get a short reel instead of empty charts.

## Your data

There's no database. The site reads your year, draws it in your browser, then asks GitHub to remove its own access.

| You choose | GitHub is asked for | What the reel can show |
| --- | --- | --- |
| Connect GitHub | `read:user` | Public projects. Private work counts toward your totals if your profile shares it. |
| Include my private projects | `read:user` and `repo` | Private projects too. Their names stay off the share card until you turn them on. |

`repo` is broad, but it's the only sign-in permission that shows private repositories. The site only reads with it.

## Add your AI tokens

Paste the prompt from [commitreel.pages.dev/ai](https://commitreel.pages.dev/ai) into your coding agent. It runs [`usage.mjs`](public/usage.mjs), which counts tokens in your local Claude Code and Codex logs and prints a link. The totals sit after the `#` in that link, so they never reach the server.

## Run it yourself

You need Node 24 and the [GitHub CLI](https://cli.github.com), signed in.

```sh
npm install
cat > .dev.vars <<EOF
GITHUB_CLIENT_ID=local
GITHUB_CLIENT_SECRET=local
SESSION_SECRET=$(openssl rand -hex 32)
GITHUB_WEB=http://127.0.0.1:8798
GITHUB_API=http://127.0.0.1:8798
EOF
node scripts/fake-github.mjs &   # stands in for GitHub sign-in, using your own data
npm run dev                      # http://localhost:8799
```

Run the tests with `npm test`.

<details>
<summary><b>How it's built</b></summary>

Plain HTML, CSS and JavaScript with five small Cloudflare Pages Functions. There's no framework and no build step.

| File | Job |
| --- | --- |
| `functions/auth/` | Sign in with state and PKCE, and hand access back. The token only lives in an encrypted, HttpOnly cookie, for an hour at most. |
| `functions/api/year.js` | Asks GitHub for the year and returns only what the story needs |
| `functions/api/logo.js` | Finds a project's own icon |
| `public/js/story.js` | Turns data into facts and picks the slides that fit |
| `public/js/reel.js` | Draws the slides and the share card |

The reel covers the current year. In January and February it covers the year that just ended.

</details>

<details>
<summary><b>Deploy your own</b></summary>

1. Create a Cloudflare Pages project, and put its name in `wrangler.toml` and the `deploy` script in `package.json`.
2. Create a [GitHub OAuth app](https://github.com/settings/applications/new) with the callback `https://your-site.pages.dev/auth/callback`.
3. Store `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` and `SESSION_SECRET` (32 or more random characters) with `npx wrangler pages secret put`.
4. Replace `commitreel.pages.dev` in `public/`.
5. Run `npm run deploy`.

</details>

Commit Reel is an independent project and isn't affiliated with GitHub.
