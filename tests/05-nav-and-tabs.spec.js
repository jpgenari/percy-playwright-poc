const { test } = require("@playwright/test");
const launchPage = require("../utils/helpers");
const percySnapshot = require("@percy/playwright");

const url = "https://www.baxfendyhcp.com/mechanism-of-action";

async function clickIfVisible(locator, label, hoverFirst = false) {
  for (let index = 0; index < await locator.count(); index += 1) {
    const target = locator.nth(index);
    if (!(await target.isVisible().catch(() => false))) continue;

    try {
      if (hoverFirst) await target.hover();
      await target.click();
      console.log(`${label}: clicked.`);
      return true;
    } catch (error) {
      console.log(`${label}: interaction failed; continuing (${error.message}).`);
      return false;
    }
  }

  console.log(`${label}: not found or not visible; continuing.`);
  return false;
}

test("Baxfendy - nav and tabs visual snapshots", async () => {
  const { browser, page } = await launchPage(url);

  try {
    await clickIfVisible(page.getByRole("button", { name: "Open main menu" }), "Main menu");
    await page.waitForTimeout(300);

    await clickIfVisible(
      page.locator('a.cmp-navigation__item-link[title="EXPLORE BAXFENDY"]'),
      "EXPLORE BAXFENDY navigation menu",
      true
    );
    await page.waitForTimeout(300);
    await percySnapshot(page, "Baxfendy - Navigation Menu Open");

    const tabs = page.locator('[role="tab"]');
    const tabCount = await tabs.count();
    if (tabCount === 0) console.log("Tabs: no [role=tab] controls found; continuing with snapshots.");

    for (const index of [0, 1]) {
      const tab = tabs.nth(index);
      if (index >= tabCount || !(await tab.isVisible().catch(() => false))) {
        console.log(`Tab ${index + 1}: not found or not visible; continuing.`);
      } else {
        try {
          await tab.click();
          console.log(`Tab ${index + 1}: clicked.`);
        } catch (error) {
          console.log(`Tab ${index + 1}: click failed; continuing (${error.message}).`);
        }
      }

      await page.waitForTimeout(250);
      await percySnapshot(page, `Baxfendy - Tab ${index + 1} Active`);
    }
  } finally {
    await browser.close();
  }
});