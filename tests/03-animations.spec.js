const { test } = require("@playwright/test");
const { launchPage, snap, DESKTOP, MOBILE } = require("../utils/helpers");

const url = "https://www.baxfendyhcp.com/mechanism-of-action";

async function scrollThroughPage(page) {
  // Scroll in steps so scroll-reveal animations get triggered, then come back to the top.
  const pageHeight = await page.evaluate(() => document.body.scrollHeight);
  for (let scrollY = 0; scrollY < pageHeight; scrollY += 300) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), scrollY);
    await page.waitForTimeout(200);
  }
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await page.waitForFunction(() => window.scrollY === 0);
}

async function waitForAnimationsToFinish(page) {
  // Wait until no CSS/Web animation is still running and the page height stopped changing.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
  let lastHeight = -1;
  for (let i = 0; i < 10; i += 1) {
    const height = await page.evaluate(() => document.body.scrollHeight);
    if (height === lastHeight) return;
    lastHeight = height;
    await page.waitForTimeout(300);
  }
}

for (const device of [{ name: "desktop", ...DESKTOP }, { name: "mobile", ...MOBILE }]) {
  test(`Animations - ${device.name}`, async () => {
    const { browser, page } = await launchPage(url, { viewport: device.viewport });
    try {
      await scrollThroughPage(page);
      await waitForAnimationsToFinish(page);
      await snap(page, "Baxfendy - MOA Full Animations", device);
    } finally {
      await browser.close();
    }
  });
}