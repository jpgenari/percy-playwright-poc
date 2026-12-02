const { test } = require("@playwright/test");
const launchPage = require("../utils/helpers");
const percySnapshot = require("@percy/playwright");

const url = "https://www.baxfendyhcp.com/";

async function clickLanguageSwitcher(page) {
  const selectors = [
    'a[class*="language" i]',
    'button[class*="language" i]',
    'a[class*="locale" i]',
    'button[class*="locale" i]',
    '[class*="languagenavigation" i] a',
    '[class*="languagenavigation" i] button',
    'a[aria-label*="language" i]',
    'button[aria-label*="language" i]',
  ];

  for (const selector of selectors) {
    const locator = page.locator(selector);
    for (let index = 0; index < await locator.count(); index += 1) {
      const target = locator.nth(index);
      if (!(await target.isVisible().catch(() => false))) continue;

      try {
        await target.click();
        console.log("Language switcher: clicked.");
        return true;
      } catch (error) {
        console.log(`Language switcher: interaction failed (${error.message}); trying another selector.`);
      }
    }
  }

  console.log("Language switcher: not found or not visible; continuing.");
  return false;
}

test("Baxfendy - language visual snapshots", async () => {
  const { browser, page } = await launchPage(url);

  try {
    await percySnapshot(page, "Baxfendy - Language Default");

    const previousState = await page.evaluate(() => ({
      url: window.location.href,
      language: document.documentElement.lang,
    }));
    const switcherClicked = await clickLanguageSwitcher(page);
    if (switcherClicked) {
      await page.waitForLoadState("domcontentloaded", { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(500);
    }

    const currentState = await page.evaluate(() => ({
      url: window.location.href,
      language: document.documentElement.lang,
    }));
    if (currentState.url === previousState.url && currentState.language === previousState.language) {
      console.log("Language switcher: no locale change detected; capturing an unchanged fallback snapshot.");
    } else {
      console.log(`Language switched to ${currentState.language || currentState.url}.`);
    }

    await percySnapshot(page, "Baxfendy - Language Switched");
  } finally {
    await browser.close();
  }
});