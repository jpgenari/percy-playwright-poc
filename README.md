# Baxfendy Playwright + Percy Visual Testing

Captures Percy visual snapshots of [baxfendyhcp.com](https://www.baxfendyhcp.com/) with Playwright at three widths: **375px** (mobile), **1280px** and **1440px** (desktop). 1440px matches the Figma design frames.

## Project Structure

```text
.
├── .github/workflows/percy.yml   # GitHub Actions CI
├── .env.example                  # Placeholder values only; copy to .env (git-ignored)
├── .percy.yml                    # Percy v2 config (default widths [375, 1280, 1440])
├── playwright.config.js          # Runner config (timeouts, reporter)
├── tests/                        # 01-accordion ... 06-language specs
└── utils/helpers.js              # Browser launch, viewports, snap(), shared helpers
```

## Setup (Windows Command Prompt first)

```bat
git clone https://github.com/jpgenari/percy-playwright-poc.git
cd percy-playwright-poc
npm install
npx playwright install chromium
```

Requires Node.js 20 or later.

## Run

Windows Command Prompt:

```bat
set PERCY_TOKEN=your-percy-project-token
set NODE_EXTRA_CA_CERTS=C:\path\to\corporate-root-cert.pem
npx percy exec -- npx playwright test
```

PowerShell: `$env:PERCY_TOKEN = "..."` and `$env:NODE_EXTRA_CA_CERTS = "..."`. macOS/Linux: `export PERCY_TOKEN=...`.

`NODE_EXTRA_CA_CERTS` is only needed behind a corporate proxy that re-signs HTTPS traffic. Never put a real token in any file; `.env.example` only holds placeholders.

Other commands: `npm run test:percy` (same as above), `npm run test:percy:single` (accordion only), `npm test` (no Percy, snapshots skipped), `npm run lint`.

### STRICT and HEADED

| Variable | Effect |
| --- | --- |
| `STRICT` (default on) | If an interaction a snapshot depends on did not happen (control missing, popup never appeared), the test is **skipped** with a reason. Nothing is snapshotted, so a Percy build never contains a state that was not really reached. |
| `STRICT=0` | Takes the snapshot anyway with ` (not triggered)` added to its name, so it is easy to spot. |
| `HEADED=1` | Shows the browser window, useful for debugging. |

Windows: `set STRICT=0` / `set HEADED=1` before the command.

## Viewports and widths

Tests launch their **own** browser, so viewport and device settings in `playwright.config.js` do **not** apply. Everything is in `utils/helpers.js`:

- Constants: `DESKTOP_WIDTHS = [1280, 1440]`, `MOBILE_WIDTHS = [375]`, `FIGMA_WIDTH = 1440`. Change widths there, not in the specs.
- `DESKTOP` runs the browser at **1440x900** (the Figma width) and snapshots `[1280, 1440]`; `MOBILE` runs at 375x812 and snapshots `[375]`.
- `launchPage(url, { viewport, locale })` creates the page (default 1440x900, `en-GB`).
- `snap(page, name, { widths })` takes the Percy snapshot with a shared `percyCSS` that hides the cookie banner and disables animations and transitions.

Each flow runs once per viewport, so mobile-only controls (the "Open main menu" button) are only used in mobile tests.

### Why desktop uses responsive capture

The site's layout is **not** identical at 1280 and 1440: CSS breakpoints at 1438/1439/1440px change the navigation font size (17.8px to 20px) and container widths, and on `/request-a-rep` which ISI block is shown. One DOM re-rendered at both widths would hide that. So for snapshots with more than one width, `snap()` turns on Percy's `responsiveSnapshotCapture`: the page is resized to 1280 and then 1440, the DOM is captured at each width, and the browser is put back to 1440. This applies to every desktop snapshot. Mobile has a single width and needs no resize.

Do **not** enable `percy.defer-uploads` in `.percy.yml`: the Percy SDK switches responsive capture off when uploads are deferred.

### Widths, Figma and Percy usage

- A Figma frame maps to a Percy snapshot only when the **frame width equals a captured width**: use 1440 and 375 frames (a 1280 frame maps to the 1280 capture).
- **Each width is a separate screenshot** counted towards Percy usage. Desktop snapshots use 2 screenshots each and mobile 1, so only add widths you need.

## What the site actually has (verified at 1280, 1440 and 375 widths)

| Area | Finding | How the specs handle it |
| --- | --- | --- |
| Cookie banner | "Accept All" button on the main frame (not an iframe) | Accepted in `launchPage` |
| Safety information | One toggle, `a.cmp-highlightinfov2__button`; opening adds the `expand` class | Waits for `expand` before the Expanded snapshot |
| Carousel | Only on `/mechanism-of-action` (the "orbit slider", 3 slides, no autoplay); none on the home page | Waits for the active slide text to change after each "next" |
| Request A Rep | A plain link to `/request-a-rep`; it **navigates**, no popup | Snapshot is named "Request A Rep Page" |
| Timed popup | None appeared within 25 s on `/` or `/mechanism-of-action` | Skipped in strict mode; set `TIMED_POPUP_URL` in `04-popups.spec.js` |
| EXPLORE BAXFENDY | Dropdown (EFFICACY, SAFETY, DOSING) shows on hover only | Hover without clicking, then add the site's `hover-effect` class, because Percy does not keep `:hover` |
| Mobile menu | "Open main menu" button; menu gets the `open` class | Mobile test only |
| Tabs | No `[role="tab"]` anywhere | Tabs test skipped until `TABS_URL` is set in `05-nav-and-tabs.spec.js` |
| Language switcher | None; no hreflang alternates | Locales are tested by URL via `LOCALE_URLS` |

## Adding pages and locale URLs

- **Locales:** add entries to `LOCALE_URLS` at the top of `tests/06-language.spec.js`, for example `{ name: "es-US", url: "https://..." }`. Only add URLs that exist. Each entry is snapshotted as `Baxfendy - Home - <name>` on desktop and mobile.
- **New pages:** copy a spec, change `url`, keep the `for (const device of [DESKTOP, MOBILE])` loop, and call `snap(page, "<unique name>", device)`.
- **Widths:** edit `DESKTOP_WIDTHS` / `MOBILE_WIDTHS` in `utils/helpers.js` (up to 10 per snapshot) and keep the `.percy.yml` default widths in sync.

## Snapshot names must stay the same

Percy matches snapshots to baselines (and to Figma frames) by **exact name and width**. Do not rename snapshots between runs.

| Spec | Snapshot names (width) |
| --- | --- |
| `01-accordion` | `Baxfendy - Accordion Collapsed`, `Baxfendy - Accordion Expanded` (1280, 1440 and 375) |
| `02-carousel` | `Baxfendy - Carousel Slide 1`, `... Slide 2`, `... Slide 3` (1280, 1440 and 375) |
| `03-animations` | `Baxfendy - MOA Full Animations` (1280, 1440 and 375) |
| `04-popups` | `Baxfendy - Request A Rep Page` (1280, 1440 and 375); `Baxfendy - Timed Popup` (only when a popup appears) |
| `05-nav-and-tabs` | `Baxfendy - Navigation Menu Open` (1280 and 1440 hover dropdown; 375 open menu); `Baxfendy - Tab 1 Active`, `Tab 2 Active` (only once `TABS_URL` is set) |
| `06-language` | `Baxfendy - Home - <name>` per `LOCALE_URLS` entry (1280, 1440 and 375) |

The previous names `Baxfendy - Manual Click Popup` and `Baxfendy - Language Default/Switched` are no longer produced: the "popup" was really a page navigation and there is no language switcher, so those snapshots only ever showed the unchanged page. Existing Percy baselines for them will show as removed.

## CI: GitHub Actions

`.github/workflows/percy.yml` installs Node 20, runs `npm ci` and `npx playwright install --with-deps chromium`, then `npm run test:percy` with `PERCY_TOKEN` from the repository secret. Add the secret under **Settings, Secrets and variables, Actions, New repository secret** named `PERCY_TOKEN`.

## Visual review and Figma comparison

1. **Baseline regression:** `npm run test:percy` compares the new build with the latest Approved build on the same branch at each width. Review and approve diffs in Percy.
2. **Design vs code (Figma):** follow the [official Percy Figma guide](https://www.browserstack.com/docs/percy/visual-testing-workflows/figma/configuration). Use Compare with Figma with a single-frame URL (`?node-id=...`) to avoid Figma API rate limits. Frame widths (1440 desktop, 375 mobile) and names must match the snapshot names above exactly. Approve the Figma build, then run the tests against it.