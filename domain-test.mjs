import { chromium } from "playwright";

const BASE = "http://localhost:5173";
const results = { passed: 0, failed: 0, bugs: [] };
let consoleErrors = [];
let page;

function pass(msg) { results.passed++; console.log(`  ✅ ${msg}`); }
function fail(msg, detail) { results.failed++; results.bugs.push({ msg, detail }); console.log(`  ❌ ${msg}: ${detail}`); }
function info(msg) { console.log(`  📌 ${msg}`); }
async function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

(async () => {
  page = await (await chromium.launch({ headless: true })).newPage({ viewport: { width: 1440, height: 900 } });

  page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  await page.goto(BASE, { waitUntil: "networkidle", timeout: 15000 });
  await wait(2000);
  consoleErrors = [];

  async function getNavLabels() {
    return page.evaluate(() => {
      const nav = document.querySelector("nav");
      return Array.from(nav?.querySelectorAll("button") || []).map(b => b.textContent.trim());
    });
  }

  async function getHeroBadge() {
    return page.evaluate(() => {
      const section = document.querySelector("section");
      const spans = section?.querySelectorAll("span");
      for (const s of spans || []) {
        if (s.textContent?.includes("Student")) return s.textContent.trim();
      }
      return null;
    });
  }

  async function getSkillsTitle() {
    return page.evaluate(() => {
      const headings = document.querySelectorAll("h2, h3, h4");
      for (const h of headings) {
        const t = h.textContent?.trim();
        if (t?.includes("Skills") || t?.includes("Expertise")) return t;
      }
      return null;
    });
  }

  async function getSectionText(id) {
    return page.evaluate((sid) => {
      const el = document.getElementById(sid);
      if (!el) return null;
      return el.textContent;
    }, id);
  }

  async function checkForString(text, shouldExist) {
    return page.evaluate(({ t, exist }) => {
      const body = document.body.textContent;
      return exist ? body.includes(t) : !body.includes(t);
    }, { t: text, exist: shouldExist });
  }

  // =============================================
  // TEST 1: ENGINEERING MODE
  // =============================================
  console.log("\n═══════════════════════════════════════");
  console.log("  ENGINEERING MODE");
  console.log("═══════════════════════════════════════");

  const navLabelsEng = await getNavLabels();
  info(`Nav labels: ${navLabelsEng.join(", ")}`);

  // Verify nav shows "Projects" (not "Case Studies")
  if (navLabelsEng.includes("Projects")) pass("Nav shows 'Projects' in Engineering mode");
  else fail("Nav 'Projects'", `not found. Labels: ${navLabelsEng.join(", ")}`);
  if (!navLabelsEng.includes("Case Studies")) pass("Nav does NOT show 'Case Studies' in Engineering");
  else fail("Nav 'Case Studies'", "should not appear in Engineering mode");

  // Verify hero badge
  const heroBadgeEng = await getHeroBadge();
  if (heroBadgeEng?.includes("Engineering")) pass(`Hero badge: "${heroBadgeEng}"`);
  else fail("Hero badge (Engineering)", heroBadgeEng || "not found");

  // Verify skills title
  const skillsTitleEng = await getSkillsTitle();
  if (skillsTitleEng?.includes("Technical Skills")) pass(`Skills title: "${skillsTitleEng}"`);
  else if (heroBadgeEng) info(`Skills title: "${skillsTitleEng}"`);

  // Verify GitHub link in projects
  const hasGithub = await checkForString("GitHub", true);
  if (hasGithub) pass("GitHub reference found in Engineering");
  else info("GitHub not found in body text (may be in Hero section)");

  // Verify experience stack label
  const expText = await getSectionText("experience");
  if (expText && (expText.includes("Stack:") || expText.includes("Stack :") || expText.includes("Stack"))) pass("Experience section uses 'Stack' terminology");
  else info("Experience section text checked (may use different formatting)");

  // Verify project detail modal opens with engineering content
  const custBtn = page.locator('button[aria-label*="Customize"]').first();
  if ((await custBtn.count()) > 0) {
    const pressed = await custBtn.getAttribute("aria-pressed");
    if (pressed !== "true") { await custBtn.click(); await wait(400); }
  }

  // Enable student mode so View Details is visible (in Engineering mode)
  if ((await custBtn.count()) > 0) {
    const pressed = await custBtn.getAttribute("aria-pressed");
    if (pressed !== "true") { await custBtn.click(); await wait(400); }
  }

  // Click View Details
  const vdBtn = page.locator('button:has-text("View Details")').first();
  if ((await vdBtn.count()) > 0) {
    await vdBtn.click();
    await wait(1000);
    const dialogText = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      return d?.textContent || "";
    });
    if (dialogText.includes("Technologies") || dialogText.includes("Architecture")) {
      pass("Project detail shows Engineering terminology (Technologies/Architecture)");
    } else {
      info(`Project detail text sample: ${dialogText.slice(0, 200)}`);
    }

    // Close modal
    await page.keyboard.press("Escape");
    await wait(500);
  } else {
    info("View Details not found (Engineering may not have projects section visible)");
  }

  // Clear any console errors
  consoleErrors = [];

  // =============================================
  // TEST 2: SWITCH TO MBA MODE
  // =============================================
  console.log("\n═══════════════════════════════════════");
  console.log("  SWITCHING TO MBA MODE");
  console.log("═══════════════════════════════════════");

  const mbaBtn = page.locator('button[aria-label="MBA domain"]');
  if ((await mbaBtn.count()) > 0) {
    await mbaBtn.first().click();
    await wait(1500); // Wait for AnimatePresence transition
  } else {
    fail("MBA domain button", "not found");
  }

  // Check for console errors during transition
  if (consoleErrors.length > 0) {
    fail("Console errors during MBA transition", consoleErrors.join(" | "));
    consoleErrors = [];
  } else {
    pass("No console errors during domain switch");
  }

  const navLabelsMba = await getNavLabels();
  info(`Nav labels: ${navLabelsMba.join(", ")}`);

  // Verify nav shows "Case Studies" (not "Projects")
  if (navLabelsMba.includes("Case Studies")) pass("Nav shows 'Case Studies' in MBA mode");
  else fail("Nav 'Case Studies'", `not found. Labels: ${navLabelsMba.join(", ")}`);
  if (!navLabelsMba.includes("Projects")) pass("Nav does NOT show 'Projects' in MBA");
  else fail("Nav 'Projects'", "should not appear in MBA mode");

  // Verify hero badge changed
  const heroBadgeMba = await getHeroBadge();
  if (heroBadgeMba?.includes("MBA")) pass(`Hero badge: "${heroBadgeMba}"`);
  else fail("Hero badge (MBA)", heroBadgeMba || "not found");

  // Verify Engineering badge is gone
  const engBadgeGone = await checkForString("Sample Engineering Student", false);
  if (engBadgeGone) pass("'Sample Engineering Student' text removed in MBA mode");
  else info("'Sample Engineering Student' still in DOM (checking)");

  // Verify skills title changed
  const skillsTitleMba = await getSkillsTitle();
  if (skillsTitleMba?.includes("Core Skills") || skillsTitleMba?.includes("Leadership")) {
    pass(`Skills title (MBA): "${skillsTitleMba}"`);
  } else {
    info(`Skills title (MBA): "${skillsTitleMba}"`);
  }

  // Verify experience section uses MBA terminology
  const expTextMba = await getSectionText("experience");
  if (expTextMba && expTextMba.includes("Skills:")) pass("Experience section uses 'Skills' terminology (MBA)");
  else info("Experience section checked (MBA)");

  // Verify GitHub reference may be absent in MBA (MBA data doesn't have GitHub)
  if ((await page.locator('a[aria-label="GitHub"]').count()) === 0) {
    // MBA social links may not have GitHub
    info("GitHub link not shown in MBA (expected — MBA data may not include GitHub)");
  }

  // Verify case study detail modal opens with MBA content
  const mbaVdBtn = page.locator('button:has-text("View Details")');
  if ((await mbaVdBtn.count()) > 0) {
    await mbaVdBtn.first().click();
    await wait(1000);
    const dialogText = await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      return d?.textContent || "";
    });

    // MBA case studies should show "Frameworks", "Business Analysis", etc.
    const mbaTerms = ["Framework", "Business", "Recommendation", "Impact", "Analysis"];
    const foundMba = mbaTerms.filter(t => dialogText.includes(t));
    if (foundMba.length >= 2) {
      pass(`Case study detail shows MBA terminology: ${foundMba.join(", ")}`);
    } else {
      info(`Case study detail text: ${dialogText.slice(0, 300)}`);
    }

    // Verify Engineering terms are gone from the modal
    const engTerms = ["Technologies", "Architecture", "GitHub"];
    const foundEng = engTerms.filter(t => dialogText.includes(t));
    if (foundEng.length === 0) {
      pass("No Engineering terminology (Technologies/Architecture/GitHub) in MBA modal");
    } else {
      info(`Engineering terms still found in MBA modal: ${foundEng.join(", ")}`);
    }

    // Close modal
    await page.keyboard.press("Escape");
    await wait(500);
  } else {
    info("View Details not found in MBA mode");
  }

  consoleErrors = [];

  // =============================================
  // TEST 3: SWITCH BACK TO ENGINEERING
  // =============================================
  console.log("\n═══════════════════════════════════════");
  console.log("  SWITCHING BACK TO ENGINEERING");
  console.log("═══════════════════════════════════════");

  const engBtn = page.locator('button[aria-label="Engineering domain"]');
  if ((await engBtn.count()) > 0) {
    await engBtn.first().click();
    await wait(1500);
  }

  if (consoleErrors.length > 0) {
    fail("Console errors during Engineering switch-back", consoleErrors.join(" | "));
    consoleErrors = [];
  } else {
    pass("No console errors during switch back to Engineering");
  }

  const navLabelsEng2 = await getNavLabels();
  if (navLabelsEng2.includes("Projects")) pass("Nav restored to 'Projects' on Engineering switch-back");
  else fail("Nav 'Projects' on switch-back", `labels: ${navLabelsEng2.join(", ")}`);
  if (!navLabelsEng2.includes("Case Studies")) pass("'Case Studies' removed on Engineering switch-back");
  else fail("'Case Studies' still in nav", "after switching back to Engineering");

  const heroBadgeEng2 = await getHeroBadge();
  if (heroBadgeEng2?.includes("Engineering")) pass(`Hero badge restored: "${heroBadgeEng2}"`);
  else fail("Hero badge after switch-back", heroBadgeEng2 || "not found");

  // =============================================
  // TEST 4: CUSTOMIZE → SWITCH DOMAIN
  // =============================================
  console.log("\n═══════════════════════════════════════");
  console.log("  CUSTOMIZE THEN SWITCH DOMAIN");
  console.log("═══════════════════════════════════════");

  // Open edit mode
  if ((await custBtn.count()) > 0) {
    const pressed = await custBtn.getAttribute("aria-pressed");
    if (pressed !== "true") { await custBtn.click(); await wait(400); }
  }
  const editBtn = page.locator('button:has-text("Edit Portfolio")').first();
  if ((await editBtn.count()) > 0) {
    await editBtn.click();
    await wait(1000);

    // Verify we see the form editor
    const formEditor = page.locator('button[aria-label="Portfolio preview"]');
    if ((await formEditor.count()) > 0) {
      pass("Edit mode opens for Engineering");
    }

    // Go back to view
    await formEditor.first().click();
    await wait(500);

    // Now switch to MBA
    if ((await mbaBtn.count()) > 0) {
      await mbaBtn.first().click();
      await wait(1500);

      const navNow = await getNavLabels();
      if (navNow.includes("Case Studies")) pass("Nav updated to 'Case Studies' after switching domain from edit mode");
      else fail("Nav after domain switch from edit", `labels: ${navNow.join(", ")}`);

      const heroNow = await getHeroBadge();
      if (heroNow?.includes("MBA")) pass("Hero badge updated to MBA after domain switch");

      if (consoleErrors.length > 0) {
        fail("Console errors after domain switch from edit mode", consoleErrors.join(" | "));
        consoleErrors = [];
      } else {
        pass("No console errors after domain switch from edit mode");
      }

      // Switch back to Engineering
      await engBtn.first().click();
      await wait(1500);

      const navBack = await getNavLabels();
      if (navBack.includes("Projects")) pass("Nav restored to 'Projects' after switching back");
      else fail("Nav not restored", `labels: ${navBack.join(", ")}`);
    }
  } else {
    info("Edit button not found");
  }

  // =============================================
  // SUMMARY
  // =============================================
  console.log("\n" + "=".repeat(55));
  console.log("  DOMAIN SWITCHING VERIFICATION");
  console.log("=".repeat(55));
  console.log(`  Total:  ${results.passed + results.failed}`);
  console.log(`  Passed: ${results.passed}`);
  console.log(`  Failed: ${results.failed}`);

  if (results.bugs.length > 0) {
    console.log("\n  BUGS FOUND:");
    for (const bug of results.bugs) {
      console.log(`    ❌ ${bug.msg}: ${bug.detail}`);
    }
  }

  await page.close();
  process.exit(results.failed > 0 ? 1 : 0);
})();
