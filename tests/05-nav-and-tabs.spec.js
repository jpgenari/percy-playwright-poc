const { test, expect } = require("@playwright/test");
const { launchPage, snap, clickIfVisible, notTriggered, DESKTOP, MOBILE } = require("../utils/helpers");
const MOBILE_WIDTH = MOBILE.viewport.width;

const url = "https://www.baxfendyhcp.com/mechanism-of-action";

// Verified on the live site (desktop): the "EXPLORE BAXFENDY" dropdown items (EFFICACY, SAFETY, DOSING)
// are hidden until you hover the item. Percy re-renders the DOM and does NOT keep :hover, so for the
// snapshot we also add the "hover-effect" class, which the site itself adds when the item is clicked.
const exploreLink = (page) => page.locator('a.cmp-navigation__item-link[title="EXPLORE BAXFENDY"]');
const exploreItem = (page) => exploreLink(page).locator("xpath=ancestor::li[1]");
const exploreDropdownLink = (page) => exploreItem(page).locator("ul.cmp-navigation__dropdownmenu a", { hasText: "EFFICACY" });

// Verified on the live site (mobile): the menu is .navigation-mobile and gets the "open" class.
const mobileMenu = (page) => page.locator(".navigation-mobile");

test("Navigation - desktop: EXPLORE BAXFENDY dropdown", async () => {
  const { browser, page } = await launchPage(url, { viewport: DESKTOP.viewport });
  try {
    await exploreLink(page).hover(); // hover only, no click
    await expect(exploreDropdownLink(page)).toBeVisible();
    // Keep the dropdown open in Percy's re-rendered DOM (it has no :hover state).
    await exploreItem(page).evaluate((li) => li.classList.add("hover-effect"));
    await snap(page, "Baxfendy - Navigation Menu Open", DESKTOP);
  } finally {
    await browser.close();
  }
});

test("Navigation - mobile: main menu open", async () => {
  const { browser, page } = await launchPage(url, { viewport: MOBILE.viewport });
  try {
    const opened = await clickIfVisible(page.getByRole("button", { name: "Open main menu" }), "Main menu");
    if (!opened) {
      notTriggered(test, "Main menu button was not clicked");
      return;
    }
    await expect(mobileMenu(page)).toHaveClass(/\bopen\b/);
    await expect(page.getByRole("button", { name: "Close main menu" })).toBeVisible();
    // Menu slides in with a transition; wait until it has its final size.
    await expect.poll(async () => (await mobileMenu(page).boundingBox()).width).toBe(MOBILE_WIDTH);
    await snap(page, "Baxfendy - Navigation Menu Open", MOBILE);
  } finally {
    await browser.close();
  }
});

// Tabs: verified that neither / nor /mechanism-of-action has any [role="tab"] element,
// so there is nothing to click. Skipped in strict mode; STRICT=0 does NOT take a tab snapshot,
// because it would duplicate an earlier state under a different name.
// TODO (customer): once a page with real tabs exists, set TABS_URL and enable this test.
const TABS_URL = null;

test("Tabs - desktop: tab 2 active", async () => {
  test.skip(!TABS_URL, "No page with [role=tab] elements exists on the site (verified on / and /mechanism-of-action).");
  const { browser, page } = await launchPage(TABS_URL, { viewport: DESKTOP.viewport });
  try {
    const tabs = page.getByRole("tab");
    await expect(tabs.first()).toBeVisible();
    await snap(page, "Baxfendy - Tab 1 Active", DESKTOP);
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await snap(page, "Baxfendy - Tab 2 Active", DESKTOP);
  } finally {
    await browser.close();
  }
});