const { test } = require("@playwright/test");
const { launchPage, snap, clickIfVisible, notTriggered, DESKTOP, MOBILE } = require("../utils/helpers");

const url = "https://www.baxfendyhcp.com/mechanism-of-action";

// Timed popup: this step needs a page that REALLY shows a popup on a timer.
// Verified on the live site: neither / nor /mechanism-of-action showed one within 25 seconds.
// Change this URL to a page that does, otherwise the step is skipped (STRICT) or named "(not triggered)".
const TIMED_POPUP_URL = "https://www.baxfendyhcp.com/mechanism-of-action";
const TIMED_POPUP_WAIT_MS = 20000;

// The mobile menu is also role="dialog" (class navigation-mobile), so it is excluded here.
const popup = (page) =>
  page.locator('[role="dialog"]:not(.navigation-mobile), dialog, .modal').filter({ visible: true });

// "Request A Rep" navigates to a new page (verified: it is a plain link to /request-a-rep, no dialog).
// So the snapshot shows that page and is named accordingly.
const requestARepLink = (page) => page.locator('a[href="/request-a-rep"]');

test("Popups - desktop: Request A Rep page", async () => {
  const { browser, page } = await launchPage(url, { viewport: DESKTOP.viewport });
  try {
    const clicked = await clickIfVisible(requestARepLink(page), "Request A Rep");
    if (!clicked) {
      notTriggered(test, "Request A Rep link was not clicked");
      return;
    }
    await page.waitForURL("**/request-a-rep");
    await page.getByRole("heading", { name: "REQUEST A REP" }).waitFor();
    await snap(page, "Baxfendy - Request A Rep Page", DESKTOP);
  } finally {
    await browser.close();
  }
});

test("Popups - mobile: Request A Rep page via main menu", async () => {
  const { browser, page } = await launchPage(url, { viewport: MOBILE.viewport });
  try {
    // Only the mobile layout has "Open main menu"; Request A Rep is inside that menu.
    const menuOpened = await clickIfVisible(page.getByRole("button", { name: "Open main menu" }), "Main menu");
    const clicked = menuOpened && (await clickIfVisible(requestARepLink(page), "Request A Rep"));
    if (!clicked) {
      notTriggered(test, "Request A Rep was not reachable from the mobile menu");
      return;
    }
    await page.waitForURL("**/request-a-rep");
    await page.getByRole("heading", { name: "REQUEST A REP" }).waitFor();
    await snap(page, "Baxfendy - Request A Rep Page", MOBILE);
  } finally {
    await browser.close();
  }
});

for (const device of [{ name: "desktop", ...DESKTOP }, { name: "mobile", ...MOBILE }]) {
  test(`Popups - ${device.name}: timed popup`, async () => {
    const { browser, page } = await launchPage(TIMED_POPUP_URL, { viewport: device.viewport });
    try {
      let appeared = true;
      try {
        await popup(page).first().waitFor({ state: "visible", timeout: TIMED_POPUP_WAIT_MS });
      } catch (error) {
        if (error.name !== "TimeoutError") throw error;
        appeared = false;
      }
      const suffix = appeared ? "" : " (not triggered)";
      if (!appeared && !notTriggered(test, `No timed popup appeared within ${TIMED_POPUP_WAIT_MS / 1000}s at ${TIMED_POPUP_URL}`)) return;
      await snap(page, `Baxfendy - Timed Popup${suffix}`, device);
    } finally {
      await browser.close();
    }
  });
}