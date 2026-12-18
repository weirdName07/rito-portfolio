# Rito’s portfolio

Ritosuvra Ray’s data analyst portfolio, built in React with a windowed desktop and a phone home screen. Browse project case studies in Finder, try the interactive Terminal, or explore the Gallery, About and Contact apps. Vite serves the frontend. A Vercel Function serves the portfolio content and resolves commands.

## Local development

Use Node.js 24 and npm. No database or credentials are required.

```sh
npm ci
npm run dev
```

Open Terminal from the Dock. Try these commands in order.

```sh
ls -la
cd projects
ls
cat customer-churn-revenue.txt
cat ../about.txt
help
```

Tab completes names. Up and down recall previous commands. Ctrl+L clears the screen and Ctrl+C cancels a pending request. The last 100 entries stay in memory until you close Terminal. Use `resume` to open the PDF viewer.

## Content and API

Edit the file tree, social links and skills in [server/portfolio.js](server/portfolio.js). The profile, experience timeline, project case studies and featured demo live in [server/profile.js](server/profile.js). Project filenames come from project titles. Each project needs a unique slug and a text summary. The active résumé is `public/files/resume-DA.pdf`. The reading list lives in [server/reading.js](server/reading.js).

- `GET /api/portfolio?view=finder` returns the Finder tree and project case studies.
- The same GET route accepts the views `contact`, `about`, `gallery`, `music` and `safari`.
- Safari has local snapshots for ATLAS and GitHub, plus LinkedIn and Substack cards. For other links, `view=preview&site=…` reads up to 64 KiB of public HTTPS HTML for title, description and framing policy. It skips query strings, credentials, redirects and private addresses. Live frames are sandboxed. When metadata is unavailable the destination link stays visible.
- `GET /api/portfolio?view=terminal` returns skills and completion choices.
- `POST /api/portfolio` accepts JSON such as `{"command":"ls -la","cwd":"/projects"}`. A successful request returns a directory and either output or a command error. Malformed requests return 4xx.

The command interpreter only sees the published documents. It never invokes a system shell. `sudo` always returns a guest permission error. The browser handles display, history, clearing and closing. Each request includes its own working directory, so separate visits need no shared session store. Keep secrets out of the content file and avoid logging command bodies.

Vite development and preview use the same handler as Vercel via [server/vite-api.js](server/vite-api.js). Serving only the static `dist` directory omits the API.

## Music

The portfolio loads silently. Use the menu bar or Control Center to start playback. Control Center also supports seeking, playlist navigation, volume and mute.

The player requests the catalog at `/api/portfolio?view=music`. It receives a same-site session cookie and streams tracks through the portfolio function when a visitor starts playback. The endpoint supports seeking, blocks ordinary browser navigation and rejects cross-site requests. Visitors who can listen can still capture the audio.

The server reads encrypted tracks from `server/audio`. Keep originals in `.private/music` and the server key in the ignored `.env.local`. To replace tracks, use the filenames from [the catalog](server/music.js) with an `.mp3` extension and run `node scripts/pack-music.js` with the original key. Never publish the key, add it to a client variable or put the originals in `public`.

For Vercel, add `PORTFOLIO_MUSIC_KEY` with the value from `.env.local` as a server environment variable for the intended deployment, then redeploy. Only grant access to trusted builds. A fresh checkout without the key keeps the player hidden. Verify distribution rights before making audio available.

## Verification and delivery

```sh
npm run check
npx playwright install chromium
npm run test:e2e
```

The first command runs ESLint, Node tests and a production build. Playwright starts a preview of that build on port 4182. To use installed Chrome instead of downloading Chromium, set `PLAYWRIGHT_CHANNEL=chrome` in your environment.

Work on a feature branch and review changes against `main`. GitHub Actions runs the checks and browser tests for pushes and pull requests. Review dependency changes with `npm audit` and verify the preview before merging.

For deployment, import this repository into Vercel with the repository root as the project root, Vite as the framework, Node 24 and `main` as the production branch. [vercel.json](vercel.json) runs `npm run check` during builds. Browser tests run separately on GitHub. Require the `verify` check in GitHub branch rules to enforce it before merging. Test `ls`, a project summary and the résumé on the branch preview. To roll back, revert the introducing commit on a branch and run the same checks.

See [the release checklist](docs/review.md) for controls, mobile interactions and hosted verification.
