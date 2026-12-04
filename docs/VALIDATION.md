# Validation

- Node engine suite: 9 tests passed.
- Chromium smoke test: wrong/correct answers, success/back screen, research entry/exit, same-seed pixel repeatability within test environment, different distortion, script switching, paired scoring, PNG and CSV download, 24-image ZIP and archive integrity, mobile width, and no uncaught JavaScript page errors.
- The browser was loaded using Playwright `set_content` because this environment blocks navigation to local files and test domains. The test injects a deterministic random seed for repeatable testing. Its model and human answers are synthetic test inputs only, not research observations.
- Actual GitHub Pages and CodePen deployments, Safari, and real participant/model studies have not been verified.

Run the optional browser test with Python Playwright installed and Chromium available (`CHROMIUM_PATH` defaults to `/usr/bin/chromium`): `python tests/browser_smoke.py`.
