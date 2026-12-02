const { test } = require("@playwright/test");
const launchPage = require("../utils/helpers");
const percySnapshot = require("@percy/playwright");

const url = "https://www.baxfendyhcp.com/mechanism-of-action";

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

test("Baxfendy - accordion visual snapshots", async () => {
  const { browser, page } = await launchPage(url);

  try {
    await percySnapshot(page, "Baxfendy - Accordion Collapsed");

    await clickIfVisible(
      page.locator("a.cmp-highlightinfov2__button").last(),
      "IMPORTANT SAFETY INFORMATION expand toggle"
    );
    await page.waitForTimeout(600);
    await percySnapshot(page, "Baxfendy - Accordion Expanded");
  } finally {
    await browser.close();
  }
});