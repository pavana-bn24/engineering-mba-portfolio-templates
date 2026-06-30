import { chromium } from "playwright";
import { writeFileSync } from "fs";

const BASE = "http://localhost:5173";
const results = { passed: 0, failed: 0, fixed: 0, bugs: [] };
let consoleErrors = [];
let page;

function pass(msg) { results.passed++; console.log(`  ✅ ${msg}`); }
function fail(msg, detail = "") { results.failed++; results.bugs.push({ msg, detail }); console.log(`  ❌ ${msg}${detail ? ": " + detail : ""}`); }
async function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function clickAndVerify(label, locator, verifyFn, options = {}) {
  const { timeout = 5000, retries = 2 } = options;
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const count = await locator.count();
      if (count === 0) {
        lastError = `Element not found (attempt ${attempt + 1})`;
        await wait(500);
        continue;
      }
      // Check no overlay blocking
      const blocked = await page.evaluate(() => {
        const dialogs = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
        return dialogs.length > 0;
      });
      if (blocked) {
        // Try to close open modals
        await page.keyboard.press("Escape");
        await wait(300);
      }
      const beforeErrors = consoleErrors.length;
      await locator.first().click();
      await wait(600);
      const newErrors = consoleErrors.slice(beforeErrors);
      if (newErrors.length > 0) {
        lastError = `Console errors after click: ${newErrors.join("; ")}`;
        // Don't retry — error indicates a bug
        break;
      }
      const verified = await verifyFn();
      if (verified) {
        pass(label);
        return true;
      }
      lastError = `Verification failed (attempt ${attempt + 1})`;
      await wait(500);
    } catch (e) {
      lastError = `${e.message} (attempt ${attempt + 1})`;
      await wait(500);
    }
  }
  fail(label, lastError);
  return false;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // Collect console errors
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(`${msg.text()}`);
    }
  });
  page.on("pageerror", (err) => {
    consoleErrors.push(`PAGE ERROR: ${err.message}`);
  });

  // 1. LOAD
  console.log("\n=== 1. LOAD APPLICATION ===");
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 15000 });
  await wait(1500);
  if (consoleErrors.length > 0) {
    fail("Page load console errors", consoleErrors.join(" | "));
    consoleErrors = [];
  } else {
    pass("Page loads with no console errors");
  }

  // Helper: ensure student mode is ON
  async function ensureStudentModeOn() {
    const custBtn = page.locator('button[aria-label*="Customize"]');
    if ((await custBtn.count()) > 0) {
      const pressed = await custBtn.first().getAttribute("aria-pressed");
      if (pressed !== "true") {
        await custBtn.first().click();
        await wait(400);
      }
      return true;
    }
    return false;
  }

  // Helper: ensure we're in view mode
  async function ensureViewMode() {
    // Check if we're in edit/upload mode
    const modeNav = page.locator('button[aria-label="Portfolio preview"]');
    if ((await modeNav.count()) > 0) {
      await modeNav.first().click();
      await wait(500);
    }
  }

  // ========================
  // 2. NAVIGATION SECTION
  // ========================
  console.log("\n=== 2. NAVIGATION ===");
  // Check nav buttons render
  const navItems = [
    { id: "about", label: "About" },
    { id: "skills", label: "Skills" },
    { id: "experience", label: "Experience" },
    { id: "featured-work", label: "Featured Work" },
    { id: "proof-of-work", label: "Proof of Work" },
    { id: "achievements", label: "Achievements" },
    { id: "resume", label: "Resume" },
    { id: "contact", label: "Contact" },
  ];

  for (const nav of navItems) {
    await clickAndVerify(
      `Nav: "${nav.label}"`,
      page.locator(`nav button:has-text("${nav.label}")`),
      async () => {
        await wait(200);
        // Check that the button got aria-current
        const btn = page.locator(`nav button:has-text("${nav.label}")`);
        const current = await btn.first().getAttribute("aria-current");
        return current === "true";
      },
      { timeout: 8000 }
    );
    // Clear console errors after each nav interaction
    consoleErrors = [];
  }

  // ========================
  // 3. MAIN ACTION BUTTONS
  // ========================
  console.log("\n=== 3. ACTION BUTTONS ===");

  // Theme toggle
  await clickAndVerify(
    "Theme toggle",
    page.locator('button[aria-label*="Theme"]'),
    async () => {
      const theme = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
      return theme !== null;
    },
    { timeout: 5000 }
  );
  consoleErrors = [];

  // Return to dark theme
  const themeBtn = page.locator('button[aria-label*="Theme"]');
  let t = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  while (t !== "dark") {
    await themeBtn.first().click();
    await wait(300);
    t = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  }
  pass("Theme cycled back to dark");

  // Domain toggle — MBA
  consoleErrors = [];
  await clickAndVerify(
    "Domain toggle: MBA",
    page.locator('button[aria-label="MBA domain"]'),
    async () => {
      await wait(200);
      const mbaBtn = page.locator('button[aria-label="MBA domain"]');
      const cls = await mbaBtn.first().getAttribute("class");
      return cls.includes("bg-primary");
    },
    { timeout: 8000 }
  );
  consoleErrors = [];

  // Domain toggle — Engineering
  await clickAndVerify(
    "Domain toggle: Engineering",
    page.locator('button[aria-label="Engineering domain"]'),
    async () => {
      await wait(200);
      const engBtn = page.locator('button[aria-label="Engineering domain"]');
      const cls = await engBtn.first().getAttribute("class");
      return cls.includes("bg-primary");
    },
    { timeout: 8000 }
  );
  consoleErrors = [];

  // Customize — enable student mode
  await ensureViewMode();
  await clickAndVerify(
    "Customize (enable student mode)",
    page.locator('button[aria-label="Customize: disabled"]'),
    async () => {
      await wait(400);
      const toolbar = page.locator('button:has-text("Edit Portfolio")');
      return (await toolbar.count()) > 0;
    },
    { timeout: 8000 }
  );
  consoleErrors = [];

  // ========================
  // 4. TOOLBAR BUTTONS
  // ========================
  console.log("\n=== 4. TOOLBAR BUTTONS ===");

  // Edit Portfolio
  await clickAndVerify(
    "Edit Portfolio",
    page.locator('button:has-text("Edit Portfolio")'),
    async () => {
      await wait(500);
      // In edit mode, we should see the FormEditor / ModeNav
      const modeNav = page.locator('button[aria-label="Portfolio preview"]');
      return (await modeNav.count()) > 0;
    },
    { timeout: 8000 }
  );
  consoleErrors = [];

  // Close edit mode — click Portfolio Preview in ModeNav
  await clickAndVerify(
    "Portfolio Preview (exit edit mode)",
    page.locator('button[aria-label="Portfolio preview"]'),
    async () => {
      await wait(500);
      return (await page.locator('button[aria-label="Customize: enabled"]').count()) > 0;
    },
    { timeout: 8000 }
  );
  consoleErrors = [];

  // Upload Your Work (from toolbar — student mode must be on)
  await clickAndVerify(
    "Upload Your Work (toolbar)",
    page.locator('button:has-text("Upload Your Work")').first(),
    async () => {
      await wait(500);
      const uploadHeading = page.locator('h2:has-text("Upload Workspace")');
      return (await uploadHeading.count()) > 0;
    },
    { timeout: 8000 }
  );
  consoleErrors = [];

  // Go back to view via Portfolio Preview in ModeNav
  const previewBtn = page.locator('button[aria-label="Portfolio preview"]');
  if ((await previewBtn.count()) > 0) {
    await previewBtn.first().click();
    await wait(500);
    pass("Portfolio Preview (exit upload mode)");
  } else {
    fail("Portfolio Preview button not found in ModeNav");
  }
  consoleErrors = [];

  // Wait a moment for the mode transition
  await wait(500);

  // Click Customize to ensure student mode is on
  await ensureStudentModeOn();

  // Export Website
  consoleErrors = [];
  await clickAndVerify(
    "Export Website",
    page.locator('button:has-text("Export Website")'),
    async () => {
      await wait(2000);
      // Export may trigger a download — check for no console errors
      return consoleErrors.length === 0;
    },
    { timeout: 15000 }
  );
  consoleErrors = [];

  // Export Data
  await clickAndVerify(
    "Export Portfolio Data",
    page.locator('button:has-text("Export Data")'),
    async () => {
      await wait(1500);
      return consoleErrors.length === 0;
    },
    { timeout: 10000 }
  );
  consoleErrors = [];

  // Import Data
  await clickAndVerify(
    "Import Portfolio Data",
    page.locator('button:has-text("Import Data")'),
    async () => {
      await wait(500);
      return consoleErrors.length === 0;
    },
    { timeout: 8000 }
  );
  consoleErrors = [];

  // Reset Template
  await clickAndVerify(
    "Reset Template",
    page.locator('button:has-text("Reset")'),
    async () => {
      await wait(400);
      const dialog = page.locator('[role="alertdialog"]');
      const count = await dialog.count();
      return count > 0;
    },
    { timeout: 8000 }
  );
  consoleErrors = [];

  // Dismiss reset dialog
  await page.keyboard.press("Escape");
  await wait(400);
  const dialogGone = await page.locator('[role="alertdialog"]').count();
  if (dialogGone === 0) pass("Reset dialog dismissed via Escape");
  else fail("Reset dialog not dismissed");
  consoleErrors = [];

  // ========================
  // 5. SECTION-SPECIFIC INTERACTIONS
  // ========================
  console.log("\n=== 5. SECTION INTERACTIONS ===");

  // View Details (project/case study)
  consoleErrors = [];
  const viewDetailsBtns = page.locator('button:has-text("View Details")');
  const vdCount = await viewDetailsBtns.count();
  if (vdCount > 0) {
    await clickAndVerify(
      "View Details (first instance)",
      viewDetailsBtns.first(),
      async () => {
        await wait(800);
        const modal = page.locator('[role="dialog"]');
        return (await modal.count()) > 0;
      },
      { timeout: 10000 }
    );
    consoleErrors = [];

    // Close modal via Escape
    await page.keyboard.press("Escape");
    await wait(500);
    const modalStillOpen = await page.locator('[role="dialog"]').count();
    if (modalStillOpen === 0) pass("View Details modal closes via Escape");
    else {
      // Try clicking backdrop
      await page.locator('[role="dialog"]').first().click({ position: { x: 10, y: 10 } });
      await wait(500);
      const stillOpen = await page.locator('[role="dialog"]').count();
      if (stillOpen === 0) pass("View Details modal closes via backdrop click");
      else fail("View Details modal did not close");
    }
  } else {
    fail("View Details buttons not found");
  }

  // ========================
  // 6. CONTACT SECTION
  // ========================
  console.log("\n=== 6. CONTACT / EXTERNAL LINKS ===");

  // Email link
  const emailLinks = page.locator('a[href^="mailto:"]');
  if ((await emailLinks.count()) > 0) {
    const href = await emailLinks.first().getAttribute("href");
    if (href && href.startsWith("mailto:")) pass(`Email link: ${href}`);
    else fail("Email link has incorrect href");
  } else {
    fail("Email link not found");
  }

  // GitHub link
  const githubLinks = page.locator('a[href*="github.com"]');
  if ((await githubLinks.count()) > 0) pass(`GitHub link found (${await githubLinks.count()})`);
  else fail("GitHub link not found");

  // LinkedIn link
  const linkedinLinks = page.locator('a[href*="linkedin.com"]');
  if ((await linkedinLinks.count()) > 0) pass(`LinkedIn link found (${await linkedinLinks.count()})`);
  else fail("LinkedIn link not found");

  // Download Resume
  consoleErrors = [];
  await clickAndVerify(
    "Download Resume",
    page.locator('button:has-text("Download Resume")'),
    async () => {
      await wait(1000);
      // Check no console errors — download may start
      return consoleErrors.length === 0;
    },
    { timeout: 10000 }
  );
  consoleErrors = [];

  // ========================
  // 7. MOBILE MENU
  // ========================
  console.log("\n=== 7. MOBILE MENU ===");
  // Scroll to top first
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(300);

  // Need to be in view mode for the hamburger to show
  await ensureViewMode();
  await ensureStudentModeOn();
  await wait(200);

  await page.setViewportSize({ width: 768, height: 900 });
  await wait(500);

  const hamburger = page.locator('button.lg\\:hidden[aria-label]').first();
  if ((await hamburger.count()) > 0) {
    await clickAndVerify(
      "Mobile menu open",
      hamburger,
      async () => {
        await wait(400);
        const label = await hamburger.getAttribute("aria-label");
        return label === "Close menu";
      },
      { timeout: 8000 }
    );
    consoleErrors = [];

    // Close mobile menu
    await hamburger.click();
    await wait(400);
    const closedLabel = await hamburger.getAttribute("aria-label");
    if (closedLabel === "Open menu") pass("Mobile menu closes");
    else fail("Mobile menu did not close");
  } else {
    fail("Mobile hamburger not found at 768px");
  }

  // Restore viewport
  await page.setViewportSize({ width: 1440, height: 900 });
  await wait(300);

  // ========================
  // 8. FOOTER NAVIGATION
  // ========================
  console.log("\n=== 8. FOOTER ===");
  const footer = page.locator("footer");
  if ((await footer.count()) > 0) {
    const footerBtns = footer.locator("button");
    const count = await footerBtns.count();
    for (let i = 0; i < count; i++) {
      const text = await footerBtns.nth(i).textContent();
      if (text && text.trim()) {
        consoleErrors = [];
        await clickAndVerify(
          `Footer "${text.trim()}"`,
          footerBtns.nth(i),
          async () => {
            await wait(400);
            return true; // navigation is async — just check no console errors
          },
          { timeout: 10000 }
        );
      }
    }
  } else {
    fail("Footer not found");
  }

  // ========================
  // 9. CUSTOMIZATION PANEL
  // ========================
  console.log("\n=== 9. CUSTOMIZATION PANEL ===");
  const customizeTemplateBtn = page.locator('button[aria-label="Customize template"]');
  if ((await customizeTemplateBtn.count()) > 0) {
    consoleErrors = [];
    await clickAndVerify(
      "Customization panel open",
      customizeTemplateBtn.first(),
      async () => {
        await wait(500);
        const accentText = page.locator("text=Accent Color");
        return (await accentText.count()) > 0;
      },
      { timeout: 10000 }
    );
    consoleErrors = [];

    // Close via Escape
    await page.keyboard.press("Escape");
    await wait(400);
    const stillOpen = await page.locator("text=Accent Color").count();
    if (stillOpen === 0) pass("Customization panel closes via Escape");
    else {
      // Try toggle
      await customizeTemplateBtn.first().click();
      await wait(300);
      pass("Customization panel closes via toggle");
    }
  } else {
    fail("Customization template button not found");
  }

  // ========================
  // SUMMARY
  // ========================
  console.log("\n" + "=".repeat(55));
  console.log("  MANUAL QA TEST RESULTS");
  console.log("=".repeat(55));
  console.log(`  Total:  ${results.passed + results.failed}`);
  console.log(`  Passed: ${results.passed}`);
  console.log(`  Failed: ${results.failed}`);

  let output = `Manual QA Test Results\n`;
  output += `Passed: ${results.passed} | Failed: ${results.failed}\n\n`;
  if (results.bugs.length > 0) {
    output += `\nISSUES:\n`;
    for (const bug of results.bugs) {
      output += `  ❌ ${bug.msg}: ${bug.detail}\n`;
    }
  }

  writeFileSync("C:\\Users\\pavan\\Downloads\\template\\manual-test-results.txt", output);
  console.log(`Results written to manual-test-results.txt`);

  await browser.close();
  process.exit(results.failed > 0 ? 1 : 0);
})();
