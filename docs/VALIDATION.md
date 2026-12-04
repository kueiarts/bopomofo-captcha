# Validation — v2.1.0

Validated locally in Node and Chromium (Playwright), using synthetic test inputs only.

- `npm test`: 9/9 engine tests passed.
- `python tests/browser_smoke.py`: wrong/correct verification, return flow, four-page navigation, deterministic same-environment rendering, intensity and script changes, paired scoring, PNG and CSV downloads, 24-image dataset ZIP integrity, anatomy slider isolation and reset, mobile-width checks, and absence of uncaught page errors passed.
- Captures in this directory are actual browser renders of this build, with a fixed test seed for Experience. Laboratory capture is taken at its initial default of 60%. All five captures are regenerated from the final branded build. The browser smoke test checks the KUEIARTS wordmark, official website link, and copyright line.

Limitations: no real participant calibration, no empirical recognition results, no cross-browser or live GitHub Pages verification. Rendering depends on font availability and Canvas implementation. The separate anatomy demo is not included in trial exports.


### Cross-platform arrow patch
All 14 UI arrows use inline SVG with currentColor and aria-hidden; no Unicode northeast-arrow glyph remains in the page. Node engine tests: 9/9 passed. Focused Chromium DOM/rendering checks passed for all four pages at widths 320, 375, 390, 430, 800 and 1200 CSS pixels; five documentation screenshots refreshed. The full browser regression run timed out and is not counted as passed for this patch. Real iOS Safari / Android Chrome and deployed site not tested. Engine and experimental version unchanged.

### Heading typography check

All four page headings now render punctuation as ordinary text in the same ink color (`#171717`). Removed the `.period` color override. Chromium checks at 1200, 390 and 320 CSS pixels passed for all four headings; all 14 SVG arrows remain present. Nine engine tests passed. Screenshots regenerated. No change to the rendering engine or background palette. Live deployment and physical iOS Safari were not verified.

### IBM Plex Mono metadata typography

The interface requests IBM Plex Mono Regular (400) via Google Fonts CSS (`display=swap`), with the previous system monospace stack as fallback. Heading/body and experimental Canvas fonts remain unchanged. `npm test`: 9/9 passed. `python tests/typography_smoke.py` verifies the font request, computed CSS stack, fallback rendering, all four black headings, 14 SVG arrows, absence of document overflow and uncaught page errors at 320, 390, 800 and 1200 CSS pixels. Five documentation captures were refreshed in the offline fallback environment. Network DNS was unavailable; actual IBM Plex Mono font loading and its exact rendering, Safari and live deployment were not verified. No font files are bundled.
