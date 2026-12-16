# Portfolio review

Baseline commit `e79478d`. Findings below come from source inspection and local checks.

## Addressed on the terminal branch

- ESLint failed on unused bindings in Resume and Safari. The original production build succeeded. There were no project tests or CI workflow.
- Terminal rendered fixed text and a hardcoded timing. The terminal now reads the same public content as Finder and handles command failures, permission errors and retry.
- Hidden windows mounted at startup. Opening a window now loads its module. Closing it unmounts the app, so transient state such as Terminal history and Safari tabs resets. Finder remembers a folder key. Open image and text previews are excluded from persisted state.
- Dragging used the entire window, interfering with text selection. Window dragging now uses the title bar. The PDF worker is bundled locally.

## Next improvements in priority order

1. **Make navigation reliable.** Contact and Gallery appear in the Dock without mounted windows. The menu also links to Contact. Wire those entry points to real content. Verify each reachable action with a keyboard and pointer.
2. **Give phone visitors a route to the work.** The Dock and menu links disappear below the small-screen breakpoint. Prioritize projects, résumé and contact on phones and test narrow screens before adding desktop effects.
3. **Finish window controls.** The yellow and green controls are decorative. Add minimize, restore and maximize with focus restoration, then test overlapping windows and viewport changes.
4. **Check the browser experience.** Safari initially tries to embed Google even though navigation handles it as an external site. Provide a usable landing page and visible fallback for sites that block framing.
5. **Prepare for launch.** Replace the placeholder canonical URL when a production domain exists. Add the missing social preview image. The current desktop wallpaper is about 2.5 MB. Measure loading on a throttled connection and compare an optimized version before publishing.
