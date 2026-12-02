const { test, expect } = require("@playwright/test");
const { launchPage, snap, clickIfVisible, notTriggered, DESKTOP, MOBILE } = require("../utils/helpers");

// Verified on the live site: the only carousel is the "orbit slider" on /mechanism-of-action
// (the home page has none). It has 3 slides, does not autoplay, and "next" is the right button.
const url = "https://www.baxfendyhcp.com/mechanism-of-action";

const slider = (page) => page.locator(".orbit-slider");
const nextButton = (page) => page.locator(".orbit-slider button.control-btn.right");
const activeSlide = (page) => page.locator(".orbit-slider .orbit-item.active");

for (const device of [{ name: "desktop", ...DESKTOP }, { name: "mobile", ...MOBILE }]) {
  test(`Carousel - ${device.name}`, async () => {
    const { browser, page } = await launchPage(url, { viewport: device.viewport });
    try {
      await slider(page).scrollIntoViewIfNeeded();
      await expect(activeSlide(page)).toBeVisible();
      await snap(page, "Baxfendy - Carousel Slide 1", device);

      for (const slideNumber of [2, 3]) {
        const previousText = await activeSlide(page).innerText();
        const clicked = await clickIfVisible(nextButton(page), `Carousel next (slide ${slideNumber})`);
        if (clicked) {
          // Wait until the active slide really changed instead of using a fixed delay.
          await expect(activeSlide(page)).not.toHaveText(previousText);
          await snap(page, `Baxfendy - Carousel Slide ${slideNumber}`, device);
        } else {
          if (!notTriggered(test, `Carousel next button not clicked for slide ${slideNumber}`)) return;
          // Only snapshot once: a second "(not triggered)" shot would duplicate the first one.
          await snap(page, `Baxfendy - Carousel Slide ${slideNumber} (not triggered)`, device);
          break;
        }
      }
    } finally {
      await browser.close();
    }
  });
}