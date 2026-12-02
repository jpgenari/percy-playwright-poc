const { test, expect } = require("@playwright/test");
const { launchPage, snap, clickIfVisible, notTriggered, DESKTOP, MOBILE } = require("../utils/helpers");

const url = "https://www.baxfendyhcp.com/mechanism-of-action";

// Verified on the live site: one toggle, and the ISI root gets the "expand" class when opened.
const isiToggle = (page) => page.locator("a.cmp-highlightinfov2__button");
const isiRoot = (page) => page.locator(".cmp-highlightinfov2");

for (const device of [{ name: "desktop", ...DESKTOP }, { name: "mobile", ...MOBILE }]) {
  test(`Accordion - ${device.name}`, async () => {
    const { browser, page } = await launchPage(url, { viewport: device.viewport });
    try {
      await snap(page, "Baxfendy - Accordion Collapsed", device);

      const clicked = await clickIfVisible(isiToggle(page), "ISI toggle");
      let suffix = "";
      if (clicked) {
        await expect(isiRoot(page)).toHaveClass(/\bexpand\b/);
      } else {
        if (!notTriggered(test, "ISI toggle was not clicked")) return;
        suffix = " (not triggered)";
      }
      await snap(page, `Baxfendy - Accordion Expanded${suffix}`, device);
    } finally {
      await browser.close();
    }
  });
}