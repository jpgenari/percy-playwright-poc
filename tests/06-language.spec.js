const { test } = require("@playwright/test");
const { launchPage, snap, DESKTOP, MOBILE } = require("../utils/helpers");

// Verified on the live site: there is NO language/locale switcher and no hreflang alternates.
// The ".languagenavigation" bar only holds links (Prescribing Information, ISI, Patient Site,
// Stay Informed, Medical Resources, Request A Rep). So each locale is tested by its own URL.
//
// TODO (customer): add your country/language URLs below. Only add URLs that really exist.
// "name" is used in the Percy snapshot name, so keep it stable between runs to keep baselines.
const LOCALE_URLS = [
  { name: "en-US", url: "https://www.baxfendyhcp.com/" },
  // { name: "es-US", url: "https://www.baxfendyhcp.com/es" },
];

for (const { name, url } of LOCALE_URLS) {
  for (const device of [{ name: "desktop", ...DESKTOP }, { name: "mobile", ...MOBILE }]) {
    test(`Language - ${name} - ${device.name}`, async () => {
      const { browser, page } = await launchPage(url, { viewport: device.viewport });
      try {
        await snap(page, `Baxfendy - Home - ${name}`, device);
      } finally {
        await browser.close();
      }
    });
  }
}