# Desktop release checks

## How to check the release

1. Open the data analyst résumé from the menu, Dock, a desktop shortcut, Finder and Terminal. Scroll and zoom, then close with the red button. Verify the window fades and scales down, and the previous window receives focus. Reopen the app during the fade and confirm it stays open.
2. Drag a title bar, resize from the bottom-right corner, and drag to either edge to tile a window. Yellow should bend the window towards its own Dock icon. Restore it from the icon, then check that green smoothly fills the available work area and returns to the previous size. Double-clicking a title bar also toggles maximize. A minimized Terminal keeps its draft and history until closed.
3. Preview ATLAS, GitHub, LinkedIn and the Swiggy article in Safari. Go should load a preview in place. Open in browser should launch the full destination. Check a site that permits framing, one that blocks it, and one that fails to load. Back and Forward should stay within the current tab.
4. Open Spotlight with the magnifying glass, Ctrl+K or Cmd+K. Search for a project, use the arrow keys and Enter, and check the case study against the summary. Operating systems may reserve Cmd+Space or Ctrl+Space.
5. Open Control Center, change the wallpaper and appearance, then reload. Auto blends Dusk, Sunrise, Coast and Forest across the day using local time. Try the project tour and move both sliders in Data Lab. Verify that matching the churn rates produces zero additional customers. Verify that loading, tapping the desktop and opening apps stay silent. Start playback with Play. Seek, change volume, mute, resume and dismiss the panel. Audio should continue in this tab. Pause from the menu bar and verify that subsequent clicks leave playback paused. The guest screen is a visual effect. It provides no authentication.
6. Right-click the desktop or open the menu to create a sticky note. A draft stays in session storage for this tab. Verify the content survives closing and reopening the note. No draft is sent to the portfolio API.
7. Below 640 CSS pixels, check the home screen, full-screen apps, photo swiping, PDF zoom and touch controls. Tap the home indicator or swipe up to return home. Open Recent apps to switch or dismiss an app. Verify that the desktop window controls are hidden. Check keyboard navigation and reduced motion as well.

8. In Data Studio, change a company and year, then run the SQL examples. Check the filing link and synthetic data label. Open a project from Skills, copy its link and load it in another tab. Verify Recruiter mode links to the résumé and Contact.
9. Try Alt+A for Mission Control, Alt+M to minimize, Alt+W to close and Alt+backtick to cycle through windows. Some browsers reserve the equivalent Cmd and Ctrl shortcuts.
10. On a phone, tap the Dynamic Island before starting music. Check that it opens silently. Try Play, Previous, Next, Replay, Repeat, seeking and the queue. Collapse the player and confirm that the island responds to the audio. Reopen it and pause.
11. Check the LinkedIn photo, profile details and link in Safari. Review the Now entries and both book notes before publishing.

## Startup and audio continuity

Open the site in a new tab and check that the lock screen appears before the desktop or home screen. Start a track, seek past the first minute and refresh. The lock player should show the same song and position. Unlock to continue, pause and refresh again. Verify that the playback position stays fixed until Play. Test on desktop and mobile. Direct project links should open the requested study after unlocking.

## Motion and phone checks

- Overlap two windows. Minimize the front window and restore it. Immediately close the other window. Check that the latest animation remains above both windows and returns focus correctly.
- Dismiss the music pill, Control Center and Spotlight by pressing Escape, tapping outside or using the relevant collapse control. Try switching between panels during the animation. Repeat with reduced motion enabled.
- On a phone, open Lock screen from Control Center. Verify the wallpaper, clock, media buttons and swipe up. Tap the artwork to enlarge it. The camera shortcut opens the portfolio gallery. The light shortcut changes screen tint. The signal and battery icons are decorative.
- In Ask Rito, send a wave, try a casual follow-up and ask who is responding. The pinned header identifies the AI. Standalone greetings use short local replies and other turns go to the configured model.

- Check the desktop photo widget after 30 seconds. Open the visible photo and switch to All photos. Verify Bono and the five portraits appear in Gallery and Finder.

## Hosting checks

In Production, verify the Groq notice in Ask Rito. Ask “What’s your dog called?” and check for Bono. A wave alone only exercises the greeting. On a deployment without a key, check that Contact and the channels remain accessible.

Check that no MP3s or encrypted files appear in the static build. On a trusted deployment with the server key set, verify five tracks, seek past 30 seconds and check that opening a copied stream URL directly fails. Without the key, the player should be hidden. Verify the PDF redactions on the deployed preview.

After approval, test the real function and asset routes on the authorized deployment. Request `/api/portfolio?view=finder`, run a Terminal command, and open the PDF. Check that canonical and share URLs point to the production domain. Project pages use `VERCEL_PROJECT_PRODUCTION_URL` with a fallback to `rito-portfolio.vercel.app`.

Check the production Vercel Web Analytics and Speed Insights settings. The client skips both when Do Not Track or Global Privacy Control is set. Script and promise failure reports only identify the error category. API request limits apply per running function instance.

The desktop pointer is scoped to the page. Inputs, resize handles, embedded websites and browser chrome can use their own cursors. Browser tests run in Chromium and emulate phone viewports. For a release, also check real iOS Safari, macOS keyboard shortcuts, and external destinations after deployment.
