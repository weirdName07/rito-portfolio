# Reviewing the workspace

## Ask Rito

Open **Ask Rito** from the Dock, the phone grid, Spotlight, or with `slack` in Terminal. The app is a Slack-style simulation inside the portfolio. It uses no Slack account or workspace permissions. The chat provider processes questions. Visitors can also choose to share exchanges with Rito by email.

With `BOT_API_KEY` set in Vercel Production or the ignored local `.env.local`, the server streams replies from Groq using `openai/gpt-oss-20b`. Restart Vite after changing keys. Preview deployments and production without a key show channels and Contact with chat disabled. On localhost without a key, start Ollama on port 11434. Its default model is `qwen3.5:9b`. Set `RITO_MODEL` to use another installed model.

The function limits chat to 12 requests per minute per client per running instance. Configure provider spending limits separately. Review [Groq data controls](https://console.groq.com/docs/your-data) for provider retention settings.

Each request includes at most seven alternating turns. The model receives a short style guide and public portfolio details from [the server adapter](../server/ask.js). The adapter uses examples and selects relevant topics for each conversation. The app stores no conversation database. Optional emails contain only exchanges the visitor chooses to share. Saved messages live in memory while the window is open. Closing Slack clears the conversation. Groq receives the recent messages and public context when enabled. Simple greetings stay on the portfolio server. Press Stop to return the question to the composer. Do not paste personal or confidential information.

### Ask Rito background

Set `RITO_BACKGROUND` in the ignored `.env.local` and Vercel Production. Use one JSON object with `birth` (YYYY-MM-DD), `place`, `class10` and `class12` (school and grades as text). Paste the JSON without surrounding shell quotes into Vercel. Restart Vite after edits. The server calculates ages using Bengaluru time and includes relevant details in model requests. Visitors can ask for these details. Keep private facts out of this variable and use fictional data in tests.

### Optional email updates

Use a dedicated Gmail account to send opt-in updates to the address in `server/profile.js`. Enable 2-Step Verification on that account and [generate a Google app password](https://myaccount.google.com/apppasswords). Keep the regular Google account password out of this project.

Set these server-only variables in the ignored `.env.local` and in the Vercel project’s Production environment.

- `CHAT_EMAIL_FROM` holds the dedicated sender address ending in `@gmail.com`.
- `GMAIL_APP_PASSWORD` holds its 16-character app password. Spaces are stripped.

Restart Vite after local edits. For an authentication check without sending mail, run `npm run check:mail`. Production changes take effect on the next deployment. Leave either variable unset to disable sharing. Preview deployments keep email disabled.

Visitors can opt in from the composer. Gmail receives one plain-text message per completed exchange while checked, including greetings. The first message sets the thread ID. Follow-ups reference that message and reuse the subject. Unchecking ends that group. Clearing or closing the chat resets consent. Delivered mail remains in the inbox and sender’s Sent folder. Avoid sending confidential details.

Delivery is best effort. An error or timeout logs only a generic warning or HTTP status. No automatic retry or message archive is kept by the app. For a release check, use non-sensitive test text and verify that unshared messages stay out of email.

Test a casual question, a precise follow-up and a question whose answer is absent. Review the voice, numbers and handling of unknowns. The assistant can make mistakes. Case-study buttons use a fixed list of portfolio projects. Model output is plain text.

## Sources and review notes

- World Intelligence uses [World Bank indicators](https://data.worldbank.org/) and map outlines from [Natural Earth](https://www.naturalearthdata.com/) via world-atlas. Run `node scripts/economies.js` to refresh the snapshot. Each value has its own observation year. GDP is in current USD, inflation is annual CPI change and population is a count.
- The server reads the [UN News RSS feed](https://news.un.org/feed/subscribe/en/news/all/rss.xml) with a 15-minute cache. Orange markers indicate country mentions in titles and use reference coordinates. They do not geolocate events. The three trade lines are illustrative. Review the editorial copy in World Intelligence and Garden before publication.
- Data Studio accepts CSVs up to 1 MB, 50 columns and 10,000 rows. Files and the summary export stay in the browser. Test the SQL challenge against the simulated customers table.
- Try Garden and Bookshelf from Now & Books. Reading notes, home-screen order, badges and recent tracks are browser-local. Recent tracks can be cleared from the track list. The crossfade is optional. Timed lyrics use an optional `lyrics` array of [seconds, text] pairs on each track. Only add licensed material.
- In Finder, focus a file and press Space for Quick Look. Swipe horizontally on a trackpad in Gallery. Click the clock for Notification Center, use Alt+P for a quiet desktop, or try `arcade` and `sudo hire rito` in Terminal. On a phone, choose Edit and tap two app icons to swap them.
- Git deployments are disabled for `feat/rito-workspace`. Keep this review local until approved. The existing one-minute profile in Data Studio is unchanged. There is no candidate scoring or job-description analysis.
