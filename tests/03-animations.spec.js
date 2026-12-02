const { test } = require("@playwright/test");
const launchPage = require("../utils/helpers");
const percySnapshot = require("@percy/playwright");

const url = "https://www.baxfendyhcp.com/mechanism-of-action";

test("Baxfendy - animations visual snapshots", async () => {
  const { browser, page } = await launchPage(url);

  try {
    const pageHeight = await page.evaluate(() => document.body.scrollHeight);

    for (let scrollY = 0; scrollY < pageHeight; scrollY += 300) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), scrollY);
      await page.waitForTimeout(200);
    }

    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    await page.waitForTimeout(500);

    await percySnapshot(page, "Baxfendy - MOA Full Animations");
  } finally {
    await browser.close();
  }
});