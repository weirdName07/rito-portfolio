# Desktop release checks

The desktop builds on the read-only terminal branch. The original review found that the window controls were decorative, the browser loaded an unavailable page at launch, and phones lost access to navigation.

## How to check the release

1. Open the résumé from the menu, Dock, a desktop shortcut, Finder and Terminal. Scroll and zoom, then close with the red button. Verify that the previous window receives focus.
2. Drag a title bar, resize from the bottom-right corner, and drag to either edge to tile a window. Yellow minimizes to the Dock. Green toggles the available work area. Double-clicking a title bar also toggles maximize. A minimized Terminal keeps its draft and history until closed.
3. Open Safari and try a search and a website. Go opens the destination in a real browser tab. The portfolio keeps a link available in case of popup blocking. Preview here uses a sandboxed iframe where supported. Some sites refuse embedding. Back and Forward navigate the destinations submitted within each portfolio tab.
4. Open Spotlight with the magnifying glass, Ctrl+K or Cmd+K. Search for a project, use the arrow keys and Enter, and check the case study against the summary. Operating systems may reserve Cmd+Space or Ctrl+Space.
5. Open Control Center, change the wallpaper and appearance, then reload. Auto switches wallpaper at 06:00 and 18:00 local time. The ambient player and click sounds are optional. The guest screen is a visual effect. It provides no authentication.
6. Right-click the desktop or open the menu to create a sticky note. A draft stays in session storage for this tab. Verify the content survives closing and reopening the note. No draft is sent to the portfolio API.
7. Below 640 CSS pixels, check the home screen, full-screen apps, photo swiping, PDF zoom and touch controls. Use the yellow button to return an app to the home screen. Check keyboard navigation and reduced motion as well.

## Hosting checks

Use a Vercel branch preview to test the real function and asset routes. Request `/api/portfolio?view=finder`, run a Terminal command, and open the PDF. Check that canonical and share URLs point to the production domain. The build reads `VERCEL_PROJECT_PRODUCTION_URL` and omits the canonical tag when that variable is unavailable.

The desktop pointer is scoped to the page. Inputs, resize handles, embedded websites and browser chrome can use their own cursors. Browser tests run in Chromium and emulate phone viewports. For a release, also check real iOS Safari, macOS keyboard shortcuts, and external destinations after deployment.
