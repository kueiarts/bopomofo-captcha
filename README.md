# Bopomofo CAPTCHA

**Cultural Legibility Lab**  
Yu-Chien Kuei / KUEIARTS / Xenoesis Lab · V2.1.0

[![Version: v2.1.0](https://img.shields.io/badge/version-v2.1.0-777777?style=flat)](docs/VALIDATION.md) [![Code: MIT](https://img.shields.io/badge/code-MIT-777777?style=flat)](LICENSE) [![Research: CC BY-NC 4.0](https://img.shields.io/badge/research-CC%20BY--NC%204.0-777777?style=flat)](RIGHTS.md)

[**Launch the artwork ↗**](https://kueiarts.github.io/bopomofo-captcha/) · [Research framework](docs/RESEARCH.md) · [Run locally](#run-locally)

Bopomofo CAPTCHA (注音異形驗證器) is an interactive artwork and browser-based experimental instrument for cultural legibility, deliberate misreading and machine recognition. Developed from the artist’s [original artwork](https://www.kueiarts.com/bopomofo) and CodePen, it appropriates an interface ordinarily used to distinguish humans from machines. In place of an ostensibly universal test, it introduces a writing system whose familiarity depends on cultural and educational experience. Successful transcription grants fictional entry into a Taiwanese “secret base”. The work asks how a learned ability to read can be mistaken for evidence of belonging.

Following the political separation across the Taiwan Strait in 1949, Taiwan and China developed different conventions for teaching Mandarin pronunciation. The People’s Republic of China adopted Hanyu Pinyin in 1958, while Taiwan continued to use Zhuyin in primary education. Over successive generations, a phonetic system originating in China acquired a distinctive cultural association with Taiwan. This historical divergence informs the work; recognising Zhuyin is not proof of Taiwanese identity. See the [research framework](docs/RESEARCH.md) for sources and context.

The interface is designed as a white research gallery: neutral surfaces isolate the coloured stimulus, restrained typography distinguishes interpretation from measurement, and a continuous editorial layout places the original artwork alongside its experimental extension. Version 2.1.0 builds on the 2.0.1 research edition. Its four principal spaces move from the experience of recognition to the examination of how recognition is produced and interpreted.

## 01 / Experience — Reading as belonging

![Experience with the four-symbol CAPTCHA and writing-system specimen](docs/original-mode.png)

The original interaction borrows the visual language of CAPTCHA: a distorted image, a transcription field and a binary judgement. The challenge uses four symbols drawn from the 37-symbol Bopomofo inventory, separated from ordinary words and sentences. The writing-system specimen situates the challenge within its broader notation system, while an optional symbol keyboard provides another input method.

A successful response triggers the original Chinese verdict and its fictional invitation into a Taiwanese cultural space. The classification is deliberately absurd. Recognition of a script cannot establish nationality, ethnicity, cultural membership or humanity. The work makes the assumptions behind this classification tangible through the act of reading.

The illustrated Experience uses the default 60% distortion. Version 2.1.0 limits the final filter to one and reduces its strength; this is a design adjustment, not an empirically calibrated difficulty threshold.

## 02 / Laboratory — Making recognition measurable

![Laboratory with an initial stimulus, experimental parameters and transcription controls](docs/research-mode.png)

**A comparable stimulus.** The Laboratory allows the operator to generate four-symbol Bopomofo or Latin challenges using reproducible seeds and a combined distortion setting from 0 to 100. The pilot protocol comprises 24 images: two scripts, four distortion settings and three replicates. The actual rendered Canvas image can be exported for presentation to a human reader or an external model. The interface does not call an AI service.

**Recording transcription.** Human responses and externally obtained model transcriptions are entered manually before revealing the answer. Model identity and version can be recorded alongside the response. Exact match and character error rate (Levenshtein distance divided by target length) describe transcription performance. The paired gap compares exact-match rates only on trials containing both responses. A skipped human response is excluded from the human denominator; explicit model non-response is scored as incorrect.

Observations can be exported as CSV, and the pilot image set can be exported for subsequent evaluation. Results are descriptive, remain local to the current tab and are lost on reload unless exported. The screenshot presents the initial interface without participant observations. No human–machine performance advantage is claimed. See the [experimental protocol](docs/PROTOCOL.md) for the trial structure and scoring rules.

## 03 / Methodology — Anatomy of distortion

![Six intermediate rendering states and the interactive distortion controls](docs/methodology.png)

**Distortion anatomy.** The Methodology page exposes six actual intermediate Canvas states from a separate demonstration seed. The initial specimen reads ㄇㄉㄈㄎ. Seven independently adjustable parameters control geometry, background, foreground, pixel displacement, glyph blur, colour and the final filter. The interface presents distortion as a sequence of material transformations rather than a single opaque difficulty setting.

**Rendering lineage.** The pipeline extends the original CodePen JavaScript, including background lines, Bézier curves, coloured points and rectangles, glyph typography and geometric deformation, foreground interference, sinusoidal pixel-coordinate remapping and global filters. Seeded random streams make stimulus parameters reproducible. The previously undefined `#wavy` CSS filter is omitted, while the original pixel-wave stage remains. Final filters are baked into Canvas where supported so that exported PNGs retain the rendered effects. The logical canvas remains 300 × 100 across viewport changes.

The anatomy controls are exploratory and do not alter Laboratory trials or appear in exported observations. Identical seeds reproduce stimulus parameters, but pixel equality is expected only within the same rendering environment. Font availability, rasterisation and Canvas filter support can affect the resulting image. The combined distortion scale does not isolate causal effects or provide a calibrated measure of difficulty.

## 04 / About — Three layers of cultural legibility

![Conceptual diagram distinguishing visual, linguistic and cultural recognition](docs/about.png)

The work distinguishes three levels of recognition: visual transcription of glyphs, linguistic recognition of a notation system, and interpretation of its situated cultural usage. Correct transcription does not necessarily imply understanding of a script’s cultural significance; an incorrect transcription does not demonstrate an absence of intelligence or cultural knowledge.

By reducing the challenge to four symbols, the instrument removes much of the lexical and semantic redundancy available in ordinary text. Research on CAPTCHA, its accessibility limitations and visual text recognition in multimodal models informs the inquiry without establishing a particular performance deficit for Zhuyin. The work proposes cultural legibility as an object of artistic research, not an attribute that can be inferred from a single answer. The diagram is conceptual; only visual transcription is directly scored by the current Laboratory.

The [research framework](docs/RESEARCH.md) and the artwork’s About page elaborate the historical and theoretical context, selected references and the independent practice behind the project.

## 05 / Mobile — Recognition across interfaces

<details>
<summary>Mobile interface</summary>

<img src="docs/mobile-mode.png" alt="Mobile Experience with title and CAPTCHA controls" width="390">

</details>

The responsive layout retains the original interaction while reorganising the editorial workspace for smaller screens. The fixed logical Canvas preserves the stimulus geometry, although display size, fonts and viewing conditions remain relevant to transcription performance. The mobile layout is a presentation adaptation, not evidence of equivalent perceptual difficulty across devices.

Documentation figures are captured from the v2.1.0 interface and focus on its principal research and interaction areas. They use the offline system-monospace fallback; the live interface optionally requests IBM Plex Mono.

## Run locally

Open `index.html` in a modern browser. No external JavaScript dependencies, API keys or runtime package installation are required. IBM Plex Mono is optionally loaded from Google Fonts, with a system-monospace fallback for offline use.

For development and validation, use Node.js:

```sh
npm test
node build.cjs
npm run check:build
```

`index.html` is the standalone build and GitHub Pages entry point. The editable HTML, CSS and JavaScript are in `codepen/`; `build.cjs` regenerates the standalone page. For CodePen, paste `codepen/html.html`, `codepen/style.css` and `codepen/script.js` into their respective panels. Do not paste the standalone page into a single panel or retain the previous inline script or Tailwind dependency. GitHub Pages publishes from the `main` branch and repository root.

## Research & reproducibility

- [Research framework and references](docs/RESEARCH.md)
- [Experimental protocol](docs/PROTOCOL.md)
- [Validation and limitations](docs/VALIDATION.md)
- [Original artwork](https://www.kueiarts.com/bopomofo)

The application is an artistic research prototype, **not a production CAPTCHA or authentication mechanism**. Answers and seeds remain accessible in client-side code. Script complexity, learned familiarity, glyph rendering, display conditions, model version and prompting are potential confounds. The pilot design is not a calibrated test of language proficiency, nationality, ethnicity or humanity. No participant dataset or empirical human–machine advantage is presented.

The tool does not upload observations or collect personal identifiers; exported files may contain transcriptions and model names supplied by the operator. Formal participant research requires appropriate consent and institutional review where applicable. Use synthetic examples in public repositories. See the protocol and validation documentation for reproducibility conditions and limits.

## Publication and rights

<a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/licenses/cc-by-nc-readme-v1-dark.svg"><img src="assets/licenses/cc-by-nc-readme-v1-light.svg" alt="CC BY-NC 4.0 — new research statement only" width="78" height="24"></picture></a>

The repository contains the browser application, research documentation and interface figures. No participant dataset is included. The software and associated documentation previously released under the [MIT License](LICENSE), including the v2.1.0 source snapshot, retain their existing permissions, including commercial use, modification and redistribution subject to the licence terms and preservation of the required notices. The designated original research statement in [`docs/RESEARCH.md`](docs/RESEARCH.md) is additionally offered under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). This permits non-commercial sharing and adaptation with appropriate attribution, a licence link and an indication of changes. The additional CC grant is limited to that research statement; it does not extend to software, other documentation, interface screenshots or conceptual diagrams, and does not revoke or restrict existing MIT permissions. Third-party fonts, marks and linked materials remain subject to their respective terms. No additional rights to external artwork, third-party contributions or participant-derived data outside the repository are granted by this notice. See [licensing & rights](RIGHTS.md) for the exact scope.

The research extension was developed with AI-assisted coding from the artist-supplied HTML, CSS and JavaScript.

## Author

Yu-Chien Kuei (桂語謙) / [KUEIARTS](https://www.kueiarts.com/) / Xenoesis Lab. Independent artistic research; no affiliation with or endorsement by MIT is implied.

Related project: [Nipple Color System](https://kueiarts.github.io/nipple-color-system/).

© 2026 Yu-Chien Kuei / KUEIARTS / Xenoesis Lab
