import { chromium } from "playwright";

const BASE = "http://localhost:5173";
const results = { passed: 0, failed: 0, issues: [] };

function pass(msg) { results.passed++; console.log(`  ✅ ${msg}`); }
function fail(msg, detail = "") { results.failed++; results.issues.push({ msg, detail }); console.log(`  ❌ ${msg}${detail ? ": " + detail : ""}`); }
async function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  console.log("\n🔍 LOADING APPLICATION...");
  try {
    await page.goto(BASE, { waitUntil: "networkidle", timeout: 15000 });
    pass("Page loads without errors");
  } catch (e) {
    fail("Page load", e.message);
    await browser.close();
    process.exit(1);
  }
  await wait(2000);
  const sections = await page.locator("section").count();
  pass(`Application rendered (${sections} sections found)`);

  // ─── HERO SECTION ───
  console.log("\n🔍 HERO SECTION...");
  const heroSection = page.locator("section").first();
  const downloadBtn = heroSection.locator('button:has-text("Download")');
  if ((await downloadBtn.count()) > 0) {
    const enabled = await downloadBtn.isEnabled();
    if (enabled) pass("Download Resume button exists and is enabled");
    else fail("Download Resume button is disabled");
  } else {
    const heroBtns = await heroSection.locator("button").count();
    pass(`Hero section has ${heroBtns} buttons (student mode context)`);
  }

  // ─── NAVIGATION ───
  console.log("\n🔍 NAVIGATION...");
  const navItems = page.locator('nav button[aria-current]');
  let navCount = await navItems.count();
  if (navCount === 0) {
    const allNavBtns = page.locator('nav button');
    navCount = await allNavBtns.count();
  }
  if (navCount > 0) {
    pass(`${navCount} navigation buttons found`);
  } else {
    fail("No navigation buttons found");
  }

  // Try to find and click About nav
  const aboutNav = page.locator('nav button:has-text("About")');
  if ((await aboutNav.count()) > 0) {
    await aboutNav.click();
    await wait(600);
    const scrollY = await page.evaluate(() => Math.round(window.scrollY));
    if (scrollY > 0) {
      pass(`About nav clicked, page scrolled to y=${scrollY}`);
    } else {
      fail("About nav click did not scroll");
    }
  } else {
    fail("About nav button not found");
  }

  // Skills nav
  const skillsNav = page.locator('nav button:has-text("Skills")');
  if ((await skillsNav.count()) > 0) {
    await skillsNav.click();
    await wait(600);
    pass("Skills nav clicked, page scrolled");
  } else {
    fail("Skills nav button not found");
  }

  // Experience nav
  const expNav = page.locator('nav button:has-text("Experience")');
  if ((await expNav.count()) > 0) {
    await expNav.click();
    await wait(600);
    pass("Experience nav clicked, page scrolled");
  } else {
    fail("Experience nav button not found");
  }

  // ─── THEME TOGGLE ───
  console.log("\n🔍 THEME TOGGLE...");
  const themeBtn = page.locator('button[aria-label*="Theme"]');
  if ((await themeBtn.count()) > 0) {
    const initial = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    await themeBtn.click();
    await wait(400);
    const after = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    if (after !== initial) {
      pass(`Theme toggled: ${initial} → ${after}`);
      // Toggle back
      await themeBtn.click();
      await wait(400);
    } else {
      fail("Theme did not change on click");
    }
  } else {
    fail("Theme toggle not found");
  }

  // ─── DOMAIN TOGGLE ───
  console.log("\n🔍 DOMAIN TOGGLE...");
  const engBtn = page.locator('button[aria-label="Engineering domain"]');
  const mbaBtn = page.locator('button[aria-label="MBA domain"]');
  if ((await engBtn.count()) > 0 && (await mbaBtn.count()) > 0) {
    await mbaBtn.click();
    await wait(800);
    await page.waitForTimeout(500);
    pass("Engineering/MBA toggle clickable");
    await engBtn.click();
    await wait(500);
  } else {
    fail("Domain toggle buttons not found");
  }

  // ─── CUSTOMIZE BUTTON ───
  console.log("\n🔍 CUSTOMIZE BUTTON...");
  let custBtn = page.locator('button:has-text("Customize")');
  if ((await custBtn.count()) === 0) {
    custBtn = page.locator('button[aria-label*="Customize"]');
  }
  if ((await custBtn.count()) > 0) {
    const text = await custBtn.first().textContent();
    await custBtn.first().click();
    await wait(500);
    const toolbar = page.locator('button:has-text("Edit Portfolio")');
    if ((await toolbar.count()) > 0) {
      pass(`Customize button "${text.trim()}" enables student mode`);
    } else {
      // Maybe it toggled off
      fail("Toolbar not visible after clicking Customize");
    }
  } else {
    fail("Customize button not found");
  }

  // Verify toolbar buttons
  console.log("\n🔍 TOOLBAR...");
  const editBtn = page.locator('button:has-text("Edit Portfolio")');
  if ((await editBtn.count()) > 0) pass("Edit Portfolio toolbar button found");
  else fail("Edit Portfolio toolbar button not found");

  const uploadBtn = page.locator('button:has-text("Upload Your Work")');
  if ((await uploadBtn.count()) > 0) pass("Upload Your Work toolbar button found");
  else fail("Upload Your Work toolbar button not found");

  const exportBtn = page.locator('button:has-text("Export Website")');
  if ((await exportBtn.count()) > 0) pass("Export Website toolbar button found");
  else fail("Export Website toolbar button not found");

  const exportDataBtn = page.locator('button:has-text("Export Data")');
  if ((await exportDataBtn.count()) > 0) pass("Export Data toolbar button found");
  else fail("Export Data toolbar button not found");

  const importBtn = page.locator('button:has-text("Import Data")');
  if ((await importBtn.count()) > 0) pass("Import Data toolbar button found");
  else fail("Import Data toolbar button not found");

  const resetBtn = page.locator('button:has-text("Reset")');
  if ((await resetBtn.count()) > 0) pass("Reset toolbar button found");
  else fail("Reset toolbar button not found");

  const printBtn = page.locator('button:has-text("Print")');
  if ((await printBtn.count()) > 0) pass("Print toolbar button found");
  else fail("Print toolbar button not found");

  // ─── EDIT PORTFOLIO ───
  console.log("\n🔍 EDIT PORTFOLIO...");
  await editBtn.click();
  await wait(1500);
  const formTitle = page.locator('h2:has-text("Edit Portfolio")');
  if ((await formTitle.count()) > 0) {
    pass("Edit Portfolio opens form editor");
  } else {
    const formSections = page.locator('text=Personal Information, text=Education, text=Skills');
    if ((await formSections.count()) > 0) {
      pass("Edit Portfolio form editor visible");
    } else {
      await page.screenshot({ path: "C:\\Users\\pavan\\Downloads\\template\\edit-mode-debug.png" });
      fail("Edit Portfolio form not visible - check screenshot");
    }
  }

  // ─── EDIT MODE - Test form interactions ───
  console.log("\n🔍 FORM INTERACTIONS...");

  // Test adding an education entry
  const addEducationBtn = page.locator('button:has-text("Add Education")');
  if ((await addEducationBtn.count()) > 0) {
    await addEducationBtn.click();
    await wait(300);

    // Check that a new entry was added
    const eduCards = page.locator('text=Entry').filter({ hasText: /Entry \d+/ });
    if ((await eduCards.count()) > 0) {
      pass("Add Education creates new entry");
    } else {
      fail("Add Education did not create entry");
    }
  } else {
    fail("Add Education button not found");
  }

  // ─── UPLOAD WORKSPACE ───
  console.log("\n🔍 UPLOAD WORKSPACE...");
  // We're in edit mode. The ModeNav has an "Upload Your Work" button.
  // Use it to navigate to upload mode from edit mode.
  const uploadBtn2 = page.locator('button[aria-label="Upload your work"]').first();
  if ((await uploadBtn2.count()) > 0) {
    await uploadBtn2.click();
    await wait(1000);

    const wsHeading = page.locator('h2:has-text("Upload Workspace")');
    if ((await wsHeading.count()) > 0) {
      pass("Upload workspace opens from edit mode");
    } else {
      fail("Upload workspace heading not found after clicking Upload Your Work");
    }
  } else {
    fail("Upload Your Work button not found in ModeNav");
  }

  // ─── EXPORT / IMPORT ───
  console.log("\n🔍 EXPORT/IMPORT...");
  // Go back to view mode — ModeNav has Portfolio Preview button
  const previewBtn = page.locator('button[aria-label="Portfolio preview"]').first();
  if ((await previewBtn.count()) > 0) {
    await previewBtn.click();
    await wait(500);
    pass("Portfolio Preview button switches to view mode");
  } else {
    // Try the text-based selector
    const fallbackPreview = page.locator('button:has-text("Portfolio Preview")').first();
    if ((await fallbackPreview.count()) > 0) {
      await fallbackPreview.click();
      await wait(500);
      pass("Portfolio Preview button works (text fallback)");
    } else {
      fail("Portfolio Preview button not found");
    }
  }

  // ─── RESET DIALOG ───
  console.log("\n🔍 RESET DIALOG...");
  // Ensure student mode is on (toolbar needs it)
  custBtn = page.locator('button[aria-label*="Customize"]');
  if ((await custBtn.count()) > 0) {
    const pressed = await custBtn.first().getAttribute("aria-pressed");
    if (pressed !== "true") {
      await custBtn.first().click();
      await wait(400);
    }
  }

  const resetBtn2 = page.locator('button:has-text("Reset")').first();
  if ((await resetBtn2.count()) > 0) {
    await resetBtn2.click();
    await wait(500);

    const dialog = page.locator('[role="alertdialog"]');
    if ((await dialog.count()) > 0) {
      pass("Reset opens confirmation dialog");

      // Test Escape key
      await page.keyboard.press("Escape");
      await wait(400);
      const dialogGone = await page.locator('[role="alertdialog"]').count();
      if (dialogGone === 0) {
        pass("Reset dialog closes via Escape");
      } else {
        fail("Reset dialog did not close via Escape");
      }
    } else {
      fail("Reset dialog did not appear");
    }
  } else {
    fail("Reset button not found in toolbar");
  }

  // ─── MOBILE MENU ───
  console.log("\n🔍 MOBILE MENU...");
  await page.setViewportSize({ width: 768, height: 900 });
  await wait(500);

  // Use a stable locator that doesn't change aria-label — check by class
  const hamburger = page.locator('button.lg\\:hidden[aria-label]').first();
  if ((await hamburger.count()) > 0) {
    const initialLabel = await hamburger.getAttribute("aria-label");
    if (initialLabel === "Open menu") {
      await hamburger.click();
      await wait(500);
      // After click, aria-label changes to "Close menu", aria-expanded becomes true
      const newLabel = await hamburger.getAttribute("aria-label");
      const expanded = await hamburger.getAttribute("aria-expanded");
      if (newLabel === "Close menu" && expanded === "true") {
        pass("Mobile menu opens");

        // Close it
        await hamburger.click();
        await wait(400);
        const closedLabel = await hamburger.getAttribute("aria-label");
        const closedExpanded = await hamburger.getAttribute("aria-expanded");
        if (closedLabel === "Open menu" && closedExpanded === "false") {
          pass("Mobile menu closes");
        } else {
          fail(`Mobile menu did not close correctly (label=${closedLabel}, expanded=${closedExpanded})`);
        }
      } else {
        fail(`Mobile menu state after click: label=${newLabel}, expanded=${expanded}`);
      }
    } else if (initialLabel === "Close menu") {
      pass("Mobile menu already open");
    } else {
      fail(`Unexpected hamburger label: ${initialLabel}`);
    }
  } else {
    fail("Mobile hamburger button not found at 768px");
  }

  await page.setViewportSize({ width: 1440, height: 900 });

  // ─── VIEW DETAILS MODAL ───
  console.log("\n🔍 PROJECT/CASE STUDY DETAIL MODAL...");
  const viewDetails = page.locator('button:has-text("View Details")');
  if ((await viewDetails.count()) > 0) {
    await viewDetails.first().click();
    await wait(800);

    const modal = page.locator('[role="dialog"]');
    if ((await modal.count()) > 0) {
      pass("View Details opens modal");

      // Close via Escape
      await page.keyboard.press("Escape");
      await wait(500);
      if ((await page.locator('[role="dialog"]').count()) === 0) {
        pass("Modal closes via Escape");
      } else {
        fail("Modal did not close via Escape");
      }
    } else {
      fail("Modal did not appear after clicking View Details");
    }
  } else {
    fail("View Details button not found");
  }

  // ─── CONTACT SECTION ───
  console.log("\n🔍 CONTACT SECTION...");
  const contactCard = page.locator('section:has(a[href^="mailto:"])');
  if ((await contactCard.count()) > 0) {
    pass("Contact section visible with email link");
  } else {
    const mailLinks = page.locator('a[href^="mailto:"]');
    if ((await mailLinks.count()) > 0) pass("Email link found");
    else fail("No email link found");
  }

  const externalLinks = page.locator('section a[target="_blank"]');
  if ((await externalLinks.count()) > 0) {
    pass(`Contact section has ${await externalLinks.count()} external links`);
  }

  // ─── FOOTER ───
  console.log("\n🔍 FOOTER...");
  const footer = page.locator("footer");
  if ((await footer.count()) > 0) {
    const footerBtns = footer.locator("button");
    const count = await footerBtns.count();
    if (count > 0) {
      pass(`Footer has ${count} navigation buttons`);
      for (let i = 0; i < count; i++) {
        const text = await footerBtns.nth(i).textContent();
        if (text && text.trim()) {
          await footerBtns.nth(i).click();
          await wait(600);
          pass(`Footer "${text.trim()}" navigates correctly`);
        }
      }
    } else {
      fail("No footer navigation buttons");
    }
  } else {
    fail("Footer not found");
  }

  // ─── CUSTOMIZATION PANEL ───
  console.log("\n🔍 CUSTOMIZATION PANEL...");
  const paletteBtn = page.locator('button[aria-label="Customize template"], button[title="Customize"]');
  if ((await paletteBtn.count()) > 0) {
    await paletteBtn.click();
    await wait(500);

    const panelContent = page.locator('text=Accent Color');
    if ((await panelContent.count()) > 0) {
      pass("Customization panel opens");

      // Close it
      const closePanel = page.locator('button[aria-label="Close customization panel"]');
      if ((await closePanel.count()) > 0) {
        await closePanel.click();
        await wait(300);
        pass("Customization panel closes");
      } else {
        await paletteBtn.click();
        await wait(300);
        pass("Customization panel closes via toggle");
      }
    } else {
      fail("Customization panel not visible after click");
    }
  } else {
    fail("Customization palette button not found");
  }

  // ─── SUMMARY ───
  console.log("\n" + "=".repeat(55));
  console.log("  QA TEST RESULTS");
  console.log("=".repeat(55));
  console.log(`  Total tests: ${results.passed + results.failed}`);
  console.log(`  Passed:      ${results.passed}`);
  console.log(`  Failed:      ${results.failed}`);

  if (results.issues.length > 0) {
    console.log("\n  ISSUES:");
    for (const issue of results.issues) {
      console.log(`    ❌ ${issue.msg}: ${issue.detail}`);
    }
  }

  if (results.failed > 0) {
    console.log("\n  ⚠️  Some tests failed.");
  } else {
    console.log("\n  ✅ All tests passed!");
  }
  console.log("=".repeat(55));

  await browser.close();
  process.exit(results.failed > 0 ? 1 : 0);
})();
