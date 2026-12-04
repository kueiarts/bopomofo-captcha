# Bopomofo CAPTCHA v2.1.0

**注音異形驗證器 · Cultural Legibility Lab**

An interactive artwork and a browser-based experimental instrument for cultural legibility, deliberate misreading, and machine recognition. The original artwork by Yu-Chien Kuei (桂語謙) is documented at [kueiarts.com/bopomofo](https://www.kueiarts.com/bopomofo).

**[Launch the interactive work](https://elizguei.github.io/bopomofo-captcha/)** · [KUEIARTS](https://www.kueiarts.com/)

![Experience — White Research Gallery, v2.1.0](docs/original-mode.png)

*Experience / Default 60% distortion. Documentation captures use the offline system-monospace fallback; the live interface requests IBM Plex Mono.*

## Concept

CAPTCHA systems ordinarily distinguish humans from machines by testing whether a visual challenge can be read. This artwork appropriates that interface, substituting Bopomofo (Zhuyin), a phonetic writing system widely used in Taiwan. Its fictional success message welcomes the reader into a Taiwanese “secret base.” The classification is deliberately absurd: recognition of a script cannot establish nationality, cultural membership, or humanity.

Version 2.1.0 builds on the artist’s original CodePen and the 2.0.1 research extension. The White Research Gallery uses an English-first, monochrome editorial interface, retaining the colored four-symbol challenge and the original Chinese verdict. Experience defaults to 60% distortion; final filters are limited to one and reduced in strength. This is a design adjustment, not an empirically calibrated difficulty threshold. The previous floating card has been replaced by a stable gallery layout.

## Run

[Live demo (GitHub Pages)](https://elizguei.github.io/bopomofo-captcha/) · [Source repository](https://github.com/elizguei/bopomofo-captcha)

- Open `index.html` in a modern browser. No external JavaScript dependencies or API keys are required. IBM Plex Mono is optionally loaded from Google Fonts for interface metadata; offline or blocked requests fall back to system monospace.
- On GitHub Pages, choose the `main` branch and `/ (root)` as the publishing source.
- For CodePen, paste `codepen/html.html` into HTML, `codepen/style.css` into CSS, and `codepen/script.js` into JS. No external packages are needed. The CSS imports IBM Plex Mono from Google Fonts, with a system fallback. Do not paste the full `index.html` into one panel, and do not keep the old inline script or Tailwind dependency alongside these panels.
- After changing the CodePen files, run `node build.cjs` to regenerate the standalone HTML. Run `npm test` for the engine tests.

## Laboratory

![Laboratory — White Research Gallery, v2.1.0](docs/research-mode.png)

*Laboratory / Default 60% distortion, before recording any observations.*

Open **Laboratory** in the main navigation. Choose Bopomofo or Latin, enter a seed, set distortion (0–100), and click Apply. Record a human transcription and optionally an external model's transcription and version before revealing the answer. Model outputs are entered manually; no AI service is called. Each submitted trial records exact match and character error rate (Levenshtein distance divided by target length). The paired gap is the difference in exact-match rates on trials with both responses. Skipping a human response excludes it from the human denominator; explicit model non-response is scored as incorrect.

The experiment can export a PNG of the actual rendered canvas, observations as CSV, and a randomized 24-image pilot dataset (2 scripts × 4 distortion levels × 3 replicates). See [protocol](docs/PROTOCOL.md). There are no fabricated observations or claimed human-versus-machine findings. Results are descriptive and local to the current tab, and are lost on reload unless exported.

## Rendering lineage

The rendering pipeline is adapted from the supplied CodePen JavaScript: background lines, Bézier curves, colored points and rectangles; randomized glyph typography, offsets, rotation, shear and blur; foreground lines and circles; pixel-level sinusoidal coordinate remapping; and global filters. Seeded random streams and a distortion parameter were added. The previously undefined `#wavy` CSS filter is omitted; the original pixel-wave stage remains. Final filters are baked into Canvas where supported, rather than applied only through CSS, so downloaded PNGs include the rendered effects. Glyph anchoring was centered and the logical 300 × 100 canvas remains fixed during viewport changes. An optional symbol keyboard provides another input method.

Identical seeds reproduce the stimulus parameters. Pixel equality is expected only in the same rendering environment; system fonts, Canvas filter support and rasterization may differ. Distortion changes several factors together, so this is not an isolated estimate of the effect of any one factor. Script complexity and familiarity are confounds. The intensity scale is a design parameter, not a calibrated difficulty scale.

## Distortion anatomy

![Distortion anatomy](docs/methodology.png)

The Methodology page renders six actual intermediate Canvas states from a separate demonstration seed. Seven independently adjustable parameters control geometry, background, foreground, pixel displacement, glyph blur, color and the final filter. These controls are exploratory: they do not change the laboratory trials or appear in exported observations. The laboratory retains a single combined distortion value to keep the existing pilot matrix interpretable.

## About

![About — White Research Gallery, v2.1.0](docs/about.png)

© 2026 Yu-Chien Kuei / KUEIARTS / Xenoesis Lab

## Repository

```text
index.html          Standalone build, GitHub Pages entry point
codepen/html.html   HTML panel
codepen/style.css   CSS panel
codepen/script.js   JS panel: deterministic engine, original rendering, interactions
build.cjs           Builds the standalone page
package.json        Test and build commands
tests/              Engine tests and optional Chromium browser smoke test
docs/               Protocol, interface captures, validation notes
```

## Ethics and limitations

This is an artistic research prototype, **not a production CAPTCHA or authentication mechanism**. Answers and seeds are accessible in client-side code. It does not infer nationality, ethnicity, humanity, or an individual's language proficiency. Do not use it to exclude people from real services. Formal participant research requires appropriate consent and institutional review when applicable. The tool does not collect personal identifiers or upload observations; exported files may contain transcriptions and model names entered by the operator. Use synthetic examples in public repositories.

## Attribution and release

Original artwork and CodePen source: Yu-Chien Kuei. This draft extension was developed with AI-assisted coding from the artist-supplied HTML, CSS and JavaScript. Review the rendering decisions and research framing before publishing. The GitHub repository uses the MIT License selected by the artist. This update archive does not replace the repository’s existing LICENSE or .gitignore.
