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

The player starts automatically when allowed or on the first interaction. Control Center supports seeking, playlist navigation, volume and mute. The menu bar pauses music without opening the panel.

Local development detects full tracks in `public/music/` named `wnba.mp3`, `hours-in-silence.mp3`, `3am-on-glenwood.mp3`, `delilah.mp3` and `adore-u.mp3`. Keep the development server local. Vite serves that folder directly, so avoid publishing the development URL or the raw public directory.

The production build includes only the original instrumental `night-shift.mp3`. The private MP3s are ignored by Git, Vercel uploads and the build. For recordings cleared for public playback, configure `PORTFOLIO_MUSIC_BASE` on Vercel with the public HTTPS directory serving those filenames and supporting byte ranges. An unavailable recording falls back to the instrumental.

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
