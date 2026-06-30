import { chromium } from "playwright";

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:5173", { waitUntil: "networkidle", timeout: 15000 });

  // Enable student mode
  const custBtn = page.locator('button[aria-label*="Customize"]');
  if ((await custBtn.count()) > 0) {
    const pressed = await custBtn.first().getAttribute("aria-pressed");
    if (pressed === "false") {
      await custBtn.first().click();
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  // Check hamburger at different sizes
  for (const w of [1440, 1024, 768, 640]) {
    await page.setViewportSize({ width: w, height: 900 });
    await new Promise((r) => setTimeout(r, 500));
    const openMenu = page.locator('button[aria-label="Open menu"]');
    const closeMenu = page.locator('button[aria-label="Close menu"]');
    const openCount = await openMenu.count();
    const closeCount = await closeMenu.count();
    console.log(`Width=${w}: openMenu=${openCount}, closeMenu=${closeCount}`);
    if (openCount > 0) {
      const visible = await openMenu.first().isVisible();
      console.log(`  openMenu visible=${visible}`);
    }
    if (closeCount > 0) {
      const visible = await closeMenu.first().isVisible();
      console.log(`  closeMenu visible=${visible}`);
    }

    // Also dump all buttons with their aria-labels
    const menuBtns = await page.evaluate(() => {
      const all = document.querySelectorAll("button");
      return Array.from(all).map(b => ({ text: b.textContent?.trim()?.slice(0, 40), label: b.getAttribute("aria-label"), cls: b.className.slice(0, 60) })).filter(b => b.label?.includes("menu") || b.text?.includes("☰") || b.text === "");
    });
    if (menuBtns.length > 0) console.log(`  menu-like buttons:`, JSON.stringify(menuBtns));
  }

  await browser.close();
})();
