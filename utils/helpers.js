const { chromium } = require("playwright");

module.exports = async function launchPage(url) {
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();
    await page.goto(url);

    const acceptAllButton = page.getByRole("button", { name: "Accept All" });
    let acceptAllVisible = true;
    try {
      await acceptAllButton.waitFor({ state: "visible", timeout: 5000 });
    } catch (error) {
      if (error.name !== "TimeoutError") {
        throw error;
      }
      acceptAllVisible = false;
    }

    if (acceptAllVisible) {
      await acceptAllButton.click();
      await acceptAllButton.waitFor({ state: "hidden", timeout: 5000 });
    }

    return { browser, page };
  } catch (error) {
    await browser.close();
    throw error;
  }
};