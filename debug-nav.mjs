import { chromium } from "playwright";

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:5173", { waitUntil: "networkidle", timeout: 15000 });
  await new Promise((r) => setTimeout(r, 2000));

  // Dump all nav button texts
  const navBtns = await page.evaluate(() => {
    const nav = document.querySelector("nav");
    if (!nav) return "no nav found";
    const buttons = nav.querySelectorAll("button");
    return Array.from(buttons).map(b => ({
      text: b.textContent.trim(),
      current: b.getAttribute("aria-current")
    }));
  });
  console.log("Nav buttons:", JSON.stringify(navBtns, null, 2));

  // Dump all section IDs
  const sections = await page.evaluate(() => {
    const allDivs = document.querySelectorAll("div[id]");
    return Array.from(allDivs).map(d => d.id);
  });
  console.log("Section IDs:", JSON.stringify(sections, null, 2));

  // Dump footer buttons
  const footerBtns = await page.evaluate(() => {
    const footer = document.querySelector("footer");
    if (!footer) return "no footer";
    const buttons = footer.querySelectorAll("button");
    return Array.from(buttons).map(b => b.textContent.trim());
  });
  console.log("Footer buttons:", JSON.stringify(footerBtns, null, 2));

  // Dump all section labels in the sectionConfigs
  const sectionLabels = await page.evaluate(() => {
    const customBtn = document.querySelector('button[aria-label*="Customize"]');
    if (customBtn) {
      customBtn.click();
    }
    return "done";
  });

  // Dump GitHub and LinkedIn links
  const links = await page.evaluate(() => {
    const allLinks = document.querySelectorAll("a");
    return Array.from(allLinks).map(a => ({
      href: a.getAttribute("href"),
      text: a.textContent.trim().slice(0, 40)
    }));
  });
  console.log("All links:", JSON.stringify(links, null, 2));

  await browser.close();
})();
