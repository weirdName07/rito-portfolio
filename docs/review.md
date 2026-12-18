# Desktop release checks

## How to check the release

1. Open the data analyst résumé from the menu, Dock, a desktop shortcut, Finder and Terminal. Scroll and zoom, then close with the red button. Verify the window fades and scales down, and the previous window receives focus. Reopen the app during the fade and confirm it stays open.
2. Drag a title bar, resize from the bottom-right corner, and drag to either edge to tile a window. Yellow should bend the window towards its own Dock icon. Restore it from the icon, then check that green smoothly fills the available work area and returns to the previous size. Double-clicking a title bar also toggles maximize. A minimized Terminal keeps its draft and history until closed.
3. Preview ATLAS, GitHub, LinkedIn and the Swiggy article in Safari. Go should load a preview in place. Open in browser should launch the full destination. Check a site that permits framing, one that blocks it, and one that fails to load. Back and Forward should stay within the current tab.
4. Open Spotlight with the magnifying glass, Ctrl+K or Cmd+K. Search for a project, use the arrow keys and Enter, and check the case study against the summary. Operating systems may reserve Cmd+Space or Ctrl+Space.
5. Open Control Center, change the wallpaper and appearance, then reload. Auto switches wallpaper at 06:00 and 18:00 local time. Try the project tour and move both sliders in Data Lab. Verify that matching the churn rates produces zero additional customers. Verify that loading, tapping the desktop and opening apps stay silent. Start playback with Play. Seek, change volume, mute, resume and dismiss the panel. Audio should continue in this tab. Pause from the menu bar and verify that subsequent clicks leave playback paused. The guest screen is a visual effect. It provides no authentication.
6. Right-click the desktop or open the menu to create a sticky note. A draft stays in session storage for this tab. Verify the content survives closing and reopening the note. No draft is sent to the portfolio API.
7. Below 640 CSS pixels, check the home screen, full-screen apps, photo swiping, PDF zoom and touch controls. Tap the home indicator or swipe up to return home. Open Recent apps to switch or dismiss an app. Verify that the desktop window controls are hidden. Check keyboard navigation and reduced motion as well.

## Hosting checks

Check that no MP3s or encrypted files appear in the static build. On a trusted deployment with the server key set, verify five tracks, seek past 30 seconds and check that opening a copied stream URL directly fails. Without the key, the player should be hidden. Verify the PDF redactions on the deployed preview.

Use a Vercel branch preview to test the real function and asset routes. Request `/api/portfolio?view=finder`, run a Terminal command, and open the PDF. Check that canonical and share URLs point to the production domain. The build reads `VERCEL_PROJECT_PRODUCTION_URL` and omits the canonical tag when that variable is unavailable.

The desktop pointer is scoped to the page. Inputs, resize handles, embedded websites and browser chrome can use their own cursors. Browser tests run in Chromium and emulate phone viewports. For a release, also check real iOS Safari, macOS keyboard shortcuts, and external destinations after deployment.
