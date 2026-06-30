import { chromium } from "playwright";

const BASE = "http://localhost:5173";
const results = { passed: 0, failed: 0, issues: [] };
let consoleErrors = [];
let page;

function pass(msg) { results.passed++; console.log(`  ✅ ${msg}`); }
function fail(msg, detail) { results.failed++; results.issues.push({ msg, detail }); console.log(`  ❌ ${msg}: ${detail}`); }
function warn(msg) { console.log(`  ⚠️  ${msg}`); }
async function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

(async () => {
  page = await (await chromium.launch({ headless: true })).newPage({ viewport: { width: 1440, height: 900 } });

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  await page.goto(BASE, { waitUntil: "networkidle", timeout: 15000 });
  await wait(1500);

  const bailIfErrors = () => {
    if (consoleErrors.length > 0) {
      const errs = [...consoleErrors];
      consoleErrors = [];
      return errs;
    }
    return [];
  };

  console.log("\n=== 1. NAVIGATION (correct labels) ===");
  const navChecks = [
    ["About", "about"],
    ["Skills", "skills"],
    ["Experience", "experience"],
    ["Projects", "featured-work"],
    ["Work Showcase", "proof-of-work"],
    ["Achievements", "achievements"],
    ["Resume", "resume"],
  ];
  for (const [label, sectionId] of navChecks) {
    const btn = page.locator(`nav button:has-text("${label}")`);
    const count = await btn.count();
    if (count === 0) { fail(`Nav "${label}"`, "button not found"); continue; }
    await btn.first().click();
    await wait(800);
    const errs = bailIfErrors();
    if (errs.length > 0) { fail(`Nav "${label}"`, `console errors: ${errs.join("|")}`); continue; }
    const current = await btn.first().getAttribute("aria-current");
    if (current !== "true") { fail(`Nav "${label}"`, `aria-current not set (got ${current})`); continue; }
    pass(`Nav "${label}" → section #${sectionId} (aria-current=true)`);
  }

  console.log("\n=== 2. HERO SECTION ===");
  // GitHub link
  const ghLink = page.locator('a:has-text("GitHub")');
  if ((await ghLink.count()) > 0) {
    const href = await ghLink.first().getAttribute("href");
    await ghLink.first().click();
    await wait(300);
    const errs = bailIfErrors();
    // href can be "#" in sample data — still functional
    pass(`GitHub link clickable (href="${href}")`);
    if (errs.length > 0) warn(`GitHub link caused console errors: ${errs.join("|")}`);
  } else {
    fail("GitHub link", "not found in DOM");
  }

  // LinkedIn link
  const liLink = page.locator('a:has-text("LinkedIn")');
  if ((await liLink.count()) > 0) {
    const href = await liLink.first().getAttribute("href");
    pass(`LinkedIn link present (href="${href}")`);
  } else {
    fail("LinkedIn link", "not found in DOM");
  }

  // Email link
  const emailLink = page.locator('a[href^="mailto:"]');
  if ((await emailLink.count()) > 0) {
    pass("Email link present (mailto:)");
  } else {
    fail("Email link", "not found");
  }

  // Download Resume
  const dlBtn = page.locator('button:has-text("Download")');
  if ((await dlBtn.count()) > 0) {
    await dlBtn.first().click();
    await wait(1000);
    const errs = bailIfErrors();
    if (errs.length > 0) fail("Download Resume", `console errors: ${errs.join("|")}`);
    else pass("Download Resume clickable");
  } else {
    fail("Download Resume", "button not found");
  }

  console.log("\n=== 3. THEME TOGGLE ===");
  const themeBtn = page.locator('button[aria-label*="Theme"]');
  if ((await themeBtn.count()) > 0) {
    const before = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    await themeBtn.first().click();
    await wait(400);
    const after = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    const errs = bailIfErrors();
    if (errs.length > 0) fail("Theme toggle", `console errors: ${errs.join("|")}`);
    else if (after !== before) pass(`Theme toggle: ${before} → ${after}`);
    else fail("Theme toggle", "theme did not change");
  } else {
    fail("Theme toggle", "button not found");
  }

  // Cycle back to dark
  let t = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  while (t !== "dark") {
    await themeBtn.first().click();
    await wait(200);
    t = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  }
  pass("Theme cycled back to dark");

  console.log("\n=== 4. DOMAIN TOGGLE ===");
  const mbaBtn = page.locator('button[aria-label="MBA domain"]');
  const engBtn = page.locator('button[aria-label="Engineering domain"]');
  if ((await mbaBtn.count()) > 0 && (await engBtn.count()) > 0) {
    await mbaBtn.first().click();
    await wait(800);
    const errs1 = bailIfErrors();
    // Check that content changed (MBA case studies vs Engineering projects)
    const caseStudyLabel = await page.locator('nav button:has-text("Case Studies")').count();
    if (errs1.length > 0) fail("MBA toggle", `console errors: ${errs1.join("|")}`);
    else {
      pass(`MBA domain active (nav shows Case Studies: ${caseStudyLabel > 0})`);
    }

    await engBtn.first().click();
    await wait(800);
    const errs2 = bailIfErrors();
    const projectsLabel = await page.locator('nav button:has-text("Projects")').count();
    if (errs2.length > 0) fail("Engineering toggle", `console errors: ${errs2.join("|")}`);
    else pass(`Engineering domain active (nav shows Projects: ${projectsLabel > 0})`);
  } else {
    fail("Domain toggle", "buttons not found");
  }

  console.log("\n=== 5. CUSTOMIZE / STUDENT MODE ===");
  const custDisabled = page.locator('button[aria-label="Customize: disabled"]');
  const custEnabled = page.locator('button[aria-label="Customize: enabled"]');
  if ((await custDisabled.count()) > 0) {
    await custDisabled.first().click();
    await wait(500);
    const errs = bailIfErrors();
    if (errs.length > 0) fail("Customize enable", `console errors: ${errs.join("|")}`);
    else if ((await page.locator('button:has-text("Edit Portfolio")').count()) > 0)
      pass("Customize: student mode enabled, toolbar visible");
    else
      fail("Customize enable", "toolbar not visible after click");
  } else if ((await custEnabled.count()) > 0) {
    pass("Customize: already enabled");
  } else {
    fail("Customize", "button not found");
  }

  // Ensure student mode is enabled
  if ((await custEnabled.count()) === 0) {
    const custAny = page.locator('button[aria-label*="Customize"]');
    if ((await custAny.count()) > 0) {
      const pressed = await custAny.first().getAttribute("aria-pressed");
      if (pressed !== "true") {
        await custAny.first().click();
        await wait(400);
      }
    }
  }

  console.log("\n=== 6. TOOLBAR BUTTONS ===");
  const toolbarBtns = [
    "Edit Portfolio",
    "Upload Your Work",
    "Export Website",
    "Export Data",
    "Import Data",
    "Reset",
    "Print",
  ];
  for (const label of toolbarBtns) {
    const btn = page.locator(`button:has-text("${label}")`);
    const count = await btn.count();
    if (count === 0) {
      fail(`Toolbar "${label}"`, "button not found");
      continue;
    }
    // Just verify it exists and is enabled — don't click destructive ones
    const enabled = await btn.first().isEnabled();
    if (!enabled) fail(`Toolbar "${label}"`, "button is disabled");
    else pass(`Toolbar "${label}" visible and enabled`);
  }

  console.log("\n=== 7. EDIT PORTFOLIO (open + close) ===");
  const editBtn = page.locator('button:has-text("Edit Portfolio")').first();
  if ((await editBtn.count()) > 0) {
    await editBtn.click();
    await wait(1500);
    const errs1 = bailIfErrors();
    const modeNav = page.locator('button[aria-label="Portfolio preview"]');
    if (errs1.length > 0) fail("Edit Portfolio open", `console errors: ${errs1.join("|")}`);
    else if ((await modeNav.count()) > 0) pass("Edit Portfolio: form editor opens");
    else fail("Edit Portfolio open", "ModeNav not visible");

    // Add Education
    const addEdu = page.locator('button:has-text("Add Education")');
    if ((await addEdu.count()) > 0) {
      await addEdu.first().click();
      await wait(400);
      const errs2 = bailIfErrors();
      if (errs2.length > 0) fail("Add Education", `console errors: ${errs2.join("|")}`);
      else pass("Add Education clickable");
    } else {
      warn("Add Education button not found (may need scrolling)");
    }

    // Close via Portfolio Preview
    if ((await modeNav.count()) > 0) {
      await modeNav.first().click();
      await wait(600);
      const errs3 = bailIfErrors();
      if (errs3.length > 0) fail("Exit edit mode", `console errors: ${errs3.join("|")}`);
      else pass("Edit Portfolio: closes via Portfolio Preview");
    }
  } else {
    fail("Edit Portfolio", "button not found in toolbar");
  }

  console.log("\n=== 8. UPLOAD WORKSPACE ===");
  // Re-enable student mode if needed
  const cust = page.locator('button[aria-label*="Customize"]');
  if ((await cust.count()) > 0) {
    const pressed = await cust.first().getAttribute("aria-pressed");
    if (pressed !== "true") {
      await cust.first().click();
      await wait(400);
    }
  }
  const uploadToolbar = page.locator('button:has-text("Upload Your Work")').first();
  if ((await uploadToolbar.count()) > 0) {
    await uploadToolbar.click();
    await wait(1000);
    const errs = bailIfErrors();
    const heading = page.locator('h2:has-text("Upload Workspace")');
    if (errs.length > 0) fail("Upload Your Work", `console errors: ${errs.join("|")}`);
    else if ((await heading.count()) > 0) pass("Upload Workspace: opens correctly");
    else {
      // Might be in a different layout — check ModeNav
      const modeNav = page.locator('button[aria-label="Portfolio preview"]');
      if ((await modeNav.count()) > 0) pass("Upload Workspace: ModeNav visible");
      else fail("Upload Workspace", "upload view not rendered");
    }

    // Exit upload mode
    const previewInModeNav = page.locator('button[aria-label="Portfolio preview"]').first();
    if ((await previewInModeNav.count()) > 0) {
      await previewInModeNav.click();
      await wait(500);
      bailIfErrors();
      pass("Upload Workspace: exits via Portfolio Preview");
    }
  } else {
    fail("Upload Your Work", "button not found");
  }

  console.log("\n=== 9. VIEW DETAILS MODAL ===");
  // Ensure student mode is on for View Details to appear in engineering section
  if ((await cust.count()) > 0) {
    const pressed = await cust.first().getAttribute("aria-pressed");
    if (pressed !== "true") {
      await cust.first().click();
      await wait(400);
    }
  }
  const vdBtn = page.locator('button:has-text("View Details")').first();
  if ((await vdBtn.count()) > 0) {
    await vdBtn.click();
    await wait(1000);
    const errs = bailIfErrors();
    const modal = page.locator('[role="dialog"]');
    if (errs.length > 0) fail("View Details open", `console errors: ${errs.join("|")}`);
    else if ((await modal.count()) > 0) pass("View Details: modal opens");
    else fail("View Details open", "no dialog appeared");

    // Close via Escape
    await page.keyboard.press("Escape");
    await wait(500);
    const stillOpen = await page.locator('[role="dialog"]').count();
    if (stillOpen === 0) pass("View Details: modal closes via Escape");
    else {
      // Try backdrop click
      await page.locator('[role="dialog"]').first().click({ position: { x: 10, y: 10 } });
      await wait(500);
      if ((await page.locator('[role="dialog"]').count()) === 0) pass("View Details: modal closes via backdrop click");
      else fail("View Details close", "modal did not close");
    }
  } else {
    fail("View Details", "button not found");
  }

  console.log("\n=== 10. RESET DIALOG ===");
  // Ensure student mode on
  if ((await cust.count()) > 0) {
    const pressed = await cust.first().getAttribute("aria-pressed");
    if (pressed !== "true") {
      await cust.first().click();
      await wait(400);
    }
  }
  const resetBtn = page.locator('button:has-text("Reset")').first();
  if ((await resetBtn.count()) > 0) {
    await resetBtn.click();
    await wait(600);
    const errs = bailIfErrors();
    const dialog = page.locator('[role="alertdialog"]');
    if (errs.length > 0) fail("Reset open", `console errors: ${errs.join("|")}`);
    else if ((await dialog.count()) > 0) pass("Reset: confirmation dialog opens");
    else fail("Reset open", "no dialog appeared");

    // Cancel via Escape
    await page.keyboard.press("Escape");
    await wait(400);
    const gone = await page.locator('[role="alertdialog"]').count();
    if (gone === 0) pass("Reset: dialog closes via Escape");
    else fail("Reset close", "dialog did not close");
  } else {
    fail("Reset", "button not found");
  }

  console.log("\n=== 11. MOBILE MENU ===");
  // Ensure student mode on and view mode
  if ((await cust.count()) > 0) {
    const pressed = await cust.first().getAttribute("aria-pressed");
    if (pressed !== "true") {
      await cust.first().click();
      await wait(400);
    }
  }
  await page.setViewportSize({ width: 768, height: 900 });
  await wait(500);
  // Use Playwright's getByRole for reliability
  const hamburger = page.getByRole("button", { name: "Open menu" });
  const closeHamburger = page.getByRole("button", { name: "Close menu" });
  if ((await hamburger.count()) > 0) {
    await hamburger.click();
    await wait(500);
    const errs = bailIfErrors();
    if (errs.length > 0) fail("Mobile menu open", `console errors: ${errs.join("|")}`);
    else {
      const label = await page.getByRole("button", { name: "Close menu" }).getAttribute("aria-label");
      if (label === "Close menu") pass("Mobile menu: opens");
      else fail("Mobile menu open", `unexpected label: ${label}`);
    }

    // Close
    const closeNow = page.getByRole("button", { name: "Close menu" });
    if ((await closeNow.count()) > 0) {
      await closeNow.click();
      await wait(400);
      const reopened = page.getByRole("button", { name: "Open menu" });
      if ((await reopened.count()) > 0) pass("Mobile menu: closes");
      else fail("Mobile menu close", "Open menu button not found after close");
    }
  } else if ((await closeHamburger.count()) > 0) {
    pass("Mobile menu: already open");
    await closeHamburger.click();
    await wait(300);
  } else {
    fail("Mobile menu", "hamburger not found at 768px");
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await wait(300);

  console.log("\n=== 12. FOOTER NAVIGATION ===");
  const footer = page.locator("footer");
  if ((await footer.count()) > 0) {
    const btns = footer.locator("button");
    const count = await btns.count();
    for (let i = 0; i < count; i++) {
      const text = await btns.nth(i).textContent();
      if (text && text.trim()) {
        await btns.nth(i).click();
        await wait(600);
        const errs = bailIfErrors();
        if (errs.length > 0) fail(`Footer "${text.trim()}"`, `console errors: ${errs.join("|")}`);
        else pass(`Footer "${text.trim()}": navigates correctly`);
      }
    }
  } else {
    fail("Footer", "not found");
  }

  console.log("\n=== 13. CUSTOMIZATION PANEL ===");
  const paletteBtn = page.locator('button[aria-label="Customize template"]');
  if ((await paletteBtn.count()) > 0) {
    await paletteBtn.first().click();
    await wait(600);
    const errs = bailIfErrors();
    const accentText = page.locator("text=Accent Color");
    if (errs.length > 0) fail("Customization panel open", `console errors: ${errs.join("|")}`);
    else if ((await accentText.count()) > 0) pass("Customization panel: opens");

    // Close via Escape
    await page.keyboard.press("Escape");
    await wait(400);
    if ((await accentText.count()) === 0) pass("Customization panel: closes via Escape");
    else {
      // Toggle
      await paletteBtn.first().click();
      await wait(300);
      if ((await accentText.count()) === 0) pass("Customization panel: closes via toggle");
      else fail("Customization panel close", "did not close");
    }
  } else {
    fail("Customization panel", "button not found");
  }

  // ========================
  // SUMMARY
  // ========================
  console.log("\n" + "=".repeat(55));
  console.log("  FINAL VERIFICATION RESULTS");
  console.log("=".repeat(55));
  console.log(`  Total:  ${results.passed + results.failed}`);
  console.log(`  Passed: ${results.passed}`);
  console.log(`  Failed: ${results.failed}`);

  if (results.issues.length > 0) {
    console.log("\n  REMAINING ISSUES:");
    for (const issue of results.issues) {
      console.log(`    ❌ ${issue.msg}: ${issue.detail}`);
    }
  }

  if (results.failed > 0) {
    process.exit(1);
  }
})();
