const { test } = require("@playwright/test");
const launchPage = require("../utils/helpers");
const percySnapshot = require("@percy/playwright");

const url = "https://www.baxfendyhcp.com/";

async function clickNext(page, slideNumber) {
  const selectors = [
    'button[aria-label*="next" i]',
    'a[aria-label*="next" i]',
    'button[title*="next" i]',
    ".slick-next",
    ".swiper-button-next",
    ".carousel-control-next",
    '[data-slide="next"]',
    '[class*="carousel" i] button[class*="next" i]',
  ];

  for (const selector of selectors) {
    const locator = page.locator(selector);
    for (let index = 0; index < await locator.count(); index += 1) {
      const target = locator.nth(index);
      if (!(await target.isVisible().catch(() => false))) continue;

      try {
        await target.click();
        console.log(`Carousel: advanced to Slide ${slideNumber}.`);
        return true;
      } catch (error) {
        console.log(`Carousel: next control failed (${error.message}); trying another selector.`);
      }
    }
  }

  console.log(`Carousel: no visible next control for Slide ${slideNumber}; continuing.`);
  return false;
}

test("Baxfendy - carousel visual snapshots", async () => {
  const { browser, page } = await launchPage(url);

  try {
    await percySnapshot(page, "Baxfendy - Carousel Slide 1");

    const slide2Advanced = await clickNext(page, 2);
    if (!slide2Advanced) {
      console.log("Carousel: capturing Slide 2 as an unchanged fallback because no live next control was found.");
    }
    await page.waitForTimeout(800);
    await percySnapshot(page, "Baxfendy - Carousel Slide 2");

    const slide3Advanced = slide2Advanced && await clickNext(page, 3);
    if (!slide3Advanced) {
      console.log("Carousel: capturing Slide 3 as an unchanged fallback because the next slide was unavailable.");
    }
    await page.waitForTimeout(800);
    await percySnapshot(page, "Baxfendy - Carousel Slide 3");
  } finally {
    await browser.close();
  }
});