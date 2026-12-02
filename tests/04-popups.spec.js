const { test } = require("@playwright/test");
const launchPage = require("../utils/helpers");
const percySnapshot = require("@percy/playwright");

const url = "https://www.baxfendyhcp.com/mechanism-of-action";
const popupSelector = '[role="dialog"]:visible, dialog:visible, .modal:visible, [class*="popup" i]:visible';

async function clickIfVisible(locator, label) {
  for (let index = 0; index < await locator.count(); index += 1) {
    const target = locator.nth(index);
    if (!(await target.isVisible().catch(() => false))) continue;

    try {
      await target.click();
      console.log(`${label}: clicked.`);
      return true;
    } catch (error) {
      console.log(`${label}: click failed; continuing (${error.message}).`);
      return false;
    }
  }

  console.log(`${label}: not found or not visible; continuing.`);
  return false;
}

async function waitForPopup(page, timeout, label) {
  try {
    await page.waitForSelector(popupSelector, { state: "visible", timeout });
    console.log(`${label}: popup became visible.`);
    return true;
  } catch {
    console.log(`${label}: no popup appeared within ${timeout / 1000} seconds; continuing.`);
    return false;
  }
}

test("Baxfendy - popups visual snapshots", async () => {
  const { browser, page } = await launchPage(url);

  try {
    await clickIfVisible(page.getByRole("button", { name: "Open main menu" }), "Main menu");
    await page.waitForTimeout(300);
    await clickIfVisible(page.getByRole("link", { name: "Request A Rep" }), "Request A Rep");
    await waitForPopup(page, 5000, "Manual click");
    await percySnapshot(page, "Baxfendy - Manual Click Popup");

    await clickIfVisible(
      page.locator('button[aria-label="Close"], button.close, .modal-close, [class*="popup" i] button[aria-label*="close" i]'),
      "Popup close control"
    );

    await waitForPopup(page, 20000, "Timed popup");
    await percySnapshot(page, "Baxfendy - Timed Popup");
  } finally {
    await browser.close();
  }
});