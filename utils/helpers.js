// Shared helpers for all specs.
//
// IMPORTANT: tests launch their OWN browser here (chromium.launch), so the viewport/device
// settings in playwright.config.js do NOT apply. Configure viewport and locale in this file
// (the launchPage options below), and widths per snapshot through snap().
//
// Environment variables:
//   HEADED=1   show the browser window (default: headless)
//   STRICT=0   take "(not triggered)" snapshots instead of skipping when an interaction
//              did not happen (default: strict, the test is skipped)
const { chromium } = require("playwright");
const percySnapshot = require("@percy/playwright");

const STRICT = process.env.STRICT !== "0";
const HEADED = process.env.HEADED === "1";

const DESKTOP = { viewport: { width: 1280, height: 800 }, widths: [1280] };
const MOBILE = { viewport: { width: 375, height: 812 }, widths: [375] };

// Injected into every Percy snapshot: hides the cookie banner and disables animations.
const percyCSS = `
  #CookieReportsBannerAZ, #CookieReportsPanel, #CookieReportsOverlay,
  [id*="onetrust" i], [id*="chat" i], [class*="chat-widget" i] { display: none !important; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
`;

async function acceptCookies(page) {
  // The banner is on the main frame (not an iframe) and only appears on the first page load.
  const acceptAll = page.getByRole("button", { name: "Accept All" });
  try {
    await acceptAll.waitFor({ state: "visible", timeout: 3000 });
  } catch (error) {
    if (error.name !== "TimeoutError") throw error;
    console.log("Cookie banner: not found, continuing.");
    return;
  }
  await acceptAll.click();
  await acceptAll.waitFor({ state: "hidden", timeout: 5000 });
  console.log("Cookie banner: accepted.");
}

async function launchPage(url, { viewport = { width: 1280, height: 800 }, locale = "en-GB" } = {}) {
  const browser = await chromium.launch({ headless: !HEADED });
  try {
    const context = await browser.newContext({ viewport, locale });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await acceptCookies(page);
    return { browser, page };
  } catch (error) {
    await browser.close();
    throw error;
  }
}

// Takes a Percy snapshot with the shared CSS. widths: [1280] for desktop, [375] for mobile.
async function snap(page, name, { widths }) {
  await percySnapshot(page, name, { widths, percyCSS });
}

// Clicks the first visible match. Returns true if clicked, false otherwise (and logs why).
async function clickIfVisible(locator, label, { hoverFirst = false } = {}) {
  const count = await locator.count();
  for (let index = 0; index < count; index += 1) {
    const target = locator.nth(index);
    if (!(await target.isVisible().catch(() => false))) continue;
    try {
      if (hoverFirst) await target.hover();
      await target.click();
      console.log(`${label}: clicked.`);
      return true;
    } catch (error) {
      console.log(`${label}: click failed (${error.message.split("\n")[0]}).`);
      return false;
    }
  }
  console.log(`${label}: not found or not visible.`);
  return false;
}

// Call when an interaction a snapshot depends on did not happen.
// Strict (default): skips the test. STRICT=0: returns true so the caller snapshots "<name> (not triggered)".
function notTriggered(test, reason) {
  console.log(`NOT TRIGGERED: ${reason}`);
  if (STRICT) test.skip(true, reason);
  return !STRICT;
}

module.exports = { launchPage, snap, clickIfVisible, notTriggered, percyCSS, STRICT, DESKTOP, MOBILE };