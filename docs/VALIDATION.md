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

### KUEIARTS publishing update (2026-12-05)

The rendering engine (`codepen/script.js`) and stylesheet are byte-identical to the supplied v2.1.0 snapshot. The build is regenerated from the canonical CodePen panels; links use the new GitHub account. The research statement and rights scope are documented separately. The rendering version and protocol are unchanged.

- Node 22: 11/11 tests passed (9 existing engine tests, 2 publishing checks).
- `npm run check:build`: standalone build matches the panels.
- Chromium 144 / Playwright 1.57: full browser smoke passed (wrong/correct/back, deterministic rendering, scoring, CSV/PNG/24-image ZIP, anatomy isolation/reset, mobile, no page errors).
- All three focused browser checks passed: arrow geometry/color at six widths (wait for the active heading before measuring), black heading typography, and offline IBM Plex Mono fallback / responsive widths.
- Five documentation captures were regenerated in a clean offline Chromium session at 2× device scale: four desktop pages at 1200 CSS pixels and Experience at 390 CSS pixels. Laboratory shows no observations. No real participant data or font files are bundled.
- Browser test captures are now written to temporary directories rather than overwriting tracked documentation images. GitHub Actions workflow is included; remote execution and deployed pages remain to be verified.

No actual IBM Plex Mono font download, physical Safari/iOS/Android device, live CodePen update, or new live deployment was verified here.

### Default anatomy specimen
The initial Methodology demonstration uses deterministic seed `ANATOMY-716602`, which generates ㄇㄉㄈㄎ. The Experience, Laboratory, pilot protocol and cover are unchanged. Node tests: 12/12 passed; standalone build matches CodePen panels. Full Chromium browser smoke passed. The Methodology documentation capture was refreshed at 2× in offline Chromium. Live deployment and Safari remain unverified.

### Shared About / People & practice
The About page reuses the artist and Xenoesis Lab descriptions from Nipple Color System, links to the artist portfolio and the related work, and identifies the existing rights scope. Node: 13/13 tests passed; standalone build matches CodePen panels. All four Chromium browser scripts passed, including narrow layouts at 320px. The About capture was regenerated at 2× (2400 × 3342) with offline font fallback. The two focused tests now save mobile captures to temporary directories instead of modifying tracked documentation. Live font loading, Safari and remote CI have not been verified.

### Anatomy glyph blur control
The demonstration now applies a separable Gaussian blur to each glyph's alpha mask (0–3 logical pixels of sigma, with zero bypassing the blur). Background and foreground interference are not blurred by this control. Experience, Laboratory and pilot rendering retain the original seeded probabilistic glyph blur. Chromium tests verified pixel changes at 0, 50 and 100 percent in stages 3–6, unchanged stages 1–2, reset, and independent behavior when the native Canvas filter is simulated as unavailable. Ten formal stimuli (two scripts, five intensity settings, identical seed and rendering environment) were pixel-identical before and after the fix. Node 13/13 and build consistency passed. Methodology capture refreshed at 2×. Native Safari and live deployment remain unverified.

### About research expansion
The About page now uses author/version metadata in the introductory aside, a referenced research essay and a single People & practice section at the end. Four responsive widths (320, 390, 800 and 1200 CSS pixels) passed the Chromium typography and overflow checks; 14 Node tests and standalone build consistency passed. The About capture was refreshed at 2× using the offline font fallback. The rendering engine, experimental protocol, other captures and cover are unchanged. Safari and live deployment were not verified.

### White Research Gallery v1.5 / series layout alignment
Compared the existing v1.5 guideline with the Nipple Color System v1.0.0 archived HTML/CSS. Aligned the four introductory grids, left-aligned metadata beside a vertical rule, shared header/footer, editorial prose and People & practice grid. The header retains a GitHub link as specified in the guideline; the duplicate footer link was removed. The new conceptual figure has a stacked mobile layout and does not show experimental results. All five interface captures were regenerated at 2× with the offline system font fallback. 15 Node tests, standalone build consistency, Chromium browser interaction, icon, heading and typography smoke tests passed. All four pages passed horizontal overflow checks at 320, 390, 520, 768, 800, 1024, 1200 and 1440 CSS pixels. No change to the JavaScript engine, protocol or cover. Native Safari, live font loading and the Mac installation remain unverified.

### Shared publication shell / Experience layout correction
The final Nipple Color System v1.0.0 archived shell is the reference for this pair of projects, taking precedence over the earlier guideline's optional header GitHub link. Header and footer match its container widths, horizontal/vertical padding, borders, gaps and layout at 320, 390, 520, 768, 800, 1024, 1200, 1440 and 1600 CSS pixels; project navigation, identifier and actual version differ intentionally. The GitHub link remains in About. The Experience uses an aligned stimulus and transcription grid, stacked at mobile widths, with existing input, verdict, keyboard and regeneration controls. The About essay has unnumbered editorial headings, the decorative line below the first diagram panel was removed, and the original authorship structure was reused. Five documentation screenshots were regenerated at 2× in offline Chromium; no observations were recorded. Node 16/16 and build consistency passed; all four Chromium interaction, icon, title and typography smoke scripts passed. No change to challenge generation, rendering or experiment protocol. Safari, live font loading and deployment remain unverified.

### Shared control geometry and Laboratory heading

The Writing system selector and text fields now share a 44 CSS px height, 14 px text and 13 px left inset; the selector uses the NCS publication system's custom SVG chevron. The Laboratory heading fits a single line in Chromium at 320, 390, 520, 768, 800, 801, 1024, 1200, 1440 and 1600 px. The About diagram uses ㄅㄆㄇㄈ in both layouts; the Methodology demonstration seed and research protocol are unchanged. Screenshots use the offline font fallback. Native Safari has not been tested.

### White Research Gallery / whitespace-first refinement

Restore the original Experience writing-system specimen (ㄅ ㄆ ㄇ ㄈ / Bopomofo (Zhuyin) / 37 phonetic symbols) in the hero's right column, left aligned below the title on narrow screens. This replaces redundant introductory metadata; the fictional verdict and authentication disclaimer remain. Across all four pages, use spacing and typographic hierarchy rather than repeated decorative horizontal rules. Remove hero bottom rules, panel-top rules, disclosure-top rules, About figure and article separators, and the hero's decorative vertical rule. Retain header/footer boundaries, current-navigation underline, input/button borders, specimen boundaries and table rows where they convey structure or interaction. Preserve the shared shell, single-line Laboratory title, 44px control geometry, About diagram and Methodology seed. These rules form the proposed shared design-system refinement for later adoption by Nipple Color System; its code was not changed. 18 Node tests, standalone build consistency and all four Chromium smoke scripts passed. Ten widths (320–1600 CSS px) passed all four pages' horizontal overflow checks and Laboratory single-line heading checks. All five documentation captures refreshed at 2× using offline font fallback; no participant observations. Native Safari and deployment are unverified.
