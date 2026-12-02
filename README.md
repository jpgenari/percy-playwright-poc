# Baxfendy Playwright + Percy Visual Testing

Captures visual snapshots of the Baxfendy healthcare professional site at [baxfendyhcp.com](https://www.baxfendyhcp.com/) with Playwright and compares them in Percy across responsive widths (375, 412, 768, 1280 and 1440px), matching the supplied Figma frames.

## Project Structure

```text
.
├── .github/workflows/percy.yml   # GitHub Actions CI workflow
├── .percy.yml                    # Percy v2 config (widths, minHeight, discovery)
├── playwright.config.js          # @playwright/test config (headless Chromium)
├── package.json                  # Dependencies and npm scripts
├── tests/
│   ├── 01-accordion.spec.js
│   ├── 02-carousel.spec.js
│   ├── 03-animations.spec.js
│   ├── 04-popups.spec.js
│   ├── 05-nav-and-tabs.spec.js
│   └── 06-language.spec.js
└── utils/helpers.js              # Launches Chromium, accepts the cookie banner
```

- `.percy.yml`: `version: 2`, `snapshot.widths: [375, 412, 768, 1280, 1440]` (375 iOS mobile, 412 Android mobile, 768 tablet, 1280 laptop, 1440 desktop), `snapshot.minHeight: 1024`, `discovery.networkIdleTimeout: 750`.
- `utils/helpers.js` launches headless Chromium, opens the URL and clicks “Accept All” when it appears.
- Specs call `percySnapshot(page, "<name>")` with no width override, so every snapshot inherits `snapshot.widths` from `.percy.yml`.

Some scenarios depend on controls being available on the target page. The carousel and language specs always emit their snapshot names, but log when a control or locale change is missing and capture an unchanged fallback instead. Confirm the site exposes those states before treating them as true interaction coverage.

## Setup

```sh
git clone <your-repo-url>
cd <your-repo-folder>
npm install            # or: npm ci
npx playwright install chromium
```

Requires Node.js 20 or later. Create a Percy project and copy its project token from Percy Project Settings. Never commit the token or put it in source files.

## Running Visual Tests

Set `PERCY_TOKEN` in the terminal session used to launch the tests.

macOS or Linux:

```sh
export PERCY_TOKEN="your-percy-project-token"
npm run test:percy
```

Windows PowerShell:

```powershell
$env:PERCY_TOKEN = "your-percy-project-token"
npm run test:percy
```

| Command | Purpose |
| --- | --- |
| `npm run test:percy` | Runs all specs through Percy (`percy exec -- playwright test`) |
| `npm run test:percy:single` | Runs only `tests/01-accordion.spec.js` through Percy |
| `npm test` | Runs Playwright without Percy (snapshots are skipped) |
| `npm run lint` | Syntax-checks all JavaScript files |

To run another spec: `npx percy exec -- npx playwright test tests/02-carousel.spec.js`. The Percy CLI prints the build URL after a successful run.

## CI: GitHub Actions

`.github/workflows/percy.yml` runs on pushes to `main`, pull requests and manual dispatch. It installs Node 20, runs `npm ci` and `npx playwright install --with-deps chromium`, then `npm run test:percy`.

1. Push the repository to GitHub.
2. Go to **Settings → Secrets and variables → Actions → New repository secret**.
3. Add a secret named `PERCY_TOKEN` with your Percy project token.
4. Push a commit or open a pull request, or use **Actions → Percy Visual Tests → Run workflow**.

## Adding More Widths & Real iOS / Android Devices

### Edit widths in one place

Widths live only in `.percy.yml`; no test script needs to change. Percy allows up to 10 widths per snapshot:

```yaml
snapshot:
  widths: [375, 390, 412, 768, 1280, 1440, 1920]   # added 390 (iPhone 14/15) and 1920 (Full HD)
```

Each width renders every snapshot once, so more widths means more snapshots in the build.

### Real iOS (Safari) and Android (Chrome) browsers

Percy renders the captured DOM in its own browsers. To add real mobile browsers, open **Percy Project Settings → Browsers / Mobile Devices** and enable iOS (Safari) and Android (Chrome) devices. Availability depends on your Percy plan, and the labels may change, so follow the current dashboard. No code change is needed; snapshots are then rendered on those browsers at the configured widths.

### Optional: Playwright device emulation

The DOM Percy receives is captured in Chromium, so if your site serves different markup to mobile user agents, emulate a device in `utils/helpers.js`:

```js
const { chromium, devices } = require("playwright");

// inside launchPage(url)
const context = await browser.newContext({ ...devices["iPhone 14"] }); // or devices["Pixel 7"]
const page = await context.newPage();
```

Keep this off unless you need user-agent-specific layouts. Percy still renders at the widths in `.percy.yml`, and a mobile-emulated capture would apply to every spec that uses the helper.

## Visual Review & Figma Comparison Workflow

Reviews happen in two steps.

### Step 1: Baseline regression comparison (manual / CI runs)

Running `npm run test:percy`, locally or via GitHub Actions, sends a build to Percy. Percy compares it with the latest **Approved** build on the same branch (the baseline) across all configured widths and mobile browsers, and flags unintended regressions. Review and approve the diffs in Percy; the approved build becomes the next baseline.

### Step 2: Design-vs-code comparison (Figma)

Use this to validate the live site against design mockups. See the [official BrowserStack Percy Figma configuration guide](https://www.browserstack.com/docs/percy/visual-testing-workflows/figma/configuration).

1. In Figma, install the Percy for Figma plugin and open the file containing the approved designs. Authenticate with a Percy Full-Access Token. Treat it as a secret; do not commit it.
2. Upload the frames to the Percy project used here. Frame widths must match your configured widths (for example `1280px`, `375px`, `412px`), and frame names must exactly match the snapshot names in the table below.
3. Use **Compare with Figma** with a single-frame selection URL (the one containing `?node-id=...`) rather than a whole file or page. This avoids Figma API rate limits.
4. Approve the uploaded Figma build in Percy so it can be used as the baseline.
5. Run `npm run test:percy` (or let CI run it) and compare the live Playwright build side-by-side with the approved Figma baseline.

Percy pairs Figma frames with live snapshots using **exact snapshot name matches** at each matching width. Keep Figma frame names identical to the names below.

| Spec | Target URL | Exact Percy snapshot names |
| --- | --- | --- |
| `tests/01-accordion.spec.js` | [https://www.baxfendyhcp.com/mechanism-of-action](https://www.baxfendyhcp.com/mechanism-of-action) | `Baxfendy - Accordion Collapsed`<br>`Baxfendy - Accordion Expanded` |
| `tests/02-carousel.spec.js` | [https://www.baxfendyhcp.com/](https://www.baxfendyhcp.com/) | `Baxfendy - Carousel Slide 1`<br>`Baxfendy - Carousel Slide 2`<br>`Baxfendy - Carousel Slide 3` |
| `tests/03-animations.spec.js` | [https://www.baxfendyhcp.com/mechanism-of-action](https://www.baxfendyhcp.com/mechanism-of-action) | `Baxfendy - MOA Full Animations` |
| `tests/04-popups.spec.js` | [https://www.baxfendyhcp.com/mechanism-of-action](https://www.baxfendyhcp.com/mechanism-of-action) | `Baxfendy - Manual Click Popup`<br>`Baxfendy - Timed Popup` |
| `tests/05-nav-and-tabs.spec.js` | [https://www.baxfendyhcp.com/mechanism-of-action](https://www.baxfendyhcp.com/mechanism-of-action) | `Baxfendy - Navigation Menu Open`<br>`Baxfendy - Tab 1 Active`<br>`Baxfendy - Tab 2 Active` |
| `tests/06-language.spec.js` | [https://www.baxfendyhcp.com/](https://www.baxfendyhcp.com/) | `Baxfendy - Language Default`<br>`Baxfendy - Language Switched` |

Percy token types and plugin steps can change over time; follow the current Percy dashboard and plugin prompts if their labels differ.