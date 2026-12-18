# Reviewing the workspace

## Ask Rito

Open **Ask Rito** from the Dock, the phone grid, Spotlight, or with `slack` in Terminal. The app is a Slack-style simulation inside the portfolio. It has no Slack account, workspace permissions or outbound messaging.

With `BOT_API_KEY` set in Vercel Production or the ignored local `.env.local`, the server streams replies from Groq using `openai/gpt-oss-20b`. Restart Vite after changing keys. Preview deployments and production without a key show channels and Contact with chat disabled. On localhost without a key, start Ollama on port 11434. Its default model is `qwen3.5:9b`. Set `RITO_MODEL` to use another installed model.

The function limits chat to 12 requests per minute per client per running instance. Configure provider spending limits separately. Review [Groq data controls](https://console.groq.com/docs/your-data) for provider retention settings.

Each request includes at most seven alternating turns. The model receives a short style guide and public portfolio details from [the server adapter](../server/ask.js). The adapter uses examples and selects relevant topics for each conversation. It does not train model weights or save conversations. Saved messages live in memory while the window is open. Closing Slack clears the conversation. Groq receives the recent messages and public context when enabled. Simple greetings stay on the portfolio server. Press Stop to return the question to the composer. Do not paste personal or confidential information.

Test a casual question, a precise follow-up and a question whose answer is absent. Review the voice, numbers and handling of unknowns. The assistant can make mistakes. Case-study buttons use a fixed list of portfolio projects. Model output is plain text.

## Sources and review notes

- World Intelligence uses [World Bank indicators](https://data.worldbank.org/) and map outlines from [Natural Earth](https://www.naturalearthdata.com/) via world-atlas. Run `node scripts/economies.js` to refresh the snapshot. Each value has its own observation year. GDP is in current USD, inflation is annual CPI change and population is a count.
- The server reads the [UN News RSS feed](https://news.un.org/feed/subscribe/en/news/all/rss.xml) with a 15-minute cache. Orange markers indicate country mentions in titles and use reference coordinates. They do not geolocate events. The three trade lines are illustrative. Review the editorial copy in World Intelligence and Garden before publication.
- Data Studio accepts CSVs up to 1 MB, 50 columns and 10,000 rows. Files and the summary export stay in the browser. Test the SQL challenge against the simulated customers table.
- Try Garden and Bookshelf from Now & Books. Reading notes, home-screen order, badges and recent tracks are browser-local. Recent tracks can be cleared from the track list. The crossfade is optional. Timed lyrics use an optional `lyrics` array of [seconds, text] pairs on each track. Only add licensed material.
- In Finder, focus a file and press Space for Quick Look. Swipe horizontally on a trackpad in Gallery. Click the clock for Notification Center, use Alt+P for a quiet desktop, or try `arcade` and `sudo hire rito` in Terminal. On a phone, choose Edit and tap two app icons to swap them.
- Git deployments are disabled for `feat/rito-workspace`. Keep this review local until approved. The existing one-minute profile in Data Studio is unchanged. There is no candidate scoring or job-description analysis.
